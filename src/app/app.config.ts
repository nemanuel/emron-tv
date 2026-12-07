import {
  ApplicationConfig,
  inject,
  isDevMode,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { MatIconRegistry } from '@angular/material/icon';
import { DomSanitizer } from '@angular/platform-browser';
import { TitleStrategy, provideRouter, withComponentInputBinding } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';
import { routes } from './app.routes';
import { AppUpdate } from './core/app-update.service';
import { I18n } from './core/i18n.service';
import { InstallService } from './core/install.service';
import { ThemeService } from './core/theme.service';
import { TranslatedTitleStrategy } from './core/title.strategy';
import { UI_ICONS } from './core/ui-icons';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Clean URLs. On GitHub Pages a reloaded deep link is answered by 404.html, a copy of
    // index.html made by the deploy workflow, so the app still starts on the right page.
    provideRouter(routes, withComponentInputBinding()),
    { provide: TitleStrategy, useExisting: TranslatedTitleStrategy },
    provideHttpClient(withFetch()),
    provideTranslateService({
      // Translation files are JSON stored as public/i18n/<code>.js (as in BabelEdit's project).
      // Their names don't change between builds, so always fetch them fresh (enforceLoading adds
      // a time stamp). The path is relative so it works under the GitHub Pages base href.
      loader: provideTranslateHttpLoader({
        prefix: 'i18n/',
        suffix: '.js',
        enforceLoading: true,
      }),
      fallbackLang: 'en',
    }),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
    // <mat-icon svgIcon="…"> draws from the icons bundled in ui-icons.ts.
    provideAppInitializer(() => {
      const registry = inject(MatIconRegistry);
      const sanitizer = inject(DomSanitizer);
      for (const [name, svg] of Object.entries(UI_ICONS)) {
        // Trusted: generated at build time from the Material Symbols package, not user input.
        registry.addSvgIconLiteral(name, sanitizer.bypassSecurityTrustHtml(svg));
      }
      // Apply the saved light/dark mode, listen for app updates and the browser's install
      // offer, and load the interface language before the first render.
      inject(ThemeService);
      inject(AppUpdate);
      inject(InstallService);
      return inject(I18n).init();
    }),
  ],
};

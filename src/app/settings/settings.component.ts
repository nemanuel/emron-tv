import { Component, inject } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatOption } from '@angular/material/core';
import { MatFormField } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatSelect } from '@angular/material/select';
import { TranslatePipe } from '@ngx-translate/core';
// Only `version` is bundled, not the rest of package.json.
import { version } from '../../../package.json';
import { I18n, type LanguageCode } from '../core/i18n.service';
import { InstallService } from '../core/install.service';
import { ThemeService, type ThemeMode } from '../core/theme.service';

/**
 * App settings, saved on this device: the interface language and light, dark or system look,
 * and installing the app when the browser can.
 */
@Component({
  selector: 'app-settings',
  imports: [MatFormField, MatSelect, MatOption, MatIcon, MatButton, TranslatePipe],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent {
  protected readonly i18n = inject(I18n);
  protected readonly theme = inject(ThemeService);
  protected readonly install = inject(InstallService);
  /** The app's version, from package.json, shown small at the bottom. */
  protected readonly version = version;

  protected readonly modes: { value: ThemeMode; label: string; icon: string }[] = [
    { value: 'system', label: 'SETTINGS.SYSTEM', icon: 'contrast' },
    { value: 'light', label: 'SETTINGS.LIGHT', icon: 'light_mode' },
    { value: 'dark', label: 'SETTINGS.DARK', icon: 'dark_mode' },
  ];

  protected setLanguage(code: LanguageCode): void {
    void this.i18n.use(code);
  }
}

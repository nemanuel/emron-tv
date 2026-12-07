import { Dir } from '@angular/cdk/bidi';
import { Component, inject } from '@angular/core';
import { MatRipple } from '@angular/material/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { I18n } from './core/i18n.service';

/**
 * The app shell: the page, and a bottom navigation bar. The Dir wrapper tells Angular Material the
 * text direction, so a switch to or from Arabic (right to left) applies without a reload.
 */
@Component({
  selector: 'app-root',
  imports: [Dir, RouterOutlet, RouterLink, RouterLinkActive, MatIcon, MatRipple, TranslatePipe],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  protected readonly i18n = inject(I18n);
}

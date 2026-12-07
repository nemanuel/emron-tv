import { Component, inject } from '@angular/core';
import { MatOption } from '@angular/material/core';
import { MatFormField } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatSelect } from '@angular/material/select';
import { TranslatePipe } from '@ngx-translate/core';
import { I18n, type LanguageCode } from '../core/i18n.service';
import { ThemeService, type ThemeMode } from '../core/theme.service';

/** App settings, saved on this device: the interface language and light, dark or system look. */
@Component({
  selector: 'app-settings',
  imports: [MatFormField, MatSelect, MatOption, MatIcon, TranslatePipe],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent {
  protected readonly i18n = inject(I18n);
  protected readonly theme = inject(ThemeService);

  protected readonly modes: { value: ThemeMode; label: string; icon: string }[] = [
    { value: 'system', label: 'SETTINGS.SYSTEM', icon: 'contrast' },
    { value: 'light', label: 'SETTINGS.LIGHT', icon: 'light_mode' },
    { value: 'dark', label: 'SETTINGS.DARK', icon: 'dark_mode' },
  ];

  protected setLanguage(code: LanguageCode): void {
    void this.i18n.use(code);
  }
}

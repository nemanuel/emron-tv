import { Component, inject } from '@angular/core';
import { MatOption } from '@angular/material/core';
import { MatFormField } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatSelect } from '@angular/material/select';
import { TranslatePipe } from '@ngx-translate/core';
import { I18n, type LanguageCode } from '../core/i18n.service';

/** App settings: the interface language, saved on this device. */
@Component({
  selector: 'app-settings',
  imports: [MatFormField, MatSelect, MatOption, MatIcon, TranslatePipe],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent {
  protected readonly i18n = inject(I18n);

  protected setLanguage(code: LanguageCode): void {
    void this.i18n.use(code);
  }
}

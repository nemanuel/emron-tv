import { Component } from '@angular/core';
import { MatFormField, MatLabel, MatHint } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatOption, MatSelect } from '@angular/material/select';

/** App settings. For now only a placeholder for the interface language. */
@Component({
  selector: 'app-settings',
  imports: [MatFormField, MatLabel, MatHint, MatSelect, MatOption, MatIcon],
  templateUrl: './settings.component.html',
  styleUrl: './settings.component.scss',
})
export class SettingsComponent {}

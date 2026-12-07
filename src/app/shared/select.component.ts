import { Component, computed, input, model } from '@angular/core';
import { MatOption } from '@angular/material/core';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatSelect, MatSelectChange, MatSelectTrigger } from '@angular/material/select';

export interface SelectOption {
  id: string;
  name: string;
  /** Shown faintly on the right in the list, e.g. a channel count. */
  hint?: string;
}

/** A single choice from a list: a Material select that shows the picked name. */
@Component({
  selector: 'app-select',
  imports: [MatFormField, MatLabel, MatSelect, MatSelectTrigger, MatOption],
  templateUrl: './select.component.html',
  styleUrl: './select.component.scss',
})
export class SelectComponent {
  /** The field's label, e.g. "Language". */
  readonly label = input.required<string>();
  /** Shown in the field when nothing is picked. */
  readonly placeholder = input('');
  readonly options = input.required<SelectOption[]>();
  readonly selected = model('');

  /** The picked name alone, without the hint shown in the list. */
  protected readonly selectedName = computed(
    () => this.options().find((o) => o.id === this.selected())?.name ?? '',
  );

  protected changed(event: MatSelectChange): void {
    this.selected.set(event.value as string);
  }
}

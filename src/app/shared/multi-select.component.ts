import { Component, computed, input, model } from '@angular/core';
import { MatOption } from '@angular/material/core';
import { MatFormField, MatLabel } from '@angular/material/form-field';
import { MatSelect, MatSelectChange, MatSelectTrigger } from '@angular/material/select';

export interface SelectOption {
  id: string;
  name: string;
}

/** A Material select with checkboxes. Nothing picked means no filter. */
@Component({
  selector: 'app-multi-select',
  imports: [MatFormField, MatLabel, MatSelect, MatSelectTrigger, MatOption],
  templateUrl: './multi-select.component.html',
  styleUrl: './multi-select.component.scss',
})
export class MultiSelectComponent {
  /** The field's label, e.g. "Categories". */
  readonly label = input.required<string>();
  readonly options = input.required<SelectOption[]>();
  readonly selected = model<string[]>([]);

  protected readonly allText = computed(() => `All ${this.label().toLowerCase()}`);

  protected readonly summary = computed(() => {
    const picked = this.options().filter((o) => this.selected().includes(o.id));
    if (picked.length === 1) return picked[0].name;
    return `${picked.length} ${this.label().toLowerCase()}`;
  });

  protected changed(event: MatSelectChange): void {
    this.selected.set(event.value as string[]);
  }
}

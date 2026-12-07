import { Component, ElementRef, computed, input, model, signal, viewChild } from '@angular/core';
import {
  MatAutocomplete,
  MatAutocompleteSelectedEvent,
  MatAutocompleteTrigger,
} from '@angular/material/autocomplete';
import { MatOption } from '@angular/material/core';
import { MatFormField, MatLabel, MatSuffix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { TranslatePipe } from '@ngx-translate/core';

export interface SearchableOption {
  id: string;
  name: string;
  /** Shown faintly on the right, e.g. a channel count. */
  hint?: string;
}

/**
 * A single choice from a long list: a Material field that shows the picked name and filters the
 * list as you type.
 */
@Component({
  selector: 'app-searchable-select',
  imports: [
    MatFormField,
    MatLabel,
    MatSuffix,
    MatInput,
    MatIcon,
    MatAutocomplete,
    MatAutocompleteTrigger,
    MatOption,
    TranslatePipe,
  ],
  templateUrl: './searchable-select.component.html',
  styleUrl: './searchable-select.component.scss',
})
export class SearchableSelectComponent {
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');

  /** The field's label, e.g. "Language". */
  readonly label = input.required<string>();
  /** Shown in the field when nothing is picked. */
  readonly placeholder = input('Choose…');
  readonly options = input.required<SearchableOption[]>();
  readonly selected = model('');

  /** What has been typed since the list opened; empty shows every option. */
  protected readonly query = signal('');

  protected readonly selectedName = computed(
    () => this.options().find((o) => o.id === this.selected())?.name ?? '',
  );

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q ? this.options().filter((o) => o.name.toLowerCase().includes(q)) : this.options();
  });

  /** The autocomplete writes this into the field when an option is picked. */
  protected readonly displayName = (id: string | null): string =>
    this.options().find((o) => o.id === id)?.name ?? '';

  protected opened(): void {
    // Start from the whole list, with the current name selected so typing replaces it.
    this.query.set('');
    this.input().nativeElement.select();
  }

  protected typed(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected picked(event: MatAutocompleteSelectedEvent): void {
    this.selected.set(event.option.value as string);
  }

  protected closed(): void {
    // Left without picking: show the current choice again instead of the half-typed text.
    this.query.set('');
    this.input().nativeElement.value = this.selectedName();
  }
}

import { Component, ElementRef, computed, inject, input, model, signal } from '@angular/core';

export interface SelectOption {
  id: string;
  name: string;
}

/** A dropdown of checkboxes. Nothing picked means no filter. */
@Component({
  selector: 'app-multi-select',
  templateUrl: './multi-select.component.html',
  styleUrl: './multi-select.component.scss',
  host: {
    '(document:click)': 'closeIfOutside($event)',
    '(keydown.escape)': 'open.set(false)',
  },
})
export class MultiSelectComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Shown on the button, e.g. "Categories". */
  readonly label = input.required<string>();
  readonly options = input.required<SelectOption[]>();
  readonly selected = model<string[]>([]);

  protected readonly open = signal(false);

  protected readonly items = computed(() => {
    const picked = new Set(this.selected());
    return this.options().map((o) => ({ ...o, picked: picked.has(o.id) }));
  });

  protected readonly buttonText = computed(() => {
    const picked = this.items().filter((i) => i.picked);
    if (!picked.length) return `All ${this.label().toLowerCase()}`;
    if (picked.length === 1) return picked[0].name;
    return `${this.label()} (${picked.length})`;
  });

  protected toggle(id: string): void {
    this.selected.update((list) =>
      list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    );
  }

  protected clear(): void {
    this.selected.set([]);
  }

  protected closeIfOutside(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }
}

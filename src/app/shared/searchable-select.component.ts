import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
  model,
  signal,
  viewChild,
} from '@angular/core';

export interface SearchableOption {
  id: string;
  name: string;
  /** Shown faintly on the right, e.g. a channel count. */
  hint?: string;
}

let nextId = 0;

/** A single-choice dropdown with a search box, for long option lists. */
@Component({
  selector: 'app-searchable-select',
  templateUrl: './searchable-select.component.html',
  styleUrl: './searchable-select.component.scss',
  host: {
    '(document:click)': 'closeIfOutside($event)',
  },
})
export class SearchableSelectComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly searchBox = viewChild<ElementRef<HTMLInputElement>>('searchBox');
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  /** Accessible name, e.g. "Language". */
  readonly label = input.required<string>();
  /** Shown on the button when nothing is picked. */
  readonly placeholder = input('Choose…');
  readonly options = input.required<SearchableOption[]>();
  readonly selected = model('');

  protected readonly listId = `searchable-select-${nextId++}`;
  protected readonly open = signal(false);
  protected readonly query = signal('');

  protected readonly selectedName = computed(
    () => this.options().find((o) => o.id === this.selected())?.name ?? '',
  );

  protected readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    return q ? this.options().filter((o) => o.name.toLowerCase().includes(q)) : this.options();
  });

  /** Keyboard-highlighted option; starts on the picked one, or the first match. */
  protected readonly active = linkedSignal(() => {
    const list = this.filtered();
    const picked = list.findIndex((o) => o.id === this.selected());
    return picked >= 0 && !this.query() ? picked : 0;
  });

  protected readonly activeId = computed(() => {
    const option = this.filtered()[this.active()];
    return option ? `${this.listId}-${option.id}` : null;
  });

  constructor() {
    // Focus the search box when the panel opens, and keep the highlighted option in view.
    afterRenderEffect(() => {
      if (!this.open()) return;
      this.searchBox()?.nativeElement.focus();
      const id = this.activeId();
      if (id) document.getElementById(id)?.scrollIntoView({ block: 'nearest' });
    });
  }

  protected toggle(): void {
    if (this.open()) this.close();
    else {
      this.query.set('');
      this.open.set(true);
    }
  }

  protected pick(id: string): void {
    this.selected.set(id);
    this.close();
  }

  protected setQuery(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected onKeydown(event: KeyboardEvent): void {
    const count = this.filtered().length;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (count) this.active.update((i) => (i + 1) % count);
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (count) this.active.update((i) => (i - 1 + count) % count);
        break;
      case 'Enter': {
        event.preventDefault();
        const option = this.filtered()[this.active()];
        if (option) this.pick(option.id);
        break;
      }
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
    }
  }

  protected closeIfOutside(event: Event): void {
    if (this.open() && !this.host.nativeElement.contains(event.target as Node)) {
      this.open.set(false);
    }
  }

  private close(): void {
    this.open.set(false);
    this.trigger().nativeElement.focus();
  }
}

import { Component, computed, inject, linkedSignal, signal } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatFormField, MatPrefix } from '@angular/material/form-field';
import { MatIcon } from '@angular/material/icon';
import { MatInput } from '@angular/material/input';
import { MatProgressBar } from '@angular/material/progress-bar';
import { TranslatePipe } from '@ngx-translate/core';
import { CatalogService, byName } from '../core/catalog.service';
import { I18n } from '../core/i18n.service';
import { PrefsService } from '../core/prefs.service';
import { InViewDirective } from '../shared/in-view.directive';
import { MultiSelectComponent } from '../shared/multi-select.component';
import { SearchableOption, SearchableSelectComponent } from '../shared/searchable-select.component';
import { ChannelGridComponent } from './channel-grid.component';

const PAGE = 120;

/** Channels in the picked language and country, filtered by search and categories. */
@Component({
  selector: 'app-channels',
  imports: [
    ChannelGridComponent,
    MultiSelectComponent,
    SearchableSelectComponent,
    InViewDirective,
    MatFormField,
    MatPrefix,
    MatInput,
    MatIcon,
    MatIconButton,
    MatProgressBar,
    TranslatePipe,
  ],
  templateUrl: './channels.component.html',
  styleUrl: './channels.component.scss',
})
export class ChannelsComponent {
  protected readonly catalog = inject(CatalogService);
  protected readonly prefs = inject(PrefsService);

  private readonly i18n = inject(I18n);

  protected readonly search = signal('');

  /** "3 categories", for the Categories field when several are picked. */
  protected readonly categoryCount = (count: number) =>
    this.i18n.t('CHANNELS.N_CATEGORIES', { count });

  /** Languages that have channels, A–Z. */
  protected readonly languageOptions = computed<SearchableOption[]>(() =>
    (this.catalog.index.value()?.languages ?? [])
      .map((l) => ({ id: l.code, name: l.name, hint: String(l.channels) }))
      .sort(byName),
  );

  protected readonly categories = computed(() => {
    const used = new Set(this.catalog.channels().flatMap((c) => c.categories));
    return (this.catalog.index.value()?.categories ?? [])
      .filter((c) => used.has(c.id))
      .sort(byName);
  });

  /**
   * Saved categories that the current channels have. After a language or country change a
   * saved category may have no channels; it is ignored rather than hiding everything.
   */
  protected readonly selectedCategories = computed(() => {
    const available = new Set(this.categories().map((c) => c.id));
    return this.prefs.categories().filter((id) => available.has(id));
  });

  protected readonly filtered = computed(() => {
    const query = this.search().trim().toLowerCase();
    const picked = new Set(this.selectedCategories());
    return this.catalog
      .channels()
      .filter((c) => !picked.size || c.categories.some((x) => picked.has(x)))
      .filter((c) => !query || c.name.toLowerCase().includes(query));
  });

  /** How many cards to render; resets when the filter changes. */
  protected readonly limit = linkedSignal({ source: this.filtered, computation: () => PAGE });
  protected readonly visible = computed(() => this.filtered().slice(0, this.limit()));
  protected readonly hasMore = computed(() => this.filtered().length > this.limit());

  protected setSearch(event: Event): void {
    this.search.set((event.target as HTMLInputElement).value);
  }

  protected showMore(): void {
    this.limit.update((n) => n + PAGE);
  }
}

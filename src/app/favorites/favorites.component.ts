import { Component, computed, inject } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatRipple } from '@angular/material/core';
import { MatIcon } from '@angular/material/icon';
import { MatProgressBar } from '@angular/material/progress-bar';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { BrokenLogos } from '../core/broken-logos.service';
import { CatalogChannel } from '../core/catalog.models';
import { CatalogService, byName } from '../core/catalog.service';
import { PrefsService } from '../core/prefs.service';

interface FavoriteItem {
  channel: CatalogChannel;
  lang: string;
  initial: string;
}

/**
 * The user's favorites grouped by language, then country, with everything A–Z.
 */
@Component({
  selector: 'app-favorites',
  imports: [RouterLink, MatIconButton, MatIcon, MatRipple, MatProgressBar, TranslatePipe],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.scss',
})
export class FavoritesComponent {
  protected readonly catalog = inject(CatalogService);
  private readonly prefs = inject(PrefsService);
  protected readonly logos = inject(BrokenLogos);

  protected readonly groups = computed(() => {
    const index = this.catalog.index.value();
    const languageNames = new Map((index?.languages ?? []).map((l) => [l.code, l.name]));
    const countryNames = new Map((index?.countries ?? []).map((c) => [c.code, c.name]));

    // language -> country -> channels
    const byLanguage = new Map<string, Map<string, { channel: CatalogChannel; lang: string }[]>>();
    for (const favorite of this.prefs.favorites()) {
      const channel = this.catalog.channel(favorite.id);
      if (!channel) continue;
      const countries = byLanguage.get(favorite.lang) ?? new Map();
      byLanguage.set(favorite.lang, countries);
      const country = channel.country ?? '';
      countries.set(country, [...(countries.get(country) ?? []), { channel, lang: favorite.lang }]);
    }

    return [...byLanguage]
      .map(([lang, countries]) => ({
        lang,
        name: languageNames.get(lang) ?? lang,
        countries: [...countries]
          .map(([code, list]) => ({
            code,
            name: countryNames.get(code) ?? 'Other',
            items: list
              .map((f): FavoriteItem => ({ ...f, initial: f.channel.name.charAt(0).toUpperCase() }))
              .sort((a, b) => byName(a.channel, b.channel)),
          }))
          // A–Z, with channels that have no country ("Other") last
          .sort((a, b) => Number(!a.code) - Number(!b.code) || byName(a, b)),
      }))
      .sort(byName);
  });

  protected readonly total = computed(() => this.catalog.favoriteChannels().length);

  protected readonly missing = computed(
    () => this.prefs.favorites().length - this.catalog.favoriteChannels().length,
  );

  protected remove(item: FavoriteItem): void {
    this.prefs.toggleFavorite({ id: item.channel.id, lang: item.lang });
  }
}

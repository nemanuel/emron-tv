import { Component, computed, inject, input } from '@angular/core';
import { MatIconButton } from '@angular/material/button';
import { MatRipple } from '@angular/material/core';
import { MatIcon } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { BrokenLogos } from '../core/broken-logos.service';
import { CatalogChannel } from '../core/catalog.models';
import { CatalogService } from '../core/catalog.service';
import { ChannelView, PrefsService } from '../core/prefs.service';

/** Channels as tiles or as a list, each with a favorite star. */
@Component({
  selector: 'app-channel-grid',
  imports: [RouterLink, MatIconButton, MatIcon, MatRipple, TranslatePipe],
  templateUrl: './channel-grid.component.html',
  styleUrl: './channel-grid.component.scss',
  host: {
    '[class.list]': "view() === 'list'",
  },
})
export class ChannelGridComponent {
  private readonly prefs = inject(PrefsService);
  private readonly catalog = inject(CatalogService);
  protected readonly logos = inject(BrokenLogos);

  readonly channels = input.required<CatalogChannel[]>();
  readonly view = input<ChannelView>('tiles');

  protected readonly items = computed(() => {
    const favorites = this.prefs.favoriteIds();
    const categoryNames = this.catalog.categoryNames();
    return this.channels().map((channel) => ({
      channel,
      favorite: favorites.has(channel.id),
      initial: channel.name.charAt(0).toUpperCase(),
      subtitle: channel.categories.map((c) => categoryNames.get(c) ?? c).join(', '),
    }));
  });

  protected toggleFavorite(channel: CatalogChannel): void {
    this.prefs.toggleFavorite({ id: channel.id, lang: channel.langs[0] });
  }
}

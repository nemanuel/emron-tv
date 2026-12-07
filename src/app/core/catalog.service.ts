import { Service, computed, inject, resource } from '@angular/core';
import { CatalogChannel, CatalogIndex, Channel } from './catalog.models';
import type { SearchableOption } from '../shared/searchable-select.component';
import { I18n } from './i18n.service';
import { PrefsService } from './prefs.service';

/** A–Z by name, in the browser's language. */
export const byName = (a: { name: string }, b: { name: string }): number =>
  a.name.localeCompare(b.name);

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return (await res.json()) as T;
}

/** Loads the catalog index and the language files the user needs. */
@Service()
export class CatalogService {
  private readonly prefs = inject(PrefsService);
  private readonly i18n = inject(I18n);

  readonly index = resource({
    loader: ({ abortSignal }) => getJson<CatalogIndex>('catalog/index.json', abortSignal),
  });

  /** The picked language plus the languages of favorites, so favorites always load. */
  private readonly neededLanguages = computed(
    () =>
      [...new Set([this.prefs.language(), ...this.prefs.favorites().map((f) => f.lang)])]
        .filter(Boolean)
        .sort(),
    // Same languages, same files: starring a channel must not reload them.
    { equal: (a, b) => a.join() === b.join() },
  );

  private readonly files = resource({
    params: () => this.neededLanguages(),
    loader: async ({ params, abortSignal }) => {
      const lists = await Promise.all(
        params.map(async (lang) => {
          const channels = await getJson<Channel[]>(`catalog/lang/${lang}.json`, abortSignal).catch(
            () => [],
          );
          return channels.map((c) => ({ channel: c, lang }));
        }),
      );
      return lists.flat();
    },
  });

  readonly loading = computed(() => this.index.isLoading() || this.files.isLoading());
  readonly error = computed(() => this.index.error() ?? this.files.error());

  /** Every loaded channel, once each, with all the language files it is in. */
  private readonly allChannels = computed(() => {
    const byId = new Map<string, CatalogChannel>();
    for (const { channel, lang } of this.files.value() ?? []) {
      const known = byId.get(channel.id);
      if (known) known.langs.push(lang);
      else byId.set(channel.id, { ...channel, langs: [lang] });
    }
    return byId;
  });

  /** Channels in the picked language, by name. */
  private readonly languageChannels = computed(() => {
    const lang = this.prefs.language();
    return [...this.allChannels().values()]
      .filter((c) => c.langs.includes(lang))
      .sort((a, b) => a.name.localeCompare(b.name));
  });

  /** Only the countries that have channels in the picked language, A–Z after "All countries". */
  readonly countryOptions = computed<SearchableOption[]>(() => {
    const channels = this.languageChannels();
    const counts = new Map<string, number>();
    for (const c of channels) {
      if (c.country) counts.set(c.country, (counts.get(c.country) ?? 0) + 1);
    }
    const info = new Map((this.index.value()?.countries ?? []).map((c) => [c.code, c]));
    const countries = [...counts]
      .map(([code, n]) => ({
        id: code,
        // Name only: Windows shows flag emojis as two letters ("EG").
        name: info.get(code)?.name ?? code,
        hint: String(n),
      }))
      .sort(byName);
    return [
      { id: '', name: this.i18n.t('CHANNELS.ALL_COUNTRIES'), hint: String(channels.length) },
      ...countries,
    ];
  });

  /**
   * The saved country, if the picked language has channels from it. After a language change
   * a saved country may have none; it is ignored rather than hiding everything.
   */
  readonly selectedCountry = computed(() => {
    const saved = this.prefs.country();
    return this.countryOptions().some((o) => o.id === saved) ? saved : '';
  });

  /** Channels in the picked language and country, by name. */
  readonly channels = computed(() => {
    const country = this.selectedCountry();
    const channels = this.languageChannels();
    return country ? channels.filter((c) => c.country === country) : channels;
  });

  /** Favorites in the user's order; missing channels are left out. */
  readonly favoriteChannels = computed(() =>
    this.prefs
      .favorites()
      .map((f) => this.allChannels().get(f.id))
      .filter((c): c is CatalogChannel => !!c),
  );

  readonly categoryNames = computed(
    () => new Map((this.index.value()?.categories ?? []).map((c) => [c.id, c.name])),
  );

  channel(id: string): CatalogChannel | undefined {
    return this.allChannels().get(id);
  }
}

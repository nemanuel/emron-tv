import { Service, computed, effect, signal } from '@angular/core';

export interface Favorite {
  id: string;
  /** The language file the channel is in, so it can be loaded whatever languages are picked. */
  lang: string;
}

/** How the channel list is shown. */
export type ChannelView = 'tiles' | 'list';

interface Prefs {
  /** ISO 639-3 code of the one language shown. */
  language: string;
  /** Country filter on the channel list (home country code); '' means all countries. */
  country: string;
  /** Category filter on the channel list; empty means all categories. */
  categories: string[];
  view: ChannelView;
  favorites: Favorite[];
}

const STORAGE_KEY = 'iptv-player.prefs.v1';
/** Arabic speakers are the main audience, so a first visit opens on Arabic channels. */
const DEFAULT_LANGUAGE = 'ara';
const EMPTY: Prefs = {
  language: DEFAULT_LANGUAGE,
  country: '',
  categories: [],
  view: 'tiles',
  favorites: [],
};

function load(): Prefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const saved = JSON.parse(raw) as Partial<Prefs> & { languages?: string[]; area?: string };
    const { languages, area, ...rest } = saved;
    // Earlier versions allowed several languages (keep the first) and a region or country
    // as 'r/<code>' or 'c/<code>' (keep a country).
    const language = saved.language || languages?.[0] || DEFAULT_LANGUAGE;
    const country = saved.country ?? (area?.startsWith('c/') ? area.slice(2) : '');
    return { ...EMPTY, ...rest, language, country };
  } catch {
    return EMPTY;
  }
}

/** The user's choices, kept in localStorage on this device. */
@Service()
export class PrefsService {
  private readonly state = signal<Prefs>(load());

  readonly language = computed(() => this.state().language);
  readonly country = computed(() => this.state().country);
  readonly categories = computed(() => this.state().categories);
  readonly view = computed(() => this.state().view);
  readonly favorites = computed(() => this.state().favorites);
  readonly favoriteIds = computed(() => new Set(this.favorites().map((f) => f.id)));
  readonly isSetUp = computed(() => this.language() !== '');

  constructor() {
    effect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state())));
  }

  setLanguage(language: string): void {
    this.state.update((s) => ({ ...s, language }));
  }

  setCountry(country: string): void {
    this.state.update((s) => ({ ...s, country }));
  }

  setCategories(categories: string[]): void {
    this.state.update((s) => ({ ...s, categories }));
  }

  setView(view: ChannelView): void {
    this.state.update((s) => ({ ...s, view }));
  }

  toggleFavorite(favorite: Favorite): void {
    this.state.update((s) => ({
      ...s,
      favorites: s.favorites.some((f) => f.id === favorite.id)
        ? s.favorites.filter((f) => f.id !== favorite.id)
        : [...s.favorites, favorite],
    }));
  }
}

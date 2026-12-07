/** Shapes of the files written by scripts/build-catalog.mjs. */

export interface CatalogIndex {
  builtAt: string;
  checked: boolean;
  languages: LanguageInfo[];
  countries: CountryInfo[];
  categories: CategoryInfo[];
}

export interface LanguageInfo {
  code: string;
  name: string;
  channels: number;
}

export interface CountryInfo {
  code: string;
  name: string;
  flag: string;
}

export interface CategoryInfo {
  id: string;
  name: string;
}

export interface Channel {
  id: string;
  name: string;
  categories: string[];
  /** Home country, ISO 3166-1 alpha-2 (iptv-org uses UK for the United Kingdom). */
  country?: string;
  logo?: string;
  streams: Stream[];
}

export interface Stream {
  url: string;
  quality?: string;
  /** HLS without CORS: only native HLS players (Safari, iOS) can play it. */
  safariOnly?: boolean;
  notAlwaysOn?: boolean;
  geoBlocked?: boolean;
}

/** A channel together with the language files it is in. */
export interface CatalogChannel extends Channel {
  langs: string[];
}

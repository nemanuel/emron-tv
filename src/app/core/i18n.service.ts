import { DOCUMENT, Service, computed, inject, signal } from '@angular/core';
import { TranslateService, type InterpolationParameters } from '@ngx-translate/core';
import { firstValueFrom } from 'rxjs';

/** Interface languages, labelled with their native names. Arabic is written right to left. */
export const LANGUAGES = [
  { code: 'en', native: 'English' },
  { code: 'ar', native: 'العربية', rtl: true },
  { code: 'de', native: 'Deutsch' },
  { code: 'es', native: 'Español' },
  { code: 'fr', native: 'Français' },
  { code: 'sv', native: 'Svenska' },
  { code: 'tr', native: 'Türkçe' },
] as const;
export type LanguageCode = (typeof LANGUAGES)[number]['code'];

const STORAGE_KEY = 'emron-tv.language';
const FALLBACK: LanguageCode = 'en';

const isLanguage = (code: string | null | undefined): code is LanguageCode =>
  LANGUAGES.some((l) => l.code === code);

/** The saved choice, else the browser's first supported language, else English. */
function initialLanguage(): LanguageCode {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isLanguage(stored)) return stored;
  } catch {
    // Storage can be blocked; fall through to the browser's languages.
  }
  for (const tag of navigator.languages ?? [navigator.language]) {
    const code = tag.split('-')[0].toLowerCase();
    if (isLanguage(code)) return code;
  }
  return FALLBACK;
}

/** Translation service: wraps ngx-translate with the app's languages, persistence and helpers. */
@Service()
export class I18n {
  private readonly translate = inject(TranslateService);
  private readonly doc = inject(DOCUMENT);

  readonly languages = LANGUAGES;
  /** Current language. Reading it inside a computed or template re-runs that code on a switch. */
  readonly lang = signal<LanguageCode>(initialLanguage());
  /** Text direction of the current language. */
  readonly dir = computed(() =>
    LANGUAGES.some((l) => l.code === this.lang() && 'rtl' in l) ? 'rtl' : 'ltr',
  );

  /** Load the first language before the app renders (called from an app initializer). */
  init(): Promise<void> {
    return this.use(this.lang());
  }

  async use(code: LanguageCode): Promise<void> {
    await firstValueFrom(this.translate.use(code));
    try {
      localStorage.setItem(STORAGE_KEY, code);
    } catch {
      // Not saved; the language still applies until the page is closed.
    }
    this.lang.set(code);
    this.doc.documentElement.lang = code;
    this.doc.documentElement.dir = this.dir();
  }

  /** Translate a key. Reactive: depends on the current language. */
  t(key: string, params?: InterpolationParameters): string {
    this.lang();
    return String(this.translate.instant(key, params));
  }
}

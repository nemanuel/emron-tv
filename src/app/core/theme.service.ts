import { DOCUMENT, Service, effect, inject, signal } from '@angular/core';

export type ThemeMode = 'system' | 'light' | 'dark';
const STORAGE_KEY = 'emron-tv.theme';
const MODES: readonly ThemeMode[] = ['system', 'light', 'dark'];

function savedMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
    if (saved && MODES.includes(saved)) return saved;
  } catch {
    // Storage can be blocked; follow the device.
  }
  return 'system';
}

/** Light, dark or follow the device ("system"); chosen in Settings and saved in this browser. */
@Service()
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  readonly mode = signal<ThemeMode>(savedMode());

  constructor() {
    effect(() => {
      const mode = this.mode();
      const root = this.doc.documentElement;
      if (mode === 'system') root.removeAttribute('data-theme');
      else root.setAttribute('data-theme', mode);
      try {
        localStorage.setItem(STORAGE_KEY, mode);
      } catch {
        // Not saved; the mode still applies until the page is closed.
      }
    });
  }
}

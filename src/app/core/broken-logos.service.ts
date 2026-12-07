import { Service, signal } from '@angular/core';

/**
 * Channel logos that failed to load (gone, blocked or not an image). Such a channel shows its
 * placeholder, the first letter of its name, everywhere, and the logo isn't fetched again until
 * the page is reloaded.
 */
@Service()
export class BrokenLogos {
  private readonly urls = signal<ReadonlySet<string>>(new Set());

  /** The logo to show, or null for the placeholder. Reactive. */
  usable(url: string | null | undefined): string | null {
    return url && !this.urls().has(url) ? url : null;
  }

  mark(url: string): void {
    if (!this.urls().has(url)) this.urls.update((urls) => new Set(urls).add(url));
  }
}

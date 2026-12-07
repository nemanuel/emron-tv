import { Service, inject } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';
import { Snacks } from './snacks.service';

/**
 * Keeps the installed app current. The service worker caches the app, so after a deploy it keeps
 * the old version until it is restarted. Look for a new version whenever the app comes to the
 * front, and when one is ready, ask ("A new version of Emron TV is ready · Update") instead of
 * reloading on our own, which would stop the channel that is playing. Not updating now is fine:
 * the next start of the app uses the new version.
 */
@Service()
export class AppUpdate {
  private readonly sw = inject(SwUpdate);
  private readonly snacks = inject(Snacks);
  private asked = false;

  constructor() {
    if (!this.sw.isEnabled) return;
    this.sw.versionUpdates.subscribe((e) => {
      if (e.type === 'VERSION_READY') void this.offer();
    });
    // A broken cache (e.g. the browser evicted part of it): only a reload recovers.
    this.sw.unrecoverable.subscribe(() => location.reload());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        void this.sw.checkForUpdate().catch(() => undefined);
      }
    });
  }

  private async offer(): Promise<void> {
    if (this.asked) return;
    this.asked = true;
    const update = await this.snacks.ask('UPDATE.READY', 'UPDATE.ACTION', { duration: 30_000 });
    if (update) location.reload();
  }
}

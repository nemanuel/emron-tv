import { Service, inject, signal } from '@angular/core';
import { Snacks } from './snacks.service';

/** Chrome, Edge and Samsung Internet's "this site can be installed" event (not in lib.dom yet). */
interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const OFFERED_KEY = 'emron-tv.install-offered';

/** Running as an installed app (from the home screen or desktop), not in a browser tab. */
function isStandalone(): boolean {
  return (
    matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** iPhone and iPad (iPadOS reports itself as a Mac with a touch screen). */
function isIos(): boolean {
  return (
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1)
  );
}

/**
 * Installing Emron TV as an app. Chrome, Edge and Samsung Internet offer their own install
 * dialog; iPhone and iPad have no such dialog, so there we explain Share → Add to Home Screen.
 * The first time the app is opened in a browser that can install it, a snack bar offers it once.
 */
@Service()
export class InstallService {
  private readonly snacks = inject(Snacks);
  private deferred: BeforeInstallPromptEvent | null = null;
  private readonly ios = isIos();

  /** Already running as an installed app. */
  readonly installed = signal(isStandalone());
  /** This browser can install the app now (its dialog, or the iPhone/iPad steps). */
  readonly canInstall = signal(false);

  constructor() {
    if (this.installed()) return;
    window.addEventListener('beforeinstallprompt', (event) => {
      // Keep the event for our own button instead of the browser's banner.
      event.preventDefault();
      this.deferred = event as BeforeInstallPromptEvent;
      this.canInstall.set(true);
      this.offerOnce();
    });
    window.addEventListener('appinstalled', () => {
      this.deferred = null;
      this.canInstall.set(false);
      this.installed.set(true);
    });
    if (this.ios) {
      this.canInstall.set(true);
      // After the first page has rendered.
      setTimeout(() => this.offerOnce(), 1500);
    }
  }

  /** Install: the browser's dialog, or on iPhone and iPad the Add to Home Screen steps. */
  async install(): Promise<void> {
    const event = this.deferred;
    if (event) {
      // The event can be used once; the browser fires a new one if the dialog is dismissed.
      this.deferred = null;
      this.canInstall.set(false);
      await event.prompt();
      return;
    }
    if (this.ios) this.snacks.show('INSTALL.IOS_HINT', 15_000);
  }

  /** The "Install app" snack bar, the first time only. */
  private offerOnce(): void {
    try {
      if (localStorage.getItem(OFFERED_KEY)) return;
      localStorage.setItem(OFFERED_KEY, '1');
    } catch {
      // Storage can be blocked; then don't offer at all rather than on every visit.
      return;
    }
    // Stays until answered: the download icon, or the close (✕) icon beside it.
    void this.snacks
      .ask('INSTALL.PROMPT', 'INSTALL.ACTION', {
        icon: 'download',
        duration: 0,
      })
      .then((install) => {
        if (install) void this.install();
      });
  }
}

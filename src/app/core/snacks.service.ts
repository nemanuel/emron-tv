import { Service, inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SnackComponent, type SnackData } from '../shared/snack.component';

/**
 * The app's snack bars. Every one goes through here, so they all look and sit the same: just
 * above the bottom navigation (`.app-snack` in styles.scss). Texts are translation keys.
 */
@Service()
export class Snacks {
  private readonly snackBar = inject(MatSnackBar);

  /** A message with a close (✕) icon, shown for `duration` ms. */
  show(message: string, duration = 8000): void {
    this.snackBar.openFromComponent(SnackComponent, {
      duration,
      panelClass: 'app-snack',
      data: { message, closable: true } satisfies SnackData,
    });
  }

  /**
   * A question with an answer button, e.g. "A new version is ready · Update". Resolves true as
   * soon as the button is pressed, while the click still counts as the user's own action (the
   * browser's install prompt needs that); false when closed or after `duration` ms (0: stays
   * until answered).
   */
  ask(
    message: string,
    action: string,
    options: { icon?: string; duration?: number; closable?: boolean } = {},
  ): Promise<boolean> {
    const ref = this.snackBar.openFromComponent(SnackComponent, {
      duration: options.duration ?? 15_000,
      panelClass: 'app-snack',
      data: {
        message,
        action,
        actionIcon: options.icon,
        closable: options.closable ?? true,
      } satisfies SnackData,
    });
    return new Promise((resolve) => {
      ref.onAction().subscribe(() => resolve(true));
      ref.afterDismissed().subscribe(() => resolve(false));
    });
  }
}

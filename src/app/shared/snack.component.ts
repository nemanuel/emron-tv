import { Component, inject } from '@angular/core';
import { MatButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import {
  MAT_SNACK_BAR_DATA,
  MatSnackBarAction,
  MatSnackBarActions,
  MatSnackBarLabel,
  MatSnackBarRef,
} from '@angular/material/snack-bar';
import { TranslatePipe } from '@ngx-translate/core';
import { I18n } from '../core/i18n.service';

/** Texts are translation keys, so an open snack bar follows a change of app language. */
export interface SnackData {
  message: string;
  /** Show a close (✕) button, for messages that stay a while. */
  closable: boolean;
  /** A button that answers the message (e.g. "Update"); closes it with `dismissedByAction`. */
  action?: string;
  /** Show the action as this icon, with `action` as its accessible name and tooltip. */
  actionIcon?: string;
}

/**
 * The app's snack bar: a message, optionally an action (text or icon) and a close icon. It opens
 * outside the page's direction wrapper, so it follows the app language's direction itself.
 */
@Component({
  selector: 'app-snack',
  imports: [
    MatButton,
    MatIconButton,
    MatIcon,
    MatSnackBarLabel,
    MatSnackBarActions,
    MatSnackBarAction,
    TranslatePipe,
  ],
  templateUrl: './snack.component.html',
  styleUrl: './snack.component.scss',
  host: {
    '[attr.dir]': 'i18n.dir()',
  },
})
export class SnackComponent {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject<SnackData>(MAT_SNACK_BAR_DATA);
  protected readonly ref = inject<MatSnackBarRef<SnackComponent>>(MatSnackBarRef);
}

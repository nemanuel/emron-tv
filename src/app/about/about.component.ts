import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * What the app is, the legal disclaimer, privacy, and credits. Texts with links are HTML in the
 * translation files (our own files, and Angular sanitizes them; href, target and rel are kept).
 */
@Component({
  selector: 'app-about',
  imports: [TranslatePipe],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss',
})
export class AboutComponent {}

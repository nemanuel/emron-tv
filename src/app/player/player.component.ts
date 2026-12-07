import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { Location } from '@angular/common';
import { MatButton, MatFabButton, MatIconButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { Router } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import type Hls from 'hls.js';
import { Stream } from '../core/catalog.models';
import { CatalogService } from '../core/catalog.service';
import { PrefsService } from '../core/prefs.service';

/** Give up on a stream that has not started playing after this long. */
const START_TIMEOUT_MS = 15_000;

type Status = 'loading' | 'playing' | 'blocked' | 'failed';

/** Safari and iOS play HLS natively; that also keeps AirPlay working. */
const nativeHls = (): boolean =>
  document.createElement('video').canPlayType('application/vnd.apple.mpegurl') !== '';

@Component({
  selector: 'app-player',
  imports: [MatIconButton, MatButton, MatFabButton, MatIcon, TranslatePipe],
  host: {
    role: 'dialog',
    'aria-modal': 'true',
    'aria-labelledby': 'player-title',
    '(keydown.escape)': 'close()',
  },
  templateUrl: './player.component.html',
  styleUrl: './player.component.scss',
})
export class PlayerComponent {
  private readonly catalog = inject(CatalogService);
  private readonly prefs = inject(PrefsService);
  private readonly location = inject(Location);
  private readonly router = inject(Router);
  private readonly video = viewChild.required<ElementRef<HTMLVideoElement>>('video');
  private readonly closeButton = viewChild.required('closeButton', {
    read: ElementRef<HTMLButtonElement>,
  });

  /** Route parameter. */
  readonly id = input.required<string>();

  protected readonly channel = computed(() => this.catalog.channel(this.id()));
  protected readonly loading = this.catalog.loading;
  protected readonly favorite = computed(() => this.prefs.favoriteIds().has(this.id()));

  private readonly native = nativeHls();

  /** Streams this browser can try, best first. */
  protected readonly streams = computed<Stream[]>(
    () => this.channel()?.streams.filter((s) => !s.safariOnly || this.native) ?? [],
  );

  protected readonly attempt = linkedSignal({ source: this.streams, computation: () => 0 });
  protected readonly status = signal<Status>('loading');
  protected readonly current = computed(() => this.streams()[this.attempt()]);

  constructor() {
    // Start keyboard focus inside the dialog, on its close button.
    afterNextRender(() => this.closeButton().nativeElement.focus());

    // Third-party player on a DOM element: effect() is the right tool here.
    effect((onCleanup) => {
      const stream = this.current();
      const video = this.video().nativeElement;
      if (!stream) {
        if (this.streams().length) this.status.set('failed');
        return;
      }
      this.status.set('loading');
      let hls: Hls | undefined;
      let cancelled = false;

      const fail = (): void => {
        if (!cancelled) this.next();
      };
      const timer = setTimeout(fail, START_TIMEOUT_MS);
      const onPlaying = (): void => {
        clearTimeout(timer);
        this.status.set('playing');
      };
      video.addEventListener('playing', onPlaying);
      video.addEventListener('error', fail);

      const play = (): void => {
        video.play().catch((e: unknown) => {
          // Autoplay with sound was refused: the user has to press play.
          if (!cancelled && e instanceof DOMException && e.name === 'NotAllowedError') {
            clearTimeout(timer);
            this.status.set('blocked');
          }
        });
      };

      if (this.native) {
        video.src = stream.url;
        play();
      } else {
        void import('hls.js').then(({ default: HlsCtor }) => {
          if (cancelled) return;
          if (!HlsCtor.isSupported()) {
            this.status.set('failed');
            return;
          }
          hls = new HlsCtor({ enableWorker: true, lowLatencyMode: false });
          hls.on(HlsCtor.Events.ERROR, (_event, data) => {
            if (data.fatal) fail();
          });
          hls.loadSource(stream.url);
          hls.attachMedia(video);
          play();
        });
      }

      onCleanup(() => {
        cancelled = true;
        clearTimeout(timer);
        video.removeEventListener('playing', onPlaying);
        video.removeEventListener('error', fail);
        hls?.destroy();
        video.removeAttribute('src');
        video.load();
      });
    });
  }

  /** Back to the page the player was opened from: Channels or Favorites. */
  protected close(): void {
    // Angular numbers its history entries; 1 means the app was opened right here, from a link.
    const opened = (history.state as { navigationId?: number } | null)?.navigationId ?? 1;
    if (opened > 1) this.location.back();
    else void this.router.navigateByUrl('/', { replaceUrl: true });
  }

  protected next(): void {
    this.attempt.update((n) => n + 1);
  }

  protected retry(): void {
    this.attempt.set(0);
  }

  protected playClicked(): void {
    void this.video().nativeElement.play();
  }

  protected toggleFavorite(): void {
    const channel = this.channel();
    if (channel) this.prefs.toggleFavorite({ id: channel.id, lang: channel.langs[0] });
  }
}

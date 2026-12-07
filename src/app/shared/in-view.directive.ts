import { DestroyRef, Directive, ElementRef, afterNextRender, inject, output } from '@angular/core';

/**
 * Emits when the element is in view, or within 600px of it, so loading starts before the user
 * reaches the end. After each emit it checks again once the page has rendered, so it keeps
 * emitting while the element stays in view (a tall screen may need several pages).
 */
@Directive({
  selector: '[appInView]',
})
export class InViewDirective {
  readonly appInView = output<void>();

  constructor() {
    const element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      let frame = 0;
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((e) => e.isIntersecting)) return;
          this.appInView.emit();
          // Re-observing makes the observer report the current state again after new
          // content has been rendered (two frames: Angular renders in the next one).
          frame = requestAnimationFrame(() => {
            frame = requestAnimationFrame(() => {
              observer.unobserve(element);
              observer.observe(element);
            });
          });
        },
        { rootMargin: '600px 0px' },
      );
      observer.observe(element);
      destroyRef.onDestroy(() => {
        cancelAnimationFrame(frame);
        observer.disconnect();
      });
    });
  }
}

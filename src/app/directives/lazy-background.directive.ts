import {
  computed,
  Directive,
  ElementRef,
  inject,
  input,
  OnDestroy,
  OnInit,
  signal,
} from '@angular/core';

// One observer shared by every instance: pages such as the infographic can
// have over a thousand of these.
const callbacks = new WeakMap<Element, () => void>();
let sharedObserver: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver {
  sharedObserver ??= new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;

        observer.unobserve(entry.target);
        callbacks.get(entry.target)?.();
        callbacks.delete(entry.target);
      }
    },
    // Start loading about a screen before the element scrolls into view.
    { rootMargin: '100% 0px' }
  );

  return sharedObserver;
}

/**
 * Sets a CSS background-image only once the element is near the viewport,
 * so off-screen images are not downloaded up front. Takes a CSS value such
 * as `url('/path/to/image.png')`.
 */
@Directive({
  selector: '[spLazyBackground]',
  host: {
    '[style.background-image]': 'backgroundImage()',
  },
})
export class LazyBackgroundDirective implements OnInit, OnDestroy {
  readonly spLazyBackground = input.required<string | null | undefined>();

  private readonly element: Element = inject(ElementRef).nativeElement;
  private readonly visible = signal(false);

  protected readonly backgroundImage = computed(() =>
    this.visible() ? (this.spLazyBackground() ?? null) : null
  );

  ngOnInit(): void {
    if (typeof IntersectionObserver === 'undefined') {
      this.visible.set(true);
      return;
    }

    callbacks.set(this.element, () => this.visible.set(true));
    getObserver().observe(this.element);
  }

  ngOnDestroy(): void {
    callbacks.delete(this.element);
    sharedObserver?.unobserve(this.element);
  }
}

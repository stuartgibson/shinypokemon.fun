import { Directive, ElementRef, inject, signal } from '@angular/core';

/**
 * Lets a page hold an element at its current height while something inside
 * it shrinks, such as a list being filtered by a search box. Without this the
 * page gets shorter under the user and the browser scrolls it up, which is
 * jarring on mobile with the keyboard open.
 *
 * Use with a template reference, e.g.
 * `<div spHoldHeight #layout="holdHeight">` and
 * `(keyup)="layout.holdWhile(search.value.length > 0)"`.
 */
@Directive({
  selector: '[spHoldHeight]',
  exportAs: 'holdHeight',
  host: {
    '[style.min-height.px]': 'minHeight()',
  },
})
export class HoldHeightDirective {
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  protected readonly minHeight = signal<number | null>(null);

  /**
   * While `active` is true, keep the element at least as tall as it was when
   * it first became active. Call it before the change that shrinks the
   * content, so the height is measured first.
   */
  holdWhile(active: boolean): void {
    if (!active) {
      this.minHeight.set(null);
      return;
    }

    if (this.minHeight() === null) {
      this.minHeight.set(this.element.offsetHeight);
    }
  }
}

import { Directive, ElementRef, OnDestroy, afterNextRender, inject } from '@angular/core';

/**
 * Efectos 2D de una tarjeta: guarda dónde está el puntero para que la tinta
 * salga de ese punto y pausa el dibujo cuando la tarjeta no se ve.
 */
@Directive({
  selector: '[appCardFx]',
  host: {
    '(pointerenter)': 'track($event)',
    '(pointermove)': 'track($event)',
    '(pointerdown)': 'track($event)',
  },
})
export class CardFx implements OnDestroy {
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private observer?: IntersectionObserver;

  constructor() {
    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      this.element.classList.add('idle');
      this.observer = new IntersectionObserver(([entry]) =>
        this.element.classList.toggle('idle', !entry.isIntersecting),
      );
      this.observer.observe(this.element);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  protected track(event: PointerEvent): void {
    const box = this.element.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    this.element.style.setProperty('--x', `${x}px`);
    this.element.style.setProperty('--y', `${y}px`);
    this.element.style.setProperty('--dx', String((x / box.width - 0.5) * 2));
    this.element.style.setProperty('--dy', String((y / box.height - 0.5) * 2));
  }
}

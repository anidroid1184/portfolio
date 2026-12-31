import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  effect,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { BoardState } from './board-state';
import type { BoardEngine } from './scene/engine';
import { GroupId, PartId, ProjectId, SECTIONS, stopProgress } from './stops';

/** Fondo 3D fijo. Carga three.js aparte para que el texto aparezca de inmediato. */
@Component({
  selector: 'app-board',
  template: '<canvas #canvas aria-hidden="true"></canvas>',
  styles: `
    :host {
      position: fixed;
      inset: 0 0 auto;
      height: 100lvh;
      z-index: 0;
    }
    canvas {
      display: block;
      width: 100%;
      height: 100%;
      opacity: 0;
      transition: opacity 0.9s ease;
    }
    canvas.ready {
      opacity: 1;
    }
  `,
})
export class Board implements AfterViewInit, OnDestroy {
  readonly group = input<GroupId>('hardware');
  readonly project = input<ProjectId | null>(null);
  readonly picked = output<PartId>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly zone = inject(NgZone);
  private readonly state = inject(BoardState);
  private readonly cleanup = new AbortController();
  private engine?: BoardEngine;
  private resizeObserver?: ResizeObserver;

  constructor() {
    effect(() => {
      // Se leen antes de usar el motor: así el efecto los sigue aunque aún no haya cargado.
      const group = this.group();
      const project = this.project();
      this.engine?.setGroup(group);
      this.engine?.setFocus(project);
    });
  }

  ngAfterViewInit(): void {
    void this.zone.runOutsideAngular(() => this.load());
  }

  ngOnDestroy(): void {
    this.cleanup.abort();
    this.resizeObserver?.disconnect();
    this.engine?.dispose();
  }

  private async load(): Promise<void> {
    const canvas = this.canvas().nativeElement;
    try {
      const [{ BoardEngine }] = await Promise.all([
        import('./scene/engine'),
        document.fonts?.load('600 40px "Funnel Display Variable"'),
        document.fonts?.load('700 40px "JetBrains Mono"'),
      ]);
      if (this.cleanup.signal.aborted) return;
      this.engine = new BoardEngine({
        canvas,
        state: this.state,
        reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
      });
    } catch {
      // Sin WebGL la página sigue siendo legible sobre el fondo liso.
      this.state.sceneAvailable.set(false);
      return;
    }
    this.engine.setGroup(this.group());
    this.engine.setFocus(this.project());
    this.listen(canvas);
    this.engine.start();
    canvas.classList.add('ready');
  }

  private listen(canvas: HTMLCanvasElement): void {
    const signal = this.cleanup.signal;
    const update = () => this.updateProgress();
    addEventListener('scroll', update, { passive: true, signal });
    addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'mouse') this.engine?.setPointer(e.clientX, e.clientY);
      },
      { passive: true, signal },
    );
    addEventListener(
      'click',
      (e) => {
        if ((e.target as Element).closest('a, button, input, [data-solid]')) return;
        const stop = this.engine?.pick(e.clientX, e.clientY);
        if (stop) this.zone.run(() => this.picked.emit(stop));
      },
      { signal },
    );
    this.resizeObserver = new ResizeObserver(() => {
      this.engine?.resize();
      update();
    });
    this.resizeObserver.observe(canvas);
    this.resizeObserver.observe(document.body);
    update();
  }

  private updateProgress(): void {
    const spans = SECTIONS.map((id) => {
      const rect = document.getElementById(id)?.getBoundingClientRect();
      return { top: rect?.top ?? 0, bottom: rect?.bottom ?? 0 };
    });
    this.engine?.setProgress(stopProgress(spans, innerHeight));
  }
}

import { Injectable, inject } from '@angular/core';
import { BoardState } from './board-state';

/** Cinco melodías cortas (semitonos desde La3), una por botón del módulo. */
const TRACKS: readonly (readonly number[])[] = [
  [0, 3, 7, 12, 7, 3, 0, -5],
  [0, 4, 7, 11, 12, 11, 7, 4],
  [0, 0, 7, 7, 9, 9, 7, 7],
  [12, 10, 7, 5, 3, 5, 7, 10],
  [0, 5, 10, 15, 10, 5, 0, 5],
];
const NOTE_SECONDS = 0.2;

/**
 * Repite la lógica del módulo DFPlayer: un toque reproduce la pista desde el
 * inicio y dos toques seguidos pausan o reanudan.
 */
@Injectable({ providedIn: 'root' })
export class AudioService {
  static readonly DOUBLE_TAP_MS = 400;

  private readonly state = inject(BoardState);
  private context?: AudioContext;
  private timer?: ReturnType<typeof setInterval>;
  private note = 0;
  private lastTap = { track: -1, at: -Infinity };

  tap(track: number, now = performance.now()): void {
    const isDouble =
      this.lastTap.track === track && now - this.lastTap.at < AudioService.DOUBLE_TAP_MS;
    this.lastTap = { track, at: isDouble ? -Infinity : now };
    if (isDouble) this.togglePause();
    else this.play(track);
  }

  stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
    this.state.track.set(null);
    this.state.paused.set(false);
  }

  private togglePause(): void {
    if (this.state.track() !== null) this.state.paused.update((p) => !p);
  }

  private play(track: number): void {
    this.note = 0;
    this.state.track.set(track);
    this.state.paused.set(false);
    if (typeof AudioContext !== 'undefined') {
      this.context ??= new AudioContext();
      void this.context.resume();
    }
    clearInterval(this.timer);
    this.timer = setInterval(() => this.playNote(), NOTE_SECONDS * 1000);
  }

  private playNote(): void {
    const track = this.state.track();
    if (track === null || this.state.paused()) return;
    const notes = TRACKS[track];
    // Cada pista suena cuatro vueltas y se detiene sola.
    if (this.note >= notes.length * 4) {
      this.stop();
      return;
    }
    const semitone = notes[this.note++ % notes.length];
    if (!this.context) return;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();
    const start = this.context.currentTime;
    oscillator.type = 'triangle';
    oscillator.frequency.value = 220 * 2 ** (semitone / 12);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.16, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + NOTE_SECONDS * 1.6);
    oscillator.connect(gain).connect(this.context.destination);
    oscillator.start(start);
    oscillator.stop(start + NOTE_SECONDS * 1.7);
  }
}

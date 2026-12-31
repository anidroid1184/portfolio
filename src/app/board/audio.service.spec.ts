import { TestBed } from '@angular/core/testing';
import { AudioService } from './audio.service';
import { BoardState } from './board-state';

describe('AudioService', () => {
  it('reproduce con un toque y pausa o reanuda con dos', () => {
    const audio = TestBed.inject(AudioService);
    const state = TestBed.inject(BoardState);
    audio.tap(2, 0);
    expect(state.track()).toBe(2);
    expect(state.paused()).toBe(false);
    audio.tap(2, 200);
    expect(state.paused()).toBe(true);
    audio.tap(2, 5000);
    expect(state.paused()).toBe(false);
    audio.stop();
    expect(state.track()).toBeNull();
  });
});

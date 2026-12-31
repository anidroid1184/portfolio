import { TestBed } from '@angular/core/testing';
import { BoardState } from '../board/board-state';
import { CommandService } from './command.service';

describe('CommandService', () => {
  const setup = () => ({
    commands: TestBed.inject(CommandService),
    board: TestBed.inject(BoardState),
  });

  it('controla la placa', () => {
    const { commands, board } = setup();
    expect(commands.run('temp 180')).toBe('pid');
    expect(board.setpoint()).toBe(180);
    expect(commands.run('byte 0xA5')).toBe('embedded');
    expect(board.byte()).toBe(0xa5);
    commands.run('led off');
    expect(board.ledsOn()).toBe(false);
  });

  it('rechaza valores inválidos sin tocar la placa', () => {
    const { commands, board } = setup();
    const before = board.byte();
    for (const bad of ['byte 300', 'byte', 'temp x', 'led', 'play 9', 'go nada', 'constructor']) {
      expect(commands.run(bad)).toBeNull();
      expect(commands.lines().at(-1)?.kind).toBe('error');
    }
    expect(board.byte()).toBe(before);
  });

  it('navega y recuerda las órdenes', () => {
    const { commands } = setup();
    expect(commands.run('whoami')).toBe('about');
    expect(commands.run('go robot')).toBe('robot');
    expect(commands.recall(-1)).toBe('go robot');
    expect(commands.recall(-1)).toBe('whoami');
  });
});

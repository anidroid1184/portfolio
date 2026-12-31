import { Injectable, inject, signal } from '@angular/core';
import { AudioService } from '../board/audio.service';
import { BoardState } from '../board/board-state';
import { StopId } from '../board/stops';
import { GROUPS, Text } from '../content/projects';
import { I18nService } from '../core/services/i18n/i18n.service';

export interface Line {
  kind: 'in' | 'out' | 'error';
  text: string;
}

const PLACES: Record<string, StopId> = {
  home: 'top',
  inicio: 'top',
  whoami: 'about',
  projects: 'roaster',
  proyectos: 'roaster',
  experience: 'experience',
  experiencia: 'experience',
  contact: 'contact',
  contacto: 'contact',
};

const HELP: { command: string; text: Text }[] = [
  {
    command: 'led on | off',
    text: { es: 'enciende o apaga la placa', en: 'power the board on or off' },
  },
  { command: 'temp 180', text: { es: 'cambia el objetivo del horno', en: 'set the oven target' } },
  { command: 'byte 0xA5', text: { es: 'escribe en los ocho LED', en: 'write to the eight LEDs' } },
  { command: 'play 3', text: { es: 'toca una pista, del 1 al 5', en: 'play a track, 1 to 5' } },
  { command: 'ls', text: { es: 'lista los proyectos', en: 'list the projects' } },
  { command: 'go pid', text: { es: 'va a un proyecto', en: 'go to a project' } },
  { command: 'whoami', text: { es: 'quién soy', en: 'about me' } },
  { command: 'clear', text: { es: 'limpia la pantalla', en: 'clear the screen' } },
];

/** Intérprete del monitor serial: responde como un firmware y controla la placa. */
@Injectable({ providedIn: 'root' })
export class CommandService {
  private readonly i18n = inject(I18nService);
  private readonly board = inject(BoardState);
  private readonly audio = inject(AudioService);

  readonly lines = signal<Line[]>([]);
  private readonly history: string[] = [];
  private cursor = 0;

  /** Ejecuta la orden y devuelve la sección a la que debe ir la página, si hay una. */
  run(input: string): StopId | null {
    const text = input.trim();
    if (!text) return null;
    this.history.push(text);
    this.cursor = this.history.length;
    this.print('in', text);

    const [name, argument = ''] = text.toLowerCase().split(/\s+/);
    if (Object.hasOwn(PLACES, name)) return this.go(PLACES[name]);
    switch (name) {
      case 'help':
      case 'ayuda':
        for (const { command, text: help } of HELP) {
          this.print('out', `${command.padEnd(13)} ${this.i18n.t(help)}`);
        }
        return null;
      case 'clear':
        this.lines.set([]);
        return null;
      case 'led':
        return this.led(argument);
      case 'temp':
        return this.temperature(argument);
      case 'byte':
        return this.byte(argument);
      case 'play':
        return this.play(argument);
      case 'ls':
        for (const group of GROUPS) {
          for (const p of group.projects)
            this.print('out', `${p.id.padEnd(13)} ${this.i18n.t(p.name)}`);
        }
        return null;
      case 'go': {
        const project = GROUPS.flatMap((g) => g.projects).find((p) => p.id === argument);
        if (project) return this.go(project.id);
        return this.fail({
          es: 'Escribe "ls" para ver los nombres.',
          en: 'Type "ls" to see the names.',
        });
      }
      default:
        return this.fail({
          es: `No conozco "${name}". Escribe "help".`,
          en: `Unknown command "${name}". Type "help".`,
        });
    }
  }

  recall(direction: -1 | 1): string {
    this.cursor = Math.min(this.history.length, Math.max(0, this.cursor + direction));
    return this.history[this.cursor] ?? '';
  }

  private led(argument: string): StopId | null {
    if (argument !== 'on' && argument !== 'off') {
      return this.fail({ es: 'Usa: led on | off', en: 'Usage: led on | off' });
    }
    this.board.ledsOn.set(argument === 'on');
    this.print('out', 'OK');
    return null;
  }

  private temperature(argument: string): StopId | null {
    const value = Number(argument);
    if (!argument || !Number.isFinite(value)) {
      return this.fail({ es: 'Usa: temp 180', en: 'Usage: temp 180' });
    }
    this.board.setSetpoint(value);
    this.print('out', `OK setpoint=${this.board.setpoint()}C`);
    return 'pid';
  }

  private byte(argument: string): StopId | null {
    const value = Number(argument);
    if (!argument || !Number.isInteger(value) || value < 0 || value > 255) {
      return this.fail({
        es: 'Usa un valor de 0 a 255, o 0x00 a 0xFF.',
        en: 'Use 0 to 255, or 0x00 to 0xFF.',
      });
    }
    this.board.setByte(value);
    this.print('out', `OK 0b${value.toString(2).padStart(8, '0')}`);
    return 'embedded';
  }

  private play(argument: string): StopId | null {
    const track = Number(argument);
    if (!Number.isInteger(track) || track < 1 || track > 5) {
      return this.fail({ es: 'Usa: play 1 a 5', en: 'Usage: play 1 to 5' });
    }
    this.audio.tap(track - 1);
    this.print('out', 'OK');
    return 'audio';
  }

  private go(stop: StopId): StopId {
    this.print('out', 'OK');
    return stop;
  }

  private fail(text: Text): null {
    this.print('error', this.i18n.t(text));
    return null;
  }

  private print(kind: Line['kind'], text: string): void {
    this.lines.update((lines) => [...lines, { kind, text }].slice(-60));
  }
}

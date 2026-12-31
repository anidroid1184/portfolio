import { Component, inject, signal } from '@angular/core';
import { AudioService } from './board/audio.service';
import { Board } from './board/board';
import { BoardState } from './board/board-state';
import { StopId } from './board/stops';
import { JOBS, LINKS, ROBOT_STATES, SKILLS, UI } from './content/profile';
import { BOM, GROUPS, Text } from './content/projects';
import { I18nService } from './core/services/i18n/i18n.service';
import { Monitor } from './monitor/monitor';

const COPY_FEEDBACK_MS = 2500;

@Component({
  selector: 'app-root',
  imports: [Board, Monitor],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly i18n = inject(I18nService);
  protected readonly state = inject(BoardState);
  protected readonly audio = inject(AudioService);

  protected readonly ui = UI;
  protected readonly links = LINKS;
  protected readonly groups = GROUPS;
  protected readonly bom = BOM;
  protected readonly jobs = JOBS;
  protected readonly skills = SKILLS;
  protected readonly robotStates = Object.entries(ROBOT_STATES);
  protected readonly bits = [7, 6, 5, 4, 3, 2, 1, 0];
  protected readonly tracks = [0, 1, 2, 3, 4];
  protected readonly copyStatus = signal<Text | null>(null);

  protected t(text: Text): string {
    return this.i18n.t(text);
  }

  protected bitOn(bit: number): boolean {
    return ((this.state.byte() >> bit) & 1) === 1;
  }

  protected binary(): string {
    return this.state.byte().toString(2).padStart(8, '0');
  }

  protected hex(): string {
    return '0x' + this.state.byte().toString(16).toUpperCase().padStart(2, '0');
  }

  protected goTo(stop: StopId): void {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const section = document.getElementById(stop);
    // Las secciones largas se leen desde arriba; las demás se centran con su pieza.
    const block = section?.classList.contains('long') ? 'start' : 'center';
    section?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block });
  }

  protected async copyEmail(): Promise<void> {
    try {
      await navigator.clipboard.writeText(LINKS.email);
      this.copyStatus.set(UI.copied);
    } catch {
      this.copyStatus.set(UI.copyFailed);
    }
    setTimeout(() => this.copyStatus.set(null), COPY_FEEDBACK_MS);
  }
}

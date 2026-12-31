import { Component, ElementRef, effect, inject, output, signal, viewChild } from '@angular/core';
import { StopId } from '../board/stops';
import { UI } from '../content/profile';
import { I18nService } from '../core/services/i18n/i18n.service';
import { CommandService } from './command.service';

@Component({
  selector: 'app-monitor',
  template: `
    <dialog #dialog aria-labelledby="monitor-title" (close)="open.set(false)">
      <header>
        <h2 id="monitor-title">{{ i18n.t(ui.monitor) }}</h2>
        <span class="mono">115200 8N1</span>
        <button type="button" class="close" (click)="hide()" [attr.aria-label]="i18n.t(ui.close)">
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13" /></svg>
        </button>
      </header>
      <div #log class="log mono" role="log">
        @for (line of commands.lines(); track $index) {
          <p [class]="line.kind">{{ line.text }}</p>
        } @empty {
          <p>
            {{
              i18n.isEs()
                ? 'Escribe "help" para ver las órdenes.'
                : 'Type "help" to see the commands.'
            }}
          </p>
        }
      </div>
      <form (submit)="submit($event)">
        <span class="mono" aria-hidden="true">&gt;</span>
        <input
          #input
          class="mono"
          type="text"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          enterkeyhint="send"
          [attr.aria-label]="i18n.isEs() ? 'Orden' : 'Command'"
          (keydown.arrowup)="recall($event, -1)"
          (keydown.arrowdown)="recall($event, 1)"
        />
        <button type="submit">{{ i18n.isEs() ? 'Enviar' : 'Send' }}</button>
      </form>
    </dialog>
  `,
  styleUrl: './monitor.css',
})
export class Monitor {
  readonly navigate = output<StopId>();
  readonly open = signal(false);

  protected readonly ui = UI;
  protected readonly i18n = inject(I18nService);
  protected readonly commands = inject(CommandService);

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly input = viewChild.required<ElementRef<HTMLInputElement>>('input');
  private readonly log = viewChild.required<ElementRef<HTMLElement>>('log');

  constructor() {
    effect(() => {
      this.commands.lines();
      const log = this.log().nativeElement;
      requestAnimationFrame(() => (log.scrollTop = log.scrollHeight));
    });
  }

  toggle(): void {
    if (this.open()) {
      this.hide();
      return;
    }
    // No es modal: la placa queda a la vista mientras se le dan órdenes.
    this.dialog().nativeElement.show();
    this.open.set(true);
    this.input().nativeElement.focus();
  }

  hide(): void {
    this.dialog().nativeElement.close();
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const input = this.input().nativeElement;
    const target = this.commands.run(input.value);
    input.value = '';
    if (target) this.navigate.emit(target);
  }

  protected recall(event: Event, direction: -1 | 1): void {
    event.preventDefault();
    this.input().nativeElement.value = this.commands.recall(direction);
  }
}

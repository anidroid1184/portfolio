import {
  Component,
  DestroyRef,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { AudioService } from './board/audio.service';
import { Board } from './board/board';
import { BoardState } from './board/board-state';
import { GroupId, PartId, ProjectId, SECTIONS, SectionId } from './board/stops';
import { CardFx } from './cards/card-fx';
import { SignalArt } from './cards/signal-art';
import { JOBS, LINKS, ROBOT_STATES, SKILLS, UI } from './content/profile';
import { BOM, GROUPS, PROJECTS, Text } from './content/projects';
import { I18nService } from './core/services/i18n/i18n.service';
import { Place } from './monitor/command.service';
import { Monitor } from './monitor/monitor';

const COPY_FEEDBACK_MS = 2500;

const isProject = (id: string): id is ProjectId => PROJECTS.some((p) => p.id === id);
const isSection = (id: string): id is SectionId => (SECTIONS as readonly string[]).includes(id);

@Component({
  selector: 'app-root',
  imports: [Board, CardFx, Monitor, SignalArt],
  templateUrl: './app.html',
  styleUrl: './app.css',
  host: { '(document:keydown.escape)': 'closeProject()' },
})
export class App {
  protected readonly i18n = inject(I18nService);
  protected readonly state = inject(BoardState);
  protected readonly audio = inject(AudioService);

  protected readonly ui = UI;
  protected readonly links = LINKS;
  protected readonly groups = GROUPS;
  protected readonly bom = BOM;
  protected readonly jobs = [
    { title: UI.work, items: JOBS.filter((job) => job.kind === 'work') },
    { title: UI.study, items: JOBS.filter((job) => job.kind === 'study') },
  ];
  protected readonly skills = SKILLS;
  protected readonly robotStates = Object.entries(ROBOT_STATES);
  protected readonly bits = [7, 6, 5, 4, 3, 2, 1, 0];
  protected readonly tracks = [0, 1, 2, 3, 4];
  protected readonly sections: { id: SectionId; label: Text }[] = [
    { id: 'top', label: UI.home },
    { id: 'experience', label: UI.experience },
    { id: 'projects', label: UI.projects },
    { id: 'about', label: UI.aboutShort },
    { id: 'contact', label: UI.contact },
  ];
  protected readonly tabs: { id: GroupId; label: Text }[] = [
    ...GROUPS.map(({ id, tab }) => ({ id, label: tab })),
    { id: 'more', label: UI.more },
  ];

  protected readonly section = signal<SectionId>('top');
  protected readonly group = signal<GroupId>('hardware');
  protected readonly projectId = signal<ProjectId | null>(null);
  protected readonly project = computed(() => PROJECTS.find((p) => p.id === this.projectId()));
  protected readonly projectGroup = computed(() =>
    GROUPS.find((g) => g.projects.some((p) => p.id === this.projectId())),
  );
  protected readonly cards = computed(
    () => GROUPS.find((g) => g.id === this.group())?.projects ?? [],
  );
  protected readonly copyStatus = signal<Text | null>(null);

  private readonly sheet = viewChild<ElementRef<HTMLElement>>('sheet');
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private opener: HTMLElement | null = null;
  /** `true` si el detalle agregó una entrada al historial que "Atrás" puede deshacer. */
  private pushed = false;

  constructor() {
    afterNextRender(() => {
      this.watchSections();
      const sync = () => this.syncWithAddress();
      addEventListener('popstate', sync);
      this.destroyRef.onDestroy(() => removeEventListener('popstate', sync));
      sync();
    });
  }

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

  protected goTo(id: SectionId, event?: Event): void {
    event?.preventDefault();
    if (this.projectId()) this.showProject(null);
    history.replaceState(null, '', address(id));
    this.scrollTo(id);
  }

  protected openPlace(place: Place): void {
    if (isProject(place)) this.openProject(place);
    else this.goTo(place);
  }

  /** Componente tocado directamente en la placa. */
  protected openPart(part: PartId): void {
    if (part === 'about') this.goTo('about');
    else if (part === 'bom') {
      this.group.set('more');
      this.goTo('projects');
    } else this.openProject(part);
  }

  protected openProject(id: ProjectId): void {
    if (id === this.projectId()) return;
    if (this.projectId()) history.replaceState(null, '', address(id));
    else {
      this.opener = document.activeElement as HTMLElement | null;
      history.pushState(null, '', address(id));
      this.pushed = true;
    }
    this.showProject(id);
  }

  protected closeProject(): void {
    if (!this.projectId()) return;
    if (this.pushed) {
      history.back();
      return;
    }
    this.showProject(null);
    history.replaceState(null, '', address('projects'));
    this.scrollTo('projects');
  }

  protected step(direction: -1 | 1): void {
    const index = PROJECTS.findIndex((p) => p.id === this.projectId());
    this.openProject(PROJECTS[(index + direction + PROJECTS.length) % PROJECTS.length].id);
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

  private showProject(id: ProjectId | null): void {
    this.projectId.set(id);
    const group = this.projectGroup()?.id;
    if (group) this.group.set(group);
    if (!id) {
      this.pushed = false;
      this.audio.stop();
    }
    // El foco se mueve cuando la página ya dejó de estar inerte.
    afterNextRender(
      () => {
        if (id) {
          const sheet = this.sheet()?.nativeElement;
          sheet?.scrollTo(0, 0);
          sheet?.focus({ preventScroll: true });
        } else this.opener?.focus({ preventScroll: true });
      },
      { injector: this.injector },
    );
  }

  private syncWithAddress(): void {
    const id = location.hash.slice(1);
    if (isProject(id)) this.showProject(id);
    else {
      if (this.projectId()) this.showProject(null);
      else if (isSection(id) && id !== 'top') this.scrollTo(id);
    }
  }

  private scrollTo(id: SectionId): void {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }

  /** Marca en el menú la sección que cruza el centro de la pantalla. */
  private watchSections(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (current) this.section.set(current.target.id as SectionId);
      },
      { rootMargin: '-45% 0px -54% 0px' },
    );
    for (const id of SECTIONS) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    this.destroyRef.onDestroy(() => observer.disconnect());
  }
}

/** La página usa `<base href>`, así que un "#ancla" sola apuntaría a otra ruta. */
function address(id: string): string {
  return location.pathname + location.search + (id === 'top' ? '' : '#' + id);
}

import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { SECTIONS } from './board/stops';
import { BOM, GROUPS } from './content/projects';
import { I18nService } from './core/services/i18n/i18n.service';

describe('App', () => {
  beforeEach(() => {
    window.matchMedia ??= (() => ({ matches: true })) as never;
    Element.prototype.scrollIntoView ??= () => undefined;
    Element.prototype.scrollTo ??= () => undefined;
    history.replaceState(null, '', '/');
    const i18n = TestBed.inject(I18nService);
    if (!i18n.isEs()) i18n.toggle();
  });

  const render = async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page = fixture.nativeElement as HTMLElement;
    const click = async (element: Element | null | undefined) => {
      (element as HTMLElement).click();
      await fixture.whenStable();
    };
    const tab = (name: string) =>
      [...page.querySelectorAll('.tabs button')].find((b) => b.textContent?.trim() === name);
    return { fixture, page, click, tab };
  };

  it('ordena las secciones con experiencia antes que proyectos y las enlaza en el menú', async () => {
    const { page } = await render();
    const ids = [...page.querySelectorAll('main > section')].map((s) => s.id);
    expect(ids).toEqual([...SECTIONS]);
    expect(ids.indexOf('experience')).toBeLessThan(ids.indexOf('projects'));
    const links = [...page.querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
    expect(links).toEqual(SECTIONS.map((id) => '#' + id));
  });

  it('muestra cada proyecto en su categoría, con dibujo y detalle', async () => {
    const { page, click, tab } = await render();
    for (const group of GROUPS) {
      await click(tab(group.tab.es));
      const cards = [...page.querySelectorAll('.card.project')];
      expect(cards.length).toBe(group.projects.length);
      for (const [i, project] of group.projects.entries()) {
        expect(cards[i].textContent).toContain(project.name.es);
        expect(cards[i].querySelectorAll('app-signal-art svg > *').length).toBeGreaterThan(1);
      }
      const demos = [...page.querySelectorAll('.card.project .demo')].map((a) =>
        a.getAttribute('href'),
      );
      expect(demos).toEqual(group.projects.flatMap((p) => p.demo ?? []));
    }
    const links = [...page.querySelectorAll('a')].map((a) => a.href);
    for (const item of BOM) expect(links).toContain(item.code);
  });

  it('abre el detalle, pasa al siguiente y lo cierra', async () => {
    const { fixture, page, click } = await render();
    expect(page.querySelector('.sheet')).toBeNull();
    await click(page.querySelector('.card.project .open'));
    expect(page.querySelector('.sheet h2')?.textContent).toBe(GROUPS[0].projects[0].name.es);
    expect(location.hash).toBe('#electrolingo');
    await click(page.querySelector('.sheet [aria-label="Siguiente"]'));
    expect(page.querySelector('.sheet h2')?.textContent).toBe(GROUPS[0].projects[1].name.es);
    const closed = new Promise((resolve) => addEventListener('popstate', resolve, { once: true }));
    await click(page.querySelector('.sheet [aria-label="Cerrar"]'));
    await closed;
    await fixture.whenStable();
    expect(page.querySelector('.sheet')).toBeNull();
    expect(location.hash).toBe('');
  });

  it('abre un proyecto desde su enlace directo', async () => {
    history.replaceState(null, '', '#plc');
    const { fixture, page } = await render();
    await fixture.whenStable();
    expect(page.querySelector('.sheet h2')?.textContent).toBe('OpenPLC Lab');
  });

  it('traduce la página', async () => {
    const { fixture, page } = await render();
    expect(page.querySelector('#about h2')?.textContent).toBe('Quién soy');
    TestBed.inject(I18nService).toggle();
    await fixture.whenStable();
    expect(page.querySelector('#about h2')?.textContent).toBe('About me');
    expect(page.querySelector('#experience')?.textContent).toContain('Freelance developer');
    expect(document.documentElement.lang).toBe('en');
  });
});

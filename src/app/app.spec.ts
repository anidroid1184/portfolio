import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { STOPS } from './board/stops';
import { BOM, GROUPS } from './content/projects';
import { I18nService } from './core/services/i18n/i18n.service';

describe('App', () => {
  const render = async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return { fixture, page: fixture.nativeElement as HTMLElement };
  };

  it('tiene una sección por parada de cámara, en el mismo orden', async () => {
    const { page } = await render();
    const ids = [...page.querySelectorAll('main section')].map((s) => s.id);
    expect(ids).toEqual(STOPS.map((s) => s.id));
  });

  it('muestra todos los proyectos con enlaces a su código', async () => {
    const { page } = await render();
    const links = [...page.querySelectorAll('a')].map((a) => a.href);
    for (const project of GROUPS.flatMap((g) => g.projects)) {
      expect(page.textContent).toContain(TestBed.inject(I18nService).t(project.name));
      expect(links).toContain(project.code);
    }
    for (const item of BOM) expect(links).toContain(item.code);
  });

  it('traduce toda la página', async () => {
    const { fixture, page } = await render();
    const i18n = TestBed.inject(I18nService);
    if (!i18n.isEs()) i18n.toggle();
    await fixture.whenStable();
    expect(page.querySelector('#about h2')?.textContent).toBe('Quién soy');
    i18n.toggle();
    await fixture.whenStable();
    expect(page.querySelector('#about h2')?.textContent).toBe('About me');
    expect(page.querySelector('#pid')?.textContent).toContain('thermocouple');
    expect(document.documentElement.lang).toBe('en');
  });
});

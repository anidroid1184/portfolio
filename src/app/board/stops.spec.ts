import { SECTIONS, sectionView, stopProgress } from './stops';
import { route } from './scene/traces';

describe('stopProgress', () => {
  const spans = (scroll: number) =>
    [0, 1500, 3000].map((top) => ({ top: top - scroll, bottom: top + 1500 - scroll }));

  it('se detiene mientras la sección llena la pantalla', () => {
    expect(stopProgress(spans(0), 1000)).toBe(0);
    expect(stopProgress(spans(500), 1000)).toBe(0);
    expect(stopProgress(spans(1700), 1000)).toBe(1);
    expect(stopProgress(spans(3400), 1000)).toBe(2);
  });

  it('va por la mitad cuando dos secciones se reparten la pantalla', () => {
    expect(stopProgress(spans(1000), 1000)).toBeCloseTo(0.5);
  });

  it('nunca retrocede al bajar', () => {
    let previous = 0;
    for (let y = 0; y <= 3500; y += 20) {
      const now = stopProgress(spans(y), 1000);
      expect(now).toBeGreaterThanOrEqual(previous);
      previous = now;
    }
  });

  it('la vista de proyectos cambia con la categoría y las demás no', () => {
    const targets = (['hardware', 'learning', 'products', 'more'] as const).map((g) =>
      sectionView('projects', g).target.join(),
    );
    expect(new Set(targets).size).toBe(4);
    for (const id of SECTIONS.filter((s) => s !== 'projects')) {
      expect(sectionView(id, 'hardware')).toEqual(sectionView(id, 'more'));
    }
  });
});

describe('route', () => {
  it('une los extremos solo con tramos rectos o de 45°', () => {
    const path = route([4, -4.7], [-22, -11], -7, 'z');
    expect(path[0]).toEqual([4, -4.7]);
    expect(path.at(-1)).toEqual([-22, -11]);
    for (let i = 1; i < path.length; i++) {
      const dx = Math.abs(path[i][0] - path[i - 1][0]);
      const dz = Math.abs(path[i][1] - path[i - 1][1]);
      expect(dx < 1e-6 || dz < 1e-6 || Math.abs(dx - dz) < 1e-6).toBe(true);
    }
  });
});

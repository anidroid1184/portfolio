import { route } from './traces';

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

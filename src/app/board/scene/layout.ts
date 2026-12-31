import type { PartId } from '../stops';
import { Trace, route } from './traces';

export const BOARD = { width: 76, depth: 48, thickness: 0.7 } as const;
export const POWER_ORIGIN = [-36, 0] as const;

/** Cada red conecta un componente con el microcontrolador central. */
export const NETS: Partial<Record<PartId, number>> = {
  solar: 1,
  roaster: 2,
  pid: 3,
  robot: 4,
  audio: 5,
  atmos: 6,
  bom: 7,
  uart: 8,
  electrolingo: 9,
  plc: 10,
  embedded: 11,
  sobremesa: 12,
  tx: 13,
  about: 0,
};

const MCU = 4.7;

interface Bundle {
  net: number;
  count: number;
  /** Centro de los pines de destino en x. */
  x: number;
  /** Borde del componente en z, sin signo. */
  z: number;
  pitch: number;
}

/** Mitad superior e inferior: los haces lejanos usan los carriles cercanos al chip. */
const TOP_LEFT: Bundle[] = [
  { net: 2, count: 6, x: -22, z: 11, pitch: 0.8 },
  { net: 3, count: 5, x: -6, z: 12, pitch: 0.7 },
];
const TOP_RIGHT: Bundle[] = [
  { net: 5, count: 5, x: 27, z: 11, pitch: 0.8 },
  { net: 4, count: 6, x: 11, z: 10, pitch: 0.8 },
];
const BOTTOM_LEFT: Bundle[] = [
  { net: 8, count: 5, x: -24, z: 10.5, pitch: 0.8 },
  { net: 9, count: 4, x: -8, z: 12, pitch: 0.8 },
];
const BOTTOM_RIGHT: Bundle[] = [
  { net: 12, count: 2, x: 31, z: 12, pitch: 0.8 },
  { net: 11, count: 8, x: 19.5, z: 13, pitch: 1.2 },
  { net: 10, count: 4, x: 6, z: 12, pitch: 0.8 },
];

function fan(bundles: Bundle[], sideX: 1 | -1, sideZ: 1 | -1): Trace[] {
  const total = bundles.reduce((n, b) => n + b.count, 0);
  const step = Math.min(0.4, 4.2 / total);
  const traces: Trace[] = [];
  let k = 0;
  for (const bundle of bundles) {
    for (let i = 0; i < bundle.count; i++, k++) {
      const fromX = sideX * (4.3 - k * step);
      const toX = bundle.x + sideX * ((bundle.count - 1) / 2 - i) * bundle.pitch;
      const lane = sideZ * (5.7 + k * 0.36);
      traces.push({
        net: bundle.net,
        width: 0.15,
        points: route([fromX, sideZ * MCU], [toX, sideZ * bundle.z], lane, 'z'),
      });
    }
  }
  return traces;
}

export function buildTraces(): Trace[] {
  const traces: Trace[] = [
    ...fan(TOP_LEFT, -1, -1),
    ...fan(TOP_RIGHT, 1, -1),
    ...fan(BOTTOM_LEFT, -1, 1),
    ...fan(BOTTOM_RIGHT, 1, 1),
  ];
  // Alimentación: tres pistas anchas desde el conector.
  for (const z of [-1.4, 0, 1.4]) {
    traces.push({
      net: 1,
      width: 0.5,
      points: [
        [-34, z],
        [-MCU, z],
      ],
    });
  }
  for (const z of [-3, -2.4, 2.4, 3]) {
    traces.push({
      net: 1,
      width: 0.15,
      points: route([-16, z * 1.3], [-MCU, z], -10 + Math.abs(z), 'x'),
    });
  }
  // Editor de terminal: datos entre las pistas de alimentación.
  for (const z of [-0.85, -0.55, 0.55, 0.85]) {
    traces.push({
      net: 13,
      width: 0.15,
      points: [
        [-10, z],
        [-MCU, z],
      ],
    });
  }
  // Memorias y nodo de sensores a la derecha del chip.
  for (const [i, z] of [-3.6, -3, 3, 3.6].entries()) {
    traces.push({
      net: 7,
      width: 0.15,
      points: route([MCU, z * 0.75], [10, z * 1.25], 7 + (i % 3) * 0.4, 'x'),
    });
  }
  for (const z of [-1.95, -1.6, 1.6, 1.95]) {
    traces.push({
      net: 6,
      width: 0.15,
      points: [
        [MCU, z],
        [24, z],
      ],
    });
  }
  return traces;
}

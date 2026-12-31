/** Paradas de la cámara, en el mismo orden en que aparecen al bajar. */
export type StopId =
  | 'top'
  | 'about'
  | 'roaster'
  | 'pid'
  | 'robot'
  | 'uart'
  | 'audio'
  | 'atmos'
  | 'electrolingo'
  | 'plc'
  | 'embedded'
  | 'sobremesa'
  | 'solar'
  | 'bom'
  | 'experience'
  | 'contact';

export interface Stop {
  id: StopId;
  /** Punto de la placa que mira la cámara. */
  target: readonly [number, number, number];
  distance: number;
  /** Distancia en pantallas angostas, si la general queda muy lejos. */
  narrowDistance?: number;
  /** Ángulos en grados: giro alrededor del punto y altura sobre la placa. */
  azimuth: number;
  elevation: number;
}

export const STOPS: readonly Stop[] = [
  { id: 'top', target: [2, 0, 0], distance: 50, narrowDistance: 36, azimuth: 26, elevation: 36 },
  { id: 'about', target: [0, 0.5, 0], distance: 21, azimuth: -24, elevation: 38 },
  { id: 'roaster', target: [-22, 3, -16], distance: 25, azimuth: 16, elevation: 26 },
  { id: 'pid', target: [-5, 1.4, -16], distance: 22, azimuth: -18, elevation: 36 },
  { id: 'robot', target: [11, 0.6, -16], distance: 22, azimuth: 24, elevation: 42 },
  { id: 'uart', target: [-24, 1, 15], distance: 23, azimuth: 20, elevation: 40 },
  { id: 'audio', target: [27, 1, -15], distance: 21, azimuth: -20, elevation: 40 },
  { id: 'atmos', target: [28, 1.8, 0], distance: 22, azimuth: -34, elevation: 30 },
  { id: 'electrolingo', target: [-8, 1.6, 16], distance: 22, azimuth: -22, elevation: 34 },
  { id: 'plc', target: [6, 2.6, 16], distance: 23, azimuth: 22, elevation: 24 },
  { id: 'embedded', target: [19.5, 0.6, 16], distance: 23, azimuth: -14, elevation: 40 },
  { id: 'sobremesa', target: [31, 1.8, 15], distance: 17, azimuth: -28, elevation: 32 },
  { id: 'solar', target: [-20, 1.8, 0], distance: 23, azimuth: 30, elevation: 32 },
  { id: 'bom', target: [14, 0.4, 0], distance: 20, azimuth: 34, elevation: 46 },
  { id: 'experience', target: [0, 0, 6], distance: 42, azimuth: -38, elevation: 30 },
  { id: 'contact', target: [0, 0, 0], distance: 56, azimuth: 0, elevation: 62 },
];

/** Tramo de la página en el que una sección llena la pantalla. */
export interface Span {
  top: number;
  bottom: number;
}

/**
 * Posición continua en la lista de paradas. La cámara se queda quieta mientras
 * una sección llena la pantalla y viaja cuando dos secciones la comparten.
 */
export function stopProgress(spans: readonly Span[], viewportHeight: number): number {
  for (let i = 0; i < spans.length - 1; i++) {
    const boundary = spans[i].bottom;
    if (boundary >= viewportHeight) return i;
    if (boundary > 0) {
      const t = 1 - boundary / viewportHeight;
      return i + t * t * (3 - 2 * t);
    }
  }
  return Math.max(0, spans.length - 1);
}

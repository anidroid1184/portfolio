/** Secciones de la página, en orden. */
export const SECTIONS = ['top', 'experience', 'projects', 'about', 'contact'] as const;
export type SectionId = (typeof SECTIONS)[number];

/** Componentes de la placa que tienen su propio detalle. */
export type ProjectId =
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
  | 'solar';

export type GroupId = 'hardware' | 'learning' | 'products' | 'more';

/** Todo lo que se puede tocar en la placa: proyectos, el chip central y las memorias. */
export type PartId = ProjectId | 'about' | 'bom';

export interface View {
  /** Punto de la placa que mira la cámara. */
  target: readonly [number, number, number];
  distance: number;
  /** Distancia en pantallas angostas, si la general queda muy lejos. */
  narrowDistance?: number;
  /** Ángulos en grados: giro alrededor del punto y altura sobre la placa. */
  azimuth: number;
  elevation: number;
  /** Cuánto se corre la pieza para dejarle espacio al texto, de 0 a 1. */
  offset: number;
}

const GROUP_VIEWS: Record<GroupId, View> = {
  hardware: { target: [2, 0, -12], distance: 46, azimuth: 18, elevation: 38, offset: 0 },
  learning: { target: [6, 0, 13], distance: 36, azimuth: -20, elevation: 34, offset: 0 },
  products: { target: [-12, 0, 3], distance: 42, azimuth: 34, elevation: 34, offset: 0 },
  more: { target: [14, 0, 0], distance: 24, azimuth: 30, elevation: 44, offset: 0 },
};

/** Vista de cada sección; la de proyectos depende de la categoría elegida. */
export function sectionView(id: SectionId, group: GroupId): View {
  switch (id) {
    case 'top':
      return {
        target: [2, 0, 0],
        distance: 50,
        narrowDistance: 36,
        azimuth: 26,
        elevation: 36,
        offset: 1,
      };
    case 'experience':
      return { target: [-6, 0, 4], distance: 44, azimuth: -32, elevation: 32, offset: 0 };
    case 'projects':
      return GROUP_VIEWS[group];
    case 'about':
      return { target: [0, 0.5, 0], distance: 24, azimuth: -24, elevation: 38, offset: 1 };
    case 'contact':
      return { target: [0, 0, 0], distance: 58, azimuth: 0, elevation: 58, offset: 0 };
  }
}

export const PROJECT_VIEWS: Record<ProjectId, View> = {
  roaster: { target: [-22, 3, -16], distance: 25, azimuth: 16, elevation: 26, offset: 1 },
  pid: { target: [-5, 1.4, -16], distance: 22, azimuth: -18, elevation: 36, offset: 1 },
  robot: { target: [11, 0.6, -16], distance: 22, azimuth: 24, elevation: 42, offset: 1 },
  uart: { target: [-24, 1, 15], distance: 23, azimuth: 20, elevation: 40, offset: 1 },
  audio: { target: [27, 1, -15], distance: 21, azimuth: -20, elevation: 40, offset: 1 },
  atmos: { target: [28, 1.8, 0], distance: 22, azimuth: -34, elevation: 30, offset: 1 },
  electrolingo: { target: [-8, 1.6, 16], distance: 22, azimuth: -22, elevation: 34, offset: 1 },
  plc: { target: [6, 2.6, 16], distance: 23, azimuth: 22, elevation: 24, offset: 1 },
  embedded: { target: [19.5, 0.6, 16], distance: 23, azimuth: -14, elevation: 40, offset: 1 },
  sobremesa: { target: [31, 1.8, 15], distance: 17, azimuth: -28, elevation: 32, offset: 1 },
  solar: { target: [-20, 1.8, 0], distance: 23, azimuth: 30, elevation: 32, offset: 1 },
};

/** Tramo de la página en el que una sección llena la pantalla. */
export interface Span {
  top: number;
  bottom: number;
}

/**
 * Posición continua en la lista de secciones. La cámara se queda quieta mientras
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

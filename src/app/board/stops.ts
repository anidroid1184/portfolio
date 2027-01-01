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
  | 'tx'
  | 'solar';

export type GroupId = 'new' | 'hardware' | 'more';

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

/** La placa completa, como objeto, en el inicio. */
export const HOME_VIEW: View = {
  target: [0, 0, 0],
  distance: 150,
  narrowDistance: 182,
  azimuth: 28,
  elevation: 42,
  offset: 1,
};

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
  tx: { target: [-10.4, 1.9, 0.2], distance: 17, azimuth: -18, elevation: 30, offset: 1 },
  solar: { target: [-20, 1.8, 0], distance: 23, azimuth: 30, elevation: 32, offset: 1 },
};

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Paleta de la placa: máscara color ciruela, oro ENIG y serigrafía clara. */
export const COLORS = {
  mask: 0x3d1457,
  silk: '#f3ecdf',
  glow: 0xffb347,
} as const;

const standard = (color: number, roughness: number, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });

export function createMaterials() {
  return {
    gold: standard(0xf2bd55, 0.28, 1),
    steel: standard(0xc9ccd2, 0.32, 1),
    dull: standard(0x8f949c, 0.5, 1),
    plastic: standard(0x17151b, 0.52),
    darkPlastic: standard(0x0b0a0e, 0.7),
    rubber: standard(0x26222c, 0.92),
    white: standard(0xece7dc, 0.6),
    cream: standard(0xd9c7a0, 0.6),
    red: standard(0xb3202c, 0.5),
    blue: standard(0x1f4fa8, 0.45),
    green: standard(0x1f7a4d, 0.55),
    orange: standard(0xe2701f, 0.5),
    copper: standard(0xc8713b, 0.38, 1),
    ceramic: standard(0xf6f2ea, 0.22),
    coffee: standard(0x3a1a0b, 0.3),
    milk: standard(0xe9cda4, 0.4),
    tan: standard(0xb98a5b, 0.6),
  };
}
export type Materials = ReturnType<typeof createMaterials>;
export type MaterialName = keyof Materials;

type Vec3 = readonly [number, number, number];

/** Reúne piezas fijas y las une por material, para dibujar cada parte en pocas llamadas. */
export class Batch {
  private readonly byMaterial = new Map<MaterialName, THREE.BufferGeometry[]>();

  add(
    geometry: THREE.BufferGeometry,
    material: MaterialName,
    position: Vec3,
    rotation: Vec3 = [0, 0, 0],
  ): this {
    const flat = geometry.index ? geometry.toNonIndexed() : geometry;
    flat.applyMatrix4(
      new THREE.Matrix4().compose(
        new THREE.Vector3(...position),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation)),
        new THREE.Vector3(1, 1, 1),
      ),
    );
    const list = this.byMaterial.get(material);
    if (list) list.push(flat);
    else this.byMaterial.set(material, [flat]);
    return this;
  }

  /** Caja con bordes suaves apoyada en `y`. */
  box(m: MaterialName, w: number, h: number, d: number, at: Vec3, radius = 0.08, rot?: Vec3): this {
    const r = Math.min(radius, w / 2.01, h / 2.01, d / 2.01);
    const geometry =
      radius > 0 ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
    return this.add(geometry, m, [at[0], at[1] + h / 2, at[2]], rot);
  }

  cylinder(m: MaterialName, r: number, h: number, at: Vec3, rot?: Vec3, topRadius = r): this {
    return this.add(
      new THREE.CylinderGeometry(topRadius, r, h, r > 2 ? 72 : 28),
      m,
      [at[0], at[1] + h / 2, at[2]],
      rot,
    );
  }

  build(materials: Materials): THREE.Group {
    const group = new THREE.Group();
    for (const [name, geometries] of this.byMaterial) {
      const mesh = new THREE.Mesh(mergeGeometries(geometries), materials[name]);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      geometries.forEach((g) => g.dispose());
    }
    return group;
  }
}

/** Texto de serigrafía impreso sobre la placa o sobre un componente. */
export function silkLabel(
  text: string,
  height: number,
  options: { color?: string; weight?: number; stretch?: string } = {},
): THREE.Mesh {
  const { color = COLORS.silk, weight = 600, stretch = 'condensed' } = options;
  const px = 96;
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;
  const font = `${weight} ${px}px "Saira Variable", sans-serif`;
  const setup = () => {
    ctx.font = font;
    if ('fontStretch' in ctx) ctx.fontStretch = stretch as CanvasFontStretch;
  };
  setup();
  canvas.width = Math.ceil(ctx.measureText(text).width) + 16;
  canvas.height = px * 1.25;
  setup();
  ctx.fillStyle = color;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 8, canvas.height / 2);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry((height * canvas.width) / canvas.height, height),
    new THREE.MeshStandardMaterial({
      map: texture,
      transparent: true,
      roughness: 0.8,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = true;
  return mesh;
}

/** Marco rectangular de serigrafía alrededor de un componente. */
export function silkOutline(width: number, depth: number, line = 0.09): THREE.Mesh {
  const outer = new THREE.Shape();
  const w = width / 2;
  const d = depth / 2;
  outer.moveTo(-w, -d).lineTo(w, -d).lineTo(w, d).lineTo(-w, d).closePath();
  const inner = new THREE.Path();
  inner
    .moveTo(-w + line, -d + line)
    .lineTo(-w + line, d - line)
    .lineTo(w - line, d - line)
    .lineTo(w - line, -d + line)
    .closePath();
  outer.holes.push(inner);
  const mesh = new THREE.Mesh(
    new THREE.ShapeGeometry(outer),
    new THREE.MeshStandardMaterial({ color: COLORS.silk, roughness: 0.8 }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.015;
  mesh.receiveShadow = true;
  return mesh;
}

/** Pantalla dibujada en un canvas; solo se redibuja unas pocas veces por segundo. */
export class Display {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly texture: THREE.CanvasTexture;
  private last = -Infinity;

  constructor(
    width: number,
    height: number,
    private readonly pw: number,
    private readonly ph: number,
    private readonly draw: (ctx: CanvasRenderingContext2D, w: number, h: number, t: number) => void,
    private readonly fps = 12,
  ) {
    const canvas = document.createElement('canvas');
    canvas.width = pw;
    canvas.height = ph;
    this.ctx = canvas.getContext('2d')!;
    this.texture = new THREE.CanvasTexture(canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 4;
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ map: this.texture, toneMapped: false }),
    );
  }

  update(t: number, power: number): void {
    this.mesh.material.color.setScalar(0.04 + 0.96 * power);
    if (t - this.last < 1 / this.fps) return;
    this.last = t;
    this.draw(this.ctx, this.pw, this.ph, t);
    this.texture.needsUpdate = true;
  }
}

let glowTexture: THREE.Texture | undefined;
function getGlowTexture(): THREE.Texture {
  if (glowTexture) return glowTexture;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(0.16, 'rgba(255,255,255,.55)');
  gradient.addColorStop(0.45, 'rgba(255,255,255,.13)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  glowTexture = new THREE.CanvasTexture(canvas);
  return glowTexture;
}

/** Punto de luz con halo y reflejo sobre la placa. Evita usar posprocesado. */
export class Glow {
  readonly group = new THREE.Group();
  private readonly halo: THREE.Sprite;
  private readonly pool: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;

  constructor(color: number, size: number, floorOffset = 0.4) {
    const shared = {
      map: getGlowTexture(),
      color,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    };
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial(shared));
    this.halo.scale.setScalar(size);
    this.pool = new THREE.Mesh(
      new THREE.PlaneGeometry(size * 2, size * 2),
      new THREE.MeshBasicMaterial(shared),
    );
    this.pool.rotation.x = -Math.PI / 2;
    this.pool.position.y = -floorOffset + 0.03;
    this.group.add(this.halo, this.pool);
  }

  set(level: number): void {
    this.group.visible = level > 0.01;
    this.halo.material.opacity = Math.min(1, level);
    this.pool.material.opacity = Math.min(1, level) * 0.42;
  }
}

/** LED de 5 mm o de montaje superficial con brillo regulable. */
export class Led {
  readonly group = new THREE.Group();
  private readonly material: THREE.MeshStandardMaterial;
  private readonly glow: Glow;

  constructor(
    color: number,
    { through = false, size = 1 }: { through?: boolean; size?: number } = {},
  ) {
    this.material = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0,
      roughness: 0.25,
      transparent: true,
      opacity: 0.92,
    });
    const top = through ? 0.75 * size : 0.12 * size;
    if (through) {
      const dome = new THREE.CapsuleGeometry(0.42 * size, 0.5 * size, 6, 20);
      const lens = new THREE.Mesh(dome, this.material);
      lens.position.y = 0.72 * size;
      lens.castShadow = true;
      const rim = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5 * size, 0.5 * size, 0.16 * size, 24),
        this.material,
      );
      rim.position.y = 0.2 * size;
      this.group.add(lens, rim);
    } else {
      const chip = new THREE.Mesh(
        new RoundedBoxGeometry(0.62 * size, 0.24 * size, 0.36 * size, 2, 0.05),
        this.material,
      );
      chip.position.y = 0.12 * size;
      this.group.add(chip);
    }
    this.glow = new Glow(color, (through ? 3.4 : 1.9) * size, top);
    this.glow.group.position.y = top;
    this.group.add(this.glow.group);
    this.set(0);
  }

  set(level: number): void {
    this.material.emissiveIntensity = level * 1.5;
    this.glow.set(level * 0.85);
  }
}

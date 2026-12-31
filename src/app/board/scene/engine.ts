import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { BoardState } from '../board-state';
import { GroupId, PROJECT_VIEWS, PartId, ProjectId, SECTIONS, View, sectionView } from '../stops';
import { Batch, COLORS, Led, Materials, createMaterials, silkLabel } from './kit';
import { BOARD, NETS, POWER_ORIGIN, buildTraces } from './layout';
import { Part, buildParts } from './parts';
import { CurrentUniforms, traceGeometry, traceMaterial } from './traces';

export interface EngineOptions {
  canvas: HTMLCanvasElement;
  state: BoardState;
  reducedMotion: boolean;
}

const FULL_POWER = 100;

/** Dibuja la placa y mueve la cámara según el avance de la página. */
export class BoardEngine {
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(32, 1, 0.5, 260);
  private readonly timer = new THREE.Timer();
  private readonly materials: Materials = createMaterials();
  private readonly parts: Part[];
  private readonly statusLeds: Led[] = [];
  private readonly uniforms: CurrentUniforms = {
    uTime: { value: 0 },
    uFront: { value: 0 },
    uActive: { value: -1 },
  };
  private readonly position = new THREE.Vector3();
  private readonly look = new THREE.Vector3();
  private readonly pointer = new THREE.Vector2();
  private readonly tilt = new THREE.Vector2();
  private readonly raycaster = new THREE.Raycaster();

  private progress = 0;
  private group: GroupId = 'hardware';
  private focus: ProjectId | null = null;
  /** Vista que se dibuja: persigue a la deseada con suavidad. */
  private pose?: Pose;
  private width = 1;
  private height = 1;
  private pixelRatio: number;
  private slowFrames = 0;
  private time = 0;

  constructor(private readonly options: EngineOptions) {
    const { canvas, reducedMotion } = options;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.pixelRatio = Math.min(window.devicePixelRatio, 1.75);

    this.scene.background = new THREE.Color(0x04252c);
    this.scene.fog = new THREE.Fog(0x04252c, 48, 130);
    this.addLights();
    this.addBoard();
    this.parts = buildParts(this.materials);
    for (const part of this.parts) this.scene.add(part.group);

    // Las sombras se calculan una sola vez para no recargar los celulares.
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.shadowMap.needsUpdate = true;
    if (reducedMotion) {
      this.uniforms.uFront.value = FULL_POWER;
      this.time = 18;
    }
    this.resize();
  }

  start(): void {
    this.renderer.setAnimationLoop((now) => this.frame(now));
  }

  dispose(): void {
    this.renderer.setAnimationLoop(null);
    this.renderer.dispose();
  }

  setProgress(value: number): void {
    this.progress = value;
  }

  /** Categoría visible en la sección de proyectos. */
  setGroup(group: GroupId): void {
    this.group = group;
  }

  /** Lleva la cámara a un proyecto, o la devuelve a la sección con `null`. */
  setFocus(project: ProjectId | null): void {
    this.focus = project;
  }

  setPointer(x: number, y: number): void {
    this.pointer.set((x / this.width) * 2 - 1, (y / this.height) * 2 - 1);
  }

  /** Componente que hay bajo un punto de la pantalla. */
  pick(x: number, y: number): PartId | null {
    this.raycaster.setFromCamera(
      new THREE.Vector2((x / this.width) * 2 - 1, 1 - (y / this.height) * 2),
      this.camera,
    );
    const hits = this.raycaster.intersectObjects(
      this.parts.map((p) => p.group),
      true,
    );
    let node: THREE.Object3D | null = hits[0]?.object ?? null;
    while (node && !node.userData['stop']) node = node.parent;
    return (node?.userData['stop'] as PartId | undefined) ?? null;
  }

  resize(): void {
    const { clientWidth, clientHeight } = this.renderer.domElement;
    this.width = clientWidth || 1;
    this.height = clientHeight || 1;
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.width, this.height, false);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
  }

  private addLights(): void {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.42;
    pmrem.dispose();
    const key = new THREE.DirectionalLight(0xfff1dc, 2.3);
    key.position.set(-26, 44, 24);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = key.shadow.camera.bottom = -44;
    key.shadow.camera.right = key.shadow.camera.top = 44;
    key.shadow.camera.far = 120;
    key.shadow.bias = -0.0006;
    key.shadow.normalBias = 0.04;
    key.shadow.radius = 3;
    const rim = new THREE.DirectionalLight(0x86e4f2, 0.8);
    rim.position.set(30, 14, -34);
    this.scene.add(key, rim);
  }

  private addBoard(): void {
    const { width, depth, thickness } = BOARD;
    const mask = new THREE.MeshStandardMaterial({
      color: COLORS.mask,
      roughness: 0.36,
      metalness: 0.25,
    });
    const base = new THREE.Mesh(new RoundedBoxGeometry(width, thickness, depth, 3, 0.3), mask);
    base.position.y = -thickness / 2;
    base.receiveShadow = true;
    const traces = new THREE.Mesh(
      traceGeometry(buildTraces()),
      traceMaterial(this.uniforms, [POWER_ORIGIN[0], POWER_ORIGIN[1]]),
    );
    traces.receiveShadow = true;
    this.scene.add(base, traces, this.addSmallParts(), this.addVias());
    const title = silkLabel('VALENCIA LONDOÑO', 1.5, { weight: 700 });
    title.position.set(-24, 0.03, 22.7);
    const revision = silkLabel('REV 2026 · UNIVALLE', 0.9);
    revision.position.set(28, 0.03, 22.8);
    this.scene.add(title, revision);
  }

  /** Conector USB-C, resistencias, condensadores y tornillos de las esquinas. */
  private addSmallParts(): THREE.Group {
    const b = new Batch();
    b.box('steel', 3.4, 1.3, 3.6, [-37, 0, 0], 0.55);
    b.box('darkPlastic', 0.4, 0.75, 2.7, [-38.6, 0.28, 0], 0.18);
    b.box('steel', 3.2, 1.05, 1.3, [0, 0, 8.6], 0.5);
    for (const x of [-35.6, 35.6])
      for (const z of [-21.6, 21.6]) {
        b.cylinder('gold', 1.35, 0.05, [x, 0, z]);
        b.cylinder('steel', 0.85, 0.4, [x, 0.03, z]);
        b.box('darkPlastic', 1.1, 0.03, 0.2, [x, 0.42, z], 0, [0, 0.6, 0]);
      }
    const chips: [number, number, number][] = [
      [-13.5, -4.6, 0],
      [-13.5, 4.8, 0],
      [-11.8, 4.8, 0],
      [7.4, -5, 1],
      [7.4, 5.2, 1],
      [22, -5.6, 0],
      [22, 5.8, 0],
      [23.6, -5.6, 0],
      [-31, -6.5, 1],
      [-31, 6.5, 1],
      [-29.6, -6.5, 1],
      [34.5, -7.6, 0],
      [34.5, 8, 0],
      [-15, -16, 1],
      [-15, -14.4, 1],
      [18.5, -21.3, 0],
      [20, -21.3, 0],
      [-1, -10.7, 0],
      [1.6, -10.7, 0],
      [12, 9.4, 0],
      [13.6, 9.4, 0],
      [-15.4, 21.5, 0],
      [26.6, 11.4, 1],
    ];
    for (const [x, z, turned] of chips) {
      const size = (long: number, short: number): [number, number] =>
        turned ? [short, long] : [long, short];
      const [w, d] = size(0.6, 0.55);
      b.box(turned ? 'tan' : 'plastic', w, 0.34, d, [x, 0.02, z], 0.03);
      for (const s of [-0.42, 0.42]) {
        const [ew, ed] = size(0.24, 0.57);
        b.box('steel', ew, 0.36, ed, [x + (turned ? 0 : s), 0.02, z + (turned ? s : 0)], 0.03);
      }
    }
    for (const [x, z, r] of [
      [-32.5, -4.6, 1.15],
      [-32.5, 4.6, 1.15],
      [35, -4.8, 0.8],
    ] as const) {
      b.box('plastic', r * 2.1, 0.25, r * 2.1, [x, 0, z], 0.05);
      b.cylinder('steel', r, r * 1.9, [x, 0.2, z]);
      b.box('plastic', r * 0.5, 0.02, r * 1.2, [x - r * 0.6, 0.2 + r * 1.9, z], 0);
    }
    const group = b.build(this.materials);
    for (const [x, z, color] of [
      [-32.8, 2.4, 0x35e07c],
      [-32.8, -2.4, 0xff5a3c],
      [6.2, -6.6, 0xffb347],
      [-6.4, 6.4, 0x3d7bff],
    ] as const) {
      const led = new Led(color);
      led.group.position.set(x, 0, z);
      this.statusLeds.push(led);
      group.add(led.group);
    }
    return group;
  }

  private addVias(): THREE.InstancedMesh {
    const spots: [number, number][] = [];
    for (let x = -36; x <= 36; x += 1.6) for (const z of [-23, 23.4]) spots.push([x, z]);
    for (let z = -19; z <= 19; z += 1.6)
      for (const x of [-37.2, 37.2]) {
        if (x > 0 || Math.abs(z) > 3) spots.push([x, z]);
      }
    const vias = new THREE.InstancedMesh(
      new THREE.RingGeometry(0.1, 0.24, 16),
      this.materials.gold,
      spots.length,
    );
    const matrix = new THREE.Matrix4().makeRotationX(-Math.PI / 2);
    spots.forEach(([x, z], i) => vias.setMatrixAt(i, matrix.setPosition(x, 0.012, z)));
    return vias;
  }

  private frame(now: number): void {
    this.timer.update(now);
    const raw = this.timer.getDelta();
    const dt = Math.min(raw, 0.06);
    this.adaptQuality(raw);
    if (!this.options.reducedMotion) this.time += dt;
    const { state } = this.options;
    const front = this.uniforms.uFront;
    if (state.ledsOn()) {
      if (front.value < FULL_POWER) front.value = Math.min(FULL_POWER, front.value + dt * 34);
    } else front.value = 0;
    this.uniforms.uTime.value = this.time;

    this.moveCamera(dt);
    const active: PartId | null = this.focus ?? this.sectionPart();
    this.uniforms.uActive.value = active ? (NETS[active] ?? -1) : -1;
    for (const part of this.parts) {
      const reach = part.group.position.x - POWER_ORIGIN[0];
      const power = Math.min(1, Math.max(0, (front.value - reach) / 4));
      part.update({ t: this.time, dt, power, active: part.id === active, state });
    }
    this.statusLeds.forEach((led) => {
      const reach = led.group.position.x - POWER_ORIGIN[0];
      led.set(front.value > reach ? 0.85 : 0);
    });
    this.renderer.render(this.scene, this.camera);
  }

  /** Baja la resolución si el equipo no alcanza a dibujar con fluidez. */
  private adaptQuality(raw: number): void {
    if (raw > 0.2) return;
    this.slowFrames = Math.max(0, this.slowFrames + (raw > 0.03 ? 1 : -0.5));
    if (this.slowFrames > 40 && this.pixelRatio > 0.8) {
      this.pixelRatio = Math.max(0.75, this.pixelRatio * 0.8);
      this.slowFrames = 0;
      this.resize();
    }
  }

  /** El chip central representa la sección "Quién soy". */
  private sectionPart(): PartId | null {
    return SECTIONS[Math.round(this.progress)] === 'about' ? 'about' : null;
  }

  private desiredPose(wide: boolean): Pose {
    if (this.focus) return toPose(PROJECT_VIEWS[this.focus], wide);
    const i = Math.min(SECTIONS.length - 2, Math.floor(this.progress));
    const a = toPose(sectionView(SECTIONS[i], this.group), wide);
    const b = toPose(sectionView(SECTIONS[i + 1], this.group), wide);
    return a.map((value, k) => value + (b[k] - value) * (this.progress - i));
  }

  private moveCamera(dt: number): void {
    const { reducedMotion } = this.options;
    const wide = this.width >= 900;
    const desired = this.desiredPose(wide);
    const ease = reducedMotion || !this.pose ? 1 : 1 - Math.exp(-dt * (this.focus ? 3.6 : 5));
    const from = this.pose ?? desired;
    const pose = from.map((value, k) => value + (desired[k] - value) * ease);
    this.pose = pose;
    const [x, y, z, reach, turn, height, offset] = pose;
    // En pantallas verticales la cámara se aleja para que la pieza quepa a lo ancho.
    const fit = wide ? 1 : Math.max(1, 1.24 / Math.sqrt(this.camera.aspect));
    const distance = reach * fit;
    const fog = this.scene.fog as THREE.Fog;
    fog.near = distance + 8;
    fog.far = distance * 2 + 50;

    this.tilt.lerp(this.pointer, reducedMotion ? 0 : 1 - Math.exp(-dt * 4));
    const sway = reducedMotion ? 0 : Math.sin(this.time * 0.25) * 2.5;
    const azimuth = rad(turn + this.tilt.x * 7 + sway);
    const elevation = rad(Math.max(14, height - this.tilt.y * 5));
    this.look.set(x, y, z);
    this.position.set(
      Math.sin(azimuth) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation),
    );
    this.camera.position.copy(this.look).addScaledVector(this.position, distance);
    this.camera.lookAt(this.look);
    // El texto ocupa la izquierda (o la parte baja en el celular): la pieza se corre al otro lado.
    this.camera.setViewOffset(
      this.width,
      this.height,
      wide ? -0.18 * this.width * offset : 0,
      wide ? 0 : 0.24 * this.height * offset,
      this.width,
      this.height,
    );
  }
}

/** x, y, z, distancia, giro, altura y desplazamiento. */
type Pose = number[];

function toPose(view: View, wide: boolean): Pose {
  const distance = wide ? view.distance : (view.narrowDistance ?? view.distance);
  return [...view.target, distance, view.azimuth, view.elevation, view.offset];
}

const rad = THREE.MathUtils.degToRad;

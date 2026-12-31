import * as THREE from 'three';
import type { BoardState } from '../board-state';
import type { PartId } from '../stops';
import { RobotCar, drumTemperature, hopperRateOfRise, hopperTemperature } from '../sim';
import { Batch, Display, Glow, Led, Materials, silkLabel, silkOutline } from './kit';

export interface Frame {
  t: number;
  dt: number;
  /** Energía que llega a esta parte, de 0 a 1. */
  power: number;
  /** `true` mientras la cámara mira esta parte. */
  active: boolean;
  state: BoardState;
}

export interface Part {
  id: PartId;
  group: THREE.Group;
  update(frame: Frame): void;
}

type Builder = (materials: Materials) => Omit<Part, 'id'>;

const MONO = '"JetBrains Mono", monospace';

function printed(group: THREE.Group, text: string, x: number, z: number, size = 0.8): void {
  const label = silkLabel(text, size);
  label.position.set(x, 0.03, z);
  group.add(label);
}

/** Fila de pines dorados con su base plástica. */
function header(batch: Batch, count: number, x: number, z: number, pitch = 0.8, y = 0): void {
  for (let i = 0; i < count; i++) {
    const px = x + (i - (count - 1) / 2) * pitch;
    batch.box('plastic', pitch * 0.94, 0.5, 0.75, [px, y, z], 0.06);
    batch.box('gold', 0.17, 1.25, 0.17, [px, y, z], 0);
  }
}

const mcu: Builder = (m) => {
  const b = new Batch();
  b.box('plastic', 7.6, 1, 7.6, [0, 0.2, 0], 0.14);
  b.cylinder('darkPlastic', 0.34, 0.03, [-3, 1.19, 3]);
  const pins = 18;
  for (let i = 0; i < pins; i++) {
    const p = (i - (pins - 1) / 2) * 0.4;
    for (const s of [-1, 1]) {
      b.box('steel', 0.2, 0.07, 0.75, [p, 0.02, s * 4.35], 0);
      b.box('steel', 0.2, 0.5, 0.08, [p, 0.04, s * 3.98], 0);
      b.box('steel', 0.75, 0.07, 0.2, [s * 4.35, 0.02, p], 0);
      b.box('steel', 0.08, 0.5, 0.2, [s * 3.98, 0.04, p], 0);
    }
  }
  const group = b.build(m);
  const name = silkLabel('VALENCIA', 1.5, { weight: 700 });
  name.position.set(0, 1.215, -0.7);
  const code = silkLabel('J. SEBASTIÁN · CARTAGO, CO', 0.55, { weight: 500 });
  code.position.set(0, 1.215, 0.7);
  group.add(name, code);
  printed(group, 'U1', -5.6, -4.9);
  return { group, update: () => undefined };
};

const roaster: Builder = (m) => {
  const b = new Batch();
  // Módulo TFT rojo de pie, como el de la foto del proyecto.
  const screen = new THREE.Group();
  const s = new Batch();
  s.box('red', 11.4, 7.6, 0.3, [0, 0, 0], 0.1);
  s.box('white', 8.7, 7, 0.36, [0, 0.3, 0.25], 0.12);
  for (const x of [-5.1, 5.1])
    for (const y of [0.6, 7]) {
      s.add(new THREE.TorusGeometry(0.3, 0.1, 8, 20), 'steel', [x, y, 0.17]);
    }
  for (let i = 0; i < 8; i++) s.box('gold', 0.3, 0.3, 0.1, [5, 1.7 + i * 0.6, 0.15], 0);
  screen.add(s.build(m));
  const display = new Display(8, 6.2, 512, 398, drawRoast, 10);
  display.mesh.position.set(0, 3.8, 0.45);
  screen.add(display.mesh);
  screen.position.set(0, 0.5, 0);
  screen.rotation.x = -0.26;
  header(b, 8, 0, 0.3);
  // Dos MAX6675 y sus termocuplas.
  for (const x of [-4.4, 4.4]) {
    b.box('blue', 2.6, 0.22, 2.6, [x, 0.25, 3], 0.05);
    b.box('green', 1.5, 1, 1, [x, 0.45, 3.7], 0.06);
    b.box('plastic', 0.9, 0.25, 0.7, [x, 0.45, 2.6], 0.04);
    b.cylinder('steel', 0.18, 0.12, [x - 0.4, 1.4, 3.7]);
    b.cylinder('steel', 0.18, 0.12, [x + 0.4, 1.4, 3.7]);
  }
  const group = b.build(m);
  group.add(screen, silkOutline(12.6, 9.4));
  printed(group, 'U2 MAX6675 ×2', 0, 4.1, 0.7);
  return { group, update: ({ t, power }) => display.update(t, power) };
};

function drawRoast(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  const minutes = (t * 0.6) % 16.5;
  const now = Math.min(15, minutes);
  ctx.fillStyle = '#0a1230';
  ctx.fillRect(0, 0, w, h);
  ctx.font = `700 27px ${MONO}`;
  const text = (label: string, value: string, color: string, x: number, y: number) => {
    ctx.fillStyle = '#e9edf7';
    ctx.fillText(label, x, y);
    ctx.fillStyle = color;
    ctx.fillText(value, x + ctx.measureText(label).width + 4, y);
  };
  const seconds = Math.floor(now * 60);
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  text('Est:', 'ON', '#4be37d', 14, 34);
  text('Tim:', clock, '#e9edf7', 300, 34);
  text('Tmb:', drumTemperature(now).toFixed(1), '#ff6a5c', 14, 68);
  text('Tlv:', hopperTemperature(now).toFixed(1), '#ffd166', 300, 68);
  text('RoR:', hopperRateOfRise(now).toFixed(1), '#4be37d', 14, 102);
  const left = 64;
  const top = 126;
  const bottom = h - 40;
  const right = w - 18;
  ctx.strokeStyle = '#2b3868';
  ctx.lineWidth = 2;
  ctx.fillStyle = '#e9edf7';
  ctx.font = `400 21px ${MONO}`;
  for (const value of [0, 100, 200]) {
    const y = bottom - (value / 240) * (bottom - top);
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(right, y);
    ctx.stroke();
    ctx.fillText(String(value), 10, y + 7);
  }
  ctx.fillText('15 min', right - 78, h - 10);
  const plot = (fn: (x: number) => number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let x = 0; x <= now; x += 0.12) {
      ctx.lineTo(left + (x / 15) * (right - left), bottom - (fn(x) / 240) * (bottom - top));
    }
    ctx.stroke();
  };
  plot(drumTemperature, '#ff6a5c');
  plot(hopperTemperature, '#ffd166');
}

const pid: Builder = (m) => {
  const b = new Batch();
  // LCD 16×2.
  b.box('green', 10.4, 0.24, 4.6, [0, 0.45, -2], 0.05);
  b.box('plastic', 9.2, 0.75, 3.1, [0, 0.69, -2], 0.08);
  for (const x of [-4.8, 4.8])
    for (const z of [-3.9, -0.1]) {
      b.cylinder('steel', 0.2, 0.5, [x, 0, z]);
    }
  // Triac con disipador y bloque calefactor.
  for (let i = 0; i < 6; i++) b.box('dull', 0.16, 2.8, 1.8, [-4.4 + i * 0.5, 0, 2.6], 0);
  b.box('dull', 3, 2.8, 0.25, [-3.15, 0, 3.5], 0);
  b.box('plastic', 1.5, 1.5, 0.5, [-3.1, 0.6, 3.9], 0.06);
  for (const x of [-3.6, -3.1, -2.6]) b.box('steel', 0.14, 0.8, 0.14, [x, 0, 3.9], 0);
  b.box('ceramic', 4.6, 0.5, 2.6, [2.4, 0, 2.6], 0.1);
  const group = b.build(m);
  let reading = { setpoint: 0, temperature: 0 };
  const row = (ctx: CanvasRenderingContext2D, text: string, y: number) => {
    // Celdas de 16 columnas, como el LCD real.
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = 'rgba(13,28,60,.16)';
      ctx.fillRect(12 + i * 30.6, y, 27, 54);
      ctx.fillStyle = '#0d1c3c';
      ctx.fillText(text[i] ?? '', 14 + i * 30.6, y + 42);
    }
  };
  const display = new Display(
    8.4,
    2.4,
    512,
    146,
    (ctx, w, h) => {
      ctx.fillStyle = '#9fd63f';
      ctx.fillRect(0, 0, w, h);
      ctx.font = `700 40px ${MONO}`;
      row(ctx, `Set: ${reading.setpoint}C`, 14);
      row(ctx, `Real: ${reading.temperature.toFixed(1)}C`, 78);
    },
    6,
  );
  display.mesh.rotation.x = -Math.PI / 2;
  display.mesh.position.set(0, 1.46, -2);
  const coilMaterial = new THREE.MeshStandardMaterial({
    color: 0x5a4a44,
    emissive: 0xff4a12,
    emissiveIntensity: 0,
    roughness: 0.6,
  });
  const points: THREE.Vector3[] = [];
  for (let i = 0; i <= 90; i++) {
    const a = (i / 90) * Math.PI * 14;
    points.push(new THREE.Vector3(-1.9 + (i / 90) * 3.8, Math.sin(a) * 0.55, Math.cos(a) * 0.55));
  }
  const coil = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 220, 0.11, 6),
    coilMaterial,
  );
  coil.position.set(2.4, 1.15, 2.6);
  coil.castShadow = true;
  const heat = new Glow(0xff5a1f, 6, 1.1);
  heat.group.position.set(2.4, 1.1, 2.6);
  group.add(display.mesh, coil, heat.group, silkOutline(12, 10));
  printed(group, 'U3 TRIAC BTA16', 0, 4.55, 0.65);

  let level = 0;
  return {
    group,
    update: ({ t, dt, power, state }) => {
      if (power > 0.5) state.pid.advance(dt);
      reading = state.pid;
      display.update(t, power);
      level += (state.pid.power * power - level) * Math.min(1, dt * 3);
      const hot = Math.min(1, (state.pid.temperature - 25) / 200) * power;
      coilMaterial.emissiveIntensity = hot * 1.4 + level * 1.8;
      heat.set(hot * 0.35 + level * 0.65);
    },
  };
};

const robot: Builder = (m) => {
  const b = new Batch();
  const obstacles = [
    { x: 2.6, z: -1.7, r: 0.85 },
    { x: -2.8, z: 1.7, r: 0.85 },
    { x: 3.4, z: 2.7, r: 0.6 },
  ];
  for (const o of obstacles) {
    b.cylinder('blue', o.r, o.r * 2.3, [o.x, 0.1, o.z]);
    b.cylinder('steel', o.r * 0.9, 0.05, [o.x, 0.1 + o.r * 2.3, o.z]);
    b.box('plastic', o.r * 2.2, 0.14, o.r * 2.2, [o.x, 0, o.z], 0.04);
  }
  const group = b.build(m);
  group.add(silkOutline(13, 10));
  printed(group, 'M1 HC-SR04', -3.8, 4.4, 0.7);

  const c = new Batch();
  c.box('orange', 2, 0.18, 1.3, [0, 0.42, 0], 0.06);
  c.box('blue', 0.95, 0.16, 0.95, [-0.3, 0.72, 0], 0.03);
  c.box('plastic', 0.6, 0.3, 0.5, [-0.3, 0.86, 0], 0.04);
  c.box('blue', 0.14, 0.6, 1.25, [0.95, 0.6, 0], 0.03);
  for (const z of [-0.33, 0.33]) {
    c.cylinder('steel', 0.25, 0.3, [1.14, 0.75, z], [0, 0, Math.PI / 2]);
    c.cylinder('darkPlastic', 0.18, 0.31, [1.15, 0.745, z], [0, 0, Math.PI / 2]);
  }
  for (const x of [-0.62, 0.62])
    for (const z of [-0.8, 0.8]) {
      c.cylinder('rubber', 0.4, 0.26, [x, 0.27, z], [Math.PI / 2, 0, 0]);
      c.cylinder('white', 0.2, 0.28, [x, 0.26, z], [Math.PI / 2, 0, 0]);
    }
  const body = c.build(m);
  // Las sombras de la placa son fijas y el carro se mueve.
  body.children.forEach((mesh) => (mesh.castShadow = false));
  const ringMaterial = new THREE.MeshBasicMaterial({
    color: 0x8fe3ff,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const rings = [0, 1, 2].map(() => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.93, 1, 24, 1, -0.45, 0.9),
      ringMaterial.clone(),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(1.1, 0.75, 0);
    body.add(ring);
    return ring;
  });
  group.add(body);
  const car = new RobotCar(5.6, 4.1, obstacles);
  let lastTime = 0;
  return {
    group,
    update: ({ t, power, active, state }) => {
      if (power > 0.5) car.advance(t - lastTime);
      lastTime = t;
      body.position.set(car.x, 0, car.z);
      body.rotation.y = -car.heading;
      rings.forEach((ring, i) => {
        const phase = (t * 0.9 + i / 3) % 1;
        ring.scale.setScalar(0.3 + phase * Math.min(3.2, car.distance));
        ring.material.opacity = (1 - phase) * 0.7 * power;
      });
      if (active && state.robotState() !== car.state) state.robotState.set(car.state);
    },
  };
};

const uart: Builder = (m) => {
  const b = new Batch();
  b.box('darkPlastic', 6.4, 0.22, 9, [-3.2, 0.5, 0], 0.05);
  b.box('steel', 5.2, 0.7, 5, [-3.2, 0.72, -0.4], 0.1);
  // Antena impresa del módulo.
  for (let i = 0; i < 5; i++) b.box('gold', 0.14, 0.03, 1.1, [-5.2 + i, 0.73, -3.7], 0);
  for (let i = 0; i < 4; i++)
    b.box('gold', 1, 0.03, 0.14, [-4.7 + i, 0.73, i % 2 ? -3.2 : -4.2], 0);
  b.box('steel', 1.8, 0.65, 1.2, [-3.2, 0.72, 3.9], 0.15);
  for (const x of [-6.1, -0.3])
    for (let i = 0; i < 9; i++) {
      b.box('gold', 0.16, 0.8, 0.16, [x, 0, -3.2 + i * 0.8], 0);
    }
  // Pantalla OLED con la sesión serial.
  b.box('blue', 6.4, 0.22, 5.4, [4.1, 0.5, 0.2], 0.06);
  b.box('darkPlastic', 6, 0.2, 3.9, [4.1, 0.72, 0.3], 0.05);
  header(b, 4, 4.1, -2.2);
  const group = b.build(m);
  const script = [
    '> starting...',
    'uart0 115200 8N1',
    '> h',
    'readbyte: h',
    '> i',
    'readbyte: i',
    '> _',
  ];
  const display = new Display(
    5.7,
    3.6,
    512,
    324,
    (ctx, w, h, t) => {
      ctx.fillStyle = '#020409';
      ctx.fillRect(0, 0, w, h);
      ctx.font = `700 42px ${MONO}`;
      const shown = Math.floor(t * 1.4) % (script.length + 3);
      script
        .slice(0, shown + 1)
        .slice(-6)
        .forEach((text, i) => {
          ctx.fillStyle = text.startsWith('>') ? '#ffd166' : '#8fe3ff';
          ctx.fillText(text, 16, 48 + i * 50);
        });
    },
    6,
  );
  display.mesh.rotation.x = -Math.PI / 2;
  display.mesh.position.set(4.1, 0.94, 0.3);
  const esp = silkLabel('ESP32', 1.2, { color: '#4a4d55', weight: 700 });
  esp.position.set(-3.2, 1.44, -0.4);
  const led = new Led(0x3d7bff, { size: 0.9 });
  led.group.position.set(-5.2, 0.72, 3.8);
  group.add(display.mesh, esp, led.group, silkOutline(15.4, 10.4));
  printed(group, 'U4 UART0', 4.1, 4.4);
  return {
    group,
    update: ({ t, power }) => {
      display.update(t, power);
      // El firmware conmuta el LED azul cada 500 ms.
      led.set(power * (Math.floor(t * 2) % 2));
    },
  };
};

const audio: Builder = (m) => {
  const b = new Batch();
  b.cylinder('darkPlastic', 3.2, 0.06, [-2.2, 0, -1]);
  b.add(new THREE.CylinderGeometry(3.3, 3.3, 0.7, 72, 1, true), 'dull', [-2.2, 0.35, -1]);
  b.add(
    new THREE.TorusGeometry(3.05, 0.28, 12, 72),
    'rubber',
    [-2.2, 0.75, -1],
    [Math.PI / 2, 0, 0],
  );
  b.box('blue', 4, 0.22, 4, [3.7, 0.4, -1.9], 0.05);
  b.box('steel', 2.8, 0.36, 2.7, [3.7, 0.62, -2.3], 0.06);
  b.box('plastic', 1, 0.25, 0.8, [3.7, 0.62, -0.5], 0.04);
  for (let i = 0; i < 8; i++)
    for (const x of [2, 5.4]) {
      b.box('gold', 0.16, 0.6, 0.16, [x, 0, -3.5 + i * 0.45], 0);
    }
  for (let i = 0; i < 5; i++) {
    b.box('steel', 1.5, 0.55, 1.5, [-4.4 + i * 2.2, 0, 3.6], 0.06);
  }
  const group = b.build(m);
  const cone = new THREE.Group();
  const paper = new THREE.Mesh(
    new THREE.CylinderGeometry(2.8, 1, 0.8, 40, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x1b1820, roughness: 0.95, side: THREE.DoubleSide }),
  );
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 28, 12, 0, Math.PI * 2, 0, 1.1),
    m.gold,
  );
  cap.position.y = -0.75;
  cone.add(paper, cap);
  cone.position.set(-2.2, 0.55, -1);
  const caps = [0, 1, 2, 3, 4].map((i) => {
    const button = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 0.5, 24),
      new THREE.MeshStandardMaterial({ color: 0xe2701f, emissive: 0xff7a1f, emissiveIntensity: 0 }),
    );
    button.position.set(-4.4 + i * 2.2, 0.75, 3.6);
    group.add(button);
    return button;
  });
  group.add(cone, silkOutline(13, 10.4));
  printed(group, 'LS1 DFPLAYER', 3.4, 1.3, 0.7);
  return {
    group,
    update: ({ t, power, state }) => {
      const track = state.track();
      const playing = track !== null && !state.paused();
      cone.position.y =
        0.55 + (playing ? Math.sin(t * 34) * 0.13 : Math.sin(t * 2) * 0.012) * power;
      caps.forEach((button, i) => {
        const on = track === i;
        button.position.y = on && playing ? 0.62 : 0.75;
        button.material.emissiveIntensity = on ? (state.paused() ? 0.4 : 1.2) * power : 0;
      });
    },
  };
};

const atmos: Builder = (m) => {
  const b = new Batch();
  b.box('green', 8, 0.24, 5.4, [0, 0.6, 0], 0.1);
  b.box('steel', 1.8, 0.35, 1.8, [-1, 0.84, 0.2], 0.04);
  b.box('plastic', 1.5, 0.25, 1.9, [1.1, 0.84, 0.2], 0.04);
  for (const z of [-1.6, 0.1, 1.8]) b.box('steel', 1.7, 1.2, 1.35, [3.5, 0.84, z], 0.05);
  for (const x of [-3.7, 3.7]) for (const z of [-2.4, 2.4]) b.cylinder('gold', 0.2, 0.6, [x, 0, z]);
  for (let i = 0; i < 14; i++)
    for (const z of [-2.35, -1.95]) {
      b.box('gold', 0.13, 0.7, 0.13, [-3 + i * 0.4, 0.84, z], 0);
    }
  // Sensor DHT y antena.
  b.box('blue', 1.7, 2.2, 0.9, [-2.9, 0.84, 1.9], 0.08);
  for (let i = 0; i < 5; i++)
    b.box('darkPlastic', 1.2, 0.16, 0.06, [-2.9, 1.15 + i * 0.36, 2.36], 0);
  b.cylinder('gold', 0.26, 0.5, [0.4, 0.84, -2]);
  b.cylinder('plastic', 0.2, 4.2, [0.4, 1.3, -2], [0, 0, 0], 0.13);
  const group = b.build(m);
  const waves = [0, 1, 2].map(() => {
    const wave = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.025, 6, 64),
      new THREE.MeshBasicMaterial({
        color: 0x7ff0c0,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    wave.rotation.x = Math.PI / 2;
    wave.position.set(0.4, 5.4, -2);
    group.add(wave);
    return wave;
  });
  const led = new Led(0x35e07c, { size: 0.8 });
  led.group.position.set(-1, 0.84, 2);
  group.add(led.group, silkOutline(9.6, 6.8));
  printed(group, 'U5 MQTT', -2.2, 4.1, 0.75);
  return {
    group,
    update: ({ t, power }) => {
      waves.forEach((wave, i) => {
        const phase = (t * 0.32 + i / 3) % 1;
        wave.scale.setScalar(0.3 + phase * 4.4);
        wave.material.opacity = (1 - phase) ** 2 * 0.85 * power;
      });
      led.set(power * ((t * 0.96) % 1 < 0.12 ? 1 : 0.12));
    },
  };
};

const electrolingo: Builder = (m) => {
  const b = new Batch();
  b.box('ceramic', 11.4, 1, 6.6, [0, 0, 0], 0.14);
  b.box('white', 11.1, 0.04, 0.34, [0, 0.99, 0], 0);
  b.box('red', 10.6, 0.03, 0.07, [0, 0.99, -2.98], 0);
  b.box('blue', 10.6, 0.03, 0.07, [0, 0.99, 2.98], 0);
  // Chip 555.
  b.box('plastic', 2, 0.65, 1.2, [-0.4, 1.12, 0], 0.06);
  for (let i = 0; i < 4; i++)
    for (const z of [-0.66, 0.66]) {
      b.box('steel', 0.14, 0.5, 0.08, [-1.15 + i * 0.5, 0.98, z], 0);
    }
  // Resistencia con bandas y condensador.
  const along: [number, number, number] = [0, 0, Math.PI / 2];
  b.cylinder('tan', 0.24, 1.3, [2.2, 0.85, 1.5], along);
  for (const [x, color] of [
    [1.8, 'red'],
    [2.05, 'red'],
    [2.3, 'copper'],
    [2.65, 'gold'],
  ] as const) {
    b.cylinder(color, 0.255, 0.12, [x, 1.44, 1.5], along);
  }
  b.cylinder('steel', 0.05, 2.4, [2.2, 0.3, 1.5], along);
  b.cylinder('blue', 0.5, 1.3, [-3.6, 1.1, 1.3]);
  b.cylinder('steel', 0.45, 0.04, [-3.6, 2.4, 1.3]);
  const group = b.build(m);
  const holes = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.13, 0.02, 0.13),
    m.darkPlastic,
    26 * 12,
  );
  const matrix = new THREE.Matrix4();
  let n = 0;
  for (const z of [-2.7, -2.3, -1.7, -1.3, -0.9, -0.5, 0.5, 0.9, 1.3, 1.7, 2.3, 2.7]) {
    for (let i = 0; i < 26; i++) holes.setMatrixAt(n++, matrix.setPosition(-5 + i * 0.4, 1.002, z));
  }
  group.add(holes);
  const wire = (color: 'red' | 'orange' | 'green' | 'blue', a: number[], c: number[]) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(a[0], 1, a[1]),
      new THREE.Vector3(a[0], 1.75, a[1]),
      new THREE.Vector3((a[0] + c[0]) / 2, 2.15, (a[1] + c[1]) / 2),
      new THREE.Vector3(c[0], 1.75, c[1]),
      new THREE.Vector3(c[0], 1, c[1]),
    ]);
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 30, 0.1, 8), m[color]);
    mesh.castShadow = true;
    group.add(mesh);
  };
  wire('red', [-1.8, -2.7], [-1.15, -1.3]);
  wire('orange', [0.35, 1.3], [1.4, 1.7]);
  wire('blue', [4.2, 1.3], [4.6, 2.7]);
  wire('green', [-3.2, -1.3], [-1.2, 1.3]);
  const led = new Led(0xff3b30, { through: true, size: 1.15 });
  led.group.position.set(3.7, 1.15, 0.5);
  group.add(led.group, silkOutline(12.6, 7.8));
  printed(group, 'BB1 NE555', -3.6, 4.5, 0.75);
  return {
    group,
    // El oscilador 555 de la última clase, con el ciclo útil mayor al 50 %.
    update: ({ t, power }) => led.set(power * ((t * 0.9) % 1 < 0.6 ? 1 : 0)),
  };
};

const plc: Builder = (m) => {
  const b = new Batch();
  b.box('white', 9, 5.4, 4, [0, 0.2, 0], 0.2);
  b.box('plastic', 8.4, 3, 0.5, [0, 1.4, 1.9], 0.1);
  b.box('orange', 9.04, 0.3, 4.04, [0, 4.6, 0], 0);
  for (const y of [0.35, 5.2])
    for (let i = 0; i < 8; i++) {
      b.box('green', 0.9, 0.7, 0.9, [-3.65 + i * 1.04, y, 1.9], 0.05);
      b.cylinder('steel', 0.24, 0.1, [-3.65 + i * 1.04, y + 0.3, 2.37], [Math.PI / 2, 0, 0]);
    }
  const group = b.build(m);
  const display = new Display(
    5,
    2.3,
    512,
    236,
    (ctx, w, h, t) => {
      const step = Math.floor(t * 1.2) % 4;
      ctx.fillStyle = '#06130c';
      ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 6;
      ctx.font = `700 26px ${MONO}`;
      // Marcha y paro con enclavamiento: I0 o Q0, y I1 cerrado.
      const run = step > 0;
      const rung = (y: number, on: boolean, contacts: [number, string][], coil: string) => {
        ctx.strokeStyle = ctx.fillStyle = on ? '#5cf08c' : '#2c5c40';
        ctx.beginPath();
        ctx.moveTo(20, y);
        let x = 20;
        for (const [cx] of contacts) {
          ctx.lineTo(cx - 14, y);
          ctx.moveTo(cx + 14, y);
          x = cx + 14;
        }
        ctx.moveTo(x, y);
        ctx.lineTo(420, y);
        ctx.moveTo(468, y);
        ctx.lineTo(w - 20, y);
        for (const [cx] of contacts) {
          ctx.moveTo(cx - 14, y - 20);
          ctx.lineTo(cx - 14, y + 20);
          ctx.moveTo(cx + 14, y - 20);
          ctx.lineTo(cx + 14, y + 20);
        }
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(444, y, 24, 0, Math.PI * 2);
        ctx.stroke();
        for (const [cx, name] of contacts) ctx.fillText(name, cx - 16, y - 30);
        ctx.fillText(coil, 428, y - 34);
      };
      rung(
        74,
        run,
        [
          [120, 'I0'],
          [270, 'I1'],
        ],
        'Q0',
      );
      rung(
        180,
        step > 1,
        [
          [120, 'Q0'],
          [270, 'T1'],
        ],
        'Q1',
      );
      ctx.fillStyle = '#2c5c40';
      ctx.fillRect(16, 10, 6, h - 20);
      ctx.fillRect(w - 22, 10, 6, h - 20);
    },
    5,
  );
  display.mesh.position.set(-1.4, 2.9, 2.17);
  group.add(display.mesh);
  const leds = [0, 1, 2, 3, 4, 5].map((i) => {
    const led = new THREE.Mesh(
      new THREE.CircleGeometry(0.17, 18),
      new THREE.MeshBasicMaterial({ color: 0x35e07c, toneMapped: false }),
    );
    led.position.set(2.1 + (i % 2) * 1.1, 3.7 - Math.floor(i / 2) * 0.8, 2.17);
    group.add(led);
    return led;
  });
  // Lámpara piloto conectada a la salida Q1.
  const lamp = new Led(0x35e07c, { through: true, size: 1.3 });
  lamp.group.position.set(6, 0, 2.4);
  group.add(lamp.group, silkOutline(10.4, 5.6));
  printed(group, 'K1 24V DC', 0, 4.4, 0.75);
  return {
    group,
    update: ({ t, power }) => {
      display.update(t, power);
      const step = Math.floor(t * 1.2) % 4;
      leds.forEach((led, i) => {
        const on = i === 0 ? step === 1 : i === 1 ? true : i === 2 ? step > 0 : i === 4 && step > 1;
        led.material.color.setHex(on ? 0x35e07c : 0x12351f).multiplyScalar(0.2 + 0.8 * power);
      });
      lamp.set(step > 1 ? power : 0);
    },
  };
};

const embedded: Builder = (m) => {
  const b = new Batch();
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * 1.3;
    b.box('plastic', 0.8, 0.22, 0.42, [x, 0.02, -2.2], 0.03);
    b.box('steel', 0.18, 0.23, 0.44, [x - 0.36, 0.02, -2.2], 0);
    b.box('steel', 0.18, 0.23, 0.44, [x + 0.36, 0.02, -2.2], 0);
  }
  // Interruptor DIP de ocho posiciones.
  b.box('red', 10.8, 0.9, 2.2, [0, 0, 2.6], 0.08);
  const group = b.build(m);
  const leds = Array.from({ length: 8 }, (_, i) => {
    const led = new Led(0x49f28a, { through: true, size: 1 });
    led.group.position.set((i - 3.5) * 1.3, 0, 0);
    group.add(led.group);
    const label = silkLabel(String(7 - i), 0.7);
    label.position.set((i - 3.5) * 1.3, 0.03, -1.15);
    group.add(label);
    return led;
  });
  const switches = Array.from({ length: 8 }, (_, i) => {
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.4, 0.7), m.white);
    lever.position.set((i - 3.5) * 1.3, 1, 2.6);
    group.add(lever);
    return lever;
  });
  group.add(silkOutline(12, 8));
  printed(group, 'D1–D8', 0, 4.6);
  return {
    group,
    update: ({ dt, power, state }) => {
      const value = state.byte();
      for (let i = 0; i < 8; i++) {
        const on = (value >> (7 - i)) & 1;
        leds[i].set(on * power);
        const z = on ? 2.2 : 3;
        switches[i].position.z += (z - switches[i].position.z) * Math.min(1, dt * 14);
      }
    },
  };
};

const sobremesa: Builder = (m) => {
  const b = new Batch();
  b.cylinder('gold', 3.1, 0.06, [0, 0, 0]);
  const saucer = [
    [0, 0.1],
    [1.5, 0.1],
    [2.5, 0.42],
    [2.62, 0.5],
    [2.5, 0.52],
    [1.4, 0.24],
    [0, 0.24],
  ];
  const cup = [
    [0, 0.3],
    [0.85, 0.3],
    [0.95, 0.42],
    [1.55, 1.1],
    [1.78, 2],
    [1.7, 2.02],
    [1.45, 1.1],
    [0.8, 0.5],
    [0, 0.5],
  ];
  const lathe = (p: number[][]) =>
    new THREE.LatheGeometry(
      p.map(([x, y]) => new THREE.Vector2(x, y)),
      48,
    );
  b.add(lathe(saucer), 'ceramic', [0, 0, 0]);
  b.add(lathe(cup), 'ceramic', [0, 0, 0]);
  b.add(new THREE.TorusGeometry(0.55, 0.14, 10, 28), 'ceramic', [1.95, 1.3, 0]);
  b.cylinder('coffee', 1.62, 0.04, [0, 1.74, 0]);
  const heart = new THREE.Shape();
  heart
    .moveTo(0, -0.85)
    .bezierCurveTo(-1.25, 0, -1, 0.95, -0.35, 0.85)
    .bezierCurveTo(-0.1, 0.8, 0, 0.6, 0, 0.45)
    .bezierCurveTo(0, 0.6, 0.1, 0.8, 0.35, 0.85)
    .bezierCurveTo(1, 0.95, 1.25, 0, 0, -0.85);
  b.add(new THREE.ShapeGeometry(heart, 16), 'milk', [0, 1.79, 0], [-Math.PI / 2, 0, 0.35]);
  const group = b.build(m);
  const steam = [0, 1, 2, 3].map((i) => {
    const puff = new Glow(0xd9cfe6, 1.6);
    puff.group.children[1].visible = false;
    puff.group.position.x = (i - 1.5) * 0.35;
    group.add(puff.group);
    return puff;
  });
  printed(group, 'J2', -2.9, 3.2);
  return {
    group,
    update: ({ t, power }) => {
      steam.forEach((puff, i) => {
        const phase = (t * 0.22 + i * 0.27) % 1;
        puff.group.position.y = 2 + phase * 3;
        puff.group.position.z = Math.sin(t * 0.9 + i * 2) * 0.3 * phase;
        puff.group.scale.setScalar(0.7 + phase * 1.3);
        puff.set(Math.sin(phase * Math.PI) * 0.22 * power);
      });
    },
  };
};

/** Terminal de escritorio diminuta: teclado, pantalla y el editor escribiendo. */
const tx: Builder = (m) => {
  const b = new Batch();
  b.box('plastic', 6, 0.35, 7.4, [0, 0.55, 0], 0.12);
  for (const x of [-2.6, 2.6])
    for (const z of [-3.2, 3.2]) b.cylinder('gold', 0.28, 0.6, [x, 0, z]);
  for (let row = 0; row < 4; row++)
    for (let k = 0; k < 9; k++) {
      const accent = row === 0 && k === 0;
      b.box(
        accent ? 'orange' : 'cream',
        0.48,
        0.24,
        0.48,
        [(k - 4) * 0.58, 0.9, 0.9 + row * 0.62],
        0.07,
      );
    }
  const screen = new THREE.Group();
  const s = new Batch();
  s.box('cream', 6, 4.6, 0.9, [0, 0, -0.35], 0.25);
  s.box('darkPlastic', 5.5, 4.1, 0.2, [0, 0.25, 0.08], 0.12);
  screen.add(s.build(m));
  const display = new Display(5.1, 3.7, 512, 372, drawEditor, 8);
  display.mesh.position.set(0, 2.3, 0.3);
  screen.add(display.mesh);
  screen.position.set(0, 0.9, -1.5);
  screen.rotation.x = -0.2;
  const group = b.build(m);
  group.add(screen);
  printed(group, 'U6', -2, 4.4);
  return { group, update: ({ t, power }) => display.update(t, power) };
};

const EDITOR_LINES: readonly (readonly [string, string])[][] = [
  [
    ['fn ', '#ff8f6b'],
    ['main', '#ffc83d'],
    ['() {', '#e9f3f2'],
  ],
  [
    ['  let ', '#ff8f6b'],
    ['led = ', '#e9f3f2'],
    ['pin(2)', '#8adbe6'],
  ],
  [
    ['  loop ', '#ff8f6b'],
    ['{', '#e9f3f2'],
  ],
  [
    ['    led.', '#e9f3f2'],
    ['toggle', '#ffc83d'],
    ['();', '#e9f3f2'],
  ],
  [
    ['    wait', '#ffc83d'],
    ['(', '#e9f3f2'],
    ['500', '#8adbe6'],
    [');', '#e9f3f2'],
  ],
  [['  }', '#e9f3f2']],
];

function drawEditor(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void {
  ctx.fillStyle = '#04252c';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#0d4751';
  ctx.fillRect(0, 0, 96, h);
  ctx.fillStyle = '#ffc83d';
  ctx.fillRect(0, h - 40, w, 40);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i === 2 ? '#ffc83d' : '#8adbe6';
    ctx.fillRect(14, 24 + i * 34, 14, 14);
    ctx.fillStyle = '#e9f3f2';
    ctx.fillRect(36, 28 + i * 34, 30 + ((i * 17) % 20), 6);
  }
  ctx.font = `700 30px ${MONO}`;
  ctx.fillStyle = '#04252c';
  ctx.fillText('main.rs', 14, h - 10);
  // Se escribe letra por letra y vuelve a empezar tras una pausa.
  let left = Math.floor(t * 9) % 110;
  let x = 112;
  let y = 46;
  for (const [row, line] of EDITOR_LINES.entries()) {
    x = 112;
    y = 46 + row * 48;
    for (const [text, color] of line) {
      const part = text.slice(0, left);
      left -= part.length;
      ctx.fillStyle = color;
      ctx.fillText(part, x, y);
      x += ctx.measureText(part).width;
    }
    if (left <= 0) break;
  }
  if (t % 1 < 0.6) {
    ctx.fillStyle = '#ffc83d';
    ctx.fillRect(x + 3, y - 26, 14, 32);
  }
}

const solar: Builder = (m) => {
  const b = new Batch();
  const panel = new Batch();
  panel.box('steel', 11.6, 0.4, 7.8, [0, 0, 0], 0.08);
  const frame = panel.build(m);
  const cells = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.7, 0.06, 1.7),
    new THREE.MeshPhysicalMaterial({
      color: 0x12296b,
      roughness: 0.18,
      metalness: 0.55,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    }),
    24,
  );
  const matrix = new THREE.Matrix4();
  for (let i = 0; i < 24; i++) {
    cells.setMatrixAt(
      i,
      matrix.setPosition(-4.6 + (i % 6) * 1.84, 0.42, -2.76 + Math.floor(i / 6) * 1.84),
    );
  }
  frame.add(cells);
  const shine = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 7.2),
    new THREE.MeshBasicMaterial({
      color: 0x9cc4ff,
      transparent: true,
      opacity: 0.3,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  shine.rotation.x = -Math.PI / 2;
  shine.position.y = 0.47;
  frame.add(shine);
  frame.position.set(0, 1.9, 0);
  frame.rotation.x = 0.36;
  b.cylinder('steel', 0.2, 3, [-4.6, 0, -2.6]);
  b.cylinder('steel', 0.2, 3, [4.6, 0, -2.6]);
  b.cylinder('steel', 0.2, 1, [-4.6, 0, 2.9]);
  b.cylinder('steel', 0.2, 1, [4.6, 0, 2.9]);
  const group = b.build(m);
  group.add(frame);
  printed(group, 'PV1', -4.4, 4.7);
  return {
    group,
    update: ({ t, power }) => {
      const phase = (t * 0.16) % 1;
      shine.position.x = -5.4 + phase * 10.8;
      shine.material.opacity = Math.sin(phase * Math.PI) * 0.3 * power;
    },
  };
};

const memories: Builder = (m) => {
  const b = new Batch();
  const group = new THREE.Group();
  const names = ['FORGE', 'DISPATCH', 'PIPE', 'HOOK', 'PULSE', 'OPSHUB', 'VÍA', 'ADLENS', 'VOLUNT'];
  const leds: Led[] = [];
  names.forEach((name, i) => {
    const x = -4 + (i % 3) * 4;
    const z = (Math.floor(i / 3) - 1) * 4;
    b.box('plastic', 3, 0.8, 1.7, [x, 0.12, z], 0.07);
    b.cylinder('darkPlastic', 0.15, 0.02, [x - 1.2, 0.92, z + 0.5]);
    for (let k = 0; k < 6; k++)
      for (const s of [-1, 1]) {
        b.box('steel', 0.2, 0.06, 0.5, [x - 1.15 + k * 0.46, 0.02, z + s * 1.05], 0);
        b.box('steel', 0.2, 0.45, 0.07, [x - 1.15 + k * 0.46, 0.03, z + s * 0.87], 0);
      }
    const label = silkLabel(name, 0.72);
    label.position.set(x, 0.94, z - 0.02);
    const led = new Led(0xffb347, { size: 0.7 });
    led.group.position.set(x + 1.85, 0, z + 0.9);
    leds.push(led);
    group.add(label, led.group);
  });
  group.add(b.build(m));
  return {
    group,
    update: ({ t, power }) =>
      leds.forEach((led, i) => led.set(power * (Math.sin(t * 5 + i * 2.4) > 0.35 ? 0.9 : 0.08))),
  };
};

const PLACEMENT: readonly { id: PartId; at: [number, number]; build: Builder }[] = [
  { id: 'about', at: [0, 0], build: mcu },
  { id: 'roaster', at: [-22, -16], build: roaster },
  { id: 'pid', at: [-6, -16.5], build: pid },
  { id: 'robot', at: [11, -16], build: robot },
  { id: 'uart', at: [-24, 15.8], build: uart },
  { id: 'audio', at: [27, -16], build: audio },
  { id: 'atmos', at: [29, 0], build: atmos },
  { id: 'electrolingo', at: [-8, 16.5], build: electrolingo },
  { id: 'plc', at: [6, 15.5], build: plc },
  { id: 'embedded', at: [19.5, 16.8], build: embedded },
  { id: 'sobremesa', at: [31.5, 15.8], build: sobremesa },
  { id: 'tx', at: [-10.4, 0], build: tx },
  { id: 'solar', at: [-22, 0], build: solar },
  { id: 'bom', at: [15, 0], build: memories },
];

export function buildParts(materials: Materials): Part[] {
  return PLACEMENT.map(({ id, at, build }) => {
    const part = build(materials);
    part.group.position.set(at[0], 0, at[1]);
    part.group.userData['stop'] = id;
    return { id, ...part };
  });
}

import * as THREE from 'three';
import { COLORS } from './kit';

type P = readonly [number, number];

export interface Trace {
  points: P[];
  width: number;
  net: number;
}

/**
 * Pista con quiebres de 45°: sale de `a`, corre por el carril `lane` y entra
 * en `b`. Con `axis` 'z' los extremos son verticales; con 'x', horizontales.
 */
export function route(a: P, b: P, lane: number, axis: 'x' | 'z'): P[] {
  const flip = (p: P): P => (axis === 'z' ? p : [p[1], p[0]]);
  const [ax, az] = flip(a);
  const [bx, bz] = flip(b);
  const side = Math.sign(bx - ax);
  const chamfer = Math.min(0.9, Math.abs(bx - ax) / 2, Math.abs(lane - az), Math.abs(bz - lane));
  if (side === 0 || chamfer < 0.01) return [a, b];
  const inDir = Math.sign(lane - az);
  const outDir = Math.sign(bz - lane);
  const path: P[] = [
    [ax, az],
    [ax, lane - inDir * chamfer],
    [ax + side * chamfer, lane],
    [bx - side * chamfer, lane],
    [bx, lane + outDir * chamfer],
    [bx, bz],
  ];
  return path.map(flip);
}

/** Convierte las pistas en cintas planas con la distancia recorrida por vértice. */
export function traceGeometry(traces: readonly Trace[]): THREE.BufferGeometry {
  const position: number[] = [];
  const along: number[] = [];
  const net: number[] = [];
  const index: number[] = [];
  for (const trace of traces) {
    const pts = trace.points.filter(
      (p, i, all) => i === 0 || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1e-3,
    );
    let travelled = 0;
    pts.forEach((p, i) => {
      const before = pts[Math.max(0, i - 1)];
      const after = pts[Math.min(pts.length - 1, i + 1)];
      if (i > 0) travelled += Math.hypot(p[0] - before[0], p[1] - before[1]);
      const d1 = unit(before, i === 0 ? after : p);
      const d2 = unit(i === pts.length - 1 ? before : p, after);
      const nx = -(d1[1] + d2[1]);
      const nz = d1[0] + d2[0];
      const length = Math.hypot(nx, nz) || 1;
      // La mitra conserva el ancho en los quiebres.
      const miter = trace.width / 2 / Math.max(0.5, length / 2);
      const base = position.length / 3;
      for (const s of [1, -1]) {
        position.push(p[0] + (nx / length) * miter * s, 0.02, p[1] + (nz / length) * miter * s);
        along.push(travelled);
        net.push(trace.net);
      }
      if (i > 0) index.push(base - 2, base, base - 1, base - 1, base, base + 1);
    });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('aAlong', new THREE.Float32BufferAttribute(along, 1));
  geometry.setAttribute('aNet', new THREE.Float32BufferAttribute(net, 1));
  geometry.setIndex(index);
  geometry.computeVertexNormals();
  return geometry;
}

function unit(a: P, b: P): P {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  return [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
}

export interface CurrentUniforms {
  uTime: { value: number };
  /** Distancia que ha alcanzado la energía desde el conector. */
  uFront: { value: number };
  uActive: { value: number };
}

/** Cobre bajo la máscara por el que se ve pasar la corriente. */
export function traceMaterial(uniforms: CurrentUniforms, origin: P): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    color: 0x7a3f94,
    roughness: 0.42,
    metalness: 0.45,
    side: THREE.DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms, {
      uGlow: { value: new THREE.Color(COLORS.glow) },
      uOrigin: { value: new THREE.Vector2(...origin) },
    });
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float aAlong; attribute float aNet;
        varying float vAlong; varying float vNet; varying vec2 vBoard;`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vAlong = aAlong; vNet = aNet; vBoard = position.xz;`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime, uFront, uActive; uniform vec3 uGlow; uniform vec2 uOrigin;
        varying float vAlong; varying float vNet; varying vec2 vBoard;`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float reach = distance(vBoard, uOrigin);
        float live = smoothstep(0.0, 3.0, uFront - reach);
        float wave = exp(-abs(uFront - reach) * 0.55) * step(uFront, 90.0);
        float phase = fract(vAlong / 9.0 - uTime * 0.42 + vNet * 0.37);
        float pulse = pow(phase, 9.0) * smoothstep(1.0, 0.96, phase);
        float focus = 1.0 - step(0.5, abs(vNet - uActive));
        totalEmissiveRadiance += uGlow *
          (live * (0.05 + pulse * 1.1 + focus * (0.22 + pulse * 2.4)) + wave * 2.2);`,
      );
  };
  return material;
}

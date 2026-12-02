import type { InstrumentId } from '../content/types.js';
import { mulberry32 } from './prng.js';

export interface UniformFrame {
  readonly width: number;
  readonly height: number;
  readonly time: number;
  readonly reducedMotion: boolean;
  readonly pointerX: number;
  readonly pointerY: number;
  readonly seed: number;
  readonly dpr: number;
  readonly p0: number;
  readonly p1: number;
  readonly p2: number;
  readonly p3: number;
}

/**
 * Packs 12 float32 values (48 bytes = 3 x vec4<f32>) for strict 16-byte WGSL uniform alignment.
 */
export function packUniformBuffer(frame: UniformFrame): Float32Array {
  const out = new Float32Array(12);
  out[0] = frame.width;
  out[1] = frame.height;
  out[2] = frame.time;
  out[3] = frame.reducedMotion ? 1 : 0;

  out[4] = frame.pointerX;
  out[5] = frame.pointerY;
  out[6] = frame.seed;
  out[7] = frame.dpr;

  out[8] = frame.p0;
  out[9] = frame.p1;
  out[10] = frame.p2;
  out[11] = frame.p3;
  return out;
}

export function extractInstrumentParams(
  id: InstrumentId,
  values: Record<string, number>,
): [number, number, number, number] {
  switch (id) {
    case 'hero-observatory':
      return [
        values.frequency ?? 4.5,
        values.aperture ?? 0.65,
        values.coherence ?? 0.72,
        1.0,
      ];
    case 'aperture-caustics':
      return [
        values.blades ?? 7,
        values.focal ?? 0.95,
        values.dispersion ?? 0.45,
        values.exposure ?? 1.0,
      ];
    case 'chladni-resonance':
      return [
        values.modeN ?? 3.0,
        values.modeM ?? 5.0,
        values.coupling ?? 0.85,
        values.sharpness ?? 0.72,
      ];
    case 'morphogenetic-advection':
      return [
        values.scale ?? 2.8,
        values.vorticity ?? 0.75,
        values.viscosity ?? 0.45,
        values.contrast ?? 0.68,
      ];
    case 'parametric-grid-synthesis':
      return [
        values.subdivisions ?? 5,
        values.ratio ?? 0.62,
        values.tension ?? 0.58,
        values.weight ?? 0.64,
      ];
    default:
      return [4.0, 0.65, 0.7, 0.8];
  }
}

/** Shared Chladni standing-wave evaluation u(x,y) on [-1, 1]^2 */
export function evaluateChladni(
  x: number,
  y: number,
  modeN: number,
  modeM: number,
  coupling: number,
  phase: number,
): number {
  const pi = Math.PI;
  const a = Math.cos(modeN * pi * x + phase * 0.25) * Math.cos(modeM * pi * y - phase * 0.18);
  const b = Math.cos(modeM * pi * x - phase * 0.15) * Math.cos(modeN * pi * y + phase * 0.22);
  return a - coupling * b;
}

/** Shared stream-function curl velocity evaluation */
export function evaluateCurlVelocity(
  x: number,
  y: number,
  scale: number,
  vorticity: number,
  viscosity: number,
  time: number,
  px: number,
  py: number,
): [number, number] {
  const eps = 0.004;
  const psi = (u: number, v: number): number => {
    const s = scale;
    const t = time * 0.25;
    const damp = 1.0 - viscosity * 0.55;
    const base =
      Math.sin(u * s + t) * Math.cos(v * s - t * 0.8) +
      0.5 * damp * Math.sin((u * 1.9 - v * 1.4) * s + t * 1.2) +
      0.28 * damp * Math.cos((u * 2.7 + v * 2.2) * s - t * 0.7);
    const dx = u - px;
    const dy = v - py;
    const dipole = vorticity * 0.45 * Math.log(dx * dx + dy * dy + 0.045);
    return base + dipole;
  };

  const dPsiDy = (psi(x, y + eps) - psi(x, y - eps)) / (2 * eps);
  const dPsiDx = (psi(x + eps, y) - psi(x - eps, y)) / (2 * eps);
  return [dPsiDy, -dPsiDx];
}

export interface GridCell {
  readonly x: number;
  readonly y: number;
  readonly w: number;
  readonly h: number;
  readonly depth: number;
  readonly weight: number;
  readonly indexCode: string;
}

/** Deterministic binary space partition for Parametric Coordinate & Generative Typography Engine */
export function computeParametricGrid(
  subdivisions: number,
  ratio: number,
  tension: number,
  seed: number,
  focusX: number,
  focusY: number,
): GridCell[] {
  const rng = mulberry32(seed);
  const maxDepth = Math.max(2, Math.min(7, Math.round(subdivisions)));

  let rects: { x: number; y: number; w: number; h: number; depth: number }[] = [
    { x: 0.05, y: 0.08, w: 0.9, h: 0.84, depth: 0 },
  ];

  for (let d = 0; d < maxDepth; d++) {
    const next: typeof rects = [];
    for (const r of rects) {
      const cx = r.x + r.w * 0.5;
      const cy = r.y + r.h * 0.5;
      const distFocus = Math.hypot(cx - focusX, cy - focusY);
      const shouldSplit =
        d < 2 || rng() < 0.72 - distFocus * (0.45 * tension) + (1 - tension) * 0.15;

      if (!shouldSplit || (r.w < 0.08 && r.h < 0.08)) {
        next.push(r);
        continue;
      }

      const horizontal = r.w >= r.h ? false : true;
      const flip = rng() > 0.5;
      const splitRatio = flip ? ratio : 1 - ratio;

      if (!horizontal) {
        const w1 = r.w * splitRatio;
        next.push({ x: r.x, y: r.y, w: w1, h: r.h, depth: d + 1 });
        next.push({ x: r.x + w1, y: r.y, w: r.w - w1, h: r.h, depth: d + 1 });
      } else {
        const h1 = r.h * splitRatio;
        next.push({ x: r.x, y: r.y, w: r.w, h: h1, depth: d + 1 });
        next.push({ x: r.x, y: r.y + h1, w: r.w, h: r.h - h1, depth: d + 1 });
      }
    }
    rects = next;
  }

  return rects.map((r, i) => {
    const cx = r.x + r.w * 0.5;
    const cy = r.y + r.h * 0.5;
    const dist = Math.hypot(cx - focusX, cy - focusY);
    const weight = Math.max(0.15, Math.min(1, 1 - dist * 0.85 * tension));
    return {
      ...r,
      weight,
      indexCode: `G${String(i + 1).padStart(2, '0')}.${r.depth}`,
    };
  });
}

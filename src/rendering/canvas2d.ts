import type { InstrumentId } from '../content/types.js';
import {
  computeParametricGrid,
  evaluateChladni,
  evaluateCurlVelocity,
  type UniformFrame,
} from '../simulation/models.js';
import { mulberry32 } from '../simulation/prng.js';

export interface Canvas2DRendererHandle {
  readonly backend: 'Canvas2D';
  render(frame: UniformFrame): void;
  dispose(): void;
}

export function createCanvas2DRenderer(
  canvas: HTMLCanvasElement,
  instrumentId: InstrumentId,
): Canvas2DRendererHandle | null {
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return null;

  return {
    backend: 'Canvas2D',
    render(frame: UniformFrame) {
      const w = Math.max(1, frame.width);
      const h = Math.max(1, frame.height);
      ctx.save();
      switch (instrumentId) {
        case 'aperture-caustics':
          drawApertureCaustics(ctx, w, h, frame);
          break;
        case 'chladni-resonance':
          drawChladniResonance(ctx, w, h, frame, false);
          break;
        case 'morphogenetic-advection':
          drawMorphogeneticAdvection(ctx, w, h, frame);
          break;
        case 'parametric-grid-synthesis':
          drawParametricGrid(ctx, w, h, frame, false);
          break;
        case 'dir-calibrated-slate':
          drawHeroObservatory(ctx, w, h, frame, '#0D1014', '#D89643', '#48A19D', '#F1EFE9');
          break;
        case 'dir-monograph-atelier':
          drawParametricGrid(ctx, w, h, frame, true);
          break;
        case 'dir-harmonic-field':
          drawChladniResonance(ctx, w, h, frame, true);
          break;
        case 'dir-optical-vernier':
        case 'hero-observatory':
        default:
          drawHeroObservatory(ctx, w, h, frame, '#101418', '#D89A4B', '#3E9A95', '#F2EFE9');
          break;
      }
      ctx.restore();
    },
    dispose() {
      // No GPU resources to release
    },
  };
}

function drawVernierAxes(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  stroke: string,
  accent: string,
  ptrX: number,
  ptrY: number,
): void {
  const cx = w * 0.5;
  const cy = h * 0.5;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1;

  // Central hairline cross
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(w, cy);
  ctx.moveTo(cx, 0);
  ctx.lineTo(cx, h);
  ctx.stroke();

  // Vernier tick marks
  const step = Math.max(24, Math.min(w, h) / 14);
  ctx.beginPath();
  for (let x = cx % step; x < w; x += step) {
    const major = Math.abs(Math.round((x - cx) / step)) % 3 === 0;
    const len = major ? 9 : 4;
    ctx.moveTo(x, cy - len);
    ctx.lineTo(x, cy + len);
  }
  for (let y = cy % step; y < h; y += step) {
    const major = Math.abs(Math.round((y - cy) / step)) % 3 === 0;
    const len = major ? 9 : 4;
    ctx.moveTo(cx - len, y);
    ctx.lineTo(cx + len, y);
  }
  ctx.stroke();

  // Calibrated pointer reticle
  const rx = ptrX * w;
  const ry = ptrY * h;
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  ctx.arc(rx, ry, 14, 0, Math.PI * 2);
  ctx.moveTo(rx - 22, ry);
  ctx.lineTo(rx - 8, ry);
  ctx.moveTo(rx + 8, ry);
  ctx.lineTo(rx + 22, ry);
  ctx.moveTo(rx, ry - 22);
  ctx.lineTo(rx, ry - 8);
  ctx.moveTo(rx, ry + 8);
  ctx.lineTo(rx, ry + 22);
  ctx.stroke();
}

function drawHeroObservatory(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  f: UniformFrame,
  bg: string,
  brass: string,
  teal: string,
  bone: string,
): void {
  const cx = w * 0.5;
  const cy = h * 0.5;
  const minDim = Math.min(w, h);
  const freq = f.p0;
  const aperture = f.p1;
  const coherence = f.p2;
  const t = f.time * 0.4;

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle ambient optical glow
  const grad = ctx.createRadialGradient(
    cx + (f.pointerX - 0.5) * w * 0.2,
    cy + (f.pointerY - 0.5) * h * 0.2,
    minDim * 0.04,
    cx,
    cy,
    minDim * 0.62,
  );
  grad.addColorStop(0, 'rgba(62, 154, 149, 0.24)');
  grad.addColorStop(0.5, 'rgba(216, 154, 75, 0.09)');
  grad.addColorStop(1, 'rgba(16, 20, 24, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Dual standing-wave interference arcs
  const p1x = cx + (f.pointerX - 0.5) * minDim * 0.36;
  const p1y = cy + (f.pointerY - 0.5) * minDim * 0.36;
  const p2x = cx - (f.pointerX - 0.5) * minDim * 0.24;
  const p2y = cy - (f.pointerY - 0.5) * minDim * 0.24;
  const ringCount = Math.max(6, Math.round(freq * 2.4));

  for (let i = 1; i <= ringCount; i++) {
    const phase = ((i / ringCount) + (t * 0.06) % 1) % 1;
    const r = phase * minDim * (0.42 + aperture * 0.28);
    const alpha = Math.sin(phase * Math.PI) * (0.28 + coherence * 0.24);
    ctx.strokeStyle = i % 2 === 0 ? `rgba(62, 154, 149, ${alpha.toFixed(3)})` : `rgba(216, 154, 75, ${(alpha * 0.85).toFixed(3)})`;
    ctx.lineWidth = i % 3 === 0 ? 1.6 : 1;

    ctx.beginPath();
    ctx.arc(p1x, p1y, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(p2x, p2y, r * (0.88 + coherence * 0.14), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Harmonic Lissajous / optical orbit curve
  ctx.strokeStyle = brass;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  const samples = 240;
  const rx = minDim * 0.34 * aperture;
  const ry = minDim * 0.28 * aperture;
  for (let i = 0; i <= samples; i++) {
    const a = (i / samples) * Math.PI * 2;
    const mod = 1 + 0.14 * coherence * Math.cos(a * Math.round(freq) - t);
    const x = cx + Math.cos(a + t * 0.12) * rx * mod;
    const y = cy + Math.sin(a * (1 + coherence * 0.0) + t * 0.12) * ry * mod;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();

  // Calibrated aperture boundary circles
  ctx.strokeStyle = 'rgba(242, 239, 233, 0.32)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, minDim * 0.36 * aperture + minDim * 0.08, 0, Math.PI * 2);
  ctx.stroke();

  ctx.setLineDash([4, 6]);
  ctx.strokeStyle = teal;
  ctx.beginPath();
  ctx.arc(cx, cy, minDim * 0.44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  drawVernierAxes(ctx, w, h, 'rgba(242, 239, 233, 0.15)', bone, f.pointerX, f.pointerY);
}

function drawApertureCaustics(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  f: UniformFrame,
): void {
  const blades = Math.max(3, Math.round(f.p0));
  const focal = f.p1;
  const disp = f.p2;
  const exposure = f.p3;
  const minDim = Math.min(w, h);
  const cx = w * 0.5 + (f.pointerX - 0.5) * minDim * 0.22;
  const cy = h * 0.5 + (f.pointerY - 0.5) * minDim * 0.22;
  const rot = f.time * 0.14;

  ctx.fillStyle = '#0D1115';
  ctx.fillRect(0, 0, w, h);

  // Volumetric condenser glow
  const glow = ctx.createRadialGradient(cx, cy, 4, cx, cy, minDim * 0.48 * focal);
  glow.addColorStop(0, `rgba(242, 236, 222, ${(0.26 * exposure).toFixed(3)})`);
  glow.addColorStop(0.35, `rgba(216, 154, 75, ${(0.18 * exposure).toFixed(3)})`);
  glow.addColorStop(0.7, `rgba(62, 154, 149, ${(0.12 * exposure).toFixed(3)})`);
  glow.addColorStop(1, 'rgba(13, 17, 21, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Diffraction spikes aligned with iris blade vertices
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < blades * 2; i++) {
    const a = rot + (i / (blades * 2)) * Math.PI * 2;
    const len = minDim * (0.34 + 0.14 * focal) * (i % 2 === 0 ? 1 : 0.62);
    const spikeGrad = ctx.createLinearGradient(0, 0, Math.cos(a) * len, Math.sin(a) * len);
    spikeGrad.addColorStop(0, `rgba(242, 239, 233, ${(0.42 * exposure).toFixed(3)})`);
    spikeGrad.addColorStop(0.5, `rgba(216, 154, 75, ${(0.18 * exposure).toFixed(3)})`);
    spikeGrad.addColorStop(1, 'rgba(216, 154, 75, 0)');
    ctx.strokeStyle = spikeGrad;
    ctx.lineWidth = i % 2 === 0 ? 1.8 : 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.restore();

  // Chromatically dispersed polygonal diaphragm caustics
  const channels = [
    { color: `rgba(216, 154, 75, ${(0.72 * exposure).toFixed(3)})`, dx: disp * 14, dy: -disp * 4 },
    { color: `rgba(242, 239, 233, ${(0.78 * exposure).toFixed(3)})`, dx: 0, dy: 0 },
    { color: `rgba(62, 154, 149, ${(0.72 * exposure).toFixed(3)})`, dx: -disp * 14, dy: disp * 4 },
  ];

  for (let shell = 0; shell < 5; shell++) {
    const radius = minDim * (0.14 + shell * 0.055) * focal;
    for (const ch of channels) {
      ctx.strokeStyle = ch.color;
      ctx.lineWidth = shell === 1 ? 1.8 : 1.05;
      ctx.beginPath();
      for (let i = 0; i <= blades; i++) {
        const a = rot + (i / blades) * Math.PI * 2 + shell * 0.04;
        const x = cx + ch.dx + Math.cos(a) * radius;
        const y = cy + ch.dy + Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  drawVernierAxes(ctx, w, h, 'rgba(242, 239, 233, 0.14)', '#D89A4B', f.pointerX, f.pointerY);
}

function drawChladniResonance(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  f: UniformFrame,
  lightMode: boolean,
): void {
  const modeN = f.p0;
  const modeM = f.p1;
  const coupling = f.p2;
  const sharpness = f.p3;
  const phase = f.time * 0.45;

  ctx.fillStyle = lightMode ? '#EEF1EE' : '#0E1317';
  ctx.fillRect(0, 0, w, h);

  const margin = Math.min(w, h) * 0.08;
  const plateW = w - margin * 2;
  const plateH = h - margin * 2;
  const cols = 78;
  const rows = Math.max(40, Math.round((cols * plateH) / Math.max(1, plateW)));
  const cellW = plateW / cols;
  const cellH = plateH / rows;
  const threshold = 0.24 - sharpness * 0.15;

  const shiftX = (f.pointerX - 0.5) * 0.22;
  const shiftY = (f.pointerY - 0.5) * 0.22;

  for (let gy = 0; gy < rows; gy++) {
    const ny = (gy / (rows - 1)) * 2 - 1 + shiftY;
    for (let gx = 0; gx < cols; gx++) {
      const nx = (gx / (cols - 1)) * 2 - 1 + shiftX;
      const val = evaluateChladni(nx, ny, modeN, modeM, coupling, phase);
      const absVal = Math.abs(val);
      if (absVal < threshold) {
        const intensity = 1 - absVal / threshold;
        const x = margin + gx * cellW;
        const y = margin + gy * cellH;
        const radius = Math.max(1.1, Math.min(cellW, cellH) * (0.28 + intensity * 0.42));

        if (lightMode) {
          ctx.fillStyle =
            intensity > 0.65
              ? `rgba(166, 88, 50, ${(0.35 + intensity * 0.6).toFixed(3)})`
              : `rgba(18, 23, 25, ${(0.25 + intensity * 0.55).toFixed(3)})`;
        } else {
          ctx.fillStyle =
            intensity > 0.62
              ? `rgba(242, 239, 233, ${(0.3 + intensity * 0.68).toFixed(3)})`
              : `rgba(216, 154, 75, ${(0.22 + intensity * 0.55).toFixed(3)})`;
        }
        ctx.beginPath();
        ctx.arc(x + cellW * 0.5, y + cellH * 0.5, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Acoustic plate perimeter
  ctx.strokeStyle = lightMode ? 'rgba(18, 23, 25, 0.28)' : 'rgba(242, 239, 233, 0.26)';
  ctx.lineWidth = 1;
  ctx.strokeRect(margin, margin, plateW, plateH);

  // Excitation probe marker
  const px = f.pointerX * w;
  const py = f.pointerY * h;
  ctx.strokeStyle = lightMode ? '#A65832' : '#48A19D';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(px, py, 11, 0, Math.PI * 2);
  ctx.stroke();
}

function drawMorphogeneticAdvection(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  f: UniformFrame,
): void {
  const scale = f.p0;
  const vorticity = f.p1;
  const viscosity = f.p2;
  const contrast = f.p3;

  ctx.fillStyle = '#0E1317';
  ctx.fillRect(0, 0, w, h);

  const rng = mulberry32(Math.round(f.seed) || 5304);
  const px = (f.pointerX - 0.5) * 2;
  const py = (f.pointerY - 0.5) * 2;
  const streamCount = 150;
  const steps = 22;

  for (let i = 0; i < streamCount; i++) {
    let x = (rng() - 0.5) * 2.2;
    let y = (rng() - 0.5) * 2.2;
    const isWarm = i % 3 === 0;
    const alpha = 0.22 + contrast * 0.45;
    ctx.strokeStyle = isWarm
      ? `rgba(216, 154, 75, ${alpha.toFixed(3)})`
      : `rgba(62, 154, 149, ${(alpha * 0.92).toFixed(3)})`;
    ctx.lineWidth = isWarm ? 1.35 : 1.0;

    ctx.beginPath();
    for (let s = 0; s < steps; s++) {
      const sx = (x * 0.5 + 0.5) * w;
      const sy = (y * 0.5 + 0.5) * h;
      if (s === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);

      const [vx1, vy1] = evaluateCurlVelocity(x, y, scale, vorticity, viscosity, f.time, px, py);
      const dt = 0.022;
      const mx = x + vx1 * dt * 0.5;
      const my = y + vy1 * dt * 0.5;
      const [vx2, vy2] = evaluateCurlVelocity(mx, my, scale, vorticity, viscosity, f.time, px, py);
      const mag = Math.hypot(vx2, vy2) + 0.001;
      x += (vx2 / mag) * 0.036;
      y += (vy2 / mag) * 0.036;
    }
    ctx.stroke();
  }

  drawVernierAxes(ctx, w, h, 'rgba(242, 239, 233, 0.12)', '#D89A4B', f.pointerX, f.pointerY);
}

function drawParametricGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  f: UniformFrame,
  paperMode: boolean,
): void {
  const subdivisions = f.p0;
  const ratio = f.p1;
  const tension = f.p2;
  const weight = f.p3;

  ctx.fillStyle = paperMode ? '#F7F4EC' : '#101418';
  ctx.fillRect(0, 0, w, h);

  const cells = computeParametricGrid(
    subdivisions,
    ratio,
    tension,
    Math.round(f.seed) || 7190,
    f.pointerX,
    f.pointerY,
  );

  for (const cell of cells) {
    const x = cell.x * w;
    const y = cell.y * h;
    const cw = cell.w * w;
    const ch = cell.h * h;

    if (paperMode) {
      ctx.fillStyle = `rgba(165, 67, 40, ${(cell.weight * 0.14 * weight).toFixed(3)})`;
      ctx.fillRect(x + 2, y + 2, Math.max(0, cw - 4), Math.max(0, ch - 4));
      ctx.strokeStyle = `rgba(23, 25, 28, ${(0.25 + weight * 0.45).toFixed(3)})`;
    } else {
      ctx.fillStyle =
        cell.weight > 0.62
          ? `rgba(216, 154, 75, ${(0.08 + cell.weight * 0.16 * weight).toFixed(3)})`
          : `rgba(62, 154, 149, ${(0.06 + cell.weight * 0.14 * weight).toFixed(3)})`;
      ctx.fillRect(x + 2, y + 2, Math.max(0, cw - 4), Math.max(0, ch - 4));
      ctx.strokeStyle = `rgba(242, 239, 233, ${(0.2 + weight * 0.42).toFixed(3)})`;
    }

    ctx.lineWidth = cell.weight > 0.72 ? 1.5 : 0.9;
    ctx.strokeRect(x, y, cw, ch);

    // Parametric glyph density bar & coordinate index inside larger cells
    if (cw > 54 && ch > 38) {
      ctx.fillStyle = paperMode ? '#17191C' : '#F2EFE9';
      ctx.font = '600 10px "Liberation Mono", ui-monospace, monospace';
      ctx.fillText(cell.indexCode, x + 8, y + 16);

      const barW = Math.max(12, (cw - 16) * cell.weight);
      ctx.fillStyle = paperMode ? '#A54328' : '#D89A4B';
      ctx.fillRect(x + 8, y + ch - 12, barW, 3);
    }
  }

  // Focal coordinate reticle
  const fx = f.pointerX * w;
  const fy = f.pointerY * h;
  ctx.strokeStyle = paperMode ? '#A54328' : '#D89A4B';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(fx, fy, 12, 0, Math.PI * 2);
  ctx.stroke();
}

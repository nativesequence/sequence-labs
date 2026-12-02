import type { InstrumentId } from '../content/types.js';
import type { GlobalLabState, ReactiveStore } from '../state/store.js';
import { attachPassivePointer, type PointerState } from '../input/pointer.js';
import { extractInstrumentParams, type UniformFrame } from '../simulation/models.js';
import { createCanvas2DRenderer, type Canvas2DRendererHandle } from './canvas2d.js';
import { createWebGPURenderer, type WebGPURendererHandle } from './webgpu.js';

export interface TelemetrySnapshot {
  backend: 'WebGPU' | 'Canvas2D';
  fps: number;
  frameTimeMs: number;
  dpr: number;
  pointerX: number;
  pointerY: number;
  paused: boolean;
  pauseReason: string;
}

export interface InstrumentEngineOptions {
  canvas: HTMLCanvasElement;
  instrumentId: InstrumentId;
  store: ReactiveStore<GlobalLabState>;
  initialValues: Record<string, number>;
  initialSeed: number;
  onTelemetry?: (snapshot: TelemetrySnapshot) => void;
}

export class InstrumentEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly instrumentId: InstrumentId;
  private readonly store: ReactiveStore<GlobalLabState>;
  private readonly onTelemetry?: (snapshot: TelemetrySnapshot) => void;

  private renderer: WebGPURendererHandle | Canvas2DRendererHandle | null = null;
  private values: Record<string, number>;
  private seed: number;
  private pointer: PointerState = { x: 0.52, y: 0.48, active: false };

  private rafId: number | null = null;
  private isVisible = true;
  private isTabVisible = typeof document !== 'undefined' ? !document.hidden : true;
  private elapsedSeconds = 0;
  private lastTickMs = 0;
  private currentDpr = 1;
  private maxDpr = 2;
  private avgFrameMs = 16.6;
  private lastTelemetryEmit = 0;
  private destroyed = false;

  private cleanupFns: (() => void)[] = [];

  constructor(options: InstrumentEngineOptions) {
    this.canvas = options.canvas;
    this.instrumentId = options.instrumentId;
    this.store = options.store;
    this.values = { ...options.initialValues };
    this.seed = options.initialSeed;
    this.onTelemetry = options.onTelemetry;
    this.maxDpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
    this.currentDpr = this.maxDpr;
  }

  async start(): Promise<'WebGPU' | 'Canvas2D'> {
    this.resize();

    const webgpu = await createWebGPURenderer(this.canvas, this.instrumentId, () => {
      if (!this.destroyed) {
        this.switchToCanvas2D();
      }
    });

    if (webgpu) {
      this.renderer = webgpu;
    } else {
      this.renderer = createCanvas2DRenderer(this.canvas, this.instrumentId);
    }

    const backend = this.renderer?.backend ?? 'Canvas2D';
    this.store.setState((prev) => ({
      ...prev,
      activeBackends: { ...prev.activeBackends, [this.instrumentId]: backend },
    }));

    // Passive pointer & keyboard listener
    const detachPointer = attachPassivePointer(this.canvas, (ptr) => {
      this.pointer = ptr;
      if (this.shouldBeStill()) {
        this.renderOnce();
      }
    });
    this.cleanupFns.push(detachPointer);

    // ResizeObserver
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(() => {
        this.resize();
        this.renderOnce();
      });
      ro.observe(this.canvas);
      this.cleanupFns.push(() => ro.disconnect());
    }

    // IntersectionObserver to pause off-screen canvases
    if (typeof IntersectionObserver !== 'undefined') {
      const io = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          this.isVisible = Boolean(entry?.isIntersecting);
          this.syncLoop();
        },
        { threshold: 0.05 },
      );
      io.observe(this.canvas);
      this.cleanupFns.push(() => io.disconnect());
    }

    // Tab visibility stewardship
    const onVisibility = () => {
      this.isTabVisible = !document.hidden;
      this.syncLoop();
    };
    document.addEventListener('visibilitychange', onVisibility);
    this.cleanupFns.push(() => document.removeEventListener('visibilitychange', onVisibility));

    // Global motion toggle subscription
    const unsubStore = this.store.subscribe(() => {
      this.syncLoop();
    });
    this.cleanupFns.push(unsubStore);

    // Render intentional t = 0 Authored Stillness frame immediately
    this.renderOnce();
    this.syncLoop();

    return backend;
  }

  private switchToCanvas2D(): void {
    this.renderer?.dispose();
    this.renderer = createCanvas2DRenderer(this.canvas, this.instrumentId);
    this.store.setState((prev) => ({
      ...prev,
      activeBackends: { ...prev.activeBackends, [this.instrumentId]: 'Canvas2D' },
    }));
    this.renderOnce();
  }

  updateParameters(values: Record<string, number>, seed?: number): void {
    this.values = { ...values };
    if (typeof seed === 'number') {
      this.seed = seed;
    }
    this.renderOnce();
  }

  private shouldBeStill(): boolean {
    return this.store.getState().motionMode === 'still';
  }

  private pauseReason(): string {
    if (this.shouldBeStill()) return 'Authored Stillness';
    if (!this.isTabVisible) return 'Tab Hidden';
    if (!this.isVisible) return 'Off-Viewport';
    return 'Running';
  }

  private syncLoop(): void {
    const canAnimate = !this.destroyed && !this.shouldBeStill() && this.isVisible && this.isTabVisible;
    if (!canAnimate) {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.emitTelemetry(true);
      return;
    }

    if (this.rafId === null) {
      this.lastTickMs = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  private resize(): void {
    const rect = this.canvas.getBoundingClientRect();
    const cssW = Math.max(160, Math.round(rect.width || 640));
    const cssH = Math.max(160, Math.round(rect.height || 380));
    const targetW = Math.round(cssW * this.currentDpr);
    const targetH = Math.round(cssH * this.currentDpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
    }
  }

  private buildFrame(): UniformFrame {
    const [p0, p1, p2, p3] = extractInstrumentParams(this.instrumentId, this.values);
    return {
      width: this.canvas.width,
      height: this.canvas.height,
      time: this.elapsedSeconds,
      reducedMotion: this.shouldBeStill(),
      pointerX: this.pointer.x,
      pointerY: this.pointer.y,
      seed: this.seed,
      dpr: this.currentDpr,
      p0,
      p1,
      p2,
      p3,
    };
  }

  renderOnce(): void {
    if (this.destroyed || !this.renderer) return;
    this.renderer.render(this.buildFrame());
    this.emitTelemetry(this.rafId === null);
  }

  private tick = (now: number): void => {
    if (this.destroyed || this.shouldBeStill() || !this.isVisible || !this.isTabVisible) {
      this.rafId = null;
      this.emitTelemetry(true);
      return;
    }

    const dtMs = Math.min(100, Math.max(1, now - this.lastTickMs));
    this.lastTickMs = now;
    this.elapsedSeconds += dtMs / 1000;

    // Exponential moving average frame time + adaptive DPR throttling (> 28 ms budget)
    this.avgFrameMs = this.avgFrameMs * 0.9 + dtMs * 0.1;
    if (this.avgFrameMs > 28 && this.currentDpr > 1) {
      this.currentDpr = Math.max(1, Number((this.currentDpr - 0.25).toFixed(2)));
      this.resize();
    }

    if (this.renderer) {
      this.renderer.render(this.buildFrame());
    }

    if (now - this.lastTelemetryEmit > 250) {
      this.lastTelemetryEmit = now;
      this.emitTelemetry(false);
    }

    this.rafId = requestAnimationFrame(this.tick);
  };

  private emitTelemetry(paused: boolean): void {
    if (!this.onTelemetry) return;
    const fps = paused ? 0 : Math.min(120, Math.round(1000 / Math.max(8, this.avgFrameMs)));
    this.onTelemetry({
      backend: this.renderer?.backend ?? 'Canvas2D',
      fps,
      frameTimeMs: Number(this.avgFrameMs.toFixed(1)),
      dpr: this.currentDpr,
      pointerX: Number(this.pointer.x.toFixed(2)),
      pointerY: Number(this.pointer.y.toFixed(2)),
      paused,
      pauseReason: this.pauseReason(),
    });
  }

  dispose(): void {
    this.destroyed = true;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    for (const fn of this.cleanupFns) {
      fn();
    }
    this.cleanupFns = [];
    this.renderer?.dispose();
    this.renderer = null;
  }
}

export interface BenchmarkReport {
  readonly timestampIso: string;
  readonly methodologyNote: string;
  readonly environment: {
    readonly userAgent: string;
    readonly hardwareConcurrency: number | null;
    readonly devicePixelRatio: number;
    readonly viewport: string;
  };
  readonly webgpu: {
    readonly apiExposed: boolean;
    readonly adapterAvailable: boolean;
    readonly preferredFormat: string | null;
    readonly maxTextureDimension2D: number | null;
    readonly maxComputeWorkgroupSizeX: number | null;
    readonly note: string;
  };
  readonly canvas2d: {
    readonly framesMeasured: number;
    readonly avgFrameMs: number;
    readonly p95FrameMs: number;
    readonly estimatedFps: number;
  };
  readonly webWorker: {
    readonly supported: boolean;
    readonly iterations: number;
    readonly durationMs: number | null;
    readonly opsPerSec: number | null;
    readonly note: string;
  };
  readonly storageAndLocalFirst: {
    readonly indexedDB: boolean;
    readonly cacheStorage: boolean;
    readonly opfsEstimateSupported: boolean;
    readonly quotaMb: number | null;
  };
  readonly mediaFeatures: {
    readonly prefersReducedMotion: boolean;
    readonly colorGamutP3: boolean;
    readonly coarsePointer: boolean;
    readonly prefersColorSchemeDark: boolean;
  };
}

async function probeWebGPU(): Promise<BenchmarkReport['webgpu']> {
  if (typeof navigator === 'undefined' || !('gpu' in navigator) || !navigator.gpu) {
    return {
      apiExposed: false,
      adapterAvailable: false,
      preferredFormat: null,
      maxTextureDimension2D: null,
      maxComputeWorkgroupSizeX: null,
      note: 'navigator.gpu is not exposed in this browser context; Canvas2D parity path active.',
    };
  }

  try {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) {
      return {
        apiExposed: true,
        adapterAvailable: false,
        preferredFormat: navigator.gpu.getPreferredCanvasFormat?.() ?? null,
        maxTextureDimension2D: null,
        maxComputeWorkgroupSizeX: null,
        note: 'WebGPU API exposed, but no GPU adapter was returned (common in software/headless VMs or blocklisted drivers).',
      };
    }

    return {
      apiExposed: true,
      adapterAvailable: true,
      preferredFormat: navigator.gpu.getPreferredCanvasFormat?.() ?? null,
      maxTextureDimension2D: adapter.limits?.maxTextureDimension2D ?? null,
      maxComputeWorkgroupSizeX: adapter.limits?.maxComputeWorkgroupSizeX ?? null,
      note: 'WebGPU adapter acquired successfully with exposed hardware/software limits.',
    };
  } catch (err) {
    return {
      apiExposed: true,
      adapterAvailable: false,
      preferredFormat: null,
      maxTextureDimension2D: null,
      maxComputeWorkgroupSizeX: null,
      note: `Adapter probe failed safely: ${err instanceof Error ? err.message : 'unknown error'}`,
    };
  }
}

async function benchmarkCanvas2D(): Promise<BenchmarkReport['canvas2d']> {
  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');
  const frames = 24;
  const durations: number[] = [];

  for (let i = 0; i < frames; i++) {
    const start = performance.now();
    if (ctx) {
      ctx.fillStyle = '#101418';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#D89A4B';
      for (let k = 0; k < 48; k++) {
        ctx.beginPath();
        ctx.arc(240 + Math.cos(k + i * 0.2) * 80, 150 + Math.sin(k + i * 0.2) * 55, 18 + (k % 24), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    const elapsed = Math.max(0.1, performance.now() - start);
    durations.push(elapsed);
    await new Promise((resolve) => requestAnimationFrame(() => resolve(undefined)));
  }

  const sorted = [...durations].sort((a, b) => a - b);
  const avg = durations.reduce((acc, v) => acc + v, 0) / durations.length;
  const p95 = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))] ?? avg;

  return {
    framesMeasured: frames,
    avgFrameMs: Number(avg.toFixed(2)),
    p95FrameMs: Number(p95.toFixed(2)),
    estimatedFps: Math.min(240, Math.round(1000 / Math.max(4, avg))),
  };
}

async function benchmarkWebWorker(): Promise<BenchmarkReport['webWorker']> {
  const iterations = 400000;
  if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || typeof URL === 'undefined') {
    return {
      supported: false,
      iterations,
      durationMs: null,
      opsPerSec: null,
      note: 'Web Workers unavailable in this browser environment.',
    };
  }

  const workerSource = `
    self.onmessage = function(e) {
      const n = e.data.iterations;
      const t0 = performance.now();
      let acc = 0.0;
      for (let i = 1; i <= n; i++) {
        acc += Math.sin(i * 0.0013) * Math.cos(i * 0.0007);
      }
      const durationMs = Math.max(0.1, performance.now() - t0);
      self.postMessage({ durationMs, checksum: acc });
    };
  `;

  try {
    const blob = new Blob([workerSource], { type: 'application/javascript' });
    const url = URL.createObjectURL(blob);
    const worker = new Worker(url);

    const result = await new Promise<{ durationMs: number }>((resolve, reject) => {
      const timeout = window.setTimeout(() => {
        worker.terminate();
        URL.revokeObjectURL(url);
        reject(new Error('Worker timeout'));
      }, 4000);

      worker.onmessage = (ev) => {
        window.clearTimeout(timeout);
        worker.terminate();
        URL.revokeObjectURL(url);
        resolve(ev.data as { durationMs: number });
      };
      worker.onerror = (err) => {
        window.clearTimeout(timeout);
        worker.terminate();
        URL.revokeObjectURL(url);
        reject(err);
      };
      worker.postMessage({ iterations });
    });

    const durationMs = Number(result.durationMs.toFixed(2));
    const opsPerSec = Math.round((iterations / result.durationMs) * 1000);
    return {
      supported: true,
      iterations,
      durationMs,
      opsPerSec,
      note: 'Executed trigonometric scalar kernel in an isolated inline Web Worker thread.',
    };
  } catch (err) {
    return {
      supported: false,
      iterations,
      durationMs: null,
      opsPerSec: null,
      note: `Worker benchmark blocked or unsupported: ${err instanceof Error ? err.message : 'unknown error'}`,
    };
  }
}

export async function runClientBenchmarkSuite(): Promise<BenchmarkReport> {
  const [webgpu, canvas2d, webWorker] = await Promise.all([
    probeWebGPU(),
    benchmarkCanvas2D(),
    benchmarkWebWorker(),
  ]);

  let quotaMb: number | null = null;
  let opfsEstimateSupported = false;
  if (typeof navigator !== 'undefined' && navigator.storage && typeof navigator.storage.estimate === 'function') {
    opfsEstimateSupported = true;
    try {
      const est = await navigator.storage.estimate();
      if (typeof est.quota === 'number') {
        quotaMb = Math.round(est.quota / (1024 * 1024));
      }
    } catch {
      quotaMb = null;
    }
  }

  const mm = (q: string) =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(q).matches
      : false;

  return {
    timestampIso: new Date().toISOString(),
    methodologyNote:
      'Measured live inside this visitor browser session. Browser timer jitter, background tabs, battery saver modes, and virtualized/software GPU drivers significantly affect raw timings; results represent this session only.',
    environment: {
      userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
      hardwareConcurrency: typeof navigator !== 'undefined' ? navigator.hardwareConcurrency ?? null : null,
      devicePixelRatio: typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
      viewport: typeof window !== 'undefined' ? `${window.innerWidth}×${window.innerHeight}` : '0×0',
    },
    webgpu,
    canvas2d,
    webWorker,
    storageAndLocalFirst: {
      indexedDB: typeof indexedDB !== 'undefined',
      cacheStorage: typeof caches !== 'undefined',
      opfsEstimateSupported,
      quotaMb,
    },
    mediaFeatures: {
      prefersReducedMotion: mm('(prefers-reduced-motion: reduce)'),
      colorGamutP3: mm('(color-gamut: p3)'),
      coarsePointer: mm('(pointer: coarse)'),
      prefersColorSchemeDark: mm('(prefers-color-scheme: dark)'),
    },
  };
}

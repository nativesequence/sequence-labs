# Sequence Labs — Technical Architecture

## 1. Zero-Bloat, Static-First Stack

- **Core Stack**: Strict TypeScript (`tsc --noEmit`), Vite 6 bundler, Node 22 build-time Static Site Generator (`scripts/build-ssg.ts`), modular Vanilla CSS, and Cloudflare Workers Static Assets (`worker/index.ts`, `wrangler.jsonc`).
- **Zero Heavy Runtime Frameworks**: No React/Vue/Next/Tailwind runtime bloat, zero third-party analytics/trackers, zero external API calls required to operate any experiment, sandbox, utility, or benchmark.
- **Pre-Rendered HTML Parity**: All 29 staging routes (28 production-verification routes excluding `/review/`) are statically emitted to complete semantic HTML at build time.

## 2. Module Boundary Map

| Directory | Responsibility |
|---|---|
| `src/infrastructure/` | Dual-profile configuration (`staging` vs `production`), isolation guardrail constants (`ISOLATION_GUARDRAILS`). |
| `src/content/` | Typed domain catalogs for experiments, sandboxes, shipped utilities & founder incubator slots, R&D notebooks, studio sprint shapes, and creative directions. |
| `src/discovery/` | Schema.org JSON-LD `@graph` builders (`schema.ts`) and profile-aware emitters for `robots.txt`, `sitemap.xml`, `_headers`, `llms.txt`, and `lab-manifest.json`. |
| `src/simulation/` | Deterministic Mulberry32 PRNG, URL hash/query parameter round-trip serialization, 48-byte (16-byte-aligned) WGSL uniform packing, and shared analytical equations (Chladni, curl velocity, parametric BSP grid). |
| `src/rendering/` | 16-byte-aligned WGSL shaders (`shaders.ts`), WebGPU pipeline with `GPUDevice.lost` recovery (`webgpu.ts`), bespoke Canvas2D parity renderers (`canvas2d.ts`), and unified `InstrumentEngine` (`engine.ts`). |
| `src/sandboxes/` | Pure deterministic TypeScript engines (testable in Node & browser) for the Agentic Workflow Simulator, Feasibility Matrix, Universal Discovery Inspector, and 3 shipped Product Utilities. |
| `src/benchmarks/` | User-triggered live browser hardware & web capability profiler (`runner.ts`). |
| `src/input/` & `src/state/` | Passive pointer/touch/keyboard input handlers decoupled from rendering via a lightweight `ReactiveStore`. |
| `src/accessibility/` | `prefers-reduced-motion` sync, global `Motion: Active / Still` toggle, ARIA live region announcer, and focus-managed mobile drawer. |
| `src/presentation/` | Modular Vanilla CSS (`tokens`, `base`, `layout`, `components`, `directions`) and semantic static HTML templates. |
| `worker/index.ts` | Cloudflare Worker Static Assets entry enforcing staging `X-Robots-Tag: noindex, nofollow` and serving isolated dry-run `/api/staging-lab-inquiry`. |
| `scripts/` | `build-ssg.ts`, `deploy-guard.mjs`, `preview-server.mjs`, and `validate-browser.mjs`. |

## 3. WebGPU + Canvas2D Fallback Architecture

1. `InstrumentEngine.start()` checks `navigator.gpu` and requests a low-power adapter and `GPUDevice`.
2. When available, it compiles the instrument's WGSL shader with a strict 48-byte (`3 × vec4<f32>`) uniform buffer and binds `device.lost` to seamlessly fall back to `createCanvas2DRenderer` without unhandled promise rejections.
3. When WebGPU is unavailable (Safari/Firefox flags, headless Linux VMs, blocklisted GPUs), `createCanvas2DRenderer` immediately activates bespoke analytical Canvas2D rendering driven by the exact same `UniformFrame` parameters and mathematical equations.
4. When JavaScript is disabled completely, `<noscript>` renders an explicit architectural status surface and 100% of prose, equations, tables, and navigation remain readable.

## 4. Build Payload Audit (`docs/payload-audit.json`)

Measured directly from the Vite + SSG production build:
- **Bundled CSS (`style-*.css`)**: `19.47 kB` raw · **`4.18 kB` gzipped**
- **Bundled Client JS (`app-*.js` — all shaders, Canvas2D renderers, 3 sandboxes, 3 utilities, benchmark harness)**: `84.75 kB` raw · **`28.97 kB` gzipped**
- **Total Initial Asset Transfer (CSS + JS gzipped)**: **`33.15 kB`**

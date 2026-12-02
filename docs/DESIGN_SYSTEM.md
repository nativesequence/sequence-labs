# Sequence Labs — Optical Vernier Design System

## 1. Material Palette & Verified WCAG 2.2 Contrast Ratios

All primary and secondary color pairings were mathematically verified via the W3C relative luminance formula implemented in `src/sandboxes/product-utilities.ts` (`calibrateOpticalTokens`) and enforced by automated unit tests in `tests/suite.test.ts`.

### Archival Monograph Chambers (Light Reading Surfaces)
| Token | Hex | Role | Contrast on `#F5F2EB` | WCAG 2.2 Tier |
|---|---|---|---|---|
| `--sl-paper` | `#F5F2EB` | Primary daylight vellum ground | — | Base |
| `--sl-paper-2` | `#EAE5DA` | Secondary cards, table headers, callouts | — | Surface |
| `--sl-ink` | `#15191D` | Primary headings & body copy | **15.81:1** | AAA |
| `--sl-ink-muted` | `#464E56` | Secondary prose, captions, metadata | **7.48:1** | AAA |
| `--sl-ochre-light` | `#945616` | Eyebrows, active links, sprint tags | **5.41:1** | AA Normal |
| `--sl-verdigris-light` | `#1A6461` | Interactive links, verified states | **6.37:1** | AA Normal |
| `--sl-sienna-light` | `#9E3820` | Error / uncaught-fault trace borders | **6.14:1** | AA Normal |

### Observatory Workbench Chambers (Dark Optical Surfaces)
| Token | Hex | Role | Contrast on `#101418` | WCAG 2.2 Tier |
|---|---|---|---|---|
| `--sl-slate` | `#101418` | Primary instrument chamber ground | — | Base |
| `--sl-slate-2` | `#181F26` | Control panels & telemetry strips | — | Surface |
| `--sl-bone` | `#F2EFE9` | Primary headings, controls, reticles | **16.25:1** | AAA |
| `--sl-bone-muted` | `#B6BEC5` | Secondary leads & descriptions | **9.87:1** | AAA |
| `--sl-brass-dark` | `#D89A4B` | Active readouts, primary buttons, curves | **7.73:1** | AAA |
| `--sl-verdigris-dark` | `#54B2AD` | Interactive links, harmonic fields | **7.61:1** | AAA |

## 2. Typography & Fluid Scaling

- **Display Serif (`--sl-font-display`)**: `'Bitstream Charter', 'Georgia', 'Liberation Serif', serif` — architectural editorial warmth distinguishing Sequence Labs from generic SaaS tooling.
- **UI Sans (`--sl-font-sans`)**: `'Liberation Sans', system-ui, -apple-system, 'Segoe UI', sans-serif` — crisp neutrality across dense sandbox interfaces.
- **Technical Monospace (`--sl-font-mono`)**: `'Liberation Mono', ui-monospace, 'SFMono-Regular', monospace` with `font-variant-numeric: tabular-nums` for telemetry, equations, URL seeds, and benchmark tables.
- **Fluid Scale**: Every size uses `clamp()` scaling smoothly across `390px` mobile and `1440px+` desktop (e.g., `h1` scales from `2.15rem` to `3.55rem`, body from `1rem` to `1.0625rem`). Zero external font network dependency prevents FOIT/FOUT and guarantees offline/headless crispness.

## 3. Authored Stillness & Motion Restraint Rules

1. **Intentional `t = 0` Composition**: Every WebGPU shader and Canvas2D parity renderer composes a complete, calibrated optical diagram on frame zero before animation time advances.
2. **System & Manual Controls**: `prefers-reduced-motion: reduce` defaults the global store to `motionMode = 'still'`. Every page header and mobile drawer exposes a synchronized `Motion: Active / Still` toggle (`aria-pressed`), persisted to `localStorage`.
3. **Interactive Single-Frame Re-render in Still Mode**: Moving parameter sliders, applying presets, or nudging pointer coordinates with arrow keys re-renders a single crisp frame immediately even when continuous `requestAnimationFrame` loops are halted.
4. **Thermal Guardrails**: `IntersectionObserver` pauses off-viewport canvases, `document.visibilitychange` pauses hidden tabs, and adaptive DPR steps down toward `1×` if rolling frame duration exceeds `28 ms`.

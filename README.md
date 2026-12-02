# Sequence Labs (by Native Sequence)

> **Isolated Staging Repository** · `nativesequence/sequence-labs` · `noindex, nofollow` · Dry-Run Inquiry Endpoint

**Sequence Labs** is the standalone applied R&D laboratory, interactive experimentation studio, product incubator, and commercial innovation arm of **Native Sequence** (Atlanta, Georgia, founded by Christian Gregory).

## Five-Pillar Architecture

1. **Pillar 1 — Computational, WebGPU & Generative UI Lab (`/experiments/`)**: 4 interactive mathematical instruments authored in 16-byte-aligned WGSL shaders with bespoke Canvas2D parity, URL-shareable seeds, collapsible telemetry, and Authored Stillness (`t = 0`).
2. **Pillar 2 — Deterministic AI, Agentic Workflows & Diagnostic Sandboxes (`/sandboxes/`)**: 3 zero-API client-side tools (Agentic Workflow & Guardrail Simulator, Adjacent-Possible Feasibility Diagnostic, and Universal Discovery Inspector).
3. **Pillar 3 — In-House Products, Utilities & Incubator (`/products/`)**: 3 runnable web utilities built inside Sequence Labs plus transparent schema-driven incubator pipeline slots (`src/content/products.ts`).
4. **Pillar 4 — Applied R&D Notebooks & Live Benchmarks (`/notes/`, `/benchmarks/`)**: 4 substantive technical field notes paired with an honest user-triggered browser capability & performance profiler.
5. **Pillar 5 — Commercial Innovation Studio (`/studio/`, `/collaborate/`)**: 4 time-boxed R&D sprint engagement shapes bridged to Native Sequence, backed by an isolated non-delivering staging inquiry endpoint (`/api/staging-lab-inquiry`).

Plus the preserved **Creative Exploration Gallery (`/directions/`)** and staging-only **Founder Review Dashboard (`/review/`)**.

## Commands

```bash
npm ci
npm run verify:all        # tsc --noEmit + staging build + prod-verify build + deploy-guard + Node tests
npm run validate:browser  # Real Chrome desktop (1440x900) & mobile (390x844) Playwright verification
npm run preview:staging   # Local staging server mirroring Cloudflare Worker headers & dry-run API
```

## Documentation Suite (`docs/`)

- [Lab Identity & Architecture](docs/LAB_IDENTITY_AND_ARCHITECTURE.md)
- [Creative Exploration Report](docs/CREATIVE_EXPLORATION_REPORT.md)
- [Design System (Optical Vernier)](docs/DESIGN_SYSTEM.md)
- [Technical Architecture](docs/TECHNICAL_ARCHITECTURE.md)
- [Universal Discovery Report](docs/UNIVERSAL_DISCOVERY_REPORT.md)
- [Infrastructure Manifest & Activation Runbook](docs/INFRASTRUCTURE_MANIFEST.md)
- [Validation Report & Honest Self-Evaluation](docs/VALIDATION_REPORT.md)

import type { ProductSpec } from './types.js';

export const PRODUCTS: readonly ProductSpec[] = [
  {
    slug: 'optical-token-calibrator',
    code: 'PRD-01',
    title: 'Optical Color & Contrast Token Calibrator',
    subtitle: 'WCAG 2.2 luminance solver, CSS design-token emitter, and WebGPU WGSL vec3<f32> linear-RGB exporter.',
    maturity: 'Working Prototype',
    category: 'Shipped Lab Utility',
    executionLabel: 'Deterministic Client Engine (Zero API)',
    summary:
      'Built directly inside Sequence Labs for our own Optical Vernier design system. Evaluates foreground/background contrast ratios against WCAG 2.2 AA and AAA thresholds, computes linearized sRGB floats for WGSL shaders, and exports clean CSS custom properties.',
    problemSolved:
      'Design systems that combine HTML typography with WebGPU shaders frequently suffer from sRGB-vs-linear gamma drift and unverified contrast ratios on custom mineral palettes.',
    architectureNotes:
      'Zero external dependencies. Implements exact IEC 61966-2-1 sRGB transfer linearization and W3C relative luminance math client-side.',
    runnable: true,
    targetDistribution: 'Built-in Sequence Labs web utility (standalone export ready)',
  },
  {
    slug: 'entity-graph-composer',
    code: 'PRD-02',
    title: 'Structured JSON-LD Entity Graph Composer',
    subtitle: 'Deterministic Schema.org @graph generator linking Organization, ResearchOrganization, SoftwareApplication, and TechArticle.',
    maturity: 'Working Prototype',
    category: 'Shipped Lab Utility',
    executionLabel: 'Deterministic Client Engine (Zero API)',
    summary:
      'Assembles valid, stable-ID Schema.org JSON-LD graphs with parent-organization links, breadcrumb chains, and explicit maturity/category metadata—ready to paste directly into static HTML templates.',
    problemSolved:
      'Hand-editing JSON-LD across multi-page sites leads to broken @id references, orphaned entities, and inconsistent organization identity across subdomains.',
    architectureNotes:
      'Pure TypeScript deterministic graph composer mirroring Sequence Labs’ own build-time src/discovery/schema.ts contract.',
    runnable: true,
    targetDistribution: 'Built-in Sequence Labs web utility (CI schema generator pattern)',
  },
  {
    slug: 'epistemic-brief-generator',
    code: 'PRD-03',
    title: 'Epistemic Architecture Brief Generator',
    subtitle: 'Structured R&D scoping utility enforcing explicit separation between verified facts, hypotheses, and non-goals.',
    maturity: 'Working Prototype',
    category: 'Shipped Lab Utility',
    executionLabel: 'Deterministic Client Engine (Zero API)',
    summary:
      'Generates a disciplined one-page technical RFC / R&D sprint brief in Markdown or JSON. Forces every initiative to declare its current maturity tier, measurable exit criteria, fallback posture, and epistemic assumptions before engineering begins.',
    problemSolved:
      'Frontier tech initiatives routinely stall because teams blur marketing claims, unverified hypotheses, and production requirements inside the same brief.',
    architectureNotes:
      'Client-side deterministic document compiler with clipboard copy, JSON/Markdown download, and zero server storage.',
    runnable: true,
    targetDistribution: 'Built-in Sequence Labs web utility',
  },
];

export interface IncubatorPipelineStage {
  readonly stage: string;
  readonly maturity: 'Research Exploration' | 'Working Prototype' | 'Active Build' | 'Production Standard';
  readonly gateCriteria: string;
  readonly currentStatus: string;
}

export const INCUBATOR_PIPELINE: readonly IncubatorPipelineStage[] = [
  {
    stage: '01 · Exploration',
    maturity: 'Research Exploration',
    gateCriteria:
      'Explicit hypothesis, mathematical or workflow formulation, falsifiable feasibility question, and zero fabricated proof.',
    currentStatus: 'Active inside /experiments/ and /notes/',
  },
  {
    stage: '02 · Working Prototype',
    maturity: 'Working Prototype',
    gateCriteria:
      'Runnable interactive software executing live in browser, deterministic state/seed reproducibility, and documented fallback engineering.',
    currentStatus: '3 shipped lab utilities + 4 interactive shader instruments + 3 diagnostic sandboxes live in staging',
  },
  {
    stage: '03 · Active Build',
    maturity: 'Active Build',
    gateCriteria:
      'Dedicated product scope, domain isolation, user telemetry contract, automated CI/CD regression gates, and founder sign-off.',
    currentStatus: 'Schema-ready incubator slots prepared in src/content/products.ts for upcoming Native Sequence releases',
  },
  {
    stage: '04 · Public Release',
    maturity: 'Production Standard',
    gateCriteria:
      'Independent production origin (e.g., nativesequence.app or thingsu.com properties once formally commissioned), audited accessibility, and sustained support.',
    currentStatus: 'Reserved exclusively for verified public products — no speculative ventures fabricated here',
  },
];

export interface FounderVentureSlot {
  readonly slotId: string;
  readonly targetEcosystem: string;
  readonly readinessState: 'Schema Ready — Awaiting Founder Population';
  readonly description: string;
}

export const FOUNDER_VENTURE_SLOTS: readonly FounderVentureSlot[] = [
  {
    slotId: 'VENTURE-SLOT-A',
    targetEcosystem: 'nativesequence.app (Protected Reference Domain)',
    readinessState: 'Schema Ready — Awaiting Founder Population',
    description:
      'Dedicated data slot in src/content/products.ts ready to register in-house Native Sequence software applications without modifying layout templates or discovery schemas.',
  },
  {
    slotId: 'VENTURE-SLOT-B',
    targetEcosystem: 'thingsu.com (Protected Reference Domain)',
    readinessState: 'Schema Ready — Awaiting Founder Population',
    description:
      'Dedicated venture slot ready to document and link incubated consumer or utility products once approved for public disclosure by Christian Gregory.',
  },
];

export function getProductBySlug(slug: string): ProductSpec | undefined {
  return PRODUCTS.find((p) => p.slug === slug);
}

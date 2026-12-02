import type { ResearchNoteSpec } from './types.js';

export const RESEARCH_NOTES: readonly ResearchNoteSpec[] = [
  {
    slug: 'graceful-frontier-graphics',
    code: 'RN-01',
    title: 'Graceful Frontier Graphics: Authoring WebGPU Shaders with Deterministic Canvas2D Parity and Thermal Restraint',
    subtitle: 'Why real-time web instruments should degrade by mathematical parity rather than breaking into blank rectangles or spinning mobile fans.',
    maturity: 'Production Standard',
    publishedLabel: 'Lab Field Note 01',
    readTime: '7 min read',
    category: 'WebGPU & Graphics Engineering',
    abstract:
      'WebGPU unlocks deterministic compute and low-overhead rendering across modern browsers, yet production audiences still span headless crawlers, strict enterprise profiles, older mobile GPUs, and users with reduced-motion preferences. This note documents the Sequence Labs dual-backend architecture: 16-byte-aligned WGSL shaders paired with bespoke Canvas2D analytical parity and automatic thermal throttling.',
    epistemicNote:
      'Engineering patterns documented here are implemented and verified in this repository’s src/rendering/ and src/simulation/ modules. Performance budgets reflect analytical frame-time ceilings (~28 ms adaptive DPR threshold) rather than claims about unmeasured physical mobile silicon.',
    sections: [
      {
        heading: '1. The Fragility of WebGPU-Only Experiences',
        paragraphs: [
          'Too many browser graphics showcases treat GPU availability as a binary cliff: if navigator.gpu returns an adapter, the visitor sees an elaborate scene; if not—whether due to Firefox/Safari driver flags, software-rendered Linux VMs, enterprise GPU blocklists, or device loss during sleep—the viewport collapses into an error banner or empty box.',
          'At Sequence Labs, we treat the mathematical model as the primary artifact and the rendering API as a replaceable transport. Every computational instrument is specified first in src/simulation/models.ts: a pure parameter vector, a deterministic seed, and a canonical field equation. Both the WebGPU WGSL fragment pipeline and the Canvas2D parity renderer consume that exact parameter contract.',
        ],
        callout: {
          label: 'Architectural Principle',
          text: 'Never couple simulation state to GPU-only opaque textures if a lightweight analytical or deterministic formulation can achieve visual parity across WebGPU, Canvas2D, and static CSS.',
        },
      },
      {
        heading: '2. Uniform Alignment and Device-Loss Recovery',
        paragraphs: [
          'WGSL enforces strict 16-byte struct alignment for uniform buffers (vec4<f32> packing). Subtle off-by-four-byte padding mistakes compile cleanly on one backend while corrupting uniforms silently on another. Packing all experiment controls into explicit vec4<f32> lanes—resolution and time in lane 0, pointer and seed in lane 1, and four normalized experiment parameters in lane 2—eliminates layout drift completely.',
          'Equally important is GPUDevice.lost handling. Browser tabs backgrounded on laptops or mobile OSes regularly reclaim GPU contexts. Attaching a recovery promise to device.lost lets the engine transition seamlessly to the Canvas2D parity renderer without throwing an unhandled rejection or freezing the user’s controls.',
        ],
        codeBlock: {
          language: 'wgsl',
          caption: 'Canonical 48-byte (3 × vec4<f32>) 16-byte-aligned uniform block shared across Sequence Labs shaders.',
          code: `struct Uniforms {
  viewport_time : vec4<f32>, // xy = physical px, z = elapsed seconds, w = reduced_motion_flag
  pointer_seed  : vec4<f32>, // xy = normalized pointer [0..1], z = seed, w = dpr
  params        : vec4<f32>, // four experiment-specific continuous parameters
};

@group(0) @binding(0) var<uniform> u : Uniforms;`,
        },
      },
      {
        heading: '3. Authored Stillness and Thermal Stewardship',
        paragraphs: [
          'A responsible interactive instrument must look intentional before a single frame animates. We call this Authored Stillness: at t = 0, every shader and Canvas2D diagram evaluates to a balanced, high-contrast visual composition. Visitors who set prefers-reduced-motion: reduce—or toggle our manual Motion: Still control—still see the full interactive diagram, and adjusting sliders immediately re-renders a single crisp frame without continuous RAF loops.',
          'When motion is active, three guardrails protect battery and thermals: IntersectionObserver halts rendering whenever the canvas leaves the viewport, document.visibilitychange suspends loops on background tabs, and a rolling frame-time monitor steps devicePixelRatio down automatically whenever average frame duration exceeds 28 ms.',
        ],
      },
    ],
    relatedRoutes: [
      { label: 'Explore WebGPU + Canvas2D Experiments', href: '/experiments/' },
      { label: 'Run Live Client Benchmark Suite', href: '/benchmarks/' },
    ],
  },
  {
    slug: 'deterministic-first-generative-ui',
    code: 'RN-02',
    title: 'Deterministic-First Generative UI: Why Reliable Software Should Precede Stochastic Models',
    subtitle: 'Drawing a crisp boundary between mathematical layout/workflow guarantees and probabilistic language-model reasoning.',
    maturity: 'Production Standard',
    publishedLabel: 'Lab Field Note 02',
    readTime: '8 min read',
    category: 'AI Systems & Generative UI',
    abstract:
      'Industry demos routinely ask large language models to emit raw HTML, arbitrary tool sequences, or unvalidated business decisions on every request. The result is brittle UX, unpredictable latency, and unverifiable compliance. Sequence Labs advocates a deterministic-first pattern: build the typed state machine, parametric layout grammar, and schema guardrails first, then invite stochastic models only into bounded, auditable slots.',
    epistemicNote:
      'Demonstrated concretely via our deterministic Parametric Coordinate Engine (/experiments/parametric-grid-synthesis/) and Agentic Workflow Simulator (/sandboxes/agentic-orchestrator/), both running locally without live model calls.',
    sections: [
      {
        heading: '1. Where Stochasticity Helps—and Where It Hurts',
        paragraphs: [
          'Large language models excel at ambiguity resolution: summarizing heterogeneous documents, extracting candidate fields from unstructured prose, or proposing hypotheses across messy domain text. They are poorly suited to enforcing layout contrast ratios, guaranteeing schema invariants, or executing irreversible state transitions unsupervised.',
          'When teams delegate UI rendering or multi-step enterprise orchestration to an unconstrained tool loop, every minor prompt variation becomes a potential production regression. Latency compounds across retry loops, and root-cause debugging degrades into prompt forensics.',
        ],
      },
      {
        heading: '2. Parametric Grammars Before Prompted Interfaces',
        paragraphs: [
          'In our Parametric Coordinate & Generative Typography experiment, layout synthesis is governed by explicit mathematical ratios, subdivision depth, and deterministic seed hashing. No cell can overlap its neighbor; contrast and margin invariants hold by construction. If an upstream AI system later selects content blocks or suggests emphasis weights, it outputs a tiny, schema-checked JSON parameter tuple rather than unconstrained markup.',
          'The same principle governs enterprise workflows. In our Agentic Workflow Simulator, comparing a naive Single-Agent Tool Loop against a Governed Multi-Step Workflow under an injected schema violation or retrieval miss makes the operational trade-off immediately visible: deterministic guardrails catch invalid payloads locally, trigger bounded fallbacks, and escalate to human review instead of propagating hallucinated fields downstream.',
        ],
        codeBlock: {
          language: 'ts',
          caption: 'Bounded contract pattern: stochastic model proposes typed intent; deterministic engine enforces invariants.',
          code: `interface BoundedWorkflowStep {
  readonly id: string;
  readonly kind: 'deterministic' | 'model-bounded' | 'hitl-checkpoint';
  readonly schemaVersion: string;
  readonly onValidationFailure: 'retry-once' | 'fallback-deterministic' | 'escalate-human';
}`,
        },
      },
      {
        heading: '3. Auditable Economics and Honest Fallbacks',
        paragraphs: [
          'Deterministic-first architecture also restores engineering honesty. Because the core utility works cleanly offline or in zero-API simulation mode, teams can test edge cases, benchmark user ergonomics, and measure actual task completion before paying per-token inference overhead. When an organization does attach a live model provider, the incremental lift over the deterministic baseline becomes directly measurable.',
        ],
        callout: {
          label: 'Lab Rule of Thumb',
          text: 'If you cannot run and test your workflow state machine deterministically with zero API calls, it is not ready to host a stochastic agent.',
        },
      },
    ],
    relatedRoutes: [
      { label: 'Launch Agentic Workflow Simulator', href: '/sandboxes/agentic-orchestrator/' },
      { label: 'Inspect Parametric Grid Synthesis', href: '/experiments/parametric-grid-synthesis/' },
    ],
  },
  {
    slug: 'epistemic-boundaries-universal-discovery',
    code: 'RN-03',
    title: 'Epistemic Boundaries in Universal Discovery: Separating Search Engineering Standards from Speculative AI Protocols',
    subtitle: 'How to engineer static HTML, Schema.org graphs, and emerging agent manifests without confusing conventions for guarantees.',
    maturity: 'Production Standard',
    publishedLabel: 'Lab Field Note 03',
    readTime: '6 min read',
    category: 'Universal Discovery Architecture',
    abstract:
      'Organizations today face a wave of conflicting claims about "AI SEO," "GEO," and agentic discovery files. Some techniques rest on decades-old, verifiable web standards; others are early community conventions with uneven crawler adoption. Universal Discovery Architecture at Native Sequence and Sequence Labs insists on separating established standards from emerging hypotheses.',
    epistemicNote:
      'Every directive discussed below is actively enforced by this build pipeline (src/discovery/) and inspectable live via /sandboxes/discovery-inspector/. Staging builds intentionally invert indexability (noindex, Disallow: /) as an isolation safeguard.',
    sections: [
      {
        heading: '1. Tier 1: Established, Verifiable Web Standards',
        paragraphs: [
          'The foundation of both classical search indexing and machine-readable synthesis has not changed: complete, server-rendered or statically pre-rendered semantic HTML delivered with fast HTTP 200 responses, clean canonical URLs, valid robots.txt and XML sitemaps, strict heading hierarchy (single H1 per document), accessible landmarks, and valid Schema.org JSON-LD entity graphs.',
          'When a site relies on empty client-side JavaScript shells, both search crawlers and lightweight retrieval agents pay higher parsing costs or miss core content altogether. Static-first pre-rendering guarantees that 100% of Sequence Labs technical documentation, experiment descriptions, and entity definitions exist in raw HTML before JavaScript executes.',
        ],
      },
      {
        heading: '2. Tier 2: Emerging Agent Conventions (Explicitly Labeled)',
        paragraphs: [
          'Newer conventions such as /llms.txt and domain-specific JSON manifests (like our /lab-manifest.json) provide concise, token-efficient indices for developer tools, agentic browsers, and RAG pipelines. They are inexpensive to maintain when generated directly from the same typed content modules that build HTML routes.',
          'However, epistemic honesty requires stating clearly what these files are NOT: /llms.txt is a community proposal, not an IETF RFC or W3C standard, and major search engines do not guarantee ranking or citation behavior based on its presence. Publishing it with transparent metadata is sound engineering; selling it as a guaranteed growth lever is not.',
        ],
        callout: {
          label: 'Dual-Profile Staging Discipline',
          text: 'Discovery engineering must also protect unreleased work. Sequence Labs builds in two explicit profiles: staging enforces X-Robots-Tag: noindex, nofollow, Disallow: /, and an empty sitemap; production verification builds prove full indexability and exclude /review/ without touching live DNS.',
        },
      },
      {
        heading: '3. Entity Graph Integrity Across Parent & Sub-Brand',
        paragraphs: [
          'When an organization launches an R&D sub-brand like Sequence Labs, entity disambiguation matters. Linking the ResearchOrganization JSON-LD node via parentOrganization to Native Sequence (located in Atlanta, Georgia) establishes clear provenance without conflating experimental prototypes with flagship agency production pages.',
        ],
      },
    ],
    relatedRoutes: [
      { label: 'Run Live Universal Discovery Inspector', href: '/sandboxes/discovery-inspector/' },
      { label: 'Compose JSON-LD Entity Graphs', href: '/products/entity-graph-composer/' },
    ],
  },
  {
    slug: 'evaluating-emerging-tech-without-hype',
    code: 'RN-04',
    title: 'Evaluating Emerging Technology Without Hype: A Feasibility Framework for CTOs and Product Teams',
    subtitle: 'Applying the Adjacent Possible to separate durable engineering leverage from expensive novelty.',
    maturity: 'Active Build',
    publishedLabel: 'Lab Field Note 04',
    readTime: '7 min read',
    category: 'Technology Strategy & R&D Governance',
    abstract:
      'Every quarter brings a new wave of frontier claims—spatial computing, autonomous multi-agent swarms, in-browser GPU inference, or zero-latency edge databases. Engineering leaders rarely suffer from a shortage of demos; they suffer from a shortage of honest feasibility criteria. This note outlines the four-axis evaluation method behind our Feasibility Matrix sandbox.',
    epistemicNote:
      'This framework synthesizes Sequence Labs sprint methodology into a deterministic scoring rubric inspectable at /sandboxes/feasibility-matrix/. No external survey statistics or fabricated ROI benchmarks are cited.',
    sections: [
      {
        heading: '1. The Adjacent Possible as an Engineering Filter',
        paragraphs: [
          'Stuart Kauffman’s concept of the Adjacent Possible—central to Native Sequence’s philosophy—offers a disciplined lens for technology investment. Rather than leaping three generations ahead of an organization’s data quality, governance maturity, and team bandwidth, durable innovation combines components that already exist just across the current operational boundary.',
          'In practice, a frontier bet is adjacent-ready when three conditions converge: (a) a concrete bottleneck or capability gap that existing deterministic tools cannot cheaply solve, (b) sufficient clean input data or mathematical structure to verify outputs, and (c) an acceptable fallback path when the frontier layer degrades.',
        ],
      },
      {
        heading: '2. Four Axes of Frontier Readiness',
        paragraphs: [
          'Our Feasibility Matrix scores initiatives across four explicit axes: Operational Constraint Pressure (latency, privacy, offline/local-first mandates), Data & Evaluation Readiness (whether success can be tested without subjective guesswork), Fallback Resilience (how gracefully the experience behaves on constrained devices or model outages), and Organizational Absorption (whether internal teams can maintain the system after a prototype sprint ends).',
          'Crucially, "Defer & Prepare Foundations" is treated as a first-class successful outcome of a 1–2 week Feasibility Sprint. Saving a product organization six months of premature agentic complexity is often higher-leverage than shipping an unmaintainable demo.',
        ],
      },
      {
        heading: '3. From Prototype Spike to Production Scale',
        paragraphs: [
          'When a frontier capability clears the feasibility gate, Sequence Labs narrows scope to a time-boxed 2–4 week Working Frontier Prototype. The artifact must run on real target browsers and devices, expose inspectable telemetry, and carry honest maturity labels. Only once real users validate utility does Native Sequence scale the initiative across full brand, digital engineering, and growth systems.',
        ],
        callout: {
          label: 'Decision Hygiene',
          text: 'Never approve a 6-month frontier roadmap without first running a 2-week falsifiable spike against the single riskiest technical assumption.',
        },
      },
    ],
    relatedRoutes: [
      { label: 'Open Adjacent-Possible Feasibility Matrix', href: '/sandboxes/feasibility-matrix/' },
      { label: 'Review Commercial Innovation Sprint Shapes', href: '/studio/' },
    ],
  },
];

export function getResearchNoteBySlug(slug: string): ResearchNoteSpec | undefined {
  return RESEARCH_NOTES.find((n) => n.slug === slug);
}

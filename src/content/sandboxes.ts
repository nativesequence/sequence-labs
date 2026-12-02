import type { SandboxSpec } from './types.js';

export const SANDBOXES: readonly SandboxSpec[] = [
  {
    slug: 'agentic-orchestrator',
    code: 'SBX-01',
    title: 'Agentic Workflow & Guardrail Simulator',
    subtitle: 'Compare deterministic pipelines, single-agent loops, and governed multi-step workflows under injected failure modes.',
    maturity: 'Working Prototype',
    executionLabel: 'Deterministic Client Engine (Zero API)',
    summary:
      'An interactive state-machine workbench for engineering leaders evaluating where stochastic agents actually earn their keep—and where deterministic orchestration, schema validation, and human-in-the-loop checkpoints prevent silent production failures.',
    epistemicBoundary:
      'Runs 100% deterministically in the browser with zero live LLM API calls. Latency, token-budget, and reliability outputs are transparent parametric model projections—never fabricated live model telemetry.',
    optionalExtensionBoundary:
      'In client sprint engagements, the same step-graph contract binds cleanly to an optional server-side or BYOK model adapter (OpenAI, Anthropic, Gemini, or local Ollama/WebGPU inference) with structured JSON Schema validation and audit logging.',
    capabilities: [
      '4 realistic enterprise workflow topologies (Research Synthesis, Structured Data Extraction, Customer Triage, Content Governance)',
      'Side-by-side architecture comparison: Deterministic Pipeline vs Single-Agent Tool Loop vs Governed Multi-Step + HITL',
      'Live failure-mode injection: retrieval miss, JSON schema violation, upstream latency spike, and prompt drift',
      'Inspectable step-by-step execution trace with guardrail interception logs and parametric sensitivity figures',
    ],
  },
  {
    slug: 'feasibility-matrix',
    code: 'SBX-02',
    title: 'Adjacent-Possible & Frontier Feasibility Diagnostic',
    subtitle: 'Multi-variable architectural evaluator for CTOs, founders, and product leads deciding what to build, prototype, or defer.',
    maturity: 'Working Prototype',
    executionLabel: 'Deterministic Client Engine (Zero API)',
    summary:
      'Translates Native Sequence’s Adjacent Possible framework into an inspectable decision engine. Configure organization profile, data readiness, privacy/local-first constraints, latency budgets, and target ambition to compute a concrete build-vs-wait posture, sprint scope, and risk ledger.',
    epistemicBoundary:
      'Deterministic weighted scoring engine with inspectable rule weights and zero opaque black-box scoring. Recommendations are structured architectural hypotheses intended to sharpen technical scoping—not automated guarantees.',
    optionalExtensionBoundary:
      'Exports clean Markdown and JSON architecture briefs and passes prefilled sprint context directly into /collaborate/ for human technical review.',
    capabilities: [
      '6 interactive organizational and technical constraint dimensions',
      'Deterministic Build / Prototype / Defer posture with explicit architectural reasoning',
      'Automatic mapping to a 2–6 week Sequence Labs sprint shape and parent Native Sequence practice bridges',
      'One-click Markdown/JSON export and direct handoff to the Staging Sprint Scoping form',
    ],
  },
  {
    slug: 'discovery-inspector',
    code: 'SBX-03',
    title: 'Universal Discovery & Agent-Readiness Inspector',
    subtitle: 'Live DOM and pasted-HTML/JSON-LD analyzer separating established web standards from speculative agent protocols.',
    maturity: 'Working Prototype',
    executionLabel: 'Deterministic Client Engine (Zero API)',
    summary:
      'Inspects the current Sequence Labs document (or any pasted HTML / JSON-LD snippet) in real time: heading hierarchy, Schema.org JSON-LD graph integrity, robots/indexing directives, ARIA landmarks, and experimental agent manifests (/llms.txt, /lab-manifest.json).',
    epistemicBoundary:
      'Executes real DOM parsing and live same-origin fetch checks in the browser. Explicitly separates verified W3C/Schema.org/Google Search standards from emerging, non-standardized agent discovery conventions.',
    optionalExtensionBoundary:
      'Can be extended in client engagements into a CI/CD static crawl gate that audits thousands of pre-rendered routes prior to Cloudflare or CDN deployment.',
    capabilities: [
      'Live inspection of the active rendered DOM or custom pasted HTML / JSON-LD snippets',
      'Schema.org JSON-LD @graph parser validating @context, @type, and entity links',
      'Real-time verification of robots meta, single-H1 discipline, semantic landmarks, and skip links',
      'Epistemic ledger contrasting Established Web Standards against Emerging Agent Conventions',
    ],
  },
];

export function getSandboxBySlug(slug: string): SandboxSpec | undefined {
  return SANDBOXES.find((s) => s.slug === slug);
}

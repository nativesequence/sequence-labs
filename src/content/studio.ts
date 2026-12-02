import type { SprintShapeSpec } from './types.js';

export const SPRINT_SHAPES: readonly SprintShapeSpec[] = [
  {
    id: 'feasibility-readiness',
    code: 'SPR-01',
    title: 'Feasibility & Technology Readiness Sprint',
    duration: '1–2 Weeks',
    maturity: 'Production Standard',
    audience: 'CTOs, VPs of Engineering, Founders evaluating frontier build-vs-wait bets',
    objective:
      'Replace vendor hype and slide-deck speculation with a measured architectural verdict backed by targeted code spikes, failure-mode mapping, and realistic operational budgets.',
    deliverables: [
      'Executable technical spike validating the single riskiest assumption on real target hardware/browsers',
      'Build / Prototype / Defer architecture decision memo with explicit epistemic boundaries',
      'Fallback engineering plan, data privacy boundary map, and 90-day implementation sequence',
    ],
    exitCriteria:
      'Leadership holds an evidence-backed go/no-go decision before committing full engineering headcount.',
    nativeSequenceBridge:
      'Connects directly to Native Sequence Strategy and Digital Engineering when a validated concept moves into full roadmap delivery.',
  },
  {
    id: 'working-frontier-prototype',
    code: 'SPR-02',
    title: 'Working Frontier Prototype',
    duration: '2–4 Weeks',
    maturity: 'Production Standard',
    audience: 'Product Leaders, Creative Technologists, Hardware & Cultural Institutions',
    objective:
      'Ship a real, interactive browser or edge software artifact—WebGPU visualization, spatial configurator, local-first utility, or generative interface—tested empirically across desktop and mobile devices.',
    deliverables: [
      'Isolated repository with strict TypeScript, static-first build, and deterministic seed/state reproducibility',
      'WebGPU / Canvas2D or progressive-enhancement fallback parity with accessibility & reduced-motion support',
      'Empirical browser validation report and clean handoff documentation for internal engineering teams',
    ],
    exitCriteria:
      'Stakeholders, investors, or pilot users can operate real software in their own browser rather than viewing static mockups.',
    nativeSequenceBridge:
      'Transitions smoothly into Native Sequence Brand, Digital Engineering, and Universal Discovery for public launch.',
  },
  {
    id: 'agentic-workflow-eval',
    code: 'SPR-03',
    title: 'Agentic Workflow & Evaluation Harness Build',
    duration: '3–6 Weeks',
    maturity: 'Active Build',
    audience: 'Enterprise Operations, Product Engineering, and AI Platform Teams',
    objective:
      'Design and harden a governed multi-step AI workflow where deterministic pipelines, strict JSON schema checks, and human-in-the-loop checkpoints bound model behavior.',
    deliverables: [
      'Explicit workflow state machine separating deterministic steps from scoped model calls',
      'Automated evaluation harness with synthetic failure-mode injection (retrieval miss, schema drift, latency ceiling)',
      'Audit trace contract, cost/latency sensitivity model, and graceful degradation runbook',
    ],
    exitCriteria:
      'Workflow passes deterministic regression checks and human review thresholds before touching production traffic.',
    nativeSequenceBridge:
      'Integrates with Native Sequence AI & Intelligent Systems and Marketing & Growth instrumentation.',
  },
  {
    id: 'applied-rd-residency',
    code: 'SPR-04',
    title: 'Applied R&D Residency & Co-Creation',
    duration: '6–12 Weeks (Time-Boxed)',
    maturity: 'Active Build',
    audience: 'R&D Teams, Founders incubating new software lines, Cultural & Research Institutions',
    objective:
      'Embed Sequence Labs engineers alongside your internal product or research team to incubate an original digital instrument, proprietary tool, or frontier capability without disrupting core delivery.',
    deliverables: [
      'Weekly working software checkpoints in an isolated staging environment',
      'Shared R&D technical notebooks documenting every architectural trade-off and benchmark',
      'Clean IP and codebase transfer with automated test suites and zero vendor lock-in',
    ],
    exitCriteria:
      'Internal team owns a verified, extensible codebase and the operational knowledge to evolve it independently.',
    nativeSequenceBridge:
      'Full seven-practice Native Sequence agency support available across Strategy, Brand, Digital Engineering, Marketing & Growth, AI, Universal Discovery, and Emerging Technology.',
  },
];

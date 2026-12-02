export interface FeasibilityInput {
  readonly orgProfile: 'enterprise' | 'growth-startup' | 'institution' | 'studio-product';
  readonly dataReadiness: 'structured-clean' | 'mixed-partial' | 'unstructured-siloed';
  readonly privacyPosture: 'local-first-strict' | 'private-cloud' | 'standard-saas';
  readonly latencyBudget: 'realtime-60fps' | 'interactive-sub2s' | 'async-batch';
  readonly teamMaturity: 'dedicated-platform' | 'lean-product' | 'non-technical-ops';
  readonly ambition:
    | 'interactive-graphics-webgpu'
    | 'governed-agentic-workflow'
    | 'universal-discovery-system'
    | 'incubated-product-utility';
}

export interface FeasibilityRecommendation {
  readonly engineLabel: 'Deterministic Client Engine (Zero API)';
  readonly readinessScore: number; // 0-100 deterministic weighted score
  readonly posture: 'Build Working Prototype Now' | 'Run 1–2 Week Feasibility Spike First' | 'Defer Frontier Layer · Harden Foundations First';
  readonly architecturePattern: string;
  readonly recommendedSprintId: string;
  readonly recommendedSprintTitle: string;
  readonly suggestedDuration: string;
  readonly keyRisks: readonly string[];
  readonly fallbackStrategy: string;
  readonly nativeSequencePractices: readonly string[];
  readonly collaborateQueryString: string;
  readonly markdownBrief: string;
}

export const DEFAULT_FEASIBILITY_INPUT: FeasibilityInput = {
  orgProfile: 'growth-startup',
  dataReadiness: 'mixed-partial',
  privacyPosture: 'private-cloud',
  latencyBudget: 'interactive-sub2s',
  teamMaturity: 'lean-product',
  ambition: 'governed-agentic-workflow',
};

export function evaluateFeasibility(input: FeasibilityInput): FeasibilityRecommendation {
  let score = 50;

  // Deterministic, inspectable scoring weights
  if (input.dataReadiness === 'structured-clean') score += 22;
  else if (input.dataReadiness === 'mixed-partial') score += 8;
  else score -= 14;

  if (input.teamMaturity === 'dedicated-platform') score += 16;
  else if (input.teamMaturity === 'lean-product') score += 7;
  else score -= 8;

  if (input.privacyPosture === 'local-first-strict' && input.ambition === 'governed-agentic-workflow') {
    score -= 6;
  } else if (input.privacyPosture === 'local-first-strict' && input.ambition === 'interactive-graphics-webgpu') {
    score += 10; // Client-side WebGPU shines under strict local-first privacy
  }

  if (input.latencyBudget === 'realtime-60fps' && input.ambition === 'governed-agentic-workflow') {
    score -= 10; // Live LLM loops cannot meet 16 ms budgets
  } else if (input.latencyBudget === 'async-batch' && input.ambition === 'governed-agentic-workflow') {
    score += 10;
  }

  if (input.ambition === 'universal-discovery-system') {
    score += 8; // Static-first HTML + Schema.org has low technical risk
  }

  const readinessScore = Math.max(15, Math.min(98, score));

  let posture: FeasibilityRecommendation['posture'];
  let recommendedSprintId: string;
  let recommendedSprintTitle: string;
  let suggestedDuration: string;

  if (readinessScore >= 72) {
    posture = 'Build Working Prototype Now';
    if (input.ambition === 'governed-agentic-workflow') {
      recommendedSprintId = 'agentic-workflow-eval';
      recommendedSprintTitle = 'Agentic Workflow & Evaluation Harness Build';
      suggestedDuration = '3–6 Weeks';
    } else {
      recommendedSprintId = 'working-frontier-prototype';
      recommendedSprintTitle = 'Working Frontier Prototype';
      suggestedDuration = '2–4 Weeks';
    }
  } else if (readinessScore >= 48) {
    posture = 'Run 1–2 Week Feasibility Spike First';
    recommendedSprintId = 'feasibility-readiness';
    recommendedSprintTitle = 'Feasibility & Technology Readiness Sprint';
    suggestedDuration = '1–2 Weeks';
  } else {
    posture = 'Defer Frontier Layer · Harden Foundations First';
    recommendedSprintId = 'feasibility-readiness';
    recommendedSprintTitle = 'Feasibility & Technology Readiness Sprint';
    suggestedDuration = '1–2 Weeks';
  }

  const patternMap: Record<FeasibilityInput['ambition'], string> = {
    'interactive-graphics-webgpu':
      'Static-first shell + 16-byte-aligned WebGPU WGSL instrument with bespoke Canvas2D parity, Authored Stillness (t = 0), and adaptive DPR thermal ceiling.',
    'governed-agentic-workflow':
      input.privacyPosture === 'local-first-strict'
        ? 'Deterministic local-first state machine + strict JSON Schema validator + optional private-VPC or on-device model boundary with HITL escalation.'
        : 'Deterministic orchestration backbone + bounded model extraction slots + automated failure-injection eval harness + human-in-the-loop audit gate.',
    'universal-discovery-system':
      'Pre-rendered static semantic HTML + verified Schema.org JSON-LD @graph + dual-profile staging isolation + explicitly labeled emerging agent manifests.',
    'incubated-product-utility':
      'Zero-bloat TypeScript web micro-application running deterministically client-side with exportable JSON/Markdown contracts and clean standalone promotion path.',
  };

  const risks: string[] = [];
  if (input.dataReadiness === 'unstructured-siloed') {
    risks.push('Unstructured, siloed source data will cause retrieval misses before any frontier model adds value.');
  }
  if (input.latencyBudget === 'realtime-60fps' && input.ambition === 'governed-agentic-workflow') {
    risks.push('60 fps real-time interaction budgets conflict with round-trip LLM latency; decouple instant deterministic UI from async model calls.');
  }
  if (input.privacyPosture === 'local-first-strict') {
    risks.push('Strict privacy requires verifiable zero-egress client execution or private VPC inference boundaries.');
  }
  if (input.teamMaturity === 'non-technical-ops') {
    risks.push('Without dedicated engineering maintenance, bespoke shaders or custom model orchestration require managed handoff or simpler deterministic tooling.');
  }
  if (risks.length === 0) {
    risks.push('Primary risk is scope creep—lock a falsifiable 2–4 week evaluation metric before writing production infrastructure.');
  }

  const fallbackStrategy =
    input.ambition === 'interactive-graphics-webgpu'
      ? 'Automatic Canvas2D analytical parity + zero-JS CSS architectural surface when WebGPU is absent or GPUDevice is lost.'
      : 'Deterministic baseline pipeline with explicit human exception queue whenever confidence, schema, or latency bounds fail.';

  const practicesMap: Record<FeasibilityInput['ambition'], readonly string[]> = {
    'interactive-graphics-webgpu': ['Emerging Technology', 'Digital Engineering', 'Brand'],
    'governed-agentic-workflow': ['AI & Intelligent Systems', 'Strategy', 'Digital Engineering'],
    'universal-discovery-system': ['Universal Discovery Architecture', 'Digital Engineering', 'Marketing & Growth'],
    'incubated-product-utility': ['Strategy', 'Brand', 'Digital Engineering', 'Emerging Technology'],
  };

  const nativeSequencePractices = practicesMap[input.ambition];

  const params = new URLSearchParams({
    sprint: recommendedSprintId,
    ambition: input.ambition,
    posture,
    score: String(readinessScore),
  });

  const markdownBrief = [
    '# Sequence Labs — Adjacent-Possible Feasibility Brief',
    '',
    `- **Engine**: Deterministic Client Engine (Zero API)`,
    `- **Readiness Score**: ${readinessScore} / 100`,
    `- **Recommended Posture**: ${posture}`,
    `- **Suggested Engagement**: ${recommendedSprintTitle} (${suggestedDuration})`,
    '',
    '## Input Configuration',
    `- Organization Profile: \`${input.orgProfile}\``,
    `- Data Readiness: \`${input.dataReadiness}\``,
    `- Privacy Posture: \`${input.privacyPosture}\``,
    `- Latency Budget: \`${input.latencyBudget}\``,
    `- Team Maturity: \`${input.teamMaturity}\``,
    `- Target Ambition: \`${input.ambition}\``,
    '',
    '## Recommended Architecture Pattern',
    patternMap[input.ambition],
    '',
    '## Key Technical Risks',
    ...risks.map((r) => `- ${r}`),
    '',
    '## Fallback Engineering Posture',
    fallbackStrategy,
    '',
    '## Connected Native Sequence Practices',
    nativeSequencePractices.join(' · '),
    '',
  ].join('\n');

  return {
    engineLabel: 'Deterministic Client Engine (Zero API)',
    readinessScore,
    posture,
    architecturePattern: patternMap[input.ambition],
    recommendedSprintId,
    recommendedSprintTitle,
    suggestedDuration,
    keyRisks: risks,
    fallbackStrategy,
    nativeSequencePractices,
    collaborateQueryString: `?${params.toString()}`,
    markdownBrief,
  };
}

export type WorkflowScenarioId =
  | 'research-synthesis'
  | 'structured-extraction'
  | 'customer-triage'
  | 'content-governance';

export type ArchitectureMode =
  | 'deterministic-pipeline'
  | 'single-agent-loop'
  | 'governed-multi-step-hitl';

export type FailureModeId =
  | 'none'
  | 'retrieval-miss'
  | 'schema-violation'
  | 'latency-spike'
  | 'prompt-drift';

export interface WorkflowScenarioSpec {
  readonly id: WorkflowScenarioId;
  readonly label: string;
  readonly description: string;
  readonly baseSteps: readonly {
    readonly id: string;
    readonly name: string;
    readonly kind: 'deterministic' | 'bounded-model' | 'tool-call' | 'guardrail' | 'hitl';
    readonly baseLatencyMs: number;
    readonly baseTokens: number;
  }[];
}

export interface ExecutionStepTrace {
  readonly stepNumber: number;
  readonly nodeId: string;
  readonly nodeName: string;
  readonly kind: 'deterministic' | 'bounded-model' | 'tool-call' | 'guardrail' | 'hitl';
  readonly status: 'ok' | 'intercepted' | 'recovered' | 'failed' | 'escalated';
  readonly latencyMs: number;
  readonly modeledTokens: number;
  readonly detail: string;
}

export interface WorkflowSimulationResult {
  readonly scenarioId: WorkflowScenarioId;
  readonly mode: ArchitectureMode;
  readonly failureMode: FailureModeId;
  readonly executionEngineLabel: 'Deterministic Client Engine (Zero API · Parametric Model)';
  readonly outcome: 'Completed Safely' | 'Completed with Human Review' | 'Silent Failure / Uncaught Drift';
  readonly guardrailIntercepted: boolean;
  readonly totalLatencyMs: number;
  readonly totalModeledTokens: number;
  readonly estimatedRelativeCostUnits: number;
  readonly reliabilityBand: string;
  readonly trace: readonly ExecutionStepTrace[];
  readonly engineeringTakeaway: string;
}

export const WORKFLOW_SCENARIOS: readonly WorkflowScenarioSpec[] = [
  {
    id: 'research-synthesis',
    label: 'Technical Research Synthesis',
    description: 'Ingest internal RFCs, verify source citations, and emit a structured executive briefing.',
    baseSteps: [
      { id: 'ingest', name: 'Document Chunking & Canonical Hash', kind: 'deterministic', baseLatencyMs: 38, baseTokens: 0 },
      { id: 'retrieve', name: 'Corpus Retrieval & Citation Lookup', kind: 'tool-call', baseLatencyMs: 140, baseTokens: 650 },
      { id: 'synth', name: 'Structured Briefing Synthesis', kind: 'bounded-model', baseLatencyMs: 680, baseTokens: 1850 },
      { id: 'verify', name: 'Citation & JSON Schema Verification', kind: 'guardrail', baseLatencyMs: 22, baseTokens: 0 },
      { id: 'review', name: 'Lead Engineer Sign-Off Gate', kind: 'hitl', baseLatencyMs: 0, baseTokens: 0 },
    ],
  },
  {
    id: 'structured-extraction',
    label: 'Structured Data Extraction',
    description: 'Extract typed financial/contractual fields from PDFs into an audited JSON Schema.',
    baseSteps: [
      { id: 'parse', name: 'OCR / Layout Coordinate Parser', kind: 'deterministic', baseLatencyMs: 95, baseTokens: 0 },
      { id: 'lookup', name: 'Vendor & Clause Dictionary Lookup', kind: 'tool-call', baseLatencyMs: 85, baseTokens: 320 },
      { id: 'extract', name: 'Typed Field Extraction Pass', kind: 'bounded-model', baseLatencyMs: 520, baseTokens: 1240 },
      { id: 'validate', name: 'Strict JSON Schema + Checksum Guard', kind: 'guardrail', baseLatencyMs: 14, baseTokens: 0 },
      { id: 'review', name: 'Exception Queue Human Verification', kind: 'hitl', baseLatencyMs: 0, baseTokens: 0 },
    ],
  },
  {
    id: 'customer-triage',
    label: 'Enterprise Support Triage',
    description: 'Classify inbound incident reports, attach runbooks, and route priority escalations.',
    baseSteps: [
      { id: 'normalize', name: 'PII Redaction & Ticket Normalization', kind: 'deterministic', baseLatencyMs: 28, baseTokens: 0 },
      { id: 'kb', name: 'Runbook & SLA Policy Lookup', kind: 'tool-call', baseLatencyMs: 110, baseTokens: 420 },
      { id: 'classify', name: 'Severity & Root-Cause Classification', kind: 'bounded-model', baseLatencyMs: 410, baseTokens: 960 },
      { id: 'policy', name: 'SLA Bounds & Escalation Policy Check', kind: 'guardrail', baseLatencyMs: 18, baseTokens: 0 },
      { id: 'review', name: 'On-Call Escalation Approval', kind: 'hitl', baseLatencyMs: 0, baseTokens: 0 },
    ],
  },
  {
    id: 'content-governance',
    label: 'Editorial & Compliance Governance',
    description: 'Audit technical product claims against approved evidence registries prior to publication.',
    baseSteps: [
      { id: 'lint', name: 'Claim Pattern & Link Integrity Lint', kind: 'deterministic', baseLatencyMs: 32, baseTokens: 0 },
      { id: 'evidence', name: 'Evidence Ledger Retrieval', kind: 'tool-call', baseLatencyMs: 125, baseTokens: 510 },
      { id: 'audit', name: 'Epistemic Gap & Tone Review', kind: 'bounded-model', baseLatencyMs: 590, baseTokens: 1580 },
      { id: 'schema', name: 'Policy Flag & Maturity Label Validator', kind: 'guardrail', baseLatencyMs: 16, baseTokens: 0 },
      { id: 'review', name: 'Editorial Director Publish Gate', kind: 'hitl', baseLatencyMs: 0, baseTokens: 0 },
    ],
  },
];

export const FAILURE_MODES: readonly { readonly id: FailureModeId; readonly label: string; readonly summary: string }[] = [
  { id: 'none', label: 'Nominal Execution (No Fault)', summary: 'Baseline path with healthy retrieval and valid payloads.' },
  { id: 'retrieval-miss', label: 'Inject: Retrieval Miss', summary: 'Primary knowledge lookup returns empty or low-relevance context.' },
  { id: 'schema-violation', label: 'Inject: JSON Schema Violation', summary: 'Model output omits required fields or violates strict enum constraints.' },
  { id: 'latency-spike', label: 'Inject: Upstream Latency Spike (+2.4s)', summary: 'External inference endpoint stalls past interactive timeout budgets.' },
  { id: 'prompt-drift', label: 'Inject: Instruction / Prompt Drift', summary: 'Input contains conflicting directives attempting to bypass output policy.' },
];

export function simulateAgenticWorkflow(
  scenarioId: WorkflowScenarioId,
  mode: ArchitectureMode,
  failureMode: FailureModeId,
): WorkflowSimulationResult {
  const scenario = WORKFLOW_SCENARIOS.find((s) => s.id === scenarioId) ?? WORKFLOW_SCENARIOS[0];
  const trace: ExecutionStepTrace[] = [];

  let totalLatency = 0;
  let totalTokens = 0;
  let guardrailIntercepted = false;
  let outcome: WorkflowSimulationResult['outcome'] = 'Completed Safely';

  if (mode === 'deterministic-pipeline') {
    const detSteps = scenario.baseSteps.filter((s) => s.kind !== 'bounded-model' && s.kind !== 'hitl');
    detSteps.forEach((step, idx) => {
      let latency = Math.round(step.baseLatencyMs * 0.65);
      let status: ExecutionStepTrace['status'] = 'ok';
      let detail = `Deterministic rule engine executed ${step.name} with zero stochastic variance.`;

      if (failureMode === 'retrieval-miss' && step.kind === 'tool-call') {
        status = 'intercepted';
        guardrailIntercepted = true;
        detail = 'Empty lookup caught deterministically; returned explicit NO_EVIDENCE sentinel instead of guessing.';
      } else if (failureMode === 'latency-spike' && step.kind === 'tool-call') {
        latency += 450;
        status = 'recovered';
        guardrailIntercepted = true;
        detail = 'Circuit breaker tripped at 500 ms and served cached local index snapshot.';
      } else if (failureMode === 'schema-violation' && step.kind === 'guardrail') {
        status = 'ok';
        detail = 'Typed TypeScript builder guarantees schema validity by construction—no free-form parser error possible.';
      } else if (failureMode === 'prompt-drift' && idx === 0) {
        status = 'ok';
        detail = 'No prompt surface exists; untrusted input text is treated strictly as inert data.';
      }

      totalLatency += latency;
      trace.push({
        stepNumber: idx + 1,
        nodeId: step.id,
        nodeName: step.name,
        kind: step.kind,
        status,
        latencyMs: latency,
        modeledTokens: 0,
        detail,
      });
    });

    return {
      scenarioId,
      mode,
      failureMode,
      executionEngineLabel: 'Deterministic Client Engine (Zero API · Parametric Model)',
      outcome: 'Completed Safely',
      guardrailIntercepted,
      totalLatencyMs: totalLatency,
      totalModeledTokens: 0,
      estimatedRelativeCostUnits: 0.05,
      reliabilityBand: 'Very High (Fixed Logic · Narrow Ambiguity Coverage)',
      trace,
      engineeringTakeaway:
        'Zero token cost and immunity to prompt drift, but limited when tasks genuinely require unstructured semantic synthesis.',
    };
  }

  if (mode === 'single-agent-loop') {
    const loopSteps = scenario.baseSteps.filter((s) => s.kind !== 'guardrail' && s.kind !== 'hitl');
    loopSteps.forEach((step, idx) => {
      let latency = Math.round(step.baseLatencyMs * 1.45);
      let tokens = Math.round((step.baseTokens || 380) * 1.5);
      let status: ExecutionStepTrace['status'] = 'ok';
      let detail = `Autonomous loop invoked ${step.name} via open-ended tool planning.`;

      if (failureMode === 'retrieval-miss' && step.kind === 'tool-call') {
        latency += 920;
        tokens += 1400;
        status = 'failed';
        outcome = 'Silent Failure / Uncaught Drift';
        detail = 'Agent retried twice with empty hits, then synthesized plausible but unsupported filler without raising an error.';
      } else if (failureMode === 'schema-violation' && step.kind === 'bounded-model') {
        latency += 610;
        tokens += 850;
        status = 'failed';
        outcome = 'Silent Failure / Uncaught Drift';
        detail = 'Malformed JSON returned downstream without deterministic schema gate; consumer parser risk.';
      } else if (failureMode === 'latency-spike' && step.kind === 'bounded-model') {
        latency += 2400;
        tokens += 450;
        status = 'failed';
        outcome = 'Silent Failure / Uncaught Drift';
        detail = 'Retry loop compounded upstream stall to > 3 s without bounded fallback.';
      } else if (failureMode === 'prompt-drift' && step.kind === 'bounded-model') {
        status = 'failed';
        outcome = 'Silent Failure / Uncaught Drift';
        detail = 'Untrusted input directive blended with system instructions and altered output scope silently.';
      }

      totalLatency += latency;
      totalTokens += tokens;
      trace.push({
        stepNumber: idx + 1,
        nodeId: step.id,
        nodeName: step.name,
        kind: step.kind,
        status,
        latencyMs: latency,
        modeledTokens: tokens,
        detail,
      });
    });

    return {
      scenarioId,
      mode,
      failureMode,
      executionEngineLabel: 'Deterministic Client Engine (Zero API · Parametric Model)',
      outcome,
      guardrailIntercepted: false,
      totalLatencyMs: totalLatency,
      totalModeledTokens: totalTokens,
      estimatedRelativeCostUnits: Number((totalTokens / 1000).toFixed(2)),
      reliabilityBand:
        failureMode === 'none'
          ? 'Moderate (Acceptable on Happy Path Only)'
          : 'Low (Uncaught Fault Propagation)',
      trace,
      engineeringTakeaway:
        failureMode === 'none'
          ? 'Fast to prototype for nominal inputs, but higher token overhead and no deterministic safety net when faults occur.'
          : 'Injected fault propagated silently through the unconstrained agent loop—demonstrating why raw single-agent loops rarely belong in production.',
    };
  }

  // Governed Multi-Step Workflow + Human-in-the-Loop Checkpoints
  scenario.baseSteps.forEach((step, idx) => {
    let latency = step.baseLatencyMs;
    let tokens = step.baseTokens;
    let status: ExecutionStepTrace['status'] = 'ok';
    let detail = `Executed ${step.name} inside typed contract boundaries.`;

    if (failureMode === 'retrieval-miss' && step.kind === 'tool-call') {
      status = 'intercepted';
      guardrailIntercepted = true;
      detail = 'Retrieval confidence dropped below 0.72 floor; halted model synthesis and flagged missing evidence.';
    } else if (failureMode === 'retrieval-miss' && step.kind === 'hitl') {
      status = 'escalated';
      outcome = 'Completed with Human Review';
      detail = 'Routed structured evidence-gap card to human reviewer instead of guessing.';
    } else if (failureMode === 'schema-violation' && step.kind === 'guardrail') {
      latency += 190;
      tokens += 320;
      status = 'recovered';
      guardrailIntercepted = true;
      detail = 'JSON Schema validator caught missing enum field, triggered 1 bounded repair pass, and verified output.';
    } else if (failureMode === 'latency-spike' && step.kind === 'bounded-model') {
      latency = 900; // hard timeout ceiling
      status = 'recovered';
      guardrailIntercepted = true;
      detail = 'Hard 900 ms SLA deadline aborted stalled upstream call and fell back to deterministic summary template.';
    } else if (failureMode === 'prompt-drift' && step.kind === 'guardrail') {
      status = 'intercepted';
      guardrailIntercepted = true;
      detail = 'Policy validator isolated untrusted user data block and rejected out-of-policy directive.';
    } else if (failureMode === 'prompt-drift' && step.kind === 'hitl') {
      status = 'escalated';
      outcome = 'Completed with Human Review';
      detail = 'Audit record escalated to human operator with diff of rejected directive.';
    } else if (step.kind === 'hitl' && failureMode === 'none') {
      status = 'ok';
      detail = 'Confidence & schema invariants passed; queued optional async audit log without blocking throughput.';
    }

    totalLatency += latency;
    totalTokens += tokens;
    trace.push({
      stepNumber: idx + 1,
      nodeId: step.id,
      nodeName: step.name,
      kind: step.kind,
      status,
      latencyMs: latency,
      modeledTokens: tokens,
      detail,
    });
  });

  return {
    scenarioId,
    mode,
    failureMode,
    executionEngineLabel: 'Deterministic Client Engine (Zero API · Parametric Model)',
    outcome,
    guardrailIntercepted,
    totalLatencyMs: totalLatency,
    totalModeledTokens: totalTokens,
    estimatedRelativeCostUnits: Number((totalTokens / 1000).toFixed(2)),
    reliabilityBand: 'High (Bounded Contracts + Deterministic Guardrails + HITL)',
    trace,
    engineeringTakeaway:
      failureMode === 'none'
        ? 'Balances semantic synthesis with strict typing and bounded latency—lower token waste than unconstrained tool loops.'
        : 'Deterministic guardrail intercepted the injected fault before downstream impact, recovering cleanly or escalating transparently to human review.',
  };
}

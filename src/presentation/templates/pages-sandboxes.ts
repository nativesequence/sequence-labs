import { SANDBOXES } from '../../content/sandboxes.js';
import type { PageMeta, SandboxSpec } from '../../content/types.js';
import {
  FAILURE_MODES,
  WORKFLOW_SCENARIOS,
  simulateAgenticWorkflow,
} from '../../sandboxes/agentic-orchestrator.js';
import {
  DEFAULT_FEASIBILITY_INPUT,
  evaluateFeasibility,
} from '../../sandboxes/feasibility-matrix.js';
import { escapeHtml, renderBreadcrumbs, renderMaturityBadge } from './layout.js';

export function renderSandboxesIndexPage(meta: PageMeta): string {
  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow"><span>Pillar 02</span><span>·</span><span>Deterministic Client Engine (Zero API)</span></div>
      <h1>AI, Agentic Workflows &amp; Diagnostic Sandboxes</h1>
      <p class="sl-lead">
        Three interactive engineering tools that execute deterministically inside your browser—zero API keys, zero disguised canned "AI chat" demos, and explicit documentation of optional server/BYOK extension boundaries.
      </p>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <div class="sl-grid-3">
        ${SANDBOXES.map(
          (sbx) => `
          <article class="sl-card">
            <div class="sl-card-head">
              <span class="sl-card-code">${escapeHtml(sbx.code)}</span>
              ${renderMaturityBadge(sbx.maturity)}
            </div>
            <h2 style="font-size:var(--sl-text-xl);"><a href="/sandboxes/${sbx.slug}/" style="color:inherit;text-decoration:none;">${escapeHtml(sbx.title)}</a></h2>
            <p style="font-size:var(--sl-text-sm);color:var(--sl-ink-muted);">${escapeHtml(sbx.summary)}</p>
            <div class="sl-callout" style="margin-block:0.25rem;">
              <div class="sl-callout-label">${escapeHtml(sbx.executionLabel)}</div>
              <p style="font-size:0.82rem;margin:0;">${escapeHtml(sbx.epistemicBoundary)}</p>
            </div>
            <div class="sl-card-footer">
              <a class="sl-btn sl-btn-sm" href="/sandboxes/${sbx.slug}/">Launch Sandbox →</a>
            </div>
          </article>`,
        ).join('')}
      </div>
    </div>
  </section>`;
}

export function renderSandboxDetailPage(meta: PageMeta, sbx: SandboxSpec): string {
  let bodyWorkbench = '';
  if (sbx.slug === 'agentic-orchestrator') {
    bodyWorkbench = renderAgenticOrchestratorWorkbench();
  } else if (sbx.slug === 'feasibility-matrix') {
    bodyWorkbench = renderFeasibilityMatrixWorkbench();
  } else {
    bodyWorkbench = renderDiscoveryInspectorWorkbench();
  }

  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow">
        <span>${escapeHtml(sbx.code)}</span>
        <span>·</span>
        <span>${escapeHtml(sbx.executionLabel)}</span>
        ${renderMaturityBadge(sbx.maturity)}
      </div>
      <h1>${escapeHtml(sbx.title)}</h1>
      <p class="sl-lead">${escapeHtml(sbx.subtitle)}</p>
      <div class="sl-callout" style="max-width:74ch;margin-top:1.25rem;">
        <div class="sl-callout-label">Epistemic &amp; Runtime Boundary</div>
        <p style="margin-bottom:0.45rem;font-size:var(--sl-text-sm);">${escapeHtml(sbx.epistemicBoundary)}</p>
        <p style="margin:0;font-size:0.84rem;color:var(--sl-bone-muted);"><strong>Optional Live Model Extension:</strong> ${escapeHtml(sbx.optionalExtensionBoundary)}</p>
      </div>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      ${bodyWorkbench}
    </div>
  </section>`;
}

function renderAgenticOrchestratorWorkbench(): string {
  const initial = simulateAgenticWorkflow('research-synthesis', 'governed-multi-step-hitl', 'schema-violation');
  return `
  <div id="agentic-sandbox-root" data-sandbox="agentic-orchestrator">
    <div class="sl-card" style="margin-bottom:1.5rem;">
      <div class="sl-card-head">
        <span class="sl-card-code">WORKFLOW CONFIGURATION · DETERMINISTIC PARAMETRIC SIMULATOR</span>
        <span class="sl-badge sl-badge-working">Zero API · Reproducible</span>
      </div>
      <div class="sl-form-grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));">
        <div class="sl-field">
          <label for="sim-scenario">Enterprise Workflow Scenario</label>
          <select id="sim-scenario" class="sl-select">
            ${WORKFLOW_SCENARIOS.map(
              (sc) => `<option value="${sc.id}"${sc.id === 'research-synthesis' ? ' selected' : ''}>${escapeHtml(sc.label)}</option>`,
            ).join('')}
          </select>
        </div>
        <div class="sl-field">
          <label for="sim-mode">Orchestration Architecture</label>
          <select id="sim-mode" class="sl-select">
            <option value="deterministic-pipeline">Deterministic Pipeline (Zero LLM)</option>
            <option value="single-agent-loop">Single-Agent Tool Loop (Unconstrained)</option>
            <option value="governed-multi-step-hitl" selected>Governed Multi-Step + HITL Checkpoints</option>
          </select>
        </div>
        <div class="sl-field">
          <label for="sim-failure">Injected Failure Mode</label>
          <select id="sim-failure" class="sl-select">
            ${FAILURE_MODES.map(
              (fm) => `<option value="${fm.id}"${fm.id === 'schema-violation' ? ' selected' : ''}>${escapeHtml(fm.label)}</option>`,
            ).join('')}
          </select>
        </div>
      </div>
      <div class="sl-actions-row">
        <button type="button" id="sim-run-btn" class="sl-btn">Run Deterministic Trace</button>
        <button type="button" id="sim-compare-btn" class="sl-btn sl-btn-secondary">Compare All 3 Architectures</button>
      </div>
    </div>

    <div id="sim-output">
      <div class="sl-metric-strip" style="margin-bottom:1.25rem;">
        <div class="sl-metric-box">
          <span class="k">Outcome</span>
          <span class="v" data-sim-outcome>${escapeHtml(initial.outcome)}</span>
        </div>
        <div class="sl-metric-box">
          <span class="k">Modeled Latency (Parametric)</span>
          <span class="v" data-sim-latency>${initial.totalLatencyMs} ms</span>
        </div>
        <div class="sl-metric-box">
          <span class="k">Modeled Tokens</span>
          <span class="v" data-sim-tokens>${initial.totalModeledTokens}</span>
        </div>
        <div class="sl-metric-box">
          <span class="k">Guardrail Interception</span>
          <span class="v" data-sim-guardrail>${initial.guardrailIntercepted ? 'Intercepted' : 'None'}</span>
        </div>
      </div>

      <div class="sl-callout">
        <div class="sl-callout-label">Engineering Takeaway (${escapeHtml(initial.reliabilityBand)})</div>
        <p style="margin:0;" data-sim-takeaway>${escapeHtml(initial.engineeringTakeaway)}</p>
      </div>

      <h2 style="font-size:var(--sl-text-xl);margin-top:1.5rem;">Step-by-Step Execution Graph Trace</h2>
      <div class="sl-trace-list" id="sim-trace-list">
        ${initial.trace
          .map(
            (step) => `
            <div class="sl-trace-step" data-status="${step.status}">
              <div class="sl-trace-head">
                <strong>Step 0${step.stepNumber} · ${escapeHtml(step.nodeName)} [${escapeHtml(step.kind)}]</strong>
                <span>STATUS: ${escapeHtml(step.status.toUpperCase())} · ${step.latencyMs} ms · ${step.modeledTokens} tok</span>
              </div>
              <p style="margin:0;font-size:var(--sl-text-sm);color:var(--sl-ink-muted);">${escapeHtml(step.detail)}</p>
            </div>`,
          )
          .join('')}
      </div>
    </div>

    <div id="sim-compare-wrap" style="margin-top:1.75rem;"></div>
  </div>`;
}

function renderFeasibilityMatrixWorkbench(): string {
  const initial = evaluateFeasibility(DEFAULT_FEASIBILITY_INPUT);
  return `
  <div id="feasibility-sandbox-root" data-sandbox="feasibility-matrix">
    <div class="sl-split-workbench">
      <div class="sl-card">
        <span class="sl-card-code">ORGANIZATION &amp; CONSTRAINT PARAMETERS</span>
        <div class="sl-form-grid">
          <div class="sl-field">
            <label for="fm-org">Organization Profile</label>
            <select id="fm-org" class="sl-select">
              <option value="enterprise">Enterprise / Regulated Org</option>
              <option value="growth-startup" selected>Growth-Stage Product Startup</option>
              <option value="institution">Cultural / Research Institution</option>
              <option value="studio-product">Internal Venture / Product Studio</option>
            </select>
          </div>
          <div class="sl-field">
            <label for="fm-data">Data &amp; Evaluation Readiness</label>
            <select id="fm-data" class="sl-select">
              <option value="structured-clean">Structured &amp; Verifiable</option>
              <option value="mixed-partial" selected>Mixed / Partial Documentation</option>
              <option value="unstructured-siloed">Unstructured &amp; Siloed</option>
            </select>
          </div>
          <div class="sl-field">
            <label for="fm-privacy">Privacy / Local-First Posture</label>
            <select id="fm-privacy" class="sl-select">
              <option value="local-first-strict">Strict Local-First / Zero Egress</option>
              <option value="private-cloud" selected>Private Cloud / Controlled API</option>
              <option value="standard-saas">Standard Commercial SaaS</option>
            </select>
          </div>
          <div class="sl-field">
            <label for="fm-latency">Latency Budget</label>
            <select id="fm-latency" class="sl-select">
              <option value="realtime-60fps">Real-Time Interactive (16–33 ms)</option>
              <option value="interactive-sub2s" selected>Interactive Utility (&lt; 2 s)</option>
              <option value="async-batch">Asynchronous / Background Pipeline</option>
            </select>
          </div>
          <div class="sl-field">
            <label for="fm-team">Internal Engineering Maturity</label>
            <select id="fm-team" class="sl-select">
              <option value="dedicated-platform">Dedicated Platform / ML Team</option>
              <option value="lean-product" selected>Lean Full-Stack Product Team</option>
              <option value="non-technical-ops">Operations / Non-Technical Team</option>
            </select>
          </div>
          <div class="sl-field">
            <label for="fm-ambition">Target Frontier Ambition</label>
            <select id="fm-ambition" class="sl-select">
              <option value="interactive-graphics-webgpu">WebGPU / Spatial Interactive Experience</option>
              <option value="governed-agentic-workflow" selected>Governed AI / Agentic Workflow</option>
              <option value="universal-discovery-system">Universal Discovery &amp; Static Architecture</option>
              <option value="incubated-product-utility">Incubated Software Utility / Tool</option>
            </select>
          </div>
        </div>
        <div class="sl-actions-row">
          <button type="button" id="fm-compute-btn" class="sl-btn">Compute Feasibility Verdict</button>
          <button type="button" id="fm-copy-md-btn" class="sl-btn sl-btn-secondary">Copy Markdown Brief</button>
          <button type="button" id="fm-download-json-btn" class="sl-btn sl-btn-secondary">Download JSON</button>
        </div>
        <p id="fm-action-status" class="mono" style="font-size:0.75rem;color:var(--sl-verdigris-light);margin:0;min-height:1.1em;"></p>
      </div>

      <div class="sl-card" id="fm-result-panel">
        <div class="sl-card-head">
          <span class="sl-card-code">DETERMINISTIC VERDICT</span>
          <span class="sl-badge sl-badge-working" id="fm-score-badge">Readiness ${initial.readinessScore}/100</span>
        </div>
        <h2 id="fm-posture-heading" style="font-size:var(--sl-text-xl);margin-bottom:0.35rem;">${escapeHtml(initial.posture)}</h2>
        <p class="mono" style="font-size:0.78rem;color:var(--sl-ochre-light);margin-bottom:0.75rem;" id="fm-sprint-label">
          Suggested Sprint: ${escapeHtml(initial.recommendedSprintTitle)} (${escapeHtml(initial.suggestedDuration)})
        </p>
        <p style="font-size:var(--sl-text-sm);"><strong>Recommended Architecture:</strong> <span id="fm-arch-pattern">${escapeHtml(initial.architecturePattern)}</span></p>
        <p style="font-size:var(--sl-text-sm);"><strong>Fallback Posture:</strong> <span id="fm-fallback">${escapeHtml(initial.fallbackStrategy)}</span></p>
        <div>
          <strong style="font-size:var(--sl-text-sm);">Key Technical Risks:</strong>
          <ul class="sl-list" id="fm-risks-list" style="font-size:var(--sl-text-sm);">
            ${initial.keyRisks.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}
          </ul>
        </div>
        <p style="font-size:var(--sl-text-sm);"><strong>Native Sequence Practice Bridge:</strong> <span id="fm-practices">${escapeHtml(initial.nativeSequencePractices.join(' · '))}</span></p>
        <div class="sl-card-footer">
          <a id="fm-collaborate-link" class="sl-btn sl-btn-sm" href="/collaborate/${escapeHtml(initial.collaborateQueryString)}">Carry Brief into /collaborate/ →</a>
        </div>
      </div>
    </div>

    <div style="margin-top:1.5rem;">
      <span class="sl-card-code">EXPORTABLE MARKDOWN BRIEF PREVIEW</span>
      <pre id="fm-markdown-preview">${escapeHtml(initial.markdownBrief)}</pre>
    </div>
  </div>`;
}

function renderDiscoveryInspectorWorkbench(): string {
  return `
  <div id="discovery-sandbox-root" data-sandbox="discovery-inspector">
    <div class="sl-card" style="margin-bottom:1.5rem;">
      <div class="sl-card-head">
        <span class="sl-card-code">LIVE DOM &amp; SNIPPET INSPECTOR</span>
        <span class="sl-badge sl-badge-working">Standards vs Emerging Conventions</span>
      </div>
      <div class="sl-actions-row">
        <button type="button" id="di-inspect-live-btn" class="sl-btn">Inspect Current Live Document</button>
        <button type="button" id="di-inspect-snippet-btn" class="sl-btn sl-btn-secondary">Inspect Pasted HTML / JSON-LD</button>
        <button type="button" id="di-probe-manifests-btn" class="sl-btn sl-btn-secondary">Fetch /llms.txt &amp; /lab-manifest.json</button>
      </div>
      <div class="sl-field">
        <label for="di-snippet-input">Optional Custom HTML or JSON-LD Snippet</label>
        <textarea id="di-snippet-input" class="sl-textarea" placeholder="Paste raw HTML or a Schema.org JSON-LD object here to validate headings, landmarks, robots meta, and @graph types..."></textarea>
      </div>
    </div>

    <div id="di-report-output" class="sl-card">
      <p style="margin:0;color:var(--sl-ink-muted);">Click <strong>Inspect Current Live Document</strong> above (or wait for automatic initialization) to inspect this page’s actual rendered DOM, Schema.org JSON-LD graph, and robots posture.</p>
    </div>

    <div id="di-manifest-output" style="margin-top:1.25rem;"></div>
  </div>`;
}

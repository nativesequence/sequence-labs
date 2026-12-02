import '../presentation/styles/tokens.css';
import '../presentation/styles/base.css';
import '../presentation/styles/layout.css';
import '../presentation/styles/components.css';
import '../presentation/styles/directions.css';

import { announcePolite, initMobileNavigation, initMotionControls } from '../accessibility/controls.js';
import { runClientBenchmarkSuite, type BenchmarkReport } from '../benchmarks/runner.js';
import { EXPERIMENTS, HERO_INSTRUMENT_SPEC } from '../content/experiments.js';
import type { InstrumentId, ParameterSpec } from '../content/types.js';
import { InstrumentEngine } from '../rendering/engine.js';
import {
  simulateAgenticWorkflow,
  type ArchitectureMode,
  type FailureModeId,
  type WorkflowScenarioId,
} from '../sandboxes/agentic-orchestrator.js';
import { analyzeHtmlSnippet, inspectLiveDocument, type DiscoveryAuditReport } from '../sandboxes/discovery-inspector.js';
import { evaluateFeasibility, type FeasibilityInput } from '../sandboxes/feasibility-matrix.js';
import {
  calibrateOpticalTokens,
  compileEpistemicBrief,
  composeEntityGraphJsonLd,
} from '../sandboxes/product-utilities.js';
import { decodeInstrumentState, encodeInstrumentState } from '../simulation/params.js';
import { createGlobalLabStore, type GlobalLabState, type ReactiveStore } from '../state/store.js';

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hydrateInstruments(store: ReactiveStore<GlobalLabState>): void {
  const canvases = Array.from(document.querySelectorAll<HTMLCanvasElement>('canvas[data-instrument]'));
  for (const canvas of canvases) {
    const instrumentId = canvas.dataset.instrument as InstrumentId;
    const defaultSeed = Number.parseInt(canvas.dataset.seed || '4072', 10) || 4072;
    const container = canvas.closest<HTMLElement>('[data-instrument-controller]') ?? canvas.closest<HTMLElement>('[data-instrument-container]');

    const exp = EXPERIMENTS.find((e) => e.instrumentId === instrumentId);
    const paramSpecs: readonly ParameterSpec[] = exp
      ? exp.parameters
      : instrumentId === 'hero-observatory'
        ? HERO_INSTRUMENT_SPEC.parameters
        : [];

    const initialState =
      exp && window.location.hash
        ? decodeInstrumentState(window.location.hash, paramSpecs, defaultSeed)
        : decodeInstrumentState('', paramSpecs, defaultSeed);

    let currentSeed = initialState.seed;
    const currentValues: Record<string, number> = { ...initialState.values };

    const telRoot = document.querySelector<HTMLElement>(`[data-telemetry="${instrumentId}"]`);
    const engine = new InstrumentEngine({
      canvas,
      instrumentId,
      store,
      initialValues: currentValues,
      initialSeed: currentSeed,
      onTelemetry(snap) {
        if (!telRoot) return;
        const set = (sel: string, text: string) => {
          const el = telRoot.querySelector(sel);
          if (el) el.textContent = text;
        };
        set('[data-tel-backend]', snap.backend);
        set('[data-tel-backend-detail]', snap.backend);
        set('[data-tel-fps]', snap.paused ? '0 (Still)' : `${snap.fps} fps`);
        set('[data-tel-frame]', `${snap.frameTimeMs.toFixed(1)} ms`);
        set('[data-tel-dpr]', `${snap.dpr}×`);
        set('[data-tel-pointer]', `${snap.pointerX.toFixed(2)}, ${snap.pointerY.toFixed(2)}`);
        set('[data-tel-reason]', snap.pauseReason);
        set('[data-tel-state]', snap.paused ? snap.pauseReason : `${snap.fps} fps`);
      },
    });

    void engine.start();

    if (!container) continue;

    const syncControlsFromState = () => {
      for (const spec of paramSpecs) {
        const val = currentValues[spec.key] ?? spec.defaultValue;
        const input = container.querySelector<HTMLInputElement>(`[data-param-input="${spec.key}"]`);
        const readout = container.querySelector<HTMLElement>(`[data-param-readout="${spec.key}"]`);
        if (input) input.value = String(val);
        if (readout) readout.textContent = String(val);
      }
      const seedDisp = container.querySelector<HTMLElement>('[data-seed-display]');
      if (seedDisp) seedDisp.textContent = String(currentSeed);
    };

    const pushUrlHashIfExperiment = () => {
      if (!exp) return;
      const hash = encodeInstrumentState({ seed: currentSeed, values: currentValues });
      try {
        window.history.replaceState(null, '', hash);
      } catch {
        // Ignore history restrictions
      }
    };

    syncControlsFromState();

    for (const spec of paramSpecs) {
      const input = container.querySelector<HTMLInputElement>(`[data-param-input="${spec.key}"]`);
      if (!input) continue;
      input.addEventListener('input', () => {
        const parsed = Number.parseFloat(input.value);
        if (!Number.isFinite(parsed)) return;
        currentValues[spec.key] = parsed;
        const readout = container.querySelector<HTMLElement>(`[data-param-readout="${spec.key}"]`);
        if (readout) readout.textContent = String(parsed);
        engine.updateParameters(currentValues, currentSeed);
        pushUrlHashIfExperiment();
      });
    }

    if (exp) {
      for (const preset of exp.presets) {
        const btn = container.querySelector<HTMLButtonElement>(`[data-preset-id="${preset.id}"]`);
        if (!btn) continue;
        btn.addEventListener('click', () => {
          Object.assign(currentValues, preset.values);
          syncControlsFromState();
          engine.updateParameters(currentValues, currentSeed);
          pushUrlHashIfExperiment();
          announcePolite(`Applied preset ${preset.label}.`);
        });
      }
    }

    const resetBtn = container.querySelector<HTMLButtonElement>('[data-param-reset]');
    resetBtn?.addEventListener('click', () => {
      currentSeed = defaultSeed;
      for (const spec of paramSpecs) {
        currentValues[spec.key] = spec.defaultValue;
      }
      syncControlsFromState();
      engine.updateParameters(currentValues, currentSeed);
      pushUrlHashIfExperiment();
      announcePolite('Parameters reset to calibrated defaults.');
    });

    const seedBtn = container.querySelector<HTMLButtonElement>('[data-randomize-seed]');
    seedBtn?.addEventListener('click', () => {
      currentSeed = ((currentSeed * 1664525 + 1013904223) >>> 0) % 90000 + 1000;
      syncControlsFromState();
      engine.updateParameters(currentValues, currentSeed);
      pushUrlHashIfExperiment();
    });

    const copyBtn = container.querySelector<HTMLButtonElement>('[data-copy-seed-link]');
    copyBtn?.addEventListener('click', async () => {
      pushUrlHashIfExperiment();
      const url = `${window.location.origin}${window.location.pathname}${encodeInstrumentState({
        seed: currentSeed,
        values: currentValues,
      })}`;
      const statusEl = container.querySelector<HTMLElement>('[data-seed-status]');
      try {
        await navigator.clipboard?.writeText(url);
        if (statusEl) statusEl.textContent = `Copied shareable state link (Seed #${currentSeed}).`;
      } catch {
        if (statusEl) statusEl.textContent = `State encoded in URL hash: Seed #${currentSeed}`;
      }
    });
  }
}

function hydrateAgenticSandbox(): void {
  const root = document.getElementById('agentic-sandbox-root');
  if (!root) return;

  const scenarioEl = document.getElementById('sim-scenario') as HTMLSelectElement | null;
  const modeEl = document.getElementById('sim-mode') as HTMLSelectElement | null;
  const failureEl = document.getElementById('sim-failure') as HTMLSelectElement | null;
  const runBtn = document.getElementById('sim-run-btn');
  const compareBtn = document.getElementById('sim-compare-btn');
  const outputEl = document.getElementById('sim-output');
  const compareWrap = document.getElementById('sim-compare-wrap');

  const renderSingle = () => {
    if (!scenarioEl || !modeEl || !failureEl || !outputEl) return;
    const res = simulateAgenticWorkflow(
      scenarioEl.value as WorkflowScenarioId,
      modeEl.value as ArchitectureMode,
      failureEl.value as FailureModeId,
    );

    outputEl.innerHTML = `
      <div class="sl-metric-strip" style="margin-bottom:1.25rem;">
        <div class="sl-metric-box">
          <span class="k">Outcome</span>
          <span class="v" data-sim-outcome>${esc(res.outcome)}</span>
        </div>
        <div class="sl-metric-box">
          <span class="k">Modeled Latency (Parametric)</span>
          <span class="v" data-sim-latency>${res.totalLatencyMs} ms</span>
        </div>
        <div class="sl-metric-box">
          <span class="k">Modeled Tokens</span>
          <span class="v" data-sim-tokens>${res.totalModeledTokens}</span>
        </div>
        <div class="sl-metric-box">
          <span class="k">Guardrail Interception</span>
          <span class="v" data-sim-guardrail>${res.guardrailIntercepted ? 'Intercepted' : 'None'}</span>
        </div>
      </div>
      <div class="sl-callout">
        <div class="sl-callout-label">Engineering Takeaway (${esc(res.reliabilityBand)})</div>
        <p style="margin:0;" data-sim-takeaway>${esc(res.engineeringTakeaway)}</p>
      </div>
      <h2 style="font-size:var(--sl-text-xl);margin-top:1.5rem;">Step-by-Step Execution Graph Trace</h2>
      <div class="sl-trace-list" id="sim-trace-list">
        ${res.trace
          .map(
            (step) => `
          <div class="sl-trace-step" data-status="${step.status}">
            <div class="sl-trace-head">
              <strong>Step 0${step.stepNumber} · ${esc(step.nodeName)} [${esc(step.kind)}]</strong>
              <span>STATUS: ${esc(step.status.toUpperCase())} · ${step.latencyMs} ms · ${step.modeledTokens} tok</span>
            </div>
            <p style="margin:0;font-size:var(--sl-text-sm);color:var(--sl-ink-muted);">${esc(step.detail)}</p>
          </div>`,
          )
          .join('')}
      </div>
    `;
  };

  const renderComparison = () => {
    if (!scenarioEl || !failureEl || !compareWrap) return;
    const scenario = scenarioEl.value as WorkflowScenarioId;
    const failure = failureEl.value as FailureModeId;
    const modes: { id: ArchitectureMode; label: string }[] = [
      { id: 'deterministic-pipeline', label: 'Deterministic Pipeline' },
      { id: 'single-agent-loop', label: 'Single-Agent Tool Loop' },
      { id: 'governed-multi-step-hitl', label: 'Governed Multi-Step + HITL' },
    ];
    const rows = modes.map((m) => ({
      label: m.label,
      res: simulateAgenticWorkflow(scenario, m.id, failure),
    }));

    compareWrap.innerHTML = `
      <h2 style="font-size:var(--sl-text-xl);">3-Architecture Parametric Comparison (${esc(failure)})</h2>
      <div class="sl-table-wrap">
        <table class="sl-table">
          <thead>
            <tr>
              <th>Architecture</th>
              <th>Outcome</th>
              <th>Guardrail</th>
              <th>Modeled Latency</th>
              <th>Modeled Tokens</th>
              <th>Relative Cost Units</th>
            </tr>
          </thead>
          <tbody>
            ${rows
              .map(
                ({ label, res }) => `
              <tr>
                <td><strong>${esc(label)}</strong></td>
                <td>${esc(res.outcome)}</td>
                <td class="mono">${res.guardrailIntercepted ? 'INTERCEPTED' : 'NONE'}</td>
                <td class="mono">${res.totalLatencyMs} ms</td>
                <td class="mono">${res.totalModeledTokens}</td>
                <td class="mono">${res.estimatedRelativeCostUnits}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
    `;
  };

  runBtn?.addEventListener('click', renderSingle);
  compareBtn?.addEventListener('click', () => {
    renderSingle();
    renderComparison();
  });
  scenarioEl?.addEventListener('change', renderSingle);
  modeEl?.addEventListener('change', renderSingle);
  failureEl?.addEventListener('change', renderSingle);
}

function hydrateFeasibilitySandbox(): void {
  const root = document.getElementById('feasibility-sandbox-root');
  if (!root) return;

  const getInput = (): FeasibilityInput => ({
    orgProfile: (document.getElementById('fm-org') as HTMLSelectElement).value as FeasibilityInput['orgProfile'],
    dataReadiness: (document.getElementById('fm-data') as HTMLSelectElement).value as FeasibilityInput['dataReadiness'],
    privacyPosture: (document.getElementById('fm-privacy') as HTMLSelectElement).value as FeasibilityInput['privacyPosture'],
    latencyBudget: (document.getElementById('fm-latency') as HTMLSelectElement).value as FeasibilityInput['latencyBudget'],
    teamMaturity: (document.getElementById('fm-team') as HTMLSelectElement).value as FeasibilityInput['teamMaturity'],
    ambition: (document.getElementById('fm-ambition') as HTMLSelectElement).value as FeasibilityInput['ambition'],
  });

  let latest = evaluateFeasibility(getInput());

  const computeAndRender = () => {
    latest = evaluateFeasibility(getInput());
    const set = (id: string, txt: string) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    set('fm-score-badge', `Readiness ${latest.readinessScore}/100`);
    set('fm-posture-heading', latest.posture);
    set('fm-sprint-label', `Suggested Sprint: ${latest.recommendedSprintTitle} (${latest.suggestedDuration})`);
    set('fm-arch-pattern', latest.architecturePattern);
    set('fm-fallback', latest.fallbackStrategy);
    set('fm-practices', latest.nativeSequencePractices.join(' · '));
    set('fm-markdown-preview', latest.markdownBrief);

    const risksUl = document.getElementById('fm-risks-list');
    if (risksUl) {
      risksUl.innerHTML = latest.keyRisks.map((r) => `<li>${esc(r)}</li>`).join('');
    }
    const collabLink = document.getElementById('fm-collaborate-link') as HTMLAnchorElement | null;
    if (collabLink) {
      const basePath = document.documentElement.dataset.basePath || '';
      collabLink.href = `${basePath}/collaborate/${latest.collaborateQueryString}`;
    }
  };

  document.getElementById('fm-compute-btn')?.addEventListener('click', computeAndRender);
  for (const id of ['fm-org', 'fm-data', 'fm-privacy', 'fm-latency', 'fm-team', 'fm-ambition']) {
    document.getElementById(id)?.addEventListener('change', computeAndRender);
  }

  document.getElementById('fm-copy-md-btn')?.addEventListener('click', async () => {
    const status = document.getElementById('fm-action-status');
    try {
      await navigator.clipboard?.writeText(latest.markdownBrief);
      if (status) status.textContent = 'Copied Markdown feasibility brief to clipboard.';
    } catch {
      if (status) status.textContent = 'Markdown brief ready in preview block below.';
    }
  });

  document.getElementById('fm-download-json-btn')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ input: getInput(), recommendation: latest }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sequence-labs-feasibility-brief.json';
    a.click();
    URL.revokeObjectURL(url);
  });
}

function hydrateDiscoverySandbox(): void {
  const root = document.getElementById('discovery-sandbox-root');
  if (!root) return;

  const output = document.getElementById('di-report-output');
  const manifestOut = document.getElementById('di-manifest-output');
  const snippetInput = document.getElementById('di-snippet-input') as HTMLTextAreaElement | null;

  const renderReport = (rep: DiscoveryAuditReport) => {
    if (!output) return;
    output.innerHTML = `
      <div class="sl-card-head">
        <span class="sl-card-code">AUDIT SOURCE · ${esc(rep.sourceLabel)}</span>
        <span class="sl-badge sl-badge-working">${rep.jsonLdTypes.length} Schema.org Types</span>
      </div>
      <div class="sl-metric-strip">
        <div class="sl-metric-box"><span class="k">H1 Count</span><span class="v">${rep.h1Count}</span></div>
        <div class="sl-metric-box"><span class="k">Robots Meta</span><span class="v" style="font-size:0.95rem;">${esc(rep.robotsMeta)}</span></div>
        <div class="sl-metric-box"><span class="k">JSON-LD Blocks</span><span class="v">${rep.jsonLdBlocks}</span></div>
        <div class="sl-metric-box"><span class="k">Skip Link</span><span class="v">${rep.hasSkipLink ? 'Present' : 'Absent'}</span></div>
      </div>
      <div class="sl-table-wrap" style="margin-top:1rem;">
        <table class="sl-table">
          <thead>
            <tr><th>Check</th><th>Epistemic Tier</th><th>Status</th><th>Observed Detail</th></tr>
          </thead>
          <tbody>
            ${rep.items
              .map(
                (item) => `
              <tr>
                <td><strong>${esc(item.label)}</strong></td>
                <td class="mono" style="font-size:0.74rem;">${esc(item.tier)}</td>
                <td class="${item.status === 'pass' ? 'sl-status-ok' : item.status === 'warn' ? 'sl-status-warn' : 'mono'}">${esc(item.status.toUpperCase())}</td>
                <td>${esc(item.detail)}</td>
              </tr>`,
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <div style="margin-top:1rem;font-size:0.84rem;">
        <strong>Detected JSON-LD @types:</strong> <span class="mono">${esc(rep.jsonLdTypes.join(', ') || 'None')}</span><br />
        <strong>Heading Outline (${rep.headingOutline.length}):</strong> <span class="mono">${esc(rep.headingOutline.map((h) => `H${h.level}: ${h.text}`).join(' | '))}</span>
      </div>
    `;
  };

  document.getElementById('di-inspect-live-btn')?.addEventListener('click', () => {
    renderReport(inspectLiveDocument(document));
  });

  document.getElementById('di-inspect-snippet-btn')?.addEventListener('click', () => {
    const raw = snippetInput?.value.trim() || '';
    if (!raw) {
      renderReport(inspectLiveDocument(document));
      return;
    }
    renderReport(analyzeHtmlSnippet(raw, 'Custom Pasted Snippet'));
  });

  document.getElementById('di-probe-manifests-btn')?.addEventListener('click', async () => {
    if (!manifestOut) return;
    const basePath = document.documentElement.dataset.basePath || '';
    manifestOut.innerHTML = '<p class="mono">Fetching /llms.txt and /lab-manifest.json...</p>';
    try {
      const [llmsRes, manifestRes] = await Promise.all([
        fetch(`${basePath}/llms.txt`),
        fetch(`${basePath}/lab-manifest.json`),
      ]);
      const llmsText = llmsRes.ok ? await llmsRes.text() : `HTTP ${llmsRes.status}`;
      const manifestText = manifestRes.ok ? await manifestRes.text() : `HTTP ${manifestRes.status}`;
      manifestOut.innerHTML = `
        <div class="sl-grid-2">
          <div class="sl-card">
            <span class="sl-card-code">/llms.txt · HTTP ${llmsRes.status} (Emerging Convention)</span>
            <pre style="max-height:240px;margin:0;">${esc(llmsText.slice(0, 1400))}</pre>
          </div>
          <div class="sl-card">
            <span class="sl-card-code">/lab-manifest.json · HTTP ${manifestRes.status} (Emerging Convention)</span>
            <pre style="max-height:240px;margin:0;">${esc(manifestText.slice(0, 1400))}</pre>
          </div>
        </div>
      `;
    } catch (err) {
      manifestOut.innerHTML = `<p class="sl-status-fail">Fetch failed: ${esc(err instanceof Error ? err.message : 'unknown')}</p>`;
    }
  });

  // Automatically inspect live document on load for immediate utility
  renderReport(inspectLiveDocument(document));
}

function hydrateProductUtilities(): void {
  // 1. Optical Token Calibrator
  const optRoot = document.getElementById('utility-optical-root');
  if (optRoot) {
    const fgEl = document.getElementById('opt-fg') as HTMLInputElement;
    const bgEl = document.getElementById('opt-bg') as HTMLInputElement;
    const prefixEl = document.getElementById('opt-prefix') as HTMLInputElement;

    const recalc = () => {
      const res = calibrateOpticalTokens(fgEl.value, bgEl.value, prefixEl.value || 'sl');
      const set = (id: string, val: string) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
      };
      set('opt-ratio', `${res.contrastRatio}:1`);
      set('opt-aa', res.wcagAANormal ? 'PASS' : 'FAIL');
      set('opt-aaa', res.wcagAAANormal ? 'PASS' : 'FAIL');
      set('opt-fg-wgsl', res.fgWgslVec3);
      set('opt-bg-wgsl', res.bgWgslVec3);
      set('opt-css-out', res.cssTokens);
      const spec = document.getElementById('opt-preview-specimen');
      if (spec) {
        spec.style.background = res.bgHex;
        spec.style.color = res.fgHex;
      }
    };

    document.getElementById('opt-run-btn')?.addEventListener('click', recalc);
    fgEl?.addEventListener('input', recalc);
    bgEl?.addEventListener('input', recalc);
    prefixEl?.addEventListener('input', recalc);
    document.getElementById('opt-swap-btn')?.addEventListener('click', () => {
      const tmp = fgEl.value;
      fgEl.value = bgEl.value;
      bgEl.value = tmp;
      recalc();
    });
  }

  // 2. Entity Graph Composer
  const egRoot = document.getElementById('utility-graph-root');
  if (egRoot) {
    const val = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLSelectElement)?.value || '';
    const generate = () => {
      const out = composeEntityGraphJsonLd({
        orgName: val('eg-org'),
        parentName: val('eg-parent'),
        originUrl: val('eg-origin'),
        pagePath: val('eg-path'),
        entityKind: val('eg-kind') as 'SoftwareApplication' | 'TechArticle' | 'ResearchOrganization',
        entityTitle: val('eg-title'),
        entityDescription: val('eg-desc'),
        maturityLabel: val('eg-maturity'),
      });
      const pre = document.getElementById('eg-output');
      if (pre) pre.textContent = out;
      return out;
    };
    document.getElementById('eg-generate-btn')?.addEventListener('click', generate);
    document.getElementById('eg-copy-btn')?.addEventListener('click', async () => {
      const text = generate();
      const status = document.getElementById('eg-status');
      try {
        await navigator.clipboard?.writeText(text);
        if (status) status.textContent = 'Copied valid JSON-LD @graph to clipboard.';
      } catch {
        if (status) status.textContent = 'JSON-LD @graph updated in preview panel.';
      }
    });
  }

  // 3. Epistemic Brief Generator
  const ebRoot = document.getElementById('utility-brief-root');
  if (ebRoot) {
    const val = (id: string) => (document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement)?.value || '';
    const compile = () => {
      const compiled = compileEpistemicBrief({
        title: val('eb-title'),
        maturity: val('eb-maturity'),
        verifiedFacts: val('eb-facts'),
        openHypothesis: val('eb-hyp'),
        fallbackPlan: val('eb-fallback'),
        explicitNonGoals: val('eb-nongoals'),
      });
      const pre = document.getElementById('eb-md-output');
      if (pre) pre.textContent = compiled.markdown;
      return compiled;
    };
    document.getElementById('eb-compile-btn')?.addEventListener('click', compile);
    document.getElementById('eb-copy-md-btn')?.addEventListener('click', async () => {
      const compiled = compile();
      const status = document.getElementById('eb-status');
      try {
        await navigator.clipboard?.writeText(compiled.markdown);
        if (status) status.textContent = 'Copied epistemic Markdown brief to clipboard.';
      } catch {
        if (status) status.textContent = 'Brief compiled in preview panel.';
      }
    });
  }
}

function hydrateBenchmarks(): void {
  const root = document.getElementById('benchmarks-root');
  if (!root) return;

  const runBtn = document.getElementById('bench-run-btn') as HTMLButtonElement | null;
  const downloadBtn = document.getElementById('bench-download-btn') as HTMLButtonElement | null;
  const statusEl = document.getElementById('bench-status');
  const gridEl = document.getElementById('bench-results-grid');
  const jsonPre = document.getElementById('bench-json-preview') as HTMLPreElement | null;

  let latestReport: BenchmarkReport | null = null;

  runBtn?.addEventListener('click', async () => {
    if (!runBtn || !statusEl || !gridEl) return;
    runBtn.disabled = true;
    statusEl.textContent = 'Status: Measuring live browser capabilities (WebGPU, Canvas2D pacing, Web Worker compute)...';

    try {
      const report = await runClientBenchmarkSuite();
      latestReport = report;
      statusEl.textContent = `Status: Completed at ${report.timestampIso}. Measured live in this session.`;
      if (downloadBtn) downloadBtn.disabled = false;

      gridEl.innerHTML = `
        <div class="sl-card">
          <span class="sl-card-code">01 · WEBGPU ADAPTER PROBE</span>
          <div class="sl-metric-strip">
            <div class="sl-metric-box"><span class="k">API Exposed</span><span class="v">${report.webgpu.apiExposed ? 'Yes' : 'No'}</span></div>
            <div class="sl-metric-box"><span class="k">Adapter</span><span class="v">${report.webgpu.adapterAvailable ? 'Available' : 'Fallback'}</span></div>
          </div>
          <p style="font-size:0.84rem;color:var(--sl-ink-muted);margin:0;">${esc(report.webgpu.note)} ${
            report.webgpu.maxTextureDimension2D
              ? `Max Texture 2D: ${report.webgpu.maxTextureDimension2D}px.`
              : ''
          }</p>
        </div>

        <div class="sl-card">
          <span class="sl-card-code">02 · CANVAS2D RASTER PACING (${report.canvas2d.framesMeasured} FRAMES)</span>
          <div class="sl-metric-strip">
            <div class="sl-metric-box"><span class="k">Avg Frame</span><span class="v">${report.canvas2d.avgFrameMs} ms</span></div>
            <div class="sl-metric-box"><span class="k">p95 Frame</span><span class="v">${report.canvas2d.p95FrameMs} ms</span></div>
            <div class="sl-metric-box"><span class="k">Est. Pacing</span><span class="v">${report.canvas2d.estimatedFps} fps</span></div>
          </div>
        </div>

        <div class="sl-card">
          <span class="sl-card-code">03 · WEB WORKER PARALLEL COMPUTE</span>
          <div class="sl-metric-strip">
            <div class="sl-metric-box"><span class="k">Worker Status</span><span class="v">${report.webWorker.supported ? 'Active' : 'Unavailable'}</span></div>
            <div class="sl-metric-box"><span class="k">Duration</span><span class="v">${report.webWorker.durationMs !== null ? `${report.webWorker.durationMs} ms` : 'N/A'}</span></div>
            <div class="sl-metric-box"><span class="k">Throughput</span><span class="v">${report.webWorker.opsPerSec !== null ? `${(report.webWorker.opsPerSec / 1e6).toFixed(2)}M/s` : 'N/A'}</span></div>
          </div>
          <p style="font-size:0.84rem;color:var(--sl-ink-muted);margin:0;">${esc(report.webWorker.note)}</p>
        </div>

        <div class="sl-card">
          <span class="sl-card-code">04 · LOCAL-FIRST STORAGE &amp; MEDIA FEATURES</span>
          <ul class="sl-list" style="font-size:0.84rem;margin:0;">
            <li>IndexedDB: <strong>${report.storageAndLocalFirst.indexedDB ? 'Supported' : 'No'}</strong> · Cache API: <strong>${report.storageAndLocalFirst.cacheStorage ? 'Supported' : 'No'}</strong></li>
            <li>Estimated Storage Quota: <strong>${report.storageAndLocalFirst.quotaMb !== null ? `${report.storageAndLocalFirst.quotaMb} MB` : 'Not exposed'}</strong></li>
            <li>Reduced Motion: <strong>${report.mediaFeatures.prefersReducedMotion ? 'Reduce' : 'No-Preference'}</strong> · Display P3: <strong>${report.mediaFeatures.colorGamutP3 ? 'Yes' : 'No'}</strong> · Coarse Pointer: <strong>${report.mediaFeatures.coarsePointer ? 'Touch' : 'Fine'}</strong></li>
            <li>Logical Cores: <strong>${report.environment.hardwareConcurrency ?? 'Hidden'}</strong> · DPR: <strong>${report.environment.devicePixelRatio}×</strong> · Viewport: <strong>${esc(report.environment.viewport)}</strong></li>
          </ul>
        </div>
      `;

      if (jsonPre) {
        jsonPre.hidden = false;
        jsonPre.textContent = JSON.stringify(report, null, 2);
      }
    } finally {
      runBtn.disabled = false;
    }
  });

  downloadBtn?.addEventListener('click', () => {
    if (!latestReport) return;
    const blob = new Blob([JSON.stringify(latestReport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sequence-labs-client-capability-report.json';
    a.click();
    URL.revokeObjectURL(url);
  });
}

function hydrateCollaborateForm(): void {
  const form = document.getElementById('collaborate-form') as HTMLFormElement | null;
  if (!form) return;

  // Prefill from Feasibility Matrix or Experiment links
  const params = new URLSearchParams(window.location.search);
  const sprintParam = params.get('sprint');
  const ambitionParam = params.get('ambition');
  const postureParam = params.get('posture');
  const scoreParam = params.get('score');
  const expParam = params.get('experiment');

  const sprintSelect = document.getElementById('inq-sprint') as HTMLSelectElement | null;
  const objectiveEl = document.getElementById('inq-context') as HTMLTextAreaElement | null;
  const sourceCtxEl = document.getElementById('inq-source-context') as HTMLInputElement | null;
  const prefillBanner = document.getElementById('collab-prefill-banner');
  const prefillText = document.getElementById('collab-prefill-text');

  if (sprintParam && sprintSelect) {
    const match = Array.from(sprintSelect.options).find((o) => o.value === sprintParam);
    if (match) sprintSelect.value = sprintParam;
  }

  if (ambitionParam || expParam) {
    const summaryParts: string[] = [];
    if (ambitionParam) summaryParts.push(`Feasibility Ambition: ${ambitionParam}`);
    if (postureParam) summaryParts.push(`Computed Posture: ${postureParam}`);
    if (scoreParam) summaryParts.push(`Readiness Score: ${scoreParam}/100`);
    if (expParam) summaryParts.push(`Reference Experiment: /experiments/${expParam}/`);
    const combined = summaryParts.join(' | ');
    if (sourceCtxEl) sourceCtxEl.value = combined;
    if (objectiveEl && !objectiveEl.value.trim()) {
      objectiveEl.value = `Imported context from Sequence Labs:\n${combined}\n\nAdditional constraints or timeline goals:`;
    }
    if (prefillBanner && prefillText) {
      prefillBanner.hidden = false;
      prefillText.textContent = combined;
    }
  }

  const errEl = document.getElementById('inq-error');
  const receiptPre = document.getElementById('collab-receipt-json');
  const endpoint = form.dataset.inquiryEndpoint || '/api/staging-lab-inquiry';

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (errEl) errEl.textContent = '';

    const data = new FormData(form);
    const payload = {
      name: String(data.get('name') || '').trim(),
      email: String(data.get('email') || '').trim(),
      organization: String(data.get('organization') || '').trim(),
      sprintShape: String(data.get('sprintShape') || '').trim(),
      objective: String(data.get('objective') || '').trim(),
      sourceContext: String(data.get('sourceContext') || '').trim(),
    };

    if (!payload.name || !payload.email || !payload.email.includes('@') || !payload.organization || payload.objective.length < 12) {
      if (errEl) {
        errEl.textContent =
          'Please complete Name, a valid Work Email, Organization, and a Technical Objective (at least 12 characters).';
      }
      return;
    }

    const emitStaticDryRunReceipt = () => {
      const localReceipt = {
        ok: true,
        mode: 'staging-dry-run-static-preview',
        receiptId: `SL-STG-${Date.now().toString(36).toUpperCase()}`,
        deliveredExternalEmail: false,
        writtenToProductionCrm: false,
        receivedAt: new Date().toISOString(),
        endpoint,
        notice:
          'Static staging preview validated your sprint brief client-side. No external email was transmitted and no production systems were touched.',
        validatedPayload: {
          name: payload.name,
          organization: payload.organization,
          sprintShape: payload.sprintShape,
          objectiveChars: payload.objective.length,
          hasPrefilledContext: payload.sourceContext.length > 0,
        },
      };
      if (receiptPre) {
        receiptPre.textContent = JSON.stringify(localReceipt, null, 2);
      }
      announcePolite('Staging dry-run inquiry receipt generated locally. No external email was sent.');
    };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        emitStaticDryRunReceipt();
        return;
      }
      const json = (await response.json()) as Record<string, unknown>;
      if (!response.ok) {
        if (errEl) errEl.textContent = String(json.error || `Request rejected (HTTP ${response.status})`);
      }
      if (receiptPre) {
        receiptPre.textContent = JSON.stringify(json, null, 2);
      }
      announcePolite('Staging dry-run inquiry receipt received. No external email was sent.');
    } catch {
      emitStaticDryRunReceipt();
    }
  });
}

function bootstrap(): void {
  const store = createGlobalLabStore();
  initMotionControls(store);
  initMobileNavigation();
  hydrateInstruments(store);
  hydrateAgenticSandbox();
  hydrateFeasibilitySandbox();
  hydrateDiscoverySandbox();
  hydrateProductUtilities();
  hydrateBenchmarks();
  hydrateCollaborateForm();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap);
} else {
  bootstrap();
}

import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { startPreviewServer } from './preview-server.mjs';

const ROOT = resolve(process.cwd());
const EVIDENCE_DIR = join(ROOT, 'docs', 'evidence');
const RESULTS_PATH = join(ROOT, 'docs', 'browser-validation-results.json');
const PORT = 4179;
const BASE_URL = `http://127.0.0.1:${PORT}`;

const ALL_ROUTES = [
  '/',
  '/experiments/',
  '/experiments/aperture-caustics/',
  '/experiments/chladni-resonance/',
  '/experiments/morphogenetic-advection/',
  '/experiments/parametric-grid-synthesis/',
  '/sandboxes/',
  '/sandboxes/agentic-orchestrator/',
  '/sandboxes/feasibility-matrix/',
  '/sandboxes/discovery-inspector/',
  '/products/',
  '/products/optical-token-calibrator/',
  '/products/entity-graph-composer/',
  '/products/epistemic-brief-generator/',
  '/notes/',
  '/notes/graceful-frontier-graphics/',
  '/notes/deterministic-first-generative-ui/',
  '/notes/epistemic-boundaries-universal-discovery/',
  '/notes/evaluating-emerging-tech-without-hype/',
  '/benchmarks/',
  '/studio/',
  '/collaborate/',
  '/directions/',
  '/directions/optical-vernier/',
  '/directions/calibrated-slate/',
  '/directions/monograph-atelier/',
  '/directions/harmonic-field/',
  '/review/',
];

const MOBILE_AUDIT_ROUTES = [
  '/',
  '/experiments/aperture-caustics/',
  '/experiments/chladni-resonance/',
  '/sandboxes/agentic-orchestrator/',
  '/sandboxes/feasibility-matrix/',
  '/products/optical-token-calibrator/',
  '/notes/graceful-frontier-graphics/',
  '/benchmarks/',
  '/studio/',
  '/collaborate/',
  '/directions/',
];

async function run() {
  mkdirSync(EVIDENCE_DIR, { recursive: true });
  const tempVideoDir = join(EVIDENCE_DIR, '_tmp_videos');
  rmSync(tempVideoDir, { recursive: true, force: true });
  mkdirSync(tempVideoDir, { recursive: true });

  const server = await startPreviewServer(PORT);
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  const summary = {
    executedAt: new Date().toISOString(),
    environmentNote:
      'Executed in headless Google Chrome on Ubuntu 24.04 Linux VM (software graphics fallback expected). Results validate DOM, layout, accessibility, JS runtime, and Canvas2D parity; physical iOS/Android GPU thermal performance is NOT claimed from this run.',
    desktopViewport: { width: 1440, height: 900 },
    mobileViewport: { width: 390, height: 844, deviceScaleFactor: 2, hasTouch: true },
    desktopRoutes: [],
    mobileRoutes: [],
    interactiveFlows: {},
    screenshots: [],
    videos: [],
    totals: {
      routeChecks: 0,
      failedRouteChecks: 0,
      consoleErrors: 0,
      pageErrors: 0,
      overflowViolations: 0,
      interactiveFlowsPassed: 0,
      interactiveFlowsFailed: 0,
    },
  };

  try {
    // 1. Desktop Route Audit & Screenshots
    const desktopContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    const page = await desktopContext.newPage();

    const screenshotMap = {
      '/': 'desktop-home.png',
      '/experiments/aperture-caustics/': 'desktop-experiment-caustics.png',
      '/experiments/chladni-resonance/': 'desktop-experiment-chladni.png',
      '/sandboxes/agentic-orchestrator/': 'desktop-sandbox-agentic.png',
      '/sandboxes/feasibility-matrix/': 'desktop-sandbox-feasibility.png',
      '/products/': 'desktop-products.png',
      '/benchmarks/': 'desktop-benchmarks.png',
      '/directions/': 'desktop-directions.png',
      '/review/': 'desktop-review.png',
    };

    for (const route of ALL_ROUTES) {
      const consoleErrors = [];
      const pageErrors = [];
      const onConsole = (msg) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      };
      const onPageError = (err) => pageErrors.push(err.message);
      page.on('console', onConsole);
      page.on('pageerror', onPageError);

      const response = await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(180);

      const status = response?.status() ?? 0;
      const xRobots = response?.headers()['x-robots-tag'] ?? '';
      const metrics = await page.evaluate(() => {
        const h1s = document.querySelectorAll('h1').length;
        const hasMain = Boolean(document.querySelector('main#main-content'));
        const hasSkip = Boolean(document.querySelector('a.skip-link[href="#main-content"]'));
        const scrollW = document.documentElement.scrollWidth;
        const innerW = window.innerWidth;
        const robotsMeta = document.querySelector('meta[name="robots"]')?.getAttribute('content') || '';
        const canvas = document.querySelector('canvas[data-instrument]');
        const canvasDims = canvas ? { w: canvas.width, h: canvas.height } : null;
        return { h1s, hasMain, hasSkip, scrollW, innerW, overflow: scrollW > innerW, robotsMeta, canvasDims };
      });

      const ok =
        status === 200 &&
        xRobots.includes('noindex') &&
        metrics.robotsMeta === 'noindex, nofollow' &&
        metrics.h1s === 1 &&
        metrics.hasMain &&
        metrics.hasSkip &&
        !metrics.overflow &&
        consoleErrors.length === 0 &&
        pageErrors.length === 0;

      summary.desktopRoutes.push({
        route,
        status,
        xRobots,
        ...metrics,
        consoleErrors,
        pageErrors,
        ok,
      });
      summary.totals.routeChecks++;
      if (!ok) summary.totals.failedRouteChecks++;
      summary.totals.consoleErrors += consoleErrors.length;
      summary.totals.pageErrors += pageErrors.length;
      if (metrics.overflow) summary.totals.overflowViolations++;

      if (screenshotMap[route]) {
        const out = join(EVIDENCE_DIR, screenshotMap[route]);
        await page.screenshot({ path: out, fullPage: route === '/' ? false : false });
        summary.screenshots.push(`docs/evidence/${screenshotMap[route]}`);
      }

      page.off('console', onConsole);
      page.off('pageerror', onPageError);
    }

    await desktopContext.close();

    // 2. Desktop End-to-End Interactive Flows + .webm Recording
    const flowContext = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      recordVideo: { dir: tempVideoDir, size: { width: 1280, height: 720 } },
    });
    const flowPage = await flowContext.newPage();
    const flowErrors = [];
    flowPage.on('pageerror', (e) => flowErrors.push(e.message));
    flowPage.on('console', (m) => {
      if (m.type() === 'error') flowErrors.push(m.text());
    });

    const recordFlow = (name, passed, detail) => {
      summary.interactiveFlows[name] = { passed, detail };
      if (passed) summary.totals.interactiveFlowsPassed++;
      else summary.totals.interactiveFlowsFailed++;
    };

    // Flow A: Experiment presets, sliders, seed hash, telemetry, Motion: Still toggle
    await flowPage.goto(`${BASE_URL}/experiments/aperture-caustics/`, { waitUntil: 'networkidle' });
    await flowPage.click('[data-preset-id="triangular-prism"]');
    await flowPage.click('[data-randomize-seed]');
    await flowPage.click('details[data-telemetry] summary');
    await flowPage.waitForTimeout(150);
    const expState = await flowPage.evaluate(() => ({
      hash: window.location.hash,
      backend: document.querySelector('[data-tel-backend-detail]')?.textContent || '',
      bladesVal: (document.querySelector('[data-param-input="blades"]') )?.value || '',
    }));
    await flowPage.click('[data-motion-toggle]');
    const motionState = await flowPage.evaluate(() => ({
      pressed: document.querySelector('[data-motion-toggle]')?.getAttribute('aria-pressed'),
      dataset: document.documentElement.dataset.motion,
    }));
    recordFlow(
      'experiment_controls_and_motion_toggle',
      expState.hash.includes('seed=') &&
        expState.bladesVal === '3' &&
        (expState.backend === 'WebGPU' || expState.backend === 'Canvas2D') &&
        motionState.pressed === 'true' &&
        motionState.dataset === 'still',
      { expState, motionState },
    );
    // Restore active motion for remaining recording
    await flowPage.click('[data-motion-toggle]');

    // Flow B: Agentic Workflow Simulator with failure injection & 3-architecture comparison
    await flowPage.goto(`${BASE_URL}/sandboxes/agentic-orchestrator/`, { waitUntil: 'networkidle' });
    await flowPage.selectOption('#sim-mode', 'single-agent-loop');
    await flowPage.selectOption('#sim-failure', 'schema-violation');
    await flowPage.click('#sim-run-btn');
    const singleOutcome = await flowPage.textContent('[data-sim-outcome]');
    await flowPage.selectOption('#sim-mode', 'governed-multi-step-hitl');
    await flowPage.click('#sim-compare-btn');
    const governedOutcome = await flowPage.textContent('[data-sim-outcome]');
    const compareRows = await flowPage.locator('#sim-compare-wrap tbody tr').count();
    recordFlow(
      'agentic_workflow_simulator',
      Boolean(singleOutcome?.includes('Silent Failure')) &&
        Boolean(governedOutcome?.includes('Completed Safely')) &&
        compareRows === 3,
      { singleOutcome, governedOutcome, compareRows },
    );

    // Flow C: Feasibility Matrix -> Collaborate Handoff -> Isolated Staging Dry-Run POST
    await flowPage.goto(`${BASE_URL}/sandboxes/feasibility-matrix/`, { waitUntil: 'networkidle' });
    await flowPage.selectOption('#fm-data', 'structured-clean');
    await flowPage.selectOption('#fm-ambition', 'interactive-graphics-webgpu');
    await flowPage.click('#fm-compute-btn');
    await flowPage.click('#fm-collaborate-link');
    await flowPage.waitForURL('**/collaborate/**');
    const prefillVisible = await flowPage.locator('#collab-prefill-banner').isVisible();
    await flowPage.fill('#inq-name', 'Jordan Ellis');
    await flowPage.fill('#inq-email', 'jordan@example.org');
    await flowPage.fill('#inq-org', 'Atlas Instruments');
    await flowPage.click('#inq-submit-btn');
    await flowPage.waitForTimeout(200);
    const receiptText = (await flowPage.textContent('#collab-receipt-json')) || '';
    recordFlow(
      'feasibility_to_collaborate_staging_inquiry',
      prefillVisible &&
        receiptText.includes('"ok": true') &&
        receiptText.includes('"deliveredExternalEmail": false') &&
        receiptText.includes('"mode": "staging-dry-run"'),
      { prefillVisible, receiptSnippet: receiptText.slice(0, 260) },
    );

    // Flow D: Universal Discovery Inspector (live DOM + pasted snippet + manifests)
    await flowPage.goto(`${BASE_URL}/sandboxes/discovery-inspector/`, { waitUntil: 'networkidle' });
    await flowPage.click('#di-probe-manifests-btn');
    await flowPage.waitForTimeout(250);
    const discoveryText = (await flowPage.textContent('#di-report-output')) || '';
    const manifestText = (await flowPage.textContent('#di-manifest-output')) || '';
    recordFlow(
      'discovery_inspector_live_and_manifests',
      discoveryText.includes('ResearchOrganization') &&
        manifestText.includes('/llms.txt · HTTP 200') &&
        manifestText.includes('/lab-manifest.json · HTTP 200'),
      { hasResearchOrg: discoveryText.includes('ResearchOrganization'), manifestsFetched: manifestText.includes('HTTP 200') },
    );

    // Flow E: Product Utility (Optical Token Calibrator)
    await flowPage.goto(`${BASE_URL}/products/optical-token-calibrator/`, { waitUntil: 'networkidle' });
    await flowPage.click('#opt-swap-btn');
    const optRatio = (await flowPage.textContent('#opt-ratio')) || '';
    recordFlow('product_utility_optical_calibrator', optRatio.includes(':1'), { optRatio });

    // Flow F: Live Client Benchmark Suite (idle zero-fabrication -> live measured run)
    await flowPage.goto(`${BASE_URL}/benchmarks/`, { waitUntil: 'networkidle' });
    const idleText = (await flowPage.textContent('#bench-status')) || '';
    await flowPage.click('#bench-run-btn');
    await flowPage.waitForFunction(() => {
      const btn = document.getElementById('bench-download-btn');
      return btn && !btn.hasAttribute('disabled');
    }, { timeout: 15000 });
    const doneStatus = (await flowPage.textContent('#bench-status')) || '';
    const benchJson = (await flowPage.textContent('#bench-json-preview')) || '';
    await flowPage.screenshot({ path: join(EVIDENCE_DIR, 'desktop-benchmarks-completed.png') });
    summary.screenshots.push('docs/evidence/desktop-benchmarks-completed.png');
    recordFlow(
      'client_benchmark_suite',
      idleText.includes('Idle') &&
        doneStatus.includes('Completed') &&
        benchJson.includes('"canvas2d"') &&
        benchJson.includes('"webWorker"'),
      { idleText, doneStatus },
    );

    const desktopVideoPath = await flowPage.video()?.path();
    await flowContext.close();
    if (desktopVideoPath) {
      const target = join(EVIDENCE_DIR, 'desktop-interaction.webm');
      renameSync(desktopVideoPath, target);
      summary.videos.push('docs/evidence/desktop-interaction.webm');
    }

    // 3. Mobile Verification (390x844, 2x DPR, touch enabled) + Drawer Interaction + .webm
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
      recordVideo: { dir: tempVideoDir, size: { width: 390, height: 844 } },
    });
    const mPage = await mobileContext.newPage();

    for (const route of MOBILE_AUDIT_ROUTES) {
      const consoleErrors = [];
      const pageErrors = [];
      const onC = (m) => {
        if (m.type() === 'error') consoleErrors.push(m.text());
      };
      const onP = (e) => pageErrors.push(e.message);
      mPage.on('console', onC);
      mPage.on('pageerror', onP);

      const resp = await mPage.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
      await mPage.waitForTimeout(160);
      const metrics = await mPage.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        innerW: window.innerWidth,
        overflow: document.documentElement.scrollWidth > window.innerWidth,
        h1s: document.querySelectorAll('h1').length,
      }));
      const ok = (resp?.status() ?? 0) === 200 && !metrics.overflow && metrics.h1s === 1 && consoleErrors.length === 0 && pageErrors.length === 0;
      summary.mobileRoutes.push({ route, status: resp?.status() ?? 0, ...metrics, consoleErrors, pageErrors, ok });
      summary.totals.routeChecks++;
      if (!ok) summary.totals.failedRouteChecks++;
      if (metrics.overflow) summary.totals.overflowViolations++;

      if (route === '/') {
        await mPage.screenshot({ path: join(EVIDENCE_DIR, 'mobile-home.png') });
        summary.screenshots.push('docs/evidence/mobile-home.png');
      } else if (route === '/experiments/aperture-caustics/') {
        await mPage.screenshot({ path: join(EVIDENCE_DIR, 'mobile-experiment.png') });
        summary.screenshots.push('docs/evidence/mobile-experiment.png');
      }

      mPage.off('console', onC);
      mPage.off('pageerror', onP);
    }

    // Mobile drawer ergonomics flow
    await mPage.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await mPage.click('#sl-nav-toggle');
    await mPage.waitForTimeout(150);
    const drawerOpen = await mPage.evaluate(() => !document.getElementById('sl-mobile-drawer')?.hasAttribute('hidden'));
    await mPage.screenshot({ path: join(EVIDENCE_DIR, 'mobile-drawer-open.png') });
    summary.screenshots.push('docs/evidence/mobile-drawer-open.png');
    await mPage.click('#sl-drawer-close');
    const drawerClosed = await mPage.evaluate(() => Boolean(document.getElementById('sl-mobile-drawer')?.hasAttribute('hidden')));
    recordFlow('mobile_navigation_drawer', drawerOpen && drawerClosed, { drawerOpen, drawerClosed });

    const mobileVideoPath = await mPage.video()?.path();
    await mobileContext.close();
    if (mobileVideoPath) {
      const target = join(EVIDENCE_DIR, 'mobile-interaction.webm');
      renameSync(mobileVideoPath, target);
      summary.videos.push('docs/evidence/mobile-interaction.webm');
    }

    summary.totals.pageErrors += flowErrors.length;
    if (flowErrors.length > 0) {
      summary.interactiveFlows.uncaughtFlowErrors = { passed: false, detail: flowErrors };
      summary.totals.interactiveFlowsFailed++;
    }
  } finally {
    await browser.close();
    server.close();
    rmSync(tempVideoDir, { recursive: true, force: true });
  }

  writeFileSync(RESULTS_PATH, JSON.stringify(summary, null, 2) + '\n', 'utf8');
  console.log(
    `[validate-browser] Route checks: ${summary.totals.routeChecks} (${summary.totals.failedRouteChecks} failed), ` +
      `Interactive flows: ${summary.totals.interactiveFlowsPassed} passed / ${summary.totals.interactiveFlowsFailed} failed, ` +
      `Overflow violations: ${summary.totals.overflowViolations}, Console/Page errors: ${summary.totals.consoleErrors + summary.totals.pageErrors}`,
  );

  if (
    summary.totals.failedRouteChecks > 0 ||
    summary.totals.interactiveFlowsFailed > 0 ||
    summary.totals.overflowViolations > 0 ||
    summary.totals.consoleErrors > 0 ||
    summary.totals.pageErrors > 0
  ) {
    process.exit(1);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});

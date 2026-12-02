import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, it } from 'node:test';

import { EXPERIMENTS } from '../src/content/experiments.js';
import { simulateAgenticWorkflow } from '../src/sandboxes/agentic-orchestrator.js';
import { analyzeHtmlSnippet } from '../src/sandboxes/discovery-inspector.js';
import { DEFAULT_FEASIBILITY_INPUT, evaluateFeasibility } from '../src/sandboxes/feasibility-matrix.js';
import {
  calibrateOpticalTokens,
  compileEpistemicBrief,
  composeEntityGraphJsonLd,
} from '../src/sandboxes/product-utilities.js';
import { decodeInstrumentState, encodeInstrumentState } from '../src/simulation/params.js';
import { packUniformBuffer } from '../src/simulation/models.js';
import { validateStagingInquiry } from '../worker/index.js';

const ROOT = resolve(process.cwd());
const STAGING_DIR = join(ROOT, 'dist');
const PROD_VERIFY_DIR = join(ROOT, 'dist-prod-verify');

function collectHtmlFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) collectHtmlFiles(full, acc);
    else if (entry.endsWith('.html')) acc.push(full);
  }
  return acc;
}

describe('1. Staging Isolation & Production Profile Verification', () => {
  it('enforces Disallow: /, noindex headers, empty sitemap, and /review/ inclusion in staging dist/', () => {
    const robots = readFileSync(join(STAGING_DIR, 'robots.txt'), 'utf8');
    const headers = readFileSync(join(STAGING_DIR, '_headers'), 'utf8');
    const sitemap = readFileSync(join(STAGING_DIR, 'sitemap.xml'), 'utf8');

    assert.match(robots, /Disallow:\s*\//);
    assert.match(headers, /X-Robots-Tag:\s*noindex,\s*nofollow/);
    assert.equal(sitemap.includes('<url>'), false);
    assert.equal(existsSync(join(STAGING_DIR, 'review', 'index.html')), true);
  });

  it('excludes /review/ and emits populated sitemap.xml in production verification dist-prod-verify/', () => {
    const robots = readFileSync(join(PROD_VERIFY_DIR, 'robots.txt'), 'utf8');
    const sitemap = readFileSync(join(PROD_VERIFY_DIR, 'sitemap.xml'), 'utf8');
    const headers = readFileSync(join(PROD_VERIFY_DIR, '_headers'), 'utf8');

    assert.equal(existsSync(join(PROD_VERIFY_DIR, 'review', 'index.html')), false);
    assert.match(robots, /Allow:\s*\//);
    assert.match(headers, /X-Robots-Tag:\s*index,\s*follow/);
    assert.equal(sitemap.includes('<url>'), true);
    assert.equal(sitemap.includes('/review/'), false);
  });
});

describe('2. Universal Discovery & JSON-LD Validity Across All Generated Routes', () => {
  it('validates Schema.org JSON-LD @graph, single <h1>, <main>, skip link, and staging noindex across every HTML file', () => {
    const htmlFiles = collectHtmlFiles(STAGING_DIR);
    assert.ok(htmlFiles.length >= 22, `Expected at least 22 generated routes, got ${htmlFiles.length}`);

    for (const file of htmlFiles) {
      const html = readFileSync(file, 'utf8');
      const report = analyzeHtmlSnippet(html, file);

      assert.equal(report.h1Count, 1, `Expected single <h1> in ${file}, got ${report.h1Count}`);
      assert.equal(report.hasSkipLink, true, `Missing skip link in ${file}`);
      assert.equal(report.landmarks.includes('<main>'), true, `Missing <main> in ${file}`);
      assert.equal(report.robotsMeta, 'noindex, nofollow', `Missing noindex meta in ${file}`);
      assert.equal(report.jsonLdBlocks, 1, `Expected 1 JSON-LD block in ${file}`);
      assert.equal(report.jsonLdErrors.length, 0, `JSON-LD errors in ${file}: ${report.jsonLdErrors.join(', ')}`);
      assert.ok(report.jsonLdTypes.includes('ResearchOrganization'), `Missing ResearchOrganization in ${file}`);
      assert.ok(report.jsonLdTypes.includes('Organization'), `Missing parent Organization in ${file}`);
      assert.ok(report.jsonLdTypes.includes('BreadcrumbList'), `Missing BreadcrumbList in ${file}`);
    }
  });
});

describe('3. Deterministic Simulation, URL Seed Round-Trips & Uniform Alignment', () => {
  it('round-trips experiment parameter states cleanly through URL hashes and clamps out-of-range inputs', () => {
    for (const exp of EXPERIMENTS) {
      const preset = exp.presets[1] ?? exp.presets[0];
      const encoded = encodeInstrumentState({ seed: 9123, values: preset.values });
      const decoded = decodeInstrumentState(encoded, exp.parameters, exp.defaultSeed);

      assert.equal(decoded.seed, 9123);
      for (const p of exp.parameters) {
        assert.equal(decoded.values[p.key], preset.values[p.key]);
      }

      // Clamping check
      const clamped = decodeInstrumentState(`#seed=555&${exp.parameters[0].key}=99999`, exp.parameters, exp.defaultSeed);
      assert.equal(clamped.values[exp.parameters[0].key], exp.parameters[0].max);
    }
  });

  it('packs 16-byte-aligned 48-byte uniform buffers for WGSL shaders', () => {
    const buf = packUniformBuffer({
      width: 1280,
      height: 720,
      time: 1.5,
      reducedMotion: false,
      pointerX: 0.5,
      pointerY: 0.5,
      seed: 4072,
      dpr: 2,
      p0: 7,
      p1: 0.95,
      p2: 0.45,
      p3: 1.0,
    });
    assert.equal(buf.byteLength, 48);
    assert.equal(buf.byteLength % 16, 0);
  });
});

describe('4. Deterministic Client Sandbox Engines & Product Utilities', () => {
  it('demonstrates deterministic guardrail interception vs single-agent silent failure under injected schema violation', () => {
    const unconstrained = simulateAgenticWorkflow('research-synthesis', 'single-agent-loop', 'schema-violation');
    const governed = simulateAgenticWorkflow('research-synthesis', 'governed-multi-step-hitl', 'schema-violation');
    const det = simulateAgenticWorkflow('research-synthesis', 'deterministic-pipeline', 'schema-violation');

    assert.equal(unconstrained.outcome, 'Silent Failure / Uncaught Drift');
    assert.equal(unconstrained.guardrailIntercepted, false);
    assert.equal(governed.guardrailIntercepted, true);
    assert.equal(governed.outcome, 'Completed Safely');
    assert.equal(det.totalModeledTokens, 0);
  });

  it('computes deterministic Feasibility Matrix verdict, Markdown brief, and collaborate query handoff', () => {
    const rec = evaluateFeasibility(DEFAULT_FEASIBILITY_INPUT);
    assert.ok(rec.readinessScore >= 15 && rec.readinessScore <= 98);
    assert.match(rec.collaborateQueryString, /^\?sprint=/);
    assert.match(rec.markdownBrief, /Sequence Labs — Adjacent-Possible Feasibility Brief/);

    const strictLow = evaluateFeasibility({
      orgProfile: 'enterprise',
      dataReadiness: 'unstructured-siloed',
      privacyPosture: 'local-first-strict',
      latencyBudget: 'realtime-60fps',
      teamMaturity: 'non-technical-ops',
      ambition: 'governed-agentic-workflow',
    });
    assert.equal(strictLow.posture, 'Defer Frontier Layer · Harden Foundations First');
  });

  it('verifies Optical Vernier design system contrast ratios via Optical Token Calibrator', () => {
    const lightBody = calibrateOpticalTokens('#15191D', '#F5F2EB');
    const lightOchre = calibrateOpticalTokens('#945616', '#F5F2EB');
    const lightVerdigris = calibrateOpticalTokens('#1A6461', '#F5F2EB');
    const darkBody = calibrateOpticalTokens('#F2EFE9', '#101418');
    const darkBrass = calibrateOpticalTokens('#D89A4B', '#101418');

    assert.equal(lightBody.wcagAAANormal, true);
    assert.equal(lightOchre.wcagAANormal, true);
    assert.equal(lightVerdigris.wcagAANormal, true);
    assert.equal(darkBody.wcagAAANormal, true);
    assert.equal(darkBrass.wcagAAANormal, true);
  });

  it('generates valid JSON-LD and Markdown from shipped utilities', () => {
    const jsonLdStr = composeEntityGraphJsonLd({
      orgName: 'Sequence Labs',
      parentName: 'Native Sequence',
      originUrl: 'https://labs.nativesequence.com',
      pagePath: '/products/entity-graph-composer/',
      entityKind: 'SoftwareApplication',
      entityTitle: 'Entity Graph Composer',
      entityDescription: 'Deterministic JSON-LD graph utility.',
      maturityLabel: 'Working Prototype',
    });
    const parsed = JSON.parse(jsonLdStr) as Record<string, unknown>;
    assert.equal(parsed['@context'], 'https://schema.org');
    assert.ok(Array.isArray(parsed['@graph']));

    const brief = compileEpistemicBrief({
      title: 'Test Spike',
      maturity: 'Research Exploration',
      verifiedFacts: 'Fact A\nFact B',
      openHypothesis: 'Hypothesis X',
      fallbackPlan: 'Fallback Y',
      explicitNonGoals: 'Non-goal Z',
    });
    assert.match(brief.markdown, /# Epistemic Architecture Brief: Test Spike/);
    assert.equal(JSON.parse(brief.json).verifiedFacts.length, 2);
  });
});

describe('5. Isolated Staging Inquiry Endpoint Validation & Non-Delivery Guarantees', () => {
  it('rejects incomplete submissions with HTTP 400 and never delivers external email', () => {
    const bad = validateStagingInquiry({ name: 'A', email: 'invalid', organization: '', objective: 'short' });
    assert.equal(bad.ok, false);
    assert.equal(bad.status, 400);
    assert.equal(bad.response.deliveredExternalEmail, false);
    assert.equal(bad.response.writtenToProductionCrm, false);
  });

  it('returns structured dry-run receipt for valid payloads with guaranteed non-delivery', () => {
    const good = validateStagingInquiry({
      name: 'Jordan Ellis',
      email: 'jordan@example.org',
      organization: 'Atlas Research',
      sprintShape: 'working-frontier-prototype',
      objective: 'Prototype a WebGPU and Canvas2D optical configurator for desktop and mobile browsers.',
      sourceContext: 'Readiness Score: 75/100',
    });
    assert.equal(good.ok, true);
    assert.equal(good.status, 200);
    assert.equal(good.response.mode, 'staging-dry-run');
    assert.equal(good.response.deliveredExternalEmail, false);
    assert.equal(good.response.writtenToProductionCrm, false);
  });
});

import { RESEARCH_NOTES } from '../../content/notes.js';
import {
  FOUNDER_VENTURE_SLOTS,
  INCUBATOR_PIPELINE,
  PRODUCTS,
} from '../../content/products.js';
import type { PageMeta, ProductSpec, ResearchNoteSpec } from '../../content/types.js';
import {
  calibrateOpticalTokens,
  compileEpistemicBrief,
  composeEntityGraphJsonLd,
} from '../../sandboxes/product-utilities.js';
import { escapeHtml, renderBreadcrumbs, renderMaturityBadge } from './layout.js';

export function renderProductsIndexPage(meta: PageMeta): string {
  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow"><span>Pillar 03</span><span>·</span><span>Shipped Utilities &amp; Honest Incubator Architecture</span></div>
      <h1>In-House Products, Utilities &amp; Incubated Ventures</h1>
      <p class="sl-lead">
        Sequence Labs incubates original Native Sequence software—starting with three zero-bloat web utilities built and runnable directly on this site, alongside a clean, schema-driven venture pipeline with zero fabricated startups.
      </p>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <h2>Shipped Lab Utilities (Live &amp; Runnable)</h2>
      <div class="sl-grid-3" style="margin-top:1.25rem;">
        ${PRODUCTS.map(
          (p) => `
          <article class="sl-card">
            <div class="sl-card-head">
              <span class="sl-card-code">${escapeHtml(p.code)}</span>
              ${renderMaturityBadge(p.maturity)}
            </div>
            <h3><a href="/products/${p.slug}/" style="color:inherit;text-decoration:none;">${escapeHtml(p.title)}</a></h3>
            <p style="font-size:var(--sl-text-sm);color:var(--sl-ink-muted);">${escapeHtml(p.summary)}</p>
            <div class="sl-card-footer">
              <span class="mono" style="font-size:0.72rem;color:var(--sl-verdigris-light);">${escapeHtml(p.executionLabel)}</span>
              <a class="sl-btn sl-btn-sm" href="/products/${p.slug}/">Open Utility →</a>
            </div>
          </article>`,
        ).join('')}
      </div>
    </div>
  </section>

  <section class="chamber-tinted section-pad">
    <div class="sl-container">
      <div class="sl-eyebrow"><span>Incubator Governance</span><span>·</span><span>Exploration → Public Release</span></div>
      <h2>Transparent Venture Pipeline</h2>
      <p class="sl-lead">Every internal Native Sequence software line passes four explicit maturity gates before earning standalone production infrastructure.</p>

      <div class="sl-table-wrap" style="margin-top:1.25rem;">
        <table class="sl-table">
          <thead>
            <tr>
              <th>Stage</th>
              <th>Maturity Badge</th>
              <th>Promotion Gate Criteria</th>
              <th>Current Staging State</th>
            </tr>
          </thead>
          <tbody>
            ${INCUBATOR_PIPELINE.map(
              (row) => `
              <tr>
                <td class="mono"><strong>${escapeHtml(row.stage)}</strong></td>
                <td>${renderMaturityBadge(row.maturity)}</td>
                <td>${escapeHtml(row.gateCriteria)}</td>
                <td>${escapeHtml(row.currentStatus)}</td>
              </tr>`,
            ).join('')}
          </tbody>
        </table>
      </div>

      <h3 style="margin-top:2rem;">Founder-Ready Product Slots (Zero Refactoring Required)</h3>
      <div class="sl-grid-2" style="margin-top:0.85rem;">
        ${FOUNDER_VENTURE_SLOTS.map(
          (slot) => `
          <div class="sl-card">
            <div class="sl-card-head">
              <span class="sl-card-code">${escapeHtml(slot.slotId)}</span>
              <span class="sl-badge">${escapeHtml(slot.readinessState)}</span>
            </div>
            <p class="mono" style="font-size:0.8rem;color:var(--sl-ochre-light);margin:0;">Target Ecosystem: ${escapeHtml(slot.targetEcosystem)}</p>
            <p style="font-size:var(--sl-text-sm);color:var(--sl-ink-muted);margin:0;">${escapeHtml(slot.description)}</p>
          </div>`,
        ).join('')}
      </div>
    </div>
  </section>`;
}

export function renderProductDetailPage(meta: PageMeta, product: ProductSpec): string {
  let toolHtml = '';

  if (product.slug === 'optical-token-calibrator') {
    const init = calibrateOpticalTokens('#15191D', '#F5F2EB', 'sl');
    toolHtml = `
    <div id="utility-optical-root" data-utility="optical-token-calibrator" class="sl-split-workbench">
      <div class="sl-card">
        <span class="sl-card-code">CALIBRATION INPUTS</span>
        <div class="sl-form-grid">
          <div class="sl-field">
            <label for="opt-fg">Foreground Hex</label>
            <input id="opt-fg" class="sl-input mono" type="text" value="#15191D" />
          </div>
          <div class="sl-field">
            <label for="opt-bg">Background Hex</label>
            <input id="opt-bg" class="sl-input mono" type="text" value="#F5F2EB" />
          </div>
          <div class="sl-field">
            <label for="opt-prefix">CSS Token Prefix</label>
            <input id="opt-prefix" class="sl-input mono" type="text" value="sl" />
          </div>
        </div>
        <div class="sl-actions-row">
          <button type="button" id="opt-run-btn" class="sl-btn">Recalculate Contrast &amp; WGSL</button>
          <button type="button" id="opt-swap-btn" class="sl-btn sl-btn-secondary">Swap FG / BG</button>
        </div>
        <div id="opt-preview-specimen" style="padding:1.25rem;border:1px solid var(--sl-hairline-light-strong);border-radius:var(--sl-radius);background:${init.bgHex};color:${init.fgHex};">
          <strong style="font-size:1.15rem;display:block;margin-bottom:0.25rem;">Specimen AaBbCc · 0123456789</strong>
          <span style="font-size:0.9rem;">Live luminance preview evaluated against W3C WCAG 2.2 relative luminance equations.</span>
        </div>
      </div>

      <div class="sl-card" id="opt-result-card">
        <span class="sl-card-code">VERIFIED OUTPUTS</span>
        <div class="sl-metric-strip">
          <div class="sl-metric-box"><span class="k">Contrast Ratio</span><span class="v" id="opt-ratio">${init.contrastRatio}:1</span></div>
          <div class="sl-metric-box"><span class="k">WCAG AA (4.5)</span><span class="v" id="opt-aa">${init.wcagAANormal ? 'PASS' : 'FAIL'}</span></div>
          <div class="sl-metric-box"><span class="k">WCAG AAA (7.0)</span><span class="v" id="opt-aaa">${init.wcagAAANormal ? 'PASS' : 'FAIL'}</span></div>
        </div>
        <div class="mono" style="font-size:0.78rem;">
          <div><strong>FG Linear WGSL:</strong> <span id="opt-fg-wgsl">${escapeHtml(init.fgWgslVec3)}</span></div>
          <div><strong>BG Linear WGSL:</strong> <span id="opt-bg-wgsl">${escapeHtml(init.bgWgslVec3)}</span></div>
        </div>
        <pre id="opt-css-out">${escapeHtml(init.cssTokens)}</pre>
      </div>
    </div>`;
  } else if (product.slug === 'entity-graph-composer') {
    const sample = composeEntityGraphJsonLd({
      orgName: 'Sequence Labs',
      parentName: 'Native Sequence',
      originUrl: 'https://labs.nativesequence.com',
      pagePath: '/experiments/aperture-caustics/',
      entityKind: 'SoftwareApplication',
      entityTitle: 'Aperture Caustics & Volumetric Light Field',
      entityDescription: 'Interactive WebGPU + Canvas2D optical caustic simulation.',
      maturityLabel: 'Working Prototype',
    });
    toolHtml = `
    <div id="utility-graph-root" data-utility="entity-graph-composer" class="sl-split-workbench">
      <div class="sl-card">
        <span class="sl-card-code">ENTITY GRAPH PARAMETERS</span>
        <div class="sl-form-grid">
          <div class="sl-field"><label for="eg-org">Sub-Brand / Lab Name</label><input id="eg-org" class="sl-input" value="Sequence Labs" /></div>
          <div class="sl-field"><label for="eg-parent">Parent Organization</label><input id="eg-parent" class="sl-input" value="Native Sequence" /></div>
          <div class="sl-field"><label for="eg-origin">Origin URL</label><input id="eg-origin" class="sl-input mono" value="https://labs.nativesequence.com" /></div>
          <div class="sl-field"><label for="eg-path">Route Path</label><input id="eg-path" class="sl-input mono" value="/experiments/aperture-caustics/" /></div>
          <div class="sl-field">
            <label for="eg-kind">Primary Entity @type</label>
            <select id="eg-kind" class="sl-select">
              <option value="SoftwareApplication" selected>SoftwareApplication</option>
              <option value="TechArticle">TechArticle</option>
              <option value="ResearchOrganization">ResearchOrganization Only</option>
            </select>
          </div>
          <div class="sl-field"><label for="eg-maturity">Maturity / Version</label><input id="eg-maturity" class="sl-input" value="Working Prototype" /></div>
        </div>
        <div class="sl-field"><label for="eg-title">Entity Title</label><input id="eg-title" class="sl-input" value="Aperture Caustics & Volumetric Light Field" /></div>
        <div class="sl-field"><label for="eg-desc">Entity Description</label><input id="eg-desc" class="sl-input" value="Interactive WebGPU + Canvas2D optical caustic simulation." /></div>
        <div class="sl-actions-row">
          <button type="button" id="eg-generate-btn" class="sl-btn">Compose JSON-LD @graph</button>
          <button type="button" id="eg-copy-btn" class="sl-btn sl-btn-secondary">Copy JSON-LD</button>
        </div>
        <p id="eg-status" class="mono" style="font-size:0.74rem;color:var(--sl-verdigris-light);margin:0;min-height:1.1em;"></p>
      </div>
      <div class="sl-card">
        <span class="sl-card-code">GENERATED SCHEMA.ORG JSON-LD</span>
        <pre id="eg-output" style="margin:0;">${escapeHtml(sample)}</pre>
      </div>
    </div>`;
  } else {
    const sample = compileEpistemicBrief({
      title: 'WebGPU Product Configurator Spike',
      maturity: 'Research Exploration',
      verifiedFacts: 'Current catalog renders 180 static PNG assets.\nMobile traffic accounts for majority of visitor sessions.',
      openHypothesis: 'A single-pass analytical WGSL shader with Canvas2D parity can replace 180 static views under 60 KB gzipped.',
      fallbackPlan: 'Automatic Canvas2D vector parity and static poster frame when navigator.gpu is unavailable.',
      explicitNonGoals: 'No server-side rendering cluster.\nNo unverified performance claims from emulated Linux browsers.',
    });
    toolHtml = `
    <div id="utility-brief-root" data-utility="epistemic-brief-generator" class="sl-split-workbench">
      <div class="sl-card">
        <span class="sl-card-code">EPISTEMIC BRIEF INPUTS</span>
        <div class="sl-form-grid">
          <div class="sl-field"><label for="eb-title">Initiative Title</label><input id="eb-title" class="sl-input" value="WebGPU Product Configurator Spike" /></div>
          <div class="sl-field">
            <label for="eb-maturity">Declared Maturity</label>
            <select id="eb-maturity" class="sl-select">
              <option value="Research Exploration" selected>Research Exploration</option>
              <option value="Working Prototype">Working Prototype</option>
              <option value="Active Build">Active Build</option>
              <option value="Production Standard">Production Standard</option>
            </select>
          </div>
        </div>
        <div class="sl-field"><label for="eb-facts">Verified Baseline Facts (one per line)</label><textarea id="eb-facts" class="sl-textarea">Current catalog renders 180 static PNG assets.
Mobile traffic accounts for majority of visitor sessions.</textarea></div>
        <div class="sl-field"><label for="eb-hyp">Falsifiable Hypothesis</label><textarea id="eb-hyp" class="sl-textarea">A single-pass analytical WGSL shader with Canvas2D parity can replace 180 static views under 60 KB gzipped.</textarea></div>
        <div class="sl-field"><label for="eb-fallback">Graceful Fallback Plan</label><textarea id="eb-fallback" class="sl-textarea">Automatic Canvas2D vector parity and static poster frame when navigator.gpu is unavailable.</textarea></div>
        <div class="sl-field"><label for="eb-nongoals">Explicit Non-Goals (one per line)</label><textarea id="eb-nongoals" class="sl-textarea">No server-side rendering cluster.
No unverified performance claims from emulated Linux browsers.</textarea></div>
        <div class="sl-actions-row">
          <button type="button" id="eb-compile-btn" class="sl-btn">Compile Brief</button>
          <button type="button" id="eb-copy-md-btn" class="sl-btn sl-btn-secondary">Copy Markdown</button>
        </div>
        <p id="eb-status" class="mono" style="font-size:0.74rem;color:var(--sl-verdigris-light);margin:0;min-height:1.1em;"></p>
      </div>
      <div class="sl-card">
        <span class="sl-card-code">COMPILED MARKDOWN OUTPUT</span>
        <pre id="eb-md-output" style="margin:0;">${escapeHtml(sample.markdown)}</pre>
      </div>
    </div>`;
  }

  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow">
        <span>${escapeHtml(product.code)}</span>
        <span>·</span>
        <span>${escapeHtml(product.executionLabel)}</span>
        ${renderMaturityBadge(product.maturity)}
      </div>
      <h1>${escapeHtml(product.title)}</h1>
      <p class="sl-lead">${escapeHtml(product.subtitle)}</p>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      ${toolHtml}
      <div class="sl-grid-2" style="margin-top:2rem;">
        <div class="sl-card">
          <span class="sl-card-code">PROBLEM SOLVED</span>
          <p style="margin:0;">${escapeHtml(product.problemSolved)}</p>
        </div>
        <div class="sl-card">
          <span class="sl-card-code">ARCHITECTURE &amp; DISTRIBUTION</span>
          <p style="margin:0;">${escapeHtml(product.architectureNotes)} · <strong>Distribution:</strong> ${escapeHtml(product.targetDistribution)}</p>
        </div>
      </div>
    </div>
  </section>`;
}

export function renderNotesIndexPage(meta: PageMeta): string {
  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow"><span>Pillar 04</span><span>·</span><span>Applied R&amp;D Notebooks &amp; Benchmarks</span></div>
      <h1>Applied R&amp;D Notebooks</h1>
      <p class="sl-lead">
        Substantive engineering essays documenting how Sequence Labs builds resilient WebGPU graphics, deterministic-first generative UI, Universal Discovery systems, and hype-free technology evaluations.
      </p>
      <div class="sl-actions-row" style="margin-top:1.1rem;">
        <a class="sl-btn" href="/benchmarks/">Open Live Client Benchmark Suite →</a>
      </div>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <div class="sl-grid-2">
        ${RESEARCH_NOTES.map(
          (note) => `
          <article class="sl-card">
            <div class="sl-card-head">
              <span class="sl-card-code">${escapeHtml(note.code)} · ${escapeHtml(note.publishedLabel)} · ${escapeHtml(note.readTime)}</span>
              ${renderMaturityBadge(note.maturity)}
            </div>
            <h2 style="font-size:var(--sl-text-xl);"><a href="/notes/${note.slug}/" style="color:inherit;text-decoration:none;">${escapeHtml(note.title)}</a></h2>
            <p style="font-size:var(--sl-text-sm);color:var(--sl-ink-muted);">${escapeHtml(note.abstract)}</p>
            <div class="sl-card-footer">
              <span class="mono" style="font-size:0.74rem;">${escapeHtml(note.category)}</span>
              <a class="sl-btn sl-btn-secondary sl-btn-sm" href="/notes/${note.slug}/">Read Full Note →</a>
            </div>
          </article>`,
        ).join('')}
      </div>
    </div>
  </section>`;
}

export function renderNoteDetailPage(meta: PageMeta, note: ResearchNoteSpec): string {
  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow">
        <span>${escapeHtml(note.code)}</span>
        <span>·</span>
        <span>${escapeHtml(note.category)}</span>
        <span>·</span>
        <span>${escapeHtml(note.readTime)}</span>
        ${renderMaturityBadge(note.maturity)}
      </div>
      <h1>${escapeHtml(note.title)}</h1>
      <p class="sl-lead">${escapeHtml(note.subtitle)}</p>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <article class="sl-prose">
        <div class="sl-callout">
          <div class="sl-callout-label">Epistemic Scope &amp; Verification Boundary</div>
          <p style="margin:0;font-size:var(--sl-text-sm);">${escapeHtml(note.epistemicNote)}</p>
        </div>

        <p style="font-size:var(--sl-text-lg);color:var(--sl-ink);margin-top:1.5rem;">${escapeHtml(note.abstract)}</p>

        ${note.sections
          .map(
            (sec) => `
            <h2>${escapeHtml(sec.heading)}</h2>
            ${sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
            ${
              sec.callout
                ? `<div class="sl-callout"><div class="sl-callout-label">${escapeHtml(sec.callout.label)}</div><p style="margin:0;font-size:var(--sl-text-sm);">${escapeHtml(sec.callout.text)}</p></div>`
                : ''
            }
            ${
              sec.codeBlock
                ? `<figure style="margin:1.25rem 0;"><figcaption class="mono" style="font-size:0.75rem;color:var(--sl-ink-muted);margin-bottom:0.35rem;">${escapeHtml(sec.codeBlock.caption)}</figcaption><pre><code>${escapeHtml(sec.codeBlock.code)}</code></pre></figure>`
                : ''
            }`,
          )
          .join('')}

        <div style="margin-top:2.5rem;padding-top:1.25rem;border-top:1px solid var(--sl-hairline-light);">
          <span class="sl-card-code">RELATED INSTRUMENTS &amp; SANDBOXES</span>
          <div class="sl-actions-row" style="margin-top:0.75rem;">
            ${note.relatedRoutes.map((r) => `<a class="sl-btn sl-btn-secondary sl-btn-sm" href="${r.href}">${escapeHtml(r.label)} →</a>`).join('')}
          </div>
        </div>
      </article>
    </div>
  </section>`;
}

export function renderBenchmarksPage(meta: PageMeta): string {
  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow">
        <span>Pillar 04B</span>
        <span>·</span>
        <span>User-Triggered Browser Profiler</span>
        ${renderMaturityBadge('Working Prototype')}
      </div>
      <h1>Live Client Hardware &amp; Capability Benchmark Suite</h1>
      <p class="sl-lead">
        Zero pre-populated or fabricated benchmark scores. Trigger the suite below to measure your own active browser session across WebGPU adapter limits, Canvas2D frame pacing, Web Worker compute throughput, local-first storage APIs, and accessibility media features.
      </p>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container" id="benchmarks-root" data-benchmarks="suite">
      <div class="sl-card" style="margin-bottom:1.5rem;">
        <div class="sl-card-head">
          <span class="sl-card-code">METHODOLOGY &amp; CAVEATS</span>
          <span class="sl-badge">No Pre-Run Synthetic Numbers</span>
        </div>
        <p style="font-size:var(--sl-text-sm);color:var(--sl-ink-muted);">
          Measurements run locally inside your browser tab on demand. Browser timer clamping, power-saving states, display refresh rates, and virtualized/headless GPU drivers directly impact timings—do not extrapolate Linux VM runs to physical iOS/Android GPUs.
        </p>
        <div class="sl-actions-row">
          <button type="button" id="bench-run-btn" class="sl-btn">Run Live Client Benchmark Suite</button>
          <button type="button" id="bench-download-btn" class="sl-btn sl-btn-secondary" disabled>Export JSON Capability Report</button>
        </div>
        <p id="bench-status" class="mono" style="font-size:0.78rem;color:var(--sl-ochre-light);margin:0;">Status: Idle — awaiting user trigger. No measurements recorded yet.</p>
      </div>

      <div id="bench-results-grid" class="sl-grid-2">
        <div class="sl-card">
          <span class="sl-card-code">AWAITING EXECUTION</span>
          <p style="margin:0;color:var(--sl-ink-muted);">Press <strong>Run Live Client Benchmark Suite</strong> to probe WebGPU, Canvas2D raster pacing, Web Worker throughput, local-first storage, and display media queries.</p>
        </div>
      </div>

      <pre id="bench-json-preview" hidden></pre>
    </div>
  </section>`;
}

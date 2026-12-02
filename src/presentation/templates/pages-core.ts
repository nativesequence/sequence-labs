import { CREATIVE_DIRECTIONS } from '../../content/directions.js';
import { EXPERIMENTS, HERO_INSTRUMENT_SPEC } from '../../content/experiments.js';
import { RESEARCH_NOTES } from '../../content/notes.js';
import { PRODUCTS } from '../../content/products.js';
import { SANDBOXES } from '../../content/sandboxes.js';
import { MATURITY_DEFINITIONS, SITE_IDENTITY } from '../../content/site.js';
import { SPRINT_SHAPES } from '../../content/studio.js';
import type { CreativeDirectionSpec, ExperimentSpec, PageMeta } from '../../content/types.js';
import { escapeHtml, renderBreadcrumbs, renderInstrumentViewport, renderMaturityBadge } from './layout.js';

export function renderHomePage(): string {
  const heroControls = HERO_INSTRUMENT_SPEC.parameters
    .map(
      (p) => `
      <div class="sl-param-row">
        <div class="sl-param-label">
          <label for="hero-${p.key}">${escapeHtml(p.label)} (${escapeHtml(p.unit)})</label>
          <span class="sl-param-val" data-param-readout="${p.key}">${p.defaultValue}</span>
        </div>
        <input
          id="hero-${p.key}"
          class="sl-range"
          type="range"
          min="${p.min}"
          max="${p.max}"
          step="${p.step}"
          value="${p.defaultValue}"
          data-param-input="${p.key}"
          aria-label="${escapeHtml(p.label)}"
        />
      </div>`,
    )
    .join('');

  const experimentCards = EXPERIMENTS.map(
    (exp) => `
    <article class="sl-card">
      <div class="sl-card-head">
        <span class="sl-card-code">${escapeHtml(exp.code)} · ${escapeHtml(exp.domain)}</span>
        ${renderMaturityBadge(exp.maturity)}
      </div>
      <h3><a href="/experiments/${exp.slug}/" style="color:inherit;text-decoration:none;">${escapeHtml(exp.title)}</a></h3>
      <p style="font-size:var(--sl-text-sm);color:var(--sl-ink-muted);">${escapeHtml(exp.subtitle)}</p>
      <div class="sl-card-footer">
        <span class="mono" style="font-size:0.72rem;color:var(--sl-ink-muted);">WebGPU + Canvas2D</span>
        <a class="sl-btn sl-btn-secondary sl-btn-sm" href="/experiments/${exp.slug}/">Open Instrument →</a>
      </div>
    </article>`,
  ).join('');

  const sandboxCards = SANDBOXES.map(
    (sbx) => `
    <article class="sl-card">
      <div class="sl-card-head">
        <span class="sl-card-code">${escapeHtml(sbx.code)}</span>
        ${renderMaturityBadge(sbx.maturity)}
      </div>
      <h3><a href="/sandboxes/${sbx.slug}/" style="color:inherit;text-decoration:none;">${escapeHtml(sbx.title)}</a></h3>
      <p style="font-size:var(--sl-text-sm);color:var(--sl-bone-muted);">${escapeHtml(sbx.subtitle)}</p>
      <div class="sl-card-footer">
        <span class="mono" style="font-size:0.72rem;color:var(--sl-brass-dark);">${escapeHtml(sbx.executionLabel)}</span>
        <a class="sl-btn sl-btn-secondary sl-btn-sm" href="/sandboxes/${sbx.slug}/">Launch →</a>
      </div>
    </article>`,
  ).join('');

  const productCards = PRODUCTS.map(
    (prd) => `
    <article class="sl-card">
      <div class="sl-card-head">
        <span class="sl-card-code">${escapeHtml(prd.code)} · ${escapeHtml(prd.category)}</span>
        ${renderMaturityBadge(prd.maturity)}
      </div>
      <h3><a href="/products/${prd.slug}/" style="color:inherit;text-decoration:none;">${escapeHtml(prd.title)}</a></h3>
      <p style="font-size:var(--sl-text-sm);color:var(--sl-ink-muted);">${escapeHtml(prd.subtitle)}</p>
      <div class="sl-card-footer">
        <span class="mono" style="font-size:0.72rem;color:var(--sl-verdigris-light);">Runnable In-Browser</span>
        <a class="sl-btn sl-btn-secondary sl-btn-sm" href="/products/${prd.slug}/">Open Utility →</a>
      </div>
    </article>`,
  ).join('');

  const noteCards = RESEARCH_NOTES.map(
    (n) => `
    <article class="sl-card">
      <div class="sl-card-head">
        <span class="sl-card-code">${escapeHtml(n.code)} · ${escapeHtml(n.readTime)}</span>
        ${renderMaturityBadge(n.maturity)}
      </div>
      <h3><a href="/notes/${n.slug}/" style="color:inherit;text-decoration:none;">${escapeHtml(n.title)}</a></h3>
      <p style="font-size:var(--sl-text-sm);color:var(--sl-ink-muted);">${escapeHtml(n.subtitle)}</p>
      <div class="sl-card-footer">
        <span class="mono" style="font-size:0.72rem;color:var(--sl-ink-muted);">${escapeHtml(n.category)}</span>
        <a class="sl-btn sl-btn-secondary sl-btn-sm" href="/notes/${n.slug}/">Read Note →</a>
      </div>
    </article>`,
  ).join('');

  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      <div class="sl-split-workbench">
        <div>
          <div class="sl-eyebrow">
            <span>Native Sequence Applied R&amp;D Arm</span>
            <span>·</span>
            <span>Atlanta, Georgia</span>
            ${renderMaturityBadge('Working Prototype')}
          </div>
          <h1>Where the Adjacent Possible becomes runnable software.</h1>
          <p class="sl-lead">
            <strong>Sequence Labs</strong> is the standalone experimentation studio, product incubator, and commercial innovation laboratory of <strong>Native Sequence</strong>. Rather than pitching frontier capabilities with decks, we prove them through live WebGPU instruments, deterministic AI workflow sandboxes, working utilities, and verifiable engineering notebooks.
          </p>
          <div class="sl-actions-row" style="margin-top:1.35rem;">
            <a class="sl-btn" href="/experiments/">Explore Computational Lab</a>
            <a class="sl-btn sl-btn-secondary" href="/sandboxes/">Launch AI &amp; Discovery Sandboxes</a>
            <a class="sl-btn sl-btn-secondary" href="/studio/">Commission an R&amp;D Sprint</a>
          </div>
          <div class="sl-metric-strip" style="margin-top:1.75rem;">
            <div class="sl-metric-box">
              <span class="k">01 · Graphics Lab</span>
              <span class="v">4 WGSL + 2D</span>
            </div>
            <div class="sl-metric-box">
              <span class="k">02 · Live Sandboxes</span>
              <span class="v">3 Zero-API</span>
            </div>
            <div class="sl-metric-box">
              <span class="k">03 · Shipped Utilities</span>
              <span class="v">3 Runnable</span>
            </div>
            <div class="sl-metric-box">
              <span class="k">04 · R&amp;D Notes</span>
              <span class="v">4 + Bench</span>
            </div>
          </div>
        </div>

        <div data-instrument-controller="${HERO_INSTRUMENT_SPEC.instrumentId}">
          ${renderInstrumentViewport({
            instrumentId: HERO_INSTRUMENT_SPEC.instrumentId,
            code: HERO_INSTRUMENT_SPEC.code,
            title: HERO_INSTRUMENT_SPEC.title,
            seed: HERO_INSTRUMENT_SPEC.defaultSeed,
            compact: false,
            ariaLabel: 'Interactive Harmonic Observatory Field optical interference instrument responding to pointer and harmonic controls',
          })}
          <div class="sl-control-panel" style="margin-top:0.85rem;">
            <div class="sl-card-head">
              <span class="sl-card-code">LIVE BENCH CONTROLS · POINTER OR ARROW KEYS</span>
              <button type="button" class="sl-btn sl-btn-secondary sl-btn-sm" data-param-reset>Reset</button>
            </div>
            ${heroControls}
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <div class="sl-eyebrow"><span>Pillar 01</span><span>·</span><span>Computational, WebGPU, Spatial &amp; Generative UI Lab</span></div>
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:1rem;margin-bottom:1.5rem;">
        <div>
          <h2>Mathematical instruments built with graceful parity.</h2>
          <p class="sl-lead">Four original interactive studies authored in 16-byte-aligned WGSL shaders with bespoke Canvas2D parity, URL-shareable deterministic seeds, and Authored Stillness at t = 0.</p>
        </div>
        <a class="sl-btn sl-btn-secondary" href="/experiments/">View All 4 Experiments →</a>
      </div>
      <div class="sl-grid-2">
        ${experimentCards}
      </div>
    </div>
  </section>

  <section class="chamber-dark section-pad">
    <div class="sl-container">
      <div class="sl-eyebrow"><span>Pillar 02</span><span>·</span><span>Deterministic AI, Agentic Workflows &amp; Discovery Sandboxes</span></div>
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:1rem;margin-bottom:1.5rem;">
        <div>
          <h2>Inspectable software, zero disguised LLM calls.</h2>
          <p class="sl-lead">Every sandbox runs deterministically in your browser at zero latency and zero API cost—exposing the exact state transitions, failure modes, and schema checks that govern reliable AI systems.</p>
        </div>
        <a class="sl-btn sl-btn-secondary" href="/sandboxes/">Open Sandbox Suite →</a>
      </div>
      <div class="sl-grid-3">
        ${sandboxCards}
      </div>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <div class="sl-eyebrow"><span>Pillar 03</span><span>·</span><span>In-House Products, Shipped Utilities &amp; Incubator Architecture</span></div>
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:1rem;margin-bottom:1.5rem;">
        <div>
          <h2>Working micro-utilities today; honest incubator architecture for tomorrow.</h2>
          <p class="sl-lead">No fabricated startups or invented logos. Operate three real engineering utilities shipped directly inside Sequence Labs and inspect our transparent venture staging pipeline.</p>
        </div>
        <a class="sl-btn sl-btn-secondary" href="/products/">Inspect Products &amp; Pipeline →</a>
      </div>
      <div class="sl-grid-3">
        ${productCards}
      </div>
    </div>
  </section>

  <section class="chamber-tinted section-pad">
    <div class="sl-container">
      <div class="sl-eyebrow"><span>Pillar 04</span><span>·</span><span>Applied R&amp;D Notebooks &amp; Honest Device Benchmarks</span></div>
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:1rem;margin-bottom:1.5rem;">
        <div>
          <h2>Rigorous technical field notes &amp; real-time client profiling.</h2>
          <p class="sl-lead">Substantive engineering essays separated cleanly from marketing hype, paired with an honest user-triggered browser capability profiler.</p>
        </div>
        <div class="sl-actions-row">
          <a class="sl-btn sl-btn-secondary" href="/notes/">All Field Notes →</a>
          <a class="sl-btn" href="/benchmarks/">Run Client Benchmark Suite →</a>
        </div>
      </div>
      <div class="sl-grid-2">
        ${noteCards}
      </div>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <div class="sl-eyebrow"><span>Pillar 05</span><span>·</span><span>Commercial Innovation Studio &amp; Native Sequence Bridge</span></div>
      <div class="sl-grid-2" style="align-items:start;">
        <div>
          <h2>De-risk frontier bets in weeks, then scale with Native Sequence.</h2>
          <p>
            Sequence Labs partners with CTOs, founders, product teams, and cultural institutions on time-boxed feasibility sprints, working frontier prototypes, and governed agentic workflow builds.
          </p>
          <p>
            When a validated prototype is ready to scale into market presence, parent agency <strong>Native Sequence</strong> (${escapeHtml(SITE_IDENTITY.parentCompany.location)}) brings all seven integrated practices: ${SITE_IDENTITY.parentCompany.practices.join(', ')}.
          </p>
          <div class="sl-actions-row" style="margin-top:1.1rem;">
            <a class="sl-btn" href="/studio/">View Engagement Shapes</a>
            <a class="sl-btn sl-btn-secondary" href="/directions/">Inspect Creative Exploration (${CREATIVE_DIRECTIONS.length} Directions)</a>
          </div>
        </div>
        <div class="sl-card">
          <div class="sl-card-head">
            <span class="sl-card-code">EPISTEMIC MATURITY SYSTEM</span>
            ${renderMaturityBadge('Production Standard')}
          </div>
          <p style="font-size:var(--sl-text-sm);color:var(--sl-ink-muted);margin-bottom:0.5rem;">
            Every artifact in Sequence Labs carries an explicit maturity classification:
          </p>
          ${MATURITY_DEFINITIONS.map(
            (m) => `
            <div style="padding-top:0.55rem;border-top:1px solid var(--sl-hairline-light);">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.2rem;">
                <strong class="mono" style="font-size:0.78rem;">${m.code} · ${escapeHtml(m.status)}</strong>
              </div>
              <p style="font-size:0.84rem;color:var(--sl-ink-muted);margin:0;">${escapeHtml(m.description)}</p>
            </div>`,
          ).join('')}
        </div>
      </div>

      <div class="sl-grid-4" style="margin-top:1.75rem;">
        ${SPRINT_SHAPES.map(
          (s) => `
          <article class="sl-card">
            <div class="sl-card-head">
              <span class="sl-card-code">${escapeHtml(s.code)}</span>
              <span class="mono" style="font-size:0.72rem;color:var(--sl-ochre-light);">${escapeHtml(s.duration)}</span>
            </div>
            <h3 style="font-size:var(--sl-text-base);">${escapeHtml(s.title)}</h3>
            <p style="font-size:0.84rem;color:var(--sl-ink-muted);margin:0;">${escapeHtml(s.objective)}</p>
          </article>`,
        ).join('')}
      </div>
    </div>
  </section>`;
}

export function renderExperimentsIndexPage(meta: PageMeta): string {
  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow"><span>Pillar 01</span><span>·</span><span>WebGPU WGSL + Canvas2D Parity</span></div>
      <h1>Computational &amp; Generative UI Lab</h1>
      <p class="sl-lead">
        Four original interactive instruments exploring geometric optics, acoustic wave topology, incompressible curl-flow emergence, and deterministic parametric layout systems. Every instrument degrades gracefully across WebGPU, Canvas2D, and static CSS.
      </p>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <div class="sl-grid-2">
        ${EXPERIMENTS.map(
          (exp) => `
          <article class="sl-card">
            <div class="sl-card-head">
              <span class="sl-card-code">${escapeHtml(exp.code)} · ${escapeHtml(exp.domain)}</span>
              ${renderMaturityBadge(exp.maturity)}
            </div>
            <h2><a href="/experiments/${exp.slug}/" style="color:inherit;text-decoration:none;font-size:var(--sl-text-xl);">${escapeHtml(exp.title)}</a></h2>
            <p style="color:var(--sl-ink-muted);">${escapeHtml(exp.summary)}</p>
            <div class="sl-equation">${escapeHtml(exp.equationDisplay)}</div>
            <div class="sl-card-footer">
              <span class="mono" style="font-size:0.74rem;">${exp.parameters.length} Live Parameters · ${exp.presets.length} Presets · Seed #${exp.defaultSeed}</span>
              <a class="sl-btn sl-btn-sm" href="/experiments/${exp.slug}/">Launch Workbench →</a>
            </div>
          </article>`,
        ).join('')}
      </div>
    </div>
  </section>`;
}

export function renderExperimentDetailPage(meta: PageMeta, exp: ExperimentSpec): string {
  const sliders = exp.parameters
    .map(
      (p) => `
      <div class="sl-param-row">
        <div class="sl-param-label">
          <label for="param-${p.key}">${escapeHtml(p.label)} (${escapeHtml(p.unit)})</label>
          <span class="sl-param-val" data-param-readout="${p.key}">${p.defaultValue}</span>
        </div>
        <input
          id="param-${p.key}"
          class="sl-range"
          type="range"
          min="${p.min}"
          max="${p.max}"
          step="${p.step}"
          value="${p.defaultValue}"
          data-param-input="${p.key}"
        />
        <span style="font-size:0.75rem;color:var(--sl-bone-muted);">${escapeHtml(p.description)}</span>
      </div>`,
    )
    .join('');

  const presets = exp.presets
    .map(
      (preset) =>
        `<button type="button" class="sl-btn sl-btn-secondary sl-btn-sm" data-preset-id="${escapeHtml(preset.id)}">${escapeHtml(preset.label)}</button>`,
    )
    .join('');

  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow">
        <span>${escapeHtml(exp.code)}</span>
        <span>·</span>
        <span>${escapeHtml(exp.domain)}</span>
        ${renderMaturityBadge(exp.maturity)}
      </div>
      <h1>${escapeHtml(exp.title)}</h1>
      <p class="sl-lead">${escapeHtml(exp.subtitle)}</p>

      <div class="sl-split-workbench" style="margin-top:1.75rem;" data-instrument-controller="${exp.instrumentId}" data-experiment-slug="${exp.slug}">
        <div>
          ${renderInstrumentViewport({
            instrumentId: exp.instrumentId,
            code: exp.code,
            title: exp.title,
            seed: exp.defaultSeed,
            ariaLabel: `${exp.title} interactive computational canvas. Use pointer or arrow keys to move the focal coordinate.`,
          })}
          <div class="sl-equation" style="margin-top:0.85rem;">${escapeHtml(exp.equationDisplay)}</div>
        </div>

        <div class="sl-control-panel">
          <div class="sl-card-head">
            <span class="sl-card-code">PARAMETER BENCH</span>
            <span class="mono" style="font-size:0.74rem;color:var(--sl-brass-dark);">Seed #<span data-seed-display>${exp.defaultSeed}</span></span>
          </div>

          <div>
            <div class="mono" style="font-size:0.7rem;text-transform:uppercase;color:var(--sl-bone-muted);margin-bottom:0.45rem;">Calibrated Presets</div>
            <div class="sl-preset-row">${presets}</div>
          </div>

          ${sliders}

          <div class="sl-actions-row" style="padding-top:0.65rem;border-top:1px solid var(--sl-hairline-dark);">
            <button type="button" class="sl-btn sl-btn-sm" data-copy-seed-link>Copy Seed / Link</button>
            <button type="button" class="sl-btn sl-btn-secondary sl-btn-sm" data-randomize-seed>New Seed</button>
            <button type="button" class="sl-btn sl-btn-secondary sl-btn-sm" data-param-reset>Reset</button>
          </div>
          <p class="mono" data-seed-status style="font-size:0.72rem;color:var(--sl-verdigris-dark);margin:0;min-height:1.1em;"></p>
        </div>
      </div>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <div class="sl-grid-2">
        <div class="sl-card">
          <span class="sl-card-code">01 · HYPOTHESIS</span>
          <h3>Why we built this instrument</h3>
          <p>${escapeHtml(exp.hypothesis)}</p>
          <span class="sl-card-code" style="margin-top:0.5rem;">02 · MATHEMATICAL LAW</span>
          <p style="margin-bottom:0;">${escapeHtml(exp.mathematicalLaw)}</p>
        </div>
        <div class="sl-card">
          <span class="sl-card-code">03 · PERFORMANCE &amp; FALLBACK ENGINEERING</span>
          <p>${escapeHtml(exp.performanceNotes)}</p>
          <span class="sl-card-code" style="margin-top:0.5rem;">04 · COMMERCIAL APPLICATIONS</span>
          <ul class="sl-list">
            ${exp.commercialApplications.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
          </ul>
          <div class="sl-card-footer">
            <a class="sl-btn sl-btn-sm" href="/collaborate/?experiment=${encodeURIComponent(exp.slug)}&amp;sprint=working-frontier-prototype">Scope a Prototype From This Study →</a>
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

export function renderDirectionsIndexPage(meta: PageMeta): string {
  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow"><span>Phase 1 Creative Exploration</span><span>·</span><span>4 Distinct Visual Systems</span></div>
      <h1>Sub-Brand Creative Exploration Archive</h1>
      <p class="sl-lead">
        Before committing to the final Sequence Labs production design system, we conceived, prototyped, and critically scored four genuinely distinct visual and computational directions—preserving all four live in this gallery.
      </p>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <div class="sl-grid-2">
        ${CREATIVE_DIRECTIONS.map(
          (dir) => `
          <article class="sl-card">
            <div class="sl-card-head">
              <span class="sl-card-code">${escapeHtml(dir.code)}</span>
              <span class="sl-badge ${dir.status === 'Selected Production Synthesis' ? 'sl-badge-standard' : ''}">${escapeHtml(dir.status)}</span>
            </div>
            <h2><a href="/directions/${dir.slug}/" style="color:inherit;text-decoration:none;font-size:var(--sl-text-xl);">${escapeHtml(dir.name)}</a></h2>
            <p style="font-size:var(--sl-text-sm);color:var(--sl-ink-muted);">${escapeHtml(dir.thesis)}</p>
            <div style="display:flex;gap:0.35rem;flex-wrap:wrap;">
              ${dir.palette
                .slice(0, 5)
                .map(
                  (sw) =>
                    `<span title="${escapeHtml(sw.name)} (${sw.hex})" style="display:inline-block;width:28px;height:20px;border:1px solid rgba(0,0,0,0.2);background:${sw.hex};"></span>`,
                )
                .join('')}
            </div>
            <div class="sl-card-footer">
              <span class="mono" style="font-size:0.74rem;">Legibility ${dir.scores.legibility}/10 · Originality ${dir.scores.originality}/10</span>
              <a class="sl-btn sl-btn-secondary sl-btn-sm" href="/directions/${dir.slug}/">Inspect Direction →</a>
            </div>
          </article>`,
        ).join('')}
      </div>

      <div class="sl-table-wrap" style="margin-top:2rem;">
        <table class="sl-table">
          <thead>
            <tr>
              <th>Direction</th>
              <th>Status</th>
              <th>Originality</th>
              <th>Legibility</th>
              <th>Interactive Utility</th>
              <th>Mobile</th>
              <th>Native Sequence Kinship</th>
            </tr>
          </thead>
          <tbody>
            ${CREATIVE_DIRECTIONS.map(
              (d) => `
              <tr>
                <td><a href="/directions/${d.slug}/"><strong>${escapeHtml(d.name)}</strong></a></td>
                <td class="mono" style="font-size:0.76rem;">${escapeHtml(d.status)}</td>
                <td class="mono">${d.scores.originality}</td>
                <td class="mono">${d.scores.legibility}</td>
                <td class="mono">${d.scores.interactiveUtility}</td>
                <td class="mono">${d.scores.mobileErgonomics}</td>
                <td class="mono">${d.scores.parentKinship}</td>
              </tr>`,
            ).join('')}
          </tbody>
        </table>
      </div>
    </div>
  </section>`;
}

export function renderDirectionDetailPage(meta: PageMeta, dir: CreativeDirectionSpec): string {
  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow">
        <span>${escapeHtml(dir.code)}</span>
        <span>·</span>
        <span>${escapeHtml(dir.status)}</span>
      </div>
      <h1>${escapeHtml(dir.name)}</h1>
      <p class="sl-lead">${escapeHtml(dir.thesis)}</p>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <div class="sl-card sl-dir-demo-${dir.slug}" style="padding:1.75rem;margin-bottom:2rem;">
        <div class="sl-eyebrow"><span>Live Interactive Surface Specimen</span><span>·</span><span>${escapeHtml(dir.code)}</span></div>
        ${renderInstrumentViewport({
          instrumentId: dir.instrumentId,
          code: dir.code,
          title: dir.name,
          seed: 4201,
          compact: true,
          ariaLabel: `Interactive canvas specimen for creative direction ${dir.name}`,
        })}
        <p style="margin-top:1rem;margin-bottom:0;font-size:var(--sl-text-sm);">
          <strong>Typography Register:</strong> ${escapeHtml(dir.typographyRegister)}<br />
          <strong>Motion Philosophy:</strong> ${escapeHtml(dir.motionPhilosophy)}
        </p>
      </div>

      <h2 style="font-size:var(--sl-text-xl);">Material Palette</h2>
      <div class="sl-swatch-grid" style="margin-bottom:2rem;">
        ${dir.palette
          .map(
            (sw) => `
            <div class="sl-swatch">
              <div class="sl-swatch-chip" style="background:${sw.hex};"></div>
              <div class="sl-swatch-meta">
                <strong>${escapeHtml(sw.name)}</strong>
                <span class="mono">${escapeHtml(sw.hex)}</span>
                <div style="color:var(--sl-ink-muted);margin-top:0.2rem;">${escapeHtml(sw.role)}</div>
              </div>
            </div>`,
          )
          .join('')}
      </div>

      <div class="sl-grid-2">
        <div class="sl-card">
          <span class="sl-card-code">CRITICAL EVALUATION · STRENGTHS</span>
          <ul class="sl-list">
            ${dir.strengths.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
          </ul>
        </div>
        <div class="sl-card">
          <span class="sl-card-code">CRITICAL EVALUATION · TRADEOFFS</span>
          <ul class="sl-list">
            ${dir.tradeoffs.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}
          </ul>
        </div>
      </div>
    </div>
  </section>`;
}

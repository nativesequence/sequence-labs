import { CREATIVE_DIRECTIONS } from '../../content/directions.js';
import { EXPERIMENTS } from '../../content/experiments.js';
import { RESEARCH_NOTES } from '../../content/notes.js';
import { PRODUCTS } from '../../content/products.js';
import { SANDBOXES } from '../../content/sandboxes.js';
import { SITE_IDENTITY } from '../../content/site.js';
import { SPRINT_SHAPES } from '../../content/studio.js';
import type { PageMeta } from '../../content/types.js';
import { ISOLATION_GUARDRAILS, type SiteProfile } from '../../infrastructure/env.js';
import { escapeHtml, renderBreadcrumbs, renderMaturityBadge } from './layout.js';

export function renderStudioPage(meta: PageMeta): string {
  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow"><span>Pillar 05</span><span>·</span><span>Commercial Innovation Studio</span></div>
      <h1>Time-Boxed Applied R&amp;D &amp; Frontier Prototyping Sprints</h1>
      <p class="sl-lead">
        Sequence Labs works directly with CTOs, founders, product executives, and cultural/research institutions to test frontier bets with real software before committing multi-quarter budgets.
      </p>
      <div class="sl-actions-row" style="margin-top:1.25rem;">
        <a class="sl-btn" href="/collaborate/">Scope an Engagement →</a>
        <a class="sl-btn sl-btn-secondary" href="/sandboxes/feasibility-matrix/">Run Feasibility Diagnostic First</a>
      </div>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <h2>Four Engagement Shapes</h2>
      <div class="sl-grid-2" style="margin-top:1.25rem;">
        ${SPRINT_SHAPES.map(
          (sprint) => `
          <article class="sl-card">
            <div class="sl-card-head">
              <span class="sl-card-code">${escapeHtml(sprint.code)} · ${escapeHtml(sprint.duration)}</span>
              ${renderMaturityBadge(sprint.maturity)}
            </div>
            <h3 style="font-size:var(--sl-text-xl);font-family:var(--sl-font-display);font-weight:400;">${escapeHtml(sprint.title)}</h3>
            <p class="mono" style="font-size:0.75rem;color:var(--sl-ochre-light);margin:0;">Audience: ${escapeHtml(sprint.audience)}</p>
            <p style="font-size:var(--sl-text-sm);">${escapeHtml(sprint.objective)}</p>
            <div>
              <strong style="font-size:var(--sl-text-sm);">Concrete Deliverables:</strong>
              <ul class="sl-list" style="font-size:var(--sl-text-sm);">
                ${sprint.deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
              </ul>
            </div>
            <p style="font-size:0.84rem;color:var(--sl-ink-muted);"><strong>Exit Criteria:</strong> ${escapeHtml(sprint.exitCriteria)}</p>
            <p style="font-size:0.84rem;color:var(--sl-verdigris-light);margin-bottom:0;"><strong>Parent-Agency Bridge:</strong> ${escapeHtml(sprint.nativeSequenceBridge)}</p>
            <div class="sl-card-footer">
              <a class="sl-btn sl-btn-sm" href="/collaborate/?sprint=${encodeURIComponent(sprint.id)}">Scope ${escapeHtml(sprint.code)} →</a>
            </div>
          </article>`,
        ).join('')}
      </div>
    </div>
  </section>

  <section class="chamber-tinted section-pad">
    <div class="sl-container">
      <div class="sl-eyebrow"><span>Parent Organization Bridge</span><span>·</span><span>Native Sequence (Atlanta, Georgia)</span></div>
      <h2>How Sequence Labs Connects to Native Sequence</h2>
      <div class="sl-grid-2" style="margin-top:1rem;">
        <div class="sl-card">
          <span class="sl-card-code">SEQUENCE LABS · FRONTIER VALIDATION</span>
          <p>De-risks novel computational graphics, local-first software, governed AI workflows, and early product concepts inside isolated, test-driven sprints.</p>
        </div>
        <div class="sl-card">
          <span class="sl-card-code">NATIVE SEQUENCE · FULL-SCALE COMMERCIALIZATION</span>
          <p>Scales validated innovations across seven integrated agency practices founded by Christian Gregory: ${SITE_IDENTITY.parentCompany.practices.join(', ')}.</p>
        </div>
      </div>
    </div>
  </section>`;
}

export function renderCollaboratePage(meta: PageMeta, profile: SiteProfile): string {
  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow">
        <span>Sprint Scoping Intake</span>
        <span>·</span>
        <span>${profile.isStaging ? 'Isolated Staging Dry-Run Endpoint' : 'Production Intake'}</span>
      </div>
      <h1>Collaborate with Sequence Labs</h1>
      <p class="sl-lead">
        Configure an R&amp;D sprint brief—or carry context directly from our Feasibility Matrix or Computational Experiments.
      </p>
      ${
        profile.isStaging
          ? `<div class="sl-callout" style="max-width:74ch;margin-top:1.1rem;">
              <div class="sl-callout-label">Staging Isolation Guarantee (Non-Delivering)</div>
              <p style="margin:0;font-size:var(--sl-text-sm);">This staging form posts strictly to <code>${escapeHtml(profile.inquiryEndpoint)}</code>. It validates payloads and returns a structured dry-run JSON receipt without sending email, contacting <code>hello@nativesequence.com</code>, or writing to production CRMs.</p>
            </div>`
          : ''
      }
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <div class="sl-split-workbench">
        <form id="collaborate-form" class="sl-card" data-inquiry-endpoint="${escapeHtml(profile.inquiryEndpoint)}" novalidate>
          <span class="sl-card-code">SPRINT SCOPING SPECIFICATION</span>
          <div id="collab-prefill-banner" class="sl-callout" hidden>
            <div class="sl-callout-label">Prefilled Context Imported</div>
            <p id="collab-prefill-text" style="margin:0;font-size:var(--sl-text-sm);"></p>
          </div>

          <div class="sl-form-grid">
            <div class="sl-field">
              <label for="inq-name">Your Name *</label>
              <input id="inq-name" name="name" class="sl-input" type="text" required placeholder="e.g., Jordan Ellis" />
            </div>
            <div class="sl-field">
              <label for="inq-email">Work Email *</label>
              <input id="inq-email" name="email" class="sl-input" type="email" required placeholder="name@organization.com" />
            </div>
            <div class="sl-field">
              <label for="inq-org">Organization *</label>
              <input id="inq-org" name="organization" class="sl-input" type="text" required placeholder="Company or Institution" />
            </div>
            <div class="sl-field">
              <label for="inq-sprint">Engagement Shape</label>
              <select id="inq-sprint" name="sprintShape" class="sl-select">
                ${SPRINT_SHAPES.map((s) => `<option value="${s.id}">${escapeHtml(s.code)} · ${escapeHtml(s.title)} (${escapeHtml(s.duration)})</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="sl-field">
            <label for="inq-context">Technical Objective, Constraints &amp; Success Criteria *</label>
            <textarea id="inq-context" name="objective" class="sl-textarea" required placeholder="Describe the frontier question, target browsers/devices, data or privacy constraints, and desired timeline..."></textarea>
          </div>

          <input type="hidden" id="inq-source-context" name="sourceContext" value="" />

          <div class="sl-actions-row">
            <button type="submit" id="inq-submit-btn" class="sl-btn">Submit Staging Dry-Run Brief</button>
            <button type="reset" class="sl-btn sl-btn-secondary">Clear Form</button>
          </div>
          <p id="inq-error" class="sl-status-fail" style="font-size:var(--sl-text-sm);margin:0;min-height:1.1em;"></p>
        </form>

        <div class="sl-card" id="collab-receipt-panel">
          <span class="sl-card-code">ENDPOINT RECEIPT &amp; ISOLATION TELEMETRY</span>
          <p style="font-size:var(--sl-text-sm);color:var(--sl-ink-muted);">
            Target Endpoint: <code>${escapeHtml(profile.inquiryEndpoint)}</code><br />
            Delivery Mode: <strong>${profile.isStaging ? 'Isolated Staging Dry-Run (Zero External Email)' : 'Production'}</strong>
          </p>
          <pre id="collab-receipt-json" style="margin:0;">{
  "status": "awaiting_submission",
  "stagingNonDelivery": ${profile.isStaging}
}</pre>
        </div>
      </div>
    </div>
  </section>`;
}

export function renderReviewDashboardPage(meta: PageMeta, profile: SiteProfile): string {
  const allLinks = [
    { label: 'Home / Flagship Workbench', href: '/' },
    { label: 'Pillar 1 · Experiments Index', href: '/experiments/' },
    ...EXPERIMENTS.map((e) => ({ label: `  ↳ ${e.code} · ${e.title}`, href: `/experiments/${e.slug}/` })),
    { label: 'Pillar 2 · Sandboxes Index', href: '/sandboxes/' },
    ...SANDBOXES.map((s) => ({ label: `  ↳ ${s.code} · ${s.title}`, href: `/sandboxes/${s.slug}/` })),
    { label: 'Pillar 3 · Products & Incubator', href: '/products/' },
    ...PRODUCTS.map((p) => ({ label: `  ↳ ${p.code} · ${p.title}`, href: `/products/${p.slug}/` })),
    { label: 'Pillar 4 · Applied R&D Notes', href: '/notes/' },
    ...RESEARCH_NOTES.map((n) => ({ label: `  ↳ ${n.code} · ${n.title}`, href: `/notes/${n.slug}/` })),
    { label: 'Pillar 4B · Live Client Benchmarks', href: '/benchmarks/' },
    { label: 'Pillar 5 · Innovation Studio', href: '/studio/' },
    { label: 'Pillar 5B · Collaborate / Staging Intake', href: '/collaborate/' },
    { label: 'Creative Exploration Gallery', href: '/directions/' },
    ...CREATIVE_DIRECTIONS.map((d) => ({ label: `  ↳ ${d.code} · ${d.name}`, href: `/directions/${d.slug}/` })),
  ];

  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      ${renderBreadcrumbs(meta)}
      <div class="sl-eyebrow">
        <span>Staging-Only Route</span>
        <span>·</span>
        <span>Automatically Excluded from Production Builds &amp; Sitemaps</span>
      </div>
      <h1>Founder Review &amp; Isolation Verification Dashboard</h1>
      <p class="sl-lead">
        Internal staging inspection console for Christian Gregory and engineering review. Summarizes repository/domain isolation status, maturity distribution, and direct links to every pre-rendered route.
      </p>
    </div>
  </section>

  <section class="chamber-light section-pad">
    <div class="sl-container">
      <div class="sl-metric-strip" style="margin-bottom:1.75rem;">
        <div class="sl-metric-box"><span class="k">Build Environment</span><span class="v">${escapeHtml(profile.env.toUpperCase())}</span></div>
        <div class="sl-metric-box"><span class="k">Indexing Posture</span><span class="v">${escapeHtml(profile.robotsMeta)}</span></div>
        <div class="sl-metric-box"><span class="k">Staging Worker</span><span class="v">${escapeHtml(ISOLATION_GUARDRAILS.stagingWorkerName)}</span></div>
        <div class="sl-metric-box"><span class="k">Inquiry Endpoint</span><span class="v">Dry-Run Only</span></div>
      </div>

      <div class="sl-grid-2">
        <div class="sl-card">
          <span class="sl-card-code">ISOLATION GUARDRAILS ACTIVE</span>
          <ul class="sl-list" style="font-size:var(--sl-text-sm);">
            <li>Isolated repository: <code>${escapeHtml(ISOLATION_GUARDRAILS.workspaceRepo)}</code></li>
            <li>Zero-touch protected repos: ${ISOLATION_GUARDRAILS.protectedRepos.map((r) => `<code>${escapeHtml(r)}</code>`).join(', ')}</li>
            <li>Zero-touch protected domains: ${ISOLATION_GUARDRAILS.protectedProductionDomains.map((d) => `<code>${escapeHtml(d)}</code>`).join(', ')}</li>
            <li><code>robots.txt</code> enforced to <code>Disallow: /</code> and <code>sitemap.xml</code> intentionally empty in staging</li>
            <li><code>/review/</code> excluded automatically when <code>SITE_ENV=production</code></li>
          </ul>
        </div>
        <div class="sl-card">
          <span class="sl-card-code">COMPLETE ROUTE INVENTORY (${allLinks.length} ROUTES)</span>
          <ul style="list-style:none;padding:0;margin:0;display:grid;gap:0.35rem;font-family:var(--sl-font-mono);font-size:0.78rem;">
            ${allLinks.map((l) => `<li><a href="${l.href}">${escapeHtml(l.label)}</a></li>`).join('')}
          </ul>
        </div>
      </div>
    </div>
  </section>`;
}

export function renderNotFoundPage(): string {
  return `
  <section class="chamber-dark section-pad">
    <div class="sl-container">
      <div class="sl-eyebrow"><span>HTTP 404</span><span>·</span><span>Route Not Found</span></div>
      <h1>Coordinate Outside Observatory Index</h1>
      <p class="sl-lead">The requested path does not exist in this Sequence Labs build. Return to the flagship workbench or explore the five laboratory pillars below.</p>
      <div class="sl-actions-row" style="margin-top:1.25rem;">
        <a class="sl-btn" href="/">Return to Sequence Labs Index</a>
        <a class="sl-btn sl-btn-secondary" href="/experiments/">Explore Experiments</a>
        <a class="sl-btn sl-btn-secondary" href="/sandboxes/">Open Sandboxes</a>
      </div>
    </div>
  </section>`;
}

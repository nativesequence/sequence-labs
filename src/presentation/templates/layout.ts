import type { InstrumentId, MaturityStatus, PageMeta } from '../../content/types.js';
import type { SiteProfile } from '../../infrastructure/env.js';
import { SITE_IDENTITY } from '../../content/site.js';
import { buildPageJsonLd } from '../../discovery/schema.js';

export interface AssetManifest {
  readonly jsHref: string;
  readonly cssHref: string;
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderMaturityBadge(status: MaturityStatus): string {
  let cls = 'sl-badge';
  if (status === 'Working Prototype') cls += ' sl-badge-working';
  else if (status === 'Production Standard') cls += ' sl-badge-standard';
  else if (status === 'Active Build') cls += ' sl-badge-active';
  return `<span class="${cls}" data-maturity="${escapeHtml(status)}">${escapeHtml(status)}</span>`;
}

export function renderBreadcrumbs(meta: PageMeta): string {
  if (meta.breadcrumbs.length <= 1) return '';
  const items = meta.breadcrumbs
    .map((crumb, idx) => {
      const isLast = idx === meta.breadcrumbs.length - 1;
      if (isLast) {
        return `<span aria-current="page">${escapeHtml(crumb.name)}</span>`;
      }
      return `<a href="${escapeHtml(crumb.path)}">${escapeHtml(crumb.name)}</a><span aria-hidden="true">/</span>`;
    })
    .join('');
  return `<nav class="sl-breadcrumbs" aria-label="Breadcrumb">${items}</nav>`;
}

export function renderInstrumentViewport(options: {
  instrumentId: InstrumentId;
  code: string;
  title: string;
  seed: number;
  compact?: boolean;
  ariaLabel: string;
}): string {
  const sizeClass = options.compact ? 'sl-instrument-canvas sl-instrument-canvas-sm' : 'sl-instrument-canvas';
  return `
  <div class="sl-instrument-frame" data-instrument-container="${escapeHtml(options.instrumentId)}">
    <canvas
      class="${sizeClass}"
      data-instrument="${escapeHtml(options.instrumentId)}"
      data-seed="${options.seed}"
      tabindex="0"
      role="img"
      aria-label="${escapeHtml(options.ariaLabel)}"
    ></canvas>
    <noscript>
      <div style="padding:1rem;color:#f2efe9;font-family:monospace;font-size:0.8rem;">
        Static architectural surface active (JavaScript disabled). Interactive WebGPU &amp; Canvas2D instrument "${escapeHtml(options.title)}" requires client JavaScript.
      </div>
    </noscript>
    <details class="sl-telemetry-details" data-telemetry="${escapeHtml(options.instrumentId)}">
      <summary>
        <span>${escapeHtml(options.code)} · ${escapeHtml(options.title)}</span>
        <span>Backend: <strong data-tel-backend>Initializing</strong> · <span data-tel-state>t = 0 Still</span> · Expand Telemetry ▾</span>
      </summary>
      <div class="sl-telemetry-grid">
        <div class="sl-telemetry-cell"><span>Backend</span><strong data-tel-backend-detail>Detecting</strong></div>
        <div class="sl-telemetry-cell"><span>Rolling FPS</span><strong data-tel-fps>0</strong></div>
        <div class="sl-telemetry-cell"><span>Frame Time</span><strong data-tel-frame>0.0 ms</strong></div>
        <div class="sl-telemetry-cell"><span>Adaptive DPR</span><strong data-tel-dpr>1.0×</strong></div>
        <div class="sl-telemetry-cell"><span>Pointer (u, v)</span><strong data-tel-pointer>0.52, 0.48</strong></div>
        <div class="sl-telemetry-cell"><span>Loop State</span><strong data-tel-reason>Authored Stillness</strong></div>
      </div>
    </details>
  </div>`;
}

export function renderDocument(
  profile: SiteProfile,
  meta: PageMeta,
  assets: AssetManifest,
  bodyHtml: string,
): string {
  const fullTitle =
    meta.path === '/' ? `${SITE_IDENTITY.labName} — ${SITE_IDENTITY.labTagline}` : `${meta.title} | ${SITE_IDENTITY.labName}`;
  const canonicalUrl = `${profile.canonicalOrigin}${meta.path === '/404.html' ? '/' : meta.path}`;
  const jsonLd = JSON.stringify(buildPageJsonLd(profile, meta));

  const navLinks = SITE_IDENTITY.navItems
    .map((item) => {
      const active =
        meta.path === item.href ||
        (item.href !== '/' && meta.path.startsWith(item.href)) ||
        (item.href === '/notes/' && meta.path === '/benchmarks/');
      return `<a href="${item.href}"${active ? ' aria-current="page"' : ''}><span class="sl-nav-code">${item.code}</span>${escapeHtml(item.label)}</a>`;
    })
    .join('');

  const drawerLinks = [
    ...SITE_IDENTITY.navItems.map((i) => ({ label: `${i.code} · ${i.label}`, href: i.href })),
    ...SITE_IDENTITY.secondaryNavItems,
    ...(profile.includeReviewRoute ? [{ label: 'Staging Review Dashboard', href: '/review/' }] : []),
  ]
    .map((i) => `<a href="${i.href}"><span>${escapeHtml(i.label)}</span><span aria-hidden="true">→</span></a>`)
    .join('');

  const stagingBanner = profile.stagingBannerLabel
    ? `
    <div class="sl-staging-bar" role="region" aria-label="Staging isolation notice">
      <div class="sl-container sl-staging-bar-inner">
        <span>${escapeHtml(profile.stagingBannerLabel)}</span>
        ${profile.includeReviewRoute ? '<a href="/review/">Open Founder Review Dashboard →</a>' : ''}
      </div>
    </div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en" data-env="${escapeHtml(profile.env)}" data-page="${escapeHtml(meta.pageType)}" data-base-path="">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(fullTitle)}</title>
  <meta name="description" content="${escapeHtml(meta.description)}" />
  <meta name="robots" content="${escapeHtml(profile.robotsMeta)}" />
  <link rel="canonical" href="${escapeHtml(canonicalUrl)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="Sequence Labs" />
  <meta property="og:title" content="${escapeHtml(fullTitle)}" />
  <meta property="og:description" content="${escapeHtml(meta.description)}" />
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}" />
  <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
  <link rel="stylesheet" href="${escapeHtml(assets.cssHref)}" />
  <script type="application/ld+json">${jsonLd}</script>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <div id="sl-live-announcer" class="sr-only" aria-live="polite" aria-atomic="true"></div>
  ${stagingBanner}
  <header class="sl-header">
    <div class="sl-container sl-header-inner">
      <a class="sl-brand" href="/">
        <span class="sl-brand-mark" aria-hidden="true">SL</span>
        <span>
          <span class="sl-brand-title">Sequence Labs</span>
          <span class="sl-brand-sub">by Native Sequence</span>
        </span>
      </a>
      <nav class="sl-nav" aria-label="Primary navigation">
        ${navLinks}
      </nav>
      <div class="sl-header-actions">
        <button type="button" class="sl-btn sl-btn-secondary sl-btn-sm" data-motion-toggle aria-pressed="false">Motion: Active</button>
        <a class="sl-btn sl-btn-sm sl-desktop-only" href="/collaborate/">Collaborate</a>
        <button type="button" id="sl-nav-toggle" class="sl-nav-toggle" aria-expanded="false" aria-controls="sl-mobile-drawer">Menu</button>
      </div>
    </div>
  </header>

  <div id="sl-mobile-drawer" class="sl-mobile-drawer" hidden aria-hidden="true">
    <div class="sl-drawer-panel" role="dialog" aria-modal="true" aria-label="Mobile navigation">
      <div class="sl-drawer-head">
        <span class="mono" style="font-size:0.78rem;text-transform:uppercase;">Sequence Labs Index</span>
        <button type="button" id="sl-drawer-close" class="sl-btn sl-btn-secondary sl-btn-sm">Close</button>
      </div>
      <nav class="sl-drawer-links" aria-label="Mobile navigation links">
        ${drawerLinks}
      </nav>
      <div style="margin-top:auto;padding-top:1rem;border-top:1px solid var(--sl-hairline-light);">
        <button type="button" class="sl-btn sl-btn-secondary sl-btn-sm" style="width:100%;" data-motion-toggle aria-pressed="false">Motion: Active</button>
      </div>
    </div>
  </div>

  <main id="main-content" tabindex="-1">
    ${bodyHtml}
  </main>

  <footer class="sl-footer">
    <div class="sl-container">
      <div class="sl-footer-grid">
        <div>
          <h2>Sequence Labs</h2>
          <p style="color:var(--sl-bone-muted);font-size:var(--sl-text-sm);margin-bottom:0.75rem;">
            ${escapeHtml(SITE_IDENTITY.labThesis)}
          </p>
          <p class="mono" style="font-size:0.74rem;color:var(--sl-bone-muted);margin:0;">
            Parent Organization: Native Sequence · Atlanta, Georgia · Founded by Christian Gregory<br />
            Philosophy: ${escapeHtml(SITE_IDENTITY.parentCompany.philosophy)} (${escapeHtml(SITE_IDENTITY.parentCompany.sequence)})
          </p>
        </div>
        <div>
          <h2>Five Pillars</h2>
          <ul>
            <li><a href="/experiments/">01 · Computational Experiments</a></li>
            <li><a href="/sandboxes/">02 · AI &amp; Diagnostic Sandboxes</a></li>
            <li><a href="/products/">03 · Products &amp; Incubator</a></li>
            <li><a href="/notes/">04 · Applied R&amp;D Notebooks</a></li>
            <li><a href="/benchmarks/">04B · Client Benchmark Suite</a></li>
            <li><a href="/studio/">05 · Commercial Innovation Studio</a></li>
          </ul>
        </div>
        <div>
          <h2>Laboratory Archive</h2>
          <ul>
            <li><a href="/directions/">Creative Exploration Gallery</a></li>
            <li><a href="/collaborate/">Sprint Scoping / Collaborate</a></li>
            ${profile.includeReviewRoute ? '<li><a href="/review/">Staging Founder Review</a></li>' : ''}
            <li><a href="/llms.txt">llms.txt (Experimental)</a></li>
            <li><a href="/lab-manifest.json">lab-manifest.json (Experimental)</a></li>
          </ul>
        </div>
        <div>
          <h2>Epistemic Posture</h2>
          <ul>
            <li style="color:var(--sl-bone-muted);">Zero fabricated clients or metrics</li>
            <li style="color:var(--sl-bone-muted);">Zero disguised fake AI calls</li>
            <li style="color:var(--sl-bone-muted);">Explicit M1–M4 maturity labels</li>
            <li style="color:var(--sl-bone-muted);">Profile: ${escapeHtml(profile.env.toUpperCase())} (${escapeHtml(profile.robotsMeta)})</li>
          </ul>
        </div>
      </div>
      <div class="sl-footer-meta">
        <span>Sequence Labs · Applied R&amp;D Arm of Native Sequence</span>
        <span>Static-First HTML · WebGPU WGSL + Canvas2D Parity · WCAG 2.2 AA</span>
      </div>
    </div>
  </footer>

  <script type="module" src="${escapeHtml(assets.jsHref)}"></script>
</body>
</html>
`;
}

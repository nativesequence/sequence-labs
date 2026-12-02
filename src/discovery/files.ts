import type { SiteProfile } from '../infrastructure/env.js';
import { EXPERIMENTS } from '../content/experiments.js';
import { SANDBOXES } from '../content/sandboxes.js';
import { PRODUCTS } from '../content/products.js';
import { RESEARCH_NOTES } from '../content/notes.js';
import { CREATIVE_DIRECTIONS } from '../content/directions.js';

export function buildRobotsTxt(profile: SiteProfile): string {
  if (profile.isStaging) {
    return [
      '# Sequence Labs — Isolated Staging Profile',
      '# Strict non-indexing enforced until explicit production promotion.',
      'User-agent: *',
      'Disallow: /',
      '',
    ].join('\n');
  }

  return [
    '# Sequence Labs — Production Verification Profile',
    'User-agent: *',
    'Allow: /',
    'Disallow: /review/',
    '',
    `Sitemap: ${profile.canonicalOrigin}/sitemap.xml`,
    '',
  ].join('\n');
}

export function buildSitemapXml(profile: SiteProfile, routes: readonly string[]): string {
  if (profile.isStaging) {
    return [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<!-- Sequence Labs isolated staging profile: intentionally empty non-indexable sitemap -->',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>',
      '',
    ].join('\n');
  }

  const indexable = routes.filter((r) => r !== '/review/' && r !== '/404.html');
  const entries = indexable
    .map((route) => {
      const loc = `${profile.canonicalOrigin}${route}`;
      return `  <url>\n    <loc>${loc}</loc>\n  </url>`;
    })
    .join('\n');

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    entries,
    '</urlset>',
    '',
  ].join('\n');
}

export function buildHeadersFile(profile: SiteProfile): string {
  const lines = [
    '/*',
    `  X-Robots-Tag: ${profile.xRobotsTag}`,
    '  X-Content-Type-Options: nosniff',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=()',
    '',
  ];
  return lines.join('\n');
}

export function buildLlmsTxt(profile: SiteProfile): string {
  const origin = profile.canonicalOrigin;
  const stagingNotice = profile.isStaging
    ? '> STAGING ISOLATION NOTICE: This build is a non-indexable staging environment (noindex, nofollow). Do not treat as a live public production domain.\n'
    : '';

  return [
    '# Sequence Labs (by Native Sequence)',
    '',
    stagingNotice,
    '> Epistemic Classification: Emerging community convention (NOT a W3C/IETF standard). Provided alongside established static HTML, Schema.org JSON-LD, robots.txt, and sitemap.xml.',
    '',
    'Sequence Labs is the standalone applied R&D laboratory, interactive experimentation studio, product incubator, and commercial innovation arm of Native Sequence (Atlanta, Georgia, founded by Christian Gregory).',
    '',
    '## Pillar 1: Computational & WebGPU Experiments',
    ...EXPERIMENTS.map(
      (e) => `- [${e.title}](${origin}/experiments/${e.slug}/) (${e.maturity}): ${e.subtitle}`,
    ),
    '',
    '## Pillar 2: Deterministic Client-Side Sandboxes (Zero API)',
    ...SANDBOXES.map(
      (s) => `- [${s.title}](${origin}/sandboxes/${s.slug}/) (${s.maturity} · ${s.executionLabel}): ${s.subtitle}`,
    ),
    '',
    '## Pillar 3: Shipped Lab Utilities & Incubator Architecture',
    ...PRODUCTS.map(
      (p) => `- [${p.title}](${origin}/products/${p.slug}/) (${p.maturity}): ${p.subtitle}`,
    ),
    '',
    '## Pillar 4: Applied R&D Notebooks & Client Benchmarks',
    ...RESEARCH_NOTES.map(
      (n) => `- [${n.title}](${origin}/notes/${n.slug}/) (${n.maturity}): ${n.subtitle}`,
    ),
    `- [Live Client Benchmark Suite](${origin}/benchmarks/) (Working Prototype): User-triggered browser hardware & capability profiler.`,
    '',
    '## Pillar 5: Commercial Innovation Studio',
    `- [Innovation Studio & Sprint Shapes](${origin}/studio/): Time-boxed feasibility sprints, working frontier prototypes, and governed agentic workflow builds.`,
    `- [Collaborate / Sprint Scoping](${origin}/collaborate/): ${profile.isStaging ? 'Staging dry-run inquiry endpoint (non-delivering).' : 'R&D sprint scoping intake.'}`,
    '',
    '## Creative Exploration Archive',
    ...CREATIVE_DIRECTIONS.map(
      (d) => `- [${d.name}](${origin}/directions/${d.slug}/) (${d.status}): ${d.thesis}`,
    ),
    '',
  ].join('\n');
}

export function buildLabManifestJson(profile: SiteProfile): string {
  const manifest = {
    schemaStatus: 'experimental-lab-manifest/v1',
    epistemicNote:
      'Emerging machine-readable convenience manifest authored by Sequence Labs. Not an official web standard; supplements established semantic HTML and Schema.org JSON-LD.',
    environment: profile.env,
    indexingAllowed: profile.allowIndexing,
    organization: {
      name: 'Sequence Labs',
      parentOrganization: 'Native Sequence',
      location: 'Atlanta, Georgia, US',
      founder: 'Christian Gregory',
      philosophy: 'The Architecture of Possibility (Adjacent Possible · Knowledge → Connection → Creation)',
    },
    pillars: {
      experiments: EXPERIMENTS.map((e) => ({
        code: e.code,
        slug: e.slug,
        title: e.title,
        maturity: e.maturity,
        path: `/experiments/${e.slug}/`,
        backends: ['WebGPU (WGSL)', 'Canvas2D Parity', 'Static CSS Surface'],
      })),
      sandboxes: SANDBOXES.map((s) => ({
        code: s.code,
        slug: s.slug,
        title: s.title,
        maturity: s.maturity,
        executionMode: s.executionLabel,
        path: `/sandboxes/${s.slug}/`,
      })),
      products: PRODUCTS.map((p) => ({
        code: p.code,
        slug: p.slug,
        title: p.title,
        maturity: p.maturity,
        category: p.category,
        path: `/products/${p.slug}/`,
      })),
      notes: RESEARCH_NOTES.map((n) => ({
        code: n.code,
        slug: n.slug,
        title: n.title,
        maturity: n.maturity,
        path: `/notes/${n.slug}/`,
      })),
      benchmarks: {
        path: '/benchmarks/',
        maturity: 'Working Prototype',
        executionMode: 'User-Triggered Browser Profiler (Zero Fabricated Scores)',
      },
      studio: {
        path: '/studio/',
        collaboratePath: '/collaborate/',
        inquiryEndpoint: profile.inquiryEndpoint,
        stagingNonDelivery: profile.isStaging,
      },
    },
  };
  return JSON.stringify(manifest, null, 2) + '\n';
}

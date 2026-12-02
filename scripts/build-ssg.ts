import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { gzipSync } from 'node:zlib';

import { CREATIVE_DIRECTIONS } from '../src/content/directions.js';
import { EXPERIMENTS } from '../src/content/experiments.js';
import { RESEARCH_NOTES } from '../src/content/notes.js';
import { PRODUCTS } from '../src/content/products.js';
import { SANDBOXES } from '../src/content/sandboxes.js';
import type { PageMeta } from '../src/content/types.js';
import {
  buildHeadersFile,
  buildLabManifestJson,
  buildLlmsTxt,
  buildRobotsTxt,
  buildSitemapXml,
} from '../src/discovery/files.js';
import { getSiteProfile, resolveSiteEnv } from '../src/infrastructure/env.js';
import { renderDocument, type AssetManifest } from '../src/presentation/templates/layout.js';
import {
  renderDirectionDetailPage,
  renderDirectionsIndexPage,
  renderExperimentDetailPage,
  renderExperimentsIndexPage,
  renderHomePage,
} from '../src/presentation/templates/pages-core.js';
import {
  renderBenchmarksPage,
  renderNoteDetailPage,
  renderNotesIndexPage,
  renderProductDetailPage,
  renderProductsIndexPage,
} from '../src/presentation/templates/pages-products-notes.js';
import {
  renderSandboxDetailPage,
  renderSandboxesIndexPage,
} from '../src/presentation/templates/pages-sandboxes.js';
import {
  renderCollaboratePage,
  renderNotFoundPage,
  renderReviewDashboardPage,
  renderStudioPage,
} from '../src/presentation/templates/pages-studio-review.js';

const ROOT = resolve(process.cwd());
const SITE_ENV = resolveSiteEnv(process.env.SITE_ENV);
const BASE_PATH = (process.env.BASE_PATH || '').replace(/\/+$/, '');
const BASE_PROFILE = getSiteProfile(SITE_ENV);
const PROFILE =
  BASE_PATH && process.env.CANONICAL_ORIGIN
    ? { ...BASE_PROFILE, canonicalOrigin: process.env.CANONICAL_ORIGIN.replace(/\/+$/, '') }
    : BASE_PROFILE;
const OUT_DIR = resolve(ROOT, process.env.OUT_DIR || 'dist');
const CLIENT_DIST = resolve(ROOT, 'dist');

function applyBasePath(html: string, basePath: string): string {
  if (!basePath) return html;
  return html
    .replace('data-base-path=""', `data-base-path="${basePath}"`)
    .replace(/(href|src)="\/(?!\/)/g, `$1="${basePath}/`);
}

interface ViteManifestEntry {
  file: string;
  css?: string[];
  isEntry?: boolean;
}

function readViteAssets(): AssetManifest {
  const manifestPath = join(CLIENT_DIST, '.vite', 'manifest.json');
  if (!existsSync(manifestPath)) {
    throw new Error(`Missing Vite client manifest at ${manifestPath}. Run npm run build:client first.`);
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as Record<string, ViteManifestEntry>;
  const entry = Object.values(manifest).find((m) => m.isEntry) ?? Object.values(manifest)[0];
  if (!entry || !entry.file) {
    throw new Error('Vite manifest did not contain an entry JS file.');
  }
  const cssFile =
    entry.css?.[0] ??
    manifest['style.css']?.file ??
    Object.values(manifest).find((m) => m.file.endsWith('.css'))?.file;
  if (!cssFile) {
    throw new Error('Vite manifest did not contain an emitted CSS asset.');
  }

  // Copy compiled client assets if OUT_DIR differs from CLIENT_DIST (e.g., dist-prod-verify)
  if (OUT_DIR !== CLIENT_DIST) {
    mkdirSync(OUT_DIR, { recursive: true });
    cpSync(join(CLIENT_DIST, 'assets'), join(OUT_DIR, 'assets'), { recursive: true });
  }

  return {
    jsHref: `/${entry.file}`,
    cssHref: `/${cssFile}`,
  };
}

function writeRoute(routePath: string, html: string): void {
  const outFile =
    routePath === '/404.html'
      ? join(OUT_DIR, '404.html')
      : routePath === '/'
        ? join(OUT_DIR, 'index.html')
        : join(OUT_DIR, routePath.replace(/^\/+/, ''), 'index.html');
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, html, 'utf8');
}

function buildAllRoutes(assets: AssetManifest): string[] {
  const routes: { meta: PageMeta; body: string }[] = [];

  // 1. Home
  routes.push({
    meta: {
      path: '/',
      title: 'Sequence Labs',
      description:
        'Sequence Labs is the applied R&D laboratory, interactive experimentation studio, product incubator, and commercial innovation arm of Native Sequence.',
      pageType: 'home',
      schemaKind: 'WebPage',
      breadcrumbs: [{ name: 'Sequence Labs', path: '/' }],
    },
    body: renderHomePage(),
  });

  // 2. Pillar 1 — Experiments
  const expIndexMeta: PageMeta = {
    path: '/experiments/',
    title: 'Computational & WebGPU Experiments',
    description:
      'Interactive WebGPU WGSL shaders with bespoke Canvas2D parity, URL-shareable seeds, and Authored Stillness.',
    pageType: 'experiments',
    schemaKind: 'CollectionPage',
    breadcrumbs: [
      { name: 'Sequence Labs', path: '/' },
      { name: 'Experiments', path: '/experiments/' },
    ],
  };
  routes.push({ meta: expIndexMeta, body: renderExperimentsIndexPage(expIndexMeta) });

  for (const exp of EXPERIMENTS) {
    const meta: PageMeta = {
      path: `/experiments/${exp.slug}/`,
      title: exp.title,
      description: exp.subtitle,
      pageType: 'experiment-detail',
      schemaKind: 'SoftwareApplication',
      breadcrumbs: [
        { name: 'Sequence Labs', path: '/' },
        { name: 'Experiments', path: '/experiments/' },
        { name: exp.title, path: `/experiments/${exp.slug}/` },
      ],
      extraEntity: {
        name: exp.title,
        description: exp.summary,
        applicationCategory: 'MultimediaApplication',
        maturity: exp.maturity,
      },
    };
    routes.push({ meta, body: renderExperimentDetailPage(meta, exp) });
  }

  // 3. Pillar 2 — Sandboxes
  const sbxIndexMeta: PageMeta = {
    path: '/sandboxes/',
    title: 'AI, Agentic & Discovery Sandboxes',
    description:
      'Deterministic client-side engineering sandboxes (Zero API) for agentic workflows, frontier feasibility, and Universal Discovery auditing.',
    pageType: 'sandboxes',
    schemaKind: 'CollectionPage',
    breadcrumbs: [
      { name: 'Sequence Labs', path: '/' },
      { name: 'Sandboxes', path: '/sandboxes/' },
    ],
  };
  routes.push({ meta: sbxIndexMeta, body: renderSandboxesIndexPage(sbxIndexMeta) });

  for (const sbx of SANDBOXES) {
    const meta: PageMeta = {
      path: `/sandboxes/${sbx.slug}/`,
      title: sbx.title,
      description: sbx.subtitle,
      pageType: 'sandbox-detail',
      schemaKind: 'SoftwareApplication',
      breadcrumbs: [
        { name: 'Sequence Labs', path: '/' },
        { name: 'Sandboxes', path: '/sandboxes/' },
        { name: sbx.title, path: `/sandboxes/${sbx.slug}/` },
      ],
      extraEntity: {
        name: sbx.title,
        description: sbx.summary,
        applicationCategory: 'DeveloperApplication',
        maturity: sbx.maturity,
      },
    };
    routes.push({ meta, body: renderSandboxDetailPage(meta, sbx) });
  }

  // 4. Pillar 3 — Products & Incubator
  const prdIndexMeta: PageMeta = {
    path: '/products/',
    title: 'In-House Products, Utilities & Incubator',
    description:
      'Shipped runnable web utilities built inside Sequence Labs alongside Native Sequence’s transparent product incubator pipeline.',
    pageType: 'products',
    schemaKind: 'CollectionPage',
    breadcrumbs: [
      { name: 'Sequence Labs', path: '/' },
      { name: 'Products', path: '/products/' },
    ],
  };
  routes.push({ meta: prdIndexMeta, body: renderProductsIndexPage(prdIndexMeta) });

  for (const prd of PRODUCTS) {
    const meta: PageMeta = {
      path: `/products/${prd.slug}/`,
      title: prd.title,
      description: prd.subtitle,
      pageType: 'product-detail',
      schemaKind: 'SoftwareApplication',
      breadcrumbs: [
        { name: 'Sequence Labs', path: '/' },
        { name: 'Products', path: '/products/' },
        { name: prd.title, path: `/products/${prd.slug}/` },
      ],
      extraEntity: {
        name: prd.title,
        description: prd.summary,
        applicationCategory: 'DeveloperApplication',
        maturity: prd.maturity,
      },
    };
    routes.push({ meta, body: renderProductDetailPage(meta, prd) });
  }

  // 5. Pillar 4 — Notes & Live Benchmarks
  const notesIndexMeta: PageMeta = {
    path: '/notes/',
    title: 'Applied R&D Notebooks',
    description:
      'Technical field notes on WebGPU parity, deterministic-first generative UI, Universal Discovery boundaries, and frontier feasibility.',
    pageType: 'notes',
    schemaKind: 'CollectionPage',
    breadcrumbs: [
      { name: 'Sequence Labs', path: '/' },
      { name: 'Notes', path: '/notes/' },
    ],
  };
  routes.push({ meta: notesIndexMeta, body: renderNotesIndexPage(notesIndexMeta) });

  for (const note of RESEARCH_NOTES) {
    const meta: PageMeta = {
      path: `/notes/${note.slug}/`,
      title: note.title,
      description: note.subtitle,
      pageType: 'note-detail',
      schemaKind: 'TechArticle',
      breadcrumbs: [
        { name: 'Sequence Labs', path: '/' },
        { name: 'Notes', path: '/notes/' },
        { name: note.code, path: `/notes/${note.slug}/` },
      ],
      extraEntity: {
        name: note.title,
        description: note.abstract,
        articleSection: note.category,
        maturity: note.maturity,
      },
    };
    routes.push({ meta, body: renderNoteDetailPage(meta, note) });
  }

  const benchMeta: PageMeta = {
    path: '/benchmarks/',
    title: 'Live Client Benchmark Suite',
    description:
      'Honest, user-triggered browser hardware and capability profiler measuring WebGPU limits, Canvas2D pacing, Web Worker compute, and local-first storage.',
    pageType: 'benchmarks',
    schemaKind: 'SoftwareApplication',
    breadcrumbs: [
      { name: 'Sequence Labs', path: '/' },
      { name: 'Benchmarks', path: '/benchmarks/' },
    ],
    extraEntity: {
      name: 'Sequence Labs Live Client Benchmark Suite',
      description: 'User-triggered in-browser hardware and web capability profiler.',
      applicationCategory: 'UtilitiesApplication',
      maturity: 'Working Prototype',
    },
  };
  routes.push({ meta: benchMeta, body: renderBenchmarksPage(benchMeta) });

  // 6. Pillar 5 — Commercial Studio & Collaborate
  const studioMeta: PageMeta = {
    path: '/studio/',
    title: 'Commercial Innovation Studio',
    description:
      'Time-boxed feasibility sprints, working frontier prototypes, and governed agentic workflow builds connected to parent agency Native Sequence.',
    pageType: 'studio',
    schemaKind: 'WebPage',
    breadcrumbs: [
      { name: 'Sequence Labs', path: '/' },
      { name: 'Studio', path: '/studio/' },
    ],
  };
  routes.push({ meta: studioMeta, body: renderStudioPage(studioMeta) });

  const collabMeta: PageMeta = {
    path: '/collaborate/',
    title: 'Collaborate & Sprint Scoping',
    description:
      'Scope a Sequence Labs applied R&D sprint with prefilled context from our Feasibility Matrix or Experiments.',
    pageType: 'collaborate',
    schemaKind: 'ContactPage',
    breadcrumbs: [
      { name: 'Sequence Labs', path: '/' },
      { name: 'Collaborate', path: '/collaborate/' },
    ],
  };
  routes.push({ meta: collabMeta, body: renderCollaboratePage(collabMeta, PROFILE) });

  // 7. Preserved Creative Exploration Gallery
  const dirIndexMeta: PageMeta = {
    path: '/directions/',
    title: 'Creative Exploration Gallery',
    description:
      'Four distinct visual and computational sub-brand directions conceived and scored for Sequence Labs.',
    pageType: 'directions',
    schemaKind: 'CollectionPage',
    breadcrumbs: [
      { name: 'Sequence Labs', path: '/' },
      { name: 'Directions', path: '/directions/' },
    ],
  };
  routes.push({ meta: dirIndexMeta, body: renderDirectionsIndexPage(dirIndexMeta) });

  for (const dir of CREATIVE_DIRECTIONS) {
    const meta: PageMeta = {
      path: `/directions/${dir.slug}/`,
      title: `${dir.name} — Creative Direction`,
      description: dir.thesis,
      pageType: 'direction-detail',
      schemaKind: 'WebPage',
      breadcrumbs: [
        { name: 'Sequence Labs', path: '/' },
        { name: 'Directions', path: '/directions/' },
        { name: dir.code, path: `/directions/${dir.slug}/` },
      ],
    };
    routes.push({ meta, body: renderDirectionDetailPage(meta, dir) });
  }

  // 8. Staging-only Founder Review Dashboard (excluded from production builds)
  if (PROFILE.includeReviewRoute) {
    const reviewMeta: PageMeta = {
      path: '/review/',
      title: 'Staging Founder Review Dashboard',
      description: 'Staging-only isolation status, route inventory, and founder review console.',
      pageType: 'review',
      schemaKind: 'WebPage',
      breadcrumbs: [
        { name: 'Sequence Labs', path: '/' },
        { name: 'Review', path: '/review/' },
      ],
    };
    routes.push({ meta: reviewMeta, body: renderReviewDashboardPage(reviewMeta, PROFILE) });
  }

  // 9. 404 Page
  const notFoundMeta: PageMeta = {
    path: '/404.html',
    title: '404 — Route Not Found',
    description: 'The requested Sequence Labs route does not exist.',
    pageType: 'not-found',
    schemaKind: 'WebPage',
    breadcrumbs: [{ name: 'Sequence Labs', path: '/' }],
  };
  routes.push({ meta: notFoundMeta, body: renderNotFoundPage() });

  const emittedPaths: string[] = [];
  for (const r of routes) {
    const html = applyBasePath(renderDocument(PROFILE, r.meta, assets, r.body), BASE_PATH);
    writeRoute(r.meta.path, html);
    emittedPaths.push(r.meta.path);
  }

  return emittedPaths;
}

function writeAudit(assets: AssetManifest, routes: string[]): void {
  if (PROFILE.env !== 'staging' || BASE_PATH) return;
  const jsPath = join(OUT_DIR, assets.jsHref.replace(/^\/+/, ''));
  const cssPath = join(OUT_DIR, assets.cssHref.replace(/^\/+/, ''));
  const jsBuf = readFileSync(jsPath);
  const cssBuf = readFileSync(cssPath);
  const homeHtmlBuf = readFileSync(join(OUT_DIR, 'index.html'));

  const audit = {
    generatedAt: new Date().toISOString(),
    environment: PROFILE.env,
    routeCount: routes.length,
    routes,
    assets: {
      js: {
        file: assets.jsHref,
        rawBytes: statSync(jsPath).size,
        gzipBytes: gzipSync(jsBuf).length,
      },
      css: {
        file: assets.cssHref,
        rawBytes: statSync(cssPath).size,
        gzipBytes: gzipSync(cssBuf).length,
      },
      homeHtml: {
        file: '/index.html',
        rawBytes: homeHtmlBuf.length,
        gzipBytes: gzipSync(homeHtmlBuf).length,
      },
    },
  };

  mkdirSync(join(ROOT, 'docs'), { recursive: true });
  writeFileSync(join(ROOT, 'docs', 'payload-audit.json'), JSON.stringify(audit, null, 2) + '\n', 'utf8');
}

function main(): void {
  const assets = readViteAssets();
  const routes = buildAllRoutes(assets);

  writeFileSync(join(OUT_DIR, 'robots.txt'), buildRobotsTxt(PROFILE), 'utf8');
  writeFileSync(join(OUT_DIR, 'sitemap.xml'), buildSitemapXml(PROFILE, routes), 'utf8');
  writeFileSync(join(OUT_DIR, '_headers'), buildHeadersFile(PROFILE), 'utf8');
  writeFileSync(join(OUT_DIR, 'llms.txt'), buildLlmsTxt(PROFILE), 'utf8');
  writeFileSync(join(OUT_DIR, 'lab-manifest.json'), buildLabManifestJson(PROFILE), 'utf8');
  writeFileSync(join(OUT_DIR, '.nojekyll'), '\n', 'utf8');
  writeFileSync(
    join(OUT_DIR, 'favicon.svg'),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#101418"/><rect x="4" y="4" width="56" height="56" fill="none" stroke="#D89A4B" stroke-width="2.5"/><text x="32" y="40" text-anchor="middle" fill="#F2EFE9" font-family="monospace" font-size="26" font-weight="700">SL</text></svg>\n`,
    'utf8',
  );

  writeAudit(assets, routes);

  console.log(
    `[build-ssg] Built ${routes.length} routes for SITE_ENV=${PROFILE.env} -> ${OUT_DIR} (robots="${PROFILE.robotsMeta}", reviewIncluded=${PROFILE.includeReviewRoute})`,
  );
}

main();

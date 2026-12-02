import { execSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const ROOT = resolve(process.cwd());
const STAGING_DIR = join(ROOT, 'dist');
const PROD_VERIFY_DIR = join(ROOT, 'dist-prod-verify');

const PROTECTED_REPOS = [
  'nativesequence/native-sequence',
  'nativesequence/native-sequence-antigravity',
  'nativesequence/native-sequence-preview',
  'nativesequence/veil-preview',
];

const PROTECTED_DOMAINS = [
  'nativesequence.com',
  'nativesequence.app',
  'thingsu.com',
];

const failures = [];
const passes = [];

function check(label, condition, detail) {
  if (condition) {
    passes.push(`PASS: ${label}`);
  } else {
    failures.push(`FAIL: ${label} — ${detail}`);
  }
}

function walkHtml(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) walkHtml(full, acc);
    else if (entry.endsWith('.html')) acc.push(full);
  }
  return acc;
}

// 1. Git remote isolation check
let remotes = '';
try {
  remotes = execSync('git remote -v', { cwd: ROOT, encoding: 'utf8' });
} catch {
  remotes = '';
}
for (const repo of PROTECTED_REPOS) {
  check(
    `Git remote isolated from ${repo}`,
    !remotes.includes(`${repo}.git`) && !remotes.includes(`${repo} `),
    `Found forbidden protected repo reference in git remotes: ${repo}`,
  );
}
check(
  'Git origin targets nativesequence/sequence-labs',
  remotes.includes('nativesequence/sequence-labs'),
  `Expected origin remote for nativesequence/sequence-labs, got: ${remotes.trim() || '(none)'}`,
);

// 2. Wrangler staging isolation check
const wranglerPath = join(ROOT, 'wrangler.jsonc');
check('wrangler.jsonc exists', existsSync(wranglerPath), 'Missing wrangler.jsonc');
if (existsSync(wranglerPath)) {
  const wranglerRaw = readFileSync(wranglerPath, 'utf8');
  const wrangler = JSON.parse(wranglerRaw);
  check(
    'Wrangler targets dedicated sequence-labs-staging worker',
    wrangler.name === 'sequence-labs-staging',
    `Unexpected worker name: ${wrangler.name}`,
  );
  check(
    'Wrangler attaches zero custom domains or production routes',
    !('routes' in wrangler) && !('route' in wrangler) && !('zone_name' in wrangler) && !('custom_domain' in wrangler),
    'Found custom domain or route bindings in wrangler.jsonc',
  );
  for (const domain of PROTECTED_DOMAINS) {
    check(
      `Wrangler free of protected domain ${domain}`,
      !wranglerRaw.includes(domain),
      `Found protected domain ${domain} in wrangler.jsonc`,
    );
  }
  check(
    'Wrangler SITE_ENV locked to staging',
    wrangler.vars?.SITE_ENV === 'staging' && wrangler.vars?.STAGING_NON_DELIVERY === 'true',
    'Expected SITE_ENV=staging and STAGING_NON_DELIVERY=true in wrangler.jsonc',
  );
}

// 3. Staging build output (dist/) checks
check('Staging dist/ directory exists', existsSync(STAGING_DIR), 'Run npm run build first');
if (existsSync(STAGING_DIR)) {
  const robots = readFileSync(join(STAGING_DIR, 'robots.txt'), 'utf8');
  check('Staging robots.txt enforces Disallow: /', /^Disallow:\s*\//im.test(robots) && !/^Allow:\s*\//im.test(robots), robots);

  const headers = readFileSync(join(STAGING_DIR, '_headers'), 'utf8');
  check('Staging _headers enforces X-Robots-Tag: noindex, nofollow', /X-Robots-Tag:\s*noindex,\s*nofollow/i.test(headers), headers);

  const sitemap = readFileSync(join(STAGING_DIR, 'sitemap.xml'), 'utf8');
  check('Staging sitemap.xml is intentionally empty', !sitemap.includes('<url>'), 'Found <url> entries in staging sitemap.xml');

  const htmlFiles = walkHtml(STAGING_DIR);
  check('Staging dist/ contains pre-rendered HTML routes', htmlFiles.length >= 20, `Only found ${htmlFiles.length} HTML routes`);

  let missingNoindex = [];
  let badMailto = [];
  for (const file of htmlFiles) {
    const content = readFileSync(file, 'utf8');
    if (!/<meta\s+name="robots"\s+content="noindex,\s*nofollow"\s*\/?>/i.test(content)) {
      missingNoindex.push(file);
    }
    if (/mailto:hello@nativesequence\.com/i.test(content)) {
      badMailto.push(file);
    }
  }
  check('Every staging HTML route includes noindex, nofollow meta tag', missingNoindex.length === 0, `Missing on: ${missingNoindex.join(', ')}`);
  check('Zero mailto links targeting protected production email', badMailto.length === 0, `Found on: ${badMailto.join(', ')}`);

  const collabHtml = readFileSync(join(STAGING_DIR, 'collaborate', 'index.html'), 'utf8');
  check(
    'Staging collaborate form targets isolated /api/staging-lab-inquiry',
    collabHtml.includes('data-inquiry-endpoint="/api/staging-lab-inquiry"'),
    'Staging collaborate form is not bound to /api/staging-lab-inquiry',
  );
}

// 4. Production verification build (dist-prod-verify/) checks
check('Production verification build (dist-prod-verify/) exists', existsSync(PROD_VERIFY_DIR), 'Run npm run build:prod-verify first');
if (existsSync(PROD_VERIFY_DIR)) {
  check(
    'Production verification excludes /review/ route',
    !existsSync(join(PROD_VERIFY_DIR, 'review', 'index.html')),
    'Found /review/ inside dist-prod-verify/',
  );
  const prodSitemap = readFileSync(join(PROD_VERIFY_DIR, 'sitemap.xml'), 'utf8');
  check(
    'Production verification sitemap.xml is populated and excludes /review/',
    prodSitemap.includes('<url>') && !prodSitemap.includes('/review/'),
    'Production sitemap invalid or leaked /review/',
  );
  const prodHeaders = readFileSync(join(PROD_VERIFY_DIR, '_headers'), 'utf8');
  check(
    'Production verification _headers allows indexing',
    /X-Robots-Tag:\s*index,\s*follow/i.test(prodHeaders),
    prodHeaders,
  );
}

console.log(`[deploy-guard] ${passes.length} checks passed, ${failures.length} failed.`);
for (const line of failures) {
  console.error(line);
}
if (failures.length > 0) {
  process.exit(1);
}

# Sequence Labs — Infrastructure Manifest, Isolation Proof & Activation Runbook

## 1. Created Isolated Resources

| Resource | Type | Identifier / Location | Visibility / Isolation Status |
|---|---|---|---|
| GitHub Repository | New Private Repository | `nativesequence/sequence-labs` (`https://github.com/nativesequence/sequence-labs`) | Private; isolated from all existing Native Sequence repositories |
| Local Workspace | Isolated Directory | `/home/antigravity/nativesequence/sequence-labs` | Dedicated git repository on `main`; zero cross-repo references |
| Cloudflare Workers Config | Staging Worker Definition | `wrangler.jsonc` → Worker name `sequence-labs-staging` | `workers_dev: true`, zero custom domains, zero production routes |
| Staging Inquiry Endpoint | Cloudflare Worker Route | `/api/staging-lab-inquiry` (`worker/index.ts`) | Non-delivering dry-run JSON validator (`deliveredExternalEmail: false`) |
| CI/CD Workflow | GitHub Actions | `.github/workflows/deploy-staging.yml` | Runs `npm run verify:all`; deploys staging only when Cloudflare secrets exist |

## 2. Zero-Touch Verification for Protected Native Sequence Resources

The following existing resources were **never read from, written to, branched, committed to, pushed to, or modified** at any stage of this commission:
- `nativesequence/native-sequence` — **Untouched**
- `nativesequence/native-sequence-antigravity` — **Untouched**
- `nativesequence/native-sequence-preview` — **Untouched**
- `nativesequence/veil-preview` — **Untouched**
- `nativesequence.com`, `nativesequence.app`, `thingsu.com` (DNS, Pages, Workers, custom domains) — **Untouched**
- `hello@nativesequence.com` email routing — **Untouched** (zero `mailto:` links, zero SMTP/API email transmissions)

Automated enforcement: `scripts/deploy-guard.mjs` runs on every `npm run verify:all` and fails the build immediately if any protected repo, protected domain, custom domain binding, missing `noindex` header/meta, or non-empty staging sitemap appears.

## 3. Live Staging Deployment Status (Honest Blocker Report)

- **Live Cloudflare Workers URL**: **Not deployed from this VM session.**
- **Exact Blocker**: Neither `CLOUDFLARE_API_TOKEN` nor `CLOUDFLARE_ACCOUNT_ID` is present in the execution environment (`env | grep -iE 'CLOUDFLARE|WRANGLER'` returned empty). Per Sequence Labs epistemic guardrails, no staging URL is fabricated or substituted.
- **What IS Verified**: Full staging static output (`dist/`), production-profile verification output (`dist-prod-verify/`), `wrangler.jsonc`, `worker/index.ts`, local Worker-parity server (`scripts/preview-server.mjs`), and real-Chrome Playwright tests against all 28 routes + `/api/staging-lab-inquiry`.

## 4. Two-Minute Isolated Staging Activation Runbook

To publish the isolated `sequence-labs-staging` worker to `*.workers.dev` (with zero custom domains and strict `noindex, nofollow`):

### Option A — Via GitHub Actions (Recommended)
1. In GitHub → `nativesequence/sequence-labs` → **Settings → Secrets and variables → Actions**, add:
   - `CLOUDFLARE_API_TOKEN` (scoped solely to Workers Scripts: Edit for your Cloudflare account)
   - `CLOUDFLARE_ACCOUNT_ID`
2. Trigger **Actions → Sequence Labs — Isolated Staging Verification & Deploy → Run workflow** (or push to `main`).
3. Verify the resulting `https://sequence-labs-staging.<subdomain>.workers.dev` URL returns:
   - `X-Robots-Tag: noindex, nofollow`
   - `/robots.txt` containing `Disallow: /`
   - `/api/staging-lab-inquiry` returning `"deliveredExternalEmail": false`.

### Option B — From a Local Machine with Wrangler
```bash
git clone https://github.com/nativesequence/sequence-labs.git
cd sequence-labs
npm ci
npm run verify:all
npx wrangler login
npx wrangler deploy --config wrangler.jsonc
```

## 5. Rollback & Teardown Runbook

- **Rollback a bad staging deploy**: `npx wrangler rollback --config wrangler.jsonc` (or revert commit on `main` and re-run workflow).
- **Complete staging teardown**: `npx wrangler delete --name sequence-labs-staging` (leaves all existing Native Sequence domains and Workers completely untouched).
- **Future Production Promotion (Requires Explicit Founder Sign-Off)**: Never flip `wrangler.jsonc` directly to production. Create a separate `wrangler.production.jsonc` referencing `dist-prod-verify` (built with `SITE_ENV=production`), verify `/review/` is absent, provision dedicated production inquiry routing, and attach the approved production subdomain (`labs.nativesequence.com` or `nativesequence.app`) only after manual DNS & privacy review.

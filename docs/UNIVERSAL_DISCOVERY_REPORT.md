# Sequence Labs — Universal Discovery Architecture Report

## 1. Epistemic Separation: Established Standards vs. Emerging Conventions

Sequence Labs explicitly separates verifiable web standards from emerging agentic discovery proposals:

### Tier 1 — Established, Verifiable Web Standards
- **Static-First Semantic HTML**: Every route pre-renders full document text, equations, tables, and headings before JavaScript executes.
- **Document & Landmark Discipline**: Exactly one `<h1>` per page, `<header>`, `<nav>`, `<main id="main-content">`, `<footer>`, skip link (`.skip-link`), descriptive `<title>`, `<meta name="description">`, and `<link rel="canonical">`.
- **Schema.org JSON-LD `@graph`**: Every route embeds a validated JSON-LD graph linking:
  - `Organization` (`https://nativesequence.com/#organization` — Native Sequence, Atlanta, GA, founded by Christian Gregory)
  - `ResearchOrganization` (`<origin>/#research-organization` — Sequence Labs, linked via `parentOrganization`)
  - `WebSite` & `BreadcrumbList`
  - Page-specific entity nodes: `SoftwareApplication` on experiments, sandboxes, utilities, and benchmarks; `TechArticle` on Applied R&D Notebooks; `CollectionPage` on index routes; `ContactPage` on `/collaborate/`.
- **Crawl & Index Controls**: Standard `robots.txt`, XML `sitemap.xml`, `<meta name="robots">`, and HTTP `X-Robots-Tag` headers.

### Tier 2 — Emerging Agent Conventions (Explicitly Labeled)
- **`/llms.txt`**: Concise Markdown index linking all five pillars and maturity labels, prefixed with an explicit epistemic classification noting it is a community convention (not a W3C/IETF standard).
- **`/lab-manifest.json`**: Structured JSON inventory of Sequence Labs experiments, sandboxes, utilities, notes, and staging posture.

## 2. Dual-Profile Build Architecture

| Artifact | Staging Profile (`SITE_ENV=staging` → `dist/`) | Production Verification (`SITE_ENV=production` → `dist-prod-verify/`) |
|---|---|---|
| `<meta name="robots">` | `noindex, nofollow` on all 29 routes | `index, follow` on all 28 routes |
| HTTP `X-Robots-Tag` (`_headers` + Worker) | `noindex, nofollow` | `index, follow` |
| `robots.txt` | `User-agent: *` / `Disallow: /` | `Allow: /`, `Disallow: /review/`, `Sitemap:` pointer |
| `sitemap.xml` | Intentionally empty `<urlset>` (0 URLs) | Populated XML sitemap (all public routes; `/review/` excluded) |
| `/review/` Founder Console | Included | **Excluded completely** |
| Canonical Origin | `https://sequence-labs-staging.workers.dev` | `https://labs.nativesequence.com` (verification build only; never deployed automatically) |

## 3. Live Self-Auditing

Visitors and engineering reviewers can inspect the rendered DOM, Schema.org `@graph`, robots meta, and live `/llms.txt` & `/lab-manifest.json` responses directly in the browser at `/sandboxes/discovery-inspector/`.

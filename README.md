# ai-search-readiness-kit

Zero-dependency Node.js 18+ CLI and copy-paste templates to audit any URL for **AI search readiness (GEO / AEO)** across Google AI Overviews, ChatGPT Search, Perplexity, and Claude Search—without API keys, LLM calls, or third-party packages.

Traditional SEO crawlers check meta tags and status codes, but miss the technical blockers that silently exclude sites from AI answers: accidental `OAI-SearchBot` / `PerplexityBot` blocks in `robots.txt`, soft-404 `/llms.txt` routes, disconnected JSON-LD blocks lacking `sameAs` entity anchors, and empty client-side JS shells.

## Quick Start

Requires **Node.js >= 18** (uses native `fetch`—zero `npm install` needed).

```bash
# Run directly from GitHub
npx --yes github:sufi0900/ai-search-readiness-kit https://example.com

# Or clone and run locally
git clone https://github.com/sufi0900/ai-search-readiness-kit.git
cd ai-search-readiness-kit
node bin/cli.mjs https://example.com
```

### CLI Options

```bash
node bin/cli.mjs https://example.com                   # Human-readable terminal scorecard
node bin/cli.mjs https://example.com --markdown        # Markdown report
node bin/cli.mjs https://example.com --json            # Raw JSON payload
node bin/cli.mjs https://example.com --min-score 80    # Exit code 1 if score < 80 (CI/CD gate)
```

### Sample Output

```text
AI Search Readiness Audit — https://example.com/
Score: 86/100 (Grade B) | HTTP 200
========================================================================
[PASS] AI Crawler Access (robots.txt)       30/30
       5/5 citation bots allowed; 3/5 training bots blocked; 1 sitemap(s) declared.
[WARN] AI Discovery (/llms.txt & Sitemap)   11/20
       llms.txt: missing; sitemap.xml: valid XML.
[PASS] Linked Entity Schema (JSON-LD)       25/25
       1 valid block(s); types: Organization, WebSite, SoftwareApplication; @graph/@id: yes; sameAs: 3.
[PASS] HTML-First Extractability (No-JS)    20/25
       642 raw HTML words; 1 H1 / 5 H2; semantic landmark: yes; canonical: yes.
```

## 100-Point Deterministic Scoring Matrix

| Pillar | Weight | What It Verifies |
| :--- | :---: | :--- |
| **1. AI Crawler Access (`robots.txt`)** | **30 pts** | Separately tests search/citation bots (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `Googlebot`, `Bingbot`) vs. training scrapers (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`, `Applebot-Extended`) using RFC 9309 longest-match rules + `Sitemap` directive. |
| **2. AI Discovery (`/llms.txt` & Sitemap)** | **20 pts** | Checks `/llms.txt` HTTP status, soft-404 HTML detection, Markdown structure (`# H1`, `> summary`, `## sections`, links), and valid XML `/sitemap.xml`. |
| **3. Linked Entity Schema (JSON-LD)** | **25 pts** | Validates all `<script type="application/ld+json">` blocks, detects unified `@graph` / `@id` linking vs. disconnected blocks, checks core entity types, and verifies authoritative `sameAs` anchors (Wikidata, Wikipedia, GitHub, LinkedIn, Crunchbase). |
| **4. HTML-First Extractability (No-JS)** | **25 pts** | Measures raw server-rendered word count, flags empty client-side JS shells (`#root`/`#app`/`#__next`), checks single `<h1>` + `<h2>` hierarchy, `<main>`/`<article>` landmarks, `<title>`, meta description, and `<link rel="canonical">`. |

## 9 Copy-Paste Production Templates

Every failing check in the CLI points directly to a ready-to-use file in [`templates/`](./templates):

- **AI Crawler `robots.txt` Policies**
  - [`templates/robots/allow-citation-block-training.txt`](./templates/robots/allow-citation-block-training.txt) — Allow ChatGPT Search, Perplexity, Claude Search, Google, and Bing while blocking training crawlers.
  - [`templates/robots/allow-all-ai.txt`](./templates/robots/allow-all-ai.txt) — Open access for public docs and open-source hubs.
  - [`templates/robots/strict-search-only.txt`](./templates/robots/strict-search-only.txt) — Traditional search engines only.
- **`/llms.txt` Blueprints**
  - [`templates/llms/saas-product.llms.txt`](./templates/llms/saas-product.llms.txt) — SaaS product, pricing, tools, and docs index.
  - [`templates/llms/docs-and-api.llms.txt`](./templates/llms/docs-and-api.llms.txt) — Developer documentation and REST/SDK reference.
  - [`templates/llms/publisher-blog.llms.txt`](./templates/llms/publisher-blog.llms.txt) — Content publishers, pillar guides, and editorial standards.
- **Linked JSON-LD `@graph` Schemas**
  - [`templates/schema/saas-linked-graph.jsonld`](./templates/schema/saas-linked-graph.jsonld) — `Organization` + `WebSite` + `SoftwareApplication` linked via `@id` and `sameAs`.
  - [`templates/schema/article-eeat-graph.jsonld`](./templates/schema/article-eeat-graph.jsonld) — `Organization` + `Person` (author credentials) + `TechArticle`.
  - [`templates/schema/faq-entity-graph.jsonld`](./templates/schema/faq-entity-graph.jsonld) — `Organization` + `FAQPage` entity graph.

## CI/CD Integration (GitHub Actions)

Gate deployments on a minimum AI search readiness score by copying [`examples/github-actions-aeo-check.yml`](./examples/github-actions-aeo-check.yml) into `.github/workflows/aeo-check.yml`:

```yaml
name: AI Search Readiness Gate
on: [push, pull_request]
jobs:
  aeo-audit:
    runs-on: ubuntu-latest
    steps:
      - name: Run AI Search Readiness Audit
        run: npx --yes github:sufi0900/ai-search-readiness-kit https://your-production-domain.com --min-score 80
```

## Batch Benchmarking

Audit a list of domains (one URL per line) and export aggregate statistics for research or agency audits:

```bash
node scripts/benchmark.mjs domains.txt --out benchmark-results.json --concurrency 5
```

## Visual Browser Tools (Free / No Login)

Prefer an interactive browser interface instead of editing files by hand? Each CLI check maps to a free, no-signup web utility:

| Fix Needed | Free Browser Tool |
| :--- | :--- |
| Configure AI bot-split `robots.txt` rules | [Robots.txt Generator](https://doitwithai.tools/tools/robots-txt-generator) |
| Generate a structured `/llms.txt` file | [llms.txt Generator](https://doitwithai.tools/tools/llms-txt-generator) |
| Build & validate linked JSON-LD `@graph` schema | [Schema Markup Generator](https://doitwithai.tools/tools/schema-markup-generator) & [Structured Data Validator](https://doitwithai.tools/tools/structured-data-validator) |
| Find authoritative Wikidata, Wikipedia & social `sameAs` URLs | [Entity sameAs Finder](https://doitwithai.tools/tools/entity-sameas-finder) |
| Full page-level citation & E-E-A-T audit | [AI Citation Readiness Checker](https://doitwithai.tools/tools/ai-citation-readiness-checker) & [E-E-A-T Content Auditor](https://doitwithai.tools/tools/eeat-content-auditor) |
| Browse 100+ free browser & offline BYOK SEO utilities | [All Free SEO Tools](https://doitwithai.tools/tools) & [Downloadable Offline Toolkit](https://doitwithai.tools/tools/downloadable-ai-tools) |

## Running Tests

```bash
npm test
```

## License

MIT © [Sufian Mustafa](https://github.com/sufi0900)

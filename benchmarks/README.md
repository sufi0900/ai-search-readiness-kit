# 50 Developer & SaaS Sites AI Search Readiness Benchmark (December 2026)

Reproducible dataset generated with `ai-search-readiness-kit` on **December 21, 2026** across 50 public developer, cloud, productivity, and SEO SaaS homepages.

## Reproduce This Benchmark

```bash
node scripts/benchmark.mjs benchmarks/saas-50-domains.txt --out benchmark-results.json --concurrency 8
```

## Key Findings (50/50 Domains Audited)

| Metric | Result |
| :--- | :--- |
| **Average AI Search Readiness Score** | **86.9 / 100** |
| **Grade Distribution** | 29 A · 8 B · 6 C · 7 D · 0 F |
| **Perfect 100/100 Scores** | **14 / 50 (28%)** |
| **Blocking Any AI Citation Bot (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`)** | **0 / 50 (0%)** |
| **Selectively Blocking AI Training Bots (`GPTBot`, `ClaudeBot`, etc.)** | **2 / 50 (4%)** — `figma.com`, `loom.com` |
| **Live, Valid `/llms.txt`** | **40 / 50 (80%)** |
| **Linked JSON-LD `@graph` / `@id` Entity Architecture** | **23 / 50 (46%)** |
| **Disconnected JSON-LD Blocks (No `@graph`/`@id`)** | **17 / 50 (34%)** |
| **Zero Valid JSON-LD on Homepage** | **10 / 50 (20%)** |
| **Authoritative `sameAs` Entity Anchors Present** | **40 / 50 (80%)** |

## Perfect 100/100 Cohort (14 Sites)

`supabase.com`, `netlify.com`, `render.com`, `digitalocean.com`, `upstash.com`, `about.gitlab.com`, `resend.com`, `clerk.com`, `auth0.com`, `sanity.io`, `zapier.com`, `make.com`, `yoast.com`, `brevo.com`.

## Notable Gaps Found

- **Missing `/llms.txt` (10/50):** `ahrefs.com`, `moz.com`, `screamingfrog.co.uk`, `contentful.com`, `hashicorp.com`, `figma.com`, `airtable.com`, `webflow.com`, `miro.com`, `kit.com`.
- **Zero Valid JSON-LD (10/50):** `github.com`, `linear.app`, `fly.io`, `prisma.io`, `datadoghq.com`, `slack.com`, `airtable.com`, `hashicorp.com`, `miro.com`, `kit.com`.
- **Lowest Raw HTML-First Extractability (`8/25`):** `fly.io` and `prisma.io`.

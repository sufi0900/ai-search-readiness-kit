# 100 Famous SaaS Websites: AI Search Readiness Benchmark (December 2026)

Reproducible dataset generated with [`ai-search-readiness-kit`](https://github.com/sufi0900/ai-search-readiness-kit) on **December 21, 2026** across **100 public SaaS homepages** spanning Developer/Cloud, SEO & Content, Email & CRM, Social & Creator, Automation, and AI/LLM platforms.

## Reproduce This Benchmark

```bash
node scripts/benchmark.mjs benchmarks/saas-100-domains.txt --out benchmark-results.json --concurrency 8
```

## Executive Summary (100/100 Sites Audited)

| Metric | Result |
| :--- | :--- |
| **Average AI Search Readiness Score** | **84.5 / 100** |
| **Grade Distribution** | 57 A · 11 B · 13 C · 15 D · 4 F |
| **Perfect 100/100 Scores** | **28 / 100 (28%)** |
| **Blocking Any AI Citation Bot (`OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`)** | **0 / 100 (0%)** |
| **Selectively Blocking AI Training Bots (`GPTBot`, `ClaudeBot`, etc.)** | **4 / 100 (4%)** |
| **Live, Valid `/llms.txt`** | **74 / 100 (74%)** |
| **Linked JSON-LD `@graph` / `@id` Entity Graph** | **42 / 100 (42%)** |
| **Disconnected JSON-LD (No `@graph`/`@id`)** | **34 / 100 (34%)** |
| **Zero Valid JSON-LD on Homepage** | **24 / 100 (24%)** |
| **Authoritative `sameAs` Entity Anchors Present** | **74 / 100 (74%)** |

## Breakdown by SaaS Industry

| Industry | Sites | Avg Score | Live `/llms.txt` | Linked `@graph` | Perfect 100/100 |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Email & CRM** | 13 | **91/100** | 85% | 62% | 6 |
| **Dev & Cloud** | 30 | **88.9/100** | 93% | 40% | 10 |
| **Automation** | 12 | **87.6/100** | 92% | 33% | 4 |
| **SEO & Content** | 15 | **82.9/100** | 47% | 67% | 3 |
| **Social & Creator** | 10 | **79.3/100** | 70% | 20% | 2 |
| **Product & Collab** | 10 | **79/100** | 60% | 30% | 0 |
| **AI & LLM** | 10 | **71.9/100** | 40% | 30% | 3 |

## Full 100-Website Scorecard (Ranked High to Low)

| # | Website | Industry | Score | Grade | robots (30) | llms/Sitemap (20) | Schema (25) | HTML (25) | `/llms.txt` | `@graph` | `sameAs` |
| :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| 1 | https://about.gitlab.com/ | Dev & Cloud | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 15 |
| 2 | https://auth0.com/ | Dev & Cloud | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 7 |
| 3 | https://clerk.com/ | Dev & Cloud | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 4 |
| 4 | https://customer.io/ | Email & CRM | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 3 |
| 5 | https://elevenlabs.io/ | AI & LLM | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 22 |
| 6 | https://render.com/ | Dev & Cloud | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 4 |
| 7 | https://resend.com/ | Dev & Cloud | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 8 |
| 8 | https://runwayml.com/ | AI & LLM | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 8 |
| 9 | https://supabase.com/ | Dev & Cloud | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 7 |
| 10 | https://upstash.com/ | Dev & Cloud | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 5 |
| 11 | https://www.activecampaign.com/ | Email & CRM | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 5 |
| 12 | https://www.activepieces.com/ | Automation | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 6 |
| 13 | https://www.agorapulse.com/ | Social & Creator | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 22 |
| 14 | https://www.apify.com/ | Automation | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 8 |
| 15 | https://www.beehiiv.com/ | Email & CRM | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 7 |
| 16 | https://www.brevo.com/ | Email & CRM | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 6 |
| 17 | https://www.brightedge.com/ | SEO & Content | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 4 |
| 18 | https://www.conductor.com/ | SEO & Content | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 5 |
| 19 | https://www.digitalocean.com/ | Dev & Cloud | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 6 |
| 20 | https://www.intercom.com/ | Email & CRM | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 7 |
| 21 | https://www.jasper.ai/ | AI & LLM | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 5 |
| 22 | https://www.klaviyo.com/ | Email & CRM | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 5 |
| 23 | https://www.make.com/ | Automation | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 5 |
| 24 | https://www.metricool.com/ | Social & Creator | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 8 |
| 25 | https://www.netlify.com/ | Dev & Cloud | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 6 |
| 26 | https://www.sanity.io/ | Dev & Cloud | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 6 |
| 27 | https://yoast.com/ | SEO & Content | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 13 |
| 28 | https://zapier.com/ | Automation | **100** | A | 30 | 20 | 25 | 25 | Yes | Yes | 9 |
| 29 | https://www.atlassian.com/ | Product & Collab | **98** | A | 30 | 20 | 25 | 23 | Yes | Yes | 6 |
| 30 | https://www.notion.so/ | Product & Collab | **98** | A | 30 | 18 | 25 | 25 | Yes | Yes | 5 |
| 31 | https://mailchimp.com/ | Email & CRM | **97** | A | 30 | 20 | 25 | 22 | Yes | Yes | 7 |
| 32 | https://stripe.com/ | Dev & Cloud | **97** | A | 30 | 20 | 25 | 22 | Yes | Yes | 12 |
| 33 | https://www.seobility.net/ | SEO & Content | **96** | A | 30 | 20 | 25 | 21 | Yes | Yes | 7 |
| 34 | https://www.twilio.com/ | Dev & Cloud | **95** | A | 25 | 20 | 25 | 25 | Yes | Yes | 7 |
| 35 | https://ifttt.com/ | Automation | **94** | A | 30 | 20 | 19 | 25 | Yes | No | 7 |
| 36 | https://posthog.com/ | Dev & Cloud | **94** | A | 30 | 20 | 19 | 25 | Yes | No | 3 |
| 37 | https://railway.com/ | Dev & Cloud | **94** | A | 30 | 20 | 19 | 25 | Yes | No | 5 |
| 38 | https://sproutsocial.com/ | Social & Creator | **94** | A | 30 | 20 | 19 | 25 | Yes | No | 8 |
| 39 | https://tray.ai/ | Automation | **94** | A | 30 | 20 | 19 | 25 | Yes | No | 7 |
| 40 | https://www.clay.com/ | Automation | **94** | A | 30 | 20 | 19 | 25 | Yes | No | 2 |
| 41 | https://www.descript.com/ | Social & Creator | **94** | A | 30 | 20 | 19 | 25 | Yes | No | 4 |
| 42 | https://www.frase.io/ | SEO & Content | **94** | A | 30 | 20 | 19 | 25 | Yes | No | 5 |
| 43 | https://www.getresponse.com/ | Email & CRM | **94** | A | 30 | 20 | 19 | 25 | Yes | No | 9 |
| 44 | https://www.gumloop.com/ | Automation | **94** | A | 30 | 20 | 19 | 25 | Yes | No | 3 |
| 45 | https://www.hubspot.com/ | Email & CRM | **93** | A | 25 | 20 | 25 | 23 | Yes | Yes | 7 |
| 46 | https://buffer.com/ | Social & Creator | **92** | A | 30 | 20 | 17 | 25 | Yes | No | 6 |
| 47 | https://n8n.io/ | Automation | **92** | A | 30 | 20 | 17 | 25 | Yes | No | 6 |
| 48 | https://neon.tech/ | Dev & Cloud | **92** | A | 30 | 20 | 17 | 25 | Yes | No | 5 |
| 49 | https://retool.com/ | Product & Collab | **92** | A | 30 | 20 | 17 | 25 | Yes | No | 4 |
| 50 | https://sentry.io/ | Dev & Cloud | **92** | A | 30 | 20 | 17 | 25 | Yes | No | 9 |
| 51 | https://www.convex.dev/ | Dev & Cloud | **92** | A | 30 | 20 | 17 | 25 | Yes | No | 4 |
| 52 | https://www.framer.com/ | Product & Collab | **92** | A | 30 | 20 | 17 | 25 | Yes | No | 6 |
| 53 | https://www.postman.com/ | Dev & Cloud | **92** | A | 30 | 20 | 17 | 25 | Yes | No | 7 |
| 54 | https://www.semrush.com/ | SEO & Content | **92** | A | 30 | 20 | 17 | 25 | Yes | No | 6 |
| 55 | https://www.cloudflare.com/ | Dev & Cloud | **91** | A | 30 | 20 | 19 | 22 | Yes | No | 3 |
| 56 | https://www.mailerlite.com/ | Email & CRM | **90** | A | 30 | 20 | 19 | 21 | Yes | No | 8 |
| 57 | https://www.surferseo.com/ | SEO & Content | **90** | A | 25 | 15 | 25 | 25 | Yes | Yes | 6 |
| 58 | https://planetscale.com/ | Dev & Cloud | **89** | B | 30 | 20 | 14 | 25 | Yes | No | 3 |
| 59 | https://vercel.com/ | Dev & Cloud | **89** | B | 30 | 15 | 19 | 25 | Yes | No | 11 |
| 60 | https://www.loom.com/ | Product & Collab | **89** | B | 30 | 17 | 17 | 25 | Yes | No | 5 |
| 61 | https://www.algolia.com/ | Dev & Cloud | **88** | B | 30 | 18 | 19 | 21 | Yes | No | 6 |
| 62 | https://turso.tech/ | Dev & Cloud | **87** | B | 30 | 17 | 19 | 21 | Yes | No | 5 |
| 63 | https://www.botify.com/ | SEO & Content | **85** | B | 30 | 5 | 25 | 25 | No | Yes | 4 |
| 64 | https://moz.com/ | SEO & Content | **83** | B | 30 | 5 | 23 | 25 | No | Yes | 5 |
| 65 | https://rankmath.com/ | SEO & Content | **82** | B | 30 | 5 | 22 | 25 | No | Yes | 2 |
| 66 | https://www.workato.com/ | Automation | **82** | B | 30 | 20 | 7 | 25 | Yes | No | 0 |
| 67 | https://ahrefs.com/ | SEO & Content | **80** | B | 25 | 5 | 25 | 25 | No | Yes | 8 |
| 68 | https://www.screamingfrog.co.uk/ | SEO & Content | **80** | B | 25 | 5 | 25 | 25 | No | Yes | 5 |
| 69 | https://www.contentful.com/ | Dev & Cloud | **79** | C | 30 | 5 | 19 | 25 | No | No | 6 |
| 70 | https://later.com/ | Social & Creator | **77** | C | 30 | 5 | 17 | 25 | No | No | 8 |
| 71 | https://www.anthropic.com/ | AI & LLM | **77** | C | 30 | 5 | 17 | 25 | No | No | 5 |
| 72 | https://www.campaignmonitor.com/ | Email & CRM | **77** | C | 30 | 5 | 17 | 25 | No | No | 4 |
| 73 | https://www.figma.com/ | Product & Collab | **77** | C | 30 | 5 | 17 | 25 | No | No | 6 |
| 74 | https://github.com/ | Dev & Cloud | **75** | C | 30 | 20 | 0 | 25 | Yes | No | 0 |
| 75 | https://linear.app/ | Dev & Cloud | **75** | C | 30 | 20 | 0 | 25 | Yes | No | 0 |
| 76 | https://slack.com/ | Product & Collab | **75** | C | 30 | 20 | 0 | 25 | Yes | No | 0 |
| 77 | https://www.constantcontact.com/ | Email & CRM | **72** | C | 30 | 20 | 0 | 22 | Yes | No | 0 |
| 78 | https://www.datadoghq.com/ | Dev & Cloud | **70** | C | 30 | 20 | 0 | 20 | Yes | No | 0 |
| 79 | https://www.hootsuite.com/ | Social & Creator | **70** | C | 30 | 15 | 0 | 25 | Yes | No | 0 |
| 80 | https://riverside.fm/ | Social & Creator | **68** | C | 25 | 5 | 17 | 21 | No | No | 15 |
| 81 | https://replicate.com/ | AI & LLM | **66** | C | 30 | 15 | 0 | 21 | Yes | No | 0 |
| 82 | https://huggingface.co/ | AI & LLM | **60** | D | 30 | 5 | 0 | 25 | No | No | 0 |
| 83 | https://kit.com/ | Email & CRM | **60** | D | 30 | 5 | 0 | 25 | No | No | 0 |
| 84 | https://www.airtable.com/ | Product & Collab | **60** | D | 30 | 5 | 0 | 25 | No | No | 0 |
| 85 | https://www.copy.ai/ | AI & LLM | **60** | D | 30 | 5 | 0 | 25 | No | No | 0 |
| 86 | https://www.grammarly.com/ | AI & LLM | **60** | D | 30 | 5 | 0 | 25 | No | No | 0 |
| 87 | https://www.hashicorp.com/ | Dev & Cloud | **60** | D | 30 | 5 | 0 | 25 | No | No | 0 |
| 88 | https://www.seoclarity.net/ | SEO & Content | **60** | D | 30 | 5 | 0 | 25 | No | No | 0 |
| 89 | https://fly.io/ | Dev & Cloud | **58** | D | 30 | 20 | 0 | 8 | Yes | No | 0 |
| 90 | https://www.prisma.io/ | Dev & Cloud | **58** | D | 30 | 20 | 0 | 8 | Yes | No | 0 |
| 91 | https://www.typefully.com/ | Social & Creator | **58** | D | 30 | 20 | 0 | 8 | Yes | No | 0 |
| 92 | https://miro.com/ | Product & Collab | **57** | D | 30 | 5 | 0 | 22 | No | No | 0 |
| 93 | https://www.bardeen.ai/ | Automation | **56** | D | 30 | 5 | 0 | 21 | No | No | 0 |
| 94 | https://www.marketmuse.com/ | SEO & Content | **55** | D | 20 | 0 | 10 | 25 | No | No | 0 |
| 95 | https://openai.com/ | AI & LLM | **54** | D | 30 | 5 | 0 | 19 | No | No | 0 |
| 96 | https://webflow.com/ | Product & Collab | **52** | D | 0 | 5 | 25 | 22 | No | Yes | 6 |
| 97 | https://www.clearscope.io/ | SEO & Content | **47** | F | 25 | 0 | 0 | 22 | No | No | 0 |
| 98 | https://www.pipedream.com/ | Automation | **45** | F | 0 | 20 | 0 | 25 | Yes | No | 0 |
| 99 | https://www.perplexity.ai/ | AI & LLM | **42** | F | 30 | 5 | 0 | 7 | No | No | 0 |
| 100 | https://www.canva.com/ | Social & Creator | **40** | F | 30 | 5 | 0 | 5 | No | No | 0 |

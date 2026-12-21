import { TOOL_LINKS } from '../links.mjs';

const AUTHORITATIVE_SAMEAS_DOMAINS = [
  'wikidata.org',
  'wikipedia.org',
  'github.com',
  'linkedin.com',
  'crunchbase.com',
  'x.com',
  'twitter.com',
  'youtube.com',
  'g2.com',
  'producthunt.com',
];

function extractJsonLdBlocks(html) {
  const blocks = [];
  const regex = /<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    const raw = match[1].trim();
    if (!raw) continue;
    try {
      blocks.push({ valid: true, data: JSON.parse(raw) });
    } catch (err) {
      blocks.push({ valid: false, error: err.message });
    }
  }
  return blocks;
}

function collectNodes(node, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (Array.isArray(node)) {
    for (const item of node) collectNodes(item, out);
    return out;
  }
  if (Array.isArray(node['@graph'])) {
    collectNodes(node['@graph'], out);
  } else {
    out.push(node);
  }
  return out;
}

function extractSameAsUrls(nodes) {
  const urls = new Set();
  const walk = (obj) => {
    if (!obj || typeof obj !== 'object') return;
    if (Array.isArray(obj)) {
      for (const item of obj) walk(item);
      return;
    }
    if (obj.sameAs) {
      const list = Array.isArray(obj.sameAs) ? obj.sameAs : [obj.sameAs];
      for (const u of list) {
        if (typeof u === 'string' && /^https?:\/\//i.test(u)) urls.add(u.trim());
      }
    }
    for (const val of Object.values(obj)) {
      if (val && typeof val === 'object') walk(val);
    }
  };
  walk(nodes);
  return [...urls];
}

/**
 * Audit JSON-LD structured data, @graph/@id linking, and sameAs entity anchors (25 pts max).
 */
export function checkSchema(html) {
  const blocks = extractJsonLdBlocks(html);
  const validBlocks = blocks.filter((b) => b.valid);
  const invalidBlocks = blocks.filter((b) => !b.valid);
  const findings = [];
  let score = 0;

  if (invalidBlocks.length > 0) {
    findings.push({
      severity: 'error',
      message: `${invalidBlocks.length} JSON-LD <script> block(s) failed JSON.parse() and will be ignored by search engines and LLMs.`,
      template: 'templates/schema/saas-linked-graph.jsonld',
      toolUrl: TOOL_LINKS.structuredDataValidator,
    });
  }

  if (validBlocks.length === 0) {
    findings.push({
      severity: 'error',
      message: 'No valid JSON-LD structured data found in server HTML. Add a linked @graph with Organization, WebSite, and page-level schema.',
      template: 'templates/schema/saas-linked-graph.jsonld',
      toolUrl: TOOL_LINKS.schemaMarkupGenerator,
    });
    return {
      pillar: 'Linked Entity Schema (JSON-LD)',
      score: 0,
      maxScore: 25,
      status: 'fail',
      summary: 'No valid JSON-LD blocks found.',
      blockCount: blocks.length,
      types: [],
      hasGraphOrIds: false,
      sameAsUrls: [],
      findings,
    };
  }

  score += 7;

  const nodes = [];
  let usesGraph = false;
  for (const b of validBlocks) {
    if (b.data && typeof b.data === 'object' && Array.isArray(b.data['@graph'])) {
      usesGraph = true;
    }
    collectNodes(b.data, nodes);
  }

  const types = new Set();
  const ids = new Set();
  for (const node of nodes) {
    if (node['@type']) {
      const tList = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
      for (const t of tList) types.add(String(t));
    }
    if (typeof node['@id'] === 'string' && node['@id'].trim()) {
      ids.add(node['@id'].trim());
    }
  }

  const hasGraphOrIds = usesGraph || ids.size >= 2;
  if (hasGraphOrIds) {
    score += 6;
  } else {
    findings.push({
      severity: 'warn',
      message: `Found ${validBlocks.length} disconnected JSON-LD block(s) without @graph / @id entity links. Connect Organization, WebSite, Person, and page nodes via @id.`,
      template: 'templates/schema/saas-linked-graph.jsonld',
      toolUrl: TOOL_LINKS.schemaMarkupGenerator,
    });
  }

  const coreEntityTypes = [
    'Organization',
    'Corporation',
    'LocalBusiness',
    'Person',
    'WebSite',
    'SoftwareApplication',
    'WebApplication',
    'Article',
    'BlogPosting',
    'TechArticle',
    'FAQPage',
    'Product',
  ];
  const matchedCore = [...types].filter((t) => coreEntityTypes.includes(t));
  if (matchedCore.length >= 2) {
    score += 5;
  } else if (matchedCore.length === 1) {
    score += 3;
    findings.push({
      severity: 'warn',
      message: `Only 1 core entity type detected (${matchedCore[0]}). Pair Organization/WebSite with page-specific schema (Article, SoftwareApplication, or FAQPage).`,
      template: 'templates/schema/article-eeat-graph.jsonld',
      toolUrl: TOOL_LINKS.schemaMarkupGenerator,
    });
  } else {
    findings.push({
      severity: 'warn',
      message: 'No core entity types (Organization, WebSite, Person, Article, SoftwareApplication, FAQPage) detected.',
      template: 'templates/schema/saas-linked-graph.jsonld',
      toolUrl: TOOL_LINKS.schemaMarkupGenerator,
    });
  }

  const sameAsUrls = extractSameAsUrls(nodes);
  const authoritativeSameAs = sameAsUrls.filter((u) =>
    AUTHORITATIVE_SAMEAS_DOMAINS.some((d) => u.toLowerCase().includes(d))
  );

  if (authoritativeSameAs.length >= 2) {
    score += 7;
  } else if (sameAsUrls.length >= 1) {
    score += 4;
    findings.push({
      severity: 'warn',
      message: `Only ${sameAsUrls.length} sameAs URL found. Add at least 2 authoritative entity anchors (Wikidata, Wikipedia, GitHub, LinkedIn, Crunchbase).`,
      template: 'templates/schema/saas-linked-graph.jsonld',
      toolUrl: TOOL_LINKS.entitySameAsFinder,
    });
  } else {
    findings.push({
      severity: 'warn',
      message: 'No `sameAs` entity URLs found in JSON-LD. Add `sameAs` links (Wikidata, GitHub, LinkedIn) so LLMs can disambiguate your brand/author.',
      template: 'templates/schema/saas-linked-graph.jsonld',
      toolUrl: TOOL_LINKS.entitySameAsFinder,
    });
  }

  const status = score >= 20 ? 'pass' : score >= 12 ? 'warn' : 'fail';
  const summary = `${validBlocks.length} valid block(s); types: ${[...types].slice(0, 6).join(', ') || 'none'}; @graph/@id: ${hasGraphOrIds ? 'yes' : 'no'}; sameAs: ${sameAsUrls.length}.`;

  return {
    pillar: 'Linked Entity Schema (JSON-LD)',
    score,
    maxScore: 25,
    status,
    summary,
    blockCount: validBlocks.length,
    types: [...types],
    hasGraphOrIds,
    sameAsUrls,
    findings,
  };
}

import { checkRobots } from './checks/robots.mjs';
import { checkDiscovery } from './checks/llmsTxt.mjs';
import { checkSchema } from './checks/schema.mjs';
import { checkExtractability } from './checks/extractability.mjs';

const DEFAULT_USER_AGENT =
  process.env.AEO_USER_AGENT ||
  'ai-search-readiness-kit/1.0 (+https://github.com/sufi0900/ai-search-readiness-kit)';

export function normalizeUrl(input) {
  const trimmed = String(input || '').trim();
  if (!trimmed) throw new Error('URL is required');
  const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const parsed = new URL(withProto);
  return {
    href: parsed.href,
    origin: parsed.origin,
    pathname: parsed.pathname || '/',
  };
}

export function createFetcher({ timeoutMs = 12000, userAgent = DEFAULT_USER_AGENT } = {}) {
  return async function fetchUrl(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url, {
        method: 'GET',
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'User-Agent': userAgent,
          Accept: 'text/html,text/plain,application/xml,application/xhtml+xml;q=0.9,*/*;q=0.8',
        },
      });
      const text = await response.text();
      return {
        ok: response.ok,
        status: response.status,
        url: response.url,
        headers: response.headers,
        text,
      };
    } finally {
      clearTimeout(timer);
    }
  };
}

export function gradeScore(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 65) return 'C';
  if (score >= 50) return 'D';
  return 'F';
}

/**
 * Run all 4 AI search readiness checks against a target URL.
 */
export async function auditUrl(rawUrl, options = {}) {
  const { href, origin, pathname } = normalizeUrl(rawUrl);
  const fetchFn = options.fetchFn || createFetcher(options);

  const [pageRes, robots] = await Promise.all([
    fetchFn(href).catch((err) => ({ ok: false, status: 0, text: '', error: err.message })),
    checkRobots(origin, pathname, fetchFn),
  ]);

  const discovery = await checkDiscovery(origin, robots.sitemapsInRobots, fetchFn);

  let schema;
  let extractability;
  if (!pageRes.ok && !pageRes.text) {
    const msg = pageRes.error || `HTTP ${pageRes.status}`;
    schema = {
      pillar: 'Linked Entity Schema (JSON-LD)',
      score: 0,
      maxScore: 25,
      status: 'fail',
      summary: `Could not fetch target page (${msg}).`,
      blockCount: 0,
      types: [],
      hasGraphOrIds: false,
      sameAsUrls: [],
      findings: [{ severity: 'error', message: `Failed to fetch ${href}: ${msg}` }],
    };
    extractability = {
      pillar: 'HTML-First Extractability (No-JS)',
      score: 0,
      maxScore: 25,
      status: 'fail',
      summary: `Could not fetch target page (${msg}).`,
      metrics: null,
      findings: [{ severity: 'error', message: `Failed to fetch ${href}: ${msg}` }],
    };
  } else {
    schema = checkSchema(pageRes.text);
    extractability = checkExtractability(pageRes.text);
  }

  const pillars = [robots, discovery, schema, extractability];
  const totalScore = pillars.reduce((sum, p) => sum + p.score, 0);
  const maxScore = pillars.reduce((sum, p) => sum + p.maxScore, 0);

  return {
    url: href,
    finalUrl: pageRes.url || href,
    httpStatus: pageRes.status || 0,
    auditedAt: new Date().toISOString(),
    score: totalScore,
    maxScore,
    grade: gradeScore(totalScore),
    pillars: {
      robots,
      discovery,
      schema,
      extractability,
    },
  };
}

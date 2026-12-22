import { TOOL_LINKS } from '../links.mjs';

const JS_WARNING_PATTERN =
  /enable\s+javascript|javascript\s+(is\s+)?required|requires\s+javascript|turn\s+on\s+javascript/i;

function stripNonContentHtml(html) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript\b[^>]*>([\s\S]*?)<\/noscript>/gi, (_match, inner) => {
      const plain = inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const wordCount = plain ? plain.split(/\s+/).length : 0;
      // Strip short "Please enable JavaScript" notices, but KEEP full SSR fallback HTML inside <noscript>
      if (wordCount < 25 && JS_WARNING_PATTERN.test(plain)) return ' ';
      return ` ${inner} `;
    })
    .replace(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getMetaContent(html, attrName, attrValue) {
  const regex = new RegExp(
    `<meta\\b[^>]*${attrName}=["']${attrValue}["'][^>]*content=["']([^"']+)["'][^>]*>|<meta\\b[^>]*content=["']([^"']+)["'][^>]*${attrName}=["']${attrValue}["'][^>]*>`,
    'i'
  );
  const m = html.match(regex);
  return m ? (m[1] || m[2] || '').trim() : '';
}

/**
 * Audit HTML-first extractability (what AI crawlers see with JS disabled) (25 pts max).
 */
export function checkExtractability(html) {
  const findings = [];
  let score = 0;

  const visibleText = stripNonContentHtml(html);
  const words = visibleText ? visibleText.split(/\s+/).filter((w) => w.length > 1) : [];
  const wordCount = words.length;

  // 1. Server-rendered text volume (8 pts)
  const jsShellPattern = /<div\b[^>]*id=["'](root|app|__next)["'][^>]*>\s*<\/div>/i;
  const hasJsRequiredNotice = /<noscript\b[^>]*>[\s\S]{0,250}?(?:enable\s+javascript|javascript\s+(?:is\s+)?required)[\s\S]{0,250}?<\/noscript>/i.test(
    html
  );
  const looksLikeEmptyJsShell = (jsShellPattern.test(html) || hasJsRequiredNotice) && wordCount < 100;

  if (wordCount >= 250 && !looksLikeEmptyJsShell) {
    score += 8;
  } else if (wordCount >= 100 && !looksLikeEmptyJsShell) {
    score += 5;
    findings.push({
      severity: 'warn',
      message: `Initial server HTML contains only ${wordCount} words. Ensure primary answers and definitions render server-side without requiring JavaScript.`,
      template: 'templates/llms/saas-product.llms.txt',
      toolUrl: TOOL_LINKS.aiCitationReadinessChecker,
    });
  } else {
    findings.push({
      severity: 'error',
      message: looksLikeEmptyJsShell
        ? `Empty client-side JS shell detected (${wordCount} words in raw HTML). Most AI search fetchers do not execute JavaScript—enable SSR or static pre-rendering.`
        : `Very thin server HTML (${wordCount} words). If this is a minimalist page, that may be intentional; otherwise ensure core copy renders server-side.`,
      template: 'templates/llms/saas-product.llms.txt',
      toolUrl: TOOL_LINKS.aiCitationReadinessChecker,
    });
  }

  // 2. Heading hierarchy: exactly 1 H1 + at least 2 H2s (6 pts)
  const h1Count = (html.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/gi) || []).length;
  const h2Count = (html.match(/<h2\b[^>]*>[\s\S]*?<\/h2>/gi) || []).length;

  if (h1Count === 1 && h2Count >= 2) {
    score += 6;
  } else if (h1Count >= 1) {
    score += 3;
    findings.push({
      severity: 'warn',
      message: `Heading structure: found ${h1Count} <h1> and ${h2Count} <h2> tag(s). Use 1 clear <h1> and descriptive <h2> sections for chunk-level AI extraction.`,
      template: 'templates/schema/article-eeat-graph.jsonld',
      toolUrl: TOOL_LINKS.aiCitationReadinessChecker,
    });
  } else {
    findings.push({
      severity: 'error',
      message: 'No <h1> heading found in initial server HTML.',
      template: 'templates/schema/article-eeat-graph.jsonld',
      toolUrl: TOOL_LINKS.aiCitationReadinessChecker,
    });
  }

  // 3. Semantic HTML5 landmarks (<main> or <article>) (4 pts)
  const hasMainOrArticle = /<(main|article)\b/i.test(html);
  if (hasMainOrArticle) {
    score += 4;
  } else {
    findings.push({
      severity: 'warn',
      message: 'No <main> or <article> semantic HTML5 landmark found. Wrapping core content helps crawlers separate body text from nav/footer boilerplate.',
      template: 'templates/schema/article-eeat-graph.jsonld',
      toolUrl: TOOL_LINKS.eeatContentAuditor,
    });
  }

  // 4. Title + meta description + canonical (7 pts)
  const titleMatch = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : '';
  const metaDesc = getMetaContent(html, 'name', 'description');
  const hasCanonical = /<link\b[^>]*rel=["']canonical["'][^>]*href=["'][^"']+["'][^>]*>|<link\b[^>]*href=["'][^"']+["'][^>]*rel=["']canonical["'][^>]*>/i.test(
    html
  );

  if (title.length >= 10) score += 2;
  else {
    findings.push({
      severity: 'error',
      message: 'Missing or overly short <title> tag in server HTML.',
      template: 'templates/schema/saas-linked-graph.jsonld',
      toolUrl: TOOL_LINKS.aiCitationReadinessChecker,
    });
  }

  if (metaDesc.length >= 40) score += 2;
  else {
    findings.push({
      severity: 'warn',
      message: 'Missing or overly short <meta name="description"> tag.',
      template: 'templates/schema/saas-linked-graph.jsonld',
      toolUrl: TOOL_LINKS.aiCitationReadinessChecker,
    });
  }

  if (hasCanonical) score += 3;
  else {
    findings.push({
      severity: 'warn',
      message: 'No <link rel="canonical"> tag found. Explicit canonicals prevent duplicate-URL citation splitting.',
      template: 'templates/schema/saas-linked-graph.jsonld',
      toolUrl: TOOL_LINKS.aiCitationReadinessChecker,
    });
  }

  const status = score >= 20 ? 'pass' : score >= 13 ? 'warn' : 'fail';
  const summary = `${wordCount} raw HTML words; ${h1Count} H1 / ${h2Count} H2; semantic landmark: ${hasMainOrArticle ? 'yes' : 'no'}; canonical: ${hasCanonical ? 'yes' : 'no'}.`;

  return {
    pillar: 'HTML-First Extractability (No-JS)',
    score,
    maxScore: 25,
    status,
    summary,
    metrics: {
      wordCount,
      h1Count,
      h2Count,
      hasMainOrArticle,
      hasTitle: title.length >= 10,
      hasMetaDescription: metaDesc.length >= 40,
      hasCanonical,
      looksLikeEmptyJsShell,
    },
    findings,
  };
}

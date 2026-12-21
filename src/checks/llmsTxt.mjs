import { TOOL_LINKS } from '../links.mjs';

/**
 * Audit /llms.txt structure and /sitemap.xml presence (20 pts max).
 * - /llms.txt present & non-HTML (8 pts)
 * - Valid llms.txt Markdown structure: H1, blockquote summary, ## section, links (7 pts)
 * - /sitemap.xml present & XML (5 pts)
 */
export async function checkDiscovery(origin, sitemapsInRobots, fetchFn) {
  const findings = [];
  let score = 0;

  const llmsUrl = `${origin}/llms.txt`;
  let llmsPresent = false;
  let llmsChecks = {
    hasH1: false,
    hasSummaryBlockquote: false,
    hasSections: false,
    linkCount: 0,
  };

  try {
    const res = await fetchFn(llmsUrl);
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const looksLikeHtml =
      contentType.includes('text/html') ||
      /^\s*<!doctype\s+html/i.test(res.text) ||
      /^\s*<html[\s>]/i.test(res.text);

    if (res.ok && !looksLikeHtml && res.text.trim().length > 20) {
      llmsPresent = true;
      score += 8;

      const text = res.text;
      llmsChecks.hasH1 = /^#\s+\S+/m.test(text);
      llmsChecks.hasSummaryBlockquote = /^>\s+\S+/m.test(text);
      llmsChecks.hasSections = /^##\s+\S+/m.test(text);
      llmsChecks.linkCount = (text.match(/\[[^\]]+\]\(https?:\/\/[^)]+\)/g) || []).length;

      if (llmsChecks.hasH1) score += 2;
      else {
        findings.push({
          severity: 'warn',
          message: '/llms.txt is missing a top-level `# Brand / Site Name` H1 heading.',
          template: 'templates/llms/saas-product.llms.txt',
          toolUrl: TOOL_LINKS.llmsTxtGenerator,
        });
      }

      if (llmsChecks.hasSummaryBlockquote) score += 2;
      else {
        findings.push({
          severity: 'warn',
          message: '/llms.txt is missing a `> concise summary` blockquote directly below the H1.',
          template: 'templates/llms/saas-product.llms.txt',
          toolUrl: TOOL_LINKS.llmsTxtGenerator,
        });
      }

      if (llmsChecks.hasSections && llmsChecks.linkCount >= 2) {
        score += 3;
      } else {
        findings.push({
          severity: 'warn',
          message: `/llms.txt needs organized \`##\` sections with curated Markdown links (found ${llmsChecks.linkCount} link(s)).`,
          template: 'templates/llms/saas-product.llms.txt',
          toolUrl: TOOL_LINKS.llmsTxtGenerator,
        });
      }
    } else {
      findings.push({
        severity: 'warn',
        message: looksLikeHtml
          ? '/llms.txt returned an HTML page (likely a soft-404 SPA fallback) instead of plain text/Markdown.'
          : `/llms.txt not found (HTTP ${res.status}). Adding an optional /llms.txt helps LLM agents discover key docs and canonical pages.`,
        template: 'templates/llms/saas-product.llms.txt',
        toolUrl: TOOL_LINKS.llmsTxtGenerator,
      });
    }
  } catch (err) {
    findings.push({
      severity: 'warn',
      message: `Could not fetch /llms.txt (${err.message}).`,
      template: 'templates/llms/saas-product.llms.txt',
      toolUrl: TOOL_LINKS.llmsTxtGenerator,
    });
  }

  const sitemapUrl = sitemapsInRobots?.[0] || `${origin}/sitemap.xml`;
  let sitemapPresent = false;
  try {
    const res = await fetchFn(sitemapUrl);
    const isXml =
      res.ok &&
      (/<urlset[\s>]/i.test(res.text) ||
        /<sitemapindex[\s>]/i.test(res.text) ||
        (res.headers.get('content-type') || '').includes('xml'));
    if (isXml) {
      sitemapPresent = true;
      score += 5;
    } else {
      findings.push({
        severity: 'error',
        message: `Sitemap at ${sitemapUrl} did not return valid XML (HTTP ${res.status}).`,
        template: 'templates/robots/allow-citation-block-training.txt',
        toolUrl: TOOL_LINKS.allFreeTools,
      });
    }
  } catch (err) {
    findings.push({
      severity: 'error',
      message: `Could not fetch sitemap at ${sitemapUrl} (${err.message}).`,
      template: 'templates/robots/allow-citation-block-training.txt',
      toolUrl: TOOL_LINKS.allFreeTools,
    });
  }

  const status = score >= 17 ? 'pass' : score >= 10 ? 'warn' : 'fail';
  const summary = `llms.txt: ${llmsPresent ? `present (${llmsChecks.linkCount} links)` : 'missing'}; sitemap.xml: ${sitemapPresent ? 'valid XML' : 'missing/invalid'}.`;

  return {
    pillar: 'AI Discovery (/llms.txt & Sitemap)',
    score,
    maxScore: 20,
    status,
    summary,
    llmsPresent,
    llmsChecks,
    sitemapPresent,
    sitemapUrl,
    findings,
  };
}

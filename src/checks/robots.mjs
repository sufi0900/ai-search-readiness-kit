import { TOOL_LINKS } from '../links.mjs';

/**
 * Search / citation crawlers required for appearing in AI answers.
 */
export const CITATION_BOTS = [
  { name: 'OAI-SearchBot', vendor: 'OpenAI (ChatGPT Search)' },
  { name: 'PerplexityBot', vendor: 'Perplexity Search' },
  { name: 'Claude-SearchBot', vendor: 'Anthropic (Claude Search)' },
  { name: 'Googlebot', vendor: 'Google Search / AI Overviews' },
  { name: 'Bingbot', vendor: 'Bing / Microsoft Copilot' },
];

/**
 * Model training crawlers (blocking these does not block AI search citations).
 */
export const TRAINING_BOTS = [
  { name: 'GPTBot', vendor: 'OpenAI Training' },
  { name: 'ClaudeBot', vendor: 'Anthropic Training' },
  { name: 'Google-Extended', vendor: 'Google AI Training' },
  { name: 'CCBot', vendor: 'Common Crawl' },
  { name: 'Applebot-Extended', vendor: 'Apple Intelligence Training' },
];

/**
 * Parse robots.txt into user-agent groups.
 * @param {string} raw
 */
export function parseRobotsTxt(raw) {
  const groups = [];
  let currentAgents = [];
  let currentRules = [];
  const sitemaps = [];

  const lines = raw.split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.replace(/#.*$/, '').trim();
    if (!line) continue;

    const colonIndex = line.indexOf(':');
    if (colonIndex === -1) continue;

    const directive = line.slice(0, colonIndex).trim().toLowerCase();
    const value = line.slice(colonIndex + 1).trim();

    if (directive === 'sitemap' && value) {
      sitemaps.push(value);
      continue;
    }

    if (directive === 'user-agent') {
      if (currentRules.length > 0 && currentAgents.length > 0) {
        groups.push({ agents: currentAgents, rules: currentRules });
        currentAgents = [];
        currentRules = [];
      }
      if (value) currentAgents.push(value.toLowerCase());
    } else if (directive === 'allow' || directive === 'disallow') {
      if (currentAgents.length > 0) {
        currentRules.push({ type: directive, path: value });
      }
    }
  }

  if (currentAgents.length > 0) {
    groups.push({ agents: currentAgents, rules: currentRules });
  }

  return { groups, sitemaps };
}

function ruleMatchesPath(rulePath, targetPath) {
  if (rulePath === '') return false; // Empty Disallow means allow all
  const escaped = rulePath
    .replace(/[.+?^${}()|[\]\\]/g, '\\$&')
    .replace(/\*/g, '.*');
  const pattern = rulePath.endsWith('$')
    ? `^${escaped.slice(0, -2)}$`
    : `^${escaped}`;
  return new RegExp(pattern).test(targetPath);
}

/**
 * Evaluate whether a bot is allowed to crawl a given path (RFC 9309 longest-match).
 */
export function isBotAllowed(parsed, botName, targetPath = '/') {
  const lower = botName.toLowerCase();

  const exactGroups = parsed.groups.filter((g) => g.agents.includes(lower));
  const matchingGroups =
    exactGroups.length > 0
      ? exactGroups
      : parsed.groups.filter((g) => g.agents.includes('*'));

  if (matchingGroups.length === 0) {
    return { allowed: true, matchedBy: 'default', rule: null };
  }

  let bestRule = null;
  let bestLen = -1;

  for (const group of matchingGroups) {
    for (const rule of group.rules) {
      if (rule.type === 'disallow' && rule.path === '') continue;
      if (ruleMatchesPath(rule.path, targetPath)) {
        const len = rule.path.length;
        // RFC 9309: longest match wins; on tie, Allow wins over Disallow
        if (len > bestLen || (len === bestLen && rule.type === 'allow')) {
          bestLen = len;
          bestRule = rule;
        }
      }
    }
  }

  const matchedBy = exactGroups.length > 0 ? botName : '*';
  if (!bestRule) {
    return { allowed: true, matchedBy, rule: null };
  }

  return {
    allowed: bestRule.type === 'allow',
    matchedBy,
    rule: `${bestRule.type === 'allow' ? 'Allow' : 'Disallow'}: ${bestRule.path}`,
  };
}

/**
 * Audit robots.txt for AI search/citation vs training crawler policy (30 pts max).
 */
export async function checkRobots(origin, targetPath, fetchFn) {
  const url = `${origin}/robots.txt`;
  const findings = [];
  let score = 0;

  let res;
  try {
    res = await fetchFn(url);
  } catch (err) {
    return {
      pillar: 'AI Crawler Access (robots.txt)',
      score: 0,
      maxScore: 30,
      status: 'fail',
      summary: `Could not fetch ${url}: ${err.message}`,
      citationBots: [],
      trainingBots: [],
      sitemapsInRobots: [],
      findings: [
        {
          severity: 'error',
          message: `Failed to fetch /robots.txt (${err.message}).`,
          template: 'templates/robots/allow-citation-block-training.txt',
          toolUrl: TOOL_LINKS.robotsTxtGenerator,
        },
      ],
    };
  }

  if (res.status === 404) {
    score = 20;
    findings.push({
      severity: 'warn',
      message: 'No /robots.txt found (404). AI crawlers are allowed by default, but you have no explicit bot-split policy or Sitemap directive.',
      template: 'templates/robots/allow-citation-block-training.txt',
      toolUrl: TOOL_LINKS.robotsTxtGenerator,
    });
    return {
      pillar: 'AI Crawler Access (robots.txt)',
      score,
      maxScore: 30,
      status: 'warn',
      summary: 'No /robots.txt found (defaults to allow all).',
      citationBots: CITATION_BOTS.map((b) => ({ ...b, allowed: true, matchedBy: 'no-robots-txt', rule: null })),
      trainingBots: TRAINING_BOTS.map((b) => ({ ...b, allowed: true, matchedBy: 'no-robots-txt', rule: null })),
      sitemapsInRobots: [],
      findings,
    };
  }

  if (!res.ok) {
    return {
      pillar: 'AI Crawler Access (robots.txt)',
      score: 0,
      maxScore: 30,
      status: 'fail',
      summary: `/robots.txt returned HTTP ${res.status}. Crawlers may treat 5xx errors as full disallow.`,
      citationBots: [],
      trainingBots: [],
      sitemapsInRobots: [],
      findings: [
        {
          severity: 'error',
          message: `/robots.txt returned HTTP ${res.status}. Fix server response so AI search bots can verify crawl permissions.`,
          template: 'templates/robots/allow-citation-block-training.txt',
          toolUrl: TOOL_LINKS.robotsTxtGenerator,
        },
      ],
    };
  }

  const parsed = parseRobotsTxt(res.text);
  const citationResults = CITATION_BOTS.map((bot) => ({
    ...bot,
    ...isBotAllowed(parsed, bot.name, targetPath),
  }));
  const trainingResults = TRAINING_BOTS.map((bot) => ({
    ...bot,
    ...isBotAllowed(parsed, bot.name, targetPath),
  }));

  const allowedCitationCount = citationResults.filter((b) => b.allowed).length;
  const blockedCitationBots = citationResults.filter((b) => !b.allowed);
  const blockedTrainingCount = trainingResults.filter((b) => !b.allowed).length;

  score += allowedCitationCount * 5;

  if (parsed.sitemaps.length > 0) {
    score += 5;
  } else {
    findings.push({
      severity: 'warn',
      message: 'No Sitemap directive declared in /robots.txt.',
      template: 'templates/robots/allow-citation-block-training.txt',
      toolUrl: TOOL_LINKS.robotsTxtGenerator,
    });
  }

  if (blockedCitationBots.length > 0) {
    const names = blockedCitationBots.map((b) => b.name).join(', ');
    findings.push({
      severity: 'error',
      message: `AI search/citation bots blocked on ${targetPath}: ${names}. Blocking search bots removes your site from AI answers even if you only intended to block training.`,
      template: 'templates/robots/allow-citation-block-training.txt',
      toolUrl: TOOL_LINKS.robotsTxtGenerator,
    });
  }

  const status = blockedCitationBots.length > 0 ? 'fail' : score >= 25 ? 'pass' : 'warn';
  const summary = `${allowedCitationCount}/${CITATION_BOTS.length} citation bots allowed; ${blockedTrainingCount}/${TRAINING_BOTS.length} training bots blocked; ${parsed.sitemaps.length} sitemap(s) declared.`;

  return {
    pillar: 'AI Crawler Access (robots.txt)',
    score,
    maxScore: 30,
    status,
    summary,
    citationBots: citationResults,
    trainingBots: trainingResults,
    sitemapsInRobots: parsed.sitemaps,
    findings,
  };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { auditUrl } from '../src/audit.mjs';
import { parseRobotsTxt, isBotAllowed } from '../src/checks/robots.mjs';

function startMockServer(routes) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const route = routes[req.url] || { status: 404, type: 'text/plain', body: 'Not Found' };
      res.writeHead(route.status, { 'Content-Type': route.type });
      res.end(route.body);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, origin: `http://127.0.0.1:${port}` });
    });
  });
}

test('robots.txt parser splits citation bots from training bots', () => {
  const raw = `
User-agent: OAI-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: GPTBot
Disallow: /

User-agent: CCBot
Disallow: /

Sitemap: https://example.com/sitemap.xml
`;
  const parsed = parseRobotsTxt(raw);
  assert.equal(isBotAllowed(parsed, 'OAI-SearchBot', '/').allowed, true);
  assert.equal(isBotAllowed(parsed, 'PerplexityBot', '/docs').allowed, true);
  assert.equal(isBotAllowed(parsed, 'GPTBot', '/').allowed, false);
  assert.equal(isBotAllowed(parsed, 'CCBot', '/').allowed, false);
  assert.deepEqual(parsed.sitemaps, ['https://example.com/sitemap.xml']);
});

test('auditUrl scores a fully optimized page at 100/100 (Grade A)', async () => {
  const bodyWords = Array.from({ length: 280 }, (_, i) => `entityword${i}`).join(' ');
  const html = `<!doctype html>
<html lang="en">
<head>
  <title>Acme Search Docs — Complete AI Search Readiness Guide</title>
  <meta name="description" content="A comprehensive technical guide to configuring AI search crawlers, llms.txt, and linked JSON-LD entity graphs." />
  <link rel="canonical" href="https://example.com/" />
  <script type="application/ld+json">
  {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": "https://example.com/#org",
        "name": "Acme",
        "url": "https://example.com",
        "sameAs": [
          "https://github.com/acme",
          "https://www.wikidata.org/wiki/Q42"
        ]
      },
      {
        "@type": "WebSite",
        "@id": "https://example.com/#website",
        "url": "https://example.com",
        "publisher": { "@id": "https://example.com/#org" }
      }
    ]
  }
  </script>
</head>
<body>
  <main>
    <h1>AI Search Readiness Guide</h1>
    <h2>Crawler Policy</h2>
    <p>${bodyWords}</p>
    <h2>Structured Data</h2>
    <p>Linked schema graphs connect brand entities to authoritative profiles.</p>
  </main>
</body>
</html>`;

  const { server, origin } = await startMockServer({});

  server.removeAllListeners('request');
  server.on('request', (req, res) => {
    const routes = {
      '/': { status: 200, type: 'text/html; charset=utf-8', body: html },
      '/robots.txt': {
        status: 200,
        type: 'text/plain',
        body: `User-agent: *\nAllow: /\nUser-agent: GPTBot\nDisallow: /\nSitemap: ${origin}/sitemap.xml`,
      },
      '/llms.txt': {
        status: 200,
        type: 'text/plain',
        body: `# Acme\n\n> Technical documentation and guides for Acme.\n\n## Core Docs\n- [Getting Started](https://example.com/start): Quick setup\n- [API Reference](https://example.com/api): Endpoints\n`,
      },
      '/sitemap.xml': {
        status: 200,
        type: 'application/xml',
        body: `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${origin}/</loc></url></urlset>`,
      },
    };
    const route = routes[req.url] || { status: 404, type: 'text/plain', body: 'Not Found' };
    res.writeHead(route.status, { 'Content-Type': route.type });
    res.end(route.body);
  });

  try {
    const result = await auditUrl(origin);
    assert.equal(result.score, 100);
    assert.equal(result.grade, 'A');
    assert.equal(result.pillars.robots.score, 30);
    assert.equal(result.pillars.discovery.score, 20);
    assert.equal(result.pillars.schema.score, 25);
    assert.equal(result.pillars.extractability.score, 25);
  } finally {
    server.close();
  }
});

test('auditUrl flags blocked citation bots, empty JS shell, and missing schema', async () => {
  const { server, origin } = await startMockServer({
    '/': {
      status: 200,
      type: 'text/html',
      body: '<!doctype html><html><head><title>App</title></head><body><div id="root"></div><script src="/app.js"></script></body></html>',
    },
    '/robots.txt': {
      status: 200,
      type: 'text/plain',
      body: 'User-agent: OAI-SearchBot\nDisallow: /\nUser-agent: PerplexityBot\nDisallow: /\n',
    },
  });

  try {
    const result = await auditUrl(origin);
    assert.ok(result.score < 30, `Expected low score, got ${result.score}`);
    assert.equal(result.pillars.robots.status, 'fail');
    assert.equal(result.pillars.schema.score, 0);
    assert.equal(result.pillars.extractability.metrics.looksLikeEmptyJsShell, true);
  } finally {
    server.close();
  }
});

#!/usr/bin/env node
/**
 * Batch benchmark runner for auditing a list of domains (1 URL per line).
 * Usage:
 *   node scripts/benchmark.mjs domains.txt --out benchmark-results.json --concurrency 5
 */
import fs from 'node:fs/promises';
import { auditUrl } from '../src/audit.mjs';

function parseArgs(argv) {
  const opts = {
    inputFile: null,
    outFile: 'benchmark-results.json',
    concurrency: 5,
    timeoutMs: 12000,
    userAgent: undefined,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--out') opts.outFile = argv[++i];
    else if (arg === '--concurrency') opts.concurrency = Math.max(1, Number(argv[++i]) || 5);
    else if (arg === '--timeout') opts.timeoutMs = Math.max(2000, Number(argv[++i]) || 12000);
    else if (arg === '--user-agent') opts.userAgent = argv[++i];
    else if (!arg.startsWith('-') && !opts.inputFile) opts.inputFile = arg;
  }
  return opts;
}

async function runPool(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;
  async function runner() {
    while (nextIndex < items.length) {
      const idx = nextIndex++;
      results[idx] = await worker(items[idx], idx);
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, runner));
  return results;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.inputFile) {
    console.error('Usage: node scripts/benchmark.mjs <domains.txt> [--out results.json] [--concurrency 5]');
    process.exit(2);
  }

  const raw = await fs.readFile(opts.inputFile, 'utf8');
  const urls = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));

  console.log(`Auditing ${urls.length} domains (concurrency=${opts.concurrency})...`);

  const results = await runPool(urls, opts.concurrency, async (url, i) => {
    try {
      const res = await auditUrl(url, {
        timeoutMs: opts.timeoutMs,
        userAgent: opts.userAgent,
      });
      console.log(`[${i + 1}/${urls.length}] ${res.url} -> ${res.score}/100 (${res.grade})`);
      return res;
    } catch (err) {
      console.log(`[${i + 1}/${urls.length}] ${url} -> ERROR (${err.message})`);
      return { url, error: err.message, score: 0, grade: 'F' };
    }
  });

  const valid = results.filter((r) => !r.error);
  const total = valid.length || 1;
  const avgScore = Math.round((valid.reduce((s, r) => s + r.score, 0) / total) * 10) / 10;
  const blockingCitationBots = valid.filter((r) =>
    (r.pillars?.robots?.citationBots || []).some((b) => !b.allowed)
  ).length;
  const hasLlmsTxt = valid.filter((r) => r.pillars?.discovery?.llmsPresent).length;
  const hasLinkedSchema = valid.filter((r) => r.pillars?.schema?.hasGraphOrIds).length;
  const hasSameAs = valid.filter((r) => (r.pillars?.schema?.sameAsUrls || []).length > 0).length;

  const summary = {
    auditedCount: valid.length,
    failedCount: results.length - valid.length,
    averageScore: avgScore,
    pctBlockingAnyCitationBot: Math.round((blockingCitationBots / total) * 1000) / 10,
    pctWithLlmsTxt: Math.round((hasLlmsTxt / total) * 1000) / 10,
    pctWithLinkedJsonLdGraph: Math.round((hasLinkedSchema / total) * 1000) / 10,
    pctWithSameAsAnchors: Math.round((hasSameAs / total) * 1000) / 10,
  };

  await fs.writeFile(opts.outFile, JSON.stringify({ summary, results }, null, 2), 'utf8');
  console.log('\nBenchmark Summary:');
  console.log(JSON.stringify(summary, null, 2));
  console.log(`Saved full dataset to ${opts.outFile}`);
}

main();

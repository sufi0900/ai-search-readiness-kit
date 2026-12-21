#!/usr/bin/env node
import { auditUrl } from '../src/audit.mjs';
import { formatTerminalReport, formatMarkdownReport } from '../src/reporter.mjs';

function printHelp() {
  console.log(`
ai-search-readiness-kit — Zero-dependency AI Search Readiness CLI (Node 18+)

Usage:
  node bin/cli.mjs <url> [options]
  npx ai-search-readiness-kit <url> [options]

Options:
  --json                 Output raw JSON report
  --markdown             Output Markdown report
  --min-score <0-100>    Exit with code 1 if score is below threshold (for CI/CD)
  --timeout <ms>         Request timeout in milliseconds (default: 12000)
  --user-agent <ua>      Custom User-Agent header
  -h, --help             Show this help message

Examples:
  node bin/cli.mjs https://example.com
  node bin/cli.mjs https://example.com --min-score 80
  node bin/cli.mjs https://example.com --json
`);
}

function parseArgs(argv) {
  const opts = {
    url: null,
    json: false,
    markdown: false,
    minScore: null,
    timeoutMs: 12000,
    userAgent: undefined,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '-h' || arg === '--help') {
      opts.help = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else if (arg === '--markdown') {
      opts.markdown = true;
    } else if (arg === '--min-score') {
      const val = Number(argv[++i]);
      if (Number.isNaN(val) || val < 0 || val > 100) {
        throw new Error('--min-score must be a number between 0 and 100');
      }
      opts.minScore = val;
    } else if (arg === '--timeout') {
      const val = Number(argv[++i]);
      if (Number.isNaN(val) || val < 1000) {
        throw new Error('--timeout must be >= 1000 ms');
      }
      opts.timeoutMs = val;
    } else if (arg === '--user-agent') {
      opts.userAgent = argv[++i];
    } else if (!arg.startsWith('-') && !opts.url) {
      opts.url = arg;
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return opts;
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`Error: ${err.message}`);
    printHelp();
    process.exit(2);
  }

  if (opts.help || !opts.url) {
    printHelp();
    process.exit(opts.help ? 0 : 2);
  }

  try {
    const result = await auditUrl(opts.url, {
      timeoutMs: opts.timeoutMs,
      userAgent: opts.userAgent,
    });

    if (opts.json) {
      console.log(JSON.stringify(result, null, 2));
    } else if (opts.markdown) {
      console.log(formatMarkdownReport(result));
    } else {
      console.log(formatTerminalReport(result));
    }

    if (opts.minScore !== null && result.score < opts.minScore) {
      console.error(
        `CI gate failed: score ${result.score} is below --min-score ${opts.minScore}.`
      );
      process.exit(1);
    }
  } catch (err) {
    console.error(`Audit failed: ${err.message}`);
    process.exit(1);
  }
}

main();

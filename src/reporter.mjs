import { TOOL_LINKS } from './links.mjs';

const BADGE = {
  pass: 'PASS',
  warn: 'WARN',
  fail: 'FAIL',
};

export function formatTerminalReport(result) {
  const lines = [];
  lines.push('');
  lines.push(`AI Search Readiness Audit — ${result.url}`);
  lines.push(`Score: ${result.score}/${result.maxScore} (Grade ${result.grade}) | HTTP ${result.httpStatus}`);
  lines.push('='.repeat(72));

  const pillarList = Object.values(result.pillars);
  for (const p of pillarList) {
    const label = `[${BADGE[p.status] || 'INFO'}]`;
    lines.push(`${label} ${p.pillar.padEnd(36)} ${String(p.score).padStart(2)}/${p.maxScore}`);
    lines.push(`       ${p.summary}`);
  }

  const allFindings = pillarList.flatMap((p) => p.findings || []);
  if (allFindings.length > 0) {
    lines.push('');
    lines.push('Actionable Fixes:');
    lines.push('-'.repeat(72));
    for (const f of allFindings) {
      const tag = f.severity === 'error' ? '[ERROR]' : '[WARN] ';
      lines.push(`${tag} ${f.message}`);
      if (f.template) lines.push(`        Template: ${f.template}`);
      if (f.toolUrl) lines.push(`        Visual tool: ${f.toolUrl}`);
    }
  } else {
    lines.push('');
    lines.push('All 4 AI search readiness pillars passed with zero blocking issues.');
  }

  lines.push('');
  lines.push(`Free visual audit & fix tools (no login): ${TOOL_LINKS.allFreeTools}`);
  lines.push('');
  return lines.join('\n');
}

export function formatMarkdownReport(result) {
  const pillarList = Object.values(result.pillars);
  const lines = [
    `# AI Search Readiness Report: ${result.url}`,
    '',
    `**Score:** ${result.score}/${result.maxScore} (**Grade ${result.grade}**) | **HTTP Status:** ${result.httpStatus} | **Audited:** ${result.auditedAt}`,
    '',
    '| Pillar | Status | Score | Summary |',
    '| :--- | :---: | :---: | :--- |',
  ];

  for (const p of pillarList) {
    lines.push(`| ${p.pillar} | ${BADGE[p.status]} | ${p.score}/${p.maxScore} | ${p.summary} |`);
  }

  const allFindings = pillarList.flatMap((p) => p.findings || []);
  if (allFindings.length > 0) {
    lines.push('', '## Recommended Fixes', '');
    for (const f of allFindings) {
      const parts = [`- **${f.severity.toUpperCase()}:** ${f.message}`];
      if (f.template) parts.push(`Template: \`${f.template}\``);
      if (f.toolUrl) parts.push(`[Open visual tool](${f.toolUrl})`);
      lines.push(parts.join(' — '));
    }
  }

  lines.push('', `Companion browser tools (free, no login): ${TOOL_LINKS.allFreeTools}`, '');
  return lines.join('\n');
}

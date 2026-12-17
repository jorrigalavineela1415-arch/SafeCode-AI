// Builds self-contained downloadable HTML reports from local demo data.

import { SEVERITY_META } from '../data/files';
import { formatDate, formatDateTime, nowIso } from '../utils/format';
import { countBySeverity } from './reviewEngine';

const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const CSS = `
  * { box-sizing: border-box; }
  body { margin: 0; background: #F8FAFC; color: #0F172A; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; font-size: 14px; line-height: 1.55; }
  .top { background: #FFFFFF; border-bottom: 1px solid #E2E8F0; padding: 14px 32px; display: flex; align-items: center; justify-content: space-between; }
  .brand { font-weight: 700; font-size: 16px; color: #0F172A; }
  .brand span { color: #2563EB; }
  .tag { font-size: 10px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: #2563EB; background: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 6px; padding: 3px 8px; }
  main { max-width: 920px; margin: 0 auto; padding: 32px 24px 48px; }
  h1 { font-size: 24px; margin: 0 0 4px; letter-spacing: -0.01em; }
  h2 { font-size: 15px; margin: 28px 0 10px; padding-bottom: 6px; border-bottom: 1px solid #E2E8F0; }
  .sub { color: #475569; margin: 0 0 4px; font-size: 14px; }
  .meta { color: #64748B; font-size: 12px; margin: 0 0 20px; }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; margin: 16px 0; }
  .card { background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 12px 14px; }
  .card .label { font-size: 11px; color: #64748B; text-transform: uppercase; letter-spacing: .04em; }
  .card .value { font-size: 22px; font-weight: 700; margin-top: 2px; }
  table { width: 100%; border-collapse: collapse; background: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; overflow: hidden; margin: 10px 0 18px; font-size: 13px; }
  th { text-align: left; background: #F8FAFC; color: #475569; font-weight: 600; font-size: 11px; letter-spacing: .04em; text-transform: uppercase; padding: 8px 10px; border-bottom: 1px solid #E2E8F0; }
  td { padding: 8px 10px; border-bottom: 1px solid #F1F5F9; vertical-align: top; }
  tr:last-child td { border-bottom: none; }
  .sev { display: inline-block; font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: .04em; padding: 2px 6px; border-radius: 999px; border: 1px solid transparent; white-space: nowrap; }
  .sev-critical { background: #FEF2F2; color: #B91C1C; border-color: #FECACA; }
  .sev-high { background: #FFF7ED; color: #C2410C; border-color: #FED7AA; }
  .sev-medium { background: #FFFBEB; color: #B45309; border-color: #FDE68A; }
  .sev-low { background: #F1F5F9; color: #475569; border-color: #E2E8F0; }
  .open { color: #B91C1C; font-weight: 600; }
  .resolved { color: #15803D; font-weight: 600; }
  .ignored { color: #64748B; font-weight: 600; }
  ul { margin: 8px 0 16px; padding-left: 20px; }
  li { margin: 4px 0; }
  footer { margin-top: 36px; padding-top: 14px; border-top: 1px solid #E2E8F0; color: #64748B; font-size: 11px; }
  @media print { body { background: #FFFFFF; } .top { padding: 8px 0; } }
`;

function table(headers, rows) {
  const head = headers.map((h) => '<th>' + esc(h) + '</th>').join('');
  const body = rows.length
    ? rows.map((row) => '<tr>' + row.map((cell) => '<td>' + cell + '</td>').join('') + '</tr>').join('')
    : '<tr><td colspan="' + headers.length + '" style="color:#64748B">No records for the selected scope.</td></tr>';
  return '<table><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table>';
}

const sevCell = (severity) =>
  '<span class="sev sev-' + esc(severity) + '">' + esc(SEVERITY_META[severity]?.label || severity) + '</span>';

const statusCell = (status) => '<span class="' + esc(status) + '">' + esc(status) + '</span>';

const statCards = (cards) =>
  '<div class="cards">' +
  cards
    .map(
      (card) =>
        '<div class="card"><div class="label">' + esc(card.label) + '</div><div class="value">' + esc(card.value) + '</div></div>'
    )
    .join('') +
  '</div>';

function wrap(title, subtitle, generatedAt, scopeLabel, body, timezoneLabel = '') {
  return [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8" />',
    '<meta name="viewport" content="width=device-width, initial-scale=1" />',
    '<title>' + esc(title) + ' · SafeCode AI</title>',
    '<style>' + CSS + '</style>',
    '</head>',
    '<body>',
    '<header class="top"><div class="brand">SafeCode <span>AI</span></div><div class="tag">Demo Report</div></header>',
    '<main>',
    '<h1>' + esc(title) + '</h1>',
    '<p class="sub">' + esc(subtitle) + '</p>',
    '<p class="meta">Generated ' +
      esc(generatedAt) +
      (timezoneLabel ? ' · Timezone: ' + esc(timezoneLabel) : '') +
      ' · Scope: ' +
      esc(scopeLabel) +
      ' · All figures are demonstration data from the SafeCode AI hackathon prototype.</p>',
    body,
    '<footer>SafeCode AI interactive prototype — simulated analytics for demonstration only. This is not a production security assessment. No external scanner, AI model or API was executed.</footer>',
    '</main>',
    '</body>',
    '</html>',
  ].join('\n');
}

export function buildReportHtml(templateId, options = {}) {
  const {
    generatedAt = nowIso(),
    projects = [],
    findings = [],
    reviews = [],
    memories = [],
    patterns = [],
    rangeLabel = 'All time',
    projectId = 'all',
    timezone = '',
  } = options;

  const timeZone = String(timezone || '').split(' (')[0].trim();
  const generatedLabel = formatDateTime(generatedAt, timeZone || undefined);
  const project = projects.find((p) => p.id === projectId);
  const scopeLabel = project ? project.name : 'All projects';
  const scopedFindings = projectId === 'all' ? findings : findings.filter((f) => f.projectId === projectId);
  const scopedReviews = reviews.filter((r) => (projectId === 'all' ? true : r.projectId === projectId));
  const severity = countBySeverity(scopedFindings);
  const openFindings = scopedFindings.filter((f) => f.status === 'open');
  const resolvedFindings = scopedFindings.filter((f) => f.status === 'resolved');
  const ignoredFindings = scopedFindings.filter((f) => f.status === 'ignored');
  const criticalOpen = openFindings.filter((f) => f.severity === 'critical');
  const criticalHighOpen = openFindings.filter((f) => f.severity === 'critical' || f.severity === 'high');

  if (templateId === 'sprint') {
    const rows = scopedReviews.slice(0, 14).map((review) => [
      esc(review.id),
      esc(review.projectName),
      esc(formatDate(review.date)),
      esc(review.language),
      String(review.findings),
      String(review.critical),
      String(review.resolved),
      statusCell(review.status),
    ]);
    const body =
      statCards([
        { label: 'Reviews in scope', value: scopedReviews.length },
        { label: 'Findings recorded', value: scopedReviews.reduce((sum, r) => sum + r.findings, 0) },
        { label: 'Critical recorded', value: scopedReviews.reduce((sum, r) => sum + r.critical, 0) },
        { label: 'Issues resolved', value: scopedReviews.reduce((sum, r) => sum + r.resolved, 0) },
      ]) +
      '<h2>Review activity · ' + esc(rangeLabel) + '</h2>' +
      table(['Review ID', 'Project', 'Date', 'Language', 'Findings', 'Critical', 'Resolved', 'Status'], rows) +
      '<h2>Open findings by severity</h2>' +
      table(
        ['Severity', 'Open', 'Resolved', 'Ignored'],
        ['critical', 'high', 'medium', 'low'].map((level) => [
          sevCell(level),
          String(scopedFindings.filter((f) => f.severity === level && f.status === 'open').length),
          String(scopedFindings.filter((f) => f.severity === level && f.status === 'resolved').length),
          String(scopedFindings.filter((f) => f.severity === level && f.status === 'ignored').length),
        ])
      );
    return wrap(
      'Sprint Code Review Report',
      'Review activity, findings and resolution outcomes for the selected period.',
      generatedLabel,
      scopeLabel + ' · ' + rangeLabel,
      body,
      timezone
    );
  }

  if (templateId === 'memory') {
    const retained = [...memories].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 12);
    const body =
      statCards([
        { label: 'Memories retained', value: memories.length },
        { label: 'Recurring patterns', value: patterns.length },
        { label: 'Successful fixes', value: memories.filter((m) => m.type === 'fix').length },
        { label: 'Demo recall hits', value: '312' },
      ]) +
      '<h2>Retained memories (latest 12)</h2>' +
      table(
        ['ID', 'Type', 'Title', 'Project', 'Retained', 'Recalls'],
        retained.map((m) => [
          esc(m.id),
          esc(m.type),
          esc(m.title),
          esc(m.projectName),
          esc(formatDate(m.date)),
          String(m.recalls ?? 0),
        ])
      ) +
      '<h2>Recurring patterns from reflection</h2>' +
      table(
        ['Pattern', 'Occurrences', 'Projects', 'Trend', 'Recommendation'],
        patterns.slice(0, 6).map((p) => [
          esc(p.title),
          String(p.occurrences),
          String(p.projects.length),
          esc(p.trend === 'flat' ? 'Stable' : p.change),
          esc(p.recommendation),
        ])
      );
    return wrap(
      'Hindsight Memory Digest',
      'What SafeCode AI retained, recalled and reflected on across demonstration reviews.',
      generatedLabel,
      scopeLabel,
      body,
      timezone
    );
  }

  if (templateId === 'recurring') {
    const body =
      statCards([
        { label: 'Recurring patterns', value: patterns.length },
        { label: 'Tracked recurring mistakes', value: 15 },
        { label: 'Top pattern occurrences', value: Math.max(0, ...patterns.map((p) => p.occurrences)) },
        { label: 'Highest-risk category', value: 'Injection' },
      ]) +
      '<h2>Pattern analysis</h2>' +
      table(
        ['Pattern', 'Category', 'Severity', 'Occurrences', 'Projects', 'Trend', 'Recommendation'],
        patterns.map((p) => [
          esc(p.title),
          esc(p.category),
          sevCell(p.severity),
          String(p.occurrences),
          String(p.projects.length),
          esc(p.trend === 'flat' ? 'Stable' : p.change),
          esc(p.recommendation),
        ])
      ) +
      '<h2>Affected projects</h2>' +
      table(
        ['Pattern', 'Projects'],
        patterns.map((p) => [esc(p.title), esc(p.projects.join(', '))])
      );
    return wrap(
      'Recurring Mistakes Deep-Dive',
      'Pattern-by-pattern analysis of repeated mistakes with affected projects and guardrail recommendations.',
      generatedLabel,
      scopeLabel,
      body,
      timezone
    );
  }

  // Default: executive security summary
  const byCategory = {};
  scopedFindings.forEach((f) => {
    byCategory[f.category] = (byCategory[f.category] || 0) + 1;
  });
  const categoryRows = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(([category, count]) => [esc(category), String(count)]);

  const projectRows = projects
    .map((p) => {
      const list = findings.filter((f) => f.projectId === p.id);
      const open = list.filter((f) => f.status === 'open').length;
      const crit = list.filter((f) => f.status === 'open' && f.severity === 'critical').length;
      return { p, open, crit };
    })
    .filter((row) => projectId === 'all' || row.p.id === projectId)
    .sort((a, b) => b.crit - a.crit || a.p.securityScore - b.p.securityScore)
    .map((row) => [
      esc(row.p.name),
      esc(row.p.language),
      esc(row.p.status),
      String(row.p.securityScore),
      String(row.open),
      String(row.crit),
    ]);

  const body =
    statCards([
      { label: 'Open findings', value: openFindings.length },
      { label: 'Open critical', value: criticalOpen.length },
      { label: 'Resolved', value: resolvedFindings.length },
      { label: 'Ignored', value: ignoredFindings.length },
    ]) +
    '<h2>Severity distribution</h2>' +
    table(
      ['Severity', 'Total', 'Open', 'Resolved', 'Ignored'],
      ['critical', 'high', 'medium', 'low'].map((level) => [
        sevCell(level),
        String(severity[level]),
        String(scopedFindings.filter((f) => f.severity === level && f.status === 'open').length),
        String(scopedFindings.filter((f) => f.severity === level && f.status === 'resolved').length),
        String(scopedFindings.filter((f) => f.severity === level && f.status === 'ignored').length),
      ])
    ) +
    '<h2>Open critical and high findings</h2>' +
    table(
      ['Finding', 'Severity', 'Project', 'Location', 'CWE', 'Status'],
      [...criticalHighOpen]
        .sort((a, b) => Object.keys(SEVERITY_META).indexOf(a.severity) - Object.keys(SEVERITY_META).indexOf(b.severity))
        .slice(0, 10)
        .map((f) => [
          esc(f.title),
          sevCell(f.severity),
          esc(projects.find((p) => p.id === f.projectId)?.name || f.projectId),
          '<code>' + esc(f.fileId) + ':' + f.line + '</code>',
          esc(f.cwe),
          statusCell(f.status),
        ])
    ) +
    '<h2>Findings by category</h2>' +
    table(['Category', 'Findings'], categoryRows) +
    '<h2>Project security posture</h2>' +
    table(['Project', 'Language', 'Status', 'Security score', 'Open findings', 'Open critical'], projectRows);

  return wrap(
    'Executive Security Summary',
    'Risk posture overview of demonstration code review and security scanning results.',
    generatedLabel,
    scopeLabel + ' · ' + rangeLabel,
    body,
    timezone
  );
}

export function reportFileName(templateId) {
  const stamp = new Date().toISOString().slice(0, 10);
  return 'safecode-' + templateId + '-report-' + stamp + '.html';
}

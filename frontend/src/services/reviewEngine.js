import { nowIso } from '../utils/format';

export const SCAN_STEPS = [
  { label: 'Reading source files', detail: 'Resolving language, imports and entry points' },
  { label: 'Understanding code structure', detail: 'Mapping functions, routes and risky sinks' },
  { label: 'Running security rules (demo)', detail: 'Evaluating simulated rules against annotated code' },
  { label: 'Recalling Hindsight memories', detail: 'Ranking related fixes, mistakes and patterns' },
  { label: 'Reasoning about fixes', detail: 'Ranking remediation by previous success' },
  { label: 'Generating review summary', detail: 'Composing findings, explanations and memory insights' },
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function runReviewSimulation(onProgress, { speed = 1 } = {}) {
  const stepDuration = 420 / (speed || 1);
  for (let i = 0; i < SCAN_STEPS.length; i += 1) {
    const step = SCAN_STEPS[i];
    onProgress?.({
      stepIndex: i,
      stepCount: SCAN_STEPS.length,
      percent: Math.round((i / SCAN_STEPS.length) * 100),
      label: step.label,
      detail: step.detail,
      done: false,
    });
    for (let sub = 1; sub <= 4; sub += 1) {
      // eslint-disable-next-line no-await-in-loop
      await sleep(stepDuration / 4);
      onProgress?.({
        stepIndex: i,
        stepCount: SCAN_STEPS.length,
        percent: Math.round(((i + sub / 4) / SCAN_STEPS.length) * 100),
        label: step.label,
        detail: step.detail,
        done: false,
      });
    }
  }
  onProgress?.({
    stepIndex: SCAN_STEPS.length - 1,
    stepCount: SCAN_STEPS.length,
    percent: 100,
    label: 'Review complete',
    detail: 'Demonstration findings are ready',
    done: true,
  });
}

export function countBySeverity(findings = []) {
  return findings.reduce(
    (acc, finding) => {
      if (acc[finding.severity] !== undefined) acc[finding.severity] += 1;
      return acc;
    },
    { critical: 0, high: 0, medium: 0, low: 0 }
  );
}

export function nextReviewId(reviews = []) {
  const max = reviews.reduce((highest, review) => {
    const match = /^RV-(\d+)$/.exec(review.id || '');
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 1040);
  return 'RV-' + (max + 1);
}

export function buildReviewRecord({ project, files, findings, reviews, author, durationSeconds, mode }) {
  const counts = countBySeverity(findings);
  const resolved = findings.filter((f) => f.status === 'resolved').length;
  const ignored = findings.filter((f) => f.status === 'ignored').length;
  const total = findings.length;
  const parts = [];
  parts.push('AI (demo) review of ' + files.length + ' file' + (files.length === 1 ? '' : 's') + ' in ' + project.name + '.');
  if (total === 0) {
    parts.push('No findings were detected by the demonstration rules.');
  } else {
    parts.push(
      total +
        ' finding' +
        (total === 1 ? '' : 's') +
        ': ' +
        counts.critical +
        ' critical, ' +
        counts.high +
        ' high, ' +
        counts.medium +
        ' medium, ' +
        counts.low +
        ' low.'
    );
    parts.push(resolved + ' already resolved, ' + ignored + ' ignored.');
    parts.push('Explanations were enriched with related Hindsight memories where available.');
  }

  return {
    id: nextReviewId(reviews),
    projectId: project.id,
    projectName: project.name,
    date: nowIso(),
    language: files[0]?.language || project.language,
    filesReviewed: files.length,
    findings: total,
    critical: counts.critical,
    high: counts.high,
    medium: counts.medium,
    low: counts.low,
    resolved,
    ignored,
    status: 'Completed',
    duration: (durationSeconds || 2.5).toFixed(1) + 's',
    mode: mode || 'AI review (demo)',
    author: author || 'Demo User',
    trigger: 'Manual',
    branch: project.branch || 'main',
    summary: parts.join(' '),
    live: true,
  };
}

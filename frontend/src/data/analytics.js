// Demonstration analytics series and report templates.

export const DATE_RANGES = [
  { id: '7d', label: 'Last 7 days', factor: 0.35, points: 7 },
  { id: '30d', label: 'Last 30 days', factor: 1, points: 10 },
  { id: '90d', label: 'Last 90 days', factor: 2.1, points: 10 },
  { id: 'all', label: 'All time', factor: 3.6, points: 10 },
];

export const WEEK_LABELS = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9', 'W10'];

export const ANALYTICS_BASE = {
  qualityTrend: {
    labels: WEEK_LABELS,
    codeQuality: [68, 70, 70, 73, 75, 76, 78, 78, 80, 82],
    securityScore: [52, 54, 57, 57, 61, 63, 65, 66, 69, 71],
  },
  reviewActivity: {
    labels: WEEK_LABELS,
    reviews: [4, 5, 6, 6, 8, 8, 10, 9, 12, 11],
    resolved: [2, 3, 4, 4, 5, 6, 7, 7, 9, 9],
  },
  resolvedTrend: {
    labels: WEEK_LABELS,
    resolved: [3, 4, 5, 5, 7, 8, 9, 8, 11, 10],
    open: [6, 6, 7, 8, 7, 8, 9, 10, 9, 10],
  },
  projectTrends: {
    labels: WEEK_LABELS,
    series: [
      { name: 'AuthShield API', data: [9, 10, 11, 10, 12, 13, 14, 13, 15, 16] },
      { name: 'ShopFront Web', data: [7, 8, 8, 9, 10, 11, 12, 12, 13, 14] },
      { name: 'MediCare Portal', data: [3, 4, 4, 5, 5, 6, 6, 7, 7, 8] },
      { name: 'HRMS Suite', data: [3, 3, 4, 4, 4, 5, 5, 5, 6, 6] },
    ],
  },
  recurringMistakes: [
    { label: 'Hardcoded secrets', count: 9 },
    { label: 'SQL injection', count: 7 },
    { label: 'Insecure config', count: 6 },
    { label: 'Missing authorization', count: 5 },
    { label: 'Shell / eval execution', count: 4 },
    { label: 'Sensitive data in logs', count: 4 },
    { label: 'Unsafe deserialization', count: 3 },
    { label: 'Token in localStorage', count: 2 },
  ],
  monthlyReviews: {
    labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    reviews: [5, 6, 7, 8, 10, 12],
    resolved: [3, 4, 5, 6, 8, 9],
  },
};

export const REPORT_TEMPLATES = [
  {
    id: 'executive',
    title: 'Executive Security Summary',
    description:
      'One-page overview of risk posture, severity distribution, open critical items and project-level security scores.',
    cadence: 'Weekly',
    icon: 'ShieldCheck',
    tone: 'blue',
  },
  {
    id: 'sprint',
    title: 'Sprint Code Review Report',
    description:
      'Review activity for the selected period with findings, resolved items and review outcomes per project.',
    cadence: 'End of sprint',
    icon: 'FileText',
    tone: 'green',
  },
  {
    id: 'memory',
    title: 'Hindsight Memory Digest',
    description:
      'What SafeCode AI remembered: retained fixes, recalled memories, recurring mistakes and developer preferences.',
    cadence: 'Monthly',
    icon: 'Lightbulb',
    tone: 'amber',
  },
  {
    id: 'recurring',
    title: 'Recurring Mistakes Deep-Dive',
    description:
      'Pattern-by-pattern analysis of repeated mistakes with affected projects, trends and recommended guardrails.',
    cadence: 'Monthly',
    icon: 'RefreshCw',
    tone: 'violet',
  },
];

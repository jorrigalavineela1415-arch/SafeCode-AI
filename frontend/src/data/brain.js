export const BRAIN_MODULES = [
  {
    id: 'code',
    name: 'Code Intelligence',
    index: '01',
    tagline: 'Understands structure, intent and risky data flows.',
    description:
      'Breaks source files into functions, routes and data flows so the rest of the brain knows what the code is trying to do before judging it. In this prototype the understanding is derived from the bundled sample files.',
    responsibilities: [
      'Detect language, frameworks and entry points',
      'Extract functions, routes and risky sinks',
      'Trace request data from input to dangerous calls',
      'Package annotated snippets for reasoning',
    ],
    input: 'Source files, commits, uploaded samples',
    output: 'Annotated code map and data-flow hints',
    demoValue: '1,284',
    demoLabel: 'Files understood (demo)',
    accent: '#2563EB',
  },
  {
    id: 'security',
    name: 'Security Intelligence',
    index: '02',
    tagline: 'Matches risky patterns to vulnerability classes and severity.',
    description:
      'Applies a catalogue of demonstration security rules covering injection, secrets, configuration, access control and dangerous code patterns. Every rule maps a finding to a CWE identifier and a remediation playbook.',
    responsibilities: [
      'Match risky sinks to vulnerability categories',
      'Score severity using context and reachability',
      'Map findings to CWE identifiers',
      'Attach a proven remediation template',
    ],
    input: 'Annotated code map',
    output: 'Findings with severity, CWE and fixes',
    demoValue: '214',
    demoLabel: 'Rules evaluated (demo)',
    accent: '#DC2626',
  },
  {
    id: 'memory',
    name: 'Memory Intelligence',
    index: '03',
    tagline: 'Retains outcomes, recalls relevant history and reflects on patterns.',
    description:
      'The bridge to Hindsight. It stores what was found and fixed, recalls the most relevant memories for the code being reviewed, and runs reflection cycles that surface recurring mistakes.',
    responsibilities: [
      'Retain findings, fixes and developer decisions',
      'Recall nearest memories with relevance scores',
      'Feed recurring patterns into the reasoning step',
      'Trigger reflection cycles across projects',
    ],
    input: 'Current code context + memory store',
    output: 'Ranked memories and pattern warnings',
    demoValue: '312',
    demoLabel: 'Memories retrieved (demo)',
    accent: '#D97706',
  },
  {
    id: 'reasoning',
    name: 'Reasoning Engine',
    index: '04',
    tagline: 'Combines code context and memories into explanations and fixes.',
    description:
      'Correlates static findings with recalled memories to explain why an issue matters, which fix worked before and how confident the recommendation is. Reasoning output is simulated locally in this prototype.',
    responsibilities: [
      'Explain root causes in plain language',
      'Rank fixes by previous success in this workspace',
      'Connect findings to recurring mistake patterns',
      'Reduce noise by filtering low-confidence items',
    ],
    input: 'Findings + ranked memories',
    output: 'Summaries, explanations and fix suggestions',
    demoValue: '203',
    demoLabel: 'Recommendations generated (demo)',
    accent: '#3B82F6',
  },
  {
    id: 'learning',
    name: 'Learning Engine',
    index: '05',
    tagline: 'Turns review outcomes into future intelligence.',
    description:
      'Watches what happens after a review: which fixes are accepted, which findings are ignored and which mistakes return. Those outcomes update preferences and recurring-mistake patterns in memory.',
    responsibilities: [
      'Record accepted and rejected fixes',
      'Learn developer and team preferences',
      'Detect recurring mistakes and regressions',
      'Schedule reflection cycles and digest reports',
    ],
    input: 'Resolution actions and review outcomes',
    output: 'Updated memories, preferences and patterns',
    demoValue: '15',
    demoLabel: 'Patterns learned (demo)',
    accent: '#16A34A',
  },
];

export const BRAIN_PIPELINE = [
  { id: 'input', name: 'Input Code', short: 'Code', description: 'Source files, a commit or an uploaded sample enter the pipeline for review.', module: 'code' },
  { id: 'understanding', name: 'Code Understanding', short: 'Understand', description: 'Code Intelligence parses structure, entry points and data flows that reach sensitive operations.', module: 'code' },
  { id: 'security', name: 'Security Analysis', short: 'Analyse', description: 'Security Intelligence evaluates demo rules against risky sinks and assigns severity and CWE identifiers.', module: 'security' },
  { id: 'recall', name: 'Memory Recall', short: 'Recall', description: 'Memory Intelligence retrieves related previous mistakes, successful fixes and recurring patterns from Hindsight.', module: 'memory' },
  { id: 'reasoning', name: 'AI Reasoning', short: 'Reason', description: 'Reasoning Engine correlates findings with recalled memories to explain root causes and rank fixes.', module: 'reasoning' },
  { id: 'recommendations', name: 'Recommendations', short: 'Recommend', description: 'Findings are delivered with explanations, remediation code and memory-based insights for the developer.', module: 'reasoning' },
  { id: 'retention', name: 'Memory Retention', short: 'Retain', description: 'Learning Engine stores review outcomes so future reviews start with more context.', module: 'learning' },
];

export const BRAIN_METRICS = [
  { label: 'Reviews Processed', value: '48', caption: 'Demo workspace total', icon: 'ScanLine' },
  { label: 'Memories Retrieved', value: '312', caption: 'Across demo reviews', icon: 'Database' },
  { label: 'Memories Retained', value: '128', caption: 'Fixes, mistakes, preferences', icon: 'Lightbulb' },
  { label: 'Issues Identified', value: '126', caption: 'All severities', icon: 'Bug' },
  { label: 'Recommendations Generated', value: '203', caption: 'With remediation guidance', icon: 'Sparkles' },
];

export const BRAIN_ACTIVITY = [
  { id: 'act-1', time: '09:46', module: 'Memory Intelligence', text: 'Recalled 6 memories for RV-1048 (AuthShield API login flow).', tone: 'amber' },
  { id: 'act-2', time: '09:45', module: 'Security Intelligence', text: 'Flagged JWT algorithm "none" in config/settings.py as critical.', tone: 'red' },
  { id: 'act-3', time: '09:44', module: 'Code Intelligence', text: 'Traced request input to three SQL sinks in auth_service.py.', tone: 'blue' },
  { id: 'act-4', time: '09:43', module: 'Reasoning Engine', text: 'Ranked parameterized-query fix using successful ShopFront remediation.', tone: 'blue' },
  { id: 'act-5', time: '09:42', module: 'Learning Engine', text: 'Opened a regression memory for a re-introduced hardcoded secret.', tone: 'green' },
  { id: 'act-6', time: 'Yesterday', module: 'Reasoning Engine', text: 'Generated 18 recommendations for the AuthShield API review.', tone: 'blue' },
];

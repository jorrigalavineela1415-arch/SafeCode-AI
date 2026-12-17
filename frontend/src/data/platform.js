// Platform-level demonstration data: dashboard metrics, notifications, profile,
// settings and the seeded assistant conversation.

export const DEMO_METRICS = [
  { id: 'projects', label: 'Total Projects', value: 12, caption: '2 added this quarter', icon: 'FolderKanban', tone: 'blue' },
  { id: 'reviews', label: 'Total Reviews', value: 48, caption: '12 completed this month', icon: 'ScanLine', tone: 'indigo' },
  { id: 'bugs', label: 'Bugs Detected', value: 126, caption: '18 found this month', icon: 'Bug', tone: 'amber' },
  { id: 'security', label: 'Security Issues', value: 34, caption: '6 fewer than last month', icon: 'ShieldAlert', tone: 'red' },
  { id: 'resolved', label: 'Resolved Issues', value: 89, caption: '71% resolution rate', icon: 'CheckCircle2', tone: 'green' },
  { id: 'recurring', label: 'Recurring Mistakes', value: 15, caption: '3 new patterns learned', icon: 'RefreshCw', tone: 'violet' },
];

export const SEED_NOTIFICATIONS = [
  {
    id: 'ntf-1',
    title: 'Critical SQL injection in AuthShield API',
    body: 'login_user() builds a query from an f-string. Hindsight recalled a proven fix.',
    time: '2026-12-16T09:44:00',
    read: false,
    to: '/app/review?project=prj-01&file=auth_service.py',
    tone: 'danger',
  },
  {
    id: 'ntf-2',
    title: 'Review RV-1048 completed',
    body: '18 findings across 3 files. 6 were resolved by accepted fixes.',
    time: '2026-12-16T09:45:00',
    read: false,
    to: '/app/history',
    tone: 'info',
  },
  {
    id: 'ntf-3',
    title: '6 memories recalled during review',
    body: 'Hindsight surfaced related fixes from ShopFront Web and InventoryHub Core.',
    time: '2026-12-16T09:46:00',
    read: false,
    to: '/app/memory',
    tone: 'warning',
  },
  {
    id: 'ntf-4',
    title: 'New recurring pattern detected',
    body: 'Authorization checks are being omitted on mutation endpoints (5 occurrences).',
    time: '2026-12-14T19:02:00',
    read: true,
    to: '/app/memory',
    tone: 'info',
  },
  {
    id: 'ntf-5',
    title: 'Executive security summary ready',
    body: 'Your weekly demonstration report can be previewed and downloaded.',
    time: '2026-12-14T08:00:00',
    read: true,
    to: '/app/reports',
    tone: 'info',
  },
  {
    id: 'ntf-6',
    title: 'Scan RV-1039 was interrupted',
    body: 'CloudOps Toolkit review stopped at 82%. Findings collected so far were kept.',
    time: '2026-12-14T18:11:00',
    read: true,
    to: '/app/history',
    tone: 'warning',
  },
];

export const SEED_PROFILE = {
  name: 'Aarav Mehta',
  email: 'aarav.mehta@safecode.demo',
  role: 'Security Engineer',
  team: 'Platform Security',
  location: 'Hyderabad, India',
  bio: 'Application security engineer focused on secure code review, developer enablement and building tools that learn from every fix.',
  joined: '2026-02-14',
  stats: [
    { label: 'Reviews contributed', value: '23' },
    { label: 'Findings resolved', value: '41' },
    { label: 'Projects owned', value: '4' },
    { label: 'Memories retained', value: '37' },
  ],
};

export const SEED_SETTINGS = {
  language: 'English (India)',
  timezone: 'Asia/Kolkata (IST)',
  emailOnReview: true,
  emailOnCritical: true,
  weeklyDigest: true,
  memoryDigest: false,
  productUpdates: false,
  density: 'comfortable',
  reducedMotion: false,
  twoFactor: false,
  sessionTimeout: '30',
  scanMode: 'Full review',
  autoIgnoreLow: false,
};

export const SEED_CONVERSATIONS = [
  {
    id: 'conv-demo-1',
    title: 'Explain SQL injection in auth_service.py',
    createdAt: '2026-12-16T10:02:00',
    messages: [
      {
        id: 'msg-1',
        role: 'user',
        content: 'Why did this vulnerability occur in auth_service.py?',
        ts: '2026-12-16T10:02:00',
      },
      {
        id: 'msg-2',
        role: 'assistant',
        content:
          'I looked at **auth_service.py** together with the 6 memories Hindsight recalled for it.\n\nThe vulnerability is in `login_user()`. The username is pasted straight into the SQL text with an f-string:\n\n```python\nquery = f"SELECT id, role FROM users WHERE username = \'{username}\' AND password = \'{hashed}\'"\ncursor.execute(query)\n```\n\n**Why it happened**\n- The query is assembled as a string, so user input becomes part of the SQL grammar.\n- A username such as `admin\' --` comments out the password check and logs the attacker in as admin.\n- The same root cause appears one function earlier in `register_user()`.\n\n**What worked before**\n- In ShopFront Web you accepted a parameterized-query fix (`db.query(sql, [userId])`) and it stayed resolved for 4 reviews.\n- InventoryHub\'s `StockRepository` is the Java reference for the same pattern.\n\n**Suggested fix**\n```python\nquery = "SELECT id, role FROM users WHERE username = ? AND password = ?"\ncursor.execute(query, (username, hashed))\nrow = cursor.fetchone()\n```\n\nThat closes both the login bypass and the registration injection at once.',
        ts: '2026-12-16T10:02:08',
      },
    ],
  },
];

export const ASSISTANT_SUGGESTIONS = [
  'Explain this code',
  'Why did this vulnerability occur?',
  'Have I made this mistake before?',
  'What fixes worked previously?',
  'Explain my recurring mistakes',
  'Suggest a better implementation',
];

export const LANDING_FEATURES = [
  {
    icon: 'ScanLine',
    title: 'Deep Code Review',
    text: 'Function-level review summaries that explain what changed, what is risky and why it matters.',
  },
  {
    icon: 'ShieldAlert',
    title: 'Security Scanning',
    text: 'Detects injection, hardcoded secrets, unsafe input handling, insecure configuration and dangerous code patterns.',
  },
  {
    icon: 'Lightbulb',
    title: 'Hindsight Memory',
    text: 'Remembers previous mistakes, accepted fixes and developer preferences, then recalls them at review time.',
  },
  {
    icon: 'BrainCircuit',
    title: 'EGF AI Brain',
    text: 'Five cooperating intelligence modules turn raw code into explanations, fixes and learning.',
  },
  {
    icon: 'RefreshCw',
    title: 'Recurring Mistake Detection',
    text: 'Reflection cycles surface patterns such as repeated SQL injection or missing authorization checks.',
  },
  {
    icon: 'BarChart3',
    title: 'Analytics & Reports',
    text: 'Track severity, review activity, resolution trends and project-wise risk with exportable reports.',
  },
];

export const LANDING_STEPS = [
  { step: '01', title: 'Connect or upload code', text: 'Pick a project, open a repository or upload a sample file. SafeCode identifies languages and entry points.' },
  { step: '02', title: 'AI reviews every file', text: 'The EGF Brain analyses code, runs security rules and recalls related memories from Hindsight.' },
  { step: '03', title: 'Get explained findings', text: 'Each finding includes severity, root cause, remediation code and the history behind it.' },
  { step: '04', title: 'Fix, resolve and teach', text: 'Accepted fixes and ignored findings are retained, so the next review is sharper than the last.' },
];

export const LANDING_TECH = [
  { name: 'React', note: 'Component UI' },
  { name: 'Tailwind CSS', note: 'Design system' },
  { name: 'Chart.js', note: 'Analytics' },
  { name: 'Vite', note: 'Build tooling' },
  { name: 'EGF Architecture', note: 'Conceptual AI brain' },
  { name: 'Hindsight Memory', note: 'Retain · Recall · Reflect' },
];

export const NAV_SECTIONS = [
  {
    label: 'Workspace',
    items: [
      { to: '/app', label: 'Overview', icon: 'LayoutDashboard', end: true },
      { to: '/app/projects', label: 'Projects', icon: 'FolderKanban' },
      { to: '/app/review', label: 'Code Review', icon: 'Code2' },
      { to: '/app/security', label: 'Security Scanner', icon: 'ShieldCheck' },
    ],
  },
  {
    label: 'Intelligence',
    items: [
      { to: '/app/ai-brain', label: 'AI Brain Center', icon: 'BrainCircuit' },
      { to: '/app/memory', label: 'Hindsight Memory', icon: 'Lightbulb' },
      { to: '/app/assistant', label: 'AI Assistant', icon: 'Bot' },
    ],
  },
  {
    label: 'Insights',
    items: [
      { to: '/app/history', label: 'Review History', icon: 'History' },
      { to: '/app/analytics', label: 'Analytics', icon: 'BarChart3' },
      { to: '/app/reports', label: 'Reports', icon: 'FileText' },
    ],
  },
  {
    label: 'Account',
    items: [
      { to: '/app/profile', label: 'Profile', icon: 'User' },
      { to: '/app/settings', label: 'Settings', icon: 'Settings' },
      { action: 'logout', label: 'Logout', icon: 'LogOut' },
    ],
  },
];

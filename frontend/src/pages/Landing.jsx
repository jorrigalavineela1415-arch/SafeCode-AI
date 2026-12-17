import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  Check,
  CheckCircle2,
  ChevronRight,
  Lightbulb,
  Menu,
  RefreshCw,
  ScanLine,
  ShieldAlert,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import Button from '../components/ui/Button';
import DemoBadge from '../components/ui/DemoBadge';
import Logo from '../components/ui/Logo';
import { LANDING_FEATURES, LANDING_STEPS, LANDING_TECH } from '../data/platform';
import { BRAIN_PIPELINE } from '../data/brain';
import { highlightLines } from '../utils/highlight';
import { cn } from '../utils/format';

const FEATURE_ICONS = { ScanLine, ShieldAlert, Lightbulb, BrainCircuit, RefreshCw, BarChart3 };

const HERO_CODE = `def login_user(username, password):
    hashed = hashlib.md5(password.encode()).hexdigest()
    query = f"SELECT * FROM users WHERE username = '{username}'"
    cursor.execute(query)
    return cursor.fetchone()`;

const HERO_MARKERS = {
  2: { label: 'Weak hash', tone: 'amber' },
  3: { label: 'SQL injection', tone: 'red' },
};

const SECURITY_SAMPLES = [
  { label: 'Hardcoded credentials', count: 9, severity: 'Critical', tone: 'red' },
  { label: 'SQL injection', count: 7, severity: 'Critical', tone: 'red' },
  { label: 'Dangerous code patterns', count: 4, severity: 'High', tone: 'orange' },
  { label: 'Insecure configuration', count: 6, severity: 'High', tone: 'orange' },
  { label: 'Unsafe input handling', count: 5, severity: 'High', tone: 'orange' },
];

const NAV_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#ai-brain', label: 'AI Brain' },
  { href: '#security', label: 'Security' },
  { href: '#hindsight', label: 'Hindsight' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#tech', label: 'Tech stack' },
];

const HERO_STATS = [
  { value: '12', label: 'Demo projects' },
  { value: '48', label: 'Reviews processed' },
  { value: '126', label: 'Issues explained' },
  { value: '312', label: 'Memories recalled' },
];

export default function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const heroLines = highlightLines(HERO_CODE, 'python');

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* ---------------- Navbar ---------------- */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" aria-label="SafeCode AI home" className="shrink-0">
            <Logo />
          </Link>

          <nav className="hidden lg:flex items-center gap-7" aria-label="Landing navigation">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href} className="text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
                {link.label}
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <Button as={Link} to="/app" variant="ghost" size="md">
              Open Dashboard
            </Button>
            <Button as={Link} to="/app/review" iconRight={ArrowRight}>
              Start Reviewing
            </Button>
          </div>

          <button
            type="button"
            className="lg:hidden h-9 w-9 rounded-lg border border-slate-200 text-slate-600 flex items-center justify-center"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((value) => !value)}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {menuOpen ? (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 animate-fade-in">
            <div className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  {link.label}
                </a>
              ))}
            </div>
            <div className="mt-3 grid grid-cols-1 gap-2 border-t border-slate-100 pt-4">
              <Button as={Link} to="/app/review" iconRight={ArrowRight} onClick={() => setMenuOpen(false)}>
                Start Reviewing
              </Button>
              <Button as={Link} to="/app" variant="secondary" onClick={() => setMenuOpen(false)}>
                Open Dashboard
              </Button>
            </div>
          </div>
        ) : null}
      </header>

      {/* ---------------- Hero ---------------- */}
      <section className="relative overflow-hidden bg-white">
        <div className="absolute inset-0 landing-grid pointer-events-none" aria-hidden="true" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-24 lg:pb-24 grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-10 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
              <Sparkles size={13} />
              HackwithHyderabad 4.0 · Interactive prototype
            </span>
            <h1 className="mt-5 text-4xl sm:text-5xl xl:text-[60px] font-extrabold tracking-tight text-slate-900 leading-[1.06]">
              Your Code Deserves an AI That <span className="text-blue-600">Remembers.</span>
            </h1>
            <p className="mt-6 text-base sm:text-lg text-slate-600 leading-8 max-w-xl">
              An intelligent code review platform that detects vulnerabilities, understands developer patterns and remembers previous mistakes.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Button as={Link} to="/app/review" size="lg" iconRight={ArrowRight}>
                Start Reviewing
              </Button>
              <Button as={Link} to="/app/ai-brain" size="lg" variant="secondary" icon={BrainCircuit}>
                Explore AI Brain
              </Button>
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2.5 text-sm text-slate-600">
              {['Hindsight memory that learns from fixes', 'Five-module EGF intelligence architecture', 'No sign-up needed for the demo'].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-green-600 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Hero product visual */}
          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="relative rounded-2xl border border-slate-200 bg-white shadow-lift overflow-hidden">
              <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200 bg-slate-50">
                <div className="flex gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                  <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 font-mono">
                  services/auth_service.py
                </span>
                <DemoBadge label="Demo review" className="ml-auto" />
              </div>

              <div className="overflow-x-auto scroll-slim">
                <div className="min-w-[480px] py-3 font-mono text-[12.5px] leading-6">
                  {heroLines.map((lineHtml, index) => {
                    const lineNumber = index + 1;
                    const marker = HERO_MARKERS[lineNumber];
                    return (
                      <div
                        key={lineNumber}
                        className={cn(
                          'flex items-center gap-3 px-4',
                          marker?.tone === 'red' && 'bg-red-50/70',
                          marker?.tone === 'amber' && 'bg-amber-50/70'
                        )}
                      >
                        <span className="w-4 shrink-0 select-none text-right text-[11px] text-slate-400">{lineNumber}</span>
                        <span className="whitespace-pre" dangerouslySetInnerHTML={{ __html: lineHtml || ' ' }} />
                        {marker ? (
                          <span
                            className={cn(
                              'ml-auto shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold leading-4',
                              marker.tone === 'red'
                                ? 'border-red-200 bg-red-100 text-red-700'
                                : 'border-amber-200 bg-amber-100 text-amber-700'
                            )}
                          >
                            {marker.label}
                          </span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 px-4 py-3 border-t border-slate-200 bg-slate-50">
                <span className="text-xs font-medium text-slate-500">EGF Brain</span>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  <ScanLine size={11} className="text-blue-600" /> Code understood
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  <ShieldAlert size={11} className="text-red-600" /> 5 findings
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  <Lightbulb size={11} className="text-amber-600" /> 6 memories recalled
                </span>
              </div>
            </div>

            {/* Floating memory card */}
            <div className="hidden sm:flex absolute -top-5 -right-3 lg:-right-6 w-[260px] items-start gap-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-lift">
              <span className="h-8 w-8 shrink-0 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Lightbulb size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-600">Hindsight recall</p>
                <p className="text-xs font-medium text-slate-800 leading-5 mt-0.5">
                  “You fixed this with parameterized queries in ShopFront Web.”
                </p>
              </div>
            </div>

            {/* Floating brain card */}
            <div className="hidden sm:flex absolute -bottom-6 -left-3 lg:-left-6 w-[250px] items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-lift">
              <span className="h-8 w-8 shrink-0 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <BrainCircuit size={16} />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-600">EGF AI Brain</p>
                <p className="text-xs font-medium text-slate-800 leading-5 mt-0.5">Reasoning complete in 2.4s · demo mode</p>
              </div>
            </div>
          </div>
        </div>

        {/* Demo metrics strip */}
        <div className="relative border-y border-slate-200 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="flex items-center gap-2 shrink-0">
              <DemoBadge label="Demo metrics" />
              <span className="text-xs text-slate-500">Sample workspace numbers</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 sm:gap-10 flex-1 sm:justify-items-end">
              {HERO_STATS.map((stat) => (
                <div key={stat.label}>
                  <p className="text-2xl font-bold text-slate-900 leading-7">{stat.value}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Features ---------------- */}
      <section id="features" className="scroll-mt-20 py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Platform capabilities</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Everything a review needs, connected in one place.
            </h2>
            <p className="mt-4 text-slate-600 leading-7">
              SafeCode AI combines static analysis, explained findings and long-term memory so every review makes the next one smarter.
            </p>
          </div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {LANDING_FEATURES.map((feature) => {
              const Icon = FEATURE_ICONS[feature.icon] || ScanLine;
              return (
                <div
                  key={feature.title}
                  className="group rounded-xl border border-slate-200 bg-white p-6 shadow-card transition-all duration-200 hover:border-blue-200 hover:shadow-lift"
                >
                  <span className="h-10 w-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center transition-colors group-hover:bg-blue-600 group-hover:text-white">
                    <Icon size={19} />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-6">{feature.text}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- AI Brain introduction ---------------- */}
      <section id="ai-brain" className="scroll-mt-20 py-20 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">EGF AI Brain</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              One brain. Five intelligences. A memory that grows.
            </h2>
            <p className="mt-4 text-slate-600 leading-7">
              Elephant Golden Fish (EGF) is the conceptual architecture at the centre of SafeCode AI. Five cooperating modules understand the code, find risky patterns, recall relevant history, reason about fixes and learn from the outcome.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                ['Code Intelligence', 'maps functions, routes and data flows to risky sinks'],
                ['Security Intelligence', 'scores findings, maps CWEs and attaches remediation playbooks'],
                ['Memory Intelligence', 'retains, recalls and reflects through Hindsight'],
                ['Reasoning Engine', 'explains root causes and ranks fixes by past success'],
                ['Learning Engine', 'turns accepted fixes into preferences and recurring-mistake alerts'],
              ].map(([name, text], index) => (
                <li key={name} className="flex items-start gap-3">
                  <span className="mt-0.5 h-6 w-6 shrink-0 rounded-md bg-white border border-slate-200 text-[11px] font-semibold text-blue-600 flex items-center justify-center">
                    {index + 1}
                  </span>
                  <p className="text-sm text-slate-600 leading-6">
                    <span className="font-semibold text-slate-900">{name}</span> {text}.
                  </p>
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <Button as={Link} to="/app/ai-brain" iconRight={ArrowRight}>
                Explore AI Brain Center
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-card">
            <div className="flex items-center justify-between gap-2 mb-5">
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <BrainCircuit size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">EGF processing pipeline</p>
                  <p className="text-xs text-slate-500">How a review flows through the brain</p>
                </div>
              </div>
              <DemoBadge label="Demo" tone="slate" />
            </div>

            <ol className="relative">
              {BRAIN_PIPELINE.map((step, index) => (
                <li key={step.id} className="relative flex gap-4 pb-4 last:pb-0">
                  {index < BRAIN_PIPELINE.length - 1 ? (
                    <span className="absolute left-[15px] top-8 bottom-0 w-px bg-slate-200" aria-hidden="true" />
                  ) : null}
                  <span
                    className={cn(
                      'relative z-10 h-8 w-8 shrink-0 rounded-full border flex items-center justify-center text-[11px] font-semibold',
                      index === 0 || index === BRAIN_PIPELINE.length - 1
                        ? 'bg-blue-600 border-blue-600 text-white'
                        : 'bg-white border-slate-200 text-blue-600'
                    )}
                  >
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0 pt-1">
                    <p className="text-sm font-semibold text-slate-900">{step.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5 leading-5">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ---------------- Security scanning ---------------- */}
      <section id="security" className="scroll-mt-20 py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1 rounded-2xl border border-slate-200 bg-white shadow-card overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-5 py-4 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
                  <ShieldAlert size={18} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Security Scanner</p>
                  <p className="text-xs text-slate-500">Sample findings by category</p>
                </div>
              </div>
              <DemoBadge label="Simulated" />
            </div>
            <ul className="divide-y divide-slate-100">
              {SECURITY_SAMPLES.map((item) => (
                <li key={item.label} className="flex items-center gap-3 px-5 py-3.5">
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full shrink-0',
                      item.tone === 'red' ? 'bg-red-600' : 'bg-orange-500'
                    )}
                  />
                  <span className="text-sm font-medium text-slate-800 flex-1">{item.label}</span>
                  <span
                    className={cn(
                      'rounded-full border px-2 py-0.5 text-[11px] font-semibold',
                      item.tone === 'red'
                        ? 'border-red-200 bg-red-50 text-red-700'
                        : 'border-orange-200 bg-orange-50 text-orange-700'
                    )}
                  >
                    {item.severity}
                  </span>
                  <span className="w-8 text-right text-sm font-semibold text-slate-900">{item.count}</span>
                </li>
              ))}
            </ul>
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500">
              Demonstration counts from the sample workspace. No external scanner is executed.
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Security scanning</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              Find the risky patterns before they reach production.
            </h2>
            <p className="mt-4 text-slate-600 leading-7">
              Every review checks for the vulnerability classes that matter most in real codebases — and explains each one with the line, the root cause and a remediation that has already worked in your workspace.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-slate-600">
              {[
                'Hardcoded credentials, keys and tokens in source',
                'SQL injection, shell injection and unsafe input handling',
                'Insecure configuration: debug mode, wildcard CORS, weak JWT settings',
                'Dangerous patterns such as eval, pickle and unverified webhooks',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check size={16} className="mt-0.5 text-green-600 shrink-0" strokeWidth={2.5} />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button as={Link} to="/app/security" iconRight={ArrowRight}>
                Open Security Scanner
              </Button>
              <Button as={Link} to="/app/ai-brain" variant="secondary" icon={Zap}>
                See how analysis works
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Hindsight memory ---------------- */}
      <section id="hindsight" className="scroll-mt-20 py-20 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Hindsight memory</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              An AI that learns from your last mistake — and your last fix.
            </h2>
            <p className="mt-4 text-slate-600 leading-7">
              Most review tools forget everything the moment a scan ends. Hindsight gives SafeCode AI three memory operations that make every review more personal and more useful.
            </p>

            <div className="mt-7 space-y-3">
              {[
                {
                  tag: 'RETAIN',
                  title: 'Remember what happened',
                  text: 'Findings, accepted fixes, ignored items and developer preferences are stored as memory records.',
                  icon: Sparkles,
                },
                {
                  tag: 'RECALL',
                  title: 'Bring the right history forward',
                  text: 'During a review, the most relevant memories are retrieved with a relevance score and injected into reasoning.',
                  icon: ScanLine,
                },
                {
                  tag: 'REFLECT',
                  title: 'Spot the patterns you keep repeating',
                  text: 'Reflection cycles surface recurring mistakes like hardcoded secrets or missing authorization checks.',
                  icon: RefreshCw,
                },
              ].map((item) => (
                <div key={item.tag} className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4">
                  <span className="h-9 w-9 shrink-0 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <item.icon size={17} />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold tracking-[0.14em] text-blue-600">{item.tag}</p>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">{item.title}</p>
                    <p className="text-xs text-slate-500 leading-5 mt-1">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7">
              <Button as={Link} to="/app/memory" iconRight={ArrowRight}>
                Open Hindsight Memory
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <p className="text-sm font-semibold text-slate-900">Recall for auth_service.py</p>
              <DemoBadge label="Demo recall" tone="slate" />
            </div>
            <div className="mt-4 space-y-4">
              {[
                { id: 'MEM-201', title: 'Parameterized queries fixed SQL injection in orders route', meta: 'ShopFront Web · successful fix', score: 96, tone: 'bg-green-600' },
                { id: 'MEM-202', title: 'f-string SQL built from username in login_user()', meta: 'AuthShield API · previous mistake', score: 94, tone: 'bg-red-600' },
                { id: 'MEM-212', title: 'PreparedStatement with bound parameters in StockRepository', meta: 'InventoryHub Core · successful fix', score: 86, tone: 'bg-green-600' },
              ].map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-200 p-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-slate-400">{item.id}</p>
                      <p className="text-sm font-medium text-slate-800 leading-5 mt-0.5">{item.title}</p>
                      <p className="text-xs text-slate-500 mt-1">{item.meta}</p>
                    </div>
                    <span className="shrink-0 rounded-lg bg-blue-50 px-2 py-1 text-xs font-bold text-blue-700">{item.score}%</span>
                  </div>
                  <div className="mt-3 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className={cn('h-full rounded-full', item.tone)} style={{ width: item.score + '%' }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[11px] text-slate-500 flex items-center gap-1.5">
              <ChevronRight size={12} /> Memories are simulated from demonstration review data.
            </p>
          </div>
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section id="how-it-works" className="scroll-mt-20 py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">How it works</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              From raw code to retained knowledge in four steps.
            </h2>
            <p className="mt-4 text-slate-600 leading-7">
              The same workflow is fully clickable inside the prototype — from uploading a file to resolving its findings.
            </p>
          </div>

          <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {LANDING_STEPS.map((step, index) => (
              <div key={step.step} className="relative rounded-xl border border-slate-200 bg-slate-50/60 p-6">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-sm font-bold text-white">
                  {step.step}
                </span>
                <h3 className="mt-4 text-base font-semibold text-slate-900">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-6">{step.text}</p>
                {index < LANDING_STEPS.length - 1 ? (
                  <ArrowRight size={16} className="hidden lg:block absolute top-8 -right-[22px] text-slate-300 z-10" aria-hidden="true" />
                ) : null}
              </div>
            ))}
          </div>

          <div className="mt-8">
            <Button as={Link} to="/app/review" iconRight={ArrowRight}>
              Try the workflow
            </Button>
          </div>
        </div>
      </section>

      {/* ---------------- Technology stack ---------------- */}
      <section id="tech" className="scroll-mt-20 py-20 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-600">Technology stack</p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-slate-900">
              A clean prototype architecture, ready for real APIs.
            </h2>
            <p className="mt-4 text-slate-600 leading-7">
              The UI talks to a simulated service layer backed by local demo data. Swap those services for real review and AI endpoints without rebuilding the interface.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {LANDING_TECH.map((tech) => (
              <div key={tech.name} className="rounded-xl border border-slate-200 bg-white px-4 py-4 text-center shadow-card">
                <p className="text-sm font-semibold text-slate-900">{tech.name}</p>
                <p className="text-xs text-slate-500 mt-0.5">{tech.note}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 justify-center text-center sm:text-left">
            <span className="text-xs font-semibold text-slate-900 shrink-0">Prototype flow</span>
            <span className="text-xs sm:text-sm text-slate-500">
              React UI → simulated services → local demo data → localStorage persistence
            </span>
          </div>
        </div>
      </section>

      {/* ---------------- CTA ---------------- */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-blue-600 px-6 py-12 sm:px-12 sm:py-14 text-center shadow-lift">
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
              See SafeCode AI remember your code.
            </h2>
            <p className="mt-3 text-blue-100 max-w-2xl mx-auto leading-7">
              Open the interactive demo, review a Python or JavaScript file, resolve a finding and watch it become a memory.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
              <Button as={Link} to="/app/review" variant="white" size="lg" iconRight={ArrowRight}>
                Start Reviewing
              </Button>
              <Button as={Link} to="/app" variant="outline-white" size="lg">
                Open Dashboard
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Footer ---------------- */}
      <footer className="bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1">
              <Logo />
              <p className="mt-3 text-sm text-slate-600 leading-6 max-w-xs">
                Intelligent self-learning code review and security intelligence platform. Built as an interactive prototype for HackwithHyderabad 4.0.
              </p>
            </div>
            <FooterColumn
              title="Platform"
              links={[
                { label: 'Features', href: '#features' },
                { label: 'EGF AI Brain', href: '#ai-brain' },
                { label: 'Security scanning', href: '#security' },
                { label: 'Hindsight memory', href: '#hindsight' },
              ]}
            />
            <FooterColumn
              title="Workspace"
              links={[
                { label: 'Dashboard', to: '/app' },
                { label: 'Code Review', to: '/app/review' },
                { label: 'Security Scanner', to: '/app/security' },
                { label: 'Analytics', to: '/app/analytics' },
              ]}
            />
            <FooterColumn
              title="Intelligence"
              links={[
                { label: 'AI Brain Center', to: '/app/ai-brain' },
                { label: 'Hindsight Memory', to: '/app/memory' },
                { label: 'AI Assistant', to: '/app/assistant' },
                { label: 'Reports', to: '/app/reports' },
              ]}
            />
          </div>
          <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <p className="text-xs text-slate-500">© 2026 SafeCode AI · HackwithHyderabad 4.0 prototype. All data shown is demonstration data.</p>
            <p className="text-xs text-slate-500">React · Tailwind CSS · Chart.js</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function FooterColumn({ title, links }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">{title}</p>
      <ul className="mt-3 space-y-2">
        {links.map((link) => (
          <li key={link.label}>
            {link.to ? (
              <Link to={link.to} className="text-sm text-slate-600 hover:text-blue-600 transition-colors">
                {link.label}
              </Link>
            ) : (
              <a href={link.href} className="text-sm text-slate-600 hover:text-blue-600 transition-colors">
                {link.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  ArrowRight,
  BarChart3,
  Bot,
  BrainCircuit,
  Bug,
  CheckCircle2,
  Code2,
  Database,
  FolderKanban,
  Lightbulb,
  RefreshCw,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card, { CardHeader } from '../components/ui/Card';
import DemoBadge from '../components/ui/DemoBadge';
import ProgressBar from '../components/ui/ProgressBar';
import {
  CHART_COLORS,
  baseChartOptions,
  legendOptions,
  tooltipOptions,
  xAxis,
  yAxis,
} from '../components/charts/chartSetup';
import { useApp } from '../context/AppContext';
import { ANALYTICS_BASE } from '../data/analytics';
import { BRAIN_ACTIVITY } from '../data/brain';
import { MEMORY_TYPES } from '../data/memories';
import { DEMO_METRICS } from '../data/platform';
import { countBySeverity } from '../services/reviewEngine';
import { cn, formatNumber, timeAgo } from '../utils/format';

const METRIC_ICONS = { FolderKanban, ScanLine, Bug, ShieldAlert, CheckCircle2, RefreshCw };

const TONE_CLASSES = {
  blue: 'bg-blue-50 text-blue-600',
  indigo: 'bg-indigo-50 text-indigo-600',
  amber: 'bg-amber-50 text-amber-600',
  red: 'bg-red-50 text-red-600',
  green: 'bg-green-50 text-green-600',
  violet: 'bg-violet-50 text-violet-600',
};

const ACTIVITY_DOTS = {
  red: 'bg-red-500',
  amber: 'bg-amber-500',
  blue: 'bg-blue-500',
  green: 'bg-green-500',
};

const STATUS_BADGES = { Completed: 'green', 'In Progress': 'amber', Failed: 'red' };

const SEVERITY_ROWS = [
  { key: 'critical', label: 'Critical', color: CHART_COLORS.red },
  { key: 'high', label: 'High', color: CHART_COLORS.orange },
  { key: 'medium', label: 'Medium', color: CHART_COLORS.amber },
  { key: 'low', label: 'Low', color: CHART_COLORS.slate },
];

const HIGHLIGHT_MEMORY_IDS = ['MEM-201', 'MEM-213', 'MEM-204'];

export default function Dashboard() {
  const { projects, findings, reviews, memories, profile } = useApp();

  const severity = countBySeverity(findings);
  const totalFindings = findings.length;
  const openFindings = findings.filter((f) => f.status === 'open').length;
  const resolvedFindings = findings.filter((f) => f.status === 'resolved').length;

  const qualityData = {
    labels: ANALYTICS_BASE.qualityTrend.labels,
    datasets: [
      {
        label: 'Code quality',
        data: ANALYTICS_BASE.qualityTrend.codeQuality,
        borderColor: CHART_COLORS.blue,
        backgroundColor: 'rgba(37, 99, 235, 0.08)',
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointBackgroundColor: CHART_COLORS.blue,
      },
      {
        label: 'Security score',
        data: ANALYTICS_BASE.qualityTrend.securityScore,
        borderColor: CHART_COLORS.green,
        backgroundColor: 'rgba(22, 163, 74, 0.06)',
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
        pointBackgroundColor: CHART_COLORS.green,
      },
    ],
  };
  const qualityOptions = {
    ...baseChartOptions,
    plugins: { legend: legendOptions, tooltip: tooltipOptions },
    scales: { x: xAxis, y: { ...yAxis, beginAtZero: false, min: 40, max: 100 } },
  };

  const severityData = {
    labels: SEVERITY_ROWS.map((row) => row.label),
    datasets: [
      {
        data: SEVERITY_ROWS.map((row) => severity[row.key]),
        backgroundColor: SEVERITY_ROWS.map((row) => row.color),
        borderColor: '#FFFFFF',
        borderWidth: 2,
        hoverOffset: 5,
      },
    ],
  };
  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '68%',
    plugins: { legend: { display: false }, tooltip: tooltipOptions },
  };

  const trendData = {
    labels: ANALYTICS_BASE.monthlyReviews.labels,
    datasets: [
      {
        label: 'Reviews',
        data: ANALYTICS_BASE.monthlyReviews.reviews,
        backgroundColor: CHART_COLORS.blue,
        borderRadius: 4,
        maxBarThickness: 20,
      },
      {
        label: 'Resolved issues',
        data: ANALYTICS_BASE.monthlyReviews.resolved,
        backgroundColor: '#BFDBFE',
        borderRadius: 4,
        maxBarThickness: 20,
      },
    ],
  };
  const trendOptions = {
    ...baseChartOptions,
    plugins: { legend: legendOptions, tooltip: tooltipOptions },
    scales: { x: xAxis, y: yAxis },
  };

  const recentReviews = reviews.slice(0, 5);
  const overviewProjects = [...projects].sort((a, b) => (a.securityScore ?? 100) - (b.securityScore ?? 100)).slice(0, 5);
  const highlightMemories = HIGHLIGHT_MEMORY_IDS.map((id) => memories.find((m) => m.id === id)).filter(Boolean);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="page-title">Welcome back, {profile.name.split(' ')[0]}</h2>
            <DemoBadge label="Demo data" />
          </div>
          <p className="page-subtitle">
            Here is what SafeCode AI found, fixed and remembered across your demonstration workspace.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button as={Link} to="/app/review" icon={Code2}>
            Start Code Review
          </Button>
          <Button as={Link} to="/app/security" variant="secondary" icon={ShieldCheck}>
            Security Scanner
          </Button>
          <Button as={Link} to="/app/assistant" variant="secondary" icon={Bot}>
            Ask AI Assistant
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div>
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {DEMO_METRICS.map((metric) => {
            const Icon = METRIC_ICONS[metric.icon] || ScanLine;
            const value = metric.id === 'projects' ? projects.length : metric.value;
            return (
              <Card key={metric.id} className="p-4">
                <div className="flex items-center justify-between">
                  <span className={cn('h-9 w-9 rounded-lg flex items-center justify-center', TONE_CLASSES[metric.tone])}>
                    <Icon size={17} />
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Demo</span>
                </div>
                <p className="mt-3 text-2xl font-bold tracking-tight text-slate-900 leading-7">
                  {formatNumber(value)}
                </p>
                <p className="text-xs font-medium text-slate-600 mt-0.5">{metric.label}</p>
                <p className="text-[11px] text-slate-400 mt-1 leading-4">{metric.caption}</p>
              </Card>
            );
          })}
        </div>
        <p className="mt-2.5 text-[11px] text-slate-400">
          Platform-level demonstration metrics. Lists and charts below are computed from the sample workspace stored in this browser.
        </p>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Code quality trend"
            subtitle="Demo scores over the last 10 review cycles (0–100)"
            icon={BarChart3}
            action={<DemoBadge label="Sample series" tone="slate" />}
          />
          <div className="px-5 pb-5 h-64 sm:h-72">
            <Line data={qualityData} options={qualityOptions} />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Security summary"
            subtitle="Live finding counts from sample workspace"
            icon={ShieldAlert}
          />
          <div className="px-5 pb-5">
            <div className="relative h-44">
              <Doughnut data={severityData} options={doughnutOptions} />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-2xl font-bold text-slate-900 leading-7">{totalFindings}</span>
                <span className="text-[11px] text-slate-500">findings</span>
              </div>
            </div>
            <ul className="mt-4 space-y-2">
              {SEVERITY_ROWS.map((row) => (
                <li key={row.key} className="flex items-center gap-2 text-sm">
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: row.color }} />
                  <span className="text-slate-600 flex-1">{row.label}</span>
                  <span className="font-semibold text-slate-900">{severity[row.key]}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>
                <span className="font-semibold text-slate-800">{openFindings}</span> open ·{' '}
                <span className="font-semibold text-green-700">{resolvedFindings}</span> resolved
              </span>
              <Link to="/app/security" className="link inline-flex items-center gap-1">
                Scanner <ArrowRight size={12} />
              </Link>
            </div>
          </div>
        </Card>
      </div>

      {/* Trends + Brain activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Review trends"
            subtitle="Monthly reviews and resolved issues (48 reviews demo total)"
            icon={ScanLine}
            action={<DemoBadge label="Sample series" tone="slate" />}
          />
          <div className="px-5 pb-5 h-60 sm:h-64">
            <Bar data={trendData} options={trendOptions} />
          </div>
        </Card>

        <Card>
          <CardHeader
            title="EGF AI Brain activity"
            subtitle="Latest simulated reasoning events"
            icon={BrainCircuit}
            action={
              <Link to="/app/ai-brain" className="link text-xs inline-flex items-center gap-1">
                Open <ArrowRight size={12} />
              </Link>
            }
          />
          <ul className="px-5 pb-5 space-y-3.5">
            {BRAIN_ACTIVITY.slice(0, 5).map((item) => (
              <li key={item.id} className="flex gap-3">
                <span className={cn('mt-1.5 h-2 w-2 rounded-full shrink-0', ACTIVITY_DOTS[item.tone] || 'bg-blue-500')} />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-400">
                    {item.module} · {item.time}
                  </p>
                  <p className="text-[13px] text-slate-700 leading-5 mt-0.5">{item.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 rounded-b-xl">
            <p className="text-[11px] text-slate-500">DEMO MODE · simulated AI activity, no external model connected.</p>
          </div>
        </Card>
      </div>

      {/* Recent reviews + Hindsight */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Recent reviews"
            subtitle="Latest demonstration reviews from your sample workspace"
            icon={ScanLine}
            action={
              <Link to="/app/history" className="link text-xs inline-flex items-center gap-1">
                View all <ArrowRight size={12} />
              </Link>
            }
          />
          <div className="overflow-x-auto scroll-slim">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400 border-y border-slate-100 bg-slate-50/60">
                  <th className="px-5 py-2.5 font-semibold">Review</th>
                  <th className="px-3 py-2.5 font-semibold">Findings</th>
                  <th className="px-3 py-2.5 font-semibold">Critical</th>
                  <th className="px-3 py-2.5 font-semibold">Status</th>
                  <th className="px-5 py-2.5 font-semibold text-right">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {recentReviews.map((review) => (
                  <tr key={review.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="px-5 py-3">
                      <p className="font-medium text-slate-900 leading-5">{review.projectName}</p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {review.id} · {review.language}
                      </p>
                    </td>
                    <td className="px-3 py-3 text-slate-700 font-medium">{review.findings}</td>
                    <td className="px-3 py-3">
                      {review.critical > 0 ? (
                        <Badge variant="red">{review.critical} critical</Badge>
                      ) : (
                        <span className="text-xs text-slate-400">None</span>
                      )}
                    </td>
                    <td className="px-3 py-3">
                      <Badge variant={STATUS_BADGES[review.status] || 'neutral'} dot>
                        {review.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right text-xs text-slate-500 whitespace-nowrap">{timeAgo(review.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Hindsight memory insights"
            subtitle="Retained lessons surfaced for you"
            icon={Lightbulb}
            action={
              <Link to="/app/memory" className="link text-xs inline-flex items-center gap-1">
                Open <ArrowRight size={12} />
              </Link>
            }
          />
          <div className="px-5 pb-5 space-y-3">
            {highlightMemories.map((memory) => {
              const meta = MEMORY_TYPES[memory.type] || MEMORY_TYPES.fix;
              return (
                <Link
                  key={memory.id}
                  to="/app/memory"
                  className="block rounded-xl border border-slate-200 p-3.5 hover:border-blue-200 hover:bg-blue-50/30 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge variant="neutral" className={meta.badge}>
                      {meta.label}
                    </Badge>
                    <span className="text-[11px] text-slate-400">{memory.id}</span>
                  </div>
                  <p className="text-sm font-medium text-slate-800 leading-5 mt-2">{memory.title}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {memory.projectName} · {formatNumber(memory.recalls)} recalls
                  </p>
                </Link>
              );
            })}
          </div>
          <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/60 rounded-b-xl flex items-center gap-4 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Sparkles size={12} className="text-blue-500" /> Retain
            </span>
            <span className="inline-flex items-center gap-1">
              <Database size={12} className="text-amber-500" /> Recall
            </span>
            <span className="inline-flex items-center gap-1">
              <RefreshCw size={12} className="text-green-600" /> Reflect
            </span>
          </div>
        </Card>
      </div>

      {/* Project overview */}
      <Card>
        <CardHeader
          title="Project overview"
          subtitle="Lowest security scores first — sample workspace records"
          icon={FolderKanban}
          action={
            <Link to="/app/projects" className="link text-xs inline-flex items-center gap-1">
              All projects <ArrowRight size={12} />
            </Link>
          }
        />
        <div className="px-5 pb-5 grid sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {overviewProjects.map((project) => {
            const projectOpen = findings.filter((f) => f.projectId === project.id && f.status === 'open').length;
            const score = project.securityScore ?? 0;
            const tone = score >= 70 ? 'green' : score >= 55 ? 'amber' : 'red';
            return (
              <Link
                key={project.id}
                to={'/app/projects?open=' + project.id}
                className="rounded-xl border border-slate-200 p-4 hover:border-blue-200 hover:shadow-card transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900 leading-5">{project.name}</p>
                  <span className="text-xs font-semibold text-slate-700 shrink-0">{project.language}</span>
                </div>
                <div className="mt-3">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                    <span>Security score</span>
                    <span className="font-semibold text-slate-800">{project.securityScore ?? '—'}</span>
                  </div>
                  <ProgressBar value={score} tone={tone} />
                </div>
                <div className="mt-2.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                    <span>Code quality</span>
                    <span className="font-semibold text-slate-800">{project.qualityScore ?? '—'}</span>
                  </div>
                  <ProgressBar value={project.qualityScore ?? 0} tone="blue" />
                </div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
                  <span>{projectOpen} open findings</span>
                  <Badge variant={project.status === 'At Risk' ? 'red' : project.status === 'In Review' ? 'amber' : project.status === 'Archived' ? 'neutral' : 'green'}>
                    {project.status}
                  </Badge>
                </div>
              </Link>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

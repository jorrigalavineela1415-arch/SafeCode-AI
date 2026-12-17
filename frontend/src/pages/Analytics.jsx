import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  BarChart3,
  Download,
  FileText,
  Filter,
  RefreshCw,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card, { CardHeader } from '../components/ui/Card';
import DemoBadge from '../components/ui/DemoBadge';
import {
  CHART_COLORS,
  baseChartOptions,
  legendOptions,
  tooltipOptions,
  xAxis,
  yAxis,
} from '../components/charts/chartSetup';
import { useApp } from '../context/AppContext';
import { ANALYTICS_BASE, DATE_RANGES } from '../data/analytics';
import { RECURRING_PATTERNS } from '../data/memories';
import { countBySeverity } from '../services/reviewEngine';
import { buildReportHtml, reportFileName } from '../services/reports';
import { cn, downloadBlob, formatNumber } from '../utils/format';

const PROJECT_COLORS = [CHART_COLORS.blue, CHART_COLORS.green, CHART_COLORS.amber, CHART_COLORS.violet];

const scale = (values, factor) => values.map((value) => Math.max(0, Math.round(value * factor)));
const scaleFloat = (values, factor) => values.map((value) => Math.max(0, Math.round(value * factor * 10) / 10));

export default function Analytics() {
  const { projects, findings, reviews, memories, settings, toast } = useApp();

  const [rangeId, setRangeId] = useState('30d');
  const [projectId, setProjectId] = useState('all');

  const range = DATE_RANGES.find((item) => item.id === rangeId) || DATE_RANGES[1];
  const factor = range.factor;
  const project = projects.find((p) => p.id === projectId) || null;

  const scopedFindings = useMemo(
    () => (projectId === 'all' ? findings : findings.filter((f) => f.projectId === projectId)),
    [findings, projectId]
  );
  const scopedReviews = useMemo(
    () => (projectId === 'all' ? reviews : reviews.filter((r) => r.projectId === projectId)),
    [reviews, projectId]
  );

  const severity = countBySeverity(scopedFindings);
  const openCount = scopedFindings.filter((f) => f.status === 'open').length;
  const resolvedCount = scopedFindings.filter((f) => f.status === 'resolved').length;

  /* ---------------- chart datasets ---------------- */
  const qualityData = {
    labels: ANALYTICS_BASE.qualityTrend.labels,
    datasets: [
      {
        label: 'Code quality',
        data: scaleFloat(ANALYTICS_BASE.qualityTrend.codeQuality, 0.85 + factor * 0.15),
        borderColor: CHART_COLORS.blue,
        backgroundColor: 'rgba(37, 99, 235, 0.08)',
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
      },
      {
        label: 'Security score',
        data: scaleFloat(ANALYTICS_BASE.qualityTrend.securityScore, 0.85 + factor * 0.15),
        borderColor: CHART_COLORS.green,
        backgroundColor: 'rgba(22, 163, 74, 0.06)',
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
      },
    ],
  };

  const activityData = {
    labels: ANALYTICS_BASE.reviewActivity.labels,
    datasets: [
      {
        label: 'Reviews',
        data: scale(ANALYTICS_BASE.reviewActivity.reviews, factor),
        backgroundColor: CHART_COLORS.blue,
        borderRadius: 6,
        maxBarThickness: 22,
      },
      {
        label: 'Findings resolved',
        data: scale(ANALYTICS_BASE.reviewActivity.resolved, factor),
        backgroundColor: CHART_COLORS.green,
        borderRadius: 6,
        maxBarThickness: 22,
      },
    ],
  };

  const severityData = {
    labels: ['Critical', 'High', 'Medium', 'Low'],
    datasets: [
      {
        data: [severity.critical, severity.high, severity.medium, severity.low],
        backgroundColor: [CHART_COLORS.red, CHART_COLORS.orange, CHART_COLORS.amber, CHART_COLORS.slate],
        borderColor: '#FFFFFF',
        borderWidth: 3,
        hoverOffset: 6,
      },
    ],
  };

  const resolutionData = {
    labels: ANALYTICS_BASE.resolvedTrend.labels,
    datasets: [
      {
        label: 'Resolved',
        data: scale(ANALYTICS_BASE.resolvedTrend.resolved, factor),
        backgroundColor: 'rgba(22, 163, 74, 0.85)',
        borderRadius: 5,
        maxBarThickness: 20,
        stack: 's',
      },
      {
        label: 'Still open',
        data: scale(ANALYTICS_BASE.resolvedTrend.open, factor),
        backgroundColor: 'rgba(220, 38, 38, 0.75)',
        borderRadius: 5,
        maxBarThickness: 20,
        stack: 's',
      },
    ],
  };

  const projectSeries = useMemo(() => {
    if (projectId === 'all') {
      return ANALYTICS_BASE.projectTrends.series.map((series, index) => ({
        label: series.name,
        data: scale(series.data, factor),
        borderColor: PROJECT_COLORS[index % PROJECT_COLORS.length],
        backgroundColor: PROJECT_COLORS[index % PROJECT_COLORS.length],
        tension: 0.35,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 4,
      }));
    }
    const name = project?.name;
    const known = ANALYTICS_BASE.projectTrends.series.find((series) => series.name === name);
    const base = known ? known.data : ANALYTICS_BASE.projectTrends.series[0].data.map(() => 4);
    return [
      {
        label: name || 'Selected project',
        data: scale(base, factor),
        borderColor: CHART_COLORS.blue,
        backgroundColor: CHART_COLORS.blue,
        tension: 0.35,
        borderWidth: 2.5,
        pointRadius: 0,
        pointHoverRadius: 4,
        fill: true,
      },
    ];
  }, [projectId, project, factor]);

  const projectTrendData = { labels: ANALYTICS_BASE.projectTrends.labels, datasets: projectSeries };

  const mistakesData = {
    labels: ANALYTICS_BASE.recurringMistakes.map((item) => item.label),
    datasets: [
      {
        label: 'Occurrences',
        data: scale(ANALYTICS_BASE.recurringMistakes.map((item) => item.count), factor),
        backgroundColor: ANALYTICS_BASE.recurringMistakes.map((_, index) =>
          index < 2 ? CHART_COLORS.red : index < 5 ? CHART_COLORS.amber : CHART_COLORS.blue
        ),
        borderRadius: 5,
        maxBarThickness: 16,
      },
    ],
  };

  const monthlyData = {
    labels: ANALYTICS_BASE.monthlyReviews.labels,
    datasets: [
      {
        label: 'Reviews',
        data: scale(ANALYTICS_BASE.monthlyReviews.reviews, factor),
        borderColor: CHART_COLORS.blue,
        backgroundColor: 'rgba(37, 99, 235, 0.1)',
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointRadius: 3,
        pointBackgroundColor: CHART_COLORS.blue,
      },
      {
        label: 'Resolved',
        data: scale(ANALYTICS_BASE.monthlyReviews.resolved, factor),
        borderColor: CHART_COLORS.green,
        backgroundColor: 'rgba(22, 163, 74, 0.08)',
        fill: true,
        tension: 0.35,
        borderWidth: 2,
        pointRadius: 3,
        pointBackgroundColor: CHART_COLORS.green,
      },
    ],
  };

  const stackedOptions = {
    ...baseChartOptions,
    plugins: { legend: legendOptions, tooltip: tooltipOptions },
    scales: { x: { ...xAxis, stacked: true }, y: { ...yAxis, stacked: true } },
  };

  const horizontalOptions = {
    ...baseChartOptions,
    indexAxis: 'y',
    plugins: { legend: { display: false }, tooltip: tooltipOptions },
    scales: {
      x: { ...yAxis, grid: { color: CHART_COLORS.grid } },
      y: { ...xAxis, ticks: { ...xAxis.ticks, color: '#475569' } },
    },
  };

  const exportReport = (templateId) => {
    try {
      const html = buildReportHtml(templateId, {
        projects,
        findings: scopedFindings,
        reviews: scopedReviews,
        memories,
        patterns: RECURRING_PATTERNS,
        rangeLabel: range.label,
        projectId,
        timezone: settings.timezone,
      });
      downloadBlob(reportFileName(templateId), html);
      toast('The report was generated from demo data and downloaded as HTML.', 'success', 'Report exported');
    } catch (error) {
      toast('The report could not be generated.', 'error', 'Export failed');
    }
  };

  const kpis = [
    { label: 'Open findings', value: formatNumber(openCount), sub: 'in current scope', tone: 'text-red-600' },
    { label: 'Resolved findings', value: formatNumber(resolvedCount), sub: 'fixes retained', tone: 'text-green-700' },
    { label: 'Reviews in scope', value: formatNumber(scopedReviews.length), sub: range.label.toLowerCase(), tone: 'text-blue-700' },
    {
      label: 'Avg. findings / review',
      value: scopedReviews.length ? (scopedReviews.reduce((sum, r) => sum + r.findings, 0) / scopedReviews.length).toFixed(1) : '0',
      sub: 'demo calculation',
      tone: 'text-violet-700',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="page-title">Analytics</h2>
            <DemoBadge label="Sample series" />
          </div>
          <p className="page-subtitle">
            Severity, activity, resolution and project trends across the workspace. All figures are demonstration data.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" icon={FileText} as={Link} to="/app/reports">
            Report templates
          </Button>
          <Button icon={Download} onClick={() => exportReport('executive')}>
            Export summary
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Filter size={13} /> Period
            </span>
            <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {DATE_RANGES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setRangeId(item.id)}
                  className={cn(
                    'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                    rangeId === item.id ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 lg:ml-auto">
            <span className="text-xs font-medium text-slate-500">Project</span>
            <select className="select w-auto min-w-[190px]" value={projectId} onChange={(event) => setProjectId(event.target.value)}>
              <option value="all">All projects</option>
              {projects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
            <Button variant="ghost" size="sm" icon={RefreshCw} onClick={() => { setRangeId('30d'); setProjectId('all'); }}>
              Reset
            </Button>
          </div>
        </div>
        <p className="text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-100">
          Scope: <span className="font-semibold text-slate-600">{project ? project.name : 'All projects'}</span> · {range.label} ·
          charts scale with the selected period (simulated).
        </p>
      </Card>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {kpis.map((item) => (
          <Card key={item.label} className="px-4 py-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{item.label}</p>
            <p className={cn('text-2xl font-bold leading-7 mt-1', item.tone)}>{item.value}</p>
            <p className="text-[11px] text-slate-400">{item.sub}</p>
          </Card>
        ))}
      </div>

      {/* Chart grid */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <Card className="overflow-hidden">
          <CardHeader
            title="Code quality & security score"
            subtitle="Weekly index out of 100 (sample series)"
            icon={TrendingUp}
            action={<Badge variant="blue">+14% quality</Badge>}
          />
          <div className="px-5 pb-5 h-[260px]">
            <Line
              data={qualityData}
              options={{
                ...baseChartOptions,
                plugins: { legend: legendOptions, tooltip: tooltipOptions },
                scales: { x: xAxis, y: { ...yAxis, beginAtZero: false, min: 40, max: 100 } },
              }}
            />
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader title="Review activity" subtitle="Reviews run vs findings resolved per week" icon={BarChart3} />
          <div className="px-5 pb-5 h-[260px]">
            <Bar data={activityData} options={baseChartOptions} />
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader
            title="Severity distribution"
            subtitle={'Current findings in scope: ' + scopedFindings.length}
            icon={RefreshCw}
            action={<DemoBadge label="Live scope" tone="slate" />}
          />
          <div className="px-5 pb-5 h-[260px] relative">
            <Doughnut
              data={severityData}
              options={{
                ...baseChartOptions,
                cutout: '68%',
                plugins: { legend: legendOptions, tooltip: tooltipOptions },
              }}
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-6">
              <p className="text-3xl font-bold text-slate-900 leading-8">{scopedFindings.length}</p>
              <p className="text-[11px] text-slate-400 uppercase tracking-wider">findings</p>
            </div>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader title="Resolved vs open" subtitle="Stacked weekly totals (sample series)" icon={Sparkles} />
          <div className="px-5 pb-5 h-[260px]">
            <Bar data={resolutionData} options={stackedOptions} />
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader
            title="Project-wise trend"
            subtitle={projectId === 'all' ? 'Top projects by weekly findings' : project?.name + ' weekly findings'}
            icon={BarChart3}
          />
          <div className="px-5 pb-5 h-[280px]">
            <Line data={projectTrendData} options={baseChartOptions} />
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader title="Recurring mistakes" subtitle="Occurrences across the workspace" icon={RefreshCw} />
          <div className="px-5 pb-5 h-[280px]">
            <Bar data={mistakesData} options={horizontalOptions} />
          </div>
        </Card>

        <Card className="overflow-hidden xl:col-span-2">
          <CardHeader
            title="Monthly review trend"
            subtitle="Six-month view of reviews and resolutions"
            icon={TrendingUp}
            action={
              <Button variant="secondary" size="sm" icon={Download} onClick={() => exportReport('sprint')}>
                Export sprint report
              </Button>
            }
          />
          <div className="px-5 pb-5 h-[260px]">
            <Line data={monthlyData} options={baseChartOptions} />
          </div>
        </Card>
      </div>

      {/* Export strip */}
      <Card className="p-5 flex flex-col md:flex-row md:items-center gap-4 justify-between">
        <div className="flex items-start gap-3">
          <span className="h-9 w-9 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <FileText size={17} />
          </span>
          <div>
            <p className="text-sm font-semibold text-slate-900">Export this view</p>
            <p className="text-[13px] text-slate-500 leading-5 mt-0.5">
              Generates a self-contained HTML report from the current scope — safe to share, clearly labelled as demo data.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" icon={Download} onClick={() => exportReport('executive')}>
            Executive summary
          </Button>
          <Button variant="secondary" icon={Download} onClick={() => exportReport('recurring')}>
            Recurring mistakes
          </Button>
        </div>
      </Card>
    </div>
  );
}

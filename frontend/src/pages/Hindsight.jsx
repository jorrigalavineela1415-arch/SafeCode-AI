import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Database,
  History,
  Lightbulb,
  RefreshCw,
  Search,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Minus,
  Zap,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card, { CardHeader } from '../components/ui/Card';
import DemoBadge from '../components/ui/DemoBadge';
import EmptyState from '../components/ui/EmptyState';
import ProgressBar from '../components/ui/ProgressBar';
import { useApp } from '../context/AppContext';
import {
  MEMORY_FILTER_PROJECTS,
  MEMORY_TIMELINE,
  MEMORY_TYPE_FILTERS,
  MEMORY_TYPES,
  RECALL_SCENARIOS,
  RECURRING_PATTERNS,
} from '../data/memories';
import { cn, formatDate, formatMonthYear, timeAgo } from '../utils/format';

const TABS = [
  { id: 'retain', label: 'Retain', icon: Database, subtitle: 'What SafeCode AI remembers' },
  { id: 'recall', label: 'Recall', icon: Zap, subtitle: 'Relevant memories at review time' },
  { id: 'reflect', label: 'Reflect', icon: BrainCircuit, subtitle: 'Patterns across reviews' },
];

const TIMELINE_TONES = {
  system: 'bg-slate-400',
  retain: 'bg-green-500',
  recall: 'bg-blue-500',
  reflect: 'bg-violet-500',
};

export default function Hindsight() {
  const { memories, projects } = useApp();
  const [tab, setTab] = useState('retain');

  const stats = useMemo(() => {
    const byType = { fix: 0, mistake: 0, vulnerability: 0, preference: 0, pattern: 0 };
    memories.forEach((memory) => {
      if (byType[memory.type] !== undefined) byType[memory.type] += 1;
    });
    return {
      total: memories.length,
      recalls: memories.reduce((sum, memory) => sum + (memory.recalls || 0), 0),
      avgConfidence: memories.length
        ? Math.round(memories.reduce((sum, memory) => sum + (memory.confidence || 0), 0) / memories.length)
        : 0,
      byType,
    };
  }, [memories]);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="page-title">Hindsight Memory</h2>
            <DemoBadge label="Demo data" />
          </div>
          <p className="page-subtitle">
            The memory layer of SafeCode AI — retains what happened, recalls what matters and reflects on recurring mistakes.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button as={Link} to="/app/assistant" variant="secondary" icon={Sparkles}>
            Ask the assistant
          </Button>
          <Button as={Link} to="/app/ai-brain" icon={BrainCircuit}>
            Open AI Brain
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Memories stored', value: stats.total, sub: 'fixes, mistakes, patterns', icon: Database, tone: 'text-blue-600 bg-blue-50' },
          { label: 'Times recalled', value: stats.recalls, sub: 'across demo reviews', icon: Zap, tone: 'text-amber-600 bg-amber-50' },
          { label: 'Avg. confidence', value: stats.avgConfidence + '%', sub: 'relevance of stored memories', icon: CheckCircle2, tone: 'text-green-600 bg-green-50' },
          { label: 'Recurring patterns', value: RECURRING_PATTERNS.length, sub: 'from reflection cycles', icon: RefreshCw, tone: 'text-violet-600 bg-violet-50' },
        ].map((item) => (
          <Card key={item.label} className="px-4 py-3.5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 leading-4">{item.label}</p>
              <span className={cn('h-7 w-7 rounded-lg flex items-center justify-center shrink-0', item.tone)}>
                <item.icon size={14} />
              </span>
            </div>
            <p className="text-2xl font-bold leading-7 mt-1 text-slate-900">{item.value}</p>
            <p className="text-[11px] text-slate-400">{item.sub}</p>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-2 overflow-x-auto scroll-slim pb-1">
        {TABS.map((item) => {
          const isActive = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={cn(
                'flex items-center gap-2.5 rounded-xl border px-4 py-3 text-left transition-all min-w-[210px] flex-1',
                isActive ? 'border-blue-500 bg-blue-50/70 shadow-card' : 'border-slate-200 bg-white hover:border-slate-300'
              )}
            >
              <span
                className={cn(
                  'h-9 w-9 rounded-lg flex items-center justify-center shrink-0',
                  isActive ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                )}
              >
                <item.icon size={17} />
              </span>
              <span className="min-w-0">
                <span className={cn('block text-sm font-semibold', isActive ? 'text-blue-700' : 'text-slate-800')}>
                  {item.label}
                </span>
                <span className="block text-[11px] text-slate-500 truncate">{item.subtitle}</span>
              </span>
            </button>
          );
        })}
      </div>

      {tab === 'retain' ? <RetainTab memories={memories} projects={projects} stats={stats} /> : null}
      {tab === 'recall' ? <RecallTab memories={memories} /> : null}
      {tab === 'reflect' ? <ReflectTab /> : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* RETAIN                                                               */
/* ------------------------------------------------------------------ */
function RetainTab({ memories, projects, stats }) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();
    return memories
      .filter((memory) => (typeFilter === 'all' ? true : memory.type === typeFilter))
      .filter((memory) => {
        if (projectFilter === 'all') return true;
        if (projectFilter === 'global') return memory.projectId === 'global';
        return memory.projectId === projectFilter;
      })
      .filter((memory) => {
        if (!query) return true;
        return (
          memory.title.toLowerCase().includes(query) ||
          memory.description.toLowerCase().includes(query) ||
          (memory.projectName || '').toLowerCase().includes(query) ||
          (memory.tags || []).some((tag) => tag.toLowerCase().includes(query))
        );
      });
  }, [memories, search, typeFilter, projectFilter]);

  return (
    <div className="space-y-4">
      {/* Type distribution */}
      <Card className="p-4">
        <div className="flex items-center justify-between gap-3 mb-3">
          <p className="text-xs font-semibold text-slate-700">Memory composition</p>
          <span className="text-[11px] text-slate-400">Stored locally in your browser</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {MEMORY_TYPE_FILTERS.filter((item) => item.id !== 'all').map((item) => {
            const meta = MEMORY_TYPES[item.id];
            const count = stats.byType[item.id] || 0;
            const pct = stats.total ? Math.round((count / stats.total) * 100) : 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTypeFilter(typeFilter === item.id ? 'all' : item.id)}
                className={cn(
                  'rounded-lg border p-2.5 text-left transition-colors',
                  typeFilter === item.id ? 'border-blue-400 bg-blue-50/60' : 'border-slate-200 hover:border-slate-300'
                )}
              >
                <span className={cn('inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold', meta.badge)}>
                  {meta.label}
                </span>
                <p className="text-lg font-bold text-slate-900 leading-6 mt-1.5">{count}</p>
                <div className="mt-1 h-1 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-blue-600" style={{ width: pct + '%' }} />
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            className="input pl-9"
            placeholder="Search memories by title, tag, file or project…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <select className="select md:w-[190px]" value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
          {MEMORY_TYPE_FILTERS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <select className="select md:w-[210px]" value={projectFilter} onChange={(event) => setProjectFilter(event.target.value)}>
          {MEMORY_FILTER_PROJECTS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      {/* Memory list */}
      {visible.length === 0 ? (
        <Card>
          <EmptyState
            icon={Database}
            title="No memories match"
            message="Try a different search term or clear the filters."
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setSearch('');
                  setTypeFilter('all');
                  setProjectFilter('all');
                }}
              >
                Clear filters
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {visible.map((memory) => {
            const meta = MEMORY_TYPES[memory.type] || MEMORY_TYPES.fix;
            return (
              <Card key={memory.id} className="p-4 flex flex-col gap-2.5 hover:shadow-lift transition-shadow">
                <div className="flex items-start justify-between gap-2">
                  <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold', meta.badge)}>
                    {meta.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    {memory.live ? <DemoBadge label="New" tone="amber" /> : null}
                    <span className="text-[10px] font-mono text-slate-400">{memory.id}</span>
                  </div>
                </div>
                <p className="text-sm font-semibold text-slate-900 leading-5">{memory.title}</p>
                <p className="text-xs text-slate-500 leading-5 line-clamp-3">{memory.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {(memory.tags || []).slice(0, 4).map((tag) => (
                    <span key={tag} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                      #{tag}
                    </span>
                  ))}
                </div>
                <div className="mt-auto pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-slate-600 truncate">{memory.projectName}</p>
                    <p className="text-[10px] text-slate-400">
                      {formatDate(memory.date)} · recalled {memory.recalls || 0}×
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[11px] font-bold text-blue-700">{memory.confidence}%</p>
                    <p className="text-[10px] text-slate-400">confidence</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* RECALL                                                               */
/* ------------------------------------------------------------------ */
function RecallTab({ memories }) {
  const [scenarioId, setScenarioId] = useState(RECALL_SCENARIOS[0].id);
  const [phase, setPhase] = useState('idle'); // idle | loading | done
  const [query, setQuery] = useState('');
  const timerRef = useRef(null);

  const scenario = RECALL_SCENARIOS.find((item) => item.id === scenarioId) || RECALL_SCENARIOS[0];
  const memoryById = useMemo(() => Object.fromEntries(memories.map((m) => [m.id, m])), [memories]);

  const clearRecallTimer = () => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => clearRecallTimer, []);

  const runRecall = (customQuery) => {
    clearRecallTimer();
    setPhase('loading');
    const nextQuery = typeof customQuery === 'string' && customQuery.trim() ? customQuery : scenario.query;
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setQuery(nextQuery);
      setPhase('done');
    }, 950);
  };

  const chooseScenario = (id) => {
    clearRecallTimer();
    setScenarioId(id);
    setPhase('idle');
    setQuery('');
  };

  const results = phase === 'done' ? scenario.results : [];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[340px_minmax(0,1fr)] gap-4 items-start">
      {/* Scenario picker */}
      <Card className="overflow-hidden">
        <CardHeader title="Recall scenario" subtitle="Pick a review context to simulate memory retrieval." icon={Zap} />
        <div className="px-5 pb-5 space-y-2">
          {RECALL_SCENARIOS.map((item) => {
            const isActive = item.id === scenarioId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => chooseScenario(item.id)}
                className={cn(
                  'w-full text-left rounded-lg border p-3 transition-colors',
                  isActive ? 'border-blue-400 bg-blue-50/60' : 'border-slate-200 hover:border-slate-300'
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className={cn('text-xs font-semibold', isActive ? 'text-blue-700' : 'text-slate-800')}>{item.label}</p>
                  <span className="text-[10px] text-slate-400">{item.results.length} hits</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1 leading-4 line-clamp-2">{item.query}</p>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Recall console */}
      <div className="space-y-4">
        <Card className="p-5">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1 min-w-0">
              <label className="label" htmlFor="recall-query">
                Recall query (simulated)
              </label>
              <input
                id="recall-query"
                className="input"
                value={phase === 'idle' ? '' : query}
                placeholder={scenario.query}
                readOnly={phase !== 'done'}
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            <Button
              className="sm:self-end"
              icon={phase === 'loading' ? RefreshCw : Zap}
              loading={phase === 'loading'}
              disabled={phase === 'loading'}
              onClick={() => runRecall(phase === 'done' ? query : undefined)}
            >
              {phase === 'loading' ? 'Searching memory…' : phase === 'done' ? 'Recall again' : 'Run memory recall'}
            </Button>
          </div>

          {phase === 'loading' ? (
            <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/50 p-4">
              <div className="flex items-center gap-2 text-blue-700">
                <RefreshCw size={14} className="animate-spin" />
                <p className="text-xs font-semibold">Ranking memories by semantic relevance…</p>
              </div>
              <div className="mt-3 space-y-2">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="h-10 rounded-lg bg-blue-100/70 animate-pulse" />
                ))}
              </div>
            </div>
          ) : null}

          {phase === 'idle' ? (
            <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-center">
              <p className="text-xs text-slate-500">
                No recall run yet. Press <span className="font-semibold text-slate-700">Run memory recall</span> to retrieve ranked
                memories for this context.
              </p>
            </div>
          ) : null}
        </Card>

        {phase === 'done' ? (
          <>
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <p className="text-sm font-semibold text-slate-800">
                {results.length} memories recalled
                <span className="text-slate-400 font-normal"> · relevance-ranked for this context</span>
              </p>
              <DemoBadge label="Demo recall" />
            </div>

            <div className="space-y-3">
              {results.map((result, index) => {
                const memory = memoryById[result.memoryId];
                if (!memory) return null;
                const meta = MEMORY_TYPES[memory.type] || MEMORY_TYPES.fix;
                return (
                  <Card key={result.memoryId} className="p-4 animate-fade-in" style={{ animationDelay: index * 60 + 'ms' }}>
                    <div className="flex items-start gap-3">
                      <span className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0">
                        {index + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-3 flex-wrap">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className={cn('inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold', meta.badge)}>
                                {meta.label}
                              </span>
                              <span className="text-[10px] font-mono text-slate-400">{memory.id}</span>
                              <span className="text-[10px] text-slate-400">{memory.projectName}</span>
                            </div>
                            <p className="text-sm font-semibold text-slate-900 leading-5 mt-1.5">{memory.title}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="text-lg font-bold text-blue-700 leading-5">{result.relevance}%</p>
                            <p className="text-[10px] text-slate-400">relevance</p>
                          </div>
                        </div>

                        <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-blue-500 to-blue-600"
                            style={{ width: result.relevance + '%', transition: 'width 0.6s ease' }}
                          />
                        </div>

                        <div className="mt-2.5 flex items-start gap-2 rounded-lg bg-slate-50 border border-slate-100 px-2.5 py-2">
                          <History size={12} className="text-slate-400 mt-0.5 shrink-0" />
                          <p className="text-[11px] text-slate-600 leading-4">{result.reason}</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5">
              <div className="flex items-center gap-2">
                <Lightbulb size={14} className="text-amber-600" />
                <p className="text-xs font-semibold text-amber-800">Why this matters</p>
              </div>
              <p className="text-[13px] text-slate-700 leading-6 mt-1.5">
                Recall is what makes explanations contextual: instead of a generic warning, the review references the fix that
                already worked in this workspace, its confidence and how often it has been reused.
              </p>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* REFLECT                                                              */
/* ------------------------------------------------------------------ */
function ReflectTab() {
  const [severityFilter, setSeverityFilter] = useState('all');
  const [expandedId, setExpandedId] = useState(RECURRING_PATTERNS[0].id);

  const visiblePatterns = RECURRING_PATTERNS.filter(
    (pattern) => severityFilter === 'all' || pattern.severity === severityFilter
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_380px] gap-4 items-start">
        {/* Patterns */}
        <Card className="overflow-hidden">
          <CardHeader
            title="Recurring mistake patterns"
            subtitle="Reflection cycles across demo reviews — what keeps coming back."
            icon={RefreshCw}
            action={
              <div className="flex gap-1">
                {['all', 'critical', 'high', 'medium'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setSeverityFilter(level)}
                    className={cn(
                      'rounded-md px-2.5 py-1.5 text-[11px] font-semibold capitalize transition-colors',
                      severityFilter === level ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    )}
                  >
                    {level}
                  </button>
                ))}
              </div>
            }
          />
          <div className="px-5 pb-5 space-y-2.5">
            {visiblePatterns.map((pattern) => {
              const isExpanded = expandedId === pattern.id;
              const TrendIcon = pattern.trend === 'up' ? TrendingUp : pattern.trend === 'down' ? TrendingDown : Minus;
              const trendTone =
                pattern.trend === 'up' ? 'text-red-600' : pattern.trend === 'down' ? 'text-green-600' : 'text-slate-400';
              return (
                <div
                  key={pattern.id}
                  className={cn(
                    'rounded-xl border transition-all',
                    isExpanded ? 'border-blue-300 bg-blue-50/30' : 'border-slate-200 bg-white hover:border-slate-300'
                  )}
                >
                  <button
                    type="button"
                    className="w-full flex items-start gap-3 p-3.5 text-left"
                    onClick={() => setExpandedId(isExpanded ? null : pattern.id)}
                  >
                    <span
                      className={cn(
                        'mt-0.5 h-8 w-8 rounded-lg flex items-center justify-center shrink-0',
                        pattern.severity === 'critical' ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'
                      )}
                    >
                      <TrendIcon size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-slate-900 leading-5">{pattern.title}</span>
                        <Badge variant="neutral">{pattern.category}</Badge>
                      </span>
                      <span className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-500">
                        <span className="font-semibold text-slate-700">{pattern.occurrences} occurrences</span>
                        <span>{pattern.projects.length} projects</span>
                        <span className={cn('font-semibold', trendTone)}>
                          {pattern.change} vs last period
                        </span>
                        <span className="font-semibold text-blue-700">{pattern.confidence}% confidence</span>
                      </span>
                    </span>
                    <ArrowRight
                      size={15}
                      className={cn('mt-1 shrink-0 text-slate-400 transition-transform', isExpanded && 'rotate-90 text-blue-600')}
                    />
                  </button>

                  {isExpanded ? (
                    <div className="px-3.5 pb-3.5 pt-0 animate-fade-in">
                      <div className="rounded-lg bg-white border border-slate-200 p-3 space-y-2.5">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Insight</p>
                          <p className="text-[13px] text-slate-600 leading-5 mt-1">{pattern.insight}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Recommendation</p>
                          <p className="text-[13px] text-slate-700 leading-5 mt-1 font-medium">{pattern.recommendation}</p>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {pattern.projects.map((name) => (
                            <span key={name} className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-medium text-slate-600">
                              {name}
                            </span>
                          ))}
                        </div>
                        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div className="h-full rounded-full bg-blue-600" style={{ width: pattern.confidence + '%' }} />
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </Card>

        {/* Timeline */}
        <Card className="overflow-hidden">
          <CardHeader title="Memory timeline" subtitle="Retain · recall · reflect events in order." icon={History} />
          <div className="px-5 pb-5">
            <ol className="relative border-l border-slate-200 ml-2 space-y-4">
              {MEMORY_TIMELINE.map((event) => (
                <li key={event.date + event.title} className="ml-4">
                  <span className={cn('absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full', TIMELINE_TONES[event.type] || 'bg-slate-400')} />
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-xs font-semibold text-slate-800 leading-4">{event.title}</p>
                      <span className="rounded-full bg-slate-100 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-slate-500">
                        {event.type}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-4 mt-1">{event.detail}</p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {formatMonthYear(event.date)} · {timeAgo(event.date)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Card>
      </div>

      {/* Reflection summary */}
      <Card className="p-5">
        <div className="flex items-start gap-3">
          <span className="h-9 w-9 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
            <BrainCircuit size={18} />
          </span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-semibold text-slate-900">Reflection summary (simulated)</h3>
              <DemoBadge label="Demo" tone="slate" />
            </div>
            <p className="text-[13px] text-slate-600 leading-6 mt-1.5">
              Across {RECURRING_PATTERNS.length} detected patterns, the strongest signal is <strong>hardcoded secrets</strong>{' '}
              trending down (−10%) after environment-variable fixes in three projects — but three regressions were flagged where
              secrets reappeared after being marked resolved. The Learning Engine now treats secret re-introduction as a
              blocking condition in the demo workspace.
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Button as={Link} to="/app/security" variant="secondary" size="sm" icon={ArrowRight}>
                Review findings
              </Button>
              <Button as={Link} to="/app/analytics" variant="ghost" size="sm">
                Open analytics
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}

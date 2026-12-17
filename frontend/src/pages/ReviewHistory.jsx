import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Columns3,
  FileText,
  GitBranch,
  History,
  Search,
  ShieldAlert,
  User,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card, { CardHeader } from '../components/ui/Card';
import DemoBadge from '../components/ui/DemoBadge';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import ProgressBar from '../components/ui/ProgressBar';
import { useApp } from '../context/AppContext';
import { REVIEW_LANGUAGES, REVIEW_STATUSES } from '../data/reviews';
import { cn, formatDate, formatDateTime, formatNumber } from '../utils/format';

const PAGE_SIZE = 8;
const MAX_COMPARE = 3;

const STATUS_VARIANT = { Completed: 'green', 'In Progress': 'amber', Failed: 'red' };

const SORTS = [
  { id: 'date-desc', label: 'Newest first', icon: ArrowDown },
  { id: 'date-asc', label: 'Oldest first', icon: ArrowUp },
  { id: 'findings-desc', label: 'Most findings', icon: ArrowUpDown },
];

export default function ReviewHistory() {
  const { reviews, projects, toast } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');
  const [sort, setSort] = useState('date-desc');
  const [page, setPage] = useState(1);
  const [activeId, setActiveId] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const projectById = useMemo(() => Object.fromEntries(projects.map((p) => [p.id, p])), [projects]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    const rows = reviews
      .filter((review) => (statusFilter === 'all' ? true : review.status === statusFilter))
      .filter((review) => (languageFilter === 'all' ? true : review.language === languageFilter))
      .filter((review) => (projectFilter === 'all' ? true : review.projectId === projectFilter))
      .filter((review) => {
        if (!query) return true;
        return (
          review.id.toLowerCase().includes(query) ||
          review.projectName.toLowerCase().includes(query) ||
          (review.author || '').toLowerCase().includes(query) ||
          (review.summary || '').toLowerCase().includes(query)
        );
      });

    const sorted = [...rows];
    if (sort === 'date-desc') sorted.sort((a, b) => new Date(b.date) - new Date(a.date));
    if (sort === 'date-asc') sorted.sort((a, b) => new Date(a.date) - new Date(b.date));
    if (sort === 'findings-desc') sorted.sort((a, b) => b.findings - a.findings);
    return sorted;
  }, [reviews, search, statusFilter, languageFilter, projectFilter, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const active = reviews.find((review) => review.id === activeId) || null;
  const compared = compareIds.map((id) => reviews.find((review) => review.id === id)).filter(Boolean);

  const stats = useMemo(
    () => ({
      total: reviews.length,
      completed: reviews.filter((review) => review.status === 'Completed').length,
      findings: reviews.reduce((sum, review) => sum + review.findings, 0),
      resolved: reviews.reduce((sum, review) => sum + review.resolved, 0),
    }),
    [reviews]
  );

  const toggleCompare = (id) => {
    setCompareIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= MAX_COMPARE) {
        toast('Compare supports up to ' + MAX_COMPARE + ' reviews at a time.', 'warning', 'Limit reached');
        return current;
      }
      return [...current, id];
    });
  };

  const resetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setLanguageFilter('all');
    setProjectFilter('all');
    setSort('date-desc');
    setPage(1);
  };

  const hasFilters =
    search || statusFilter !== 'all' || languageFilter !== 'all' || projectFilter !== 'all' || sort !== 'date-desc';

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="page-title">Review History</h2>
            <DemoBadge label="Demo data" />
          </div>
          <p className="page-subtitle">
            Every recorded review with its findings, outcomes and metadata. Select up to {MAX_COMPARE} reviews to compare them side by side.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button as={Link} to="/app/analytics" variant="secondary" icon={FileText}>
            Analytics
          </Button>
          <Button as={Link} to="/app/review" icon={History}>
            Start new review
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Total reviews', value: formatNumber(stats.total), sub: 'recorded in workspace' },
          { label: 'Completed', value: stats.completed, sub: Math.round((stats.completed / Math.max(1, stats.total)) * 100) + '% success rate' },
          { label: 'Findings raised', value: formatNumber(stats.findings), sub: 'all severities' },
          { label: 'Findings resolved', value: formatNumber(stats.resolved), sub: 'fixes retained as memory' },
        ].map((item) => (
          <Card key={item.label} className="px-4 py-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{item.label}</p>
            <p className="text-2xl font-bold leading-7 mt-1 text-slate-900">{item.value}</p>
            <p className="text-[11px] text-slate-400">{item.sub}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col xl:flex-row gap-3">
          <div className="relative flex-1 min-w-0">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              className="input pl-9"
              placeholder="Search by review ID, project, author or summary…"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              className="select w-auto min-w-[140px]"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All statuses</option>
              {REVIEW_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              className="select w-auto min-w-[140px]"
              value={languageFilter}
              onChange={(event) => {
                setLanguageFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All languages</option>
              {REVIEW_LANGUAGES.map((language) => (
                <option key={language} value={language}>
                  {language}
                </option>
              ))}
            </select>

            <select
              className="select w-auto min-w-[170px]"
              value={projectFilter}
              onChange={(event) => {
                setProjectFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            <select
              className="select w-auto min-w-[160px]"
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              {SORTS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            <span className="font-semibold text-slate-800">{filtered.length}</span> review(s) match
            {hasFilters ? ' · filters applied' : ''}
          </p>
          {hasFilters ? (
            <button type="button" className="text-xs font-medium text-blue-600 hover:text-blue-700" onClick={resetFilters}>
              Reset filters
            </button>
          ) : null}
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-3 py-3 w-10" />
                {['Review', 'Date', 'Project', 'Language', 'Findings', 'Resolved', 'Status', 'Duration'].map((head) => (
                  <th key={head} className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={9}>
                    <EmptyState icon={History} title="No reviews match" message="Adjust the filters to find other reviews." />
                  </td>
                </tr>
              ) : (
                visible.map((review) => {
                  const isCompared = compareIds.includes(review.id);
                  return (
                    <tr
                      key={review.id}
                      className={cn(
                        'border-b border-slate-100 last:border-0 hover:bg-slate-50/70 transition-colors',
                        isCompared && 'bg-blue-50/40'
                      )}
                    >
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          aria-label={'Select ' + review.id + ' for comparison'}
                          onClick={() => toggleCompare(review.id)}
                          className={cn(
                            'h-4 w-4 rounded border flex items-center justify-center transition-colors',
                            isCompared ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300 bg-white hover:border-blue-400'
                          )}
                        >
                          {isCompared ? <Check size={11} /> : null}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          className="text-[13px] font-semibold text-blue-700 hover:text-blue-800 font-mono"
                          onClick={() => setActiveId(review.id)}
                        >
                          {review.id}
                        </button>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <User size={10} /> {review.author}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 whitespace-nowrap">{formatDate(review.date)}</td>
                      <td className="px-4 py-3">
                        <p className="text-[13px] font-medium text-slate-800 whitespace-nowrap">{review.projectName}</p>
                        <p className="text-[11px] text-slate-400 flex items-center gap-1">
                          <GitBranch size={10} /> {review.branch}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="neutral">{review.language}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[13px] font-bold text-slate-800 w-5 text-right">{review.findings}</span>
                          <div className="flex gap-0.5">
                            {[
                              { key: 'critical', count: review.critical, cls: 'bg-red-500' },
                              { key: 'high', count: review.high, cls: 'bg-orange-500' },
                              { key: 'medium', count: review.medium, cls: 'bg-amber-500' },
                              { key: 'low', count: review.low, cls: 'bg-slate-400' },
                            ].map((item) =>
                              item.count ? (
                                <span
                                  key={item.key}
                                  title={item.key + ': ' + item.count}
                                  className={cn('h-3.5 rounded-sm', item.cls)}
                                  style={{ width: Math.min(22, 5 + item.count * 3) }}
                                />
                              ) : null
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-[13px] font-semibold text-green-700">{review.resolved}</td>
                      <td className="px-4 py-3">
                        <Badge variant={STATUS_VARIANT[review.status] || 'neutral'}>{review.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500 whitespace-nowrap">
                        <Clock size={11} className="inline mr-1 -mt-0.5" />
                        {review.duration}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {pageCount > 1 ? (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 bg-slate-50/50">
            <p className="text-xs text-slate-500">
              Page {currentPage} of {pageCount} · {filtered.length} reviews
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="secondary" icon={ChevronLeft} disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
                Previous
              </Button>
              <Button
                size="sm"
                variant="secondary"
                iconRight={ChevronRight}
                disabled={currentPage === pageCount}
                onClick={() => setPage(currentPage + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        ) : null}
      </Card>

      {/* Compare tray */}
      {compareIds.length > 0 ? (
        <div className="sticky bottom-4 z-30 flex items-center justify-between gap-3 rounded-xl border border-blue-200 bg-white shadow-lift px-4 py-3 animate-slide-in-right">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
              <Columns3 size={15} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">{compareIds.length} selected for comparison</p>
              <p className="text-[11px] text-slate-500 truncate">{compareIds.join(' · ')}</p>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button variant="ghost" size="sm" onClick={() => setCompareIds([])}>
              Clear
            </Button>
            <Button size="sm" icon={Columns3} disabled={compareIds.length < 2} onClick={() => setCompareOpen(true)}>
              Compare
            </Button>
          </div>
        </div>
      ) : null}

      {/* Detail modal */}
      <Modal
        open={Boolean(active)}
        onClose={() => setActiveId(null)}
        title={active ? active.id + ' · ' + active.projectName : ''}
        description={active ? formatDateTime(active.date) + ' · ' + active.mode + ' · by ' + active.author : ''}
        icon={History}
        size="lg"
        footer={
          active ? (
            <>
              <Button variant="ghost" onClick={() => setActiveId(null)}>
                Close
              </Button>
              <Button variant="secondary" as={Link} to={'/app/projects?open=' + active.projectId}>
                View project
              </Button>
              <Button as={Link} to={'/app/review?project=' + active.projectId}>Open in Code Review</Button>
            </>
          ) : null
        }
      >
        {active ? <ReviewDetail review={active} /> : null}
      </Modal>

      {/* Compare modal */}
      <Modal
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        title="Compare reviews"
        description={compared.map((review) => review.id).join('  ·  ')}
        icon={Columns3}
        size="2xl"
        footer={
          <Button variant="secondary" onClick={() => setCompareOpen(false)}>
            Close comparison
          </Button>
        }
      >
        {compared.length >= 2 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr>
                  <th className="w-40 px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Metric</th>
                  {compared.map((review) => (
                    <th key={review.id} className="px-3 py-2.5">
                      <p className="text-sm font-bold text-slate-900 font-mono">{review.id}</p>
                      <p className="text-[11px] text-slate-500 font-normal">{review.projectName}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { label: 'Date', render: (r) => formatDate(r.date) },
                  { label: 'Status', render: (r) => <Badge variant={STATUS_VARIANT[r.status] || 'neutral'}>{r.status}</Badge> },
                  { label: 'Language', render: (r) => r.language },
                  { label: 'Branch', render: (r) => r.branch },
                  { label: 'Trigger', render: (r) => r.trigger },
                  { label: 'Author', render: (r) => r.author },
                  { label: 'Files reviewed', render: (r) => r.filesReviewed },
                  { label: 'Duration', render: (r) => r.duration },
                  {
                    label: 'Findings',
                    render: (r) => (
                      <span className="text-base font-bold text-slate-900">{r.findings}</span>
                    ),
                  },
                  { label: 'Critical', render: (r) => <span className="font-bold text-red-600">{r.critical}</span> },
                  { label: 'High', render: (r) => <span className="font-bold text-orange-600">{r.high}</span> },
                  { label: 'Medium', render: (r) => <span className="font-bold text-amber-600">{r.medium}</span> },
                  { label: 'Low', render: (r) => <span className="font-bold text-slate-500">{r.low}</span> },
                  { label: 'Resolved', render: (r) => <span className="font-bold text-green-700">{r.resolved}</span> },
                  { label: 'Ignored', render: (r) => r.ignored },
                  {
                    label: 'Resolution rate',
                    render: (r) => (
                      <div className="min-w-[90px]">
                        <p className="text-xs font-semibold text-slate-700">
                          {r.findings ? Math.round((r.resolved / r.findings) * 100) : 0}%
                        </p>
                        <ProgressBar
                          value={r.findings ? (r.resolved / r.findings) * 100 : 0}
                          tone="green"
                          height={5}
                          className="mt-1"
                        />
                      </div>
                    ),
                  },
                ].map((row) => (
                  <tr key={row.label} className="border-t border-slate-100">
                    <td className="px-3 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{row.label}</td>
                    {compared.map((review) => (
                      <td key={review.id} className="px-3 py-2.5 text-[13px] text-slate-700">
                        {row.render(review)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="border-t border-slate-200">
                  <td className="px-3 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Summary</td>
                  {compared.map((review) => (
                    <td key={review.id} className="px-3 py-3 text-[12px] text-slate-600 leading-5">
                      {review.summary}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState icon={Columns3} title="Select at least two reviews" message="Tick the checkboxes in the table to compare reviews." />
        )}
      </Modal>
    </div>
  );
}

function ReviewDetail({ review }) {
  const total = Math.max(1, review.findings);
  const rows = [
    { label: 'Critical', value: review.critical, cls: 'bg-red-600', text: 'text-red-600' },
    { label: 'High', value: review.high, cls: 'bg-orange-500', text: 'text-orange-600' },
    { label: 'Medium', value: review.medium, cls: 'bg-amber-500', text: 'text-amber-600' },
    { label: 'Low', value: review.low, cls: 'bg-slate-400', text: 'text-slate-500' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={STATUS_VARIANT[review.status] || 'neutral'}>{review.status}</Badge>
        <Badge variant="neutral">{review.language}</Badge>
        <Badge variant="neutral">{review.filesReviewed} files</Badge>
        <Badge variant="neutral">{review.mode}</Badge>
        {review.live ? <DemoBadge label="New" tone="amber" /> : null}
      </div>

      <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Review summary</p>
        <p className="text-[13px] text-slate-700 leading-6">{review.summary}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {[
          { label: 'Findings', value: review.findings, tone: 'text-slate-900' },
          { label: 'Resolved', value: review.resolved, tone: 'text-green-700' },
          { label: 'Ignored', value: review.ignored, tone: 'text-slate-500' },
          { label: 'Duration', value: review.duration, tone: 'text-blue-700' },
        ].map((item) => (
          <div key={item.label} className="rounded-lg border border-slate-200 px-3 py-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{item.label}</p>
            <p className={cn('text-lg font-bold leading-6 mt-0.5', item.tone)}>{item.value}</p>
          </div>
        ))}
      </div>

      <div>
        <p className="label">Severity breakdown</p>
        <div className="space-y-2">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center gap-3">
              <span className={cn('text-xs font-semibold w-16 shrink-0', row.text)}>{row.label}</span>
              <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className={cn('h-full rounded-full', row.cls)} style={{ width: (row.value / total) * 100 + '%' }} />
              </div>
              <span className="text-xs font-bold text-slate-700 w-6 text-right">{row.value}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 text-[13px]">
        {[
          ['Review ID', review.id],
          ['Date', formatDateTime(review.date)],
          ['Project', review.projectName],
          ['Branch', review.branch],
          ['Trigger', review.trigger],
          ['Author', review.author],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-slate-200 px-3 py-2">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
            <p className="text-slate-700 font-medium mt-0.5">{value}</p>
          </div>
        ))}
      </div>

      {review.status === 'Failed' ? (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50/70 p-3.5">
          <ShieldAlert size={15} className="text-red-600 mt-0.5 shrink-0" />
          <p className="text-[13px] text-red-800 leading-5">
            This review was interrupted. Findings collected before the stop are retained for triage — the demo engine never discards partial results.
          </p>
        </div>
      ) : null}
    </div>
  );
}

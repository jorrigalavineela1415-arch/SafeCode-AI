import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  ExternalLink,
  Eye,
  Filter,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card, { CardHeader } from '../components/ui/Card';
import CodeBlock from '../components/ui/CodeBlock';
import DemoBadge from '../components/ui/DemoBadge';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import SeverityBadge from '../components/ui/SeverityBadge';
import { useApp } from '../context/AppContext';
import { FIXES } from '../data/fixes';
import { SEVERITY_META, SEVERITY_ORDER } from '../data/files';
import { countBySeverity } from '../services/reviewEngine';
import { cn, truncate } from '../utils/format';

const PAGE_SIZE = 8;

const STATUS_FILTERS = [
  { id: 'open', label: 'Open' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'ignored', label: 'Ignored' },
];

export default function SecurityScanner() {
  const { projects, findings, updateFindingStatus, toast } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('open');
  const [projectFilter, setProjectFilter] = useState(searchParams.get('project') || 'all');
  const [page, setPage] = useState(1);
  const [activeId, setActiveId] = useState(null);

  const severity = countBySeverity(findings);
  const openFindings = findings.filter((f) => f.status === 'open');
  const criticalOpen = openFindings.filter((f) => f.severity === 'critical').length;

  const projectById = useMemo(() => Object.fromEntries(projects.map((p) => [p.id, p])), [projects]);

  // Keep the project filter in sync with URL changes (search / notifications /
  // browser navigation) and fall back to all projects if the scoped project
  // no longer exists.
  const urlProject = searchParams.get('project') || 'all';
  useEffect(() => {
    if (urlProject !== 'all' && !projectById[urlProject]) {
      setProjectFilter('all');
      setPage(1);
      const next = new URLSearchParams(searchParams);
      next.delete('project');
      setSearchParams(next, { replace: true });
      return;
    }
    setProjectFilter(urlProject);
    setPage(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlProject, projectById]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return findings
      .filter((f) => (severityFilter === 'all' ? true : f.severity === severityFilter))
      .filter((f) => (statusFilter === 'all' ? true : f.status === statusFilter))
      .filter((f) => (projectFilter === 'all' ? true : f.projectId === projectFilter))
      .filter((f) => {
        if (!query) return true;
        return (
          f.title.toLowerCase().includes(query) ||
          f.category.toLowerCase().includes(query) ||
          (f.cwe || '').toLowerCase().includes(query) ||
          (projectById[f.projectId]?.name || '').toLowerCase().includes(query) ||
          f.fileId.toLowerCase().includes(query)
        );
      })
      .sort((a, b) => SEVERITY_ORDER.indexOf(a.severity) - SEVERITY_ORDER.indexOf(b.severity));
  }, [findings, severityFilter, statusFilter, projectFilter, search, projectById]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const visible = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const active = findings.find((f) => f.id === activeId) || null;

  const changeProject = (value) => {
    setProjectFilter(value);
    setPage(1);
    if (value === 'all') {
      const next = new URLSearchParams(searchParams);
      next.delete('project');
      setSearchParams(next, { replace: true });
    } else {
      setSearchParams({ project: value }, { replace: true });
    }
  };

  const handleResolve = (finding) => {
    updateFindingStatus(finding.id, 'resolved');
    toast('Finding marked resolved. A fix memory was retained for Hindsight.', 'success', 'Resolved');
  };

  const handleIgnore = (finding) => {
    updateFindingStatus(finding.id, 'ignored');
    toast('Finding moved to the ignored list.', 'info', 'Finding ignored');
  };

  const openInReview = (finding) => {
    navigate('/app/review?project=' + finding.projectId + '&file=' + encodeURIComponent(finding.fileId) + '&finding=' + finding.id);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="page-title">Security Scanner</h2>
            <DemoBadge label="Demo data" />
          </div>
          <p className="page-subtitle">
            Severity-ranked findings across every project in the workspace. No external scanner is executed — rules are simulated locally.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button as={Link} to="/app/review" variant="secondary" icon={Code2}>
            Open Code Review
          </Button>
          <Button as={Link} to="/app/reports" icon={Sparkles}>
            Generate report
          </Button>
        </div>
      </div>

      {/* Demo banner */}
      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3">
        <ShieldAlert size={16} className="text-amber-600 mt-0.5 shrink-0" />
        <p className="text-[13px] text-amber-800 leading-5">
          <span className="font-semibold">DEMO MODE.</span> Findings come from the bundled demonstration dataset and the local heuristic
          engine for uploaded files. No external scanner, model or API is contacted.
        </p>
      </div>

      {/* Stat strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Open findings', value: openFindings.length, tone: 'text-slate-900', sub: 'awaiting triage' },
          { label: 'Critical open', value: criticalOpen, tone: 'text-red-600', sub: 'highest priority' },
          { label: 'High severity', value: severity.high, tone: 'text-orange-600', sub: 'all statuses' },
          { label: 'Resolved', value: findings.filter((f) => f.status === 'resolved').length, tone: 'text-green-600', sub: 'fixes retained' },
          { label: 'Projects affected', value: new Set(openFindings.map((f) => f.projectId)).size, tone: 'text-blue-600', sub: 'with open issues' },
        ].map((item) => (
          <Card key={item.label} className="px-4 py-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{item.label}</p>
            <p className={cn('text-2xl font-bold leading-7 mt-1', item.tone)}>{item.value}</p>
            <p className="text-[11px] text-slate-400">{item.sub}</p>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col xl:flex-row gap-3 xl:items-center">
          <div className="relative flex-1 min-w-0">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              className="input pl-9"
              placeholder="Search by title, CWE, category, file or project…"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Filter size={13} /> Severity
            </span>
            <select
              className="select w-auto min-w-[130px]"
              value={severityFilter}
              onChange={(event) => {
                setSeverityFilter(event.target.value);
                setPage(1);
              }}
            >
              <option value="all">All severities</option>
              {SEVERITY_ORDER.map((level) => (
                <option key={level} value={level}>
                  {SEVERITY_META[level].label}
                </option>
              ))}
            </select>

            <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {[...STATUS_FILTERS, { id: 'all', label: 'All' }].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setStatusFilter(item.id);
                    setPage(1);
                  }}
                  className={cn(
                    'rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors',
                    statusFilter === item.id ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <select
              className="select w-auto min-w-[170px]"
              value={projectFilter}
              onChange={(event) => changeProject(event.target.value)}
            >
              <option value="all">All projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Showing <span className="font-semibold text-slate-800">{visible.length}</span> of{' '}
            <span className="font-semibold text-slate-800">{filtered.length}</span> findings
            {projectFilter !== 'all' ? ' · ' + projectById[projectFilter]?.name : ''}
          </p>
          {(search || severityFilter !== 'all' || statusFilter !== 'open' || projectFilter !== 'all') && (
            <button
              type="button"
              className="text-xs font-medium text-blue-600 hover:text-blue-700"
              onClick={() => {
                setSearch('');
                setSeverityFilter('all');
                setStatusFilter('open');
                changeProject('all');
                setPage(1);
              }}
            >
              Clear filters
            </button>
          )}
        </div>
      </Card>

      {/* Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                {['Severity', 'Finding', 'Category / CWE', 'Project', 'Location', 'Status', ''].map((head) => (
                  <th
                    key={head}
                    className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap"
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState icon={ShieldCheck} title="No findings match" message="Adjust the filters to see other findings in the workspace." />
                  </td>
                </tr>
              ) : (
                visible.map((finding) => {
                  const project = projectById[finding.projectId];
                  return (
                    <tr
                      key={finding.id}
                      className={cn(
                        'border-b border-slate-100 last:border-0 hover:bg-slate-50/70 cursor-pointer transition-colors',
                        activeId === finding.id && 'bg-blue-50/50'
                      )}
                      onClick={() => setActiveId(finding.id)}
                    >
                      <td className="px-4 py-3">
                        <SeverityBadge severity={finding.severity} />
                      </td>
                      <td className="px-4 py-3 max-w-[300px]">
                        <p className="text-[13px] font-semibold text-slate-900 leading-5">{finding.title}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5 font-mono">{finding.id}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs text-slate-600">{finding.category}</p>
                        <p className="text-[11px] text-slate-400 font-mono">{finding.cwe}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-medium text-slate-700 whitespace-nowrap">{project?.name || 'Archived'}</p>
                        <p className="text-[11px] text-slate-400">{project?.branch || 'main'}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-[11px] font-mono text-slate-500 max-w-[170px] truncate">{finding.fileId}</p>
                        <p className="text-[11px] text-slate-400">line {finding.line}</p>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            finding.status === 'open' ? 'red' : finding.status === 'resolved' ? 'green' : 'neutral'
                          }
                          className="capitalize"
                        >
                          {finding.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 whitespace-nowrap">
                          Inspect <ArrowUpRight size={12} />
                        </span>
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
              Page {currentPage} of {pageCount}
            </p>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                icon={ChevronLeft}
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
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

      {/* Detail modal */}
      <Modal
        open={Boolean(active)}
        onClose={() => setActiveId(null)}
        title={active?.title}
        description={active ? active.category + ' · ' + active.cwe + ' · ' + active.id : ''}
        icon={ShieldAlert}
        iconTone={active && (active.severity === 'critical' || active.severity === 'high') ? 'red' : 'amber'}
        size="lg"
        footer={
          active ? (
            <>
              <Button variant="ghost" onClick={() => setActiveId(null)}>
                Close
              </Button>
              {active.status === 'open' ? (
                <>
                  <Button variant="secondary" icon={Eye} onClick={() => handleIgnore(active)}>
                    Ignore
                  </Button>
                  <Button variant="success-soft" icon={Check} onClick={() => handleResolve(active)}>
                    Mark resolved
                  </Button>
                </>
              ) : null}
              <Button icon={ExternalLink} onClick={() => openInReview(active)}>
                Open in Code Review
              </Button>
            </>
          ) : null
        }
      >
        {active ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={active.severity} />
              <Badge variant={active.status === 'open' ? 'red' : active.status === 'resolved' ? 'green' : 'neutral'} className="capitalize">
                {active.status}
              </Badge>
              <Badge variant="neutral">{projectById[active.projectId]?.name || 'Archived project'}</Badge>
              <Badge variant="neutral" className="font-mono">
                {active.fileId}:{active.line}
              </Badge>
            </div>

            <div>
              <p className="label">What it means</p>
              <p className="text-[13px] text-slate-700 leading-6">{active.description}</p>
            </div>

            {active.snippet ? (
              <div>
                <p className="label">Flagged code</p>
                <CodeBlock code={active.snippet} language="text" compact />
              </div>
            ) : null}

            {FIXES[active.fixId] ? (
              <div>
                <p className="label">Suggested fix · {FIXES[active.fixId].title}</p>
                <p className="text-xs text-slate-500 mb-2 leading-5">{FIXES[active.fixId].summary}</p>
                <CodeBlock code={FIXES[active.fixId].code} language={FIXES[active.fixId].language} compact maxHeight={240} />
              </div>
            ) : null}

            <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3.5">
              <div className="flex items-center gap-1.5">
                <Sparkles size={13} className="text-blue-600" />
                <p className="text-[10px] font-semibold uppercase tracking-wider text-blue-700">Hindsight memory</p>
              </div>
              <p className="text-[13px] text-slate-700 leading-6 mt-1.5">{active.memory}</p>
            </div>

            <div className="flex items-center justify-between rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5">
              <div>
                <p className="text-xs font-semibold text-slate-700">{projectById[active.projectId]?.name || 'Archived project'}</p>
                <p className="text-[11px] text-slate-500">
                  {projectById[active.projectId]?.repo || '—'} · {truncate(projectById[active.projectId]?.description || '', 60)}
                </p>
              </div>
              <Button size="sm" variant="secondary" as={Link} to={'/app/projects?open=' + active.projectId}>
                View project
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}

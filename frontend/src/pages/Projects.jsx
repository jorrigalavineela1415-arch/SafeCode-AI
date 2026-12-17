import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Code2,
  FileArchive,
  FileCode2,
  Folder,
  FolderKanban,
  FolderOpen,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import DemoBadge from '../components/ui/DemoBadge';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import ProgressBar from '../components/ui/ProgressBar';
import { useApp } from '../context/AppContext';
import { SEVERITY_META } from '../data/files';
import { PROJECT_STATUSES, PROJECT_TEMPLATES, ZIP_SAMPLE_FILES } from '../data/projects';
import { countBySeverity } from '../services/reviewEngine';
import { cn, formatDate, formatDateTime, timeAgo } from '../utils/format';
import { detectLanguage, getLanguageStyle } from '../utils/language';

const LANGUAGES = ['Python', 'JavaScript', 'TypeScript', 'Java', 'Go'];
const SORTS = [
  { id: 'reviewed', label: 'Recently reviewed' },
  { id: 'name', label: 'Name (A–Z)' },
  { id: 'risk', label: 'Lowest security score' },
  { id: 'findings', label: 'Most open findings' },
];

const STATUS_BADGE = { Active: 'green', 'In Review': 'amber', 'At Risk': 'red', Archived: 'neutral' };

const scoreTone = (score) => (score >= 75 ? 'green' : score >= 60 ? 'amber' : 'red');

export default function Projects() {
  const { projects, findings, deleteProject } = useApp();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState('all');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState('reviewed');
  const [createOpen, setCreateOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [detailId, setDetailId] = useState(null);

  useEffect(() => {
    const openId = searchParams.get('open');
    if (openId) setDetailId(openId);
  }, [searchParams]);

  const closeDetail = () => {
    setDetailId(null);
    if (searchParams.get('open')) setSearchParams({}, { replace: true });
  };

  const detailProject = projects.find((project) => project.id === detailId) || null;

  const openCounts = useMemo(() => {
    const map = {};
    findings.forEach((f) => {
      if (f.status !== 'open') return;
      map[f.projectId] = (map[f.projectId] || 0) + 1;
    });
    return map;
  }, [findings]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = projects.filter((project) => {
      const matchesSearch =
        !q ||
        (project.name + ' ' + project.description + ' ' + project.repo + ' ' + project.language)
          .toLowerCase()
          .includes(q);
      const matchesLanguage = language === 'all' || project.language === language;
      const matchesStatus = status === 'all' || project.status === status;
      return matchesSearch && matchesLanguage && matchesStatus;
    });

    const sorted = [...list];
    if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
    else if (sort === 'risk') sorted.sort((a, b) => (a.securityScore ?? 999) - (b.securityScore ?? 999));
    else if (sort === 'findings') sorted.sort((a, b) => (openCounts[b.id] || 0) - (openCounts[a.id] || 0));
    else sorted.sort((a, b) => new Date(b.lastReviewed || b.createdAt) - new Date(a.lastReviewed || a.createdAt));
    return sorted;
  }, [projects, search, language, status, sort, openCounts]);

  const hasFilters = search.trim() || language !== 'all' || status !== 'all' || sort !== 'reviewed';

  const clearFilters = () => {
    setSearch('');
    setLanguage('all');
    setStatus('all');
    setSort('reviewed');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="page-title">Projects</h2>
            <DemoBadge label="Demo data" />
          </div>
          <p className="page-subtitle">
            {projects.length} projects in the demonstration workspace. Open a project to inspect its files, languages and findings.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button as={Link} to="/app/review" variant="secondary" icon={Code2}>
            Open Code Review
          </Button>
          <Button icon={Plus} onClick={() => setCreateOpen(true)}>
            New Project
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[1fr_170px_160px_190px_auto] gap-3 items-center">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by project name, repository or description…"
              aria-label="Search projects"
              className="input pl-9"
            />
          </div>
          <select value={language} onChange={(event) => setLanguage(event.target.value)} className="select" aria-label="Filter by language">
            <option value="all">All languages</option>
            {LANGUAGES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="select" aria-label="Filter by status">
            <option value="all">All statuses</option>
            {PROJECT_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="select" aria-label="Sort projects">
            {SORTS.map((item) => (
              <option key={item.id} value={item.id}>
                Sort: {item.label}
              </option>
            ))}
          </select>
          <div className="flex items-center justify-between md:justify-end gap-3">
            <span className="text-xs text-slate-500 whitespace-nowrap">
              {filtered.length} of {projects.length}
            </span>
            {hasFilters ? (
              <button type="button" onClick={clearFilters} className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap">
                Clear filters
              </button>
            ) : null}
          </div>
        </div>
      </Card>

      {/* Project cards */}
      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={FolderKanban}
            title="No projects match your filters"
            message="Try a different search term or clear the filters to see all demonstration projects."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              openFindings={openCounts[project.id] || 0}
              fileCount={project.fileIds.length}
              onOpen={() => setDetailId(project.id)}
              onDelete={() => setDeleteTarget(project)}
            />
          ))}
        </div>
      )}

      <CreateProjectModal open={createOpen} onClose={() => setCreateOpen(false)} onCreate={() => setCreateOpen(false)} />

      <ProjectDetailModal
        project={detailProject}
        onClose={closeDetail}
        onNavigate={(to) => {
          closeDetail();
          navigate(to);
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteProject(deleteTarget.id);
        }}
        title={'Delete "' + (deleteTarget?.name || 'project') + '"?'}
        message="This removes the project, its sample files and its findings from the demo workspace. Review history entries are kept for reference."
        confirmLabel="Delete project"
        icon={Trash2}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Project card
// ---------------------------------------------------------------------------
function ProjectCard({ project, openFindings, fileCount, onOpen, onDelete }) {
  const style = getLanguageStyle(project.language);
  return (
    <Card className="flex flex-col p-5 hover:border-blue-200 hover:shadow-lift transition-all">
      <div className="flex items-start justify-between gap-3">
        <button type="button" onClick={onOpen} className="flex items-start gap-3 text-left min-w-0 group">
          <span className="h-10 w-10 shrink-0 rounded-lg bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600 flex items-center justify-center transition-colors">
            <FolderKanban size={19} />
          </span>
          <span className="min-w-0">
            <span className="block text-[15px] font-semibold text-slate-900 leading-5 group-hover:text-blue-700 transition-colors">
              {project.name}
            </span>
            <span className="block text-xs text-slate-500 mt-0.5 truncate">{project.repo}</span>
          </span>
        </button>
        <Badge variant={STATUS_BADGE[project.status] || 'neutral'} dot>
          {project.status}
        </Badge>
      </div>

      <p className="mt-3 text-sm text-slate-600 leading-6 line-clamp-2 min-h-[48px]">{project.description}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className={cn('inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold', style.badge)}>
          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: style.dot }} />
          {project.language}
        </span>
        <Badge variant="neutral">{fileCount} sample files</Badge>
        {openFindings > 0 ? <Badge variant="red">{openFindings} open findings</Badge> : <Badge variant="green">No open findings</Badge>}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
            <span>Security</span>
            <span className="font-semibold text-slate-800">{project.securityScore ?? '—'}</span>
          </div>
          <ProgressBar value={project.securityScore ?? 0} tone={scoreTone(project.securityScore ?? 0)} />
        </div>
        <div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
            <span>Quality</span>
            <span className="font-semibold text-slate-800">{project.qualityScore ?? '—'}</span>
          </div>
          <ProgressBar value={project.qualityScore ?? 0} tone="blue" />
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
        <p className="text-[11px] text-slate-500">
          {project.lastReviewed ? 'Reviewed ' + timeAgo(project.lastReviewed) : 'Not reviewed yet'}
        </p>
        <div className="flex items-center gap-1.5">
          <Button size="sm" variant="ghost" icon={Trash2} onClick={onDelete} aria-label={'Delete ' + project.name} className="text-slate-500 hover:text-red-700 hover:bg-red-50 px-2" />
          <Button size="sm" variant="soft" onClick={onOpen} iconRight={ArrowRight}>
            Details
          </Button>
        </div>
      </div>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// Create project modal
// ---------------------------------------------------------------------------
function CreateProjectModal({ open, onClose, onCreate }) {
  const { addProject } = useApp();
  const [form, setForm] = useState({ name: '', description: '', repo: '', language: 'Python', template: 'api' });
  const [zip, setZip] = useState(null);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setForm({ name: '', description: '', repo: '', language: 'Python', template: 'api' });
      setZip(null);
      setError('');
      setDragging(false);
    }
  }, [open]);

  const handleZipFile = (file) => {
    if (!file) return;
    if (!/\.zip$/i.test(file.name)) {
      setError('Please choose a .zip archive (demo import accepts zip files only).');
      return;
    }
    setError('');
    setZip({ name: file.name, size: file.size, entries: ZIP_SAMPLE_FILES });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError('Project name is required.');
      return;
    }
    if (form.name.trim().length < 3) {
      setError('Project name must be at least 3 characters long.');
      return;
    }
    addProject({
      ...form,
      zipName: zip ? zip.name : null,
      zipEntries: zip ? zip.entries : [],
    });
    onCreate?.();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create a new project"
      description="Add a demo project to your workspace. ZIP archives are simulated with sample file entries."
      icon={Plus}
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} icon={Plus}>
            Create project
          </Button>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="project-name">
              Project name <span className="text-red-500">*</span>
            </label>
            <input
              id="project-name"
              className="input"
              value={form.name}
              onChange={(event) => setForm((prev) => ({ ...prev, name: event.target.value }))}
              placeholder="e.g. Billing Service"
              autoFocus
            />
          </div>
          <div>
            <label className="label" htmlFor="project-language">
              Primary language
            </label>
            <select
              id="project-language"
              className="select h-10"
              value={form.language}
              onChange={(event) => setForm((prev) => ({ ...prev, language: event.target.value }))}
            >
              {LANGUAGES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="project-description">
            Description
          </label>
          <textarea
            id="project-description"
            className="textarea"
            rows={3}
            value={form.description}
            onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
            placeholder="What does this project do?"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="label" htmlFor="project-repo">
              Repository (optional)
            </label>
            <input
              id="project-repo"
              className="input"
              value={form.repo}
              onChange={(event) => setForm((prev) => ({ ...prev, repo: event.target.value }))}
              placeholder="acme/billing-service"
            />
          </div>
          <div>
            <label className="label" htmlFor="project-template">
              Template
            </label>
            <select
              id="project-template"
              className="select h-10"
              value={form.template}
              onChange={(event) => setForm((prev) => ({ ...prev, template: event.target.value }))}
            >
              {PROJECT_TEMPLATES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* ZIP upload */}
        <div>
          <p className="label">Upload ZIP archive (optional, demo import)</p>
          <div
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              handleZipFile(event.dataTransfer.files?.[0]);
            }}
            className={cn(
              'rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors',
              dragging ? 'border-blue-400 bg-blue-50' : 'border-slate-200 bg-slate-50/60'
            )}
          >
            <span className="mx-auto h-10 w-10 rounded-lg bg-white border border-slate-200 text-blue-600 flex items-center justify-center">
              <Upload size={18} />
            </span>
            <p className="mt-2.5 text-sm text-slate-600">
              Drag and drop a <span className="font-semibold text-slate-800">.zip</span> here, or{' '}
              <button type="button" className="link" onClick={() => fileInputRef.current?.click()}>
                browse files
              </button>
            </p>
            <p className="text-xs text-slate-400 mt-1">Demo behaviour: archive contents are simulated, nothing is uploaded.</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".zip"
              className="hidden"
              onChange={(event) => {
                handleZipFile(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
          </div>

          {zip ? (
            <div className="mt-3 rounded-xl border border-green-200 bg-green-50/60 p-3.5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5 min-w-0">
                  <FileArchive size={18} className="mt-0.5 shrink-0 text-green-700" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{zip.name}</p>
                    <p className="text-xs text-green-700 mt-0.5">
                      Demo import ready · {zip.entries.length} sample files detected
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setZip(null)}
                  aria-label="Remove archive"
                  className="h-6 w-6 rounded-md text-slate-400 hover:text-slate-700 hover:bg-white flex items-center justify-center"
                >
                  <X size={14} />
                </button>
              </div>
              <ul className="mt-2.5 grid sm:grid-cols-2 gap-x-4 gap-y-1">
                {zip.entries.map((entry) => (
                  <li key={entry} className="flex items-center gap-1.5 text-xs text-slate-600 font-mono">
                    <FileCode2 size={12} className="text-slate-400 shrink-0" />
                    <span className="truncate">{entry}</span>
                    <span className="ml-auto text-[10px] text-slate-400">{detectLanguage(entry)}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        {error ? (
          <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2" role="alert">
            {error}
          </p>
        ) : null}
        <button type="submit" className="hidden" aria-hidden="true" tabIndex={-1} />
      </form>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Project detail modal
// ---------------------------------------------------------------------------
function ProjectDetailModal({ project, onClose, onNavigate }) {
  const { findings, getFile, attachArchive, toast } = useApp();
  const zipInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  if (!project) return null;

  const projectFindings = findings.filter((f) => f.projectId === project.id);
  const counts = countBySeverity(projectFindings);
  const open = projectFindings.filter((f) => f.status === 'open');
  const resolved = projectFindings.filter((f) => f.status === 'resolved');
  const files = project.fileIds.map((id) => getFile(id)).filter(Boolean);
  const tree = buildTree(files);

  const handleZip = (file) => {
    if (!file) return;
    if (!/\.zip$/i.test(file.name)) {
      toast('Please choose a .zip archive for the demo import.', 'warning', 'Unsupported file');
      return;
    }
    attachArchive(project.id, file.name, ZIP_SAMPLE_FILES);
    toast('Archive "' + file.name + '" attached. ' + ZIP_SAMPLE_FILES.length + ' sample entries detected (demo import).', 'success', 'Demo archive imported');
  };

  return (
    <Modal
      open={Boolean(project)}
      onClose={onClose}
      title={project.name}
      description={project.repo + ' · owned by ' + project.owner}
      icon={FolderOpen}
      size="xl"
      footer={
        <>
          <Button variant="secondary" onClick={() => onNavigate('/app/security?project=' + project.id)} icon={ShieldCheck}>
            Project findings
          </Button>
          <Button onClick={() => onNavigate('/app/review?project=' + project.id)} icon={Code2} iconRight={ArrowRight}>
            Open in Code Review
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={STATUS_BADGE[project.status] || 'neutral'} dot>
            {project.status}
          </Badge>
          <Badge variant="blue">{project.language}</Badge>
          <Badge variant="neutral">Branch: {project.branch}</Badge>
          <Badge variant="neutral">Created {formatDate(project.createdAt)}</Badge>
          {project.lastReviewed ? (
            <Badge variant="neutral">Last reviewed {formatDateTime(project.lastReviewed)}</Badge>
          ) : (
            <Badge variant="amber">Not reviewed yet</Badge>
          )}
        </div>

        <p className="text-sm text-slate-600 leading-6">{project.description}</p>

        {project.zipName ? (
          <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
            <div className="flex items-start gap-3">
              <FileArchive size={18} className="mt-0.5 text-blue-600 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">Imported archive (demo)</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  {project.zipName} · {project.zipEntries.length} sample entries detected. Archive contents are simulated in this prototype.
                </p>
                <ul className="mt-2 grid sm:grid-cols-2 gap-x-4 gap-y-1">
                  {project.zipEntries.map((entry) => (
                    <li key={entry} className="flex items-center gap-1.5 text-xs text-slate-700 font-mono">
                      <FileCode2 size={12} className="text-blue-500 shrink-0" />
                      <span className="truncate">{entry}</span>
                      <span className="ml-auto text-[10px] text-slate-500">{detectLanguage(entry)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ) : null}

        {/* Scores + languages */}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-200 p-4">
            <p className="section-title">Quality & security scores</p>
            <div className="mt-3 space-y-3">
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  <span>Security score</span>
                  <span className="font-semibold text-slate-800">{project.securityScore ?? 'Not scanned'}</span>
                </div>
                <ProgressBar value={project.securityScore ?? 0} tone={scoreTone(project.securityScore ?? 0)} />
              </div>
              <div>
                <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
                  <span>Code quality score</span>
                  <span className="font-semibold text-slate-800">{project.qualityScore ?? 'Not scanned'}</span>
                </div>
                <ProgressBar value={project.qualityScore ?? 0} tone="blue" />
              </div>
            </div>
            <p className="mt-3 text-[11px] text-slate-400">Demo scores from the most recent simulated review.</p>
          </div>

          <div className="rounded-xl border border-slate-200 p-4">
            <p className="section-title">Languages detected</p>
            <ul className="mt-3 space-y-2.5">
              {project.languages.map((lang) => (
                <li key={lang.name}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-600 font-medium">{lang.name}</span>
                    <span className="text-slate-500">{lang.pct}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-blue-500" style={{ width: lang.pct + '%' }} />
                  </div>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-slate-400">Language breakdown is demonstration data.</p>
          </div>
        </div>

        {/* Findings summary */}
        <div className="rounded-xl border border-slate-200 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="section-title">Findings in this project</p>
            <p className="text-xs text-slate-500">
              {projectFindings.length} total · {open.length} open · <span className="text-green-700 font-medium">{resolved.length} resolved</span>
            </p>
          </div>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {['critical', 'high', 'medium', 'low'].map((level) => (
              <div key={level} className="rounded-lg border border-slate-200 bg-slate-50/60 px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <span className={cn('h-2 w-2 rounded-full', SEVERITY_META[level].dot)} />
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{SEVERITY_META[level].label}</span>
                </div>
                <p className="mt-1 text-xl font-bold text-slate-900">{counts[level]}</p>
                <p className="text-[11px] text-slate-500">{open.filter((f) => f.severity === level).length} open</p>
              </div>
            ))}
          </div>
        </div>

        {/* File structure */}
        <div className="rounded-xl border border-slate-200 overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-100 bg-slate-50/60">
            <div>
              <p className="section-title">File structure</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Sample files available for review in this project</p>
            </div>
            <Button size="sm" variant="secondary" icon={Upload} onClick={() => zipInputRef.current?.click()}>
              Upload ZIP (demo)
            </Button>
            <input
              ref={zipInputRef}
              type="file"
              accept=".zip"
              className="hidden"
              onChange={(event) => {
                handleZip(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
          </div>

          {files.length === 0 ? (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                handleZip(event.dataTransfer.files?.[0]);
              }}
              className={cn('px-4 py-8 text-center border-2 border-dashed m-4 rounded-xl transition-colors', dragging ? 'border-blue-400 bg-blue-50' : 'border-slate-200')}
            >
              <FileArchive size={22} className="mx-auto text-slate-400" />
              <p className="mt-2 text-sm font-medium text-slate-700">No sample files in this project yet</p>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto leading-5">
                Upload a source file in Code Review to scan it with the demo rules, or drop a .zip archive here for a simulated import.
              </p>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                <Button size="sm" variant="secondary" icon={Upload} onClick={() => zipInputRef.current?.click()}>
                  Upload ZIP
                </Button>
                <Button size="sm" variant="soft" icon={Code2} onClick={() => onNavigate('/app/review?project=' + project.id)}>
                  Upload source file
                </Button>
              </div>
            </div>
          ) : (
            <div className="p-3 sm:p-4">
              <FileTree node={tree} depth={0} projectId={project.id} getFile={getFile} findings={findings} onOpenFile={(file) => onNavigate('/app/review?project=' + project.id + '&file=' + encodeURIComponent(file.id))} />
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

function buildTree(files) {
  const root = { dirs: {}, files: [] };
  files.forEach((file) => {
    const parts = (file.path || file.name).split('/');
    let node = root;
    parts.slice(0, -1).forEach((part) => {
      if (!node.dirs[part]) node.dirs[part] = { dirs: {}, files: [] };
      node = node.dirs[part];
    });
    node.files.push(file);
  });
  return root;
}

function FileTree({ node, depth, projectId, findings, onOpenFile }) {
  const dirNames = Object.keys(node.dirs);
  return (
    <ul className={cn(depth > 0 && 'ml-4 pl-3 border-l border-slate-200')}>
      {dirNames.map((name) => (
        <li key={'dir-' + name}>
          <div className="flex items-center gap-2 py-1 text-sm text-slate-600">
            <Folder size={15} className="text-slate-400" />
            <span className="font-medium">{name}</span>
          </div>
          <FileTree node={node.dirs[name]} depth={depth + 1} projectId={projectId} findings={findings} onOpenFile={onOpenFile} />
        </li>
      ))}
      {node.files.map((file) => {
        const count = findings.filter((f) => f.fileId === file.id && f.status === 'open').length;
        return (
          <li key={file.id}>
            <button
              type="button"
              onClick={() => onOpenFile(file)}
              className="w-full flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors text-left"
            >
              <FileCode2 size={15} className="text-slate-400 shrink-0" />
              <span className="truncate font-mono text-[12.5px]">{file.name}</span>
              <span className="ml-auto flex items-center gap-2 shrink-0">
                <span className="text-[10px] font-medium text-slate-400">{file.language}</span>
                {count > 0 ? (
                  <span className="rounded-full bg-red-50 border border-red-200 px-1.5 text-[10px] font-semibold text-red-700 leading-4">{count} open</span>
                ) : (
                  <span className="rounded-full bg-green-50 border border-green-200 px-1.5 text-[10px] font-semibold text-green-700 leading-4">clean</span>
                )}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

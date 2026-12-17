import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  Database,
  FileCode2,
  Folder,
  GitBranch,
  Lightbulb,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import CodeBlock from '../components/ui/CodeBlock';
import DemoBadge from '../components/ui/DemoBadge';
import EmptyState from '../components/ui/EmptyState';
import ProgressBar from '../components/ui/ProgressBar';
import { useApp } from '../context/AppContext';
import { FIXES } from '../data/fixes';
import { SEVERITY_META } from '../data/files';
import { MEMORY_TYPES } from '../data/memories';
import { detectLanguage, getLanguageStyle } from '../utils/language';
import { highlightLines } from '../utils/highlight';
import { cn, copyToClipboard, nowIso, truncate } from '../utils/format';
import { buildReviewRecord, runReviewSimulation, SCAN_STEPS } from '../services/reviewEngine';
import { scanCodeHeuristics } from '../services/heuristics';

const PANEL_TABS = [
  { id: 'summary', label: 'Summary', icon: Sparkles },
  { id: 'findings', label: 'Findings', icon: ShieldAlert },
  { id: 'memory', label: 'Memory', icon: Lightbulb },
];

export default function CodeReview() {
  const {
    projects,
    filesById,
    findings,
    reviews,
    memories,
    profile,
    settings,
    addReview,
    addMemory,
    registerUpload,
    updateFindingStatus,
    toast,
    getFix,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();

  const initialProject = projects.find((p) => p.id === searchParams.get('project'))?.id || projects[0]?.id;
  const [projectId, setProjectId] = useState(initialProject || null);
  const projectFiles = useMemo(
    () => (projectId ? projects.find((p) => p.id === projectId)?.fileIds.map((id) => filesById[id]).filter(Boolean) : []),
    [projectId, projects, filesById]
  );
  const initialFile =
    searchParams.get('file') && filesById[searchParams.get('file')]?.projectId === initialProject
      ? searchParams.get('file')
      : projectFiles[0]?.id;
  const [fileId, setFileId] = useState(initialFile || null);

  const [tab, setTab] = useState('summary');
  const [selectedFindingId, setSelectedFindingId] = useState(null);
  const [scanState, setScanState] = useState('idle'); // idle | scanning | done
  const [scanProgress, setScanProgress] = useState({ percent: 0, label: '', detail: '' });
  const fileInputRef = useRef(null);
  const findingRefs = useRef({});
  const scanStartedAt = useRef(0);

  const file = fileId ? filesById[fileId] : null;
  const fileFindings = fileId ? findings.filter((f) => f.fileId === fileId) : [];
  const openFindings = fileFindings.filter((f) => f.status === 'open');
  const selectedFinding = fileFindings.find((f) => f.id === selectedFindingId) || null;
  // Uploaded files keep their heuristic results hidden until the first review is
  // started, matching the "Start the review to see results" promise on upload.
  const awaitingReview = Boolean(file?.custom && scanState !== 'done');
  const displayFindings = awaitingReview ? [] : fileFindings;
  const displayOpenFindings = displayFindings.filter((f) => f.status === 'open');

  // Reset file selection when the project actually changes (user action or
  // search-driven navigation). Guards skip the initial mount so URL deep-links
  // applied by the sync effect below are not wiped.
  const prevProjectRef = useRef(projectId);
  useEffect(() => {
    const changed = prevProjectRef.current !== projectId;
    prevProjectRef.current = projectId;
    if (!changed) return;
    const project = projects.find((p) => p.id === projectId);
    if (!project) return;
    const urlFile = searchParams.get('file');
    const valid = urlFile && project.fileIds.includes(urlFile) ? urlFile : project.fileIds[0];
    setFileId(valid || null);
    setScanState('idle');
    setSelectedFindingId(null);
    setTab('summary');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  // Clear the selected finding when the file actually changes
  const prevFileRef = useRef(fileId);
  useEffect(() => {
    const changed = prevFileRef.current !== fileId;
    prevFileRef.current = fileId;
    if (!changed) return;
    setSelectedFindingId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fileId]);

  // Sync from URL (global search / notification deep-links). Declared last so
  // its state wins over the reset effects above in the same commit.
  useEffect(() => {
    const urlProject = searchParams.get('project');
    const urlFile = searchParams.get('file');
    const urlFinding = searchParams.get('finding');
    if (urlProject && urlProject !== projectId) setProjectId(urlProject);
    if (urlFile && filesById[urlFile]) {
      setFileId(urlFile);
      setScanState('done');
    }
    if (urlFinding) {
      setSelectedFindingId(urlFinding);
      setTab('findings');
      setScanState('done');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const startReview = async () => {
    if (!file) {
      toast('Select a file before starting the review.', 'warning', 'No file selected');
      return;
    }
    const mode = settings.scanMode || 'Full review';
    setScanState('scanning');
    setScanProgress({ percent: 0, label: SCAN_STEPS[0].label, detail: SCAN_STEPS[0].detail });
    scanStartedAt.current = Date.now();

    await runReviewSimulation(
      (progress) => {
        if (progress.done) return;
        setScanProgress({ percent: progress.percent, label: progress.label, detail: progress.detail });
      },
      { speed: mode === 'Quick scan' ? 2 : 1 }
    );

    setScanProgress({ percent: 100, label: 'Review complete', detail: 'Demonstration findings are ready' });
    setScanState('done');
    setTab('findings');

    const lowToIgnore = settings.autoIgnoreLow ? openFindings.filter((f) => f.severity === 'low') : [];
    lowToIgnore.forEach((finding) => updateFindingStatus(finding.id, 'ignored'));
    const remainingOpen = openFindings.length - lowToIgnore.length;

    const durationSeconds = (Date.now() - scanStartedAt.current) / 1000;
    const project = projects.find((p) => p.id === projectId);
    if (project) {
      const review = buildReviewRecord({
        project,
        files: [file],
        findings: fileFindings,
        reviews,
        author: profile.name,
        durationSeconds,
        mode: mode + ' (demo)',
      });
      addReview(review);

      const memory = {
        id: 'MEM-' + Date.now().toString(36).toUpperCase(),
        type: 'pattern',
        title: 'Reviewed ' + file.name + ' in ' + project.name,
        description:
          'Review completed with ' +
          fileFindings.length +
          ' finding(s). Explanations and remediation suggestions were produced by the demo reasoning engine.' +
          (lowToIgnore.length ? ' ' + lowToIgnore.length + ' low-severity finding(s) were auto-ignored by preference.' : ''),
        projectId: project.id,
        projectName: project.name,
        date: nowIso(),
        tags: ['review', file.language.toLowerCase()],
        recalls: 0,
        confidence: 80,
        sourceFile: file.path || file.name,
        live: true,
      };
      addMemory(memory);
    }

    toast(
      'Demo review (' +
        mode.toLowerCase() +
        ') of ' +
        (file.name || 'file') +
        ' finished: ' +
        remainingOpen +
        ' open finding(s) to triage.' +
        (lowToIgnore.length ? ' Auto-ignored ' + lowToIgnore.length + ' low-severity finding(s).' : ''),
      'success',
      'Review complete'
    );
  };

  // --- upload -------------------------------------------------------------
  const handleUpload = (fileObj) => {
    if (!fileObj) return;
    const name = fileObj.name;
    if (!/\.(py|js|jsx|ts|tsx|java|go|txt)$/i.test(name)) {
      toast('Supported extensions: .py .js .jsx .ts .tsx .java .go .txt', 'warning', 'Unsupported file type');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const code = String(reader.result || '');
      const language = detectLanguage(name);
      const id = 'upload-' + Date.now().toString(36) + '-' + name.replace(/[^a-zA-Z0-9.]+/g, '');
      const scan = scanCodeHeuristics(code, language, { fileId: id, projectId });
      registerUpload({
        file: {
          id,
          name,
          path: 'uploads/' + name,
          language,
          projectId,
          code,
          custom: true,
          size: fileObj.size,
          uploadedAt: nowIso(),
        },
        findings: scan.findings,
      });
      setFileId(id);
      setScanState('idle');
      toast(
        'Added ' + name + ' (' + scan.linesScanned + ' lines, ' + scan.rulesEvaluated + ' demo rules). Start the review to see results.',
        'success',
        'File added to workspace'
      );
    };
    reader.onerror = () => toast('Could not read that file.', 'error', 'Upload failed');
    reader.readAsText(fileObj);
  };

  const handleResolve = (finding) => {
    updateFindingStatus(finding.id, 'resolved');
    toast('Finding marked resolved. The Learning Engine retained this fix as a memory.', 'success', 'Resolved');
  };

  const handleIgnore = (finding) => {
    updateFindingStatus(finding.id, 'ignored');
    toast('Finding ignored. It stays available under the Ignored filter.', 'info', 'Finding ignored');
  };

  const handleReopen = (finding) => {
    updateFindingStatus(finding.id, 'open');
    toast('Finding reopened.', 'info', 'Reopened');
  };

  const handleCopyFix = async (finding) => {
    const fix = getFix(finding.fixId);
    const ok = await copyToClipboard(fix ? fix.code : finding.description);
    if (ok) toast('Suggested fix copied to clipboard.', 'success', 'Copied');
    else toast('Clipboard access is unavailable in this browser.', 'warning', 'Copy failed');
  };

  const jumpToLine = (finding) => {
    setSelectedFindingId(finding.id);
    setTab('findings');
    setTimeout(() => {
      findingRefs.current[finding.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 50);
  };

  const clearParams = () => {
    if ([...searchParams.keys()].length) setSearchParams({}, { replace: true });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="page-title">Code Review Workspace</h2>
            <DemoBadge label="Demo scan" />
          </div>
          <p className="page-subtitle">
            Select a file, run the simulated AI review and triage the findings with memory-based guidance.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="secondary" icon={Upload} onClick={() => fileInputRef.current?.click()}>
            Upload file
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".py,.js,.jsx,.ts,.tsx,.java,.go,.txt"
            className="hidden"
            onChange={(event) => {
              handleUpload(event.target.files?.[0]);
              event.target.value = '';
            }}
          />
          <Button
            icon={scanState === 'scanning' ? RefreshCw : Zap}
            loading={scanState === 'scanning'}
            onClick={startReview}
            disabled={!file}
          >
            {scanState === 'scanning' ? 'Scanning…' : scanState === 'done' ? 'Re-run AI Review' : 'Start AI Review'}
          </Button>
        </div>
      </div>

      {/* Three-pane layout */}
      <div className="grid grid-cols-1 xl:grid-cols-[270px_minmax(0,1fr)_380px] gap-4 items-start">
        {/* ---------- LEFT: explorer ---------- */}
        <Card className="overflow-hidden xl:sticky xl:top-20">
          <div className="px-4 py-3.5 border-b border-slate-100">
            <label className="label" htmlFor="review-project">
              Project
            </label>
            <select
              id="review-project"
              className="select"
              value={projectId || ''}
              onChange={(event) => {
                clearParams();
                setProjectId(event.target.value);
              }}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {projects.find((p) => p.id === projectId) ? (
              <div className="mt-2 flex flex-wrap gap-1.5">
                <Badge variant="neutral">
                  <GitBranch size={10} className="mr-1" />
                  {projects.find((p) => p.id === projectId).branch}
                </Badge>
                <Badge variant="neutral">{projectFiles.length} files</Badge>
              </div>
            ) : null}
          </div>

          <div className="px-3 pt-2.5 pb-1 flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 pl-1">Files</p>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="text-[11px] font-medium text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
            >
              <Upload size={11} /> Add
            </button>
          </div>

          <div className="max-h-[420px] xl:max-h-[calc(100vh-300px)] overflow-y-auto scroll-slim px-2 pb-3">
            {projectFiles.length === 0 ? (
              <p className="text-xs text-slate-500 px-2 py-4 leading-5">
                No sample files yet. Upload a source file to review it with the demo rules.
              </p>
            ) : (
              <ul className="space-y-0.5">
                {projectFiles.map((item) => {
                  const pending = item.custom && !(item.id === fileId && scanState === 'done');
                  const count = pending ? 0 : findings.filter((f) => f.fileId === item.id && f.status === 'open').length;
                  const isActive = item.id === fileId;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          clearParams();
                          setFileId(item.id);
                        }}
                        className={cn(
                          'w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors',
                          isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-700 hover:bg-slate-50'
                        )}
                      >
                        <FileCode2 size={15} className={cn('shrink-0', isActive ? 'text-blue-600' : 'text-slate-400')} />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[13px] font-medium truncate">{item.name}</span>
                          <span className="block text-[10px] text-slate-400 truncate">{item.language}</span>
                        </span>
                        {count > 0 ? (
                          <span className="shrink-0 rounded-full bg-red-50 border border-red-200 px-1.5 text-[10px] font-semibold text-red-700 leading-4">
                            {count}
                          </span>
                        ) : pending ? null : (
                          <Check size={13} className="shrink-0 text-green-600" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/60">
            <p className="text-[11px] text-slate-500 leading-4">
              {file ? (
                <>
                  Reviewing <span className="font-semibold text-slate-700">{file.path || file.name}</span>
                  {file.custom ? <span className="block mt-0.5 text-blue-600 font-medium">Uploaded file · demo heuristics</span> : null}
                </>
              ) : (
                'No file selected'
              )}
            </p>
          </div>
        </Card>

        {/* ---------- CENTER: code viewer ---------- */}
        <div className="min-w-0 space-y-4">
          {scanState === 'scanning' ? (
            <Card className="p-5">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <span className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                    <RefreshCw size={16} className="animate-spin" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{scanProgress.label}</p>
                    <p className="text-xs text-slate-500">{scanProgress.detail}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-blue-700">{Math.round(scanProgress.percent)}%</span>
              </div>
              <ProgressBar value={scanProgress.percent} className="mt-3" height={8} />
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {SCAN_STEPS.map((step, index) => {
                  const currentIndex = Math.round((scanProgress.percent / 100) * SCAN_STEPS.length);
                  const done = index < currentIndex;
                  const active = index === currentIndex;
                  return (
                    <div
                      key={step.id || step.label}
                      className={cn(
                        'flex items-center gap-1.5 rounded-md px-2 py-1.5 text-[11px] font-medium',
                        done ? 'bg-green-50 text-green-700' : active ? 'bg-blue-50 text-blue-700' : 'bg-slate-50 text-slate-400'
                      )}
                    >
                      {done ? <Check size={11} /> : <Clock size={11} />}
                      <span className="truncate">{step.label}</span>
                    </div>
                  );
                })}
              </div>
              <p className="mt-3 text-[11px] text-slate-400">
                Simulated scan ({settings.scanMode || 'Full review'} mode) — no external scanner or model is executed.{' '}
                {(settings.scanMode || 'Full review') === 'Quick scan' ? '~1.3 seconds.' : '~2.5 seconds.'}
              </p>
            </Card>
          ) : null}

          {file ? (
            <Card className="overflow-hidden">
              <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-100 bg-slate-50/60">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="inline-flex items-center gap-1.5 min-w-0 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-mono text-slate-600">
                    <FileCode2 size={12} className="text-slate-400" />
                    <span className="truncate max-w-[220px]">{file.path || file.name}</span>
                  </span>
                  <Badge variant="blue" className="hidden sm:inline-flex shrink-0">
                    {file.language}
                  </Badge>
                  <Badge variant="neutral" className="hidden md:inline-flex shrink-0">
                    {file.code.split('\n').length} lines
                  </Badge>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-slate-400 hidden sm:inline">
                    {displayOpenFindings.length} open · {displayFindings.length} total
                  </span>
                  <DemoBadge label={file.custom ? 'Uploaded' : 'Sample'} tone="slate" />
                </div>
              </div>
              <CodeViewer
                file={file}
                findings={displayFindings}
                selectedFindingId={selectedFindingId}
                onSelectLine={jumpToLine}
              />
              <div className="flex flex-wrap items-center gap-3 px-4 py-2.5 border-t border-slate-100 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-600" /> Critical / High
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" /> Medium / Low
                </span>
                <span className="ml-auto">
                  {displayFindings.length === 0 && scanState !== 'done'
                    ? 'Run the AI review to reveal findings'
                    : 'Click a marker to inspect the finding'}
                </span>
              </div>
            </Card>
          ) : (
            <Card>
              <EmptyState
                icon={Code2}
                title="No file selected"
                message="Choose a sample file on the left or upload your own source file to start a demonstration review."
                action={
                  <Button icon={Upload} onClick={() => fileInputRef.current?.click()}>
                    Upload file
                  </Button>
                }
              />
            </Card>
          )}
        </div>

        {/* ---------- RIGHT: AI panel ---------- */}
        <Card className="overflow-hidden xl:sticky xl:top-20">
          <div className="flex border-b border-slate-100 bg-slate-50/60">
            {PANEL_TABS.map((item) => {
              const Icon = item.icon;
              const isActive = tab === item.id;
              const badge =
                item.id === 'findings' && displayOpenFindings.length > 0 ? displayOpenFindings.length : null;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={cn(
                    'flex-1 flex items-center justify-center gap-1.5 px-3 py-3 text-xs font-semibold border-b-2 -mb-px transition-colors',
                    isActive
                      ? 'border-blue-600 text-blue-700 bg-white'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  )}
                >
                  <Icon size={14} />
                  {item.label}
                  {badge ? (
                    <span className="rounded-full bg-red-100 border border-red-200 px-1.5 text-[10px] text-red-700 leading-4">
                      {badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>

          <div className="max-h-[calc(100vh-220px)] overflow-y-auto scroll-slim">
            {tab === 'summary' ? (
              <SummaryTab file={file} findings={displayFindings} scanState={scanState} memories={memories} project={projects.find((p) => p.id === projectId)} onReview={startReview} />
            ) : null}
            {tab === 'findings' ? (
              <FindingsTab
                findings={displayFindings}
                selectedFindingId={selectedFindingId}
                onSelect={(finding) => {
                  setSelectedFindingId(finding.id);
                  jumpToLine(finding);
                }}
                refs={findingRefs}
                onResolve={handleResolve}
                onIgnore={handleIgnore}
                onReopen={handleReopen}
                onCopyFix={handleCopyFix}
                getFix={getFix}
                onReview={startReview}
                scanState={scanState}
                file={file}
              />
            ) : null}
            {tab === 'memory' ? <MemoryTab file={file} memories={memories} projectId={projectId} /> : null}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Code viewer with line numbers and issue markers                     */
/* ------------------------------------------------------------------ */
function CodeViewer({ file, findings, selectedFindingId, onSelectLine }) {
  const lines = useMemo(() => highlightLines(file.code, file.language), [file]);
  const issuesByLine = useMemo(() => {
    const map = {};
    findings.forEach((finding) => {
      if (!map[finding.line]) map[finding.line] = [];
      map[finding.line].push(finding);
    });
    return map;
  }, [findings]);

  return (
    <div className="overflow-auto scroll-slim max-h-[600px]" style={{ background: '#FFFFFF' }}>
      <div className="min-w-max py-3 code-pre text-[12.5px] leading-6">
        {lines.map((lineHtml, index) => {
          const lineNumber = index + 1;
          const lineIssues = issuesByLine[lineNumber] || [];
          const openIssues = lineIssues.filter((f) => f.status === 'open');
          const isSelected = selectedFindingId && lineIssues.some((f) => f.id === selectedFindingId);
          const worst = openIssues.some((f) => f.severity === 'critical' || f.severity === 'high')
            ? 'critical'
            : openIssues.length
              ? 'medium'
              : null;

          return (
            <div
              key={lineNumber}
              className={cn(
                'flex items-start',
                isSelected ? 'bg-blue-50' : worst === 'critical' ? 'bg-red-50/60' : worst === 'medium' ? 'bg-amber-50/50' : ''
              )}
            >
              <span
                className={cn(
                  'sticky left-0 z-10 w-14 shrink-0 select-none pr-2.5 pl-4 text-right text-[11px] border-r',
                  isSelected ? 'bg-blue-100 text-blue-700 border-blue-200' : 'bg-slate-50 text-slate-400 border-slate-100'
                )}
              >
                {lineNumber}
              </span>
              <span className="w-7 shrink-0 flex items-center justify-center">
                {openIssues.length ? (
                  <button
                    type="button"
                    onClick={() => onSelectLine(openIssues[0])}
                    aria-label={'Line ' + lineNumber + ' has ' + openIssues.length + ' open finding(s)'}
                    title={openIssues.map((f) => f.title).join(' · ')}
                    className={cn(
                      'h-2.5 w-2.5 rounded-full hover:scale-125 transition-transform',
                      worst === 'critical' ? 'bg-red-600' : 'bg-amber-500'
                    )}
                  />
                ) : null}
              </span>
              <span
                className="flex-1 whitespace-pre pl-2 pr-6"
                dangerouslySetInnerHTML={{ __html: lineHtml || ' ' }}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Summary tab                                                          */
/* ------------------------------------------------------------------ */
function SummaryTab({ file, findings, scanState, memories, project, onReview }) {
  const counts = { critical: 0, high: 0, medium: 0, low: 0 };
  findings.forEach((f) => {
    counts[f.severity] += 1;
  });
  const open = findings.filter((f) => f.status === 'open').length;
  const resolved = findings.filter((f) => f.status === 'resolved').length;
  const topRisk = findings.find((f) => f.status === 'open');
  const relevantMemories = memories.filter((m) => m.projectId === project?.id).slice(0, 3);

  return (
    <div className="p-4 space-y-4">
      {!file ? (
        <EmptyState icon={Sparkles} title="Select a file" message="The AI summary appears here once a file is selected." />
      ) : scanState !== 'done' && findings.length === 0 ? (
        <div className="text-center py-6 px-2">
          <span className="mx-auto h-11 w-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Zap size={20} />
          </span>
          <p className="mt-3 text-sm font-semibold text-slate-900">Ready for a demo review</p>
          <p className="text-xs text-slate-500 mt-1 leading-5">
            Start the AI Review to simulate code understanding, security analysis, memory recall and fix reasoning for this file.
          </p>
          <Button size="sm" className="mt-3" icon={Zap} onClick={onReview}>
            Start AI Review
          </Button>
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
            <div className="flex items-center gap-2">
              <Sparkles size={14} className="text-blue-600" />
              <p className="text-xs font-semibold text-slate-900">AI review summary (demo output)</p>
            </div>
            <p className="text-[13px] text-slate-600 leading-6 mt-2">
              {findings.length === 0
                ? 'No issues were detected in this file by the demonstration rules. The code follows the patterns your workspace has accepted before.'
                : 'Analysed ' +
                  file.code.split('\n').length +
                  ' lines in ' +
                  (file.path || file.name) +
                  '. The reasoning engine identified ' +
                  findings.length +
                  ' finding(s) and connected ' +
                  Math.min(6, findings.length) +
                  ' Hindsight memories to the explanation.'}
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[
              { label: 'Critical', value: counts.critical, tone: 'bg-red-50 text-red-700 border-red-200' },
              { label: 'High', value: counts.high, tone: 'bg-orange-50 text-orange-700 border-orange-200' },
              { label: 'Medium', value: counts.medium, tone: 'bg-amber-50 text-amber-700 border-amber-200' },
              { label: 'Low', value: counts.low, tone: 'bg-slate-100 text-slate-600 border-slate-200' },
            ].map((item) => (
              <div key={item.label} className={cn('rounded-lg border px-2 py-2 text-center', item.tone)}>
                <p className="text-lg font-bold leading-6">{item.value}</p>
                <p className="text-[10px] font-semibold uppercase tracking-wide">{item.label}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>
              <span className="font-semibold text-slate-800">{open}</span> open
            </span>
            <span>
              <span className="font-semibold text-green-700">{resolved}</span> resolved
            </span>
            <span>
              <span className="font-semibold text-slate-400">{findings.filter((f) => f.status === 'ignored').length}</span> ignored
            </span>
          </div>

          {topRisk ? (
            <div className="rounded-xl border border-red-200 bg-red-50/60 p-3.5">
              <div className="flex items-center gap-2">
                <AlertTriangle size={14} className="text-red-600" />
                <p className="text-xs font-semibold text-red-700">Top risk · {topRisk.severity}</p>
              </div>
              <p className="text-[13px] font-medium text-slate-900 mt-1.5">{topRisk.title}</p>
              <p className="text-xs text-slate-600 leading-5 mt-1">{truncate(topRisk.description, 150)}</p>
              <p className="text-[11px] text-slate-500 mt-1.5 font-mono">
                {topRisk.fileId}:{topRisk.line}
              </p>
            </div>
          ) : null}

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">Related Hindsight memories</p>
            {relevantMemories.length === 0 ? (
              <p className="text-xs text-slate-500">No memories linked to this project yet.</p>
            ) : (
              <ul className="space-y-2">
                {relevantMemories.map((memory) => (
                  <li key={memory.id} className="rounded-lg border border-slate-200 p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge className={(MEMORY_TYPES[memory.type] || MEMORY_TYPES.fix).badge} variant="neutral">
                        {(MEMORY_TYPES[memory.type] || MEMORY_TYPES.fix).label}
                      </Badge>
                      <span className="text-[10px] text-slate-400">{memory.id}</span>
                    </div>
                    <p className="text-xs font-medium text-slate-800 leading-5 mt-1.5">{memory.title}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Findings tab                                                         */
/* ------------------------------------------------------------------ */
function FindingsTab({ findings, selectedFindingId, onSelect, refs, onResolve, onIgnore, onReopen, onCopyFix, getFix, onReview, scanState, file }) {
  const [filter, setFilter] = useState(() => {
    const target = findings.find((f) => f.id === selectedFindingId);
    return target && target.status !== 'open' ? target.status : 'open';
  });

  // Deep links can point at a resolved or ignored finding: make sure the
  // active status filter never hides the finding the URL asked us to show.
  const lastSelectedRef = useRef(null);
  useEffect(() => {
    if (selectedFindingId === lastSelectedRef.current) return;
    lastSelectedRef.current = selectedFindingId;
    if (!selectedFindingId) return;
    const target = findings.find((f) => f.id === selectedFindingId);
    if (!target) return;
    setFilter((current) => (current === 'all' || current === target.status ? current : target.status));
  }, [selectedFindingId, findings]);

  const visible = findings.filter((f) => {
    if (filter === 'all') return true;
    if (filter === 'open') return f.status === 'open';
    return f.status === filter;
  });

  if (!file) {
    return <EmptyState className="p-6" icon={ShieldAlert} title="Select a file" message="Findings for the selected file appear here." />;
  }
  if (findings.length === 0 && scanState !== 'done') {
    return (
      <EmptyState
        className="p-6"
        icon={ShieldAlert}
        title="No findings yet"
        message="Run the AI review to generate demonstration findings for this file."
        action={
          <Button size="sm" icon={Zap} onClick={onReview}>
            Start AI Review
          </Button>
        }
      />
    );
  }

  return (
    <div className="p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex gap-1">
          {[
            { id: 'open', label: 'Open' },
            { id: 'resolved', label: 'Resolved' },
            { id: 'ignored', label: 'Ignored' },
            { id: 'all', label: 'All' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={cn(
                'rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors',
                filter === item.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] text-slate-500">{visible.length} shown</span>
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={CheckCircle2} title="Nothing here" message={'No ' + filter + ' findings for this file.'} />
      ) : (
        <ul className="space-y-2.5">
          {visible.map((finding) => {
            const isSelected = finding.id === selectedFindingId;
            const fix = getFix(finding.fixId);
            const meta = SEVERITY_META[finding.severity] || SEVERITY_META.low;
            return (
              <li
                key={finding.id}
                ref={(el) => {
                  if (el) refs.current[finding.id] = el;
                }}
                className={cn(
                  'rounded-xl border p-3.5 transition-all',
                  isSelected ? 'border-blue-300 bg-blue-50/40 shadow-card' : 'border-slate-200 bg-white hover:border-slate-300'
                )}
              >
                <button type="button" onClick={() => onSelect(finding)} className="w-full text-left">
                  <div className="flex items-start justify-between gap-2">
                    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize', meta.badge)}>
                      <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} />
                      {meta.label}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">
                      {finding.fileId}:{finding.line}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 leading-5 mt-2">{finding.title}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {finding.category} · {finding.cwe}
                    {finding.status !== 'open' ? (
                      <span className={cn('ml-1.5 font-semibold', finding.status === 'resolved' ? 'text-green-700' : 'text-slate-400')}>
                        · {finding.status}
                      </span>
                    ) : null}
                  </p>
                </button>

                {isSelected ? (
                  <div className="mt-3 space-y-3 animate-fade-in">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">What it means</p>
                      <p className="text-[13px] text-slate-700 leading-6">{finding.description}</p>
                    </div>
                    {fix ? (
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                          Suggested fix · {fix.title}
                        </p>
                        <p className="text-xs text-slate-600 leading-5 mb-2">{fix.summary}</p>
                        <CodeBlock code={fix.code} language={fix.language} compact maxHeight={220} />
                      </div>
                    ) : null}
                    <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5">
                      <div className="flex items-center gap-1.5">
                        <Database size={12} className="text-amber-600" />
                        <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-700">Hindsight insight</p>
                      </div>
                      <p className="text-xs text-slate-700 leading-5 mt-1">{finding.memory}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {finding.status === 'open' ? (
                        <>
                          <Button size="sm" icon={Check} onClick={() => onResolve(finding)}>
                            Mark resolved
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => onIgnore(finding)}>
                            Ignore finding
                          </Button>
                        </>
                      ) : (
                        <Button size="sm" variant="secondary" icon={RefreshCw} onClick={() => onReopen(finding)}>
                          Reopen
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" icon={Copy} onClick={() => onCopyFix(finding)}>
                        Copy fix
                      </Button>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Memory tab                                                           */
/* ------------------------------------------------------------------ */
function MemoryTab({ file, memories, projectId }) {
  const [mode, setMode] = useState('recall');
  const project = projectId ? memories.filter((m) => m.projectId === projectId) : [];
  const fileMentions = file
    ? memories.filter((m) => (m.sourceFile || '').includes(file.name) || m.title.includes(file.name.replace(/\..*$/, '')))
    : [];

  const relevant = [...new Map([...fileMentions, ...project].map((m) => [m.id, m])).values()].slice(0, 6);

  return (
    <div className="p-4 space-y-4">
      <div className="flex gap-1">
        {[
          { id: 'recall', label: 'Recall', icon: Database },
          { id: 'retain', label: 'Retain', icon: Lightbulb },
          { id: 'reflect', label: 'Reflect', icon: BrainCircuit },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMode(item.id)}
            className={cn(
              'flex-1 flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-[11px] font-semibold transition-colors',
              mode === item.id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            )}
          >
            <item.icon size={12} />
            {item.label}
          </button>
        ))}
      </div>

      {mode === 'recall' ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3">
            <p className="text-xs font-semibold text-blue-800">Recalled for this file</p>
            <p className="text-[11px] text-blue-700/80 mt-1 leading-5">
              {relevant.length} memories retrieved with relevance ranking (simulated). Memory recall runs automatically during the review.
            </p>
          </div>
          {relevant.length === 0 ? (
            <EmptyState icon={Database} title="No memories yet" message="Resolve findings to retain memories, or review another file." />
          ) : (
            <ul className="space-y-2.5">
              {relevant.map((memory, index) => {
                const meta = MEMORY_TYPES[memory.type] || MEMORY_TYPES.fix;
                const relevance = Math.max(55, 96 - index * 8);
                return (
                  <li key={memory.id} className="rounded-xl border border-slate-200 p-3">
                    <div className="flex items-center justify-between gap-2">
                      <Badge className={meta.badge} variant="neutral">
                        {meta.label}
                      </Badge>
                      <span className="text-[11px] font-bold text-blue-700">{relevance}%</span>
                    </div>
                    <p className="text-sm font-medium text-slate-900 leading-5 mt-2">{memory.title}</p>
                    <p className="text-xs text-slate-500 mt-1">{memory.projectName}</p>
                    <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                      <div className="h-full rounded-full bg-blue-600" style={{ width: relevance + '%' }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      ) : null}

      {mode === 'retain' ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-green-200 bg-green-50/60 p-3">
            <p className="text-xs font-semibold text-green-800">What gets retained</p>
            <p className="text-[11px] text-green-700/80 mt-1 leading-5">
              Every resolved finding becomes a memory: what was found, the fix that worked and which project it came from.
            </p>
          </div>
          <ul className="space-y-2">
            {[
              ['Findings', fileFindingsCountLabel(file, memories)],
              ['Successful fixes', 'Linked remediation templates with code'],
              ['Developer preferences', 'Minimal diffs, environment-driven config'],
              ['Review outcome', 'Counts, severity mix and triage decisions'],
            ].map(([title, text]) => (
              <li key={title} className="flex items-start gap-2.5 rounded-lg border border-slate-200 p-2.5">
                <CheckCircle2 size={14} className="mt-0.5 text-green-600 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-slate-800">{title}</p>
                  <p className="text-[11px] text-slate-500 leading-4 mt-0.5">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {mode === 'reflect' ? (
        <div className="space-y-3">
          <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-3">
            <p className="text-xs font-semibold text-violet-800">Reflection (simulated)</p>
            <p className="text-[11px] text-violet-700/80 mt-1 leading-5">
              Patterns across demo reviews are updated when findings are resolved or ignored.
            </p>
          </div>
          <ul className="space-y-2.5">
            {[
              { title: 'Injection flaws cluster near raw request input', meta: '7 occurrences · 4 projects', tone: 'text-red-600' },
              { title: 'Secrets re-introduced after being marked resolved', meta: '3 regressions detected', tone: 'text-amber-600' },
              { title: 'Minimal-diff fixes resolve 32% faster', meta: 'Learning from 12 accepted fixes', tone: 'text-green-600' },
            ].map((item) => (
              <li key={item.title} className="rounded-lg border border-slate-200 p-3">
                <p className={cn('text-sm font-medium leading-5', item.tone)}>{item.title}</p>
                <p className="text-[11px] text-slate-500 mt-1">{item.meta}</p>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function fileFindingsCountLabel(file, memories) {
  if (!file) return 'Waiting for a selected file';
  return memories.filter((m) => m.sourceFile === (file.path || file.name)).length + ' records for ' + file.name;
}

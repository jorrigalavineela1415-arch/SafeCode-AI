import { useState } from 'react';
import {
  Download,
  Eye,
  FileText,
  Lightbulb,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card, { CardHeader } from '../components/ui/Card';
import DemoBadge from '../components/ui/DemoBadge';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { useApp } from '../context/AppContext';
import { DATE_RANGES, REPORT_TEMPLATES } from '../data/analytics';
import { RECURRING_PATTERNS } from '../data/memories';
import { buildReportHtml, reportFileName } from '../services/reports';
import { cn, downloadBlob, formatTime, nowIso } from '../utils/format';

const TEMPLATE_ICONS = { ShieldCheck, FileText, Lightbulb, RefreshCw };
const TEMPLATE_TONES = {
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-green-50 text-green-600',
  amber: 'bg-amber-50 text-amber-600',
  violet: 'bg-violet-50 text-violet-600',
};

export default function Reports() {
  const { projects, findings, reviews, memories, settings, toast } = useApp();

  const [projectId, setProjectId] = useState('all');
  const [rangeId, setRangeId] = useState('30d');
  const [previewId, setPreviewId] = useState(null);
  const [previewHtml, setPreviewHtml] = useState('');
  const [log, setLog] = useState([]);

  const range = DATE_RANGES.find((item) => item.id === rangeId) || DATE_RANGES[1];
  const project = projects.find((p) => p.id === projectId) || null;

  const scopedFindings = projectId === 'all' ? findings : findings.filter((f) => f.projectId === projectId);
  const scopedReviews = projectId === 'all' ? reviews : reviews.filter((r) => r.projectId === projectId);

  const build = (templateId) =>
    buildReportHtml(templateId, {
      projects,
      findings: scopedFindings,
      reviews: scopedReviews,
      memories,
      patterns: RECURRING_PATTERNS,
      rangeLabel: range.label,
      projectId,
      timezone: settings.timezone,
    });

  const openPreview = (templateId) => {
    try {
      setPreviewHtml(build(templateId));
      setPreviewId(templateId);
    } catch (error) {
      toast('The preview could not be generated.', 'error', 'Preview failed');
    }
  };

  const download = (templateId) => {
    try {
      const template = REPORT_TEMPLATES.find((item) => item.id === templateId);
      const html = build(templateId);
      const name = reportFileName(templateId);
      downloadBlob(name, html);
      setLog((current) => [
        { id: nowIso() + templateId, name, title: template?.title || templateId, at: nowIso(), scope: project ? project.name : 'All projects' },
        ...current,
      ].slice(0, 6));
      toast('“' + (template?.title || 'Report') + '” downloaded as a self-contained HTML file.', 'success', 'Report generated');
    } catch (error) {
      toast('The report could not be generated.', 'error', 'Export failed');
    }
  };

  const activeTemplate = REPORT_TEMPLATES.find((item) => item.id === previewId) || null;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="page-title">Reports</h2>
            <DemoBadge label="Demo data" />
          </div>
          <p className="page-subtitle">
            Generate exportable HTML reports from the demo workspace — scoped by project and period, clearly labelled as demonstration data.
          </p>
        </div>
        <Button icon={Sparkles} onClick={() => download('executive')} className="self-start xl:self-auto">
          Quick export · Executive
        </Button>
      </div>

      {/* Scope */}
      <Card className="p-4">
        <div className="flex flex-col lg:flex-row lg:items-end gap-3">
          <div className="flex-1 min-w-0">
            <label className="label" htmlFor="report-project">
              Project scope
            </label>
            <select id="report-project" className="select" value={projectId} onChange={(event) => setProjectId(event.target.value)}>
              <option value="all">All projects ({projects.length})</option>
              {projects.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-0">
            <label className="label" htmlFor="report-range">
              Period
            </label>
            <select id="report-range" className="select" value={rangeId} onChange={(event) => setRangeId(event.target.value)}>
              {DATE_RANGES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex gap-4 lg:pb-1">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Findings in scope</p>
              <p className="text-lg font-bold text-slate-900 leading-6">{scopedFindings.length}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Reviews in scope</p>
              <p className="text-lg font-bold text-slate-900 leading-6">{scopedReviews.length}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Memories</p>
              <p className="text-lg font-bold text-slate-900 leading-6">{memories.length}</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Templates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {REPORT_TEMPLATES.map((template) => {
          const Icon = TEMPLATE_ICONS[template.icon] || FileText;
          return (
            <Card key={template.id} className="p-5 flex flex-col gap-3 hover:shadow-lift transition-shadow">
              <div className="flex items-start gap-3">
                <span className={cn('h-10 w-10 rounded-xl flex items-center justify-center shrink-0', TEMPLATE_TONES[template.tone])}>
                  <Icon size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold text-slate-900">{template.title}</h3>
                    <Badge variant="neutral">{template.cadence}</Badge>
                  </div>
                  <p className="text-[13px] text-slate-500 leading-5 mt-1">{template.description}</p>
                </div>
              </div>

              <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <p className="text-[11px] text-slate-400">
                  HTML · {project ? project.name : 'All projects'} · {range.label}
                </p>
                <div className="flex gap-2">
                  <Button variant="secondary" size="sm" icon={Eye} onClick={() => openPreview(template.id)}>
                    Preview
                  </Button>
                  <Button size="sm" icon={Download} onClick={() => download(template.id)}>
                    Download
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* How it works */}
      <Card className="overflow-hidden">
        <CardHeader title="What a report contains" subtitle="Every export is a single HTML file you can open offline or attach to an email." icon={FileText} />
        <div className="px-5 pb-5 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
          {[
            ['Scoped metrics', 'Severity counts, open vs resolved and review totals for the selected project and period.'],
            ['Detailed tables', 'Findings with severity and status, or review records with outcomes — depending on the template.'],
            ['Hindsight context', 'Retained memories, recurring patterns and developer preferences relevant to the scope.'],
            ['Demo disclaimer', 'A visible footer stating the data is simulated and no external scanner or model was executed.'],
          ].map(([title, text]) => (
            <div key={title} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3.5">
              <p className="text-xs font-semibold text-slate-800">{title}</p>
              <p className="text-[12px] text-slate-500 leading-5 mt-1">{text}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Generation log */}
      <Card className="overflow-hidden">
        <CardHeader title="Recent exports" subtitle="Generated in this browser session." icon={RefreshCw} />
        <div className="px-5 pb-5">
          {log.length === 0 ? (
            <EmptyState
              className="py-8"
              icon={Download}
              title="No exports yet"
              message="Generate a report above — it will appear here with its scope and timestamp."
            />
          ) : (
            <ul className="space-y-2">
              {log.map((entry) => (
                <li key={entry.id} className="flex items-center gap-3 rounded-lg border border-slate-200 px-3.5 py-2.5">
                  <span className="h-7 w-7 rounded-lg bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                    <FileText size={14} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-slate-800 truncate">{entry.title}</p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {entry.name} · {entry.scope} · {formatTime(entry.at)}
                    </p>
                  </div>
                  <Badge variant="green">Downloaded</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>

      {/* Preview modal */}
      <Modal
        open={Boolean(previewId)}
        onClose={() => setPreviewId(null)}
        title={activeTemplate ? activeTemplate.title : 'Report preview'}
        description={activeTemplate ? activeTemplate.cadence + ' · ' + (project ? project.name : 'All projects') + ' · ' + range.label : ''}
        icon={Eye}
        size="2xl"
        bodyClassName="p-0 overflow-hidden"
        footer={
          <>
            <Button variant="ghost" onClick={() => setPreviewId(null)}>
              Close
            </Button>
            <Button icon={Download} onClick={() => download(previewId)}>
              Download HTML
            </Button>
          </>
        }
      >
        <div className="bg-slate-100 p-3">
          <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
            <div className="flex items-center gap-2 px-3 py-2 border-b border-slate-100 bg-slate-50">
              <span className="h-2 w-2 rounded-full bg-red-400" />
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span className="h-2 w-2 rounded-full bg-green-400" />
              <p className="text-[11px] text-slate-400 ml-2 truncate">{previewId ? reportFileName(previewId) : ''}</p>
            </div>
            <iframe
              title="Report preview"
              srcDoc={previewHtml}
              className="w-full h-[58vh] bg-white"
              sandbox=""
            />
          </div>
          <p className="text-[10px] text-slate-400 mt-2 text-center">
            Preview rendered locally from demo data · no network requests are made.
          </p>
        </div>
      </Modal>
    </div>
  );
}

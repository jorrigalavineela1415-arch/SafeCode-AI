import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { highlightLines } from '../../utils/highlight';
import { cn, copyToClipboard } from '../../utils/format';

const LABELS = {
  python: 'Python',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  java: 'Java',
  go: 'Go',
  text: 'Text',
  json: 'JSON',
  bash: 'Shell',
};

export default function CodeBlock({ code, language = 'text', filename, className, maxHeight, compact = false }) {
  const [copied, setCopied] = useState(false);
  const lines = highlightLines(code, language);
  const label = filename || LABELS[String(language).toLowerCase()] || language;

  const handleCopy = async () => {
    const ok = await copyToClipboard(code);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className={cn('rounded-lg border border-slate-200 bg-slate-50 overflow-hidden', className)}>
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 border-b border-slate-200 bg-white">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">{label}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          aria-label="Copy code"
        >
          {copied ? <Check size={12} className="text-green-600" /> : <Copy size={12} />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre
        className={cn('code-pre overflow-auto text-slate-800', compact ? 'p-3' : 'p-3.5')}
        style={{ fontSize: 12.5, lineHeight: 1.65, maxHeight: maxHeight || undefined }}
      >
        <code dangerouslySetInnerHTML={{ __html: lines.map((line) => line || ' ').join('\n') }} />
      </pre>
    </div>
  );
}

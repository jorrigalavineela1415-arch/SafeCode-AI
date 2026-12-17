const EXTENSION_LANGUAGE = {
  py: 'Python',
  js: 'JavaScript',
  jsx: 'JavaScript',
  mjs: 'JavaScript',
  cjs: 'JavaScript',
  ts: 'TypeScript',
  tsx: 'TypeScript',
  java: 'Java',
  go: 'Go',
  json: 'JSON',
  md: 'Markdown',
  yml: 'YAML',
  yaml: 'YAML',
  html: 'HTML',
  css: 'CSS',
  sql: 'SQL',
  sh: 'Shell',
  txt: 'Text',
};

export const SUPPORTED_UPLOAD_EXTENSIONS = ['py', 'js', 'jsx', 'ts', 'tsx', 'java', 'go', 'txt'];

export function detectLanguage(filename = '') {
  const ext = filename.split('.').pop().toLowerCase();
  return EXTENSION_LANGUAGE[ext] || 'Text';
}

export const LANGUAGE_STYLES = {
  Python: { badge: 'bg-blue-50 text-blue-700 border-blue-200', dot: '#2563EB', short: 'PY' },
  JavaScript: { badge: 'bg-amber-50 text-amber-700 border-amber-200', dot: '#D97706', short: 'JS' },
  TypeScript: { badge: 'bg-indigo-50 text-indigo-700 border-indigo-200', dot: '#4F46E5', short: 'TS' },
  Java: { badge: 'bg-red-50 text-red-700 border-red-200', dot: '#DC2626', short: 'JV' },
  Go: { badge: 'bg-cyan-50 text-cyan-700 border-cyan-200', dot: '#0891B2', short: 'GO' },
  JSON: { badge: 'bg-slate-100 text-slate-600 border-slate-200', dot: '#64748B', short: '{}' },
  YAML: { badge: 'bg-slate-100 text-slate-600 border-slate-200', dot: '#64748B', short: 'YM' },
  SQL: { badge: 'bg-slate-100 text-slate-600 border-slate-200', dot: '#64748B', short: 'SQL' },
  HTML: { badge: 'bg-orange-50 text-orange-700 border-orange-200', dot: '#EA580C', short: 'HT' },
  CSS: { badge: 'bg-sky-50 text-sky-700 border-sky-200', dot: '#0284C7', short: 'CS' },
  Markdown: { badge: 'bg-slate-100 text-slate-600 border-slate-200', dot: '#64748B', short: 'MD' },
  Shell: { badge: 'bg-slate-100 text-slate-600 border-slate-200', dot: '#64748B', short: 'SH' },
  Text: { badge: 'bg-slate-100 text-slate-600 border-slate-200', dot: '#64748B', short: 'TX' },
};

export function getLanguageStyle(language) {
  return (
    LANGUAGE_STYLES[language] || {
      badge: 'bg-slate-100 text-slate-600 border-slate-200',
      dot: '#64748B',
      short: 'FS',
    }
  );
}

export const SEVERITY_WEIGHT = { critical: 4, high: 3, medium: 2, low: 1 };

import { SEVERITY_META } from '../../data/files';
import { cn } from '../../utils/format';

export default function SeverityBadge({ severity, className, dot = true }) {
  const meta = SEVERITY_META[severity] || SEVERITY_META.low;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold capitalize leading-4 whitespace-nowrap',
        meta.badge,
        className
      )}
    >
      {dot ? <span className={cn('h-1.5 w-1.5 rounded-full', meta.dot)} /> : null}
      {meta.label}
    </span>
  );
}

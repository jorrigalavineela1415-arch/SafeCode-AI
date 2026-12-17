import { FlaskConical } from 'lucide-react';
import { cn } from '../../utils/format';

export default function DemoBadge({ label = 'Demo data', className, tone = 'blue' }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    amber: 'bg-amber-50 text-amber-700 border-amber-200',
    slate: 'bg-slate-100 text-slate-600 border-slate-200',
    white: 'bg-white/10 text-white border-white/25',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap',
        tones[tone] || tones.blue,
        className
      )}
    >
      <FlaskConical size={10} />
      {label}
    </span>
  );
}

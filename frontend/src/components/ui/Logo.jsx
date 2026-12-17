import { ShieldCheck } from 'lucide-react';
import { cn } from '../../utils/format';

export default function Logo({ compact = false, className }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="h-8 w-8 shrink-0 rounded-lg bg-blue-600 text-white flex items-center justify-center shadow-sm">
        <ShieldCheck size={18} strokeWidth={2.2} />
      </span>
      {!compact ? (
        <span className="text-[15px] font-bold tracking-tight text-slate-900 whitespace-nowrap">
          SafeCode <span className="text-blue-600">AI</span>
        </span>
      ) : null}
    </span>
  );
}

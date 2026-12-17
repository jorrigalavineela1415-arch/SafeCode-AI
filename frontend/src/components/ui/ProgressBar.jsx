import { cn } from '../../utils/format';

export default function ProgressBar({ value = 0, tone = 'blue', className, height = 6 }) {
  const tones = {
    blue: 'bg-blue-600',
    green: 'bg-green-600',
    amber: 'bg-amber-500',
    red: 'bg-red-600',
    slate: 'bg-slate-400',
  };
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn('w-full rounded-full bg-slate-100 overflow-hidden', className)}
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-300', tones[tone] || tones.blue)}
        style={{ width: clamped + '%' }}
      />
    </div>
  );
}

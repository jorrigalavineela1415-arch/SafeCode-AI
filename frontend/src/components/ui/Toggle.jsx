import { Check } from 'lucide-react';
import { cn } from '../../utils/format';

export default function Toggle({ checked, onChange, label, description, disabled = false, id }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3">
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm font-medium text-slate-800 block cursor-pointer">
          {label}
        </label>
        {description ? <p className="text-xs text-slate-500 mt-0.5 leading-5">{description}</p> : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={() => onChange?.(!checked)}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2',
          checked ? 'bg-blue-600 border-blue-600' : 'bg-slate-200 border-slate-300',
          disabled && 'opacity-50 cursor-not-allowed'
        )}
      >
        <span
          className={cn(
            'inline-flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white shadow transition-transform',
            checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
          )}
          style={{ height: 18, width: 18 }}
        >
          {checked ? <Check size={12} className="text-blue-600" strokeWidth={3} /> : null}
        </span>
      </button>
    </div>
  );
}

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { cn } from '../../utils/format';

const SIZES = {
  sm: 'sm:max-w-md',
  md: 'sm:max-w-lg',
  lg: 'sm:max-w-2xl',
  xl: 'sm:max-w-4xl',
  '2xl': 'sm:max-w-5xl',
};

export default function Modal({
  open,
  onClose,
  title,
  description,
  icon: Icon,
  iconTone = 'blue',
  children,
  footer,
  size = 'md',
  bodyClassName,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose?.();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const iconTones = {
    blue: 'bg-blue-50 text-blue-600',
    red: 'bg-red-50 text-red-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label="Close dialog"
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] cursor-default"
        onClick={onClose}
      />
      <div
        className={cn(
          'relative w-full bg-white border border-slate-200 rounded-t-2xl sm:rounded-2xl shadow-lift max-h-[92vh] flex flex-col animate-scale-in',
          SIZES[size] || SIZES.md
        )}
      >
        {title ? (
          <div className="flex items-start justify-between gap-4 px-5 sm:px-6 pt-5 pb-4 border-b border-slate-100">
            <div className="flex items-start gap-3 min-w-0">
              {Icon ? (
                <span className={cn('h-9 w-9 shrink-0 rounded-lg flex items-center justify-center', iconTones[iconTone] || iconTones.blue)}>
                  <Icon size={18} />
                </span>
              ) : null}
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-slate-900 leading-6">{title}</h2>
                {description ? <p className="text-sm text-slate-500 mt-0.5 leading-5">{description}</p> : null}
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="h-8 w-8 shrink-0 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors"
            >
              <X size={18} />
            </button>
          </div>
        ) : null}
        <div className={cn('px-5 sm:px-6 py-5 overflow-y-auto flex-1', bodyClassName)}>{children}</div>
        {footer ? (
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 px-5 sm:px-6 py-4 border-t border-slate-100 bg-slate-50/60 rounded-b-2xl">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}

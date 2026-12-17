import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { cn } from '../../utils/format';

const TONES = {
  success: { icon: CheckCircle2, ring: 'text-green-600', bar: 'bg-green-500' },
  error: { icon: AlertCircle, ring: 'text-red-600', bar: 'bg-red-500' },
  warning: { icon: AlertTriangle, ring: 'text-amber-600', bar: 'bg-amber-500' },
  info: { icon: Info, ring: 'text-blue-600', bar: 'bg-blue-500' },
};

export default function ToastViewport() {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;
  return (
    <div className="fixed z-[70] bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:bottom-5 flex flex-col gap-2 sm:w-[380px] pointer-events-none">
      {toasts.map((toast) => {
        const tone = TONES[toast.type] || TONES.info;
        const Icon = tone.icon;
        return (
          <div
            key={toast.id}
            className="pointer-events-auto relative flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 pr-10 shadow-lift animate-slide-in-right overflow-hidden"
            role="status"
          >
            <span className={cn('absolute left-0 top-0 bottom-0 w-1', tone.bar)} />
            <Icon size={18} className={cn('mt-0.5 shrink-0', tone.ring)} />
            <div className="min-w-0">
              {toast.title ? <p className="text-sm font-semibold text-slate-900 leading-5">{toast.title}</p> : null}
              <p className="text-sm text-slate-600 leading-5">{toast.message}</p>
            </div>
            <button
              type="button"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
              className="absolute right-2 top-2 h-6 w-6 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}

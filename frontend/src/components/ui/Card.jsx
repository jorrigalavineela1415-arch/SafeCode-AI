import { cn } from '../../utils/format';

export default function Card({ className, children, as: Component = 'div', ...rest }) {
  return (
    <Component
      className={cn('bg-white border border-slate-200 rounded-xl shadow-card', className)}
      {...rest}
    >
      {children}
    </Component>
  );
}

export function CardHeader({ title, subtitle, action, icon: Icon, className }) {
  return (
    <div className={cn('flex items-start justify-between gap-3 px-5 pt-5 pb-3', className)}>
      <div className="flex items-start gap-3 min-w-0">
        {Icon ? (
          <span className="mt-0.5 h-8 w-8 shrink-0 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Icon size={16} />
          </span>
        ) : null}
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 leading-5">{title}</h3>
          {subtitle ? <p className="text-xs text-slate-500 mt-0.5 leading-5">{subtitle}</p> : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

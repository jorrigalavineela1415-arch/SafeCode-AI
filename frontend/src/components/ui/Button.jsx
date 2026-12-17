import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/format';

const VARIANTS = {
  primary: 'bg-blue-600 text-white hover:bg-blue-700 border border-transparent shadow-sm',
  secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 shadow-sm',
  soft: 'bg-blue-50 text-blue-700 border border-blue-100 hover:bg-blue-100',
  ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent',
  danger: 'bg-red-600 text-white hover:bg-red-700 border border-transparent shadow-sm',
  'danger-soft': 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100',
  'success-soft': 'bg-green-50 text-green-700 border border-green-200 hover:bg-green-100',
  'outline-white': 'bg-transparent text-white border border-white/40 hover:bg-white/10',
  white: 'bg-white text-blue-700 border border-transparent hover:bg-blue-50 shadow-sm',
};

const SIZES = {
  xs: 'h-7 px-2.5 text-xs gap-1.5 rounded-lg',
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-9 px-4 text-sm gap-2 rounded-lg',
  lg: 'h-11 px-5 text-sm gap-2 rounded-xl',
};

export default function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  className,
  children,
  loading = false,
  disabled = false,
  icon: Icon,
  iconRight: IconRight,
  type,
  ...rest
}) {
  const isButton = Component === 'button';
  return (
    <Component
      type={isButton ? type || 'button' : undefined}
      disabled={isButton ? disabled || loading : undefined}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap select-none',
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className
      )}
      {...rest}
    >
      {loading ? (
        <Loader2 size={16} className="animate-spin" />
      ) : Icon ? (
        <Icon size={size === 'lg' ? 18 : 16} strokeWidth={2} />
      ) : null}
      {children}
      {IconRight && !loading ? <IconRight size={16} strokeWidth={2} /> : null}
    </Component>
  );
}

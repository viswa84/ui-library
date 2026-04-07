import { Loader2 } from 'lucide-react';

const variants = {
  primary: 'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800 shadow-sm',
  secondary: 'bg-slate-100 text-slate-700 hover:bg-slate-200 active:bg-slate-300 border border-slate-200',
  outline: 'bg-white text-primary-700 border border-primary-600 hover:bg-primary-50 active:bg-primary-100',
  ghost: 'bg-transparent text-slate-600 hover:bg-slate-100 active:bg-slate-200',
  danger: 'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-sm',
  'danger-outline': 'bg-white text-red-600 border border-red-300 hover:bg-red-50',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm',
  warning: 'bg-amber-500 text-white hover:bg-amber-600 shadow-sm',
  dark: 'bg-slate-800 text-white hover:bg-slate-900 shadow-sm',
};

const sizes = {
  xs: 'text-xs px-2 py-1 h-6',
  sm: 'text-xs px-3 py-1.5 h-7',
  md: 'text-sm px-4 py-2 h-8',
  lg: 'text-sm px-5 py-2.5 h-9',
  xl: 'text-base px-6 py-3 h-11',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  iconRight,
  iconOnly = false,
  fullWidth = false,
  className = '',
  children,
  onClick,
  type = 'button',
  title,
}) {
  const base = 'inline-flex items-center justify-center gap-1.5 font-medium rounded-md transition-colors duration-150 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600 disabled:opacity-50 disabled:cursor-not-allowed';
  const variantCls = variants[variant] || variants.primary;
  const sizeCls = iconOnly ? sizes[size].replace(/px-\S+/, 'px-0').replace(/py-\S+/, 'py-0') + ' aspect-square' : sizes[size];

  return (
    <button
      type={type}
      className={`${base} ${variantCls} ${sizeCls} ${fullWidth ? 'w-full' : ''} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
      title={title}
    >
      {loading ? (
        <Loader2 size={14} className="animate-spin" />
      ) : icon ? (
        <span className="flex-shrink-0">{icon}</span>
      ) : null}
      {!iconOnly && children}
      {!loading && iconRight && <span className="flex-shrink-0">{iconRight}</span>}
    </button>
  );
}

const variants = {
  default: 'bg-slate-100 text-slate-700',
  primary: 'bg-primary-100 text-primary-800',
  success: 'bg-emerald-100 text-emerald-800',
  warning: 'bg-amber-100 text-amber-800',
  danger: 'bg-red-100 text-red-800',
  info: 'bg-sky-100 text-sky-800',
  purple: 'bg-purple-100 text-purple-800',
  orange: 'bg-orange-100 text-orange-800',
};

const dotColors = {
  default: 'bg-slate-500',
  primary: 'bg-primary-600',
  success: 'bg-emerald-600',
  warning: 'bg-amber-500',
  danger: 'bg-red-600',
  info: 'bg-sky-500',
  purple: 'bg-purple-600',
  orange: 'bg-orange-500',
};

const sizes = {
  xs: 'text-[10px] px-1.5 py-0.5',
  sm: 'text-xs px-2 py-0.5',
  md: 'text-xs px-2.5 py-1',
};

export function Badge({ variant = 'default', size = 'sm', dot = false, pill = true, children, className = '' }) {
  return (
    <span className={`inline-flex items-center gap-1 font-medium ${variants[variant]} ${sizes[size]} ${pill ? 'rounded-full' : 'rounded'} ${className}`}>
      {dot && <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${dotColors[variant]}`} />}
      {children}
    </span>
  );
}

// Preset status badges for CN module
export function StatusBadge({ status }) {
  const map = {
    'Booked': { variant: 'info', label: 'Booked' },
    'In Transit': { variant: 'warning', label: 'In Transit' },
    'Out for Delivery': { variant: 'purple', label: 'Out for Delivery' },
    'Delivered': { variant: 'success', label: 'Delivered' },
    'Cancelled': { variant: 'danger', label: 'Cancelled' },
    'On Hold': { variant: 'orange', label: 'On Hold' },
    'Pending': { variant: 'default', label: 'Pending' },
  };
  const cfg = map[status] || { variant: 'default', label: status };
  return <Badge variant={cfg.variant} dot>{cfg.label}</Badge>;
}

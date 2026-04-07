import { TrendingUp, TrendingDown } from 'lucide-react';

export function StatCard({ title, value, change, changeLabel, icon, color = 'primary', className = '' }) {
  const colors = {
    primary: { bg: 'bg-primary-50', icon: 'bg-primary-100 text-primary-700', text: 'text-primary-600' },
    blue: { bg: 'bg-blue-50', icon: 'bg-blue-100 text-blue-700', text: 'text-blue-600' },
    amber: { bg: 'bg-amber-50', icon: 'bg-amber-100 text-amber-700', text: 'text-amber-600' },
    red: { bg: 'bg-red-50', icon: 'bg-red-100 text-red-700', text: 'text-red-600' },
    purple: { bg: 'bg-purple-50', icon: 'bg-purple-100 text-purple-700', text: 'text-purple-600' },
  };
  const c = colors[color] || colors.primary;
  const isPositive = change > 0;

  return (
    <div className={`bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow ${className}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">{title}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1.5 leading-none">{value}</p>
          {change !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              {isPositive
                ? <TrendingUp size={12} className="text-emerald-600" />
                : <TrendingDown size={12} className="text-red-500" />
              }
              <span className={`text-xs font-medium ${isPositive ? 'text-emerald-600' : 'text-red-500'}`}>
                {isPositive ? '+' : ''}{change}%
              </span>
              {changeLabel && <span className="text-xs text-slate-400">{changeLabel}</span>}
            </div>
          )}
        </div>
        {icon && (
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${c.icon}`}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

export function InfoCard({ title, value, subtitle, icon, className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-4 hover:shadow-sm transition-shadow ${className}`}>
      {icon && (
        <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center text-primary-700 flex-shrink-0">
          {icon}
        </div>
      )}
      <div>
        <p className="text-xs text-slate-500">{title}</p>
        <p className="text-base font-bold text-slate-900">{value}</p>
        {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}

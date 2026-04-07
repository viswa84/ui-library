import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function FormSection({ title, icon, defaultOpen = true, collapsible = true, children, className = '', headerRight }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className={`bg-white rounded-lg border border-slate-200 ${className}`}>
      <div
        className={`flex items-center justify-between px-4 py-3 bg-slate-50 border-b border-slate-200 transition-colors rounded-t-lg ${collapsible ? 'hover:bg-slate-100' : ''}`}
      >
        <div
          className={`flex items-center gap-2 flex-1 ${collapsible ? 'cursor-pointer' : ''}`}
          onClick={() => collapsible && setOpen(p => !p)}
        >
          {icon && <span className="text-primary-600">{icon}</span>}
          <span className="text-sm font-semibold text-slate-800">{title}</span>
        </div>
        <div className="flex items-center gap-2">
          {headerRight}
          {collapsible && (
            <span
              className="cursor-pointer"
              onClick={() => setOpen(p => !p)}
            >
              <ChevronDown size={16} className={`text-slate-400 transition-transform ${open ? '' : '-rotate-90'}`} />
            </span>
          )}
        </div>
      </div>
      {open && (
        <div className="p-3 fade-in">
          {children}
        </div>
      )}
    </div>
  );
}

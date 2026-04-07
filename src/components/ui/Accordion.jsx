import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export function Accordion({ items = [], multiple = false, defaultOpen = [], className = '' }) {
  const [openItems, setOpenItems] = useState(defaultOpen);

  const toggle = (id) => {
    if (multiple) {
      setOpenItems(p => p.includes(id) ? p.filter(i => i !== id) : [...p, id]);
    } else {
      setOpenItems(p => p.includes(id) ? [] : [id]);
    }
  };

  return (
    <div className={`rounded-lg border border-slate-200 divide-y divide-slate-200 overflow-hidden ${className}`}>
      {items.map(item => {
        const isOpen = openItems.includes(item.id);
        return (
          <div key={item.id}>
            <button
              onClick={() => toggle(item.id)}
              className="w-full flex items-center justify-between px-4 py-3 text-left bg-white hover:bg-slate-50 transition-colors"
            >
              <span className="flex items-center gap-2">
                {item.icon && <span className="text-slate-500">{item.icon}</span>}
                <span className="text-sm font-medium text-slate-800">{item.title}</span>
                {item.badge && (
                  <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{item.badge}</span>
                )}
              </span>
              <ChevronDown size={16} className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            {isOpen && (
              <div className="px-4 py-3 bg-white border-t border-slate-100 text-sm text-slate-600 fade-in">
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

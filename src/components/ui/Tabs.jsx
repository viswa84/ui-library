import { useState } from 'react';

// Horizontal tabs
export function Tabs({ tabs = [], defaultTab, className = '', variant = 'underline' }) {
  const [active, setActive] = useState(defaultTab ?? tabs[0]?.id);

  const styles = {
    underline: {
      wrapper: 'border-b border-slate-200',
      tab: (a) => `px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px cursor-pointer ${a ? 'border-primary-600 text-primary-700' : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}`,
    },
    pill: {
      wrapper: 'bg-slate-100 p-1 rounded-lg inline-flex',
      tab: (a) => `px-4 py-1.5 text-sm font-medium rounded-md transition-all cursor-pointer ${a ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`,
    },
    card: {
      wrapper: 'flex gap-1',
      tab: (a) => `px-4 py-2 text-sm font-medium rounded-t-md border border-b-0 transition-colors cursor-pointer ${a ? 'bg-white border-slate-200 text-slate-900' : 'bg-slate-50 border-transparent text-slate-500 hover:bg-slate-100'}`,
    },
  };

  const s = styles[variant] || styles.underline;
  const activeTab = tabs.find(t => t.id === active);

  return (
    <div className={className}>
      <div className={`flex ${s.wrapper}`}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id)}
            className={`${s.tab(active === tab.id)} flex items-center gap-1.5`}
          >
            {tab.icon && <span className="text-base">{tab.icon}</span>}
            {tab.label}
            {tab.badge != null && (
              <span className={`text-xs px-1.5 py-0.5 rounded-full ${active === tab.id ? 'bg-primary-100 text-primary-700' : 'bg-slate-200 text-slate-600'}`}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>
      {activeTab?.content && (
        <div className="pt-4 fade-in">{activeTab.content}</div>
      )}
    </div>
  );
}

// Vertical tabs
export function VerticalTabs({ tabs = [], defaultTab, className = '' }) {
  const [active, setActive] = useState(defaultTab ?? tabs[0]?.id);
  const activeTab = tabs.find(t => t.id === active);

  return (
    <div className={`flex gap-4 ${className}`}>
      <div className="flex flex-col gap-0.5 w-40 flex-shrink-0 border-r border-slate-200 pr-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActive(tab.id)}
            className={`text-left px-3 py-2 text-sm rounded-md transition-colors flex items-center gap-2 ${active === tab.id ? 'bg-primary-50 text-primary-700 font-medium' : 'text-slate-600 hover:bg-slate-100'}`}
          >
            {tab.icon && <span>{tab.icon}</span>}
            {tab.label}
          </button>
        ))}
      </div>
      <div className="flex-1 fade-in">{activeTab?.content}</div>
    </div>
  );
}

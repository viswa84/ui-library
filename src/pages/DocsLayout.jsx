import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Menu, X } from 'lucide-react';

const navItems = [
  { path: '/', label: 'Overview' },
  { path: '/buttons', label: 'Buttons' },
  { path: '/inputs', label: 'Inputs' },
  { path: '/dropdowns', label: 'Dropdowns & Select' },
  { path: '/tables', label: 'Tables' },
  { path: '/modals', label: 'Modals' },
  { path: '/forms', label: 'Forms' },
  { path: '/cards', label: 'Cards & Stats' },
  { path: '/file-upload', label: 'File Upload' },
  { path: '/toasts', label: 'Toast & Alerts' },
  { path: '/tabs', label: 'Tabs & Accordion' },
  { divider: true, label: 'Pages' },
  { path: '/login', label: 'Login Page' },
  { path: '/sales-bill', label: 'Sales Bill Page' },
  { path: '/purchase-bill', label: 'Purchase Bill Page' },
  { path: '/cn-list', label: 'CN List Page' },
];

export function DocsLayout({ title, description, children }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top header */}
      <header className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-slate-200 z-50 flex items-center px-6 gap-4">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-7 h-7 bg-primary-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-bold">HT</span>
          </div>
          <span className="text-sm font-bold text-slate-900">ERP UI Library</span>
        </Link>
        <span className="text-slate-300">·</span>
        <span className="text-xs text-slate-500">React + Vite + Tailwind v4</span>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded-full font-medium">v1.0.0</span>
          <button onClick={() => setMobileOpen(p => !p)} className="lg:hidden p-1.5 rounded hover:bg-slate-100">
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      <div className="flex flex-1 pt-14">
        {/* Sidebar nav */}
        <aside className={`fixed left-0 top-14 bottom-0 w-56 bg-white border-r border-slate-200 z-40 overflow-y-auto transition-transform lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
          <nav className="py-4 px-3">
            <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest px-3 mb-2">Components</p>
            {navItems.map((item, i) => {
              if (item.divider) return (
                <div key={i} className="mt-4 mb-2">
                  <p className="text-[10px] font-bold uppercase text-slate-400 tracking-widest px-3">{item.label}</p>
                </div>
              );
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors mb-0.5 ${active ? 'bg-primary-50 text-primary-700 font-medium' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'}`}
                >
                  {item.label}
                  {active && <ChevronRight size={14} className="text-primary-500" />}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 lg:ml-56 min-h-screen">
          {/* Page header */}
          {title && (
            <div className="px-8 py-8 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
              <div className="max-w-4xl">
                <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
                {description && <p className="text-sm text-slate-500 mt-1.5 max-w-xl">{description}</p>}
              </div>
            </div>
          )}
          <div className="px-8 py-8 max-w-5xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

// Section wrapper for each example group
export function Section({ title, description, children }) {
  return (
    <div className="mb-10">
      <h2 className="text-base font-semibold text-slate-900 mb-1">{title}</h2>
      {description && <p className="text-xs text-slate-500 mb-4">{description}</p>}
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

// Preview + code block wrapper
export function Preview({ children, label }) {
  return (
    <div>
      {label && <p className="text-xs font-medium text-slate-500 mb-3">{label}</p>}
      {children}
    </div>
  );
}

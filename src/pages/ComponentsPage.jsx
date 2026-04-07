import { Link } from 'react-router-dom';
import {
  MousePointerClick, TextCursorInput, ChevronDown, Table2, Square,
  LayoutTemplate, CreditCard, Upload, Bell, PanelTop, Layers, Truck, ReceiptText, ShoppingCart, LogIn
} from 'lucide-react';
import { DocsLayout } from './DocsLayout';

const components = [
  {
    path: '/buttons', icon: MousePointerClick, title: 'Buttons',
    desc: 'Primary, secondary, outline, ghost, danger, success variants with sizes and states.',
    count: '7 variants · 5 sizes · loading state',
    color: 'bg-blue-50 text-blue-600',
  },
  {
    path: '/inputs', icon: TextCursorInput, title: 'Inputs',
    desc: 'Text, number, email, password, textarea with states, icons, prefix/suffix.',
    count: '10+ types · all states',
    color: 'bg-violet-50 text-violet-600',
  },
  {
    path: '/dropdowns', icon: ChevronDown, title: 'Dropdowns & Select',
    desc: 'Single select, multi-select with chips, multi-column searchable table overlay.',
    count: 'Single · Multi · Multi-column',
    color: 'bg-cyan-50 text-cyan-600',
  },
  {
    path: '/tables', icon: Table2, title: 'Tables',
    desc: 'Data table with sort, column filters, row selection, expandable rows, skeleton.',
    count: 'Sort · Filter · Select · Expand',
    color: 'bg-emerald-50 text-emerald-600',
  },
  {
    path: '/modals', icon: Square, title: 'Modals',
    desc: 'Confirmation, form, ERP add/edit dialogs, large with table, full-screen, tabs inside.',
    count: 'sm · md · lg · xl · fullscreen',
    color: 'bg-rose-50 text-rose-600',
  },
  {
    path: '/forms', icon: LayoutTemplate, title: 'Forms',
    desc: 'Vertical, horizontal, multi-section master forms, document panels, and modal form examples.',
    count: 'Page layouts · modal examples',
    color: 'bg-amber-50 text-amber-600',
  },
  {
    path: '/cards', icon: CreditCard, title: 'Cards & Stats',
    desc: 'KPI stat cards with trends, info cards, clickable cards, skeleton loading.',
    count: 'KPI · Info · Clickable · Skeleton',
    color: 'bg-pink-50 text-pink-600',
  },
  {
    path: '/file-upload', icon: Upload, title: 'File Upload',
    desc: 'Drag-and-drop zone, file list with progress, image preview, document rows.',
    count: 'Drop zone · Progress · Preview',
    color: 'bg-teal-50 text-teal-600',
  },
  {
    path: '/toasts', icon: Bell, title: 'Toast & Alerts',
    desc: 'Toast notifications and alert banners in success, error, warning, info types.',
    count: '4 types · 4 positions',
    color: 'bg-orange-50 text-orange-600',
  },
  {
    path: '/tabs', icon: PanelTop, title: 'Tabs & Accordion',
    desc: 'Horizontal tabs (3 styles), vertical tabs, accordion with multiple modes.',
    count: 'Underline · Pill · Card · Accordion',
    color: 'bg-indigo-50 text-indigo-600',
  },
  {
    path: '/login', icon: LogIn, title: 'Login Page',
    desc: 'Standalone mock login page with a fresh warm-teal theme, product-style hero, and validation states.',
    count: 'Full page - auth mock',
    color: 'bg-teal-50 text-teal-700',
    featured: true,
  },
  {
    path: '/sales-bill', icon: ReceiptText, title: 'Sales Bill Page',
    desc: 'Mock sales bill list page with add button, modal form, item rows, and tax summary.',
    count: 'Full page · form modal',
    color: 'bg-emerald-50 text-emerald-700',
    featured: true,
  },
  {
    path: '/purchase-bill', icon: ShoppingCart, title: 'Purchase Bill Page',
    desc: 'Mock purchase bill page using the same design system and item-level billing workflow.',
    count: 'Full page · form modal',
    color: 'bg-amber-50 text-amber-700',
    featured: true,
  },
  {
    path: '/cn-list', icon: Truck, title: 'CN List Page',
    desc: 'Full Consignment Note list page — navbar, sidebar, toolbar, data table.',
    count: 'Full page · 20 seeded rows',
    color: 'bg-primary-50 text-primary-700',
    featured: true,
  },
];

export default function ComponentsPage() {
  return (
    <DocsLayout>
      {/* Hero */}
      <div className="mb-10">
        <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-8 text-white mb-8">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center flex-shrink-0">
              <Layers size={28} className="text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">ERP UI Library</h1>
              <p className="text-primary-100 mt-1.5 text-sm max-w-lg">
                A complete, production-ready component library for the Headtler ERP system. Built with React, Vite, and Tailwind CSS v4. All components are reusable, seeded with realistic data, and fully interactive.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                {['React 18', 'Vite 6', 'Tailwind v4', 'Lucide Icons', 'Inter Font'].map(t => (
                  <span key={t} className="text-xs bg-white/20 px-3 py-1 rounded-full">{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Components', value: '25+' },
            { label: 'Pages', value: '12' },
            { label: 'Seeded Rows', value: '25' },
            { label: 'Primary Color', value: 'Emerald' },
          ].map(s => (
            <div key={s.label} className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
              <p className="text-xl font-bold text-slate-900">{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Component grid */}
      <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-4">All Components</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {components.map(c => {
          const Icon = c.icon;
          return (
            <Link
              key={c.path}
              to={c.path}
              className={`group p-5 rounded-xl border transition-all hover:shadow-md hover:-translate-y-0.5 ${c.featured ? 'border-primary-200 bg-primary-50/50' : 'border-slate-200 bg-white'}`}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${c.color}`}>
                  <Icon size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 group-hover:text-primary-700 transition-colors">{c.title}</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">{c.count}</p>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">{c.desc}</p>
              <span className="text-xs text-primary-600 font-medium mt-3 inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                View examples <span>→</span>
              </span>
            </Link>
          );
        })}
      </div>
    </DocsLayout>
  );
}

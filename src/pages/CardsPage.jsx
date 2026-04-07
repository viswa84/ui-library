import { Truck, Package, CheckCircle, IndianRupee, Users, Route, BarChart2, Clock } from 'lucide-react';
import { StatCard, InfoCard } from '../components/data-display/StatCard';
import { DocsLayout, Section } from './DocsLayout';

export default function CardsPage() {
  return (
    <DocsLayout title="Cards & Stats" description="KPI stat cards, info cards, and card layouts used on dashboard and list pages.">

      <Section title="KPI Stat Cards (Dashboard Style)">
        <div className="grid grid-cols-4 gap-4">
          <StatCard title="Total CNs Today" value="48" change={12} changeLabel="vs yesterday" icon={<Truck size={20} />} color="primary" />
          <StatCard title="In Transit" value="127" change={5} changeLabel="vs last week" icon={<Package size={20} />} color="amber" />
          <StatCard title="Delivered Today" value="32" change={8} changeLabel="vs yesterday" icon={<CheckCircle size={20} />} color="purple" />
          <StatCard title="Revenue (MTD)" value="₹4.2L" change={-3} changeLabel="vs last month" icon={<IndianRupee size={20} />} color="blue" />
        </div>
      </Section>

      <Section title="Info Cards">
        <div className="grid grid-cols-4 gap-3">
          <InfoCard title="Active Drivers" value="24" subtitle="3 on leave today" icon={<Users size={16} />} />
          <InfoCard title="Active Routes" value="18" subtitle="Mumbai · Delhi · Pune" icon={<Route size={16} />} />
          <InfoCard title="Pending Invoices" value="₹8.4L" subtitle="42 invoices due" icon={<BarChart2 size={16} />} />
          <InfoCard title="Avg Delivery Time" value="2.4 days" subtitle="Last 30 days" icon={<Clock size={16} />} />
        </div>
      </Section>

      <Section title="Clickable Cards">
        <div className="grid grid-cols-3 gap-4">
          {[
            { title: 'Consignment Notes', desc: 'Manage and track all LR records', color: 'border-primary-200 hover:border-primary-400 hover:bg-primary-50', icon: '🚚', count: '1,284' },
            { title: 'Invoices', desc: 'View and generate billing invoices', color: 'border-blue-200 hover:border-blue-400 hover:bg-blue-50', icon: '📄', count: '892' },
            { title: 'Delivery Runs', desc: 'Track DRS and delivery routes', color: 'border-amber-200 hover:border-amber-400 hover:bg-amber-50', icon: '📦', count: '256' },
          ].map(c => (
            <button key={c.title} className={`text-left p-5 rounded-xl border-2 transition-all hover:shadow-md ${c.color}`}>
              <div className="text-3xl mb-3">{c.icon}</div>
              <h3 className="text-sm font-bold text-slate-900">{c.title}</h3>
              <p className="text-xs text-slate-500 mt-1">{c.desc}</p>
              <p className="text-xl font-bold text-slate-800 mt-3">{c.count}</p>
              <p className="text-xs text-slate-400">total records</p>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Card with Header / Body / Footer">
        <div className="max-w-sm">
          <div className="rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="bg-primary-600 text-white px-4 py-3 flex items-center justify-between">
              <span className="text-sm font-semibold">CN #HT-2847</span>
              <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">In Transit</span>
            </div>
            <div className="p-4 space-y-2">
              {[['From','Mumbai'],['To','Delhi'],['Consignor','Reliance Industries'],['Weight','245.5 kg'],['Freight','₹8,400']].map(([l,v]) => (
                <div key={l} className="flex justify-between text-xs">
                  <span className="text-slate-500">{l}</span>
                  <span className="text-slate-800 font-medium">{v}</span>
                </div>
              ))}
            </div>
            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button className="text-xs px-3 py-1.5 rounded bg-white border border-slate-200 text-slate-700 hover:bg-slate-100">View</button>
              <button className="text-xs px-3 py-1.5 rounded bg-primary-600 text-white hover:bg-primary-700">Edit</button>
            </div>
          </div>
        </div>
      </Section>

      <Section title="Loading Skeleton Cards">
        <div className="grid grid-cols-4 gap-4">
          {Array.from({length: 4}).map((_,i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="h-2.5 skeleton rounded w-2/3" />
                  <div className="h-7 skeleton rounded w-3/4 mt-3" />
                  <div className="h-2 skeleton rounded w-1/2 mt-3" />
                </div>
                <div className="w-12 h-12 skeleton rounded-xl flex-shrink-0" />
              </div>
            </div>
          ))}
        </div>
      </Section>

    </DocsLayout>
  );
}

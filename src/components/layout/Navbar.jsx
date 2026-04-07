import { useState } from 'react';
import { Bell, ChevronDown, Search, Settings, LogOut, User, Building2 } from 'lucide-react';

export function Navbar() {
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-slate-200 z-50 flex items-center px-4 gap-4">
      {/* Logo */}
      <div className="flex items-center gap-2.5 w-[220px] flex-shrink-0">
        <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <span className="text-white text-xs font-bold">HT</span>
        </div>
        <div className="leading-none">
          <p className="text-sm font-bold text-slate-900">Headtler</p>
          <p className="text-[10px] text-slate-400">ERP System</p>
        </div>
      </div>

      {/* Company + Branch selectors */}
      <div className="flex items-center gap-2 flex-shrink-0">
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 transition-colors text-xs text-slate-700">
          <Building2 size={13} className="text-slate-400" />
          <span className="font-medium">Headtler Logistics</span>
          <ChevronDown size={11} className="text-slate-400" />
        </button>
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 transition-colors text-xs text-slate-700">
          <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
          <span>Mumbai HO</span>
          <ChevronDown size={11} className="text-slate-400" />
        </button>
        <div className="text-xs text-slate-500 px-2 py-1.5 rounded-md bg-slate-50 border border-slate-200">
          FY 2025-26
        </div>
      </div>

      {/* Global search */}
      <div className="flex-1 max-w-xs">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:border-primary-400 transition-all cursor-text">
          <Search size={13} className="text-slate-400 flex-shrink-0" />
          <span className="text-xs text-slate-400 flex-1">Search anything...</span>
          <kbd className="text-[10px] text-slate-300 bg-white border border-slate-200 px-1.5 py-0.5 rounded hidden sm:block">⌘K</kbd>
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => { setNotifOpen(p => !p); setProfileOpen(false); }}
            className="relative w-8 h-8 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors text-slate-500"
          >
            <Bell size={16} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white" />
          </button>
          {notifOpen && (
            <div className="absolute right-0 top-10 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 fade-in">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">Notifications</span>
                <button className="text-xs text-primary-600 hover:underline">Mark all read</button>
              </div>
              <div className="py-1 max-h-72 overflow-y-auto">
                {[
                  { title: 'CN #HT-2847 delivered', time: '5m ago', unread: true },
                  { title: 'Invoice INV-1042 overdue', time: '1h ago', unread: true },
                  { title: 'DRS #DRS-221 completed', time: '3h ago', unread: false },
                  { title: 'New party Reliance Ltd added', time: 'Yesterday', unread: false },
                ].map((n, i) => (
                  <div key={i} className={`px-4 py-3 hover:bg-slate-50 cursor-pointer ${n.unread ? 'bg-primary-50/40' : ''}`}>
                    <div className="flex items-start gap-2">
                      {n.unread && <span className="w-1.5 h-1.5 rounded-full bg-primary-600 mt-1.5 flex-shrink-0" />}
                      <div className={n.unread ? '' : 'ml-3.5'}>
                        <p className="text-xs font-medium text-slate-800">{n.title}</p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{n.time}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => { setProfileOpen(p => !p); setNotifOpen(false); }}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-primary-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              VS
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-semibold text-slate-900 leading-none">Viswa</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Admin</p>
            </div>
            <ChevronDown size={12} className="text-slate-400" />
          </button>
          {profileOpen && (
            <div className="absolute right-0 top-11 w-52 bg-white border border-slate-200 rounded-xl shadow-xl z-50 fade-in">
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="text-sm font-semibold text-slate-900">Viswa S</p>
                <p className="text-xs text-slate-400">viswa@headtler.com</p>
              </div>
              <div className="py-1">
                {[
                  { icon: <User size={14} />, label: 'My Profile' },
                  { icon: <Settings size={14} />, label: 'Settings' },
                ].map((item, i) => (
                  <button key={i} className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                    <span className="text-slate-400">{item.icon}</span>
                    {item.label}
                  </button>
                ))}
                <div className="border-t border-slate-100 mt-1 pt-1">
                  <button className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors">
                    <LogOut size={14} />
                    Sign Out
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

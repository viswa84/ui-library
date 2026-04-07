import { useState } from 'react';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';

export function PageLayout({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const sideWidth = collapsed ? 60 : 240;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(p => !p)} />
      <main
        className="pt-14 min-h-screen transition-all duration-200"
        style={{ marginLeft: sideWidth }}
      >
        {children}
      </main>
    </div>
  );
}

import { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight, PanelLeftClose, PanelLeft } from 'lucide-react';
import { sidebarMenu } from '../../data/sidebarMenu';

export function Sidebar({ collapsed, onToggle }) {
  const [expanded, setExpanded] = useState(['operations']);
  const location = useLocation();

  const toggleExpand = (id) => {
    setExpanded(p => p.includes(id) ? p.filter(i => i !== id) : [...p, id]);
  };

  const isChildActive = (item) => {
    return item.children?.some(c => location.pathname === c.path);
  };

  return (
    <aside
      className="fixed left-0 top-14 bottom-0 bg-slate-900 text-white flex flex-col transition-all duration-200 z-40 overflow-hidden"
      style={{ width: collapsed ? 60 : 240 }}
    >
      {/* Menu items */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-2">
        {sidebarMenu.map(item => {
          const Icon = item.icon;
          const hasChildren = item.children?.length > 0;
          const isExpanded = expanded.includes(item.id);
          const isActive = item.path ? location.pathname === item.path : isChildActive(item);

          if (!hasChildren) {
            return (
              <NavLink
                key={item.id}
                to={item.path || '/'}
                className={({ isActive: a }) =>
                  `flex items-center gap-3 px-3 py-2.5 mx-1 my-0.5 rounded-md transition-colors cursor-pointer group ${a ? 'bg-primary-700 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`
                }
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} className="flex-shrink-0" />
                {!collapsed && <span className="text-sm font-medium truncate">{item.label}</span>}
              </NavLink>
            );
          }

          return (
            <div key={item.id}>
              <button
                onClick={() => { if (!collapsed) toggleExpand(item.id); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 mx-1 my-0.5 rounded-md transition-colors ${isActive ? 'bg-slate-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'}`}
                style={{ width: collapsed ? 48 : 'calc(100% - 8px)' }}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} className="flex-shrink-0" />
                {!collapsed && (
                  <>
                    <span className="flex-1 text-sm font-medium text-left truncate">{item.label}</span>
                    <ChevronDown size={14} className={`text-slate-400 flex-shrink-0 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  </>
                )}
              </button>
              {!collapsed && isExpanded && (
                <div className="ml-4 mr-1 mb-1 border-l border-slate-700 pl-3">
                  {item.children.map(child => (
                    <NavLink
                      key={child.id}
                      to={child.path}
                      className={({ isActive: a }) =>
                        `flex items-center gap-2 px-2 py-2 rounded-md text-xs transition-colors ${a ? 'text-primary-400 font-medium' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`
                      }
                    >
                      <ChevronRight size={10} className="flex-shrink-0" />
                      {child.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="border-t border-slate-700 p-2">
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors text-xs"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeft size={18} /> : (
            <>
              <PanelLeftClose size={16} />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

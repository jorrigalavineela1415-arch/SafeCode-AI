import {
  BarChart3,
  Bot,
  BrainCircuit,
  Code2,
  FileText,
  FolderKanban,
  History,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Settings,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { NAV_SECTIONS } from '../../data/platform';
import { cn } from '../../utils/format';
import Logo from '../ui/Logo';

const ICONS = {
  LayoutDashboard,
  FolderKanban,
  Code2,
  ShieldCheck,
  BrainCircuit,
  Lightbulb,
  Bot,
  History,
  BarChart3,
  FileText,
  User,
  Settings,
  LogOut,
};

export default function Sidebar({ collapsed = false, onLogout, onCloseMobile, inDrawer = false }) {
  const isCollapsed = collapsed && !inDrawer;

  return (
    <aside className="flex h-full flex-col bg-white border-r border-slate-200">
      <div
        className={cn(
          'h-16 shrink-0 flex items-center border-b border-slate-100',
          isCollapsed ? 'justify-center px-2' : 'justify-between px-5'
        )}
      >
        <NavLink to="/" className="flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 rounded-lg" title="SafeCode AI home">
          <Logo compact={isCollapsed} />
        </NavLink>
        {inDrawer ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="h-8 w-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center"
          >
            <X size={18} />
          </button>
        ) : null}
      </div>

      <nav
        className={cn(
          'flex-1 min-h-0 py-4 space-y-5',
          isCollapsed ? 'px-3 overflow-visible' : 'px-3 overflow-y-auto'
        )}
        aria-label="Main navigation"
      >
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            {isCollapsed ? (
              <div className="mx-2 mb-2 border-t border-slate-100" aria-hidden="true" />
            ) : (
              <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {section.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = ICONS[item.icon] || LayoutDashboard;

                if (item.action === 'logout') {
                  return (
                    <li key={item.label} className="relative group">
                      <button
                        type="button"
                        onClick={onLogout}
                        className={cn(
                          'relative w-full flex items-center rounded-lg py-2 text-sm font-medium text-slate-600 hover:bg-red-50 hover:text-red-700 transition-colors',
                          isCollapsed ? 'justify-center px-0' : 'gap-3 px-3'
                        )}
                      >
                        <Icon size={18} className="shrink-0" />
                        {!isCollapsed ? <span className="truncate">{item.label}</span> : null}
                      </button>
                      {isCollapsed ? <Tooltip label={item.label} /> : null}
                    </li>
                  );
                }

                return (
                  <li key={item.to} className="relative group">
                    <NavLink
                      to={item.to}
                      end={item.end}
                      onClick={onCloseMobile}
                      className={({ isActive }) =>
                        cn(
                          'relative flex items-center rounded-lg py-2 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40',
                          isCollapsed ? 'justify-center px-0' : 'gap-3 px-3',
                          isActive
                            ? 'bg-blue-50 text-blue-700'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        )
                      }
                    >
                      {({ isActive }) => (
                        <>
                          {isActive ? (
                            <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r-full bg-blue-600" />
                          ) : null}
                          <Icon size={18} className={cn('shrink-0', isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600')} />
                          {!isCollapsed ? <span className="truncate">{item.label}</span> : null}
                        </>
                      )}
                    </NavLink>
                    {isCollapsed ? <Tooltip label={item.label} /> : null}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className={cn('shrink-0 border-t border-slate-100', isCollapsed ? 'px-3 py-3' : 'p-4')}>
        {isCollapsed ? (
          <p className="text-center text-[10px] font-medium text-slate-400">v1.0</p>
        ) : (
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <p className="text-xs font-semibold text-slate-700">Demo workspace</p>
            </div>
            <p className="text-[11px] text-slate-500 mt-1 leading-4">
              Simulated data stored in your browser. v1.0 prototype.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}

function Tooltip({ label }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute left-[calc(100%+12px)] top-1/2 z-50 -translate-y-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
    >
      {label}
    </span>
  );
}

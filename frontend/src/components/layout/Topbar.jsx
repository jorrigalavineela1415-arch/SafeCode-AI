import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  Code2,
  FileText,
  FolderKanban,
  Lightbulb,
  LogOut,
  Menu,
  Search,
  Settings,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { SEVERITY_META } from '../../data/files';
import { NAV_SECTIONS } from '../../data/platform';
import { useClickOutside } from '../../hooks/useClickOutside';
import { cn, initials, timeAgo } from '../../utils/format';

const PAGE_TITLES = [
  ['/app/projects', 'Projects'],
  ['/app/review', 'Code Review'],
  ['/app/security', 'Security Scanner'],
  ['/app/ai-brain', 'EGF AI Brain Center'],
  ['/app/memory', 'Hindsight Memory Center'],
  ['/app/assistant', 'AI Assistant'],
  ['/app/history', 'Review History'],
  ['/app/analytics', 'Analytics'],
  ['/app/reports', 'Reports'],
  ['/app/profile', 'Profile'],
  ['/app/settings', 'Settings'],
  ['/app', 'Overview'],
];

const NOTIFICATION_TONES = {
  danger: 'bg-red-500',
  warning: 'bg-amber-500',
  info: 'bg-blue-500',
};

export default function Topbar({ onOpenMobile, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    profile,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    projects,
    findings,
    memories,
  } = useApp();

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const mobileInputRef = useRef(null);
  const bellRef = useRef(null);
  const profileRef = useRef(null);

  useClickOutside(searchRef, () => setSearchOpen(false), searchOpen);
  useClickOutside(bellRef, () => setBellOpen(false), bellOpen);
  useClickOutside(profileRef, () => setProfileOpen(false), profileOpen);

  const pageTitle = useMemo(() => {
    const match = PAGE_TITLES.find(([prefix]) =>
      prefix === '/app' ? location.pathname === '/app' : location.pathname.startsWith(prefix)
    );
    return match ? match[1] : 'Overview';
  }, [location.pathname]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { pages: [], projects: [], findings: [], memories: [] };
    const pageItems = NAV_SECTIONS.flatMap((section) => section.items).filter((item) => !item.action);
    return {
      pages: pageItems.filter((item) => item.label.toLowerCase().includes(q)).slice(0, 4),
      projects: projects
        .filter((p) => (p.name + ' ' + p.language + ' ' + p.repo + ' ' + p.status).toLowerCase().includes(q))
        .slice(0, 4),
      findings: findings
        .filter((f) => (f.title + ' ' + f.fileId + ' ' + f.category + ' ' + f.cwe + ' ' + f.id).toLowerCase().includes(q))
        .slice(0, 5),
      memories: memories
        .filter((m) => (m.title + ' ' + m.id + ' ' + (m.tags || []).join(' ') + ' ' + m.projectName).toLowerCase().includes(q))
        .slice(0, 3),
    };
  }, [query, projects, findings, memories]);

  const closeSearch = () => {
    setSearchOpen(false);
    setQuery('');
    setMobileSearch(false);
  };

  const go = (to) => {
    closeSearch();
    navigate(to);
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      const target = event.target;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        inputRef.current?.focus();
        setSearchOpen(true);
      } else if (event.key === '/' && !typing) {
        event.preventDefault();
        inputRef.current?.focus();
        setSearchOpen(true);
      } else if (event.key === 'Escape') {
        setSearchOpen(false);
        setBellOpen(false);
        setProfileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (mobileSearch) {
      const timer = setTimeout(() => mobileInputRef.current?.focus(), 30);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [mobileSearch]);

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
      <div className="h-16 px-4 sm:px-6 lg:px-8 flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open navigation"
          className="lg:hidden h-9 w-9 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center"
        >
          <Menu size={18} />
        </button>

        <div className="min-w-0 flex-1 lg:flex-none">
          <p className="hidden sm:block text-[11px] font-medium text-slate-400 leading-4">SafeCode AI · Demo workspace</p>
          <h1 className="text-base font-semibold text-slate-900 leading-6 truncate">{pageTitle}</h1>
        </div>

        <div className="hidden md:block flex-1 max-w-md lg:ml-6">
          <div ref={searchRef} className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              placeholder="Search projects, findings, pages…"
              aria-label="Global search"
              className="w-full h-9 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-16 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-500/15"
            />
            <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 hidden lg:inline-flex items-center rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 pointer-events-none">
              Ctrl K
            </kbd>
            {searchOpen && query.trim() ? (
              <SearchResults results={results} query={query.trim()} projects={projects} onNavigate={go} />
            ) : null}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 ml-auto">
          <button
            type="button"
            onClick={() => setMobileSearch((value) => !value)}
            aria-label="Search"
            className="md:hidden h-9 w-9 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 flex items-center justify-center"
          >
            {mobileSearch ? <X size={18} /> : <Search size={18} />}
          </button>

          {/* Notifications */}
          <div ref={bellRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setBellOpen((value) => !value);
                setProfileOpen(false);
              }}
              aria-label={'Notifications' + (unreadCount ? ' (' + unreadCount + ' unread)' : '')}
              className={cn(
                'relative h-9 w-9 rounded-lg flex items-center justify-center transition-colors',
                bellOpen ? 'bg-slate-100 text-slate-900' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              )}
            >
              <Bell size={18} />
              {unreadCount > 0 ? (
                <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-600 text-white text-[10px] font-semibold leading-4 text-center">
                  {unreadCount}
                </span>
              ) : null}
            </button>

            {bellOpen ? (
              <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-[370px] max-w-[370px] rounded-xl border border-slate-200 bg-white shadow-lift animate-fade-in overflow-hidden">
                <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-slate-100">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Notifications</p>
                    <p className="text-[11px] text-slate-500">{unreadCount ? unreadCount + ' unread' : 'You are all caught up'}</p>
                  </div>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    disabled={unreadCount === 0}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 disabled:text-slate-300 disabled:cursor-not-allowed"
                  >
                    <CheckCheck size={14} />
                    Mark all as read
                  </button>
                </div>
                <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-50">
                  {notifications.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(item.id);
                        setBellOpen(false);
                        if (item.to) navigate(item.to);
                      }}
                      className={cn(
                        'w-full text-left px-4 py-3 flex items-start gap-3 transition-colors hover:bg-slate-50',
                        !item.read && 'bg-blue-50/50'
                      )}
                    >
                      <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', NOTIFICATION_TONES[item.tone] || 'bg-blue-500')} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className={cn('text-[13px] leading-5', item.read ? 'font-medium text-slate-700' : 'font-semibold text-slate-900')}>
                            {item.title}
                          </span>
                          {!item.read ? <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-600" /> : null}
                        </span>
                        <span className="block text-xs text-slate-500 leading-5 mt-0.5">{item.body}</span>
                        <span className="block text-[11px] text-slate-400 mt-1">{timeAgo(item.time)}</span>
                      </span>
                    </button>
                  ))}
                </div>
                <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/60">
                  <p className="text-[11px] text-slate-400">Notifications are simulated demo activity.</p>
                </div>
              </div>
            ) : null}
          </div>

          {/* Profile menu */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((value) => !value);
                setBellOpen(false);
              }}
              aria-label="Open profile menu"
              aria-expanded={profileOpen}
              className={cn(
                'flex items-center gap-2 rounded-lg p-1 pr-1.5 transition-colors',
                profileOpen ? 'bg-slate-100' : 'hover:bg-slate-100'
              )}
            >
              <span className="h-8 w-8 rounded-full bg-blue-600 text-white text-xs font-semibold flex items-center justify-center">
                {initials(profile.name)}
              </span>
              <ChevronDown size={14} className="text-slate-400 hidden sm:block" />
            </button>

            {profileOpen ? (
              <div className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 bg-white shadow-lift animate-fade-in overflow-hidden">
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-sm font-semibold text-slate-900 truncate">{profile.name}</p>
                  <p className="text-xs text-slate-500 truncate">{profile.email}</p>
                </div>
                <div className="p-1.5">
                  <MenuItem icon={User} label="Profile" onClick={() => { setProfileOpen(false); navigate('/app/profile'); }} />
                  <MenuItem icon={Settings} label="Settings" onClick={() => { setProfileOpen(false); navigate('/app/settings'); }} />
                </div>
                <div className="p-1.5 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      onLogout?.();
                    }}
                    className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-red-700 hover:bg-red-50 transition-colors"
                  >
                    <LogOut size={16} />
                    Logout
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {mobileSearch ? (
        <div className="md:hidden px-4 pb-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              ref={mobileInputRef}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search projects, findings, pages…"
              aria-label="Search"
              className="w-full h-10 rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 outline-none focus:bg-white focus:border-blue-400 focus:ring-2 focus:ring-blue-500/15"
            />
            {query.trim() ? (
              <SearchResults
                results={results}
                query={query.trim()}
                projects={projects}
                onNavigate={go}
                className="left-0 right-0"
              />
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}

function MenuItem({ icon: Icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
    >
      <Icon size={16} className="text-slate-400" />
      {label}
    </button>
  );
}

function SearchResults({ results, query, projects, onNavigate, className }) {
  const total = results.pages.length + results.projects.length + results.findings.length + results.memories.length;
  return (
    <div
      className={cn(
        'absolute left-0 right-0 top-full mt-2 z-50 rounded-xl border border-slate-200 bg-white shadow-lift overflow-hidden animate-fade-in',
        className
      )}
    >
      <div className="max-h-[65vh] overflow-y-auto p-2">
        {total === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-slate-500">
            No matches for “{query}”. Try “SQL”, “AuthShield” or “memory”.
          </p>
        ) : null}

        {results.pages.length ? (
          <ResultGroup title="Pages">
            {results.pages.map((item) => (
              <ResultRow key={item.to} icon={FileText} title={item.label} subtitle="Workspace page" onClick={() => onNavigate(item.to)} />
            ))}
          </ResultGroup>
        ) : null}

        {results.projects.length ? (
          <ResultGroup title="Projects">
            {results.projects.map((project) => (
              <ResultRow
                key={project.id}
                icon={FolderKanban}
                title={project.name}
                subtitle={project.language + ' · ' + project.status}
                onClick={() => onNavigate('/app/projects?open=' + project.id)}
              />
            ))}
          </ResultGroup>
        ) : null}

        {results.findings.length ? (
          <ResultGroup title="Findings">
            {results.findings.map((finding) => {
              const project = projects.find((p) => p.id === finding.projectId);
              const meta = SEVERITY_META[finding.severity] || SEVERITY_META.low;
              return (
                <button
                  key={finding.id}
                  type="button"
                  onClick={() =>
                    onNavigate(
                      '/app/review?project=' +
                        finding.projectId +
                        '&file=' +
                        encodeURIComponent(finding.fileId) +
                        '&finding=' +
                        finding.id
                    )
                  }
                  className="w-full flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-slate-50 transition-colors"
                >
                  <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', meta.dot)} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-slate-800 truncate">{finding.title}</span>
                    <span className="block text-xs text-slate-500 truncate">
                      {project ? project.name : 'Project'} · {finding.fileId}:{finding.line} · <span className="capitalize">{finding.severity}</span>
                    </span>
                  </span>
                </button>
              );
            })}
          </ResultGroup>
        ) : null}

        {results.memories.length ? (
          <ResultGroup title="Hindsight memories">
            {results.memories.map((memory) => (
              <ResultRow
                key={memory.id}
                icon={Lightbulb}
                title={memory.title}
                subtitle={memory.id + ' · ' + memory.projectName}
                onClick={() => onNavigate('/app/memory')}
              />
            ))}
          </ResultGroup>
        ) : null}
      </div>
      <div className="px-3 py-2 border-t border-slate-100 bg-slate-50/60 text-[11px] text-slate-400 hidden sm:block">
        Press Esc to close · results come from demo data
      </div>
    </div>
  );
}

function ResultGroup({ title, children }) {
  return (
    <div className="mb-1 last:mb-0">
      <p className="px-2.5 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">{title}</p>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}

function ResultRow({ icon: Icon, title, subtitle, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-slate-50 transition-colors"
    >
      <Icon size={15} className="mt-0.5 shrink-0 text-slate-400" />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-slate-800 truncate">{title}</span>
        <span className="block text-xs text-slate-500 truncate">{subtitle}</span>
      </span>
    </button>
  );
}

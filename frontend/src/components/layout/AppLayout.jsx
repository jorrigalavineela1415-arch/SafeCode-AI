import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { usePersistentState } from '../../hooks/usePersistentState';
import { cn } from '../../utils/format';
import { setChartAnimationDuration } from '../charts/chartSetup';
import ConfirmDialog from '../ui/ConfirmDialog';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];

export default function AppLayout() {
  const [collapsed, setCollapsed] = usePersistentState('safecode_sidebar_collapsed', false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const { settings, toast } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  const compact = settings.density === 'compact';
  const reducedMotion = Boolean(settings.reducedMotion);
  const timeoutMinutes = Number(settings.sessionTimeout) || 30;

  useEffect(() => {
    setChartAnimationDuration(reducedMotion ? 0 : 550);
  }, [reducedMotion]);

  useEffect(() => {
    let timer = null;
    const reset = () => {
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        navigate('/');
        toast('Signed out after ' + timeoutMinutes + ' minutes of inactivity.', 'info', 'Session timed out');
      }, timeoutMinutes * 60 * 1000);
    };
    ACTIVITY_EVENTS.forEach((name) => window.addEventListener(name, reset, { passive: true }));
    reset();
    return () => {
      if (timer) window.clearTimeout(timer);
      ACTIVITY_EVENTS.forEach((name) => window.removeEventListener(name, reset));
    };
  }, [timeoutMinutes, navigate, toast]);

  const handleLogout = () => {
    setMobileOpen(false);
    navigate('/');
    toast('You have been logged out of the demo workspace.', 'info', 'Signed out');
  };

  return (
    <div className={cn('min-h-screen bg-slate-50 flex', compact && 'density-compact', reducedMotion && 'reduce-motion')}>
      <div
        className={cn(
          'hidden lg:block relative shrink-0 h-screen sticky top-0 transition-[width] duration-200 z-40',
          collapsed ? 'w-[76px]' : 'w-[264px]'
        )}
      >
        <Sidebar collapsed={collapsed} onLogout={() => setLogoutOpen(true)} />
        <button
          type="button"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute top-[22px] -right-3 z-30 h-6 w-6 rounded-full border border-slate-200 bg-white text-slate-500 hover:text-slate-900 shadow-sm flex items-center justify-center transition-colors"
        >
          {collapsed ? <PanelLeftOpen size={13} /> : <PanelLeftClose size={13} />}
        </button>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation drawer">
          <button
            type="button"
            aria-label="Close navigation"
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px] cursor-default"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] shadow-lift animate-fade-in">
            <Sidebar
              inDrawer
              onCloseMobile={() => setMobileOpen(false)}
              onLogout={() => {
                setMobileOpen(false);
                setLogoutOpen(true);
              }}
            />
          </div>
        </div>
      ) : null}

      <div className="flex-1 min-w-0 flex flex-col">
        <Topbar onOpenMobile={() => setMobileOpen(true)} onLogout={() => setLogoutOpen(true)} />
        <main
          key={location.pathname}
          className="flex-1 w-full max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 py-6 lg:py-8 animate-fade-in"
        >
          <Outlet />
        </main>
      </div>

      <ConfirmDialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        onConfirm={handleLogout}
        title="Log out of SafeCode AI?"
        message="You will return to the landing page. Your demo workspace data stays saved in this browser."
        confirmLabel="Log out"
        icon={LogOut}
      />
    </div>
  );
}

import { useEffect } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { ArrowLeft, ShieldAlert } from 'lucide-react';
import AppLayout from './components/layout/AppLayout';
import AiBrain from './pages/AiBrain';
import AiAssistant from './pages/AiAssistant';
import Analytics from './pages/Analytics';
import CodeReview from './pages/CodeReview';
import Dashboard from './pages/Dashboard';
import Hindsight from './pages/Hindsight';
import Landing from './pages/Landing';
import Profile from './pages/Profile';
import Projects from './pages/Projects';
import Reports from './pages/Reports';
import ReviewHistory from './pages/ReviewHistory';
import SecurityScanner from './pages/SecurityScanner';
import Settings from './pages/Settings';
import Button from './components/ui/Button';
import Logo from './components/ui/Logo';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center px-6 text-center">
      <Logo className="mb-8" />
      <span className="h-14 w-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
        <ShieldAlert size={26} />
      </span>
      <h1 className="text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="text-sm text-slate-500 mt-2 max-w-md">
        This page does not exist in the SafeCode AI prototype. Head back to the landing page or open the demo workspace.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
        <Button as={Link} to="/" icon={ArrowLeft} variant="secondary">
          Back to home
        </Button>
        <Button as={Link} to="/app">
          Open dashboard
        </Button>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/app" element={<AppLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="projects" element={<Projects />} />
          <Route path="review" element={<CodeReview />} />
          <Route path="security" element={<SecurityScanner />} />
          <Route path="ai-brain" element={<AiBrain />} />
          <Route path="memory" element={<Hindsight />} />
          <Route path="assistant" element={<AiAssistant />} />
          <Route path="history" element={<ReviewHistory />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="reports" element={<Reports />} />
          <Route path="profile" element={<Profile />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

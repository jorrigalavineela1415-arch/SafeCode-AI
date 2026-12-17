import { useState } from 'react';
import {
  Bell,
  Check,
  Database,
  Globe,
  Info,
  Monitor,
  RefreshCw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  User,
  Zap,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card, { CardHeader } from '../components/ui/Card';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import DemoBadge from '../components/ui/DemoBadge';
import Toggle from '../components/ui/Toggle';
import { useApp } from '../context/AppContext';
import { cn } from '../utils/format';

const LANGUAGES = ['English (India)', 'English (US)', 'हिन्दी', 'తెలుగు'];
const TIMEZONES = ['Asia/Kolkata (IST)', 'Asia/Dubai (GST)', 'Europe/London (GMT)', 'America/New_York (EST)'];
const DENSITIES = [
  { id: 'comfortable', label: 'Comfortable', hint: 'Default spacing' },
  { id: 'compact', label: 'Compact', hint: 'Tighter rows and cards' },
];
const SESSION_TIMEOUTS = [
  { id: '15', label: '15 minutes' },
  { id: '30', label: '30 minutes' },
  { id: '60', label: '1 hour' },
  { id: '120', label: '2 hours' },
];
const SCAN_MODES = ['Full review', 'Security only', 'Quick scan'];

export default function Settings() {
  const { settings, updateSettings, resetDemo, toast, profile, projects, findings, reviews } = useApp();
  const [resetOpen, setResetOpen] = useState(false);

  const set = (patch) => updateSettings(patch);

  const toggleRow = (key, label, description) => (
    <Toggle
      id={'set-' + key}
      checked={Boolean(settings[key])}
      onChange={(value) => {
        set({ [key]: value });
        toast(
          (value ? 'Enabled' : 'Disabled') + ': ' + label + ' (demo preference stored locally).',
          'info',
          'Setting updated'
        );
      }}
      label={label}
      description={description}
    />
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="page-title">Settings</h2>
            <DemoBadge label="Demo" />
          </div>
          <p className="page-subtitle">Preferences for this browser only — nothing leaves your machine.</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="secondary"
            icon={RefreshCw}
            onClick={() => {
              updateSettings({ ...settings });
              toast('Preferences saved for this session.', 'success', 'Settings saved');
            }}
          >
            Save preferences
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_340px] gap-4 items-start">
        <div className="space-y-4">
          {/* Account */}
          <Card className="overflow-hidden">
            <CardHeader title="Account" subtitle="Language, timezone and workspace defaults." icon={User} />
            <div className="px-5 pb-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="label" htmlFor="set-language">
                  Display language
                </label>
                <select
                  id="set-language"
                  className="select"
                  value={settings.language}
                  onChange={(event) => set({ language: event.target.value })}
                >
                  {LANGUAGES.map((language) => (
                    <option key={language} value={language}>
                      {language}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">UI text stays English in this prototype.</p>
              </div>
              <div>
                <label className="label" htmlFor="set-timezone">
                  Timezone
                </label>
                <select
                  id="set-timezone"
                  className="select"
                  value={settings.timezone}
                  onChange={(event) => set({ timezone: event.target.value })}
                >
                  {TIMEZONES.map((timezone) => (
                    <option key={timezone} value={timezone}>
                      {timezone}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">Used for report timestamps.</p>
              </div>
              <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/60 px-4 py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-800">{profile.name}</p>
                  <p className="text-[12px] text-slate-500">{profile.email}</p>
                </div>
                <Badge variant="blue">{profile.role}</Badge>
              </div>
            </div>
          </Card>

          {/* Notifications */}
          <Card className="overflow-hidden">
            <CardHeader
              title="Notifications"
              subtitle="Choose which demo events raise an alert."
              icon={Bell}
              action={<Badge variant="neutral">{[settings.emailOnReview, settings.emailOnCritical, settings.weeklyDigest, settings.memoryDigest, settings.productUpdates].filter(Boolean).length} on</Badge>}
            />
            <div className="px-5 pb-5 divide-y divide-slate-100">
              {toggleRow('emailOnReview', 'Review completed', 'Alert when a review finishes with findings to triage.')}
              {toggleRow('emailOnCritical', 'Critical finding detected', 'Alert immediately when a critical severity issue is found.')}
              {toggleRow('weeklyDigest', 'Weekly digest email', 'A Monday summary of reviews, findings and resolution rate.')}
              {toggleRow('memoryDigest', 'Hindsight memory digest', 'Monthly recap of retained fixes and recurring patterns.')}
              {toggleRow('productUpdates', 'Product updates', 'Occasional notes about new demonstration features.')}
            </div>
          </Card>

          {/* Review defaults */}
          <Card className="overflow-hidden">
            <CardHeader title="Review defaults" subtitle="Applied when you start a new review in the workspace." icon={Zap} />
            <div className="px-5 pb-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-4 border-b border-slate-100">
                <div>
                  <label className="label" htmlFor="set-scanmode">
                    Default scan mode
                  </label>
                  <select
                    id="set-scanmode"
                    className="select"
                    value={settings.scanMode}
                    onChange={(event) => set({ scanMode: event.target.value })}
                  >
                    {SCAN_MODES.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-end">
                  <div className="rounded-lg border border-blue-200 bg-blue-50/60 px-3.5 py-2.5 w-full">
                    <p className="text-[11px] font-semibold text-blue-700">DEMO MODE</p>
                    <p className="text-[11px] text-blue-600/90 leading-4 mt-0.5">
                      Scan steps are simulated locally (~2.5s). No external scanner runs.
                    </p>
                  </div>
                </div>
              </div>
              {toggleRow('autoIgnoreLow', 'Auto-ignore low severity', 'New low-severity findings are marked ignored automatically after a demo review.')}
            </div>
          </Card>

          {/* Appearance */}
          <Card className="overflow-hidden">
            <CardHeader title="Appearance" subtitle="Density and motion preferences for the workspace." icon={Monitor} />
            <div className="px-5 pb-5">
              <p className="label">Interface density</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
                {DENSITIES.map((density) => {
                  const isActive = settings.density === density.id;
                  return (
                    <button
                      key={density.id}
                      type="button"
                      onClick={() => set({ density: density.id })}
                      className={cn(
                        'flex items-center gap-3 rounded-xl border p-3.5 text-left transition-colors',
                        isActive ? 'border-blue-500 bg-blue-50/60' : 'border-slate-200 hover:border-slate-300'
                      )}
                    >
                      <span
                        className={cn(
                          'h-5 w-5 rounded-full border flex items-center justify-center shrink-0',
                          isActive ? 'bg-blue-600 border-blue-600 text-white' : 'border-slate-300'
                        )}
                      >
                        {isActive ? <Check size={12} /> : null}
                      </span>
                      <span>
                        <span className="block text-sm font-medium text-slate-800">{density.label}</span>
                        <span className="block text-[11px] text-slate-500">{density.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              {toggleRow('reducedMotion', 'Reduce motion', 'Minimise animations across charts, diagrams and transitions.')}
            </div>
          </Card>

          {/* Security */}
          <Card className="overflow-hidden">
            <CardHeader title="Security" subtitle="Session protection for the demo workspace." icon={ShieldCheck} />
            <div className="px-5 pb-5 divide-y divide-slate-100">
              {toggleRow('twoFactor', 'Two-factor authentication', 'Simulated preference — no real authentication exists in this prototype.')}
              <div className="py-3 flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-800">Session timeout</p>
                  <p className="text-xs text-slate-500 mt-0.5">Automatically sign out after inactivity.</p>
                </div>
                <select
                  className="select w-auto min-w-[160px]"
                  value={settings.sessionTimeout}
                  onChange={(event) => set({ sessionTimeout: event.target.value })}
                >
                  {SESSION_TIMEOUTS.map((timeout) => (
                    <option key={timeout.id} value={timeout.id}>
                      {timeout.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </Card>
        </div>

        {/* Side column */}
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Sparkles size={15} />
              </span>
              <h3 className="text-sm font-semibold text-slate-900">Prototype status</h3>
              <DemoBadge label="Demo" tone="slate" />
            </div>
            <ul className="space-y-2 text-[13px]">
              {[
                ['Projects', projects.length + (projects.length === 1 ? ' project' : ' projects')],
                ['Findings stored', String(findings.length)],
                ['Reviews stored', String(reviews.length)],
                ['Storage', 'localStorage'],
                ['Backend', 'None — fully client-side'],
                ['External APIs', 'None contacted'],
              ].map(([label, value]) => (
                <li key={label} className="flex items-center justify-between">
                  <span className="text-slate-500">{label}</span>
                  <span className="font-semibold text-slate-700">{value}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 mb-3">
              <span className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <Info size={15} />
              </span>
              <h3 className="text-sm font-semibold text-slate-900">About</h3>
            </div>
            <p className="text-[13px] text-slate-600 leading-6">
              SafeCode AI is an interactive hackathon prototype demonstrating AI-assisted code review with a memory layer. All
              findings, reviews, memories and analytics are simulated demonstration data.
            </p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              <Badge variant="neutral">Version 1.0.0</Badge>
              <Badge variant="neutral">React 18</Badge>
              <Badge variant="neutral">HackwithHyderabad 4.0</Badge>
            </div>
          </Card>

          <Card className="overflow-hidden border-red-200">
            <div className="px-5 pt-5 pb-4">
              <div className="flex items-center gap-2">
                <span className="h-8 w-8 rounded-lg bg-red-50 text-red-600 flex items-center justify-center">
                  <RefreshCw size={15} />
                </span>
                <h3 className="text-sm font-semibold text-slate-900">Reset demo data</h3>
              </div>
              <p className="text-[13px] text-slate-600 leading-6 mt-2">
                Restores the original projects, findings, reviews, memories, profile, settings and conversations. Any changes you
                made in this browser are discarded.
              </p>
              <Button variant="danger-soft" className="mt-3" icon={RefreshCw} onClick={() => setResetOpen(true)}>
                Reset everything
              </Button>
            </div>
          </Card>

          <div className="flex items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3">
            <Database size={15} className="text-slate-400 mt-0.5 shrink-0" />
            <p className="text-[11px] text-slate-500 leading-4">
              Preferences, profile details and demo actions persist in <span className="font-mono">localStorage</span> under{' '}
              <span className="font-mono">safecode_demo_state_v1</span>.
            </p>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={resetDemo}
        title="Reset all demo data?"
        message="This restores the original SafeCode AI demonstration dataset and removes every change you made in this browser — projects, uploads, findings, memories, conversations, profile and settings."
        confirmLabel="Reset demo data"
      />
    </div>
  );
}

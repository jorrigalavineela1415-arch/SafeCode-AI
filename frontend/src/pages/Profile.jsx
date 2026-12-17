import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Calendar,
  Edit3,
  FolderKanban,
  Mail,
  MapPin,
  Save,
  ShieldCheck,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Card, { CardHeader } from '../components/ui/Card';
import DemoBadge from '../components/ui/DemoBadge';
import Modal from '../components/ui/Modal';
import { useApp } from '../context/AppContext';
import { cn, formatDate, initials } from '../utils/format';

const AVATAR_TONES = ['bg-blue-600', 'bg-indigo-600', 'bg-violet-600', 'bg-slate-800'];
const SESSION_LABELS = { '15': '15 minutes', '30': '30 minutes', '60': '1 hour', '120': '2 hours' };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Profile() {
  const { profile, updateProfile, settings, projects, reviews, findings, memories, toast } = useApp();
  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState(profile);

  const myReviews = useMemo(() => reviews.filter((review) => review.author === profile.name), [reviews, profile.name]);
  const myResolved = useMemo(
    () => findings.filter((finding) => finding.status === 'resolved').length,
    [findings]
  );
  const ownedProjects = useMemo(() => projects.filter((project) => project.owner === profile.name), [projects, profile.name]);

  const openEdit = () => {
    setDraft({ ...profile });
    setEditOpen(true);
  };

  const save = () => {
    const name = (draft.name || '').trim();
    const email = (draft.email || '').trim();
    if (!name || !email) {
      toast('Name and email are required.', 'warning', 'Check the form');
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      toast('Enter a valid email address.', 'warning', 'Check the form');
      return;
    }
    updateProfile({
      name,
      email,
      role: (draft.role || '').trim(),
      team: (draft.team || '').trim(),
      location: (draft.location || '').trim(),
      bio: (draft.bio || '').trim().slice(0, 240),
    });
    setEditOpen(false);
  };

  const field = (key, value) => setDraft((current) => ({ ...current, [key]: value }));

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="page-title">Profile</h2>
            <DemoBadge label="Demo profile" />
          </div>
          <p className="page-subtitle">Your demonstration identity in the SafeCode AI workspace.</p>
        </div>
        <Button icon={Edit3} onClick={openEdit}>
          Edit profile
        </Button>
      </div>

      {/* Identity card */}
      <Card className="overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-blue-600 via-blue-500 to-indigo-500 relative">
          <div className="absolute inset-0 landing-grid opacity-40" />
        </div>
        <div className="relative px-5 sm:px-6 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <span
              className={cn(
                '-mt-10 h-20 w-20 rounded-2xl border-4 border-white shadow-lift flex items-center justify-center text-2xl font-bold text-white shrink-0',
                AVATAR_TONES[profile.name.length % AVATAR_TONES.length]
              )}
            >
              {initials(profile.name)}
            </span>
            <div className="min-w-0 flex-1 sm:pb-1.5">
              <div className="flex flex-wrap items-center gap-2 mt-2 sm:mt-0">
                <h3 className="text-xl font-bold text-slate-900">{profile.name}</h3>
                <Badge variant="blue">{profile.role}</Badge>
                <Badge variant="green">
                  <ShieldCheck size={10} className="mr-1" />
                  Active member
                </Badge>
              </div>
              <p className="text-sm text-slate-500 mt-1">{profile.bio}</p>
            </div>
            <div className="flex gap-2 sm:self-end sm:pb-1.5 shrink-0">
              <Button variant="secondary" size="sm" as={Link} to="/app/settings">
                Settings
              </Button>
              <Button variant="secondary" size="sm" icon={Edit3} onClick={openEdit}>
                Edit
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-5">
            {[
              { icon: Mail, label: 'Email', value: profile.email },
              { icon: User, label: 'Role', value: profile.role },
              { icon: FolderKanban, label: 'Team', value: profile.team },
              { icon: MapPin, label: 'Location', value: profile.location },
              { icon: Calendar, label: 'Joined', value: formatDate(profile.joined) },
              { icon: Activity, label: 'Workspace', value: 'SafeCode demo' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-slate-200 bg-slate-50/60 px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <item.icon size={10} />
                  {item.label}
                </p>
                <p className="text-[13px] font-medium text-slate-700 mt-1 truncate" title={item.value}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {profile.stats.map((stat) => (
          <Card key={stat.label} className="px-4 py-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{stat.label}</p>
            <p className="text-2xl font-bold leading-7 mt-1 text-slate-900">{stat.value}</p>
            <div className="mt-1.5 h-1 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full rounded-full bg-blue-600" style={{ width: Math.min(100, Number(stat.value) * 2.2 || 40) + '%' }} />
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_380px] gap-4 items-start">
        {/* Activity */}
        <Card className="overflow-hidden">
          <CardHeader title="Your workspace activity" subtitle="Derived from the demo dataset in this browser." icon={Activity} />
          <div className="px-5 pb-5 space-y-3">
            {[
              {
                label: 'Reviews authored',
                value: myReviews.length,
                hint: myReviews.length ? 'Latest: ' + myReviews[0].id + ' · ' + myReviews[0].projectName : 'None yet',
                to: '/app/history',
                tone: 'bg-blue-50 text-blue-600',
                icon: Activity,
              },
              {
                label: 'Findings resolved',
                value: myResolved,
                hint: 'Fixes retained as Hindsight memories',
                to: '/app/security',
                tone: 'bg-green-50 text-green-600',
                icon: ShieldCheck,
              },
              {
                label: 'Projects owned',
                value: ownedProjects.length,
                hint: ownedProjects.length ? ownedProjects.map((p) => p.name).slice(0, 3).join(', ') : 'No owned projects',
                to: '/app/projects',
                tone: 'bg-violet-50 text-violet-600',
                icon: FolderKanban,
              },
              {
                label: 'Memories stored',
                value: memories.length,
                hint: 'Retain · recall · reflect cycle active',
                to: '/app/memory',
                tone: 'bg-amber-50 text-amber-600',
                icon: Sparkles,
              },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3 rounded-xl border border-slate-200 p-3.5">
                <span className={cn('h-9 w-9 rounded-lg flex items-center justify-center shrink-0', item.tone)}>
                  <item.icon size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-slate-800">{item.label}</p>
                    <span className="text-lg font-bold text-slate-900">{item.value}</span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">{item.hint}</p>
                </div>
                <Button variant="ghost" size="sm" as={Link} to={item.to}>
                  Open
                </Button>
              </div>
            ))}
          </div>
        </Card>

        {/* Side info */}
        <div className="space-y-4">
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                <Sparkles size={15} />
              </span>
              <h3 className="text-sm font-semibold text-slate-900">About this profile</h3>
            </div>
            <p className="text-[13px] text-slate-600 leading-6">
              Profile details are stored in your browser only. Editing them updates the demo workspace (review authors, toasts and
              generated reports) — nothing is sent anywhere.
            </p>
            <Button variant="secondary" size="sm" className="mt-3" icon={Edit3} onClick={openEdit}>
              Update details
            </Button>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2 mb-2.5">
              <span className="h-8 w-8 rounded-lg bg-green-50 text-green-600 flex items-center justify-center">
                <ShieldCheck size={15} />
              </span>
              <h3 className="text-sm font-semibold text-slate-900">Security posture (demo)</h3>
            </div>
            <ul className="space-y-2">
              {[
                ['Two-factor authentication', settings.twoFactor ? 'On' : 'Off'],
                ['Session timeout', SESSION_LABELS[String(settings.sessionTimeout)] || settings.sessionTimeout + ' minutes'],
                ['Last review authored', myReviews.length ? myReviews[0].id : '—'],
                ['Data location', 'Browser localStorage'],
              ].map(([label, value]) => (
                <li key={label} className="flex items-center justify-between text-[13px]">
                  <span className="text-slate-500">{label}</span>
                  <span className="font-semibold text-slate-700">{value}</span>
                </li>
              ))}
            </ul>
            <Button variant="ghost" size="sm" className="mt-3" as={Link} to="/app/settings">
              Manage security settings
            </Button>
          </Card>
        </div>
      </div>

      {/* Edit modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit profile"
        description="Changes are stored locally and applied across the demo workspace."
        icon={Edit3}
        size="lg"
        footer={
          <>
            <Button variant="ghost" icon={X} onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button icon={Save} onClick={save}>
              Save changes
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-slate-50/60 p-4">
            <span
              className={cn(
                'h-14 w-14 rounded-xl flex items-center justify-center text-lg font-bold text-white shrink-0',
                AVATAR_TONES[(draft.name || '').length % AVATAR_TONES.length]
              )}
            >
              {initials(draft.name || '?')}
            </span>
            <div>
              <p className="text-sm font-semibold text-slate-800">{draft.name || 'Your name'}</p>
              <p className="text-[12px] text-slate-500">Initials are generated automatically from your name.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label" htmlFor="pf-name">
                Full name *
              </label>
              <input id="pf-name" className="input" value={draft.name} onChange={(event) => field('name', event.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="pf-email">
                Email *
              </label>
              <input
                id="pf-email"
                type="email"
                className="input"
                value={draft.email}
                onChange={(event) => field('email', event.target.value)}
              />
            </div>
            <div>
              <label className="label" htmlFor="pf-role">
                Role
              </label>
              <input id="pf-role" className="input" value={draft.role} onChange={(event) => field('role', event.target.value)} />
            </div>
            <div>
              <label className="label" htmlFor="pf-team">
                Team
              </label>
              <input id="pf-team" className="input" value={draft.team} onChange={(event) => field('team', event.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="pf-location">
                Location
              </label>
              <input
                id="pf-location"
                className="input"
                value={draft.location}
                onChange={(event) => field('location', event.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="pf-bio">
                Bio
              </label>
              <textarea
                id="pf-bio"
                className="textarea"
                rows={3}
                maxLength={240}
                value={draft.bio}
                onChange={(event) => field('bio', event.target.value)}
              />
              <p className="text-[11px] text-slate-400 mt-1">{(draft.bio || '').length}/240 characters</p>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

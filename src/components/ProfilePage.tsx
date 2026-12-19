import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  FileText,
  Loader2,
  LogOut,
  Mail,
  Save,
  ShieldCheck,
  User,
} from 'lucide-react';
import { updateUserProfileDisplayName } from '../lib/firestoreService.ts';
import type { CampusReport, MatchNotification, UserSession } from '../types.ts';
import type { AppPage } from './Navbar.tsx';

interface ProfilePageProps {
  user: UserSession;
  reports: CampusReport[];
  notifications: MatchNotification[];
  onProfileUpdated: (displayName: string) => void;
  onNavigate: (page: AppPage) => void;
  onSelectReport: (reportId: string) => void;
  onSignOut: () => void;
}

export function ProfilePage({
  user,
  reports,
  notifications,
  onProfileUpdated,
  onNavigate,
  onSelectReport,
  onSignOut,
}: ProfilePageProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedNotice, setSavedNotice] = useState('');

  const myReports = useMemo(
    () => reports.filter((r) => r.ownerUid === user.uid && r.status !== 'Archived'),
    [reports, user.uid],
  );

  const initials = useMemo(() => {
    const parts = user.displayName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return user.displayName.slice(0, 2).toUpperCase() || 'ST';
  }, [user.displayName]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedNotice('');
    if (displayName.trim().length < 2) {
      setError('Display name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      await updateUserProfileDisplayName(user.uid, displayName.trim());
      onProfileUpdated(displayName.trim());
      setSavedNotice('Profile display name updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-stone-light">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] font-semibold text-sienna mb-1.5">
            Campus Account
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-espresso">
            User Profile
          </h1>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-espresso bg-white border border-stone rounded-lg hover:bg-linen-soft cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-stone-light rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-4 pb-5 border-b border-stone-light">
            {user.photoURL ? (
              <img
                src={user.photoURL}
                alt={user.displayName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-full object-cover border border-stone-light shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-espresso text-white font-display text-xl font-semibold flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}

            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold text-espresso truncate">
                {user.displayName}
              </h2>
              <p className="text-xs text-espresso-muted flex items-center gap-1.5 mt-0.5 truncate">
                <Mail className="w-3.5 h-3.5 text-espresso-muted shrink-0" />
                <span className="truncate">{user.email}</span>
              </p>
              <div className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold">
                {user.isAdmin ? (
                  <span className="inline-flex items-center gap-1 text-sienna">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>Campus Administrator</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-espresso-light">
                    <User className="w-3.5 h-3.5" />
                    <span>Verified Campus Student</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {error && (
            <div role="alert" className="p-3.5 rounded-lg bg-white border border-clay/35 text-xs text-clay flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {savedNotice && (
            <div className="p-3.5 rounded-lg bg-sienna-soft border border-sienna/25 text-xs text-espresso flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sienna shrink-0" />
              <span>{savedNotice}</span>
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label htmlFor="profile-name" className="block text-sm font-semibold text-espresso mb-1.5">
                Display Name
              </label>
              <input
                id="profile-name"
                type="text"
                maxLength={80}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-espresso mb-1.5">
                Campus Email
              </label>
              <input
                type="text"
                readOnly
                value={user.email}
                className="w-full px-3.5 py-2.5 text-sm bg-linen-soft border border-stone-light rounded-lg text-espresso-muted"
              />
              <p className="text-xs text-espresso-muted mt-1.5">
                Private contact details remain isolated and are never publicly shared on reports.
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-coral rounded-lg hover:bg-coral-deep cursor-pointer disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                <span>{saving ? 'Saving...' : 'Save Profile'}</span>
              </button>
            </div>
          </form>
        </section>

        <section className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-stone-light rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-base font-semibold text-espresso">
              Account Activity
            </h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-linen-soft border border-stone-light">
                <p className="text-xs text-espresso-muted">My Active Reports</p>
                <p className="font-display text-2xl font-semibold text-espresso tabular-nums mt-0.5">
                  {myReports.length}
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-linen-soft border border-stone-light">
                <p className="text-xs text-espresso-muted">Items Returned</p>
                <p className="font-display text-2xl font-semibold text-sienna tabular-nums mt-0.5">
                  {myReports.filter((r) => r.status === 'Returned').length}
                </p>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => onNavigate('my-reports')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-coral rounded-lg hover:bg-coral-deep cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Open My Reports</span>
              </button>
              {user.isAdmin && (
                <button
                  type="button"
                  onClick={() => onNavigate('admin')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-espresso bg-white border border-stone rounded-lg hover:bg-linen-soft cursor-pointer"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Open Admin Desk</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-white border border-stone-light rounded-2xl p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-sienna" />
                <h2 className="font-display text-base font-semibold text-espresso">
                  Recent Match Alerts
                </h2>
              </div>
              <span className="text-xs font-mono text-espresso-muted tabular-nums">
                {notifications.length}
              </span>
            </div>

            {notifications.length === 0 ? (
              <p className="text-xs text-espresso-muted py-3">
                No smart match notifications received yet.
              </p>
            ) : (
              <div className="divide-y divide-stone-light">
                {notifications.slice(0, 4).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => onSelectReport(n.lostReportId)}
                    className="w-full text-left py-2.5 hover:bg-linen-soft rounded transition-colors cursor-pointer"
                  >
                    <p className="text-xs font-semibold text-sienna tabular-nums">
                      Potential Match · {n.matchPercentage}%
                    </p>
                    <p className="text-xs font-medium text-espresso truncate">{n.reportTitle}</p>
                    <p className="text-[11px] text-espresso-muted truncate">
                      Paired with: {n.counterpartTitle}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

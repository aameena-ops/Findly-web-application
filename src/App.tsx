import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { Bell, Loader2, X } from 'lucide-react';
import { AdminPage } from './components/AdminPage.tsx';
import { AIMatchingPage } from './components/AIMatchingPage.tsx';
import { BrowsePage } from './components/BrowsePage.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { HomeDashboard } from './components/HomeDashboard.tsx';
import { ItemDetailPage } from './components/ItemDetailPage.tsx';
import { MyReportsPage } from './components/MyReportsPage.tsx';
import { Navbar, type AppPage } from './components/Navbar.tsx';
import { NotificationsMenu } from './components/NotificationsMenu.tsx';
import { ProfilePage } from './components/ProfilePage.tsx';
import { ReportFormPage } from './components/ReportFormPage.tsx';
import {
  ReturnSuccessModal,
  type ReturnSuccessPayload,
} from './components/ReturnSuccessModal.tsx';
import { SignInGate } from './components/SignInGate.tsx';
import { auth } from './lib/firebase.ts';
import {
  markAllNotificationsRead,
  markNotificationRead,
  seedSampleCampusData,
  subscribeCampusReports,
  subscribeMatches,
  subscribeNotifications,
  syncUserSession,
  type LiveMatchScanResult,
} from './lib/firestoreService.ts';
import { SAMPLE_MATCHES, SAMPLE_REPORTS } from './lib/sampleData.ts';
import type {
  AIMatchSuggestion,
  CampusReport,
  DashboardStats,
  MatchNotification,
  UserSession,
} from './types.ts';

function FindlyAppShell() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<UserSession | null>(null);
  const [authError, setAuthError] = useState('');

  const [reports, setReports] = useState<CampusReport[]>([]);
  const [matches, setMatches] = useState<AIMatchSuggestion[]>([]);
  const [notifications, setNotifications] = useState<MatchNotification[]>([]);
  const [toastNotification, setToastNotification] = useState<MatchNotification | null>(null);
  const seenNotifIdsRef = useRef<Set<string>>(new Set());
  const initialNotifLoadedRef = useRef(false);

  const [dataLoading, setDataLoading] = useState(true);
  const [firestoreError, setFirestoreError] = useState<Error | null>(null);

  const [seeding, setSeeding] = useState(false);
  const [seedNotice, setSeedNotice] = useState('');
  const [seedError, setSeedError] = useState('');
  const seedingLockRef = useRef(false);

  const [currentPage, setCurrentPage] = useState<AppPage>('dashboard');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [initialScanResult, setInitialScanResult] = useState<LiveMatchScanResult | null>(null);
  const [browseQuery, setBrowseQuery] = useState('');
  const [returnSuccess, setReturnSuccess] = useState<ReturnSuccessPayload | null>(null);

  if (firestoreError) {
    throw firestoreError;
  }

  // Auth Readiness Gate
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setAuthError('');
      if (!firebaseUser) {
        setUser(null);
        setReports([]);
        setMatches([]);
        setNotifications([]);
        setToastNotification(null);
        seenNotifIdsRef.current.clear();
        initialNotifLoadedRef.current = false;
        setAuthReady(true);
        setDataLoading(false);
        return;
      }

      try {
        const session = await syncUserSession(firebaseUser);
        setUser(session);
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Unable to verify campus account.');
        setUser(null);
      } finally {
        setAuthReady(true);
      }
    });

    return unsubscribe;
  }, []);

  // Firestore Real-Time Listeners (Strictly gated on authReady && user)
  useEffect(() => {
    if (!authReady || !user) return;

    setDataLoading(true);

    const unsubReports = subscribeCampusReports(
      user.isAdmin,
      (list) => {
        setReports(list);
        setDataLoading(false);
      },
      (err) => {
        setFirestoreError(err);
      },
    );

    const unsubMatches = subscribeMatches(
      (list) => {
        setMatches(list);
      },
      (err) => {
        setFirestoreError(err);
      },
    );

    const unsubNotifications = subscribeNotifications(
      user.uid,
      (list) => {
        if (initialNotifLoadedRef.current) {
          const newestUnread = list.find(
            (n) => !n.read && !seenNotifIdsRef.current.has(n.id),
          );
          if (newestUnread) {
            setToastNotification(newestUnread);
          }
        }
        seenNotifIdsRef.current = new Set(list.map((n) => n.id));
        initialNotifLoadedRef.current = true;
        setNotifications(list);
      },
      (err) => {
        setFirestoreError(err);
      },
    );

    return () => {
      unsubReports();
      unsubMatches();
      unsubNotifications();
    };
  }, [authReady, user?.uid, user?.isAdmin]);

  const stats = useMemo<DashboardStats>(() => {
    const lost = reports.filter((r) => r.type === 'lost' && r.status !== 'Archived');
    const found = reports.filter((r) => r.type === 'found' && r.status !== 'Archived');
    return {
      totalLost: lost.length,
      totalFound: found.length,
      openLost: lost.filter((r) => r.status === 'Lost' || r.status === 'Potential Match').length,
      openFound: found.filter((r) => r.status === 'Found' || r.status === 'Potential Match').length,
      potentialMatchCount: reports.filter((r) => r.status === 'Potential Match').length,
      claimedCount: reports.filter((r) => r.status === 'Claimed').length,
      returnedCount: reports.filter((r) => r.status === 'Returned').length,
      pendingMatchesCount: matches.filter((m) => m.status === 'pending_review').length,
    };
  }, [reports, matches]);

  const myActiveCount = useMemo(
    () =>
      user
        ? reports.filter((r) => r.ownerUid === user.uid && r.status !== 'Archived').length
        : 0,
    [reports, user],
  );

  const allSampleDataLoaded = useMemo(() => {
    const reportIds = new Set(reports.map((r) => r.id));
    const matchIds = new Set(matches.map((m) => m.id));
    return (
      SAMPLE_REPORTS.every((r) => reportIds.has(r.id)) &&
      SAMPLE_MATCHES.every((m) => matchIds.has(m.id))
    );
  }, [reports, matches]);

  const handleSeedDemo = async () => {
    if (!user || seedingLockRef.current) return;
    seedingLockRef.current = true;
    setSeeding(true);
    setSeedError('');
    try {
      const result = await seedSampleCampusData(user);
      if (result.alreadyLoaded) {
        setSeedNotice(
          'Sample campus data is already loaded in Firestore (0 duplicate entries added).',
        );
      } else {
        setSeedNotice(
          `Loaded ${result.reportsAdded} sample reports and ${result.matchesAdded} potential matches into Firestore.`,
        );
      }
    } catch (err) {
      let readable = err instanceof Error ? err.message : String(err);
      try {
        const parsed = JSON.parse(readable) as { error?: string; path?: string };
        if (parsed.error) {
          readable = `Firestore write failed on ${parsed.path || 'sample data'}: ${parsed.error}`;
        }
      } catch {
        // Use plain message
      }
      setSeedError(readable);
    } finally {
      seedingLockRef.current = false;
      setSeeding(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setCurrentPage('dashboard');
      setSelectedReportId(null);
      setInitialScanResult(null);
    } catch (err) {
      console.error('Sign-out failed:', err);
    }
  };

  const handleSelectReport = (id: string, scanResult?: LiveMatchScanResult) => {
    setSelectedReportId(id);
    setInitialScanResult(scanResult ?? null);
    setCurrentPage('item-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (page: AppPage) => {
    setBrowseQuery('');
    if (page !== 'item-detail') {
      setInitialScanResult(null);
    }
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenNotification = (notif: MatchNotification) => {
    const lostExists = reports.some((r) => r.id === notif.lostReportId);
    if (lostExists) {
      handleSelectReport(notif.lostReportId);
    } else {
      handleNavigate('ai-matches');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-linen flex flex-col items-center justify-center gap-4 text-espresso-light">
        <div className="animate-loading-bob">
          <svg viewBox="0 0 28 28" fill="none" className="w-12 h-12" aria-hidden="true">
            <rect
              x="1.5"
              y="1.5"
              width="25"
              height="25"
              rx="6"
              className="fill-white stroke-stone"
              strokeWidth="1.25"
            />
            <path d="M9 7.5h10v13l-5-3.4-5 3.4v-13Z" className="fill-sienna" />
            <circle cx="14" cy="12" r="2" className="fill-white" />
          </svg>
        </div>
        <div className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-sienna" />
          <p className="font-display text-sm font-semibold text-espresso">Connecting to FINDLY...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        {authError && (
          <div className="bg-sienna-soft border-b border-sienna/30 px-6 py-3 text-sm text-clay text-center">
            {authError}
          </div>
        )}
        <SignInGate />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-linen flex flex-col">
      <Navbar
        currentPage={currentPage}
        user={user}
        myActiveCount={myActiveCount}
        notifications={notifications}
        onNavigate={handleNavigate}
        onMarkNotificationRead={(id) => markNotificationRead(id)}
        onMarkAllNotificationsRead={() => markAllNotificationsRead(notifications)}
        onOpenNotification={handleOpenNotification}
        onSignOut={handleSignOut}
      />

      {toastNotification && (
        <div className="animate-toast-in fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 bg-white border border-stone ring-1 ring-sienna/20 rounded-xl shadow-md p-4 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-sienna-soft border border-sienna/20 text-sienna flex items-center justify-center shrink-0">
            <Bell className="w-4 h-4 animate-bounce" />
          </div>
          <div className="flex-1 min-w-0 space-y-1">
            <p className="text-xs font-semibold text-sienna-dark tabular-nums">
              New Potential Match · {toastNotification.matchPercentage}/100
            </p>
            <p className="text-xs font-semibold text-espresso truncate">
              {toastNotification.reportTitle}
            </p>
            <p className="text-xs text-espresso-light truncate">
              Possible pair: {toastNotification.counterpartTitle}
            </p>
            <div className="pt-1 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  markNotificationRead(toastNotification.id);
                  handleOpenNotification(toastNotification);
                  setToastNotification(null);
                }}
                className="text-xs font-semibold text-sienna hover:text-sienna-dark underline cursor-pointer"
              >
                Review Match
              </button>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setToastNotification(null)}
            aria-label="Dismiss notification toast"
            className="p-1 text-espresso-muted hover:text-espresso cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <main className="flex-1">
        <div key={`${currentPage}-${selectedReportId ?? ''}`} className="animate-page-in">
        {currentPage === 'dashboard' && (
          <HomeDashboard
            user={user}
            stats={stats}
            reports={reports}
            matches={matches}
            loading={dataLoading}
            canSeedDemo={!dataLoading && (!allSampleDataLoaded || Boolean(seedNotice) || Boolean(seedError))}
            allSampleDataLoaded={allSampleDataLoaded}
            seeding={seeding}
            seedNotice={seedNotice}
            seedError={seedError}
            onDismissSeedNotice={() => {
              setSeedNotice('');
              setSeedError('');
            }}
            onSeedDemo={handleSeedDemo}
            onNavigate={handleNavigate}
            onSearchSubmit={(q) => {
              setBrowseQuery(q);
              setCurrentPage('browse');
            }}
            onSelectReport={(id) => handleSelectReport(id)}
          />
        )}

        {currentPage === 'browse' && (
          <BrowsePage
            reports={reports}
            loading={dataLoading}
            initialQuery={browseQuery}
            canSeedDemo={!dataLoading && !allSampleDataLoaded}
            seeding={seeding}
            seedNotice={seedNotice}
            seedError={seedError}
            onSeedDemo={handleSeedDemo}
            onSelectReport={(id) => handleSelectReport(id)}
            onReportLost={() => handleNavigate('report-lost')}
            onReportFound={() => handleNavigate('report-found')}
          />
        )}

        {currentPage === 'report-lost' && (
          <ReportFormPage
            mode="lost"
            user={user}
            existingMatches={matches}
            onCancel={() => handleNavigate('dashboard')}
            onCreated={(id, scan) => handleSelectReport(id, scan)}
            onSwitchMode={handleNavigate}
          />
        )}

        {currentPage === 'report-found' && (
          <ReportFormPage
            mode="found"
            user={user}
            existingMatches={matches}
            onCancel={() => handleNavigate('dashboard')}
            onCreated={(id, scan) => handleSelectReport(id, scan)}
            onSwitchMode={handleNavigate}
          />
        )}

        {currentPage === 'ai-matches' && (
          <AIMatchingPage
            user={user}
            reports={reports}
            matches={matches}
            loading={dataLoading}
            onSelectReport={(id) => handleSelectReport(id)}
            onReturnSuccess={setReturnSuccess}
          />
        )}

        {currentPage === 'my-reports' && (
          <MyReportsPage
            user={user}
            reports={reports}
            matches={matches}
            onSelectReport={(id) => handleSelectReport(id)}
            onNavigate={handleNavigate}
            onReturnSuccess={setReturnSuccess}
          />
        )}

        {currentPage === 'profile' && (
          <ProfilePage
            user={user}
            reports={reports}
            notifications={notifications}
            onProfileUpdated={(displayName) =>
              setUser((prev) => (prev ? { ...prev, displayName } : prev))
            }
            onNavigate={handleNavigate}
            onSelectReport={(id) => handleSelectReport(id)}
            onSignOut={handleSignOut}
          />
        )}

        {currentPage === 'item-detail' && selectedReportId && (
          <ItemDetailPage
            reportId={selectedReportId}
            user={user}
            reports={reports}
            matches={matches}
            initialScanResult={initialScanResult}
            onDismissInitialScan={() => setInitialScanResult(null)}
            onBack={() => handleNavigate('browse')}
            onSelectReport={(id) => handleSelectReport(id)}
            onOpenAIMatches={() => handleNavigate('ai-matches')}
            onReturnSuccess={setReturnSuccess}
          />
        )}

        {currentPage === 'admin' && (
          <AdminPage
            user={user}
            reports={reports}
            matches={matches}
            onSelectReport={(id) => handleSelectReport(id)}
            onReturnSuccess={setReturnSuccess}
          />
        )}
        </div>
      </main>

      <footer className="border-t-4 border-mustard bg-plum mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-9 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-coral" aria-hidden="true" />
              <span className="font-display text-xl font-bold text-white tracking-tight">FINDLY</span>
            </div>
            <p className="text-xs text-cream/80">
              University Campus Lost &amp; Found Community Exchange
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-cream/90" aria-label="Footer">
            <button
              type="button"
              onClick={() => handleNavigate('dashboard')}
              className="hover:text-mustard transition-colors cursor-pointer"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('browse')}
              className="hover:text-mustard transition-colors cursor-pointer"
            >
              Browse Items
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('report-lost')}
              className="hover:text-mustard transition-colors cursor-pointer"
            >
              Report Lost
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('report-found')}
              className="hover:text-mustard transition-colors cursor-pointer"
            >
              Report Found
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('ai-matches')}
              className="hover:text-mustard transition-colors cursor-pointer"
            >
              Smart Matches
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('my-reports')}
              className="hover:text-mustard transition-colors cursor-pointer"
            >
              My Reports
            </button>
            {user.isAdmin && (
              <button
                type="button"
                onClick={() => handleNavigate('admin')}
                className="hover:text-mustard transition-colors cursor-pointer"
              >
                Admin Desk
              </button>
            )}
          </nav>
        </div>
      </footer>

      <ReturnSuccessModal
        payload={returnSuccess}
        onClose={() => setReturnSuccess(null)}
        onReturnToDashboard={() => {
          setReturnSuccess(null);
          handleNavigate('dashboard');
        }}
        onViewReport={(id) => {
          setReturnSuccess(null);
          handleSelectReport(id);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <FindlyAppShell />
    </ErrorBoundary>
  );
}

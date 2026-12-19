import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Edit3,
  Loader2,
  PlusCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ITEM_CATEGORIES, ITEM_COLORS, REPORT_STATUSES } from '../constants.ts';
import {
  confirmReportReturn,
  markConfirmedMatchReturned,
  updateReportDetailsOwner,
} from '../lib/firestoreService.ts';
import type {
  AIMatchSuggestion,
  CampusReport,
  ReportStatus,
  UserSession,
} from '../types.ts';
import { CategoryIcon } from './CategoryIcon.tsx';
import { ConfirmReturnModal } from './ConfirmReturnModal.tsx';
import { EmptyStateCard } from './EmptyStateCard.tsx';
import { ItemMedia } from './ItemMedia.tsx';
import type { AppPage } from './Navbar.tsx';
import { StatusLabel } from './StatusLabel.tsx';
import type { ReturnSuccessPayload } from './ReturnSuccessModal.tsx';

interface MyReportsPageProps {
  user: UserSession;
  reports: CampusReport[];
  matches: AIMatchSuggestion[];
  onSelectReport: (reportId: string) => void;
  onNavigate: (page: AppPage) => void;
  onReturnSuccess?: (payload: ReturnSuccessPayload) => void;
}

export function MyReportsPage({
  user,
  reports,
  matches,
  onSelectReport,
  onNavigate,
  onReturnSuccess,
}: MyReportsPageProps) {
  const [typeFilter, setTypeFilter] = useState<'all' | 'lost' | 'found'>('all');
  const [statusFilter, setStatusFilter] = useState<'All' | ReportStatus>('All');

  const [editingReport, setEditingReport] = useState<CampusReport | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editColor, setEditColor] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editHolding, setEditHolding] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');

  const [returnTarget, setReturnTarget] = useState<{
    report: CampusReport;
    confirmedMatch?: AIMatchSuggestion;
    counterpart?: CampusReport;
  } | null>(null);
  const [returning, setReturning] = useState(false);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const myReports = useMemo(
    () => reports.filter((r) => r.ownerUid === user.uid),
    [reports, user.uid],
  );

  const filteredReports = useMemo(() => {
    return myReports.filter((r) => {
      if (r.status === 'Archived' && statusFilter !== 'Archived') return false;
      if (typeFilter !== 'all' && r.type !== typeFilter) return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      return true;
    });
  }, [myReports, typeFilter, statusFilter]);

  const reportById = useMemo(
    () => new Map(reports.map((r) => [r.id, r])),
    [reports],
  );

  const counts = useMemo(
    () => ({
      total: myReports.filter((r) => r.status !== 'Archived').length,
      lost: myReports.filter((r) => r.type === 'lost' && r.status !== 'Archived').length,
      found: myReports.filter((r) => r.type === 'found' && r.status !== 'Archived').length,
      potential: myReports.filter((r) => r.status === 'Potential Match').length,
      returned: myReports.filter((r) => r.status === 'Returned').length,
    }),
    [myReports],
  );

  const todayStr = new Date().toISOString().slice(0, 10);

  const openEditModal = (r: CampusReport) => {
    setEditingReport(r);
    setEditTitle(r.title);
    setEditCategory(r.category);
    setEditColor(r.color);
    setEditLocation(r.location);
    setEditDate(r.date);
    setEditDescription(r.description);
    setEditHolding(r.holdingLocation ?? '');
    setEditError('');
    setError('');
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingReport || savingEdit) return;
    if (editTitle.trim().length < 3 || editDescription.trim().length < 10) {
      setEditError('Item name must be at least 3 characters and description at least 10 characters.');
      return;
    }
    if (editLocation.trim().length < 2) {
      setEditError('Location must be at least 2 characters.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(editDate) || editDate > todayStr) {
      setEditError('Please enter a valid date that is not in the future.');
      return;
    }
    setSavingEdit(true);
    setEditError('');
    setError('');
    try {
      await updateReportDetailsOwner(editingReport.id, {
        title: editTitle,
        category: editCategory,
        color: editColor,
        location: editLocation,
        date: editDate,
        description: editDescription,
        holdingLocation: editingReport.type === 'found' ? editHolding : undefined,
      });
      setNotice(`Updated report ${editingReport.id}.`);
      setEditingReport(null);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Unable to save report edits.');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleOpenReturnModal = (report: CampusReport) => {
    const confirmedMatch = matches.find(
      (m) =>
        m.status === 'confirmed' &&
        (m.lostReportId === report.id || m.foundReportId === report.id),
    );
    const counterpartId = confirmedMatch
      ? confirmedMatch.lostReportId === report.id
        ? confirmedMatch.foundReportId
        : confirmedMatch.lostReportId
      : undefined;
    const counterpart = counterpartId ? reportById.get(counterpartId) : undefined;
    setReturnTarget({ report, confirmedMatch, counterpart });
  };

  const handleConfirmReturn = async (verificationNote: string) => {
    if (!returnTarget) return;
    setReturning(true);
    setError('');
    setNotice('');
    try {
      if (returnTarget.confirmedMatch) {
        const lostReport =
          returnTarget.report.type === 'lost'
            ? returnTarget.report
            : returnTarget.counterpart;
        const foundReport =
          returnTarget.report.type === 'found'
            ? returnTarget.report
            : returnTarget.counterpart;
        await markConfirmedMatchReturned(
          returnTarget.confirmedMatch,
          user,
          lostReport,
          foundReport,
          verificationNote,
        );
      } else {
        await confirmReportReturn(returnTarget.report.id, user, verificationNote);
      }
      setNotice(`Marked ${returnTarget.report.title} as Returned.`);
      const completed = returnTarget;
      setReturnTarget(null);
      onReturnSuccess?.({
        report: { ...completed.report, status: 'Returned' },
        counterpartReport: completed.counterpart
          ? { ...completed.counterpart, status: 'Returned' }
          : undefined,
        returnedAtIso: new Date().toISOString(),
        verificationNote: verificationNote || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to mark item as returned.');
    } finally {
      setReturning(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-stone-light">
        <div>
          <p className="text-xs uppercase tracking-[0.12em] font-semibold text-sienna mb-1.5">
            Personal Submission Log
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-espresso">
            My Reports
          </h1>
          <p className="text-sm text-espresso-muted mt-1.5">
            Track status updates, edit item details, and confirm returns for belongings you reported.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('report-lost')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-coral rounded-lg hover:bg-coral-deep cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Report Lost</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('report-found')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-espresso bg-white border border-stone rounded-lg hover:bg-linen-soft cursor-pointer whitespace-nowrap"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Report Found</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-stone-light rounded-xl p-4">
          <p className="text-xs font-medium text-espresso-muted">Submitted Reports</p>
          <p className="font-display text-2xl font-semibold text-espresso tabular-nums mt-1">
            {counts.total}
          </p>
        </div>
        <div className="bg-white border border-stone-light rounded-xl p-4">
          <p className="text-xs font-medium text-espresso-muted">Lost / Found</p>
          <p className="font-display text-2xl font-semibold text-espresso tabular-nums mt-1">
            {counts.lost} <span className="text-stone font-normal">/</span> {counts.found}
          </p>
        </div>
        <div className="bg-white border border-stone-light rounded-xl p-4">
          <p className="text-xs font-medium text-espresso-muted">Potential Matches</p>
          <p className="font-display text-2xl font-semibold text-sienna tabular-nums mt-1">
            {counts.potential}
          </p>
        </div>
        <div className="bg-white border border-stone-light rounded-xl p-4">
          <p className="text-xs font-medium text-espresso-muted">Returned</p>
          <p className="font-display text-2xl font-semibold text-espresso tabular-nums mt-1">
            {counts.returned}
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-white border border-clay/35 text-sm text-clay flex items-center gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {notice && (
        <div className="p-4 rounded-xl bg-white border border-sienna/35 text-sm text-espresso flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-sienna shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      <div className="bg-white border border-stone-light rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 bg-linen-deep border border-stone-light rounded-lg">
          {(['all', 'lost', 'found'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                typeFilter === t
                  ? 'bg-white text-espresso border border-stone-light'
                  : 'text-espresso-muted hover:text-espresso'
              }`}
            >
              {t === 'all' ? 'All Types' : t === 'lost' ? 'Lost Items' : 'Found Items'}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | ReportStatus)}
          aria-label="Filter my reports by status"
          className="px-3 py-2 text-xs font-medium bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
        >
          <option value="All">All Active Statuses</option>
          {REPORT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {filteredReports.length === 0 ? (
        <EmptyStateCard
          title={
            myReports.length === 0
              ? 'You have not submitted any reports yet'
              : 'No reports match these filters'
          }
          description={
            myReports.length === 0
              ? 'Report a lost or found belonging to start rule-based smart matching and receive match notifications.'
              : 'Try resetting your type or status filters to view all of your submitted items.'
          }
          actions={
            myReports.length === 0
              ? [
                  {
                    label: 'Report Lost Item',
                    onClick: () => onNavigate('report-lost'),
                    variant: 'primary',
                  },
                  {
                    label: 'Report Found Item',
                    onClick: () => onNavigate('report-found'),
                    variant: 'secondary',
                  },
                ]
              : [
                  {
                    label: 'Show All My Reports',
                    onClick: () => {
                      setTypeFilter('all');
                      setStatusFilter('All');
                    },
                    variant: 'secondary',
                  },
                ]
          }
        />
      ) : (
        <div className="space-y-4">
          {filteredReports.map((report) => {
            const pendingMatchCount = matches.filter(
              (m) =>
                m.status === 'pending_review' &&
                (m.lostReportId === report.id || m.foundReportId === report.id),
            ).length;
            const hasConfirmedMatch = matches.some(
              (m) =>
                m.status === 'confirmed' &&
                (m.lostReportId === report.id || m.foundReportId === report.id),
            );
            const canMarkReturned =
              report.status !== 'Returned' &&
              report.status !== 'Archived' &&
              (hasConfirmedMatch || report.status === 'Claimed' || user.isAdmin);

            return (
              <article
                key={report.id}
                className="group bg-white border border-stone-light rounded-xl p-4 sm:p-5 flex flex-col md:flex-row gap-5 items-start"
              >
                <button
                  type="button"
                  onClick={() => onSelectReport(report.id)}
                  className="w-full md:w-44 aspect-[4/3] rounded-lg overflow-hidden border border-stone-light shrink-0 cursor-pointer"
                >
                  <ItemMedia
                    imageUrl={report.imageUrl}
                    title={report.title}
                    category={report.category}
                    className="w-full h-full"
                  />
                </button>

                <div className="flex-1 min-w-0 space-y-2.5 w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-espresso-muted">
                      <span
                        className={`uppercase tracking-[0.07em] font-semibold ${
                          report.type === 'lost' ? 'text-sienna' : 'text-espresso'
                        }`}
                      >
                        {report.type === 'lost' ? 'Lost Item' : 'Found Item'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 font-medium text-espresso-light">
                        <CategoryIcon category={report.category} className="w-3.5 h-3.5 text-sienna" />
                        <span>{report.category}</span>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{report.id}</span>
                    </div>

                    <StatusLabel status={report.status} />
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectReport(report.id)}
                    className="font-display text-lg font-semibold text-espresso hover:text-sienna text-left cursor-pointer"
                  >
                    {report.title}
                  </button>

                  <p className="text-sm text-espresso-light line-clamp-2">{report.description}</p>

                  <p className="text-xs text-espresso-muted">
                    {report.location} · {report.color} ·{' '}
                    <span className="font-mono tabular-nums">{report.date}</span>
                    {pendingMatchCount > 0 && (
                      <>
                        {' · '}
                        <button
                          type="button"
                          onClick={() => onNavigate('ai-matches')}
                          className="font-semibold text-sienna hover:underline cursor-pointer tabular-nums"
                        >
                          {pendingMatchCount} potential{' '}
                          {pendingMatchCount === 1 ? 'match' : 'matches'} to review
                        </button>
                      </>
                    )}
                  </p>

                  <div className="pt-2.5 border-t border-stone-light flex flex-wrap items-center justify-between gap-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectReport(report.id)}
                      className="text-xs font-semibold text-sienna hover:text-sienna-dark cursor-pointer"
                    >
                      View Details &amp; Matches →
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      {report.status !== 'Returned' && report.status !== 'Archived' && (
                        <button
                          type="button"
                          onClick={() => openEditModal(report)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-espresso bg-white border border-stone rounded-lg hover:bg-linen-soft cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                      )}

                      {canMarkReturned && (
                        <button
                          type="button"
                          onClick={() => handleOpenReturnModal(report)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-coral rounded-lg hover:bg-coral-deep cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Confirm &amp; Mark Returned</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editingReport && (
        <div
          className="fixed inset-0 z-50 bg-espresso/45 backdrop-blur-[1px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-stone-light rounded-2xl shadow-lg max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-lg font-semibold text-espresso">
                Edit Report · {editingReport.id}
              </h2>
              <button
                type="button"
                disabled={savingEdit}
                onClick={() => setEditingReport(null)}
                aria-label="Close edit modal"
                className="p-1 text-espresso-muted hover:text-espresso cursor-pointer disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {editError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-sienna-soft/40 border border-clay/35 text-xs text-clay flex items-start gap-2"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{editError}</span>
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-espresso mb-1">Item Name</label>
                <input
                  type="text"
                  maxLength={120}
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-espresso mb-1">Category</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
                  >
                    {ITEM_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-espresso mb-1">Colour</label>
                  <select
                    value={editColor}
                    onChange={(e) => setEditColor(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
                  >
                    {ITEM_COLORS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-espresso mb-1">Location</label>
                  <input
                    type="text"
                    maxLength={120}
                    value={editLocation}
                    onChange={(e) => setEditLocation(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-espresso mb-1">Date</label>
                  <input
                    type="date"
                    max={todayStr}
                    value={editDate}
                    onChange={(e) => setEditDate(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
                  />
                </div>
              </div>

              {editingReport.type === 'found' && (
                <div>
                  <label className="block text-xs font-semibold text-espresso mb-1">
                    Holding Desk / Pickup Location
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={editHolding}
                    onChange={(e) => setEditHolding(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-espresso mb-1">Description</label>
                <textarea
                  rows={3}
                  maxLength={1500}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-2 border-t border-stone-light">
                <button
                  type="button"
                  disabled={savingEdit}
                  onClick={() => setEditingReport(null)}
                  className="px-4 py-2 text-xs font-semibold text-espresso bg-white border border-stone hover:bg-linen-soft rounded-lg cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-coral rounded-lg hover:bg-coral-deep cursor-pointer disabled:opacity-60"
                >
                  {savingEdit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>{savingEdit ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmReturnModal
        open={Boolean(returnTarget)}
        itemTitle={returnTarget?.report.title ?? ''}
        itemId={returnTarget?.report.id ?? ''}
        counterpartTitle={returnTarget?.counterpart?.title}
        submitting={returning}
        onClose={() => setReturnTarget(null)}
        onConfirm={handleConfirmReturn}
      />
    </div>
  );
}

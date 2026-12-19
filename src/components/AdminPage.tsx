import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { ITEM_CATEGORIES, REPORT_STATUSES } from '../constants.ts';
import {
  confirmReportReturn,
  deleteReportAdmin,
  reviewMatchDecision,
  updateReportStatusAdmin,
} from '../lib/firestoreService.ts';
import { isSafeImageUrl } from '../lib/imageUtils.ts';
import type {
  AIMatchSuggestion,
  CampusReport,
  EnrichedAIMatch,
  MatchStatus,
  ReportStatus,
  ReportType,
  UserSession,
} from '../types.ts';
import { CategoryIcon } from './CategoryIcon.tsx';
import { ConfirmReturnModal } from './ConfirmReturnModal.tsx';
import { EmptyStateCard } from './EmptyStateCard.tsx';
import { StatusLabel } from './StatusLabel.tsx';
import type { ReturnSuccessPayload } from './ReturnSuccessModal.tsx';

interface AdminPageProps {
  user: UserSession;
  reports: CampusReport[];
  matches: AIMatchSuggestion[];
  onSelectReport: (id: string) => void;
  onReturnSuccess?: (payload: ReturnSuccessPayload) => void;
}

export function AdminPage({ user, reports, matches, onSelectReport, onReturnSuccess }: AdminPageProps) {
  const [activeTab, setActiveTab] = useState<'reports' | 'matches'>('reports');

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | ReportType>('all');
  const [statusFilter, setStatusFilter] = useState<'All' | ReportStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const [matchSearch, setMatchSearch] = useState('');
  const [matchStatusFilter, setMatchStatusFilter] = useState<'all' | MatchStatus>('all');
  const [reviewingMatchId, setReviewingMatchId] = useState<string | null>(null);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [editingNoteReport, setEditingNoteReport] = useState<CampusReport | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const [returnTargetReport, setReturnTargetReport] = useState<CampusReport | null>(null);
  const [confirmingReturn, setConfirmingReturn] = useState(false);

  const [deletingReport, setDeletingReport] = useState<CampusReport | null>(null);
  const [deleting, setDeleting] = useState(false);

  const reportMap = useMemo(() => new Map(reports.map((r) => [r.id, r])), [reports]);

  const enrichedMatches = useMemo<EnrichedAIMatch[]>(() => {
    return matches
      .map((m) => {
        const lostReport = reportMap.get(m.lostReportId);
        const foundReport = reportMap.get(m.foundReportId);
        if (!lostReport || !foundReport) return null;
        return { ...m, lostReport, foundReport };
      })
      .filter((m): m is EnrichedAIMatch => m !== null)
      .sort((a, b) => b.matchPercentage - a.matchPercentage);
  }, [matches, reportMap]);

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (typeFilter !== 'all' && r.type !== typeFilter) return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
      if (q) {
        const hay = `${r.id} ${r.title} ${r.location} ${r.category} ${r.color}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reports, search, typeFilter, statusFilter, categoryFilter]);

  const filteredMatches = useMemo(() => {
    const q = matchSearch.trim().toLowerCase();
    return enrichedMatches.filter((m) => {
      if (matchStatusFilter !== 'all' && m.status !== matchStatusFilter) return false;
      if (q) {
        const hay = `${m.id} ${m.lostReport.title} ${m.lostReport.id} ${m.foundReport.title} ${m.foundReport.id} ${m.reviewedByName ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [enrichedMatches, matchSearch, matchStatusFilter]);

  if (!user.isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-white border border-stone-light rounded-2xl p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-xl bg-sienna-soft border border-sienna/25 text-sienna flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-display text-xl font-semibold text-espresso">
            Administrator Access Required
          </h1>
          <p className="text-sm text-espresso-muted leading-relaxed">
            You are currently signed in as{' '}
            <span className="font-semibold text-espresso">{user.email}</span>. Only authorized
            campus lost &amp; found administrators can update global report statuses or remove
            records.
          </p>
        </div>
      </div>
    );
  }

  const handleStatusChange = async (report: CampusReport, nextStatus: ReportStatus) => {
    if (nextStatus === 'Returned') {
      setReturnTargetReport(report);
      return;
    }

    setUpdatingId(report.id);
    setError('');
    setNotice('');
    try {
      await updateReportStatusAdmin(report.id, nextStatus);
      setNotice(`Updated ${report.id} status to ${nextStatus}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update report status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmAdminReturn = async (verificationNote: string) => {
    if (!returnTargetReport) return;
    setConfirmingReturn(true);
    setError('');
    setNotice('');
    try {
      await confirmReportReturn(returnTargetReport.id, user, verificationNote);
      setNotice(`Verified handoff and marked ${returnTargetReport.id} as Returned.`);
      const completedReport = returnTargetReport;
      setReturnTargetReport(null);
      onReturnSuccess?.({
        report: { ...completedReport, status: 'Returned' },
        returnedAtIso: new Date().toISOString(),
        verificationNote: verificationNote || undefined,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to mark report as returned.');
    } finally {
      setConfirmingReturn(false);
    }
  };

  const handleSaveNote = async () => {
    if (!editingNoteReport) return;
    setSavingNote(true);
    setError('');
    try {
      await updateReportStatusAdmin(editingNoteReport.id, editingNoteReport.status, noteDraft);
      setNotice(`Saved desk note for ${editingNoteReport.id}.`);
      setEditingNoteReport(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save note.');
    } finally {
      setSavingNote(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingReport) return;
    setDeleting(true);
    setError('');
    try {
      await deleteReportAdmin(deletingReport.id);
      setNotice(`Removed report ${deletingReport.id}.`);
      setDeletingReport(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete report.');
    } finally {
      setDeleting(false);
    }
  };

  const handleMatchDecision = async (
    match: EnrichedAIMatch,
    decision: 'confirmed' | 'dismissed',
  ) => {
    setReviewingMatchId(match.id);
    setError('');
    setNotice('');
    try {
      await reviewMatchDecision(
        match,
        user,
        decision,
        decision === 'confirmed'
          ? 'Confirmed from Admin Desk'
          : 'Rejected from Admin Desk',
        match.lostReport,
        match.foundReport,
      );
      setNotice(
        `Match ${match.id} marked as ${decision === 'confirmed' ? 'Confirmed' : 'Rejected'}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update match status.');
    } finally {
      setReviewingMatchId(null);
    }
  };

  const confirmedMatchCount = enrichedMatches.filter((m) => m.status === 'confirmed').length;
  const rejectedMatchCount = enrichedMatches.filter((m) => m.status === 'dismissed').length;
  const pendingMatchCount = enrichedMatches.filter((m) => m.status === 'pending_review').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6 border-b border-stone-light">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.1em] font-semibold text-sienna mb-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Campus Desk Administration</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-espresso">
            Admin Desk &amp; Record Management
          </h1>
        </div>
        <p className="text-xs text-espresso-muted">
          Signed in as <span className="font-semibold text-espresso">{user.email}</span>
        </p>
      </div>

      {/* Compact Desk Summary Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <div className="bg-white border border-stone-light rounded-xl p-4">
          <p className="text-xs font-medium text-espresso-muted">All Reports</p>
          <p className="font-display text-2xl font-semibold text-espresso tabular-nums mt-1">
            {reports.length}
          </p>
        </div>
        <div className="bg-white border border-stone-light rounded-xl p-4">
          <p className="text-xs font-medium text-espresso-muted">Lost</p>
          <p className="font-display text-2xl font-semibold text-sienna tabular-nums mt-1">
            {reports.filter((r) => r.status === 'Lost').length}
          </p>
        </div>
        <div className="bg-white border border-stone-light rounded-xl p-4">
          <p className="text-xs font-medium text-espresso-muted">Found</p>
          <p className="font-display text-2xl font-semibold text-espresso tabular-nums mt-1">
            {reports.filter((r) => r.status === 'Found').length}
          </p>
        </div>
        <div className="bg-white border border-stone-light rounded-xl p-4">
          <p className="text-xs font-medium text-espresso-muted">Potential Match</p>
          <p className="font-display text-2xl font-semibold text-sienna-dark tabular-nums mt-1">
            {reports.filter((r) => r.status === 'Potential Match').length}
          </p>
        </div>
        <div className="bg-white border border-stone-light rounded-xl p-4">
          <p className="text-xs font-medium text-espresso-muted">Claimed</p>
          <p className="font-display text-2xl font-semibold text-espresso-light tabular-nums mt-1">
            {reports.filter((r) => r.status === 'Claimed').length}
          </p>
        </div>
        <div className="bg-white border border-stone-light rounded-xl p-4">
          <p className="text-xs font-medium text-espresso-muted">Returned</p>
          <p className="font-display text-2xl font-semibold text-espresso tabular-nums mt-1">
            {reports.filter((r) => r.status === 'Returned').length}
          </p>
        </div>
      </div>

      {/* Workspace Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center p-1 bg-linen-deep border border-stone-light rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'reports'
                ? 'bg-white text-espresso border border-stone-light'
                : 'text-espresso-muted hover:text-espresso'
            }`}
          >
            Lost &amp; Found Records ({reports.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('matches')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'matches'
                ? 'bg-white text-espresso border border-stone-light'
                : 'text-espresso-muted hover:text-espresso'
            }`}
          >
            Match Records ({enrichedMatches.length})
          </button>
        </div>

        {activeTab === 'matches' && (
          <div className="flex flex-wrap items-center gap-4 text-xs text-espresso-muted tabular-nums">
            <span>
              Needs Review: <strong className="text-sienna">{pendingMatchCount}</strong>
            </span>
            <span>
              Confirmed: <strong className="text-espresso">{confirmedMatchCount}</strong>
            </span>
            <span>
              Rejected: <strong className="text-espresso-light">{rejectedMatchCount}</strong>
            </span>
          </div>
        )}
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

      {activeTab === 'reports' ? (
        <>
          <div className="bg-white border border-stone-light rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            <div className="relative lg:col-span-5">
              <Search className="w-4 h-4 text-espresso-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by ID, item name, location..."
                aria-label="Filter admin table"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone rounded-lg text-espresso placeholder:text-espresso-muted/70 focus:outline-none focus:border-sienna"
              />
            </div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | ReportType)}
              aria-label="Filter by lost or found type"
              className="lg:col-span-2 px-3 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
            >
              <option value="all">Lost &amp; Found</option>
              <option value="lost">Lost Only</option>
              <option value="found">Found Only</option>
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
              className="lg:col-span-3 px-3 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
            >
              <option value="All">All Categories</option>
              {ITEM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'All' | ReportStatus)}
              aria-label="Filter by status"
              className="lg:col-span-2 px-3 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
            >
              <option value="All">All Statuses</option>
              {REPORT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {filteredReports.length === 0 ? (
            <EmptyStateCard
              compact
              title="No reports match the current admin filter"
              description="Adjust your search keywords, type, category, or status selector to inspect campus reports."
              actions={[
                {
                  label: 'Reset Filters',
                  onClick: () => {
                    setSearch('');
                    setTypeFilter('all');
                    setStatusFilter('All');
                    setCategoryFilter('All');
                  },
                  variant: 'secondary',
                },
              ]}
            />
          ) : (
            <div className="bg-white border border-stone-light rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-light bg-linen-soft text-xs font-semibold text-espresso-light uppercase tracking-[0.05em]">
                      <th className="py-3.5 px-4">Item</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Location</th>
                      <th className="py-3.5 px-4">Date</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4">Update Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-light/70 text-sm">
                    {filteredReports.map((report) => (
                      <tr key={report.id} className="hover:bg-linen-soft/60 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3 min-w-[220px]">
                            <button
                              type="button"
                              onClick={() => onSelectReport(report.id)}
                              className="w-12 h-9 rounded-md overflow-hidden border border-stone-light bg-linen-soft flex items-center justify-center shrink-0 cursor-pointer"
                            >
                              {isSafeImageUrl(report.imageUrl) ? (
                                <img
                                  src={report.imageUrl}
                                  alt={report.title}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <CategoryIcon
                                  category={report.category}
                                  className="w-4 h-4 text-espresso-muted"
                                />
                              )}
                            </button>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => onSelectReport(report.id)}
                                className="font-medium text-espresso hover:text-sienna text-left cursor-pointer block truncate max-w-[240px]"
                              >
                                {report.title}
                              </button>
                              <div className="flex items-center gap-1.5 text-xs text-espresso-muted">
                                <span
                                  className={`font-semibold ${
                                    report.type === 'lost' ? 'text-sienna' : 'text-espresso'
                                  }`}
                                >
                                  {report.type === 'lost' ? 'Lost' : 'Found'}
                                </span>
                                <span>·</span>
                                <span className="font-mono tabular-nums">{report.id}</span>
                              </div>
                              {report.adminNote && (
                                <p className="text-xs text-espresso-muted truncate max-w-[240px]">
                                  Note: {report.adminNote}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-espresso-light">
                            <CategoryIcon category={report.category} className="w-3.5 h-3.5 text-sienna" />
                            <span>{report.category}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-espresso-light whitespace-nowrap">
                          {report.location}
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-espresso-muted tabular-nums whitespace-nowrap">
                          {report.date}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <StatusLabel status={report.status} />
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-2">
                            <select
                              value={report.status}
                              disabled={updatingId === report.id}
                              onChange={(e) =>
                                handleStatusChange(report, e.target.value as ReportStatus)
                              }
                              aria-label={`Change status for ${report.title}`}
                              className="px-2.5 py-1.5 text-xs font-medium bg-white border border-stone rounded-md text-espresso focus:outline-none focus:border-sienna disabled:opacity-50"
                            >
                              {REPORT_STATUSES.map((s) => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                            {updatingId === report.id && (
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-sienna" />
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingNoteReport(report);
                                setNoteDraft(report.adminNote || '');
                              }}
                              title="Edit Desk Note"
                              className="p-1.5 text-espresso-muted hover:text-espresso rounded-md hover:bg-linen-soft cursor-pointer"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeletingReport(report)}
                              title="Delete Report"
                              className="p-1.5 text-espresso-muted hover:text-clay rounded-md hover:bg-linen-soft cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      ) : (
        <>
          <div className="bg-white border border-stone-light rounded-xl p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-espresso-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={matchSearch}
                onChange={(e) => setMatchSearch(e.target.value)}
                placeholder="Filter matches by ID, item title, or reviewer..."
                aria-label="Filter match records"
                className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-stone rounded-lg text-espresso placeholder:text-espresso-muted/70 focus:outline-none focus:border-sienna"
              />
            </div>
            <select
              value={matchStatusFilter}
              onChange={(e) => setMatchStatusFilter(e.target.value as 'all' | MatchStatus)}
              aria-label="Filter by match status"
              className="px-3 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
            >
              <option value="all">All Match Statuses</option>
              <option value="pending_review">Needs Review</option>
              <option value="confirmed">Confirmed</option>
              <option value="dismissed">Rejected</option>
            </select>
          </div>

          {filteredMatches.length === 0 ? (
            <EmptyStateCard
              compact
              title="No match records found"
              description="Adjust your search or status filter, or run a Smart Match Scan from the Smart Matches page."
              actions={[
                {
                  label: 'Reset Match Filters',
                  onClick: () => {
                    setMatchSearch('');
                    setMatchStatusFilter('all');
                  },
                  variant: 'secondary',
                },
              ]}
            />
          ) : (
            <div className="bg-white border border-stone-light rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-light bg-linen-soft text-xs font-semibold text-espresso-light uppercase tracking-[0.05em]">
                      <th className="py-3.5 px-4">Match</th>
                      <th className="py-3.5 px-4">Lost Report</th>
                      <th className="py-3.5 px-4">Found Report</th>
                      <th className="py-3.5 px-4">Score</th>
                      <th className="py-3.5 px-4">Decision</th>
                      <th className="py-3.5 px-4">Reviewer &amp; Note</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-light/70 text-sm">
                    {filteredMatches.map((match) => {
                      const isBusy = reviewingMatchId === match.id;
                      return (
                        <tr key={match.id} className="hover:bg-linen-soft/60 transition-colors">
                          <td className="py-3.5 px-4 font-mono text-xs font-semibold text-espresso-muted tabular-nums whitespace-nowrap">
                            {match.id}
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => onSelectReport(match.lostReport.id)}
                              className="font-medium text-espresso hover:text-sienna text-left inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span className="truncate max-w-[180px]">{match.lostReport.title}</span>
                              <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                            </button>
                            <p className="text-xs text-sienna font-mono">{match.lostReport.id}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => onSelectReport(match.foundReport.id)}
                              className="font-medium text-espresso hover:text-sienna text-left inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span className="truncate max-w-[180px]">{match.foundReport.title}</span>
                              <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
                            </button>
                            <p className="text-xs text-espresso-muted font-mono">
                              {match.foundReport.id}
                            </p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="font-mono text-sm font-semibold text-sienna tabular-nums">
                              {match.matchPercentage}%
                            </span>
                            <p className="text-xs text-espresso-muted">{match.confidenceLabel}</p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            {match.status === 'confirmed' && (
                              <span className="text-xs font-semibold text-espresso">Confirmed</span>
                            )}
                            {match.status === 'dismissed' && (
                              <span className="text-xs font-semibold text-espresso-muted">
                                Rejected
                              </span>
                            )}
                            {match.status === 'pending_review' && (
                              <span className="text-xs font-semibold text-sienna">
                                Needs Review
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-xs text-espresso-light max-w-[220px]">
                            <p className="font-medium text-espresso truncate">
                              {match.reviewedByName || 'Pending'}
                            </p>
                            {match.reviewNote && (
                              <p className="text-espresso-muted truncate">{match.reviewNote}</p>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              {match.status !== 'confirmed' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleMatchDecision(match, 'confirmed')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-white bg-coral rounded-md hover:bg-coral-deep cursor-pointer disabled:opacity-50"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  <span>Confirm</span>
                                </button>
                              )}
                              {match.status !== 'dismissed' && (
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleMatchDecision(match, 'dismissed')}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-espresso bg-white border border-stone rounded-md hover:bg-linen-soft cursor-pointer disabled:opacity-50"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  <span>Reject</span>
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {editingNoteReport && (
        <div className="fixed inset-0 z-50 bg-espresso/45 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-stone-light rounded-2xl shadow-lg max-w-md w-full p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-espresso">
              Update Desk Note · {editingNoteReport.id}
            </h2>
            <p className="text-xs text-espresso-muted">{editingNoteReport.title}</p>
            <textarea
              rows={3}
              maxLength={500}
              value={noteDraft}
              onChange={(e) => setNoteDraft(e.target.value)}
              placeholder="Record verification details, ID check, or pickup desk..."
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
            />
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingNoteReport(null)}
                className="px-4 py-2 text-xs font-semibold text-espresso bg-white border border-stone hover:bg-linen-soft rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSaveNote}
                disabled={savingNote}
                className="px-4 py-2 text-xs font-semibold text-white bg-coral rounded-lg hover:bg-coral-deep cursor-pointer disabled:opacity-60"
              >
                {savingNote ? 'Saving...' : 'Save Note'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmReturnModal
        open={Boolean(returnTargetReport)}
        itemTitle={returnTargetReport?.title ?? ''}
        itemId={returnTargetReport?.id ?? ''}
        submitting={confirmingReturn}
        onClose={() => setReturnTargetReport(null)}
        onConfirm={handleConfirmAdminReturn}
      />

      {deletingReport && (
        <div className="fixed inset-0 z-50 bg-espresso/45 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-stone-light rounded-2xl shadow-lg max-w-md w-full p-6 space-y-4">
            <h2 className="font-display text-lg font-semibold text-espresso">
              Delete Report {deletingReport.id}?
            </h2>
            <p className="text-sm text-espresso-light">
              This permanently deletes <span className="font-semibold">{deletingReport.title}</span>{' '}
              and its protected contact record from Firestore.
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingReport(null)}
                className="px-4 py-2 text-xs font-semibold text-espresso bg-white border border-stone hover:bg-linen-soft rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-4 py-2 text-xs font-semibold text-white bg-clay rounded-lg hover:opacity-90 cursor-pointer disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Report'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

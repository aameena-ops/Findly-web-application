import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCircle2,
  Eye,
  Info,
  Loader2,
  MapPin,
  RefreshCw,
  Scale,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import {
  fetchActiveReportsFromFirestore,
  markConfirmedMatchReturned,
  reviewMatchDecision,
  saveGeminiMatchCandidates,
} from '../lib/firestoreService.ts';
import type {
  AIMatchSuggestion,
  CampusReport,
  EnrichedAIMatch,
  UserSession,
} from '../types.ts';
import { CategoryIcon } from './CategoryIcon.tsx';
import { ConfirmReturnModal } from './ConfirmReturnModal.tsx';
import { ItemMedia } from './ItemMedia.tsx';
import {
  MATCH_COLOR_SWATCHES,
  MatchScoreRing,
  parseRealMatchFactors,
  useCountUpNumber,
} from './matchVisuals.tsx';
import { StatusLabel } from './StatusLabel.tsx';
import {
  EmptyMatchesIllustration,
  RetroBurstCluster,
  RetroHeadingMark,
} from './RetroPopGraphics.tsx';
import { CategoryMiniIllustration } from './three/CategoryMiniIllustration.tsx';
import { CategoryPreview3D } from './three/CategoryPreview3D.tsx';
import { MatchBridge3D } from './three/MatchBridge3D.tsx';
import type { ReturnSuccessPayload } from './ReturnSuccessModal.tsx';

interface AIMatchingPageProps {
  user: UserSession;
  reports: CampusReport[];
  matches: AIMatchSuggestion[];
  loading?: boolean;
  onSelectReport: (reportId: string) => void;
  onReturnSuccess?: (payload: ReturnSuccessPayload) => void;
}

function MatchStageHeadline({
  match,
  met,
}: {
  match: EnrichedAIMatch;
  met: boolean;
}) {
  const counted = useCountUpNumber(match.matchPercentage, `${match.id}-${met}`, 720);
  const label =
    match.status === 'confirmed'
      ? 'Confirmed Match'
      : match.status === 'dismissed'
        ? 'Rejected Match'
        : met
          ? 'Potential Match Found'
          : 'Comparing Reports...';

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-all duration-300 ${
            match.status === 'confirmed'
              ? 'bg-coral text-white border-coral-deep'
              : met
                ? 'bg-mustard text-plum border-[#CE9B2B]/60 animate-pop-in'
                : 'bg-white text-espresso-muted border-stone-light'
          }`}
        >
          {match.status === 'confirmed' ? (
            <CheckCircle2 className="w-3.5 h-3.5" />
          ) : (
            <Sparkles className="w-3.5 h-3.5" />
          )}
          <span>{label}</span>
        </span>
        <span className="text-xs text-espresso-muted truncate hidden sm:inline">
          {match.lostReport.title} &amp; {match.foundReport.title}
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span className="font-display text-xl font-bold text-espresso tabular-nums">
          {counted}%
        </span>
        <span className="text-xs font-medium text-espresso-muted">
          {match.confidenceLabel}
        </span>
      </div>
    </div>
  );
}

function MatchingLoaderCard({ message, detail }: { message: string; detail: string }) {
  return (
    <div className="bg-white border border-stone-light rounded-3xl p-8 sm:p-12 text-center space-y-5">
      <div className="flex items-center justify-center gap-4 sm:gap-8">
        <div className="animate-loading-bob">
          <CategoryMiniIllustration category="Bags & Backpacks" className="w-16 h-16 sm:w-20 sm:h-20" />
        </div>

        <svg viewBox="0 0 110 46" fill="none" className="w-20 sm:w-28 h-auto shrink-0" aria-hidden="true">
          <path
            d="M8 34 Q55 -4 102 34"
            stroke="#79518F"
            strokeWidth="2.5"
            strokeDasharray="6 4"
            strokeLinecap="round"
            className="animate-dash-flow"
          />
          <circle cx="55" cy="15" r="6" fill="#E7B33F" stroke="#FFFFFF" strokeWidth="2" />
        </svg>

        <div className="animate-loading-bob" style={{ animationDelay: '350ms' }}>
          <CategoryMiniIllustration category="Water Bottles & Gear" className="w-16 h-16 sm:w-20 sm:h-20" />
        </div>
      </div>

      <div className="space-y-1.5 max-w-md mx-auto">
        <p className="inline-flex items-center justify-center gap-2 font-display text-lg font-semibold text-espresso">
          <Loader2 className="w-4 h-4 animate-spin text-sienna" />
          <span>{message}</span>
        </p>
        <p className="text-sm text-espresso-muted leading-relaxed">{detail}</p>
      </div>
    </div>
  );
}

export function AIMatchingPage({
  user,
  reports,
  matches,
  loading = false,
  onSelectReport,
  onReturnSuccess,
}: AIMatchingPageProps) {
  const [filterTab, setFilterTab] = useState<'all' | 'pending_review' | 'confirmed' | 'dismissed'>('all');
  const [scanning, setScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState('');
  const [scanError, setScanError] = useState('');
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [dismissingId, setDismissingId] = useState<string | null>(null);
  const [returnTargetMatch, setReturnTargetMatch] = useState<EnrichedAIMatch | null>(null);
  const [returning, setReturning] = useState(false);
  const [noteByMatch, setNoteByMatch] = useState<Record<string, string>>({});

  const [focusedMatchId, setFocusedMatchId] = useState<string | null>(null);
  const [stageMet, setStageMet] = useState(false);
  const [confirmedPulse, setConfirmedPulse] = useState(0);
  const [confirmBanner, setConfirmBanner] = useState<{
    matchId: string;
    lostTitle: string;
    foundTitle: string;
  } | null>(null);

  const enrichedMatches = useMemo<EnrichedAIMatch[]>(() => {
    const reportMap = new Map(reports.map((r) => [r.id, r]));
    return matches
      .map((m) => {
        const lostReport = reportMap.get(m.lostReportId);
        const foundReport = reportMap.get(m.foundReportId);
        if (!lostReport || !foundReport) return null;
        return { ...m, lostReport, foundReport };
      })
      .filter((m): m is EnrichedAIMatch => m !== null)
      .sort((a, b) => b.matchPercentage - a.matchPercentage);
  }, [reports, matches]);

  const filteredMatches = useMemo(() => {
    if (filterTab === 'all') return enrichedMatches;
    return enrichedMatches.filter((m) => m.status === filterTab);
  }, [enrichedMatches, filterTab]);

  const counts = useMemo(
    () => ({
      all: enrichedMatches.length,
      pending_review: enrichedMatches.filter((m) => m.status === 'pending_review').length,
      confirmed: enrichedMatches.filter((m) => m.status === 'confirmed').length,
      dismissed: enrichedMatches.filter((m) => m.status === 'dismissed').length,
    }),
    [enrichedMatches],
  );

  // Only show the 3D match animation when an actual Firestore match exists
  const activeStageMatch = useMemo<EnrichedAIMatch | null>(() => {
    if (filteredMatches.length === 0) return null;
    if (focusedMatchId) {
      const found = filteredMatches.find((m) => m.id === focusedMatchId);
      if (found) return found;
    }
    return filteredMatches[0];
  }, [filteredMatches, focusedMatchId]);

  useEffect(() => {
    setStageMet(false);
  }, [activeStageMatch?.id]);

  const handleStageMeet = useCallback(() => {
    setStageMet(true);
  }, []);

  const handleRunScan = async () => {
    setScanning(true);
    setScanError('');
    setScanMessage('');
    setConfirmBanner(null);

    try {
      const liveActiveReports = await fetchActiveReportsFromFirestore();
      const activeLost = liveActiveReports.filter((r) => r.type === 'lost');
      const activeFound = liveActiveReports.filter((r) => r.type === 'found');

      if (activeLost.length === 0 || activeFound.length === 0) {
        setScanMessage(
          'Need at least one active Lost report and one active Found report in Firestore to compare.',
        );
        return;
      }

      const response = await fetch('/api/ai/match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lostReports: activeLost, foundReports: activeFound }),
      });
      const data = (await response.json()) as {
        candidates?: Array<{
          lostReportId: string;
          foundReportId: string;
          matchPercentage: number;
          confidenceLabel: AIMatchSuggestion['confidenceLabel'];
          reasoning: string;
          matchingFactors: string[];
          cautionaryNote?: string;
        }>;
        analyzedPairs?: number;
        matchingEngine?: 'gemini-ai' | 'rule-based';
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || 'Smart matching request failed.');
      }

      const candidates = data.candidates ?? [];
      const savedCount = await saveGeminiMatchCandidates(
        user,
        candidates,
        matches,
        liveActiveReports,
      );
      if (candidates.length > 0) {
        setStageMet(false);
      }
      const engineLabel =
        data.matchingEngine === 'gemini-ai'
          ? 'Gemini AI Matching'
          : 'Rule-Based Smart Matching';
      setScanMessage(
        `Retrieved ${liveActiveReports.length} active reports from Firestore and evaluated ${data.analyzedPairs ?? activeLost.length * activeFound.length} pairs via ${engineLabel}. Identified ${candidates.length} potential ${candidates.length === 1 ? 'match' : 'matches'} (${savedCount} saved with owner alerts).`,
      );
    } catch (err) {
      setScanError(
        err instanceof Error ? err.message : 'Unable to complete smart matching scan.',
      );
    } finally {
      setScanning(false);
    }
  };

  const handleReview = async (
    match: EnrichedAIMatch,
    decision: 'confirmed' | 'dismissed',
  ) => {
    setReviewingId(match.id);
    setScanError('');
    if (decision === 'dismissed') {
      setDismissingId(match.id);
    }

    try {
      await reviewMatchDecision(
        match,
        user,
        decision,
        noteByMatch[match.id],
        match.lostReport,
        match.foundReport,
      );

      if (decision === 'confirmed') {
        setFocusedMatchId(match.id);
        setConfirmedPulse((prev) => prev + 1);
        setConfirmBanner({
          matchId: match.id,
          lostTitle: match.lostReport.title,
          foundTitle: match.foundReport.title,
        });
      }
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Unable to save match review.');
    } finally {
      setReviewingId(null);
      window.setTimeout(() => {
        setDismissingId((curr) => (curr === match.id ? null : curr));
      }, 280);
    }
  };

  const handleConfirmReturnSubmit = async (verificationNote: string) => {
    if (!returnTargetMatch) return;
    setReturning(true);
    setScanError('');
    try {
      await markConfirmedMatchReturned(
        returnTargetMatch,
        user,
        returnTargetMatch.lostReport,
        returnTargetMatch.foundReport,
        verificationNote,
      );
      setScanMessage(`Confirmed match ${returnTargetMatch.id} marked as Returned.`);
      const completedMatch = returnTargetMatch;
      setReturnTargetMatch(null);
      onReturnSuccess?.({
        report: { ...completedMatch.lostReport, status: 'Returned' },
        counterpartReport: { ...completedMatch.foundReport, status: 'Returned' },
        returnedAtIso: new Date().toISOString(),
        verificationNote: verificationNote || undefined,
      });
    } catch (err) {
      setScanError(err instanceof Error ? err.message : 'Unable to mark item as returned.');
    } finally {
      setReturning(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-stone-light">
        <div>
          <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] font-semibold text-sienna mb-1.5">
            <RetroHeadingMark tone="mustard" />
            <span>Rule-Based Smart Matching</span>
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-espresso flex flex-wrap items-center gap-3">
            <span>Smart Match Comparisons</span>
            <RetroBurstCluster variant="header" className="hidden sm:inline-block w-16 h-7" />
          </h1>
          <p className="text-sm sm:text-base text-espresso-muted mt-1.5 max-w-2xl leading-relaxed">
            Side-by-side comparison of active Lost and Found reports from Firestore scored across
            item name, category, description, location, date, and colour.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunScan}
          disabled={scanning}
          className="btn-cute inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-coral rounded-xl hover:bg-coral-deep disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {scanning ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <RefreshCw className="w-4 h-4" />
          )}
          <span>{scanning ? 'Scanning Firestore...' : 'Run Smart Match Scan'}</span>
        </button>
      </div>

      <div className="bg-white border border-stone-light rounded-2xl p-4 sm:px-5 flex items-start gap-3">
        <Info className="w-5 h-5 text-sienna shrink-0 mt-0.5" />
        <p className="text-sm text-espresso-light leading-relaxed">
          <span className="font-semibold text-espresso">
            Rule-Based Scoring &amp; Verification:
          </span>{' '}
          Similarity scores (0–96%) are calculated transparently from live records (Item Name 25 pts
          · Description 25 pts · Category 20 pts · Location 15 pts · Date 10 pts · Colour 5 pts) and
          never match on colour alone. Confirm a match and verify ownership before marking an item
          as returned.
        </p>
      </div>

      {scanError && (
        <div
          role="alert"
          className="animate-field-error bg-white border border-clay/30 rounded-xl p-4 flex items-start gap-3 text-sm text-clay"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{scanError}</span>
        </div>
      )}

      {confirmBanner && (
        <div className="animate-pop-in bg-white border border-sienna/40 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative w-10 h-10 flex items-center justify-center shrink-0">
              <span
                aria-hidden="true"
                className="animate-success-ring absolute inset-0 rounded-full bg-coral-soft border border-coral/70"
              />
              <span className="animate-success-pop relative w-9 h-9 rounded-full bg-coral text-white flex items-center justify-center">
                <Check className="w-5 h-5 stroke-[2.5]" />
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-espresso">
                Match confirmed ({confirmBanner.matchId})
              </p>
              <p className="text-xs text-espresso-muted truncate">
                {confirmBanner.lostTitle} ↔ {confirmBanner.foundTitle} · Verify ownership before
                marking as returned.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setConfirmBanner(null)}
            aria-label="Dismiss confirmation banner"
            className="p-1 text-espresso-muted hover:text-espresso cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {scanMessage && (
        <div className="animate-pop-in bg-white border border-sienna/30 rounded-xl p-4 flex items-start gap-3 text-sm text-espresso">
          <CheckCircle2 className="w-5 h-5 text-sienna shrink-0 mt-0.5" />
          <span>{scanMessage}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center p-1 bg-linen-deep border border-stone-light rounded-xl overflow-x-auto max-w-full">
          {(
            [
              { id: 'all', label: `All Comparisons (${counts.all})` },
              { id: 'pending_review', label: `Needs Review (${counts.pending_review})` },
              { id: 'confirmed', label: `Confirmed (${counts.confirmed})` },
              { id: 'dismissed', label: `Rejected (${counts.dismissed})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                filterTab === tab.id
                  ? 'bg-white text-espresso border border-stone-light shadow-2xs'
                  : 'text-espresso-muted hover:text-espresso'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading || scanning ? (
        <MatchingLoaderCard
          message={
            scanning
              ? 'Comparing active Lost and Found reports...'
              : 'Loading Smart Matches from Firestore...'
          }
          detail="Evaluating item names, descriptions, categories, locations, dates, and colours using live campus records."
        />
      ) : filteredMatches.length === 0 ? (
        <div className="relative overflow-hidden bg-white border border-stone-light rounded-3xl p-7 sm:p-10 text-center space-y-5">
          <div
            aria-hidden="true"
            className="pointer-events-none retro-dot-pattern absolute inset-x-0 top-0 h-16 opacity-45"
          />
          <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-5 max-w-xl mx-auto">
            <EmptyMatchesIllustration className="w-48 h-28 shrink-0" />
            <div className="w-48 sm:w-52 shrink-0">
              <CategoryPreview3D category="Bags & Backpacks" />
            </div>
          </div>

          <div className="space-y-1.5 max-w-md mx-auto">
            <h2 className="font-display text-2xl font-semibold text-espresso">
              {enrichedMatches.length === 0
                ? 'No potential matches yet.'
                : 'No matches in this review tab.'}
            </h2>
            <p className="text-sm text-espresso-muted leading-relaxed">
              {enrichedMatches.length === 0
                ? 'As new lost and found reports are submitted to Firestore, FINDLY will compare them and surface real potential matches here.'
                : 'Switch review tabs or run a Smart Match Scan to evaluate active campus reports.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            {filterTab !== 'all' && (
              <button
                type="button"
                onClick={() => setFilterTab('all')}
                className="btn-cute px-5 py-2.5 text-sm font-semibold text-espresso bg-linen-soft hover:bg-linen border border-stone rounded-xl cursor-pointer"
              >
                View All Matches
              </button>
            )}
            <button
              type="button"
              onClick={handleRunScan}
              disabled={scanning}
              className="btn-cute inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-coral hover:bg-coral-deep rounded-xl cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Run Smart Match Scan</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-7">
          {/* Single Signature 3D Match Connector Stage (only rendered for actual Firestore matches) */}
          {activeStageMatch && (
            <section
              aria-label="Interactive 3D match spotlight"
              className="animate-rise-in bg-white border border-stone-light rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xs"
            >
              <MatchStageHeadline match={activeStageMatch} met={stageMet} />

              <MatchBridge3D
                matchKey={activeStageMatch.id}
                lostCategory={activeStageMatch.lostReport.category}
                foundCategory={activeStageMatch.foundReport.category}
                confirmedPulse={confirmedPulse}
                onMeet={handleStageMeet}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-espresso-muted px-1">
                <span className="inline-flex items-center gap-1.5 font-medium text-espresso">
                  <CategoryIcon category={activeStageMatch.lostReport.category} className="w-3.5 h-3.5 text-sienna" />
                  <span>Lost: {activeStageMatch.lostReport.category}</span>
                </span>
                <span className="text-[11px] text-espresso-muted">
                  Select “Preview in 3D” on any comparison below to animate that pair
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-espresso">
                  <CategoryIcon category={activeStageMatch.foundReport.category} className="w-3.5 h-3.5 text-sienna" />
                  <span>Found: {activeStageMatch.foundReport.category}</span>
                </span>
              </div>
            </section>
          )}

          {/* Side-by-Side Comparison Cards */}
          <div className="space-y-6">
            {filteredMatches.map((match, matchIdx) => {
              const isPending = match.status === 'pending_review';
              const isConfirmed = match.status === 'confirmed';
              const isBusy = reviewingId === match.id;
              const isDismissing = dismissingId === match.id;
              const isFocused = activeStageMatch?.id === match.id;
              const parsedFactors = parseRealMatchFactors(match.matchingFactors);

              const canMarkReturned =
                isConfirmed &&
                (user.isAdmin ||
                  match.lostReport.ownerUid === user.uid ||
                  match.foundReport.ownerUid === user.uid) &&
                (match.lostReport.status !== 'Returned' ||
                  match.foundReport.status !== 'Returned');

              return (
                <article
                  key={match.id}
                  style={{ animationDelay: `${Math.min(matchIdx, 5) * 65}ms` }}
                  className={`animate-rise-in bg-white border rounded-3xl overflow-hidden transition-all duration-200 hover:shadow-md ${
                    isFocused ? 'border-sienna/55 ring-1 ring-sienna/20' : 'border-stone-light'
                  } ${isDismissing ? 'animate-match-dismiss' : ''}`}
                >
                  <div className="px-5 sm:px-6 py-4 bg-linen-soft border-b border-stone-light flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                      <span className="font-mono text-xs font-semibold text-espresso-muted tabular-nums">
                        {match.id}
                      </span>
                      <span className="text-stone" aria-hidden="true">·</span>
                      <span className="font-display text-lg font-semibold text-sienna tabular-nums">
                        {match.matchPercentage}% Similarity
                      </span>
                      <span className="text-stone" aria-hidden="true">·</span>
                      <span className="text-xs font-semibold uppercase tracking-[0.06em] text-espresso-light">
                        {match.confidenceLabel}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setFocusedMatchId(match.id);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className={`btn-cute inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-lg border cursor-pointer whitespace-nowrap ${
                          isFocused
                            ? 'bg-grape border-grape-deep text-white'
                            : 'bg-white border-stone-light text-espresso-light hover:border-grape hover:text-espresso'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isFocused ? 'Shown in 3D' : 'Preview in 3D'}</span>
                      </button>

                      {isPending && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sienna">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Potential Match</span>
                        </span>
                      )}
                      {isConfirmed && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso">
                          <CheckCircle2 className="w-3.5 h-3.5 text-sienna" />
                          <span>Confirmed Match</span>
                        </span>
                      )}
                      {match.status === 'dismissed' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-muted">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Rejected Match</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="grid grid-cols-1 lg:grid-cols-11 gap-5 items-stretch">
                      {/* LEFT: Lost Report Side */}
                      <div className="lg:col-span-5 border border-stone-light rounded-2xl overflow-hidden flex flex-col bg-linen-soft/45">
                        <ItemMedia
                          imageUrl={match.lostReport.imageUrl}
                          title={match.lostReport.title}
                          category={match.lostReport.category}
                          className="aspect-[16/10] w-full border-b border-stone-light"
                        />
                        <div className="p-4 sm:p-5 flex-1 flex flex-col space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-[0.07em] text-sienna inline-flex items-center gap-1.5">
                              <CategoryIcon category={match.lostReport.category} className="w-3.5 h-3.5" />
                              <span>
                                Lost · <span className="font-mono">{match.lostReport.id}</span>
                              </span>
                            </span>
                            <StatusLabel status={match.lostReport.status} />
                          </div>

                          <h3 className="font-display text-lg font-semibold text-espresso">
                            {match.lostReport.title}
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-espresso-muted">
                            <span>{match.lostReport.category}</span>
                            <span className="inline-flex items-center gap-1">
                              <span
                                aria-hidden="true"
                                className="w-2.5 h-2.5 rounded-full border border-espresso/20"
                                style={{
                                  backgroundColor:
                                    MATCH_COLOR_SWATCHES[match.lostReport.color] ?? '#C8B6A6',
                                }}
                              />
                              {match.lostReport.color}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-espresso-light">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-sienna shrink-0" />
                              Last seen: {match.lostReport.location}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-espresso-muted">
                              <CalendarDays className="w-3.5 h-3.5 text-sienna shrink-0" />
                              {match.lostReport.date}
                            </span>
                          </div>

                          <p className="text-sm text-espresso-light line-clamp-3 flex-1 leading-relaxed pt-1">
                            {match.lostReport.description}
                          </p>

                          <button
                            type="button"
                            onClick={() => onSelectReport(match.lostReport.id)}
                            className="btn-cute pt-1 text-xs font-semibold text-sienna hover:text-sienna-dark self-start cursor-pointer"
                          >
                            View Lost Report Details →
                          </button>
                        </div>
                      </div>

                      {/* Center Curved Connector + Animated Circular Score Ring */}
                      <div className="lg:col-span-1 flex lg:flex-col items-center justify-center gap-2 py-2">
                        <svg
                          viewBox="0 0 60 28"
                          fill="none"
                          className="w-12 h-6 text-grape lg:hidden shrink-0"
                          aria-hidden="true"
                        >
                          <path
                            d="M4 22 Q30 -2 56 22"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeDasharray="4 4"
                            strokeLinecap="round"
                            className="animate-dash-flow"
                          />
                        </svg>
                        <MatchScoreRing score={match.matchPercentage} triggerKey={match.id} />
                        <svg
                          viewBox="0 0 60 28"
                          fill="none"
                          className="w-12 h-6 text-grape lg:hidden shrink-0"
                          aria-hidden="true"
                        >
                          <path
                            d="M4 22 Q30 -2 56 22"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeDasharray="4 4"
                            strokeLinecap="round"
                            className="animate-dash-flow"
                          />
                        </svg>
                        <span className="hidden lg:block text-[11px] font-medium text-espresso-muted text-center leading-tight">
                          Score
                        </span>
                      </div>

                      {/* RIGHT: Found Report Side */}
                      <div className="lg:col-span-5 border border-stone-light rounded-2xl overflow-hidden flex flex-col bg-linen-soft/45">
                        <ItemMedia
                          imageUrl={match.foundReport.imageUrl}
                          title={match.foundReport.title}
                          category={match.foundReport.category}
                          className="aspect-[16/10] w-full border-b border-stone-light"
                        />
                        <div className="p-4 sm:p-5 flex-1 flex flex-col space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-[0.07em] text-espresso inline-flex items-center gap-1.5">
                              <CategoryIcon category={match.foundReport.category} className="w-3.5 h-3.5 text-sienna" />
                              <span>
                                Found · <span className="font-mono">{match.foundReport.id}</span>
                              </span>
                            </span>
                            <StatusLabel status={match.foundReport.status} />
                          </div>

                          <h3 className="font-display text-lg font-semibold text-espresso">
                            {match.foundReport.title}
                          </h3>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-espresso-muted">
                            <span>{match.foundReport.category}</span>
                            <span className="inline-flex items-center gap-1">
                              <span
                                aria-hidden="true"
                                className="w-2.5 h-2.5 rounded-full border border-espresso/20"
                                style={{
                                  backgroundColor:
                                    MATCH_COLOR_SWATCHES[match.foundReport.color] ?? '#C8B6A6',
                                }}
                              />
                              {match.foundReport.color}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-espresso-light">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-sienna shrink-0" />
                              Found at: {match.foundReport.location}
                            </span>
                            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-espresso-muted">
                              <CalendarDays className="w-3.5 h-3.5 text-sienna shrink-0" />
                              {match.foundReport.date}
                            </span>
                          </div>

                          {match.foundReport.holdingLocation && (
                            <p className="text-xs text-sienna font-medium">
                              Held at: {match.foundReport.holdingLocation}
                            </p>
                          )}

                          <p className="text-sm text-espresso-light line-clamp-3 flex-1 leading-relaxed pt-1">
                            {match.foundReport.description}
                          </p>

                          <button
                            type="button"
                            onClick={() => onSelectReport(match.foundReport.id)}
                            className="btn-cute pt-1 text-xs font-semibold text-sienna hover:text-sienna-dark self-start cursor-pointer"
                          >
                            View Found Report Details →
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Matching Explanation & Real Weighted Factor Breakdown */}
                    <div className="bg-linen-soft border border-stone-light rounded-2xl p-4 sm:p-5 space-y-4">
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-espresso">
                        <Scale className="w-4 h-4 text-sienna" />
                        <span>Why These Reports Were Matched</span>
                      </div>

                      <p className="text-sm text-espresso-light leading-relaxed">{match.reasoning}</p>

                      {parsedFactors.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                          {parsedFactors.map((factor) => {
                            const pct = Math.min(100, Math.round((factor.points / factor.maxPoints) * 100));
                            return (
                              <div
                                key={factor.key}
                                className="bg-white border border-stone-light rounded-xl p-3 space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  <span className="font-semibold text-espresso truncate">
                                    {factor.label}
                                  </span>
                                  <span className="font-mono font-semibold text-sienna tabular-nums shrink-0">
                                    +{factor.points}/{factor.maxPoints}
                                  </span>
                                </div>
                                <div className="h-1.5 w-full rounded-full bg-linen-deep overflow-hidden">
                                  <div
                                    className="animate-bar-grow h-full rounded-full bg-gradient-to-r from-[#E65B4F] to-[#79518F]"
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <p className="text-[11px] text-espresso-muted leading-snug line-clamp-2">
                                  {factor.detail}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {parsedFactors.length === 0 && match.matchingFactors.length > 0 && (
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-1 text-xs text-espresso">
                          {match.matchingFactors.map((factor, idx) => (
                            <span key={idx} className="inline-flex items-center gap-1.5">
                              <Check className="w-3.5 h-3.5 text-sienna shrink-0" />
                              <span>{factor}</span>
                            </span>
                          ))}
                        </div>
                      )}

                      {match.cautionaryNote && (
                        <p className="text-xs text-sienna-dark pt-2.5 border-t border-stone-light">
                          <span className="font-semibold">Verification Check:</span>{' '}
                          {match.cautionaryNote}
                        </p>
                      )}
                    </div>

                    {/* Review Controls */}
                    {isPending ? (
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <input
                          type="text"
                          maxLength={350}
                          value={noteByMatch[match.id] || ''}
                          onChange={(e) =>
                            setNoteByMatch((prev) => ({ ...prev, [match.id]: e.target.value }))
                          }
                          placeholder="Optional review note (e.g., Verified sticker at Library Desk)..."
                          aria-label="Review note"
                          className="input-smooth flex-1 px-3.5 py-2.5 text-sm bg-white border border-stone rounded-xl text-espresso placeholder:text-espresso-muted/70 focus:outline-none focus:border-sienna"
                        />
                        <div className="flex items-center gap-2.5 shrink-0">
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleReview(match, 'dismissed')}
                            className="btn-cute inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-espresso bg-white border border-stone rounded-xl hover:bg-linen-soft cursor-pointer disabled:opacity-60 whitespace-nowrap"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Reject Match</span>
                          </button>
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => handleReview(match, 'confirmed')}
                            className="btn-cute inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-coral rounded-xl hover:bg-coral-deep cursor-pointer disabled:opacity-60 whitespace-nowrap"
                          >
                            {isBusy ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                            <span>Confirm Match</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <div className="text-xs text-espresso-muted">
                          Reviewed by{' '}
                          <span className="font-semibold text-espresso">
                            {match.reviewedByName || 'Campus Reviewer'}
                          </span>
                          {match.reviewNote && (
                            <>
                              {' '}· Note: <span className="text-espresso">{match.reviewNote}</span>
                            </>
                          )}
                        </div>

                        {canMarkReturned && (
                          <button
                            type="button"
                            onClick={() => setReturnTargetMatch(match)}
                            className="btn-cute inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-espresso rounded-xl hover:bg-espresso-light cursor-pointer whitespace-nowrap"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Confirm &amp; Mark Returned</span>
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      <ConfirmReturnModal
        open={Boolean(returnTargetMatch)}
        itemTitle={returnTargetMatch?.lostReport.title ?? ''}
        itemId={returnTargetMatch?.id ?? ''}
        counterpartTitle={returnTargetMatch?.foundReport.title}
        submitting={returning}
        onClose={() => setReturnTargetMatch(null)}
        onConfirm={handleConfirmReturnSubmit}
      />
    </div>
  );
}

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Expand,
  Info,
  Loader2,
  Mail,
  MapPin,
  Palette,
  Phone,
  Scale,
  Send,
  ShieldCheck,
  Tag,
  X,
} from 'lucide-react';
import {
  confirmReportReturn,
  getReportContactInfo,
  getReportInquiries,
  markConfirmedMatchReturned,
  reviewMatchDecision,
  runLiveAIMatchForReport,
  sendReportInquiry,
  type LiveMatchScanResult,
} from '../lib/firestoreService.ts';
import { isSafeImageUrl } from '../lib/imageUtils.ts';
import type {
  AIMatchSuggestion,
  CampusReport,
  ReportContactInfo,
  ReportInquiry,
  UserSession,
} from '../types.ts';
import { CategoryIcon } from './CategoryIcon.tsx';
import { ConfirmReturnModal } from './ConfirmReturnModal.tsx';
import { ItemMedia } from './ItemMedia.tsx';
import { StatusLabel } from './StatusLabel.tsx';
import type { ReturnSuccessPayload } from './ReturnSuccessModal.tsx';

interface ItemDetailPageProps {
  reportId: string;
  user: UserSession;
  reports: CampusReport[];
  matches: AIMatchSuggestion[];
  initialScanResult?: LiveMatchScanResult | null;
  onDismissInitialScan?: () => void;
  onBack: () => void;
  onSelectReport: (id: string) => void;
  onOpenAIMatches: () => void;
  onReturnSuccess?: (payload: ReturnSuccessPayload) => void;
}

export function ItemDetailPage({
  reportId,
  user,
  reports,
  matches,
  initialScanResult,
  onDismissInitialScan,
  onBack,
  onSelectReport,
  onOpenAIMatches,
  onReturnSuccess,
}: ItemDetailPageProps) {
  const report = useMemo(() => reports.find((r) => r.id === reportId), [reports, reportId]);
  const isOwner = report ? report.ownerUid === user.uid : false;
  const canViewContact = Boolean(report && (isOwner || user.isAdmin));

  const [contactInfo, setContactInfo] = useState<ReportContactInfo | null>(null);
  const [contactLoading, setContactLoading] = useState(false);

  const [inquiries, setInquiries] = useState<ReportInquiry[]>([]);
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [sendingInquiry, setSendingInquiry] = useState(false);
  const [inquirySent, setInquirySent] = useState(false);
  const [inquiryError, setInquiryError] = useState('');

  const [aiChecking, setAiChecking] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiNotice, setAiNotice] = useState('');
  const [reviewingMatchId, setReviewingMatchId] = useState<string | null>(null);

  const [returnModalOpen, setReturnModalOpen] = useState(false);
  const [markingReturned, setMarkingReturned] = useState(false);
  const [photoLightboxOpen, setPhotoLightboxOpen] = useState(false);

  useEffect(() => {
    if (!report) return;
    let cancelled = false;

    if (canViewContact) {
      setContactLoading(true);
      getReportContactInfo(report.id)
        .then((info) => {
          if (!cancelled) setContactInfo(info);
        })
        .catch(() => {
          if (!cancelled) setContactInfo(null);
        })
        .finally(() => {
          if (!cancelled) setContactLoading(false);
        });
    } else {
      setContactInfo(null);
    }

    getReportInquiries(report.id, user.uid, canViewContact)
      .then((list) => {
        if (!cancelled) setInquiries(list);
      })
      .catch(() => {
        if (!cancelled) setInquiries([]);
      });

    return () => {
      cancelled = true;
    };
  }, [report?.id, canViewContact, user.uid]);

  const relatedMatches = useMemo(() => {
    if (!report) return [];
    const reportMap = new Map(reports.map((r) => [r.id, r]));
    return matches
      .filter((m) => m.lostReportId === report.id || m.foundReportId === report.id)
      .map((m) => {
        const counterpartId = m.lostReportId === report.id ? m.foundReportId : m.lostReportId;
        const counterpart = reportMap.get(counterpartId);
        return counterpart ? { match: m, counterpart } : null;
      })
      .filter((x): x is { match: AIMatchSuggestion; counterpart: CampusReport } => x !== null)
      .sort((a, b) => b.match.matchPercentage - a.match.matchPercentage);
  }, [report, reports, matches]);

  const confirmedMatchEntry = useMemo(
    () => relatedMatches.find((item) => item.match.status === 'confirmed') ?? null,
    [relatedMatches],
  );

  if (!report) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center space-y-3">
        <h1 className="font-display text-2xl font-semibold text-espresso">Report Not Found</h1>
        <p className="text-sm text-espresso-muted">
          This report may have been removed or archived.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 text-sm font-semibold text-white bg-coral hover:bg-coral-deep rounded-lg cursor-pointer"
        >
          Back to Browse
        </button>
      </div>
    );
  }

  const handleCheckMatches = async () => {
    setAiChecking(true);
    setAiError('');
    setAiNotice('');
    if (onDismissInitialScan) onDismissInitialScan();

    try {
      const res = await runLiveAIMatchForReport(user, report, matches);
      if (res.error) {
        setAiError(res.error);
      } else if (res.analyzedCount === 0) {
        setAiNotice(
          `No active ${report.type === 'lost' ? 'found' : 'lost'} reports are currently in Firestore to compare.`,
        );
      } else if (res.matchCount > 0) {
        setAiNotice(
          `Compared against ${res.analyzedCount} active ${report.type === 'lost' ? 'found' : 'lost'} reports in Firestore and found ${res.matchCount} potential ${res.matchCount === 1 ? 'match' : 'matches'}.`,
        );
      } else {
        setAiNotice(
          `Compared against ${res.analyzedCount} active ${report.type === 'lost' ? 'found' : 'lost'} reports in Firestore. No strong potential matches found yet.`,
        );
      }
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to check potential smart matches.');
    } finally {
      setAiChecking(false);
    }
  };

  const handleReviewMatch = async (
    match: AIMatchSuggestion,
    counterpart: CampusReport,
    decision: 'confirmed' | 'dismissed',
  ) => {
    setReviewingMatchId(match.id);
    setAiError('');
    const lostReport = report.type === 'lost' ? report : counterpart;
    const foundReport = report.type === 'found' ? report : counterpart;
    try {
      await reviewMatchDecision(match, user, decision, undefined, lostReport, foundReport);
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Failed to update match decision.');
    } finally {
      setReviewingMatchId(null);
    }
  };

  const handleSendInquiry = async (e: FormEvent) => {
    e.preventDefault();
    setInquiryError('');
    setInquirySent(false);
    if (inquiryMessage.trim().length < 5) {
      setInquiryError('Please enter at least 5 characters describing your claim or question.');
      return;
    }
    setSendingInquiry(true);
    try {
      const created = await sendReportInquiry(report.id, user, inquiryMessage);
      setInquiries((prev) => [created, ...prev]);
      setInquiryMessage('');
      setInquirySent(true);
    } catch (err) {
      setInquiryError(err instanceof Error ? err.message : 'Failed to send inquiry.');
    } finally {
      setSendingInquiry(false);
    }
  };

  const handleConfirmReturnSubmit = async (verificationNote: string) => {
    setMarkingReturned(true);
    setAiError('');
    try {
      if (confirmedMatchEntry) {
        const lostReport =
          report.type === 'lost' ? report : confirmedMatchEntry.counterpart;
        const foundReport =
          report.type === 'found' ? report : confirmedMatchEntry.counterpart;
        await markConfirmedMatchReturned(
          confirmedMatchEntry.match,
          user,
          lostReport,
          foundReport,
          verificationNote,
        );
      } else {
        await confirmReportReturn(report.id, user, verificationNote);
      }
      setReturnModalOpen(false);
      setAiNotice('Verification recorded and item status marked as Returned.');
      onReturnSuccess?.({
        report: { ...report, status: 'Returned' },
        counterpartReport: confirmedMatchEntry
          ? { ...confirmedMatchEntry.counterpart, status: 'Returned' }
          : undefined,
        returnedAtIso: new Date().toISOString(),
        verificationNote: verificationNote || undefined,
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to mark item as returned.');
    } finally {
      setMarkingReturned(false);
    }
  };

  const canInitiateReturn =
    (isOwner || user.isAdmin) &&
    report.status !== 'Returned' &&
    report.status !== 'Archived' &&
    (Boolean(confirmedMatchEntry) || report.status === 'Claimed' || user.isAdmin);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-espresso-light hover:text-sienna cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Reports</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-espresso-muted">
          <CategoryIcon category={report.category} className="w-3.5 h-3.5 text-sienna" />
          <span>{report.category}</span>
          <span aria-hidden="true">/</span>
          <span className="font-mono font-semibold text-espresso">{report.id}</span>
        </div>
      </div>

      {initialScanResult && (
        <div
          className={`rounded-xl p-4 border flex items-start justify-between gap-4 bg-white ${
            initialScanResult.error
              ? 'border-clay/35 text-clay'
              : 'border-sienna/35 text-espresso'
          }`}
        >
          <div className="flex items-start gap-3 text-sm">
            {initialScanResult.error ? (
              <AlertCircle className="w-5 h-5 text-clay shrink-0 mt-0.5" />
            ) : (
              <Scale className="w-5 h-5 text-sienna shrink-0 mt-0.5" />
            )}
            <div>
              <p className="font-semibold">
                {initialScanResult.error
                  ? 'Report saved, but smart match comparison encountered an error'
                  : initialScanResult.matchCount > 0
                    ? `Report saved · Smart Matching identified ${initialScanResult.matchCount} potential ${initialScanResult.matchCount === 1 ? 'match' : 'matches'}`
                    : `Report saved · ${initialScanResult.matchingEngine === 'gemini-ai' ? 'Gemini AI' : 'Rule-based'} match comparison complete`}
              </p>
              <p className="text-xs text-espresso-light mt-1">
                {initialScanResult.error
                  ? initialScanResult.error
                  : initialScanResult.analyzedCount === 0
                    ? `No active ${report.type === 'lost' ? 'found' : 'lost'} reports are currently in Firestore yet. Your report will be compared automatically when new items arrive.`
                    : initialScanResult.matchCount > 0
                      ? `Compared against ${initialScanResult.analyzedCount} active ${report.type === 'lost' ? 'found' : 'lost'} reports in Firestore. Notifications were created and potential matches are ready to review below.`
                      : `Compared against ${initialScanResult.analyzedCount} active ${report.type === 'lost' ? 'found' : 'lost'} reports in Firestore. No strong similarities were detected yet.`}
              </p>
            </div>
          </div>
          {onDismissInitialScan && (
            <button
              type="button"
              onClick={onDismissInitialScan}
              aria-label="Dismiss scan notice"
              className="p-1 rounded hover:bg-linen-soft cursor-pointer shrink-0 text-espresso-muted"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Main Item Presentation */}
      <div className="bg-white border border-stone-light rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5 bg-linen-soft border-b lg:border-b-0 lg:border-r border-stone-light relative">
          <ItemMedia
            imageUrl={report.imageUrl}
            title={report.title}
            category={report.category}
            className="h-full min-h-[280px] aspect-[4/3] lg:aspect-auto"
          />
          {isSafeImageUrl(report.imageUrl) && (
            <button
              type="button"
              onClick={() => setPhotoLightboxOpen(true)}
              className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-espresso bg-white/95 border border-stone rounded-lg hover:bg-linen-soft cursor-pointer"
            >
              <Expand className="w-3.5 h-3.5" />
              <span>Preview Photo</span>
            </button>
          )}
        </div>

        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className={`text-xs uppercase tracking-[0.09em] font-semibold ${
                  report.type === 'lost' ? 'text-sienna' : 'text-espresso'
                }`}
              >
                {report.type === 'lost' ? 'Lost Item Report' : 'Found Item Report'}
              </span>
              <StatusLabel status={report.status} />
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-espresso">
              {report.title}
            </h1>

            <p className="text-sm sm:text-base text-espresso-light leading-relaxed">
              {report.description}
            </p>

            <dl className="grid grid-cols-2 gap-4 pt-4 border-t border-stone-light text-sm">
              <div>
                <dt className="text-xs font-medium text-espresso-muted flex items-center gap-1.5 mb-0.5">
                  <Tag className="w-3.5 h-3.5" />
                  <span>Category</span>
                </dt>
                <dd className="font-semibold text-espresso inline-flex items-center gap-1.5">
                  <CategoryIcon category={report.category} className="w-4 h-4 text-sienna" />
                  <span>{report.category}</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-espresso-muted flex items-center gap-1.5 mb-0.5">
                  <Palette className="w-3.5 h-3.5" />
                  <span>Colour</span>
                </dt>
                <dd className="font-semibold text-espresso">{report.color}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-espresso-muted flex items-center gap-1.5 mb-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{report.type === 'lost' ? 'Last Seen Location' : 'Found Location'}</span>
                </dt>
                <dd className="font-semibold text-espresso">{report.location}</dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-espresso-muted flex items-center gap-1.5 mb-0.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{report.type === 'lost' ? 'Date Lost' : 'Date Found'}</span>
                </dt>
                <dd className="font-mono font-semibold text-espresso tabular-nums">{report.date}</dd>
              </div>
            </dl>

            {report.holdingLocation && (
              <div className="p-3.5 rounded-xl bg-sienna-soft border border-sienna/25 text-sm text-espresso">
                <span className="font-semibold text-sienna">Pickup / Holding Desk:</span>{' '}
                {report.holdingLocation}
              </div>
            )}

            {report.adminNote && (
              <div className="p-3.5 rounded-xl bg-linen-soft border border-stone-light text-sm text-espresso-light">
                <span className="font-semibold text-espresso">Desk Note:</span> {report.adminNote}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-stone-light space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              {report.status !== 'Returned' && report.status !== 'Archived' && (
                <button
                  type="button"
                  onClick={handleCheckMatches}
                  disabled={aiChecking}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-coral rounded-lg hover:bg-coral-deep disabled:opacity-60 cursor-pointer"
                >
                  {aiChecking ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Scale className="w-4 h-4" />
                  )}
                  <span>
                    {aiChecking ? 'Comparing with Firestore...' : 'Find Potential Matches'}
                  </span>
                </button>
              )}

              {canInitiateReturn && (
                <button
                  type="button"
                  onClick={() => setReturnModalOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-espresso rounded-lg hover:bg-espresso-light cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirm &amp; Mark Returned</span>
                </button>
              )}
            </div>

            {(isOwner || user.isAdmin) &&
              report.status !== 'Returned' &&
              report.status !== 'Archived' &&
              !confirmedMatchEntry &&
              report.status !== 'Claimed' && (
                <p className="text-xs text-espresso-muted">
                  Confirm a potential match below (or in Smart Matches) before marking this item as
                  returned.
                </p>
              )}
          </div>
        </div>
      </div>

      {aiError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-white border border-clay/35 text-sm text-clay flex items-start gap-2.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{aiError}</span>
        </div>
      )}

      {aiNotice && (
        <div className="p-4 rounded-xl bg-white border border-sienna/35 text-sm text-espresso flex items-center justify-between gap-4">
          <span>{aiNotice}</span>
          <button
            type="button"
            onClick={onOpenAIMatches}
            className="text-xs font-semibold text-sienna hover:text-sienna-dark underline cursor-pointer shrink-0"
          >
            Open Smart Matches
          </button>
        </div>
      )}

      {/* Top Potential Smart Matches */}
      {relatedMatches.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-semibold text-espresso">
                Top Potential Smart Matches
              </h2>
              <p className="text-xs text-espresso-muted mt-0.5">
                Scored 0–96 via transparent rule-based comparison (not Gemini AI) across item
                name, category, colour, description, location, and date. Private contact info is
                never exposed.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAIMatches}
              className="text-xs font-semibold text-sienna hover:text-sienna-dark cursor-pointer"
            >
              View All Smart Matches →
            </button>
          </div>

          <div className="space-y-4">
            {relatedMatches.map(({ match, counterpart }) => {
              const isPending = match.status === 'pending_review';
              const isConfirmed = match.status === 'confirmed';
              const isBusy = reviewingMatchId === match.id;

              return (
                <article
                  key={match.id}
                  className="bg-white border border-stone-light rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-stone-light">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-display text-sm font-semibold text-sienna tabular-nums">
                        Potential Match · {match.matchPercentage}%
                      </span>
                      <span className="text-stone" aria-hidden="true">·</span>
                      <span className="text-xs font-semibold text-espresso-light">
                        {match.confidenceLabel}
                      </span>
                      <span className="text-stone" aria-hidden="true">·</span>
                      <span className="font-mono text-xs text-espresso-muted">{counterpart.id}</span>
                    </div>

                    <span
                      className={`text-xs font-semibold ${
                        isConfirmed
                          ? 'text-espresso'
                          : match.status === 'dismissed'
                            ? 'text-espresso-muted'
                            : 'text-sienna'
                      }`}
                    >
                      {isConfirmed
                        ? 'Confirmed by Reviewer'
                        : match.status === 'dismissed'
                          ? 'Rejected'
                          : 'Needs Human Review'}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                    <div className="md:col-span-3">
                      <ItemMedia
                        imageUrl={counterpart.imageUrl}
                        title={counterpart.title}
                        category={counterpart.category}
                        className="aspect-[4/3] rounded-lg border border-stone-light"
                      />
                    </div>
                    <div className="md:col-span-9 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-semibold text-espresso">
                          {counterpart.title}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onSelectReport(counterpart.id)}
                          className="text-xs font-semibold text-sienna hover:text-sienna-dark cursor-pointer shrink-0"
                        >
                          Inspect Item →
                        </button>
                      </div>
                      <p className="text-xs text-espresso-muted flex flex-wrap items-center gap-1.5">
                        <CategoryIcon
                          category={counterpart.category}
                          className="w-3.5 h-3.5 text-sienna"
                        />
                        <span>{counterpart.type === 'lost' ? 'Lost' : 'Found'}</span>
                        <span>·</span>
                        <span>{counterpart.location}</span>
                        <span>·</span>
                        <span>{counterpart.color}</span>
                        <span>·</span>
                        <span className="font-mono tabular-nums">{counterpart.date}</span>
                      </p>
                      <p className="text-sm text-espresso-light leading-relaxed">{match.reasoning}</p>

                      {match.matchingFactors.length > 0 && (
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-espresso">
                          {match.matchingFactors.map((f, i) => (
                            <span key={i} className="inline-flex items-center gap-1">
                              <Check className="w-3.5 h-3.5 text-sienna" />
                              <span>{f}</span>
                            </span>
                          ))}
                        </div>
                      )}

                      {match.cautionaryNote && (
                        <p className="text-xs text-sienna-dark flex items-start gap-1.5 pt-1">
                          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <span>{match.cautionaryNote}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {isPending && (
                    <div className="pt-3 border-t border-stone-light flex flex-wrap items-center justify-end gap-2.5">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReviewMatch(match, counterpart, 'dismissed')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-espresso bg-white border border-stone rounded-lg hover:bg-linen-soft cursor-pointer disabled:opacity-60"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Reject Match</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReviewMatch(match, counterpart, 'confirmed')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-coral rounded-lg hover:bg-coral-deep cursor-pointer disabled:opacity-60"
                      >
                        {isBusy ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        )}
                        <span>Confirm Match</span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-stone-light rounded-xl p-6 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-espresso">
            <ShieldCheck className="w-4 h-4 text-sienna" />
            <h2 className="font-display text-base font-semibold">Reporter Contact Details</h2>
          </div>

          {canViewContact ? (
            contactLoading ? (
              <p className="text-sm text-espresso-muted">Loading protected contact details...</p>
            ) : contactInfo ? (
              <div className="space-y-2 text-sm text-espresso-light pt-1">
                <p>
                  <span className="font-medium text-espresso-muted">Name:</span>{' '}
                  <span className="font-semibold text-espresso">{contactInfo.contactName}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-espresso-muted" />
                  <span>{contactInfo.contactEmail}</span>
                </p>
                {contactInfo.contactPhone && (
                  <p className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-espresso-muted" />
                    <span className="font-mono tabular-nums">{contactInfo.contactPhone}</span>
                  </p>
                )}
              </div>
            ) : (
              <p className="text-sm text-espresso-muted">No contact record found for this item.</p>
            )
          ) : (
            <p className="text-sm text-espresso-light leading-relaxed">
              Personal emails and phone numbers are never automatically revealed. Send a verification
              message using the inquiry form or coordinate at the holding desk listed above.
            </p>
          )}
        </div>

        <div className="bg-white border border-stone-light rounded-xl p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-espresso">
            {canViewContact ? 'Verification Inquiries' : 'Send Claim or Verification Message'}
          </h2>

          {!canViewContact && (
            <form onSubmit={handleSendInquiry} className="space-y-3">
              <textarea
                rows={3}
                maxLength={600}
                value={inquiryMessage}
                onChange={(e) => setInquiryMessage(e.target.value)}
                placeholder="Describe a unique detail or ask where to meet on campus..."
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-stone rounded-lg text-espresso placeholder:text-espresso-muted/70 focus:outline-none focus:border-sienna"
              />
              {inquiryError && <p className="text-xs text-clay">{inquiryError}</p>}
              {inquirySent && (
                <p className="text-xs text-sienna font-semibold">
                  Message delivered to the report owner.
                </p>
              )}
              <button
                type="submit"
                disabled={sendingInquiry}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-coral rounded-lg hover:bg-coral-deep cursor-pointer disabled:opacity-60"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sendingInquiry ? 'Sending...' : 'Send Inquiry'}</span>
              </button>
            </form>
          )}

          {inquiries.length > 0 ? (
            <div className="space-y-2.5 pt-2 border-t border-stone-light">
              {inquiries.map((inq) => (
                <div key={inq.id} className="p-3 rounded-lg bg-linen-soft border border-stone-light text-xs space-y-1">
                  <div className="flex items-center justify-between text-espresso-muted">
                    <span className="font-semibold text-espresso">
                      {inq.senderName} ({inq.senderEmail})
                    </span>
                    <span className="font-mono tabular-nums">{inq.createdAt.slice(0, 10)}</span>
                  </div>
                  <p className="text-espresso-light">{inq.message}</p>
                </div>
              ))}
            </div>
          ) : (
            canViewContact && (
              <p className="text-sm text-espresso-muted">No claim inquiries received yet.</p>
            )
          )}
        </div>
      </section>

      {photoLightboxOpen && isSafeImageUrl(report.imageUrl) && (
        <div
          className="fixed inset-0 z-50 bg-espresso/70 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setPhotoLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white border border-stone-light rounded-2xl shadow-lg max-w-3xl w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-espresso truncate">{report.title}</p>
              <button
                type="button"
                onClick={() => setPhotoLightboxOpen(false)}
                aria-label="Close photo lightbox"
                className="p-1 text-espresso-muted hover:text-espresso cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={report.imageUrl}
              alt={report.title}
              referrerPolicy="no-referrer"
              className="w-full max-h-[75vh] object-contain rounded-xl bg-linen-soft"
            />
          </div>
        </div>
      )}

      <ConfirmReturnModal
        open={returnModalOpen}
        itemTitle={report.title}
        itemId={report.id}
        counterpartTitle={confirmedMatchEntry?.counterpart.title}
        submitting={markingReturned}
        onClose={() => setReturnModalOpen(false)}
        onConfirm={handleConfirmReturnSubmit}
      />
    </div>
  );
}

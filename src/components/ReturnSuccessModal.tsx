import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  MapPin,
  Sparkles,
  X,
} from 'lucide-react';
import type { CampusReport } from '../types.ts';
import { CategoryIcon } from './CategoryIcon.tsx';
import { StatusLabel } from './StatusLabel.tsx';
import { CategoryMiniIllustration } from './three/CategoryMiniIllustration.tsx';
import { CategoryPreview3D } from './three/CategoryPreview3D.tsx';
import { MatchBridge3D } from './three/MatchBridge3D.tsx';

export interface ReturnSuccessPayload {
  report: CampusReport;
  counterpartReport?: CampusReport;
  returnedAtIso: string;
  verificationNote?: string;
}

interface ReturnSuccessModalProps {
  payload: ReturnSuccessPayload | null;
  onClose: () => void;
  onReturnToDashboard: () => void;
  onViewReport?: (reportId: string) => void;
}

function formatReturnDate(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function ReturnSuccessModal({
  payload,
  onClose,
  onReturnToDashboard,
  onViewReport,
}: ReturnSuccessModalProps) {
  const [pulseCount, setPulseCount] = useState(1);

  useEffect(() => {
    if (!payload) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [payload, onClose]);

  if (!payload) return null;

  const { report, counterpartReport, returnedAtIso, verificationNote } = payload;
  const lostReport =
    counterpartReport && report.type === 'found'
      ? counterpartReport
      : report.type === 'lost'
        ? report
        : undefined;
  const foundReport =
    counterpartReport && report.type === 'lost'
      ? counterpartReport
      : report.type === 'found'
        ? report
        : undefined;

  const hasPair = Boolean(lostReport && foundReport);
  const formattedReturnDate = formatReturnDate(returnedAtIso);

  return (
    <div
      className="fixed inset-0 z-50 bg-espresso/55 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="return-success-heading"
      onClick={onClose}
    >
      <div
        className="animate-rise-in relative bg-white border border-stone-light rounded-3xl shadow-xl max-w-2xl w-full p-6 sm:p-8 my-auto space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close return confirmation"
          className="absolute top-5 right-5 p-1.5 text-espresso-muted hover:text-espresso hover:bg-linen-soft rounded-lg transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Animated Checkmark Header */}
        <div className="text-center space-y-3 pt-1">
          <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
            <span
              aria-hidden="true"
              className="animate-success-ring absolute inset-0 rounded-full bg-coral-soft border-2 border-coral/70"
            />
            <span
              aria-hidden="true"
              className="animate-success-ring absolute inset-1 rounded-full border-2 border-mustard/90"
              style={{ animationDelay: '180ms' }}
            />
            <div className="animate-success-pop relative w-16 h-16 rounded-full bg-coral text-white flex items-center justify-center shadow-sm">
              <Check className="w-8 h-8 stroke-[2.6]" />
            </div>
          </div>

          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-sienna-dark">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Handoff Verified &amp; Saved</span>
            </p>
            <h2
              id="return-success-heading"
              className="font-display text-2xl sm:text-3xl font-semibold text-espresso"
            >
              Item Successfully Reunited!
            </h2>
            <p className="text-sm text-espresso-light max-w-md mx-auto leading-relaxed">
              <span className="font-semibold text-espresso">{report.title}</span>
              {counterpartReport ? (
                <>
                  {' '}and <span className="font-semibold text-espresso">{counterpartReport.title}</span>
                </>
              ) : null}{' '}
              has been officially marked as <span className="font-semibold text-sienna-dark">Returned</span> in Firestore.
            </p>
          </div>
        </div>

        {/* Single Lightweight 3D Reunion Visual */}
        <div className="space-y-2">
          {hasPair && lostReport && foundReport ? (
            <MatchBridge3D
              matchKey={`reunion-${lostReport.id}-${foundReport.id}`}
              lostCategory={lostReport.category}
              foundCategory={foundReport.category}
              confirmedPulse={pulseCount}
              onMeet={() => setPulseCount((prev) => (prev === 1 ? 2 : prev))}
            />
          ) : (
            <div className="max-w-sm mx-auto">
              <CategoryPreview3D category={report.category} />
            </div>
          )}
        </div>

        {/* Actual Returned Report Details */}
        <div className="rounded-2xl border border-stone-light bg-linen-soft p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-center sm:items-start">
          <div className="w-24 h-24 rounded-xl overflow-hidden border border-stone-light bg-white flex items-center justify-center shrink-0">
            {report.imageUrl ? (
              <img
                src={report.imageUrl}
                alt={report.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <CategoryMiniIllustration category={report.category} className="w-18 h-18" />
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-2 text-center sm:text-left">
            <div className="flex flex-wrap items-center justify-center sm:justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-espresso-muted">
                <CategoryIcon category={report.category} className="w-3.5 h-3.5 text-sienna" />
                <span>{report.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">{report.id}</span>
              </span>
              <StatusLabel status="Returned" />
            </div>

            <h3 className="font-display text-lg font-semibold text-espresso truncate">
              {report.title}
            </h3>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-x-4 gap-y-1 text-xs text-espresso-light">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-sienna" />
                <span>Original: {report.location}</span>
              </span>
              <span className="inline-flex items-center gap-1 font-mono tabular-nums text-espresso-muted">
                <CalendarDays className="w-3.5 h-3.5 text-sienna" />
                <span>Reported {report.date}</span>
              </span>
            </div>

            <div className="pt-2 border-t border-stone-light/80 flex flex-wrap items-center justify-center sm:justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-sienna-dark">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Date of Return: {formattedReturnDate}</span>
              </span>
              <span className="text-espresso-muted">
                Colour: <span className="text-espresso font-medium">{report.color}</span>
              </span>
            </div>

            {verificationNote && (
              <p className="text-xs text-espresso-light bg-white border border-stone-light rounded-lg px-3 py-2">
                <span className="font-semibold text-espresso">Handoff Note:</span> {verificationNote}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={onReturnToDashboard}
            className="btn-cute inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-coral hover:bg-coral-deep rounded-xl cursor-pointer"
          >
            <span>Return to Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          {onViewReport && (
            <button
              type="button"
              onClick={() => onViewReport(report.id)}
              className="btn-cute px-5 py-2.5 text-sm font-semibold text-espresso bg-linen-soft hover:bg-linen border border-stone rounded-xl cursor-pointer"
            >
              View Report Record
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

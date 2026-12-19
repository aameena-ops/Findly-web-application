import { useEffect, useState, type FormEvent } from 'react';
import { CheckCircle2, Loader2, ShieldCheck, X } from 'lucide-react';

interface ConfirmReturnModalProps {
  open: boolean;
  itemTitle: string;
  itemId: string;
  counterpartTitle?: string;
  submitting: boolean;
  onClose: () => void;
  onConfirm: (verificationNote: string) => void;
}

export function ConfirmReturnModal({
  open,
  itemTitle,
  itemId,
  counterpartTitle,
  submitting,
  onClose,
  onConfirm,
}: ConfirmReturnModalProps) {
  const [verifiedIdentity, setVerifiedIdentity] = useState(false);
  const [verifiedHandoff, setVerifiedHandoff] = useState(false);
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (open) {
      setVerifiedIdentity(false);
      setVerifiedHandoff(false);
      setNote('');
      setError('');
    }
  }, [open, itemId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!verifiedIdentity || !verifiedHandoff) {
      setError('Please confirm both verification checkboxes before marking as returned.');
      return;
    }
    setError('');
    onConfirm(note.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-espresso/45 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-return-title"
    >
      <div className="animate-pop-in bg-white border border-stone-light rounded-2xl shadow-lg max-w-md w-full p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-sienna-soft border border-sienna/25 text-sienna flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 id="confirm-return-title" className="font-display text-lg font-semibold text-espresso">
                Confirm Item Return
              </h2>
              <p className="text-xs font-mono text-espresso-muted">{itemId}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close return confirmation dialog"
            className="p-1 text-espresso-muted hover:text-espresso rounded cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 rounded-xl bg-linen-soft border border-stone-light text-sm space-y-1">
          <p className="font-semibold text-espresso">{itemTitle}</p>
          {counterpartTitle && (
            <p className="text-xs text-espresso-light">
              Matched with: <span className="font-medium">{counterpartTitle}</span>
            </p>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="flex items-start gap-2.5 text-sm text-espresso-light cursor-pointer">
            <input
              type="checkbox"
              checked={verifiedIdentity}
              onChange={(e) => setVerifiedIdentity(e.target.checked)}
              className="mt-1 rounded border-stone accent-[#E65B4F]"
            />
            <span>
              I have verified distinguishing details, serial markings, or student ownership.
            </span>
          </label>

          <label className="flex items-start gap-2.5 text-sm text-espresso-light cursor-pointer">
            <input
              type="checkbox"
              checked={verifiedHandoff}
              onChange={(e) => setVerifiedHandoff(e.target.checked)}
              className="mt-1 rounded border-stone accent-[#E65B4F]"
            />
            <span>
              The item has been physically returned to its rightful owner.
            </span>
          </label>

          <div>
            <label htmlFor="return-note" className="block text-xs font-medium text-espresso-muted mb-1">
              Handoff Note (Optional)
            </label>
            <input
              id="return-note"
              type="text"
              maxLength={300}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g., Returned at Student Union Desk after ID check"
              className="w-full px-3.5 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
            />
          </div>

          {error && <p className="text-xs text-clay font-medium">{error}</p>}

          <div className="flex justify-end gap-2.5 pt-2 border-t border-stone-light">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold text-espresso bg-white border border-stone hover:bg-linen-soft rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-coral rounded-lg hover:bg-coral-deep cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5" />
              )}
              <span>{submitting ? 'Confirming...' : 'Confirm & Mark Returned'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

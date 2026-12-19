import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type FormEvent,
} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CheckCircle2,
  Expand,
  ImagePlus,
  Loader2,
  MapPin,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES, ITEM_COLORS } from '../constants.ts';
import {
  createCampusReport,
  runLiveAIMatchForReport,
  type LiveMatchScanResult,
} from '../lib/firestoreService.ts';
import { compressImageToDataUrl } from '../lib/imageUtils.ts';
import type { AIMatchSuggestion, ReportType, UserSession } from '../types.ts';
import type { AppPage } from './Navbar.tsx';
import { CategoryMiniIllustration } from './three/CategoryMiniIllustration.tsx';
import { CategoryPreview3D } from './three/CategoryPreview3D.tsx';

interface ReportFormPageProps {
  mode: ReportType;
  user: UserSession;
  existingMatches: AIMatchSuggestion[];
  onCancel: () => void;
  onCreated: (reportId: string, scanResult?: LiveMatchScanResult) => void;
  onSwitchMode: (page: AppPage) => void;
}

interface SubmittedReportSummary {
  reportId: string;
  scanResult?: LiveMatchScanResult;
  title: string;
  category: string;
  color: string;
  location: string;
  date: string;
  hasPhoto: boolean;
  type: ReportType;
}

const SHORT_CATEGORY_LABELS: Record<string, string> = {
  Electronics: 'Electronics',
  'Bags & Backpacks': 'Bags',
  'Wallets & IDs': 'ID Cards',
  'Keys & Access Cards': 'Keys',
  'Water Bottles & Gear': 'Water Bottles',
  'Books & Notes': 'Books',
  'Apparel & Accessories': 'Accessories',
  Other: 'Other',
};

const COLOR_SWATCHES: Record<string, string> = {
  'Navy Blue': '#2B3E55',
  Black: '#2B2623',
  White: '#FFFFFF',
  'Silver / Gray': '#B5B0A8',
  Teal: '#5D7B7A',
  Red: '#E65B4F',
  Green: '#5D6E55',
  'Brown / Tan': '#A68262',
  'Gold / Yellow': '#E7B33F',
  Other: '#C8B6A6',
};

export function ReportFormPage({
  mode,
  user,
  existingMatches,
  onCancel,
  onCreated,
  onSwitchMode,
}: ReportFormPageProps) {
  const todayStr = new Date().toISOString().slice(0, 10);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<string>(ITEM_CATEGORIES[0]);
  const [color, setColor] = useState<string>(ITEM_COLORS[0]);
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState<string>(CAMPUS_LOCATIONS[0]);
  const [customLocation, setCustomLocation] = useState('');
  const [date, setDate] = useState(todayStr);
  const [holdingLocation, setHoldingLocation] = useState('');
  const [contactName, setContactName] = useState(user.displayName);
  const [contactEmail, setContactEmail] = useState(user.email);
  const [contactPhone, setContactPhone] = useState('');
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imageName, setImageName] = useState('');
  const [imageSizeKb, setImageSizeKb] = useState<number | null>(null);
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitPhase, setSubmitPhase] = useState<'idle' | 'saving' | 'matching'>('idle');
  const [processingImage, setProcessingImage] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<SubmittedReportSummary | null>(null);

  const submitting = submitPhase !== 'idle';
  const submitLockRef = useRef(false);
  const isLost = mode === 'lost';
  const effectiveLocation = location === '__other__' ? customLocation.trim() : location;

  useEffect(() => {
    setSubmittedInfo(null);
    setSubmitError('');
    setFieldErrors({});
  }, [mode]);

  const progress = useMemo(() => {
    const itemReady = Boolean(category) && title.trim().length >= 3 && description.trim().length >= 10;
    const placeReady =
      effectiveLocation.length >= 2 && Boolean(date) && /^\d{4}-\d{2}-\d{2}$/.test(date) && date <= todayStr;
    const photoReady = Boolean(imageUrl);
    const contactReady =
      contactName.trim().length >= 2 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim());

    const requiredDone = [itemReady, placeReady, contactReady].filter(Boolean).length;
    const basePercent = Math.round((requiredDone / 3) * 85);
    const bonusPercent = photoReady ? 15 : 0;
    const percent = Math.min(100, basePercent + bonusPercent);

    return {
      percent,
      requiredDone,
      steps: [
        { label: 'Item & Category', done: itemReady, optional: false },
        { label: 'Location & Date', done: placeReady, optional: false },
        { label: 'Contact', done: contactReady, optional: false },
        { label: 'Photo', done: photoReady, optional: true },
      ],
    };
  }, [category, title, description, effectiveLocation, date, todayStr, imageUrl, contactName, contactEmail]);

  const clearFieldError = (key: string) => {
    setFieldErrors((prev) => (prev[key] ? { ...prev, [key]: '' } : prev));
  };

  const processSelectedFile = async (file: File) => {
    setProcessingImage(true);
    setFieldErrors((prev) => ({ ...prev, image: '' }));
    try {
      const compressed = await compressImageToDataUrl(file);
      setImageUrl(compressed);
      setImageName(file.name);
      setImageSizeKb(Math.max(1, Math.round((compressed.length * 3) / 4 / 1024)));
    } catch (err) {
      setFieldErrors((prev) => ({
        ...prev,
        image: err instanceof Error ? err.message : 'Unable to process image.',
      }));
    } finally {
      setProcessingImage(false);
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processSelectedFile(file);
    e.target.value = '';
  };

  const handleDragEnter = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!processingImage) setIsDragging(true);
  };

  const handleDragOver = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!processingImage && !isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const related = e.relatedTarget as Node | null;
    if (!related || !e.currentTarget.contains(related)) {
      setIsDragging(false);
    }
  };

  const handleDrop = async (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (processingImage) return;
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    await processSelectedFile(file);
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (title.trim().length < 3) {
      errors.title = 'Enter an item name of at least 3 characters.';
    }
    if (!description.trim() || description.trim().length < 10) {
      errors.description =
        'Provide at least 10 characters describing distinguishing marks, brand, or contents.';
    }
    if (!effectiveLocation || effectiveLocation.length < 2) {
      errors.location = 'Specify the campus location.';
    }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      errors.date = 'Select a valid date.';
    } else if (date > todayStr) {
      errors.date = 'Date cannot be in the future.';
    }
    if (contactName.trim().length < 2) {
      errors.contactName = 'Enter a contact name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      errors.contactEmail = 'Enter a valid email address.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleResetForm = () => {
    setTitle('');
    setDescription('');
    setLocation(CAMPUS_LOCATIONS[0]);
    setCustomLocation('');
    setDate(todayStr);
    setHoldingLocation('');
    setImageUrl('');
    setImageName('');
    setImageSizeKb(null);
    setFieldErrors({});
    setSubmitError('');
    setSubmittedInfo(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitLockRef.current) return;
    setSubmitError('');
    if (!validate()) return;

    submitLockRef.current = true;
    setSubmitPhase('saving');
    try {
      const createdReport = await createCampusReport(user.uid, {
        type: mode,
        title: title.trim(),
        category,
        color,
        description: description.trim(),
        location: effectiveLocation,
        date,
        imageUrl: imageUrl || undefined,
        holdingLocation: !isLost ? holdingLocation.trim() || undefined : undefined,
        contactName: contactName.trim(),
        contactEmail: contactEmail.trim(),
        contactPhone: contactPhone.trim() || undefined,
      });

      setSubmitPhase('matching');
      let scanResult: LiveMatchScanResult | undefined;
      try {
        scanResult = await runLiveAIMatchForReport(user, createdReport, existingMatches);
      } catch (matchErr) {
        scanResult = {
          analyzedCount: 0,
          matchCount: 0,
          savedCount: 0,
          error:
            matchErr instanceof Error
              ? matchErr.message
              : 'Smart match comparison could not be completed right now.',
        };
      }

      setSubmittedInfo({
        reportId: createdReport.id,
        scanResult,
        title: createdReport.title,
        category: createdReport.category,
        color: createdReport.color,
        location: createdReport.location,
        date: createdReport.date,
        hasPhoto: Boolean(createdReport.imageUrl),
        type: createdReport.type,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : 'Unable to save report. Please try again.',
      );
    } finally {
      submitLockRef.current = false;
      setSubmitPhase('idle');
    }
  };

  if (submittedInfo) {
    const matchCount = submittedInfo.scanResult?.matchCount ?? 0;
    const scanError = submittedInfo.scanResult?.error;

    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <div className="animate-rise-in bg-white border border-stone-light rounded-3xl p-7 sm:p-10 text-center shadow-sm">
          <div className="relative mx-auto w-20 h-20 flex items-center justify-center mb-6">
            <span
              aria-hidden="true"
              className="animate-success-ring absolute inset-0 rounded-full border-2 border-coral/70 bg-coral-soft"
            />
            <div className="animate-success-pop relative w-16 h-16 rounded-full bg-coral text-white flex items-center justify-center shadow-sm">
              <Check className="w-8 h-8 stroke-[2.5]" />
            </div>
          </div>

          <p className="text-xs font-semibold text-sienna-dark uppercase tracking-wide mb-1.5">
            {submittedInfo.type === 'lost' ? 'Lost Item Submitted' : 'Found Item Submitted'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-espresso">
            Your report is live on FINDLY
          </h1>
          <p className="text-sm text-espresso-light mt-2 max-w-md mx-auto leading-relaxed">
            {scanError
              ? 'Your report was saved safely in Firestore. Smart matching can be reviewed later from the report page.'
              : matchCount > 0
                ? `We compared it against campus listings and found ${matchCount} potential ${matchCount === 1 ? 'match' : 'matches'} ready for review.`
                : 'We compared it against existing campus listings. You will be notified as soon as a matching report arrives.'}
          </p>

          <div className="mt-7 rounded-2xl border border-stone-light bg-linen-soft p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 text-left">
            <div className="w-20 h-20 rounded-xl bg-white border border-stone-light flex items-center justify-center shrink-0">
              <CategoryMiniIllustration category={submittedInfo.category} className="w-16 h-16 animate-clay-float-mini" />
            </div>
            <div className="min-w-0 flex-1 space-y-1 text-center sm:text-left">
              <p className="font-display text-base font-semibold text-espresso truncate">
                {submittedInfo.title}
              </p>
              <p className="text-xs text-espresso-light">
                {submittedInfo.category} · {submittedInfo.color}
              </p>
              <p className="text-xs text-espresso-muted flex flex-wrap items-center justify-center sm:justify-start gap-x-3 gap-y-1 pt-0.5">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-sienna" />
                  {submittedInfo.location}
                </span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                  <CalendarDays className="w-3.5 h-3.5 text-sienna" />
                  {submittedInfo.date}
                </span>
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onCreated(submittedInfo.reportId, submittedInfo.scanResult)}
              className="btn-cute inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-coral hover:bg-coral-deep rounded-xl cursor-pointer"
            >
              <span>View Report Details</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleResetForm}
              className="btn-cute inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-espresso bg-linen-soft hover:bg-linen border border-stone rounded-xl cursor-pointer"
            >
              <span>Report Another Item</span>
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 text-sm font-medium text-espresso-light hover:text-espresso cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-espresso-light hover:text-espresso transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="inline-flex items-center p-1 bg-linen-deep border border-stone-light rounded-xl">
          <button
            type="button"
            onClick={() => onSwitchMode('report-lost')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              isLost
                ? 'bg-white text-espresso shadow-xs'
                : 'text-espresso-light hover:text-espresso'
            }`}
          >
            Report Lost
          </button>
          <button
            type="button"
            onClick={() => onSwitchMode('report-found')}
            className={`px-4 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer whitespace-nowrap ${
              !isLost
                ? 'bg-white text-sienna shadow-xs'
                : 'text-espresso-light hover:text-espresso'
            }`}
          >
            Report Found
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Sticky 3D Category Preview Column (appears on top on mobile) */}
        <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 order-1 lg:order-2">
          <div className="bg-white border border-stone-light rounded-3xl p-5 sm:p-6 space-y-5 shadow-2xs">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-sienna-dark">
                  {isLost ? 'Lost Item Preview' : 'Found Item Preview'}
                </p>
                <h2 className="font-display text-lg font-semibold text-espresso mt-0.5">
                  {SHORT_CATEGORY_LABELS[category] ?? category}
                </h2>
              </div>
              <span
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border ${
                  isLost
                    ? 'bg-linen-soft text-espresso border-stone-light'
                    : 'bg-sienna-soft text-sienna-dark border-sienna/25'
                }`}
              >
                {isLost ? 'Lost' : 'Found'}
              </span>
            </div>

            <CategoryPreview3D category={category} />

            {/* Live report card summary synced to form inputs */}
            <div className="rounded-2xl border border-stone-light bg-linen-soft p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-espresso truncate">
                  {title.trim() || (isLost ? 'Your lost item name...' : 'Found item name...')}
                </p>
                <span
                  aria-hidden="true"
                  title={color}
                  className="w-4 h-4 rounded-full border border-espresso/20 shrink-0"
                  style={{ backgroundColor: COLOR_SWATCHES[color] ?? '#C8B6A6' }}
                />
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-espresso-muted">
                <span className="truncate">{category}</span>
                <span>·</span>
                <span className="truncate">{color}</span>
              </div>

              <div className="pt-2 border-t border-stone-light/80 flex flex-wrap items-center justify-between gap-2 text-xs text-espresso-light">
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <MapPin className="w-3.5 h-3.5 text-sienna shrink-0" />
                  <span className="truncate">{effectiveLocation || 'Campus location'}</span>
                </span>
                <span className="inline-flex items-center gap-1 font-mono tabular-nums shrink-0 text-espresso-muted">
                  <CalendarDays className="w-3.5 h-3.5 text-sienna" />
                  {date || todayStr}
                </span>
              </div>

              {imageUrl && (
                <div className="pt-2 border-t border-stone-light/80 flex items-center gap-1.5 text-xs font-medium text-sienna-dark">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Photo attached for faster verification</span>
                </div>
              )}
            </div>

            <p className="text-xs text-espresso-muted leading-relaxed">
              Choose a category tile to preview its clay model. Matching compares item name,
              category, colour, description, location, and date.
            </p>
          </div>
        </aside>

        {/* Main Interactive Report Form Column */}
        <div className="lg:col-span-7 xl:col-span-8 order-2 lg:order-1">
          <div className="bg-white border border-stone-light rounded-3xl p-6 sm:p-8 lg:p-9 shadow-2xs">
            <div className="mb-6 pb-5 border-b border-stone-light">
              <p className="text-xs font-semibold text-sienna-dark mb-1.5">
                {isLost ? 'Lost Item Submission' : 'Found Item Submission'}
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-semibold text-espresso">
                {isLost ? 'Report a Lost Item' : 'Report a Found Item'}
              </h1>
              <p className="text-sm text-espresso-light mt-1.5 leading-relaxed">
                {isLost
                  ? 'Include specific details such as stickers, markings, or contents so FINDLY Smart Matching can compare your report accurately.'
                  : 'Record where the item was discovered and where the owner can verify and collect it.'}
              </p>

              {/* Compact Visual Form Progress Indicator */}
              <div className="mt-5 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-espresso">Form progress</span>
                  <span className="font-mono tabular-nums text-sienna-dark font-semibold">
                    {progress.percent}% complete
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-linen-deep overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#E65B4F] to-[#79518F] transition-all duration-300 ease-out"
                    style={{ width: `${progress.percent}%` }}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                  {progress.steps.map((step) => (
                    <span
                      key={step.label}
                      className={`inline-flex items-center gap-1.5 text-xs transition-colors ${
                        step.done ? 'text-espresso font-medium' : 'text-espresso-muted'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full inline-flex items-center justify-center text-[10px] border transition-colors ${
                          step.done
                            ? 'bg-coral border-coral-deep text-white'
                            : 'bg-white border-stone text-espresso-muted'
                        }`}
                      >
                        {step.done ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : ''}
                      </span>
                      <span>
                        {step.label}
                        {step.optional ? ' (opt.)' : ''}
                      </span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {submitError && (
              <div
                role="alert"
                className="animate-field-error mb-6 flex items-start gap-2.5 p-4 rounded-xl bg-sienna-soft border border-sienna/30 text-clay text-sm"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-7">
              {/* Interactive Clay Category Selection Tiles */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-sm font-semibold text-espresso">
                    Category <span className="text-sienna">*</span>
                  </span>
                  <span className="text-xs text-espresso-muted truncate">{category}</span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Item category"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-3"
                >
                  {ITEM_CATEGORIES.map((cat) => {
                    const selected = category === cat;
                    const shortLabel = SHORT_CATEGORY_LABELS[cat] ?? cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setCategory(cat)}
                        className={`clay-tile relative rounded-2xl border p-3 flex flex-col items-center text-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sienna/50 ${
                          selected
                            ? 'clay-tile-selected bg-coral-soft/75 border-coral text-espresso'
                            : 'bg-linen-soft/75 border-stone-light text-espresso-light hover:border-grape hover:bg-grape-soft/45'
                        }`}
                      >
                        {selected && (
                          <span
                            aria-hidden="true"
                            className="animate-pop-in absolute top-2 right-2 w-5 h-5 rounded-full bg-coral text-white flex items-center justify-center shadow-2xs"
                          >
                            <Check className="w-3 h-3 stroke-[3]" />
                          </span>
                        )}
                        <div className={selected ? 'animate-clay-float-mini' : 'transition-transform duration-200'}>
                          <CategoryMiniIllustration category={cat} className="w-12 h-12 sm:w-14 sm:h-14" />
                        </div>
                        <span
                          className={`mt-1.5 text-xs font-semibold leading-tight ${
                            selected ? 'text-espresso' : 'text-espresso-light'
                          }`}
                        >
                          {shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Item Name & Primary Colour */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                <div className="sm:col-span-7">
                  <label htmlFor="report-title" className="block text-sm font-semibold text-espresso mb-1.5">
                    Item Name <span className="text-sienna">*</span>
                  </label>
                  <input
                    id="report-title"
                    type="text"
                    maxLength={120}
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      clearFieldError('title');
                    }}
                    placeholder={
                      isLost
                        ? 'e.g., Navy Canvas Backpack with Laptop'
                        : 'e.g., Silver Ultrabook Laptop with Sticker'
                    }
                    className={`input-smooth w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl text-espresso placeholder:text-espresso-muted focus:outline-none ${
                      fieldErrors.title
                        ? 'border-clay bg-sienna-soft/25 focus:border-clay'
                        : 'border-stone focus:border-sienna'
                    }`}
                  />
                  {fieldErrors.title && (
                    <p className="animate-field-error mt-1.5 text-xs text-clay inline-flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{fieldErrors.title}</span>
                    </p>
                  )}
                </div>

                <div className="sm:col-span-5">
                  <label htmlFor="report-color" className="block text-sm font-semibold text-espresso mb-1.5">
                    Primary Colour <span className="text-sienna">*</span>
                  </label>
                  <div className="relative">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border border-espresso/20"
                      style={{ backgroundColor: COLOR_SWATCHES[color] ?? '#C8B6A6' }}
                    />
                    <select
                      id="report-color"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="input-smooth w-full pl-9 pr-3.5 py-2.5 text-sm bg-white border border-stone rounded-xl text-espresso focus:outline-none focus:border-sienna"
                    >
                      {ITEM_COLORS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div>
                <label htmlFor="report-description" className="block text-sm font-semibold text-espresso mb-1.5">
                  Description &amp; Identifying Features <span className="text-sienna">*</span>
                </label>
                <textarea
                  id="report-description"
                  rows={4}
                  maxLength={1500}
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    clearFieldError('description');
                  }}
                  placeholder={
                    isLost
                      ? 'Describe brand, size, stickers, keychain, or contents inside...'
                      : 'Describe condition, visible markings, or accessories attached...'
                  }
                  className={`input-smooth w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl text-espresso placeholder:text-espresso-muted focus:outline-none ${
                    fieldErrors.description
                      ? 'border-clay bg-sienna-soft/25 focus:border-clay'
                      : 'border-stone focus:border-sienna'
                  }`}
                />
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-espresso-muted">
                  <span>
                    {fieldErrors.description ? (
                      <span className="animate-field-error text-clay inline-flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{fieldErrors.description}</span>
                      </span>
                    ) : description.trim().length >= 10 ? (
                      <span className="text-sienna-dark inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Helpful detail recorded</span>
                      </span>
                    ) : (
                      'Minimum 10 characters'
                    )}
                  </span>
                  <span className="tabular-nums shrink-0">{description.length}/1500</span>
                </div>
              </div>

              {/* Location & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="report-location" className="block text-sm font-semibold text-espresso mb-1.5">
                    {isLost ? 'Last Seen Location' : 'Found Location'} <span className="text-sienna">*</span>
                  </label>
                  <select
                    id="report-location"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      clearFieldError('location');
                    }}
                    className="input-smooth w-full px-3.5 py-2.5 text-sm bg-white border border-stone rounded-xl text-espresso focus:outline-none focus:border-sienna"
                  >
                    {CAMPUS_LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>
                        {loc}
                      </option>
                    ))}
                    <option value="__other__">Other campus area...</option>
                  </select>

                  {location === '__other__' && (
                    <input
                      type="text"
                      maxLength={120}
                      value={customLocation}
                      onChange={(e) => {
                        setCustomLocation(e.target.value);
                        clearFieldError('location');
                      }}
                      placeholder="Enter building or room number"
                      className={`input-smooth mt-2.5 w-full px-3.5 py-2 text-sm bg-white border rounded-xl text-espresso focus:outline-none ${
                        fieldErrors.location
                          ? 'border-clay bg-sienna-soft/25 focus:border-clay'
                          : 'border-stone focus:border-sienna'
                      }`}
                    />
                  )}
                  {fieldErrors.location && (
                    <p className="animate-field-error mt-1.5 text-xs text-clay inline-flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{fieldErrors.location}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="report-date" className="block text-sm font-semibold text-espresso mb-1.5">
                    {isLost ? 'Date Lost' : 'Date Found'} <span className="text-sienna">*</span>
                  </label>
                  <input
                    id="report-date"
                    type="date"
                    max={todayStr}
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      clearFieldError('date');
                    }}
                    className={`input-smooth w-full px-3.5 py-2.5 text-sm font-mono tabular-nums bg-white border rounded-xl text-espresso focus:outline-none ${
                      fieldErrors.date
                        ? 'border-clay bg-sienna-soft/25 focus:border-clay'
                        : 'border-stone focus:border-sienna'
                    }`}
                  />
                  {fieldErrors.date && (
                    <p className="animate-field-error mt-1.5 text-xs text-clay inline-flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{fieldErrors.date}</span>
                    </p>
                  )}
                </div>
              </div>

              {!isLost && (
                <div>
                  <label htmlFor="report-holding" className="block text-sm font-semibold text-espresso mb-1.5">
                    Current Holding Location (Optional)
                  </label>
                  <input
                    id="report-holding"
                    type="text"
                    maxLength={140}
                    value={holdingLocation}
                    onChange={(e) => setHoldingLocation(e.target.value)}
                    placeholder="e.g., Turned in to Student Union Info Desk"
                    className="input-smooth w-full px-3.5 py-2.5 text-sm bg-white border border-stone rounded-xl text-espresso placeholder:text-espresso-muted focus:outline-none focus:border-sienna"
                  />
                </div>
              )}

              {/* Drag-and-Drop Image Upload */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-sm font-semibold text-espresso">
                    Item Photograph (Optional)
                  </span>
                  {imageUrl && (
                    <span className="text-xs font-medium text-sienna-dark inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Photo selected</span>
                    </span>
                  )}
                </div>

                {imageUrl ? (
                  <div className="animate-pop-in border border-sienna/40 rounded-2xl p-4 bg-linen-soft space-y-4">
                    <div className="relative rounded-xl overflow-hidden border border-stone-light bg-white max-h-72 flex items-center justify-center">
                      <img
                        src={imageUrl}
                        alt="Uploaded item preview"
                        className="w-full max-h-72 object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => setPreviewExpanded(true)}
                        className="btn-cute absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-espresso bg-white/95 border border-stone rounded-lg hover:bg-white cursor-pointer"
                      >
                        <Expand className="w-3.5 h-3.5" />
                        <span>Inspect Full Preview</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-espresso truncate">
                          {imageName || 'Uploaded item photo'}
                        </p>
                        <p className="text-xs text-sienna-dark inline-flex items-center gap-1.5 mt-0.5 tabular-nums">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            Ready for upload{imageSizeKb ? ` (${imageSizeKb} KB)` : ''}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <label className="btn-cute inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-espresso bg-white border border-stone rounded-lg hover:bg-linen-soft cursor-pointer">
                          <ImagePlus className="w-3.5 h-3.5" />
                          <span>Replace Photo</span>
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={handleFileChange}
                            className="sr-only"
                          />
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setImageUrl('');
                            setImageName('');
                            setImageSizeKb(null);
                          }}
                          className="btn-cute inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-clay bg-white border border-sienna/40 rounded-lg hover:bg-sienna-soft cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <label
                    onDragEnter={handleDragEnter}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    className={`flex flex-col items-center justify-center border-2 border-dashed rounded-2xl p-7 text-center transition-all duration-200 cursor-pointer ${
                      isDragging
                        ? 'border-coral bg-coral-soft/60 scale-[1.01] shadow-sm'
                        : 'border-stone/90 bg-linen-soft hover:bg-grape-soft/35 hover:border-grape'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-2xl border flex items-center justify-center mb-3 transition-transform duration-200 ${
                        isDragging
                          ? 'bg-coral text-white border-coral-deep -translate-y-1'
                          : 'bg-white text-sienna border-stone-light'
                      }`}
                    >
                      {processingImage ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : isDragging ? (
                        <Upload className="w-5 h-5" />
                      ) : (
                        <ImagePlus className="w-5 h-5" />
                      )}
                    </div>
                    <span className="text-sm font-semibold text-espresso">
                      {processingImage
                        ? 'Optimizing image...'
                        : isDragging
                          ? 'Drop your photo here'
                          : 'Drag & drop a photo, or click to browse'}
                    </span>
                    <span className="text-xs text-espresso-muted mt-1">
                      PNG, JPG, or WebP (max 10 MB) — photos help confirm matches before handoff.
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handleFileChange}
                      className="sr-only"
                    />
                  </label>
                )}
                {fieldErrors.image && (
                  <p className="animate-field-error mt-1.5 text-xs text-clay inline-flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{fieldErrors.image}</span>
                  </p>
                )}
              </div>

              {/* Contact Information */}
              <div className="pt-5 border-t border-stone-light space-y-4">
                <div>
                  <h2 className="font-display text-base font-semibold text-espresso">
                    Contact Information
                  </h2>
                  <p className="text-xs text-espresso-muted mt-0.5">
                    Stored securely for item return coordination and visible only to you and campus
                    administrators.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-sm font-medium text-espresso mb-1.5">
                      Your Name <span className="text-sienna">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      maxLength={80}
                      value={contactName}
                      onChange={(e) => {
                        setContactName(e.target.value);
                        clearFieldError('contactName');
                      }}
                      className={`input-smooth w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl text-espresso focus:outline-none ${
                        fieldErrors.contactName
                          ? 'border-clay bg-sienna-soft/25 focus:border-clay'
                          : 'border-stone focus:border-sienna'
                      }`}
                    />
                    {fieldErrors.contactName && (
                      <p className="animate-field-error mt-1 text-xs text-clay inline-flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{fieldErrors.contactName}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="block text-sm font-medium text-espresso mb-1.5">
                      Campus Email <span className="text-sienna">*</span>
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      maxLength={120}
                      value={contactEmail}
                      onChange={(e) => {
                        setContactEmail(e.target.value);
                        clearFieldError('contactEmail');
                      }}
                      className={`input-smooth w-full px-3.5 py-2.5 text-sm bg-white border rounded-xl text-espresso focus:outline-none ${
                        fieldErrors.contactEmail
                          ? 'border-clay bg-sienna-soft/25 focus:border-clay'
                          : 'border-stone focus:border-sienna'
                      }`}
                    />
                    {fieldErrors.contactEmail && (
                      <p className="animate-field-error mt-1 text-xs text-clay inline-flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{fieldErrors.contactEmail}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-phone" className="block text-sm font-medium text-espresso mb-1.5">
                    Phone Number (Optional)
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    maxLength={30}
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="e.g., (555) 234-5678"
                    className="input-smooth w-full px-3.5 py-2.5 text-sm bg-white border border-stone rounded-xl text-espresso placeholder:text-espresso-muted focus:outline-none focus:border-sienna"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-light">
                <p className="text-xs text-espresso-muted inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-sienna" />
                  <span>Automatically checked against {isLost ? 'found' : 'lost'} listings</span>
                </p>

                <div className="flex items-center gap-2.5 ml-auto">
                  <button
                    type="button"
                    onClick={onCancel}
                    className="btn-cute px-4 py-2.5 text-sm font-medium text-espresso-light hover:bg-linen-soft rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || processingImage}
                    className="btn-cute inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-coral hover:bg-coral-deep rounded-xl cursor-pointer disabled:opacity-60"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>
                      {submitPhase === 'saving'
                        ? 'Saving Report...'
                        : submitPhase === 'matching'
                          ? `Comparing with ${isLost ? 'Found' : 'Lost'} Reports...`
                          : isLost
                            ? 'Submit Lost Report'
                            : 'Submit Found Report'}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>

      {previewExpanded && imageUrl && (
        <div
          className="fixed inset-0 z-50 bg-espresso/70 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setPreviewExpanded(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="animate-pop-in bg-white border border-stone rounded-2xl shadow-xl max-w-2xl w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold text-espresso truncate">
                {imageName || 'Uploaded Item Preview'}
              </p>
              <button
                type="button"
                onClick={() => setPreviewExpanded(false)}
                aria-label="Close photo preview"
                className="p-1 text-espresso-muted hover:text-espresso cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={imageUrl}
              alt="Full preview of uploaded item"
              className="w-full max-h-[70vh] object-contain rounded-xl bg-linen-soft"
            />
          </div>
        </div>
      )}
    </div>
  );
}

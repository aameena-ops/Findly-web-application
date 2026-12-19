import { useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  Database,
  Search,
} from 'lucide-react';
import type { AIMatchSuggestion, CampusReport, DashboardStats, UserSession } from '../types.ts';
import { CategoryIcon } from './CategoryIcon.tsx';
import { EmptyStateCard } from './EmptyStateCard.tsx';
import { ItemMedia } from './ItemMedia.tsx';
import type { AppPage } from './Navbar.tsx';
import { StatusLabel } from './StatusLabel.tsx';
import {
  FloatingClayBadge,
  ProcessFlowArrow,
  ProcessStepIllustration,
  RetroArcDivider,
  RetroBurstCluster,
  RetroHeadingMark,
} from './RetroPopGraphics.tsx';
import { CategoryPreview3D } from './three/CategoryPreview3D.tsx';
import { HeroCampus3D } from './three/HeroCampus3D.tsx';
import campusShowcaseKeysImg from '../assets/images/campus_showcase_keys_1797587846538.jpg';
import campusShowcaseBooksImg from '../assets/images/campus_showcase_books_1797587847414.jpg';
import heroCampusHubImg from '../assets/images/hero_campus_hub_1797577988042.jpg';

interface HomeDashboardProps {
  user: UserSession;
  stats: DashboardStats;
  reports: CampusReport[];
  matches: AIMatchSuggestion[];
  loading: boolean;
  canSeedDemo: boolean;
  allSampleDataLoaded: boolean;
  seeding: boolean;
  seedNotice: string;
  seedError: string;
  onDismissSeedNotice: () => void;
  onSeedDemo: () => void;
  onNavigate: (page: AppPage) => void;
  onSearchSubmit: (query: string) => void;
  onSelectReport: (reportId: string) => void;
}

export function HomeDashboard({
  stats,
  reports,
  matches,
  loading,
  canSeedDemo,
  allSampleDataLoaded,
  seeding,
  seedNotice,
  seedError,
  onDismissSeedNotice,
  onSeedDemo,
  onNavigate,
  onSearchSubmit,
  onSelectReport,
}: HomeDashboardProps) {
  const [searchInput, setSearchInput] = useState('');

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(searchInput.trim());
  };

  const activeReports = useMemo(
    () => reports.filter((r) => r.status !== 'Archived'),
    [reports],
  );

  const recentlyLost = useMemo(
    () => activeReports.filter((r) => r.type === 'lost').slice(0, 4),
    [activeReports],
  );

  const recentlyFound = useMemo(
    () => activeReports.filter((r) => r.type === 'found').slice(0, 4),
    [activeReports],
  );

  const returnedItems = useMemo(
    () =>
      reports
        .filter((r) => r.status === 'Returned')
        .sort((a, b) => Date.parse(b.updatedAt || b.date) - Date.parse(a.updatedAt || a.date))
        .slice(0, 6),
    [reports],
  );

  const formatReturnedDate = (report: CampusReport) => {
    const raw = report.updatedAt || report.date;
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return report.date;
    return parsed.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const photoShowcaseItems = useMemo(() => {
    const withPhotos = activeReports.filter((r) => Boolean(r.imageUrl));
    const seenUrls = new Set<string>();
    const unique: CampusReport[] = [];
    for (const item of withPhotos) {
      if (item.imageUrl && !seenUrls.has(item.imageUrl)) {
        seenUrls.add(item.imageUrl);
        unique.push(item);
      }
      if (unique.length >= 4) break;
    }
    return unique;
  }, [activeReports]);

  const pendingMatchesCount = useMemo(
    () => matches.filter((m) => m.status === 'pending_review').length,
    [matches],
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-16">
      {canSeedDemo && (
        <div
          className={`border rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 ${
            seedError
              ? 'bg-sienna-soft border-sienna/30'
              : 'bg-white border-stone-light'
          }`}
        >
          <div className="space-y-0.5 min-w-0">
            <p className={`text-sm ${seedError ? 'text-clay font-medium' : 'text-espresso'}`}>
              {seedError
                ? seedError
                : seedNotice
                  ? seedNotice
                  : 'Load 20 fictional campus demonstration reports (10 lost, 10 found) and 5 potential matches into Firestore.'}
            </p>
            {!seedError && (
              <p className="text-xs text-espresso-muted">
                Uses clearly labelled fictional accounts only. Clicking multiple times will not create duplicates.
              </p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onSeedDemo}
              disabled={seeding}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-coral hover:bg-coral-deep rounded-lg transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              <Database className="w-3.5 h-3.5" />
              <span>{seeding ? 'Loading Sample Data...' : 'Load Sample Campus Data'}</span>
            </button>
            {(allSampleDataLoaded && seedNotice) || seedError ? (
              <button
                type="button"
                onClick={onDismissSeedNotice}
                className="px-3 py-2 text-xs font-medium text-espresso-light hover:text-espresso rounded-lg hover:bg-linen-soft transition-colors cursor-pointer"
              >
                Dismiss
              </button>
            ) : null}
          </div>
        </div>
      )}

      {/* 1. Editorial Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
          <div className="space-y-4 relative">
            <RetroBurstCluster
              variant="header"
              className="hidden sm:block absolute -top-7 right-6 w-20 h-9 opacity-90"
            />
            <p className="animate-rise-in stagger-1 inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-sienna-dark">
              <RetroHeadingMark tone="coral" />
              <span>Campus Lost &amp; Found Community Exchange</span>
            </p>
            <h1 className="animate-rise-in stagger-2 font-display text-4xl sm:text-5xl font-semibold tracking-tight text-espresso leading-[1.1] [text-wrap:balance]">
              Lost Something on Campus?
            </h1>
            <p className="animate-rise-in stagger-3 text-base text-espresso-light leading-relaxed max-w-xl">
              FINDLY helps university students report misplaced belongings, log discovered items
              turned in across campus buildings, and compare potential matches so everyday
              essentials find their way home.
            </p>
          </div>

          <div className="animate-rise-in stagger-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('report-lost')}
              className="btn-cute group inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-coral hover:bg-coral-deep rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Report Lost</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('report-found')}
              className="btn-cute inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-plum bg-mustard border border-[#CE9B2B] hover:bg-[#DDA72E] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Report Found</span>
            </button>
            {pendingMatchesCount > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('ai-matches')}
                className="text-sm font-semibold text-sienna hover:text-sienna-dark underline underline-offset-4 px-2 py-2 cursor-pointer whitespace-nowrap tabular-nums transition-transform hover:-translate-y-0.5"
              >
                {pendingMatchesCount} smart {pendingMatchesCount === 1 ? 'match' : 'matches'} to review
              </button>
            )}
          </div>

          <form onSubmit={handleSearch} className="animate-rise-in stagger-5 pt-2 flex flex-col sm:flex-row gap-2.5 max-w-lg">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-espresso-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by item, colour, or campus building..."
                aria-label="Search lost and found items"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-stone rounded-lg text-espresso placeholder:text-espresso-muted focus:outline-none focus:border-sienna transition-shadow focus:shadow-sm"
              />
            </div>
            <button
              type="submit"
              className="btn-cute px-5 py-2.5 text-sm font-semibold text-white bg-espresso hover:bg-espresso-light rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Search
            </button>
          </form>
        </div>

        <div className="lg:col-span-6 relative flex flex-col justify-center animate-rise-in stagger-3">
          {/* Tasteful Retro Pop geometric dot accent behind hero stage */}
          <div
            aria-hidden="true"
            className="hidden sm:block pointer-events-none retro-dot-pattern absolute -bottom-4 -right-4 w-44 h-44 rounded-3xl opacity-65"
          />
          <div
            aria-hidden="true"
            className="hidden sm:block pointer-events-none absolute -top-3 -left-3 w-12 h-12 rounded-2xl bg-mustard/80 border border-[#CE9B2B]/40 rotate-6"
          />
          <RetroBurstCluster
            variant="hero"
            className="hidden lg:block absolute -top-10 -right-8 w-28 h-24 z-0"
          />
          <div className="relative z-10 h-full flex flex-col">
            <HeroCampus3D />
          </div>
        </div>
      </section>

      <RetroArcDivider tone="coral" />

      {/* 2. Photographic Showcase Section */}
      <section aria-label="Featured Item Photographs" className="relative space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-3 border-b border-stone">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-grape-deep mb-1">
              <RetroHeadingMark tone="grape" />
              <span>Visual Directory</span>
            </p>
            <h2 className="font-display text-2xl font-semibold text-espresso">
              Belongings Logged Around Campus
            </h2>
            <p className="text-sm text-espresso-light mt-1">
              Clear photographs help owners recognize distinguishing tags, stickers, and personal gear at a glance.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <FloatingClayBadge
              category="Water Bottles & Gear"
              size="sm"
              tilt="rotate-6"
              accentColor="#E65B4F"
              className="hidden md:block"
            />
            <button
              type="button"
              onClick={() => onNavigate('browse')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sienna hover:text-sienna-dark cursor-pointer whitespace-nowrap"
            >
              <span>Explore all items</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {photoShowcaseItems.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <article className="lg:col-span-6 group card-lift bg-white border border-stone-light rounded-2xl overflow-hidden flex flex-col">
              <button
                type="button"
                onClick={() => onSelectReport(photoShowcaseItems[0].id)}
                className="text-left flex-1 flex flex-col cursor-pointer"
              >
                <div className="flex-1 min-h-[260px] overflow-hidden bg-linen-soft">
                  <img
                    src={photoShowcaseItems[0].imageUrl}
                    alt={photoShowcaseItems[0].title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="p-5 flex items-center justify-between gap-4 border-t border-stone-light">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-sienna mb-0.5">
                      {photoShowcaseItems[0].type === 'lost' ? 'Lost Item' : 'Found Item'} ·{' '}
                      {photoShowcaseItems[0].location}
                    </p>
                    <h3 className="font-display text-lg font-semibold text-espresso group-hover:text-sienna transition-colors truncate">
                      {photoShowcaseItems[0].title}
                    </h3>
                  </div>
                  <ArrowUpRight className="w-4 h-4 text-espresso-muted group-hover:text-sienna shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </div>
              </button>
            </article>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {photoShowcaseItems.slice(1, 3).map((item) => (
                <article
                  key={item.id}
                  className="group card-lift bg-white border border-stone-light rounded-2xl overflow-hidden flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onSelectReport(item.id)}
                    className="text-left flex-1 flex flex-col cursor-pointer"
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-linen-soft">
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                      />
                    </div>
                    <div className="p-4 space-y-1">
                      <p className="text-xs font-medium text-espresso-muted">
                        <span className={item.type === 'lost' ? 'text-sienna font-semibold' : 'text-espresso font-semibold'}>
                          {item.type === 'lost' ? 'Lost' : 'Found'}
                        </span>
                        {' · '}
                        {item.location}
                      </p>
                      <h3 className="font-display text-sm font-semibold text-espresso group-hover:text-sienna transition-colors line-clamp-1">
                        {item.title}
                      </h3>
                    </div>
                  </button>
                </article>
              ))}

              <article className="sm:col-span-2 group card-lift bg-white border border-stone-light rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() =>
                    photoShowcaseItems[3]
                      ? onSelectReport(photoShowcaseItems[3].id)
                      : onNavigate('browse')
                  }
                  className="w-full text-left flex flex-col sm:flex-row items-stretch cursor-pointer"
                >
                  <div className="sm:w-48 aspect-[4/3] sm:aspect-auto overflow-hidden bg-linen-soft shrink-0">
                    <img
                      src={
                        photoShowcaseItems[3]?.imageUrl || campusShowcaseKeysImg
                      }
                      alt={photoShowcaseItems[3]?.title || 'Campus residence keys on woven lanyard'}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center space-y-1">
                    <p className="text-xs font-semibold text-sienna">
                      {photoShowcaseItems[3]
                        ? `${photoShowcaseItems[3].type === 'lost' ? 'Lost' : 'Found'} · ${photoShowcaseItems[3].location}`
                        : 'Campus Holding Desks'}
                    </p>
                    <h3 className="font-display text-base font-semibold text-espresso group-hover:text-sienna transition-colors">
                      {photoShowcaseItems[3]?.title || 'Keys, Bottles & Everyday Essentials'}
                    </h3>
                    <p className="text-xs text-espresso-light line-clamp-2">
                      {photoShowcaseItems[3]?.description ||
                        'Inspect logged campus items and attach a photograph whenever you submit a lost or found report.'}
                    </p>
                  </div>
                </button>
              </article>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                src: campusShowcaseKeysImg,
                caption: 'Keys & Residence Lanyards',
                desc: 'Commonly found near dining halls, shuttles, and lecture hall doors.',
              },
              {
                src: campusShowcaseBooksImg,
                caption: 'Textbooks, Notes & Satchels',
                desc: 'Course binders and bags turned in to library and department desks.',
              },
              {
                src: heroCampusHubImg,
                caption: 'Student Union Info Desk',
                desc: 'Centralized verification and safe handoff points across campus.',
              },
            ].map((photo) => (
              <div
                key={photo.caption}
                className="bg-white border border-stone-light rounded-2xl overflow-hidden flex flex-col"
              >
                <div className="aspect-[4/3] bg-linen-soft overflow-hidden">
                  <img
                    src={photo.src}
                    alt={photo.caption}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="font-display text-base font-semibold text-espresso">
                    {photo.caption}
                  </h3>
                  <p className="text-xs text-espresso-light leading-relaxed">{photo.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 3. Recently Lost and Recently Found Listings */}
      <section aria-label="Recently Lost and Recently Found" className="space-y-6">
        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {[1, 2].map((col) => (
              <div key={col} className="bg-white border border-stone-light rounded-2xl p-6 space-y-4 animate-pulse">
                <div className="h-6 w-40 bg-linen rounded" />
                <div className="h-20 bg-linen-soft rounded-xl" />
                <div className="h-20 bg-linen-soft rounded-xl" />
              </div>
            ))}
          </div>
        ) : activeReports.length === 0 ? (
          <EmptyStateCard
            title="No campus reports recorded yet"
            description="Load the sample campus demonstration reports or submit your first lost or found item."
            actions={[
              ...(canSeedDemo
                ? [
                    {
                      label: seeding ? 'Loading Sample Data...' : 'Load Sample Campus Data',
                      onClick: onSeedDemo,
                      variant: 'teal' as const,
                      disabled: seeding,
                    },
                  ]
                : []),
              {
                label: 'Report Lost Item',
                onClick: () => onNavigate('report-lost'),
                variant: 'primary',
              },
            ]}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Recently Lost */}
            <div className="bg-white border border-stone-light border-t-4 border-t-coral rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-light">
                <div>
                  <p className="inline-flex items-center gap-2 text-xs font-semibold text-sienna-dark mb-0.5">
                    <RetroHeadingMark tone="coral" />
                    <span>Open Search</span>
                  </p>
                  <h2 className="font-display text-xl font-semibold text-espresso">
                    Recently Lost
                  </h2>
                  <p className="text-xs text-espresso-muted mt-0.5">
                    Items students are actively looking for
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('browse')}
                  className="text-xs font-semibold text-sienna hover:text-sienna-dark cursor-pointer whitespace-nowrap"
                >
                  Browse all →
                </button>
              </div>

              {recentlyLost.length === 0 ? (
                <p className="text-sm text-espresso-muted py-6">No active lost reports yet.</p>
              ) : (
                <div className="divide-y divide-stone-light">
                  {recentlyLost.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectReport(item.id)}
                      className="w-full text-left py-3.5 first:pt-0 last:pb-0 flex items-center gap-4 group cursor-pointer transition-transform duration-200 hover:translate-x-1"
                    >
                      <div className="w-20 aspect-[4/3] rounded-lg overflow-hidden border border-stone-light shrink-0">
                        <ItemMedia
                          imageUrl={item.imageUrl}
                          title={item.title}
                          category={item.category}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs text-espresso-muted min-w-0">
                            <CategoryIcon category={item.category} className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{item.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{item.date}</span>
                          </div>
                          {item.status === 'Returned' && <StatusLabel status="Returned" />}
                        </div>
                        <h3 className="font-display text-sm sm:text-base font-semibold text-espresso group-hover:text-sienna transition-colors truncate">
                          {item.title}
                        </h3>
                        <p className="text-xs text-espresso-light truncate">{item.location}</p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-espresso-muted group-hover:text-sienna shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Recently Found */}
            <div className="bg-white border border-stone-light border-t-4 border-t-grape rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-stone-light">
                <div>
                  <p className="inline-flex items-center gap-2 text-xs font-semibold text-grape-deep mb-0.5">
                    <RetroHeadingMark tone="grape" />
                    <span>Turned In</span>
                  </p>
                  <h2 className="font-display text-xl font-semibold text-espresso">
                    Recently Found
                  </h2>
                  <p className="text-xs text-espresso-muted mt-0.5">
                    Discovered belongings awaiting owner verification
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('browse')}
                  className="text-xs font-semibold text-sienna hover:text-sienna-dark cursor-pointer whitespace-nowrap"
                >
                  Browse all →
                </button>
              </div>

              {recentlyFound.length === 0 ? (
                <p className="text-sm text-espresso-muted py-6">No active found reports yet.</p>
              ) : (
                <div className="divide-y divide-stone-light">
                  {recentlyFound.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectReport(item.id)}
                      className="w-full text-left py-3.5 first:pt-0 last:pb-0 flex items-center gap-4 group cursor-pointer transition-transform duration-200 hover:translate-x-1"
                    >
                      <div className="w-20 aspect-[4/3] rounded-lg overflow-hidden border border-stone-light shrink-0">
                        <ItemMedia
                          imageUrl={item.imageUrl}
                          title={item.title}
                          category={item.category}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs text-espresso-muted min-w-0">
                            <CategoryIcon category={item.category} className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{item.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{item.date}</span>
                          </div>
                          {item.status === 'Returned' && <StatusLabel status="Returned" />}
                        </div>
                        <h3 className="font-display text-sm sm:text-base font-semibold text-espresso group-hover:text-sienna transition-colors truncate">
                          {item.title}
                        </h3>
                        <p className="text-xs text-espresso-light truncate">
                          {item.holdingLocation || item.location}
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-espresso-muted group-hover:text-sienna shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      <RetroArcDivider tone="grape" />

      {/* 3.5. Returned Items (Real Firestore Data) */}
      <section aria-label="Reunited Items" className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4 pb-3 border-b border-stone">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-sienna-dark mb-1">
              <RetroHeadingMark tone="mustard" />
              <span>Verified Handoffs</span>
            </p>
            <h2 className="font-display text-2xl font-semibold text-espresso flex flex-wrap items-center gap-2.5">
              <span>Returned Items</span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-mustard border border-[#CE9B2B]/50 text-xs font-mono font-semibold text-plum tabular-nums">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {stats.returnedCount}
              </span>
            </h2>
            <p className="text-sm text-espresso-light mt-1">
              Belongings confirmed and reunited with their owners through campus verification.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <FloatingClayBadge
              category="Keys & Access Cards"
              size="sm"
              delayMs={450}
              tilt="-rotate-6"
              accentColor="#79518F"
              className="hidden md:block"
            />
            <button
              type="button"
              onClick={() => onNavigate('browse')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-sienna hover:text-sienna-dark cursor-pointer whitespace-nowrap"
            >
              <span>Browse all records</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {returnedItems.length === 0 ? (
          <div className="bg-white border border-stone-light rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center gap-6">
            <div className="w-full sm:w-56 shrink-0">
              <CategoryPreview3D category="Other" />
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <h3 className="font-display text-xl font-semibold text-espresso">
                No items reunited yet.
              </h3>
              <p className="text-sm text-espresso-light max-w-md leading-relaxed">
                Once a confirmed match or claim is verified in person and marked as Returned, the
                completed handoff will appear here automatically.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {returnedItems.map((item) => (
              <article
                key={item.id}
                className="group card-lift bg-white border border-sienna/30 rounded-2xl overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => onSelectReport(item.id)}
                  className="text-left flex-1 flex flex-col cursor-pointer"
                >
                  <ItemMedia
                    imageUrl={item.imageUrl}
                    title={item.title}
                    category={item.category}
                    className="aspect-[16/10] w-full border-b border-stone-light"
                  />
                  <div className="p-4 sm:p-5 flex-1 flex flex-col space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs text-espresso-muted min-w-0 truncate">
                        <CategoryIcon category={item.category} className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{item.category}</span>
                      </span>
                      <StatusLabel status="Returned" />
                    </div>
                    <h3 className="font-display text-base font-semibold text-espresso group-hover:text-sienna transition-colors line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-espresso-muted flex items-center gap-1.5 pt-1 mt-auto border-t border-linen-deep font-mono tabular-nums">
                      <CalendarDays className="w-3.5 h-3.5 text-sienna shrink-0" />
                      <span>Returned {formatReturnedDate(item)}</span>
                    </p>
                  </div>
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <RetroArcDivider />

      {/* 4. Three-Step Process: Report, Match, Reunite */}
      <section aria-label="How FINDLY Works" className="space-y-8 relative">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-sienna-dark mb-1.5">
              <RetroHeadingMark tone="plum" />
              <span>How It Works</span>
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-espresso">
              Report, Match, and Reunite
            </h2>
            <p className="text-sm text-espresso-light mt-1">
              A clear, verified three-step path from misplaced belonging to safe campus return.
            </p>
          </div>
          <RetroBurstCluster variant="showcase" className="hidden sm:block w-28 h-16" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 relative">
          <div className="relative card-lift bg-white border border-stone-light border-t-4 border-t-coral rounded-2xl p-5 sm:p-6 flex flex-col space-y-4">
            <ProcessStepIllustration step="report" className="w-full h-32" />
            <div className="space-y-1.5">
              <span className="font-display text-sm font-semibold text-sienna tabular-nums">
                01. Report
              </span>
              <h3 className="font-display text-lg font-semibold text-espresso">
                Log Lost or Found Details
              </h3>
              <p className="text-sm text-espresso-light leading-relaxed">
                Submit the item name, category, colour, building location, date, and an optional
                photograph. Personal contact details remain protected and never publicly listed.
              </p>
            </div>
            <ProcessFlowArrow className="hidden md:block absolute -right-7 top-[4.6rem] z-10" />
          </div>

          <div className="relative card-lift bg-white border border-stone-light border-t-4 border-t-mustard rounded-2xl p-5 sm:p-6 flex flex-col space-y-4">
            <ProcessStepIllustration step="match" className="w-full h-32" />
            <div className="space-y-1.5">
              <span className="font-display text-sm font-semibold text-plum tabular-nums">
                02. Match
              </span>
              <h3 className="font-display text-lg font-semibold text-espresso">
                Review Smart Comparisons
              </h3>
              <p className="text-sm text-espresso-light leading-relaxed">
                FINDLY compares open lost and found entries across descriptions, categories, locations,
                and dates, highlighting clear matching factors for human review.
              </p>
            </div>
            <ProcessFlowArrow className="hidden md:block absolute -right-7 top-[4.6rem] z-10" />
          </div>

          <div className="card-lift bg-white border border-stone-light border-t-4 border-t-grape rounded-2xl p-5 sm:p-6 flex flex-col space-y-4">
            <ProcessStepIllustration step="reunite" className="w-full h-32" />
            <div className="space-y-1.5">
              <span className="font-display text-sm font-semibold text-grape-deep tabular-nums">
                03. Reunite
              </span>
              <h3 className="font-display text-lg font-semibold text-espresso">
                Verify &amp; Return Safely
              </h3>
              <p className="text-sm text-espresso-light leading-relaxed">
                Coordinate at a campus information desk or through verification inquiries, confirm
                distinguishing markings in person, and record the completed return.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Purpose of FINDLY */}
      <section className="relative group bg-white border border-stone-light rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center overflow-hidden">
        <div
          aria-hidden="true"
          className="hidden sm:block pointer-events-none retro-stripe-accent absolute top-0 left-0 right-0 h-2.5"
        />
        <RetroBurstCluster
          variant="about"
          className="hidden lg:block absolute -bottom-8 -left-6 w-28 h-28 opacity-55"
        />

        <div className="lg:col-span-7 relative z-10 space-y-3">
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-sienna-dark">
            <RetroHeadingMark tone="coral" />
            <span>About FINDLY</span>
          </p>
          <h2 className="font-display text-2xl font-semibold text-espresso">
            Built for Campus Trust &amp; Everyday Recovery
          </h2>
          <p className="text-sm sm:text-base text-espresso-light leading-relaxed max-w-2xl">
            Every semester, hundreds of notebooks, chargers, keys, water bottles, and student IDs
            are left behind across libraries, cafeterias, and lecture halls. FINDLY brings
            scattered campus lost-and-found desks together into one calm, searchable university
            directory—helping students recover what matters while keeping personal contact details
            private until ownership is verified.
          </p>
          <div className="pt-2 flex items-center gap-3">
            <FloatingClayBadge
              category="Books & Notes"
              size="sm"
              tilt="-rotate-6"
              delayMs={100}
              accentColor="#E65B4F"
            />
            <FloatingClayBadge
              category="Electronics"
              size="sm"
              tilt="rotate-3"
              delayMs={380}
              accentColor="#79518F"
            />
            <FloatingClayBadge
              category="Wallets & IDs"
              size="sm"
              tilt="-rotate-3"
              delayMs={640}
              accentColor="#E7B33F"
            />
          </div>
        </div>

        <div className="lg:col-span-5 relative z-10">
          <div
            aria-hidden="true"
            className="hidden sm:block pointer-events-none retro-corner-dots absolute -bottom-3 -right-3 w-24 h-24 rounded-2xl -z-10"
          />
          <div className="aspect-[4/3] rounded-xl overflow-hidden border border-stone-light bg-linen-soft">
            <img
              src={campusShowcaseBooksImg}
              alt="Bound textbooks, fountain pen, and canvas satchel on a sunlit campus bench"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          </div>
        </div>
      </section>
    </div>
  );
}

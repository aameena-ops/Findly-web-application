import { useEffect, useMemo, useState } from 'react';
import { LayoutGrid, List, RotateCcw, Search } from 'lucide-react';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES, ITEM_COLORS } from '../constants.ts';
import type { CampusReport } from '../types.ts';
import { CategoryIcon } from './CategoryIcon.tsx';
import { EmptyStateCard } from './EmptyStateCard.tsx';
import { ReportCard } from './ReportCard.tsx';
import {
  EmptyBrowseIllustration,
  EmptySearchIllustration,
  RetroBurstCluster,
  RetroHeadingMark,
} from './RetroPopGraphics.tsx';

interface BrowsePageProps {
  reports: CampusReport[];
  loading: boolean;
  initialQuery?: string;
  canSeedDemo?: boolean;
  seeding?: boolean;
  seedNotice?: string;
  seedError?: string;
  onSeedDemo?: () => void;
  onSelectReport: (reportId: string) => void;
  onReportLost: () => void;
  onReportFound: () => void;
}

const PAGE_SIZE = 9;

export function BrowsePage({
  reports,
  loading,
  initialQuery = '',
  canSeedDemo = false,
  seeding = false,
  seedNotice = '',
  seedError = '',
  onSeedDemo,
  onSelectReport,
  onReportLost,
  onReportFound,
}: BrowsePageProps) {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  const [typeFilter, setTypeFilter] = useState<'all' | 'lost' | 'found'>('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [colorFilter, setColorFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'row'>('grid');
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);

  useEffect(() => {
    setVisibleLimit(PAGE_SIZE);
  }, [searchQuery, typeFilter, categoryFilter, colorFilter, locationFilter, statusFilter, dateFrom, dateTo]);

  const availableLocations = useMemo(() => {
    const set = new Set<string>(CAMPUS_LOCATIONS);
    for (const r of reports) {
      if (r.location) set.add(r.location);
    }
    return Array.from(set).sort();
  }, [reports]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      if (r.status === 'Archived' && statusFilter !== 'Archived') return false;
      if (typeFilter !== 'all' && r.type !== typeFilter) return false;
      if (categoryFilter !== 'All' && r.category !== categoryFilter) return false;
      if (colorFilter !== 'All' && r.color !== colorFilter) return false;
      if (locationFilter !== 'All' && r.location !== locationFilter) return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (dateFrom && r.date < dateFrom) return false;
      if (dateTo && r.date > dateTo) return false;
      if (q) {
        const haystack = `${r.id} ${r.title} ${r.description} ${r.location} ${r.category} ${r.color}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [
    reports,
    searchQuery,
    typeFilter,
    categoryFilter,
    colorFilter,
    locationFilter,
    statusFilter,
    dateFrom,
    dateTo,
  ]);

  const visibleReports = useMemo(
    () => filteredReports.slice(0, visibleLimit),
    [filteredReports, visibleLimit],
  );

  const hasMore = visibleReports.length < filteredReports.length;

  const hasActiveFilters =
    searchQuery !== '' ||
    typeFilter !== 'all' ||
    categoryFilter !== 'All' ||
    colorFilter !== 'All' ||
    locationFilter !== 'All' ||
    statusFilter !== 'All' ||
    dateFrom !== '' ||
    dateTo !== '';

  const clearFilters = () => {
    setSearchQuery('');
    setTypeFilter('all');
    setCategoryFilter('All');
    setColorFilter('All');
    setLocationFilter('All');
    setStatusFilter('All');
    setDateFrom('');
    setDateTo('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-stone">
        <div className="relative">
          <p className="inline-flex items-center gap-2 text-xs font-semibold text-sienna-dark mb-1">
            <RetroHeadingMark tone="grape" />
            <span>Campus Community Directory</span>
          </p>
          <h1 className="font-display text-3xl font-semibold text-espresso flex items-center gap-3">
            <span>Browse Campus Items</span>
            <RetroBurstCluster variant="header" className="hidden sm:inline-block w-16 h-7" />
          </h1>
          <p className="text-sm text-espresso-light mt-1">
            Search active lost and found belongings by category, colour, campus building, or date.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="inline-flex items-center p-1 bg-linen-deep border border-stone-light rounded-lg">
            {(['all', 'lost', 'found'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  typeFilter === t
                    ? 'bg-white text-espresso shadow-2xs'
                    : 'text-espresso-light hover:text-espresso'
                }`}
              >
                {t === 'all' ? 'All Items' : t === 'lost' ? 'Lost Only' : 'Found Only'}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center p-1 bg-white border border-stone-light rounded-lg">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              title="Grid view"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-linen text-espresso'
                  : 'text-espresso-muted hover:text-espresso'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('row')}
              aria-label="List view"
              title="List view"
              className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                viewMode === 'row'
                  ? 'bg-linen text-espresso'
                  : 'text-espresso-muted hover:text-espresso'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Category Quick Selector */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCategoryFilter('All')}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            categoryFilter === 'All'
              ? 'bg-espresso text-white border-espresso'
              : 'bg-white text-espresso-light border-stone-light hover:border-stone'
          }`}
        >
          All Categories
        </button>
        {ITEM_CATEGORIES.map((cat) => {
          const active = categoryFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(active ? 'All' : cat)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-coral text-white border-coral-deep'
                  : 'bg-white text-espresso-light border-stone-light hover:border-grape hover:text-espresso'
              }`}
            >
              <CategoryIcon category={cat} className="w-3.5 h-3.5 shrink-0" />
              <span>{cat}</span>
            </button>
          );
        })}
      </div>

      {/* Structured Filter Panel */}
      <section className="bg-white border border-stone-light rounded-xl p-5 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-espresso-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by keywords, brand, sticker, building, or report ID..."
            aria-label="Search reports"
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-stone rounded-lg text-espresso placeholder:text-espresso-muted focus:outline-none focus:border-sienna"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div>
            <label htmlFor="filter-category" className="block text-xs font-medium text-espresso-light mb-1">
              Category
            </label>
            <select
              id="filter-category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
            >
              <option value="All">All Categories</option>
              {ITEM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-color" className="block text-xs font-medium text-espresso-light mb-1">
              Colour
            </label>
            <select
              id="filter-color"
              value={colorFilter}
              onChange={(e) => setColorFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
            >
              <option value="All">All Colours</option>
              {ITEM_COLORS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-location" className="block text-xs font-medium text-espresso-light mb-1">
              Location
            </label>
            <select
              id="filter-location"
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
            >
              <option value="All">All Locations</option>
              {availableLocations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-status" className="block text-xs font-medium text-espresso-light mb-1">
              Status
            </label>
            <select
              id="filter-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
            >
              <option value="All">Active Statuses</option>
              <option value="Lost">Lost</option>
              <option value="Found">Found</option>
              <option value="Potential Match">Potential Match</option>
              <option value="Claimed">Claimed</option>
              <option value="Returned">Returned</option>
            </select>
          </div>

          <div>
            <label htmlFor="filter-date-from" className="block text-xs font-medium text-espresso-light mb-1">
              From Date
            </label>
            <input
              id="filter-date-from"
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
            />
          </div>

          <div>
            <label htmlFor="filter-date-to" className="block text-xs font-medium text-espresso-light mb-1">
              To Date
            </label>
            <input
              id="filter-date-to"
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-white border border-stone rounded-lg text-espresso focus:outline-none focus:border-sienna"
            />
          </div>
        </div>

        <div className="pt-2.5 border-t border-linen-deep flex items-center justify-between text-xs text-espresso-muted">
          <span className="tabular-nums font-medium">
            Showing {visibleReports.length} of {filteredReports.length}{' '}
            {filteredReports.length === 1 ? 'report' : 'reports'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 font-semibold text-sienna hover:text-sienna-dark cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Filters</span>
            </button>
          )}
        </div>
      </section>

      {/* Listings */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="border border-stone-light rounded-xl h-80 bg-white animate-pulse"
            />
          ))}
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="space-y-4">
          {seedError && (
            <div
              role="alert"
              className="p-4 rounded-xl bg-sienna-soft border border-sienna/30 text-sm text-clay"
            >
              {seedError}
            </div>
          )}
          {seedNotice && !seedError && (
            <div className="p-4 rounded-xl bg-white border border-stone text-sm text-espresso">
              {seedNotice}
            </div>
          )}
          <EmptyStateCard
            illustration={
              reports.length === 0 ? (
                <EmptyBrowseIllustration className="w-48 h-32" />
              ) : (
                <EmptySearchIllustration className="w-48 h-32" />
              )
            }
            title={
              reports.length === 0
                ? 'No reports in campus database yet'
                : 'No matching reports found'
            }
            description={
              reports.length === 0
                ? 'Firestore currently has zero active lost or found reports. Load the 20 fictional sample campus reports or submit a new report below.'
                : 'No lost or found reports match your current filters. Adjust your search terms or submit a report so FINDLY Smart Matching can alert you when a match arrives.'
            }
            actions={[
              ...(canSeedDemo && onSeedDemo
                ? [
                    {
                      label: seeding ? 'Loading Sample Data...' : 'Load Sample Campus Data',
                      onClick: onSeedDemo,
                      variant: 'teal' as const,
                      disabled: seeding,
                    },
                  ]
                : []),
              ...(hasActiveFilters
                ? [
                    {
                      label: 'Clear All Filters',
                      onClick: clearFilters,
                      variant: 'secondary' as const,
                    },
                  ]
                : []),
              {
                label: 'Report Lost Item',
                onClick: onReportLost,
                variant: 'primary',
              },
              {
                label: 'Report Found Item',
                onClick: onReportFound,
                variant: 'secondary',
              },
            ]}
          />
        </div>
      ) : (
        <div className="space-y-8">
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleReports.map((report) => (
                <ReportCard
                  key={report.id}
                  report={report}
                  layout="grid"
                  onSelect={onSelectReport}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {visibleReports.map((report) => (
                <ReportCard
                  key={report.id}
                  report={report}
                  layout="row"
                  onSelect={onSelectReport}
                />
              ))}
            </div>
          )}

          {hasMore && (
            <div className="flex flex-col items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
                className="px-6 py-2.5 text-sm font-semibold text-espresso bg-white border border-stone rounded-lg hover:bg-linen-soft transition-colors cursor-pointer"
              >
                Load More Items ({filteredReports.length - visibleReports.length} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

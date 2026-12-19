import { useMemo } from 'react';
import { BarChart3, PieChart } from 'lucide-react';
import type { CampusReport, DashboardStats } from '../types.ts';
import { CategoryIcon } from './CategoryIcon.tsx';

interface StatsChartsSectionProps {
  reports: CampusReport[];
  stats: DashboardStats;
}

export function StatsChartsSection({ reports, stats }: StatsChartsSectionProps) {
  const activePool = useMemo(
    () => reports.filter((r) => r.status !== 'Archived'),
    [reports],
  );

  const statusBreakdown = useMemo(
    () => [
      {
        label: 'Lost',
        count: activePool.filter((r) => r.status === 'Lost').length,
        colorClass: 'bg-coral',
        strokeColor: '#E65B4F',
        textClass: 'text-sienna-dark',
      },
      {
        label: 'Found',
        count: activePool.filter((r) => r.status === 'Found').length,
        colorClass: 'bg-plum',
        strokeColor: '#342536',
        textClass: 'text-espresso',
      },
      {
        label: 'Potential Match',
        count: stats.potentialMatchCount,
        colorClass: 'bg-grape',
        strokeColor: '#79518F',
        textClass: 'text-grape-deep',
      },
      {
        label: 'Claimed',
        count: stats.claimedCount,
        colorClass: 'bg-mustard',
        strokeColor: '#E7B33F',
        textClass: 'text-espresso',
      },
      {
        label: 'Returned',
        count: stats.returnedCount,
        colorClass: 'bg-rose',
        strokeColor: '#D98288',
        textClass: 'text-espresso-muted',
      },
    ],
    [activePool, stats.potentialMatchCount, stats.claimedCount, stats.returnedCount],
  );

  const totalActive = activePool.length;

  const categoryBreakdown = useMemo(() => {
    const counts = new Map<string, { lost: number; found: number; total: number }>();
    for (const r of activePool) {
      const entry = counts.get(r.category) ?? { lost: 0, found: 0, total: 0 };
      if (r.type === 'lost') entry.lost += 1;
      else entry.found += 1;
      entry.total += 1;
      counts.set(r.category, entry);
    }
    return Array.from(counts.entries())
      .map(([category, data]) => ({ category, ...data }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);
  }, [activePool]);

  const maxCategoryCount = Math.max(1, ...categoryBreakdown.map((c) => c.total));

  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const donutSegments = useMemo(() => {
    if (totalActive === 0) return [];
    let offset = 0;
    return statusBreakdown
      .filter((s) => s.count > 0)
      .map((s) => {
        const fraction = s.count / totalActive;
        const length = fraction * circumference;
        const segment = {
          ...s,
          dashArray: `${length} ${circumference - length}`,
          dashOffset: -offset,
          percent: Math.round(fraction * 100),
        };
        offset += length;
        return segment;
      });
  }, [statusBreakdown, totalActive, circumference]);

  const resolutionRate =
    totalActive > 0 ? Math.round((stats.returnedCount / totalActive) * 100) : 0;

  return (
    <section aria-label="Campus Lost and Found Analytics" className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-espresso">
            Campus Recovery Statistics
          </h2>
          <p className="text-sm text-espresso-muted">
            Live breakdown of active reports across statuses and item categories.
          </p>
        </div>
        <span className="text-xs font-mono text-espresso-muted tabular-nums">
          {totalActive} tracked campus {totalActive === 1 ? 'report' : 'reports'}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-stone-light rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-sienna" />
              <h3 className="font-display text-base font-semibold text-espresso">
                Report Status Breakdown
              </h3>
            </div>
            <span className="text-xs font-semibold text-sienna tabular-nums">
              {resolutionRate}% returned
            </span>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 120 120" className="w-36 h-36 -rotate-90" aria-hidden="true">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="#E8D6BE"
                  strokeWidth="14"
                />
                {donutSegments.map((seg) => (
                  <circle
                    key={seg.label}
                    cx="60"
                    cy="60"
                    r={radius}
                    fill="none"
                    stroke={seg.strokeColor}
                    strokeWidth="14"
                    strokeDasharray={seg.dashArray}
                    strokeDashoffset={seg.dashOffset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-display text-2xl font-semibold text-espresso tabular-nums">
                  {totalActive}
                </span>
                <span className="text-[11px] font-medium text-espresso-muted">Total</span>
              </div>
            </div>

            <div className="flex-1 w-full space-y-2.5">
              {statusBreakdown.map((item) => {
                const pct = totalActive > 0 ? Math.round((item.count / totalActive) * 100) : 0;
                return (
                  <div key={item.label} className="flex items-center justify-between text-xs gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-2.5 h-2.5 rounded-xs shrink-0 ${item.colorClass}`} />
                      <span className="font-medium text-espresso-light truncate">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 tabular-nums font-mono">
                      <span className={`font-semibold ${item.textClass}`}>{item.count}</span>
                      <span className="text-espresso-muted w-9 text-right">{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-stone-light rounded-xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-espresso" />
              <h3 className="font-display text-base font-semibold text-espresso">
                Reports by Category
              </h3>
            </div>
            <div className="flex items-center gap-4 text-xs text-espresso-light">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-coral" />
                <span>Lost</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-plum" />
                <span>Found</span>
              </span>
            </div>
          </div>

          {categoryBreakdown.length === 0 ? (
            <p className="text-sm text-espresso-muted py-8 text-center">
              Category chart will populate once campus reports are recorded.
            </p>
          ) : (
            <div className="space-y-3.5">
              {categoryBreakdown.map((item) => {
                const lostPct = (item.lost / maxCategoryCount) * 100;
                const foundPct = (item.found / maxCategoryCount) * 100;
                return (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="inline-flex items-center gap-2 font-medium text-espresso min-w-0 truncate">
                        <CategoryIcon
                          category={item.category}
                          className="w-3.5 h-3.5 text-sienna shrink-0"
                        />
                        <span className="truncate">{item.category}</span>
                      </span>
                      <span className="font-mono text-espresso-muted tabular-nums shrink-0">
                        {item.lost} lost · {item.found} found
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-linen-deep rounded-full overflow-hidden flex">
                      {item.lost > 0 && (
                        <div
                          className="h-full bg-coral transition-all"
                          style={{ width: `${lostPct}%` }}
                          title={`${item.lost} lost`}
                        />
                      )}
                      {item.found > 0 && (
                        <div
                          className="h-full bg-plum transition-all"
                          style={{ width: `${foundPct}%` }}
                          title={`${item.found} found`}
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

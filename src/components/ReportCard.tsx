import { ArrowUpRight } from 'lucide-react';
import type { CampusReport } from '../types.ts';
import { CategoryIcon } from './CategoryIcon.tsx';
import { ItemMedia } from './ItemMedia.tsx';
import { StatusLabel } from './StatusLabel.tsx';

interface ReportCardProps {
  report: CampusReport;
  onSelect: (reportId: string) => void;
  layout?: 'grid' | 'row';
}

export function ReportCard({ report, onSelect, layout = 'grid' }: ReportCardProps) {
  const isReturned = report.status === 'Returned';

  const topAccentClass = isReturned
    ? 'border-t-[3px] border-t-mustard'
    : report.type === 'lost'
      ? 'border-t-[3px] border-t-coral'
      : 'border-t-[3px] border-t-grape';

  if (layout === 'row') {
    return (
      <article
        className={`group card-lift bg-white border rounded-xl overflow-hidden ${topAccentClass} ${
          isReturned ? 'border-sienna/40 bg-sienna-soft/15' : 'border-stone-light'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelect(report.id)}
          className="w-full text-left p-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sienna"
        >
          <div className="w-full sm:w-32 aspect-[4/3] rounded-lg overflow-hidden border border-stone-light shrink-0">
            <ItemMedia
              imageUrl={report.imageUrl}
              title={report.title}
              category={report.category}
              className="w-full h-full"
            />
          </div>

          <div className="flex-1 min-w-0 space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-espresso-muted">
                <span
                  className={`font-semibold ${
                    report.type === 'lost' ? 'text-sienna' : 'text-espresso'
                  }`}
                >
                  {report.type === 'lost' ? 'Lost Item' : 'Found Item'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <CategoryIcon category={report.category} className="w-3.5 h-3.5" />
                  <span>{report.category}</span>
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{report.date}</span>
              </div>
              <StatusLabel status={report.status} />
            </div>

            <h3 className="font-display text-base font-semibold text-espresso group-hover:text-sienna transition-colors line-clamp-1">
              {report.title}
            </h3>

            <p className="text-sm text-espresso-light line-clamp-1">{report.description}</p>

            <div className="flex items-center justify-between gap-2 text-xs text-espresso-muted pt-0.5">
              <span>
                <span className="font-medium text-espresso">{report.location}</span>
                {' · '}
                {report.color}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-sienna group-hover:text-sienna-dark shrink-0">
                <span>View item</span>
                <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </button>
      </article>
    );
  }

  return (
    <article
      className={`group card-lift bg-white border rounded-xl overflow-hidden flex flex-col ${topAccentClass} ${
        isReturned ? 'border-sienna/40 bg-sienna-soft/15' : 'border-stone-light'
      }`}
    >
      <button
        type="button"
        onClick={() => onSelect(report.id)}
        className="text-left flex-1 flex flex-col cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sienna"
      >
        <ItemMedia
          imageUrl={report.imageUrl}
          title={report.title}
          category={report.category}
          className="aspect-[4/3] w-full"
        />

        <div className="p-4 sm:p-5 flex-1 flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-1.5 text-xs text-espresso-muted min-w-0">
              <span
                className={`font-semibold shrink-0 ${
                  report.type === 'lost' ? 'text-sienna' : 'text-espresso'
                }`}
              >
                {report.type === 'lost' ? 'Lost Item' : 'Found Item'}
              </span>
              <span aria-hidden="true">·</span>
              <CategoryIcon
                category={report.category}
                className="w-3.5 h-3.5 text-espresso-muted shrink-0"
              />
              <span className="truncate">{report.category}</span>
            </div>
            <StatusLabel status={report.status} />
          </div>

          <h3 className="font-display text-base font-semibold text-espresso group-hover:text-sienna transition-colors line-clamp-1 mb-1.5">
            {report.title}
          </h3>

          <p className="text-sm text-espresso-light line-clamp-2 leading-relaxed mb-4 flex-1">
            {report.description}
          </p>

          <div className="pt-3 border-t border-linen-deep flex items-center justify-between gap-2 text-xs text-espresso-muted">
            <div className="flex items-center gap-1.5 min-w-0 truncate">
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rotate-45 shrink-0 ${
                  isReturned ? 'bg-mustard' : report.type === 'lost' ? 'bg-coral' : 'bg-grape'
                }`}
              />
              <span className="font-medium text-espresso truncate">{report.location}</span>
              <span aria-hidden="true">·</span>
              <span>{report.color}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{report.date}</span>
            </div>
            <ArrowUpRight className="w-4 h-4 text-espresso-muted group-hover:text-sienna shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </div>
        </div>
      </button>
    </article>
  );
}

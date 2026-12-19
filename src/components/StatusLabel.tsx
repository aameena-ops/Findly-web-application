import {
  AlertCircle,
  Archive,
  CheckCircle2,
  GitCompareArrows,
  HandHeart,
  PackageCheck,
} from 'lucide-react';
import type { ReportStatus } from '../types.ts';

interface StatusLabelProps {
  status: ReportStatus;
}

export function StatusLabel({ status }: StatusLabelProps) {
  switch (status) {
    case 'Lost':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sienna-dark whitespace-nowrap">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Lost</span>
        </span>
      );
    case 'Found':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso whitespace-nowrap">
          <PackageCheck className="w-3.5 h-3.5 shrink-0" />
          <span>Found</span>
        </span>
      );
    case 'Potential Match':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sienna whitespace-nowrap">
          <GitCompareArrows className="w-3.5 h-3.5 shrink-0" />
          <span>Potential Match</span>
        </span>
      );
    case 'Claimed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-light whitespace-nowrap">
          <HandHeart className="w-3.5 h-3.5 shrink-0" />
          <span>Claimed</span>
        </span>
      );
    case 'Returned':
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-sienna-soft border border-sienna/30 text-xs font-semibold text-sienna-dark whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-sienna shrink-0" />
          <span>Returned</span>
        </span>
      );
    case 'Archived':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-muted whitespace-nowrap">
          <Archive className="w-3.5 h-3.5 shrink-0" />
          <span>Archived</span>
        </span>
      );
  }
}

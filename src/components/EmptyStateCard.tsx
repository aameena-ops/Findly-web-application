import type { ReactNode } from 'react';
import { SearchX } from 'lucide-react';

interface EmptyStateAction {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'teal';
  disabled?: boolean;
}

interface EmptyStateCardProps {
  title: string;
  description: string;
  icon?: ReactNode;
  illustration?: ReactNode;
  actions?: EmptyStateAction[];
  compact?: boolean;
}

export function EmptyStateCard({
  title,
  description,
  icon,
  illustration,
  actions = [],
  compact = false,
}: EmptyStateCardProps) {
  return (
    <div
      className={`relative overflow-hidden border border-stone-light rounded-2xl bg-white text-center flex flex-col items-center justify-center ${
        compact ? 'px-5 py-8' : 'px-6 py-12 sm:py-14'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none retro-dot-pattern absolute inset-x-0 top-0 h-14 opacity-45"
      />
      {illustration ? (
        <div className="relative z-10 animate-float-gentle mb-4 flex items-center justify-center">
          {illustration}
        </div>
      ) : (
        <div className="relative z-10 animate-float-gentle mb-4 flex items-center justify-center w-20 h-20 rounded-2xl bg-linen border border-stone-light">
          {icon ? (
            icon
          ) : (
            <svg
              viewBox="0 0 64 64"
              fill="none"
              className="w-12 h-12"
              aria-hidden="true"
            >
              <rect
                x="10"
                y="14"
                width="32"
                height="38"
                rx="6"
                className="fill-white stroke-stone"
                strokeWidth="2"
              />
              <path
                d="M18 24h16M18 31h12M18 38h8"
                className="stroke-stone"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <circle
                cx="44"
                cy="42"
                r="11"
                className="fill-sienna-soft stroke-sienna"
                strokeWidth="2"
              />
              <path
                d="M40.5 42l2.5 2.5 5-5"
                className="stroke-sienna"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
          {!icon && (
            <span className="sr-only">
              <SearchX className="w-4 h-4" />
            </span>
          )}
        </div>
      )}

      <h3 className="font-display text-lg font-semibold text-espresso mb-1.5">{title}</h3>
      <p className="text-sm text-espresso-light max-w-md mx-auto leading-relaxed mb-6">
        {description}
      </p>

      {actions.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {actions.map((action, idx) => {
            const cls =
              action.variant === 'teal'
                ? 'bg-coral text-white hover:bg-coral-deep'
                : action.variant === 'secondary'
                  ? 'bg-white text-espresso border border-stone hover:bg-linen-soft'
                  : 'bg-espresso text-white hover:bg-espresso-light';

            return (
              <button
                key={idx}
                type="button"
                onClick={action.onClick}
                disabled={action.disabled}
                className={`btn-cute px-4 py-2 text-sm font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap ${cls}`}
              >
                {action.label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

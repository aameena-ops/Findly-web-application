import { useEffect, useState } from 'react';

export const MATCH_COLOR_SWATCHES: Record<string, string> = {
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

export interface ParsedMatchFactor {
  key: string;
  label: string;
  detail: string;
  points: number;
  maxPoints: number;
}

/**
 * Parses only the real factor strings saved by server/smartMatcher.ts
 * (e.g. "Category match: Books & Notes (+20/20)") without inventing or altering scores.
 */
export function parseRealMatchFactors(factors: string[]): ParsedMatchFactor[] {
  const parsed: ParsedMatchFactor[] = [];
  for (let i = 0; i < factors.length; i += 1) {
    const raw = factors[i];
    const match = raw.match(/^(.*?)\s*\(\+(\d+)\/(\d+)\)\s*$/);
    if (!match) continue;
    const text = match[1].trim();
    const points = Number(match[2]);
    const maxPoints = Number(match[3]);
    if (!Number.isFinite(points) || !Number.isFinite(maxPoints) || maxPoints <= 0) continue;

    let label = 'Factor';
    const lower = text.toLowerCase();
    if (lower.includes('category') || lower.includes('categories')) {
      label = 'Category';
    } else if (lower.includes('shared keywords')) {
      label = 'Name & Description';
    } else if (lower.includes('location')) {
      label = 'Location';
    } else if (lower.includes('colour') || lower.includes('color')) {
      label = 'Colour';
    } else if (
      lower.includes('date') ||
      lower.includes('day') ||
      lower.includes('timeline') ||
      lower.includes('reported')
    ) {
      label = 'Date Relevance';
    }

    parsed.push({
      key: `${label}-${i}`,
      label,
      detail: text,
      points,
      maxPoints,
    });
  }
  return parsed;
}

export function useCountUpNumber(target: number, triggerKey: string | number, durationMs = 720) {
  const [display, setDisplay] = useState(target);

  useEffect(() => {
    const safeTarget = Math.max(0, Math.min(100, Math.round(target)));
    if (typeof window === 'undefined') {
      setDisplay(safeTarget);
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplay(safeTarget);
      return;
    }

    let rafId = 0;
    const start = performance.now();
    const from = 0;
    setDisplay(from);

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(from + (safeTarget - from) * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, triggerKey, durationMs]);

  return display;
}

interface MatchScoreRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  triggerKey?: string;
}

export function MatchScoreRing({
  score,
  size = 86,
  strokeWidth = 7,
  triggerKey = '',
}: MatchScoreRingProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const displayed = useCountUpNumber(clamped, `${clamped}-${triggerKey}`, 760);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setMounted(true);
      return;
    }
    const id = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(id);
  }, [clamped, triggerKey]);

  const strokeColor = clamped >= 80 ? '#E65B4F' : clamped >= 60 ? '#79518F' : '#E7B33F';

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`${clamped}% match similarity`}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="#FFFFFF"
          stroke="#E8D6BE"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={mounted ? dashOffset : circumference}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        <span className="font-display text-lg font-bold text-espresso tabular-nums">
          {displayed}%
        </span>
        <span className="text-[9px] font-semibold uppercase tracking-wider text-espresso-muted mt-0.5">
          match
        </span>
      </div>
    </div>
  );
}

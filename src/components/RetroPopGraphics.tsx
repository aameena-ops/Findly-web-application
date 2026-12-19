import { CategoryMiniIllustration } from './three/CategoryMiniIllustration.tsx';

export function RetroStar({
  className = 'w-4 h-4',
  color = '#E7B33F',
}: {
  className?: string;
  color?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 1.5C12.7 7.6 16.4 11.3 22.5 12C16.4 12.7 12.7 16.4 12 22.5C11.3 16.4 7.6 12.7 1.5 12C7.6 11.3 11.3 7.6 12 1.5Z"
        fill={color}
      />
    </svg>
  );
}

export function RetroBurstCluster({
  variant = 'hero',
  className = '',
}: {
  variant?: 'hero' | 'showcase' | 'about' | 'header';
  className?: string;
}) {
  if (variant === 'showcase') {
    return (
      <svg
        viewBox="0 0 112 68"
        fill="none"
        className={`pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        <path
          d="M12 52C28 24 62 14 96 24"
          stroke="#79518F"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="6 6"
        />
        <path d="M56 14L59 23L68 26L59 29L56 38L53 29L44 26L53 23Z" fill="#E7B33F" />
        <circle cx="92" cy="24" r="6" fill="#E65B4F" />
        <circle cx="22" cy="44" r="4" fill="#D98288" />
        <path d="M84 44A14 14 0 0 1 108 44Z" fill="#342536" />
        <rect x="68" y="42" width="8" height="8" rx="2" transform="rotate(24 72 46)" fill="#E7B33F" />
      </svg>
    );
  }

  if (variant === 'about') {
    return (
      <svg
        viewBox="0 0 120 120"
        fill="none"
        className={`pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        <circle cx="64" cy="60" r="38" fill="#F9EED0" />
        <path d="M64 22A38 38 0 0 1 102 60L64 60Z" fill="#E65B4F" opacity="0.9" />
        <path
          d="M18 82C30 48 64 36 106 46"
          stroke="#342536"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path d="M28 22L31 30L39 33L31 36L28 44L25 36L17 33L25 30Z" fill="#79518F" />
        <circle cx="96" cy="90" r="8" fill="#D98288" />
        <circle cx="42" cy="96" r="5" fill="#342536" />
      </svg>
    );
  }

  if (variant === 'header') {
    return (
      <svg
        viewBox="0 0 76 34"
        fill="none"
        className={`pointer-events-none select-none ${className}`}
        aria-hidden="true"
      >
        <path d="M6 26C18 10 38 8 54 18" stroke="#D98288" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M58 6L60.2 12.2L66.5 14.5L60.2 16.8L58 23L55.8 16.8L49.5 14.5L55.8 12.2Z" fill="#E7B33F" />
        <circle cx="14" cy="21" r="4.5" fill="#E65B4F" />
        <circle cx="69" cy="26" r="3" fill="#79518F" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 116 96"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path d="M16 74A28 28 0 0 1 72 74Z" fill="#79518F" opacity="0.22" />
      <path
        d="M12 46C34 16 76 12 104 34"
        stroke="#E65B4F"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeDasharray="1 0"
      />
      <path
        d="M28 84C52 62 76 58 104 72"
        stroke="#342536"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="5 5"
        opacity="0.6"
      />
      <path d="M84 12L88 24L100 28L88 32L84 44L80 32L68 28L80 24Z" fill="#E7B33F" />
      <circle cx="26" cy="30" r="6" fill="#D98288" />
      <circle cx="98" cy="54" r="4.5" fill="#79518F" />
      <rect x="44" y="14" width="9" height="9" rx="2.5" transform="rotate(18 48.5 18.5)" fill="#E65B4F" />
      <circle cx="68" cy="70" r="3.5" fill="#342536" />
    </svg>
  );
}

export function RetroHeadingMark({
  tone = 'coral',
  className = '',
}: {
  tone?: 'coral' | 'mustard' | 'grape' | 'plum';
  className?: string;
}) {
  const colors = {
    coral: { main: '#E65B4F', sub: '#E7B33F', dot: '#342536' },
    mustard: { main: '#E7B33F', sub: '#E65B4F', dot: '#79518F' },
    grape: { main: '#79518F', sub: '#D98288', dot: '#E7B33F' },
    plum: { main: '#342536', sub: '#E7B33F', dot: '#E65B4F' },
  }[tone];

  return (
    <svg
      viewBox="0 0 36 16"
      fill="none"
      className={`w-9 h-4 shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect x="0" y="5" width="16" height="6" rx="3" fill={colors.main} />
      <path d="M24 2L25.8 6.2L30 8L25.8 9.8L24 14L22.2 9.8L18 8L22.2 6.2Z" fill={colors.sub} />
      <circle cx="33" cy="8" r="2.2" fill={colors.dot} />
    </svg>
  );
}

export function RetroArcDivider({
  tone = 'default',
  className = '',
}: {
  tone?: 'default' | 'coral' | 'grape';
  className?: string;
}) {
  const accent =
    tone === 'coral' ? '#E65B4F' : tone === 'grape' ? '#79518F' : '#E7B33F';
  const secondary =
    tone === 'coral' ? '#79518F' : tone === 'grape' ? '#E65B4F' : '#D98288';

  return (
    <div
      aria-hidden="true"
      className={`flex items-center gap-4 select-none pointer-events-none ${className}`}
    >
      <div className="flex-1 h-px bg-stone/80" />
      <svg viewBox="0 0 88 22" fill="none" className="w-[88px] h-[22px] shrink-0">
        <path d="M18 18A26 26 0 0 1 70 18" stroke="#342536" strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
        <path d="M28 18A16 16 0 0 1 60 18" stroke={secondary} strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="44" cy="11" r="4" fill={accent} />
        <path d="M8 11L9.5 14L12.5 15.5L9.5 17L8 20L6.5 17L3.5 15.5L6.5 14Z" fill="#79518F" />
        <path d="M80 4L81.4 7L84.4 8.4L81.4 9.8L80 12.8L78.6 9.8L75.6 8.4L78.6 7Z" fill="#E65B4F" />
      </svg>
      <div className="flex-1 h-px bg-stone/80" />
    </div>
  );
}

export function FloatingClayBadge({
  category,
  className = '',
  size = 'md',
  delayMs = 0,
  tilt = '-rotate-6',
  accentColor = '#E7B33F',
}: {
  category: string;
  className?: string;
  size?: 'sm' | 'md';
  delayMs?: number;
  tilt?: string;
  accentColor?: string;
}) {
  const dims = size === 'sm' ? 'w-14 h-14 p-1.5 rounded-2xl' : 'w-20 h-20 p-2 rounded-[22px]';
  const inner = size === 'sm' ? 'w-11 h-11' : 'w-16 h-16';

  return (
    <div
      aria-hidden="true"
      style={{ animationDelay: `${delayMs}ms` }}
      className={`animate-float-gentle pointer-events-none select-none ${tilt} ${className}`}
    >
      <div
        className={`relative ${dims} bg-[#FAF3E9] border border-[#C8B6A6] shadow-[0_14px_26px_-14px_rgba(52,37,54,0.34),inset_0_2px_0_rgba(255,255,255,0.92)] flex items-center justify-center`}
      >
        <span
          className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full border-2 border-[#FAF3E9]"
          style={{ backgroundColor: accentColor }}
        />
        <CategoryMiniIllustration category={category} className={inner} />
      </div>
    </div>
  );
}

export function ProcessStepIllustration({
  step,
  className = 'w-full h-32',
}: {
  step: 'report' | 'match' | 'reunite';
  className?: string;
}) {
  if (step === 'report') {
    return (
      <svg viewBox="0 0 220 132" fill="none" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="proc-rep-bg" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#F9EED0" />
            <stop offset="100%" stopColor="#FAE4E1" stopOpacity="0.65" />
          </radialGradient>
        </defs>
        <rect x="8" y="8" width="204" height="116" rx="18" fill="url(#proc-rep-bg)" />
        {/* Retro dots corner */}
        <circle cx="28" cy="28" r="2.2" fill="#D98288" />
        <circle cx="40" cy="28" r="2.2" fill="#D98288" />
        <circle cx="28" cy="40" r="2.2" fill="#D98288" />
        {/* Curved swoosh */}
        <path d="M24 98C56 112 152 114 192 84" stroke="#E65B4F" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="5 5" opacity="0.65" />
        {/* Ground shadow */}
        <ellipse cx="110" cy="106" rx="54" ry="8" fill="#342536" opacity="0.12" />
        {/* Clipboard body */}
        <g transform="rotate(-4 110 64)">
          <rect x="64" y="24" width="68" height="80" rx="10" fill="#FFFFFF" stroke="#342536" strokeWidth="2.4" />
          <rect x="84" y="18" width="28" height="12" rx="4" fill="#E7B33F" stroke="#342536" strokeWidth="2.2" />
          <rect x="75" y="42" width="46" height="6" rx="3" fill="#E65B4F" />
          <rect x="75" y="55" width="38" height="5" rx="2.5" fill="#C8B6A6" />
          <rect x="75" y="66" width="42" height="5" rx="2.5" fill="#C8B6A6" />
          <rect x="75" y="77" width="26" height="5" rx="2.5" fill="#D98288" />
          <circle cx="113" cy="84" r="9" fill="#E65B4F" />
          <path d="M109.5 84L112 86.5L116.5 81.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        {/* Mini camera tile overlapping right */}
        <g transform="translate(132 42) rotate(7)">
          <rect x="0" y="8" width="50" height="36" rx="9" fill="#342536" />
          <rect x="13" y="2" width="16" height="8" rx="3" fill="#E7B33F" />
          <circle cx="25" cy="26" r="10.5" fill="#FAF3E9" stroke="#E65B4F" strokeWidth="3" />
          <circle cx="25" cy="26" r="4.5" fill="#79518F" />
          <circle cx="40" cy="16" r="2.8" fill="#E7B33F" />
        </g>
        {/* Star accent */}
        <path d="M180 22L182.6 28.4L189 31L182.6 33.6L180 40L177.4 33.6L171 31L177.4 28.4Z" fill="#79518F" />
        <circle cx="192" cy="44" r="3.5" fill="#E65B4F" />
      </svg>
    );
  }

  if (step === 'match') {
    return (
      <svg viewBox="0 0 220 132" fill="none" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="proc-mat-bg" cx="50%" cy="48%" r="55%">
            <stop offset="0%" stopColor="#EDE6F2" />
            <stop offset="100%" stopColor="#F9EED0" stopOpacity="0.65" />
          </radialGradient>
        </defs>
        <rect x="8" y="8" width="204" height="116" rx="18" fill="url(#proc-mat-bg)" />
        {/* Arch behind */}
        <path d="M46 106A64 64 0 0 1 174 106" fill="#FFFFFF" opacity="0.65" />
        {/* Connecting curved bridge */}
        <path d="M62 56C88 18 132 18 158 56" stroke="#79518F" strokeWidth="3" strokeDasharray="6 5" strokeLinecap="round" />
        {/* Ground shadows */}
        <ellipse cx="64" cy="104" rx="30" ry="6" fill="#342536" opacity="0.12" />
        <ellipse cx="156" cy="104" rx="30" ry="6" fill="#342536" opacity="0.12" />
        {/* Left Lost Card */}
        <g transform="rotate(-7 64 74)">
          <rect x="38" y="46" width="52" height="54" rx="10" fill="#FFFFFF" stroke="#342536" strokeWidth="2.2" />
          <rect x="38" y="46" width="52" height="15" rx="8" fill="#E65B4F" />
          <rect x="46" y="69" width="36" height="5" rx="2.5" fill="#342536" opacity="0.7" />
          <rect x="46" y="79" width="24" height="4.5" rx="2.2" fill="#D98288" />
          <circle cx="76" cy="88" r="5" fill="#E7B33F" />
        </g>
        {/* Right Found Card */}
        <g transform="rotate(7 156 74)">
          <rect x="130" y="46" width="52" height="54" rx="10" fill="#FFFFFF" stroke="#342536" strokeWidth="2.2" />
          <rect x="130" y="46" width="52" height="15" rx="8" fill="#79518F" />
          <rect x="138" y="69" width="36" height="5" rx="2.5" fill="#342536" opacity="0.7" />
          <rect x="138" y="79" width="28" height="4.5" rx="2.2" fill="#E65B4F" opacity="0.8" />
          <circle cx="144" cy="88" r="5" fill="#E7B33F" />
        </g>
        {/* Central Magnifying lens medallion */}
        <circle cx="110" cy="40" r="17" fill="#E7B33F" stroke="#342536" strokeWidth="2.4" />
        <circle cx="110" cy="40" r="9" fill="#FAF3E9" stroke="#342536" strokeWidth="2" />
        <path d="M106 40L109 43L114.5 37" stroke="#E65B4F" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        {/* Sparks */}
        <path d="M36 24L38 29L43 31L38 33L36 38L34 33L29 31L34 29Z" fill="#E65B4F" />
        <path d="M186 24L188 29L193 31L188 33L186 38L184 33L179 31L184 29Z" fill="#79518F" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 220 132" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="proc-reu-bg" cx="50%" cy="48%" r="55%">
          <stop offset="0%" stopColor="#FAE4E1" />
          <stop offset="100%" stopColor="#EDE6F2" stopOpacity="0.65" />
        </radialGradient>
      </defs>
      <rect x="8" y="8" width="204" height="116" rx="18" fill="url(#proc-reu-bg)" />
      {/* Sunburst semi-disc */}
      <path d="M62 104A48 48 0 0 1 158 104Z" fill="#E7B33F" opacity="0.55" />
      {/* Curved celebration ribbons */}
      <path d="M34 34C48 22 64 26 70 42" stroke="#E65B4F" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M186 34C172 22 156 26 150 42" stroke="#79518F" strokeWidth="2.6" strokeLinecap="round" />
      {/* Shadow */}
      <ellipse cx="110" cy="106" rx="46" ry="7" fill="#342536" opacity="0.14" />
      {/* Keepsake parcel */}
      <rect x="76" y="58" width="68" height="44" rx="10" fill="#FAF3E9" stroke="#342536" strokeWidth="2.4" />
      <rect x="70" y="48" width="80" height="16" rx="6" fill="#79518F" stroke="#342536" strokeWidth="2.4" />
      <rect x="103" y="48" width="14" height="54" fill="#E65B4F" />
      <rect x="76" y="75" width="68" height="10" fill="#E65B4F" />
      {/* Bow */}
      <ellipse cx="101" cy="43" rx="9" ry="6" transform="rotate(-18 101 43)" fill="#E65B4F" stroke="#342536" strokeWidth="2" />
      <ellipse cx="119" cy="43" rx="9" ry="6" transform="rotate(18 119 43)" fill="#E65B4F" stroke="#342536" strokeWidth="2" />
      <circle cx="110" cy="44" r="5" fill="#E7B33F" stroke="#342536" strokeWidth="2" />
      {/* Reunited check badge */}
      <circle cx="158" cy="36" r="14" fill="#E65B4F" stroke="#FFFFFF" strokeWidth="3" />
      <path d="M152 36L156 40L164.5 31.5" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* Confetti accents */}
      <path d="M52 46L54.6 52.4L61 55L54.6 57.6L52 64L49.4 57.6L43 55L49.4 52.4Z" fill="#E7B33F" />
      <circle cx="176" cy="64" r="5" fill="#D98288" />
      <rect x="44" y="76" width="8" height="8" rx="2" transform="rotate(22 48 80)" fill="#79518F" />
    </svg>
  );
}

export function ProcessFlowArrow({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 42 24"
      fill="none"
      className={`w-10 h-6 pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M3 16C13 4 27 4 37 14"
        stroke="#342536"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />
      <path
        d="M31 14.5L38 14.5L36.5 7.5"
        stroke="#E65B4F"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EmptyBrowseIllustration({ className = 'w-44 h-32' }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 128" fill="none" className={className} aria-hidden="true">
      <circle cx="90" cy="66" r="46" fill="#F9EED0" />
      <path d="M22 106A68 68 0 0 1 158 106" stroke="#C8B6A6" strokeWidth="1.8" strokeDasharray="5 5" strokeLinecap="round" />
      <ellipse cx="90" cy="108" rx="54" ry="7" fill="#342536" opacity="0.12" />
      {/* Campus cubby shelf */}
      <rect x="42" y="42" width="96" height="62" rx="12" fill="#FFFFFF" stroke="#342536" strokeWidth="2.4" />
      <rect x="42" y="42" width="96" height="14" rx="7" fill="#79518F" stroke="#342536" strokeWidth="2.2" />
      <line x1="90" y1="56" x2="90" y2="104" stroke="#342536" strokeWidth="2" />
      <line x1="42" y1="80" x2="138" y2="80" stroke="#342536" strokeWidth="2" />
      {/* Empty dashed item slots */}
      <rect x="52" y="62" width="28" height="12" rx="4" stroke="#D98288" strokeWidth="1.8" strokeDasharray="3 3" />
      <rect x="100" y="86" width="28" height="12" rx="4" stroke="#E7B33F" strokeWidth="1.8" strokeDasharray="3 3" />
      {/* Small Coral tag & Grape star */}
      <g transform="translate(103 61) rotate(-6)">
        <rect x="0" y="0" width="22" height="14" rx="4" fill="#E65B4F" />
        <circle cx="5" cy="7" r="2" fill="#FAF3E9" />
      </g>
      <circle cx="66" cy="92" r="5" fill="#E7B33F" />
      {/* Floating retro stars & curve */}
      <path d="M26 30L28.5 36.5L35 39L28.5 41.5L26 48L23.5 41.5L17 39L23.5 36.5Z" fill="#E65B4F" />
      <path d="M154 24L156 29L161 31L156 33L154 38L152 33L147 31L152 29Z" fill="#79518F" />
      <circle cx="152" cy="74" r="4.5" fill="#D98288" />
    </svg>
  );
}

export function EmptySearchIllustration({ className = 'w-44 h-32' }: { className?: string }) {
  return (
    <svg viewBox="0 0 180 128" fill="none" className={className} aria-hidden="true">
      <path d="M36 96C40 44 128 24 148 76C156 96 130 108 90 108C52 108 34 106 36 96Z" fill="#EDE6F2" />
      <ellipse cx="90" cy="108" rx="50" ry="7" fill="#342536" opacity="0.12" />
      {/* Tilted report index card */}
      <g transform="rotate(-7 82 64)">
        <rect x="44" y="30" width="76" height="64" rx="12" fill="#FFFFFF" stroke="#342536" strokeWidth="2.4" />
        <rect x="56" y="44" width="38" height="6" rx="3" fill="#D98288" />
        <rect x="56" y="57" width="52" height="5" rx="2.5" fill="#E8D6BE" />
        <rect x="56" y="68" width="44" height="5" rx="2.5" fill="#E8D6BE" />
        <rect x="56" y="79" width="28" height="5" rx="2.5" fill="#E7B33F" />
      </g>
      {/* Bold Retro magnifying glass */}
      <g transform="translate(88 38)">
        <rect x="34" y="34" width="12" height="32" rx="6" transform="rotate(-42 34 34)" fill="#E65B4F" stroke="#342536" strokeWidth="2.4" />
        <circle cx="24" cy="24" r="22" fill="#FAF3E9" stroke="#342536" strokeWidth="3" />
        <circle cx="24" cy="24" r="16" fill="#F9EED0" stroke="#79518F" strokeWidth="2.2" />
        <path d="M16 17C19 14 24 13 28 15" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
        <circle cx="24" cy="24" r="4" fill="#E65B4F" />
      </g>
      {/* Accent burst */}
      <path d="M28 54L30 59L35 61L30 63L28 68L26 63L21 61L26 59Z" fill="#E7B33F" />
      <circle cx="150" cy="36" r="5" fill="#E65B4F" />
      <circle cx="42" cy="96" r="3.5" fill="#79518F" />
    </svg>
  );
}

export function EmptyMatchesIllustration({ className = 'w-48 h-28' }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 112" fill="none" className={className} aria-hidden="true">
      <rect x="18" y="18" width="164" height="76" rx="38" fill="#FAF3E9" stroke="#E2D2C0" strokeWidth="1.5" />
      {/* Dashed awaiting arc */}
      <path
        d="M58 66C80 26 120 26 142 66"
        stroke="#79518F"
        strokeWidth="2.4"
        strokeDasharray="6 6"
        strokeLinecap="round"
        className="animate-dash-flow"
      />
      {/* Left Lost pedestal */}
      <rect x="34" y="64" width="46" height="16" rx="8" fill="#E65B4F" stroke="#342536" strokeWidth="2" />
      <circle cx="57" cy="52" r="11" fill="#FAE4E1" stroke="#E65B4F" strokeWidth="2.4" />
      <circle cx="57" cy="52" r="4" fill="#E65B4F" />
      {/* Right Found pedestal */}
      <rect x="120" y="64" width="46" height="16" rx="8" fill="#79518F" stroke="#342536" strokeWidth="2" />
      <circle cx="143" cy="52" r="11" fill="#EDE6F2" stroke="#79518F" strokeWidth="2.4" />
      <circle cx="143" cy="52" r="4" fill="#79518F" />
      {/* Center waiting diamond */}
      <rect x="92" y="28" width="16" height="16" rx="4" transform="rotate(45 100 36)" fill="#E7B33F" stroke="#342536" strokeWidth="2" />
      {/* Tiny corner stars */}
      <path d="M26 24L28 29L33 31L28 33L26 38L24 33L19 31L24 29Z" fill="#E7B33F" />
      <path d="M174 26L175.8 30.2L180 32L175.8 33.8L174 38L172.2 33.8L168 32L172.2 30.2Z" fill="#E65B4F" />
    </svg>
  );
}

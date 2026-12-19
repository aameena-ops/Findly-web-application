export function HeroCampusFallback({ subtleCaption = true }: { subtleCaption?: boolean }) {
  return (
    <div
      className={
        subtleCaption
          ? 'relative w-full h-full min-h-[290px] sm:min-h-[340px] lg:min-h-[420px] rounded-3xl bg-gradient-to-br from-[#FAF3E9] via-[#F3E6D4] to-[#E8D5BC] border border-stone overflow-hidden flex flex-col items-center justify-center p-6 select-none'
          : 'relative w-full h-full overflow-hidden flex flex-col items-center justify-center p-6 select-none'
      }
    >
      {/* Warm radial studio glow */}
      {subtleCaption && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_52%_44%,rgba(255,255,255,0.72)_0%,rgba(243,230,212,0.18)_58%,rgba(121,81,143,0.12)_100%)]"
        />
      )}

      <svg
        viewBox="0 0 420 320"
        fill="none"
        className="relative z-10 w-full max-w-[380px] h-auto"
        role="img"
        aria-label="Illustration of a campus backpack, notebook, water bottle, keys, and headphones"
      >
        {/* Ground contact shadow */}
        <ellipse cx="212" cy="284" rx="138" ry="16" fill="#342536" opacity="0.12" />

        {/* Decorative matte Retro Pop floating orbs */}
        <circle cx="88" cy="78" r="7" fill="#E7B33F" />
        <circle cx="348" cy="112" r="5" fill="#D98288" />
        <circle cx="328" cy="242" r="8" fill="#79518F" opacity="0.82" />

        {/* Water bottle (right back) — Cream, Coral, Grape, Mustard, Plum */}
        <g transform="translate(274, 88) rotate(8)">
          <rect x="6" y="18" width="44" height="122" rx="18" fill="#FAF3E9" stroke="#C8B6A6" strokeWidth="1.5" />
          <rect x="6" y="52" width="44" height="44" fill="#E65B4F" />
          <rect x="6" y="122" width="44" height="18" rx="9" fill="#79518F" />
          <rect x="14" y="6" width="28" height="16" rx="5" fill="#342536" />
          <path d="M19 6 C19 -8, 37 -8, 37 6" stroke="#342536" strokeWidth="4" strokeLinecap="round" fill="none" />
          <rect x="14" y="16" width="28" height="6" rx="2" fill="#E7B33F" />
        </g>

        {/* Backpack (center hero) — Coral & Mustard */}
        <g transform="translate(122, 66) rotate(-4)">
          <path d="M36 22 C36 0, 82 0, 82 22" stroke="#342536" strokeWidth="7" strokeLinecap="round" fill="none" />
          <rect x="12" y="22" width="96" height="136" rx="34" fill="#E65B4F" />
          <rect x="12" y="22" width="96" height="58" rx="30" fill="#E7B33F" />
          <rect x="100" y="96" width="18" height="44" rx="9" fill="#D98288" />
          <rect x="26" y="96" width="68" height="48" rx="16" fill="#F3E6D4" />
          <line x1="36" y1="108" x2="84" y2="108" stroke="#E7B33F" strokeWidth="3.5" strokeLinecap="round" />
          <rect x="56" y="108" width="8" height="12" rx="3" fill="#CFA02E" />
          <rect x="44" y="56" width="32" height="16" rx="5" fill="#342536" />
          <circle cx="52" cy="64" r="2.2" fill="#E7B33F" />
          <circle cx="68" cy="64" r="2.2" fill="#E7B33F" />
        </g>

        {/* Headphones (upper right) — Mustard & Plum */}
        <g transform="translate(214, 34) rotate(-14)">
          <path d="M12 58 C12 10, 84 10, 84 58" stroke="#342536" strokeWidth="9" strokeLinecap="round" fill="none" />
          <path d="M24 22 C38 14, 58 14, 72 22" stroke="#F3E6D4" strokeWidth="5" strokeLinecap="round" fill="none" />
          <rect x="2" y="48" width="22" height="36" rx="11" fill="#E7B33F" />
          <rect x="14" y="52" width="10" height="28" rx="5" fill="#FAF3E9" />
          <rect x="72" y="48" width="22" height="36" rx="11" fill="#E7B33F" />
          <rect x="72" y="52" width="10" height="28" rx="5" fill="#FAF3E9" />
        </g>

        {/* Notebook (bottom right foreground) — Grape & Dusty Rose */}
        <g transform="translate(214, 178) rotate(12)">
          <rect x="6" y="6" width="90" height="72" rx="10" fill="#FAF3E9" stroke="#C8B6A6" strokeWidth="1.5" />
          <rect x="0" y="0" width="92" height="72" rx="10" fill="#79518F" />
          <rect x="64" y="0" width="8" height="72" fill="#D98288" />
          <rect x="16" y="20" width="38" height="16" rx="4" fill="#F3E6D4" />
          <line x1="22" y1="26" x2="48" y2="26" stroke="#342536" strokeWidth="2" strokeLinecap="round" />
          <line x1="22" y1="31" x2="40" y2="31" stroke="#E65B4F" strokeWidth="2" strokeLinecap="round" />
          <path d="M28 72 L28 92 L34 86 L40 92 L40 72 Z" fill="#E7B33F" />
        </g>

        {/* Keys & Leather Fob (bottom left foreground) — Mustard, Coral & Grape */}
        <g transform="translate(64, 198) rotate(-18)">
          <circle cx="38" cy="24" r="14" stroke="#E7B33F" strokeWidth="5" fill="none" />
          <rect x="6" y="34" width="26" height="44" rx="12" fill="#E65B4F" />
          <circle cx="19" cy="44" r="3" fill="#E7B33F" />
          <g transform="translate(38, 36) rotate(-18)">
            <circle cx="0" cy="0" r="8" stroke="#E7B33F" strokeWidth="3.5" fill="none" />
            <rect x="-3" y="6" width="6" height="32" rx="2" fill="#E7B33F" />
            <rect x="3" y="22" width="5" height="4" rx="1" fill="#E7B33F" />
            <rect x="3" y="30" width="6" height="4" rx="1" fill="#E7B33F" />
          </g>
          <g transform="translate(46, 30) rotate(-42)">
            <circle cx="0" cy="0" r="7" stroke="#CFA02E" strokeWidth="3" fill="none" />
            <rect x="-2.5" y="5" width="5" height="28" rx="2" fill="#CFA02E" />
            <rect x="2.5" y="20" width="5" height="4" rx="1" fill="#CFA02E" />
          </g>
        </g>
      </svg>

      {subtleCaption && (
        <p className="relative z-10 mt-2 text-xs font-serif italic text-espresso-muted text-center">
          Everyday campus finds — bags, notebooks, bottles, keys &amp; headphones.
        </p>
      )}
    </div>
  );
}

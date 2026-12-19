interface CategoryMiniIllustrationProps {
  category: string;
  className?: string;
}

export function CategoryMiniIllustration({
  category,
  className = 'w-12 h-12',
}: CategoryMiniIllustrationProps) {
  switch (category) {
    case 'Bags & Backpacks':
      return (
        <svg viewBox="0 0 76 76" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="rp-bag-body" x1="16" y1="16" x2="60" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F07166" />
              <stop offset="100%" stopColor="#CF483C" />
            </linearGradient>
            <linearGradient id="rp-bag-flap" x1="20" y1="16" x2="54" y2="38" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F1C359" />
              <stop offset="100%" stopColor="#CFA02E" />
            </linearGradient>
          </defs>
          {/* Ground shadow */}
          <ellipse cx="38" cy="66" rx="22" ry="4.5" fill="#342536" opacity="0.16" />
          {/* Tiny editorial sparkle */}
          <path d="M10 18L11.5 22L15.5 23.5L11.5 25L10 29L8.5 25L4.5 23.5L8.5 22Z" fill="#E7B33F" />
          {/* Handle */}
          <path d="M29 19 C29 9, 47 9, 47 19" stroke="#342536" strokeWidth="4" strokeLinecap="round" />
          {/* Side dusty rose pocket */}
          <rect x="55" y="38" width="8" height="19" rx="4" fill="#D98288" stroke="#342536" strokeWidth="1.8" />
          {/* Main Coral sculpted body */}
          <rect x="17" y="18" width="42" height="45" rx="14" fill="url(#rp-bag-body)" stroke="#342536" strokeWidth="2" />
          {/* Upper Mustard hood flap */}
          <path
            d="M17 30C17 22 23 18 31 18H45C53 18 59 22 59 30V32C59 36.4 55.4 40 51 40H25C20.6 40 17 36.4 17 32V30Z"
            fill="url(#rp-bag-flap)"
            stroke="#342536"
            strokeWidth="2"
          />
          {/* Specular studio rim highlight */}
          <path d="M24 23C28 20.8 36 20.5 42 21.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.65" />
          {/* Front cream pocket */}
          <rect x="23" y="42" width="30" height="16" rx="6.5" fill="#FAF3E9" stroke="#342536" strokeWidth="1.8" />
          {/* Mustard zipper bar & pull */}
          <line x1="27" y1="47.5" x2="49" y2="47.5" stroke="#E7B33F" strokeWidth="2.6" strokeLinecap="round" />
          <rect x="39" y="47.5" width="4" height="6" rx="2" fill="#CFA02E" stroke="#342536" strokeWidth="1.2" />
          {/* Plum woven patch + dual mustard studs */}
          <rect x="31" y="29" width="14" height="7.5" rx="2.5" fill="#342536" />
          <circle cx="34.5" cy="32.8" r="1.2" fill="#E7B33F" />
          <circle cx="41.5" cy="32.8" r="1.2" fill="#E7B33F" />
          <circle cx="65" cy="21" r="2.6" fill="#79518F" />
        </svg>
      );

    case 'Books & Notes':
      return (
        <svg viewBox="0 0 76 76" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="rp-book-grape" x1="12" y1="44" x2="62" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#9269A8" />
              <stop offset="100%" stopColor="#5C3B6E" />
            </linearGradient>
            <linearGradient id="rp-book-rose" x1="16" y1="30" x2="60" y2="48" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E6989D" />
              <stop offset="100%" stopColor="#BF676E" />
            </linearGradient>
          </defs>
          <ellipse cx="38" cy="65" rx="26" ry="4.5" fill="#342536" opacity="0.16" />
          <circle cx="65" cy="18" r="2.8" fill="#E7B33F" />
          {/* Bottom Grape book */}
          <rect x="11" y="45" width="52" height="16" rx="5" fill="url(#rp-book-grape)" stroke="#342536" strokeWidth="2" />
          <rect x="18" y="49" width="42" height="8" rx="2.5" fill="#FAF3E9" />
          <line x1="22" y1="53" x2="56" y2="53" stroke="#DECDB8" strokeWidth="1.2" strokeLinecap="round" />
          {/* Middle Dusty Rose book */}
          <rect x="15" y="31" width="48" height="15" rx="5" fill="url(#rp-book-rose)" stroke="#342536" strokeWidth="2" />
          <rect x="22" y="35" width="38" height="7" rx="2" fill="#FAF3E9" />
          <line x1="25" y1="38.5" x2="56" y2="38.5" stroke="#DECDB8" strokeWidth="1.1" strokeLinecap="round" />
          {/* Top Deep Plum notebook */}
          <rect x="13" y="17" width="43" height="15" rx="5" fill="#342536" stroke="#342536" strokeWidth="1.6" />
          <rect x="20" y="21" width="32" height="7" rx="2" fill="#F3E6D4" />
          {/* Specular highlight */}
          <path d="M18 20H32" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
          {/* Rose elastic strap */}
          <rect x="42" y="17" width="5.5" height="15" fill="#D98288" />
          {/* Mustard ribbon bookmark */}
          <path d="M28 31V43L32 39.5L36 43V31Z" fill="#E7B33F" stroke="#342536" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M10 34L11.2 37L14.2 38.2L11.2 39.4L10 42.4L8.8 39.4L5.8 38.2L8.8 37Z" fill="#E65B4F" />
        </svg>
      );

    case 'Electronics':
      return (
        <svg viewBox="0 0 76 76" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="rp-hp-cup" x1="12" y1="32" x2="26" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F3C75D" />
              <stop offset="100%" stopColor="#CFA02E" />
            </linearGradient>
            <linearGradient id="rp-hp-cup2" x1="50" y1="32" x2="64" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F3C75D" />
              <stop offset="100%" stopColor="#CFA02E" />
            </linearGradient>
          </defs>
          <ellipse cx="38" cy="65" rx="22" ry="4.5" fill="#342536" opacity="0.16" />
          {/* Soundwave arc */}
          <path d="M62 20C66 24 66 30 62 34" stroke="#E65B4F" strokeWidth="2.2" strokeLinecap="round" />
          {/* Band */}
          <path d="M18 42 C18 14, 58 14, 58 42" stroke="#342536" strokeWidth="6.5" strokeLinecap="round" />
          {/* Cream cushion under band */}
          <path d="M24 22 C31 17, 45 17, 52 22" stroke="#F3E6D4" strokeWidth="3.2" strokeLinecap="round" />
          {/* Brass sliders */}
          <rect x="16" y="27" width="4" height="10" rx="2" fill="#E7B33F" stroke="#342536" strokeWidth="1.4" />
          <rect x="56" y="27" width="4" height="10" rx="2" fill="#E7B33F" stroke="#342536" strokeWidth="1.4" />
          {/* Left Mustard earcup */}
          <rect x="10" y="34" width="15" height="24" rx="7.5" fill="url(#rp-hp-cup)" stroke="#342536" strokeWidth="2" />
          <path d="M14.5 39V46" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.7" />
          <rect x="20.5" y="37" width="6.5" height="18" rx="3.25" fill="#FAF3E9" stroke="#342536" strokeWidth="1.6" />
          {/* Right Mustard earcup */}
          <rect x="51" y="34" width="15" height="24" rx="7.5" fill="url(#rp-hp-cup2)" stroke="#342536" strokeWidth="2" />
          <path d="M61.5 39V46" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
          <rect x="49" y="37" width="6.5" height="18" rx="3.25" fill="#FAF3E9" stroke="#342536" strokeWidth="1.6" />
          <path d="M14 14L15.4 17.6L19 19L15.4 20.4L14 24L12.6 20.4L9 19L12.6 17.6Z" fill="#79518F" />
        </svg>
      );

    case 'Water Bottles & Gear':
      return (
        <svg viewBox="0 0 76 76" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="rp-btl-body" x1="22" y1="22" x2="54" y2="62" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#EFE1CE" />
            </linearGradient>
            <linearGradient id="rp-btl-sleeve" x1="22" y1="34" x2="54" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F07166" />
              <stop offset="100%" stopColor="#CF483C" />
            </linearGradient>
          </defs>
          <ellipse cx="38" cy="67" rx="16" ry="4" fill="#342536" opacity="0.16" />
          <path d="M58 18L59.5 22L63.5 23.5L59.5 25L58 29L56.5 25L52.5 23.5L56.5 22Z" fill="#E7B33F" />
          {/* Carry loop */}
          <path d="M31 14 C31 6, 45 6, 45 14" stroke="#342536" strokeWidth="3.5" strokeLinecap="round" />
          {/* Insulated plum cap */}
          <rect x="28" y="13" width="20" height="9" rx="3" fill="#342536" />
          {/* Brass collar ring */}
          <rect x="28" y="19.5" width="20" height="4.5" rx="2" fill="#E7B33F" stroke="#342536" strokeWidth="1.5" />
          {/* Smooth cream bottle body */}
          <rect x="22" y="23" width="32" height="41" rx="11" fill="url(#rp-btl-body)" stroke="#342536" strokeWidth="2" />
          {/* Coral grip sleeve */}
          <rect x="22" y="34" width="32" height="17" fill="url(#rp-btl-sleeve)" stroke="#342536" strokeWidth="1.8" />
          {/* Grape bumper base */}
          <path d="M22 54H54V56C54 60.4 50.4 64 46 64H30C25.6 64 22 60.4 22 56V54Z" fill="#79518F" stroke="#342536" strokeWidth="1.8" />
          {/* Studio gloss reflection */}
          <path d="M28 28V48" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" opacity="0.72" />
          <circle cx="15" cy="36" r="2.8" fill="#D98288" />
        </svg>
      );

    case 'Wallets & IDs':
      return (
        <svg viewBox="0 0 76 76" fill="none" className={className} aria-hidden="true">
          <ellipse cx="38" cy="65" rx="24" ry="4" fill="#342536" opacity="0.16" />
          {/* Dual lanyard */}
          <path d="M29 8L38 24" stroke="#E65B4F" strokeWidth="4" strokeLinecap="round" />
          <path d="M47 8L38 24" stroke="#79518F" strokeWidth="4" strokeLinecap="round" />
          {/* Brass clip */}
          <rect x="34" y="20" width="8" height="8" rx="2.5" fill="#E7B33F" stroke="#342536" strokeWidth="1.8" />
          {/* ID card white body */}
          <rect x="11" y="26" width="54" height="35" rx="7.5" fill="#FFFFFF" stroke="#342536" strokeWidth="2" />
          {/* Grape campus header */}
          <path d="M11 33.5C11 29.4 14.4 26 18.5 26H57.5C61.6 26 65 29.4 65 33.5V37H11V33.5Z" fill="#79518F" stroke="#342536" strokeWidth="1.8" />
          {/* Mustard header emblem */}
          <rect x="17" y="29" width="5" height="5" rx="1.2" fill="#E7B33F" />
          {/* Photo box */}
          <rect x="17" y="41" width="14" height="15" rx="3" fill="#F3E6D4" stroke="#C8B6A6" strokeWidth="1.6" />
          <circle cx="24" cy="46.2" r="3" fill="#79518F" />
          <path d="M19.5 54.5C19.5 51.8 21.5 50.2 24 50.2C26.5 50.2 28.5 51.8 28.5 54.5" fill="#79518F" />
          {/* Text bands & Coral accent strip */}
          <rect x="36" y="42" width="21" height="3.5" rx="1.75" fill="#342536" />
          <rect x="36" y="48" width="15" height="2.8" rx="1.4" fill="#D98288" />
          <rect x="36" y="53" width="22" height="2.6" rx="1.3" fill="#342536" opacity="0.65" />
          <rect x="52" y="29.5" width="7" height="4" rx="1.2" fill="#E65B4F" />
          <circle cx="66" cy="20" r="2.6" fill="#E7B33F" />
        </svg>
      );

    case 'Keys & Access Cards':
      return (
        <svg viewBox="0 0 76 76" fill="none" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="rp-key-fob" x1="16" y1="30" x2="32" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F07166" />
              <stop offset="100%" stopColor="#CF483C" />
            </linearGradient>
          </defs>
          <ellipse cx="38" cy="66" rx="22" ry="4" fill="#342536" opacity="0.16" />
          <path d="M60 15L61.4 19L65.4 20.4L61.4 21.8L60 25.8L58.6 21.8L54.6 20.4L58.6 19Z" fill="#79518F" />
          {/* Brass split ring */}
          <circle cx="38" cy="21" r="11" stroke="#342536" strokeWidth="6" fill="none" />
          <circle cx="38" cy="21" r="11" stroke="#E7B33F" strokeWidth="3.4" fill="none" />
          {/* Mini Grape access tag */}
          <rect x="30" y="31" width="12" height="20" rx="4" fill="#79518F" stroke="#342536" strokeWidth="1.8" />
          {/* Coral leather fob */}
          <g transform="translate(16 30) rotate(-14)">
            <rect x="0" y="0" width="17" height="29" rx="7.5" fill="url(#rp-key-fob)" stroke="#342536" strokeWidth="2" />
            <circle cx="8.5" cy="7" r="2.3" fill="#E7B33F" stroke="#342536" strokeWidth="1.2" />
            <path d="M5 14V22" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" opacity="0.55" />
          </g>
          {/* Notched Mustard brass key */}
          <g transform="translate(41 28) rotate(13)">
            <circle cx="6.5" cy="6" r="6" fill="#E7B33F" stroke="#342536" strokeWidth="2" />
            <circle cx="6.5" cy="6" r="2.2" fill="#FAF3E9" />
            <rect x="4.2" y="11" width="4.8" height="22" rx="1.8" fill="#E7B33F" stroke="#342536" strokeWidth="1.8" />
            <rect x="8.6" y="21" width="4.2" height="3" rx="1" fill="#E7B33F" stroke="#342536" strokeWidth="1.4" />
            <rect x="8.6" y="26.5" width="5.2" height="3" rx="1" fill="#E7B33F" stroke="#342536" strokeWidth="1.4" />
          </g>
          <circle cx="14" cy="22" r="2.6" fill="#D98288" />
        </svg>
      );

    case 'Apparel & Accessories':
      return (
        <svg viewBox="0 0 76 76" fill="none" className={className} aria-hidden="true">
          <ellipse cx="38" cy="61" rx="26" ry="4" fill="#342536" opacity="0.14" />
          <path d="M11 35 L21 20" stroke="#342536" strokeWidth="4" strokeLinecap="round" />
          <path d="M65 35 L55 20" stroke="#342536" strokeWidth="4" strokeLinecap="round" />
          {/* Rose hinges */}
          <rect x="7.5" y="36" width="7" height="5.5" rx="2" fill="#D98288" stroke="#342536" strokeWidth="1.6" />
          <rect x="61.5" y="36" width="7" height="5.5" rx="2" fill="#D98288" stroke="#342536" strokeWidth="1.6" />
          {/* Grape rims & tinted lenses */}
          <circle cx="23.5" cy="42" r="12.5" fill="#4F3957" fillOpacity="0.82" stroke="#79518F" strokeWidth="4.6" />
          <circle cx="23.5" cy="42" r="14.5" stroke="#342536" strokeWidth="1.8" fill="none" />
          <circle cx="52.5" cy="42" r="12.5" fill="#4F3957" fillOpacity="0.82" stroke="#79518F" strokeWidth="4.6" />
          <circle cx="52.5" cy="42" r="14.5" stroke="#342536" strokeWidth="1.8" fill="none" />
          {/* Lens reflections */}
          <path d="M17.5 36.5C19.5 34.5 22 33.8 24.5 34.2" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          <path d="M46.5 36.5C48.5 34.5 51 33.8 53.5 34.2" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
          {/* Mustard bridge */}
          <path d="M35.5 39 Q38 32 40.5 39" stroke="#E7B33F" strokeWidth="3.6" strokeLinecap="round" fill="none" />
          <path d="M38 14L39.4 17.6L43 19L39.4 20.4L38 24L36.6 20.4L33 19L36.6 17.6Z" fill="#E65B4F" />
        </svg>
      );

    default:
      return (
        <svg viewBox="0 0 76 76" fill="none" className={className} aria-hidden="true">
          <ellipse cx="38" cy="65" rx="23" ry="4.5" fill="#342536" opacity="0.16" />
          <circle cx="64" cy="20" r="2.8" fill="#E65B4F" />
          <rect x="16" y="31" width="44" height="31" rx="7" fill="#FAF3E9" stroke="#342536" strokeWidth="2" />
          <rect x="12" y="23" width="52" height="12" rx="5" fill="#79518F" stroke="#342536" strokeWidth="2" />
          <rect x="33.5" y="23" width="9" height="39" fill="#E65B4F" stroke="#342536" strokeWidth="1.6" />
          <rect x="16" y="42" width="44" height="8" fill="#E65B4F" stroke="#342536" strokeWidth="1.6" />
          <circle cx="31" cy="19" r="6" fill="#E65B4F" stroke="#342536" strokeWidth="2" />
          <circle cx="45" cy="19" r="6" fill="#E65B4F" stroke="#342536" strokeWidth="2" />
          <circle cx="38" cy="21" r="4" fill="#E7B33F" stroke="#342536" strokeWidth="1.8" />
          <path d="M12 16L13.4 19.6L17 21L13.4 22.4L12 26L10.6 22.4L7 21L10.6 19.6Z" fill="#E7B33F" />
        </svg>
      );
  }
}

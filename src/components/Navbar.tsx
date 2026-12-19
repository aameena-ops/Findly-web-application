import { useEffect, useRef, useState } from 'react';
import { ChevronDown, FileText, LogOut, Menu, ShieldCheck, User, X } from 'lucide-react';
import type { MatchNotification, UserSession } from '../types.ts';
import { NotificationsMenu } from './NotificationsMenu.tsx';

export type AppPage =
  | 'dashboard'
  | 'browse'
  | 'report-lost'
  | 'report-found'
  | 'ai-matches'
  | 'my-reports'
  | 'profile'
  | 'item-detail'
  | 'admin';

interface NavbarProps {
  currentPage: AppPage;
  user: UserSession;
  myActiveCount: number;
  notifications: MatchNotification[];
  onNavigate: (page: AppPage) => void;
  onMarkNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onOpenNotification: (notif: MatchNotification) => void;
  onSignOut: () => void;
}

const NAV_ITEMS: Array<{ id: AppPage; label: string }> = [
  { id: 'dashboard', label: 'Home' },
  { id: 'browse', label: 'Browse Items' },
  { id: 'report-lost', label: 'Report Lost' },
  { id: 'report-found', label: 'Report Found' },
  { id: 'ai-matches', label: 'Smart Matches' },
];

export function Navbar({
  currentPage,
  user,
  myActiveCount,
  notifications,
  onNavigate,
  onMarkNotificationRead,
  onMarkAllNotificationsRead,
  onOpenNotification,
  onSignOut,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [accountOpen]);

  const handleSelect = (page: AppPage) => {
    onNavigate(page);
    setMobileOpen(false);
    setAccountOpen(false);
  };

  const accountActive =
    currentPage === 'profile' || currentPage === 'my-reports' || currentPage === 'admin';

  return (
    <header className="sticky top-0 z-30 bg-plum border-b border-[#4A374E]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="logo-wiggle inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mustard rounded"
        >
          <svg
            viewBox="0 0 28 28"
            fill="none"
            className="logo-crest w-7 h-7 shrink-0"
            aria-hidden="true"
          >
            <rect
              x="1.5"
              y="1.5"
              width="25"
              height="25"
              rx="6"
              className="fill-coral stroke-mustard"
              strokeWidth="1.5"
            />
            <path
              d="M9 7.5h10v13l-5-3.4-5 3.4v-13Z"
              className="fill-cream"
            />
            <circle cx="14" cy="12" r="2" className="fill-plum" />
          </svg>
          <span className="font-display text-xl font-bold tracking-tight text-white">
            FINDLY
          </span>
        </button>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
          {NAV_ITEMS.map((item) => {
            const active =
              currentPage === item.id ||
              (item.id === 'browse' && currentPage === 'item-detail');
            return (
              <button
                key={item.id}
                type="button"
                data-active={active}
                onClick={() => handleSelect(item.id)}
                className={`nav-underline py-1.5 text-sm whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mustard ${
                  active
                    ? 'font-semibold text-mustard'
                    : 'font-medium text-cream/90 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <NotificationsMenu
            notifications={notifications}
            onMarkRead={onMarkNotificationRead}
            onMarkAllRead={onMarkAllNotificationsRead}
            onOpenNotification={onOpenNotification}
            onOpenAIMatches={() => handleSelect('ai-matches')}
          />

          <div className="relative hidden sm:block" ref={accountRef}>
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              aria-expanded={accountOpen}
              aria-label="Account and Profile menu"
              className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                accountActive || accountOpen
                  ? 'bg-linen text-espresso border-stone font-semibold'
                  : 'bg-white text-espresso border-stone-light hover:bg-linen-soft hover:border-stone'
              }`}
            >
              <User className="w-3.5 h-3.5 text-sienna shrink-0" />
              <span className="max-w-[130px] truncate">{user.displayName}</span>
              <ChevronDown className="w-3.5 h-3.5 text-espresso-muted shrink-0" />
            </button>

            {accountOpen && (
              <div
                className="animate-pop-in absolute right-0 mt-2 w-60 bg-white border border-stone rounded-xl shadow-lg z-40 overflow-hidden py-1.5"
                role="menu"
              >
                <div className="px-4 py-2.5 border-b border-stone-light bg-linen-soft">
                  <p className="text-xs font-semibold text-espresso truncate">{user.displayName}</p>
                  <p className="text-[11px] text-espresso-muted truncate">{user.email}</p>
                </div>

                <div className="py-1">
                  <button
                    type="button"
                    onClick={() => handleSelect('my-reports')}
                    className={`w-full text-left px-4 py-2 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      currentPage === 'my-reports'
                        ? 'bg-linen font-semibold text-espresso'
                        : 'text-espresso-light hover:bg-linen-soft hover:text-espresso'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      <FileText className="w-3.5 h-3.5 text-sienna" />
                      <span>My Reports</span>
                    </span>
                    <span className="font-mono text-[11px] text-espresso-muted tabular-nums">
                      {myActiveCount}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelect('profile')}
                    className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2 transition-colors cursor-pointer ${
                      currentPage === 'profile'
                        ? 'bg-linen font-semibold text-espresso'
                        : 'text-espresso-light hover:bg-linen-soft hover:text-espresso'
                    }`}
                  >
                    <User className="w-3.5 h-3.5 text-sienna" />
                    <span>Profile &amp; Settings</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelect('admin')}
                    className={`w-full text-left px-4 py-2 text-xs flex items-center gap-2 transition-colors cursor-pointer ${
                      currentPage === 'admin'
                        ? 'bg-linen font-semibold text-espresso'
                        : 'text-espresso-light hover:bg-linen-soft hover:text-espresso'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-sienna" />
                    <span>Admin Desk</span>
                  </button>
                </div>

                <div className="pt-1 border-t border-stone-light">
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      onSignOut();
                    }}
                    className="w-full text-left px-4 py-2 text-xs text-clay hover:bg-sienna-soft flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#5B4660] text-cream hover:text-white hover:bg-[#4A374E] cursor-pointer transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="animate-pop-in lg:hidden border-t border-[#4A374E] bg-[#2B1E2D] px-4 py-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const active = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? 'bg-mustard text-plum font-semibold'
                    : 'text-cream/90 hover:bg-[#4A374E] hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 mt-2 border-t border-[#4A374E] space-y-1">
            <button
              type="button"
              onClick={() => handleSelect('my-reports')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer flex items-center justify-between ${
                currentPage === 'my-reports'
                  ? 'bg-mustard text-plum font-semibold'
                  : 'text-cream/90 hover:bg-[#4A374E] hover:text-white'
              }`}
            >
              <span>My Reports</span>
              <span className="font-mono text-xs tabular-nums">{myActiveCount}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelect('profile')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentPage === 'profile'
                  ? 'bg-mustard text-plum font-semibold'
                  : 'text-cream/90 hover:bg-[#4A374E] hover:text-white'
              }`}
            >
              Profile
            </button>
            <button
              type="button"
              onClick={() => handleSelect('admin')}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                currentPage === 'admin'
                  ? 'bg-mustard text-plum font-semibold'
                  : 'text-cream/90 hover:bg-[#4A374E] hover:text-white'
              }`}
            >
              Admin Desk
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onSignOut();
              }}
              className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#F49A92] hover:bg-[#4A374E] hover:text-white transition-colors cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </header>
  );
}

import { useEffect, useRef, useState } from 'react';
import { Bell, CheckCheck, ChevronRight, Scale } from 'lucide-react';
import type { MatchNotification } from '../types.ts';

interface NotificationsMenuProps {
  notifications: MatchNotification[];
  onMarkRead: (notificationId: string) => void;
  onMarkAllRead: () => void;
  onOpenNotification: (notification: MatchNotification) => void;
  onOpenAIMatches: () => void;
}

export function NotificationsMenu({
  notifications,
  onMarkRead,
  onMarkAllRead,
  onOpenNotification,
  onOpenAIMatches,
}: NotificationsMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Potential match notifications (${unreadCount} unread)`}
        aria-expanded={open}
        className="bell-trigger btn-cute relative inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-espresso bg-white border border-stone-light rounded-lg hover:bg-linen-soft transition-colors cursor-pointer whitespace-nowrap"
      >
        <Bell className="bell-icon w-3.5 h-3.5 text-sienna" />
        <span>Alerts</span>
        {unreadCount > 0 && (
          <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[11px] font-bold text-white bg-coral rounded-full tabular-nums">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="animate-pop-in fixed sm:absolute left-4 right-4 sm:left-auto sm:right-0 top-20 sm:top-full sm:mt-2 sm:w-96 bg-white border border-stone-light rounded-xl shadow-lg z-40 overflow-hidden"
          role="dialog"
          aria-label="Match Notifications"
        >
          <div className="px-4 py-3 border-b border-stone-light bg-linen-soft flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-sienna" />
              <h3 className="font-display text-sm font-semibold text-espresso">
                Match Notifications
              </h3>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1 text-xs font-semibold text-sienna hover:text-sienna-dark cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-stone-light">
            {notifications.length === 0 ? (
              <div className="px-4 py-8 text-center text-xs text-espresso-muted space-y-1">
                <p className="font-semibold text-espresso">No match alerts yet</p>
                <p>
                  You will be notified here whenever FINDLY Smart Matching identifies a potential
                  match for one of your reports.
                </p>
              </div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    if (!n.read) onMarkRead(n.id);
                    onOpenNotification(n);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-4 py-3 hover:bg-linen-soft transition-colors cursor-pointer flex items-start justify-between gap-3 ${
                    n.read ? 'bg-white' : 'bg-sienna-soft/55'
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span
                        className={`font-semibold tabular-nums ${
                          n.read ? 'text-espresso-muted' : 'text-sienna'
                        }`}
                      >
                        Potential Match · {n.matchPercentage}%
                      </span>
                      {!n.read && (
                        <span className="text-[10px] font-bold text-sienna">NEW</span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-espresso truncate">
                      {n.reportTitle}
                    </p>
                    <p className="text-xs text-espresso-light truncate">
                      Possible pair: {n.counterpartTitle}
                    </p>
                    <p className="text-[11px] font-mono text-espresso-muted tabular-nums">
                      {n.createdAt.slice(0, 10)}
                    </p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-espresso-muted shrink-0 mt-1" />
                </button>
              ))
            )}
          </div>

          <div className="px-4 py-2.5 border-t border-stone-light bg-linen-soft flex justify-end">
            <button
              type="button"
              onClick={() => {
                onOpenAIMatches();
                setOpen(false);
              }}
              className="text-xs font-semibold text-sienna hover:text-sienna-dark cursor-pointer"
            >
              Review All Smart Matches →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

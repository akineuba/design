import { useCallback, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useDismiss } from '../../utils/useDismiss';
import { BellIcon, ChevronDownIcon, ChevronRightIcon, CompassIcon, MoonIcon, SunIcon } from '../../icons';
import { Avatar } from '../Avatar/Avatar';
import { SearchInput } from '../SearchInput/SearchInput';

export interface Crumb {
  label: string;
  href?: string;
}

export interface TopBarProps {
  /** Module › page › record. The last crumb is the current page. */
  breadcrumb: Crumb[];
  user: { name: string; role: string };
  /** Shows the red dot on the bell. */
  hasUnread?: boolean;
  theme?: 'light' | 'dark';
  onThemeToggle?: () => void;
  onTour?: () => void;
  searchPlaceholder?: string;
  /** NotificationsPanel, shown under the bell. */
  notifications?: ReactNode;
  /** UserMenu, shown under the avatar. */
  userMenu?: ReactNode;
  className?: string;
}

const iconBtn = 'relative flex size-control-sm items-center justify-center rounded-lg text-fg-muted hover:bg-surface-panel hover:text-fg focus-visible:outline-hidden focus-visible:shadow-focus';

/** 52px bar above every page: breadcrumb left; search, Tour, theme, notifications and the user right. */
export function TopBar({ breadcrumb, user, hasUnread, theme = 'light', onThemeToggle, onTour, searchPlaceholder = 'Search anything', notifications, userMenu, className }: TopBarProps) {
  const [open, setOpen] = useState<'bell' | 'user' | null>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(null), []);
  useDismiss(open === 'bell', bellRef, close);
  useDismiss(open === 'user', userRef, close);
  return (
    <header className={cx('flex h-topbar shrink-0 items-center gap-3 border-b border-line bg-surface px-6', className)}>
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1.5 text-base">
          {breadcrumb.map((c, i) => {
            const last = i === breadcrumb.length - 1;
            return (
              <li key={i} className="flex min-w-0 items-center gap-1.5">
                {i > 0 && <span className="size-icon-sm shrink-0 text-fg-faint" aria-hidden><ChevronRightIcon /></span>}
                {last ? (
                  <span aria-current="page" className="truncate font-medium text-fg">{c.label}</span>
                ) : (
                  <a href={c.href ?? '#'} className="truncate text-fg-muted hover:text-fg">{c.label}</a>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
      <SearchInput variant="bar" placeholder={searchPlaceholder} shortcut="⌘K" />
      <button type="button" onClick={onTour} className="inline-flex h-control-sm items-center gap-1.5 rounded-lg px-2.5 text-base font-medium text-fg-secondary hover:bg-surface-panel hover:text-fg">
        <span className="size-icon-sm"><CompassIcon /></span>
        Tour
      </button>
      <button type="button" onClick={onThemeToggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} className={iconBtn}>
        <span className="size-icon">{theme === 'dark' ? <SunIcon /> : <MoonIcon />}</span>
      </button>
      <div ref={bellRef} className="relative">
        <button type="button" aria-label="Notifications" aria-expanded={open === 'bell'} onClick={() => setOpen(open === 'bell' ? null : 'bell')} className={iconBtn}>
          <span className="size-icon"><BellIcon /></span>
          {hasUnread && <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-danger-dot ring-2 ring-surface" />}
        </button>
        {open === 'bell' && notifications && <div className="absolute right-0 top-full z-40 mt-2">{notifications}</div>}
      </div>
      <div ref={userRef} className="relative">
        <button type="button" aria-expanded={open === 'user'} onClick={() => setOpen(open === 'user' ? null : 'user')} className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-1.5 hover:bg-surface-panel">
          <Avatar name={user.name} color="neutral" size="md" />
          <span className="hidden text-left leading-tight md:block">
            <span className="block text-sm font-semibold text-fg">{user.name}</span>
            <span className="block text-xs text-fg-muted">{user.role}</span>
          </span>
          <span className="size-icon-sm text-fg-faint"><ChevronDownIcon /></span>
        </button>
        {open === 'user' && userMenu && <div className="absolute right-0 top-full z-40 mt-2">{userMenu}</div>}
      </div>
    </header>
  );
}

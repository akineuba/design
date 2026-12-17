import { useCallback, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useDismiss } from '../../utils/useDismiss';
import { BellIcon, ChevronDownIcon, CompassIcon, MenuIcon, MoonIcon, SearchIcon, SunIcon } from '../../icons';
import { useShell } from '../AppShell/AppShell';
import { Logo } from '../Logo/Logo';
import { Avatar } from '../Avatar/Avatar';
import { SearchInput } from '../SearchInput/SearchInput';
import { Breadcrumb, type Crumb } from '../Breadcrumb/Breadcrumb';

export type { Crumb } from '../Breadcrumb/Breadcrumb';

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

/** Under the bell and avatar. Phones: pinned under the bar, 8px from each edge, so it never runs off screen. */
const phonePanel = 'absolute right-0 top-full z-40 mt-2 max-md:fixed max-md:inset-x-2 max-md:top-[calc(var(--wbiz-size-topbar)+4px)] max-md:mt-0 max-md:[&>*]:w-full';

const iconBtn = 'relative flex size-control-sm items-center justify-center rounded-lg text-fg-muted hover:bg-surface-panel hover:text-fg focus-visible:outline-hidden focus-visible:shadow-focus';

/** 52px bar above every page: breadcrumb left; search, Tour, theme, notifications and the user right. */
export function TopBar({ breadcrumb, user, hasUnread, theme = 'light', onThemeToggle, onTour, searchPlaceholder = 'Search anything', notifications, userMenu, className }: TopBarProps) {
  const [open, setOpen] = useState<'bell' | 'user' | null>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(null), []);
  useDismiss(open === 'bell', bellRef, close);
  useDismiss(open === 'user', userRef, close);
  const shell = useShell();
  return (
    <header className={cx('flex h-topbar shrink-0 items-center gap-1 border-b border-line bg-surface px-3 md:gap-3 md:px-6', className)}>
      {/* Phones: menu button and logo mark in place of the breadcrumb; search becomes an icon. */}
      {shell && (
        <button type="button" onClick={shell.openMenu} aria-label="Open menu" className={cx(iconBtn, 'md:hidden')}>
          <span className="size-icon-md"><MenuIcon /></span>
        </button>
      )}
      <span className="flex flex-1 items-center pl-1 md:hidden"><Logo variant="mark" /></span>
      <Breadcrumb items={breadcrumb} className="hidden flex-1 md:flex" />
      <span className="hidden md:contents"><SearchInput variant="bar" placeholder={searchPlaceholder} shortcut="⌘K" /></span>
      <button type="button" aria-label="Search" className={cx(iconBtn, 'md:hidden')}>
        <span className="size-icon"><SearchIcon /></span>
      </button>
      <button type="button" onClick={onTour} className="hidden md:inline-flex h-control-sm items-center gap-1.5 rounded-lg px-2.5 text-base font-medium text-fg-secondary hover:bg-surface-panel hover:text-fg">
        <span className="size-icon-sm"><CompassIcon /></span>
        Tour
      </button>
      <button type="button" onClick={onThemeToggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} className={cx(iconBtn, 'hidden md:flex')}>
        <span className="size-icon">{theme === 'dark' ? <SunIcon /> : <MoonIcon />}</span>
      </button>
      <div ref={bellRef} className="relative">
        <button type="button" aria-label="Notifications" aria-expanded={open === 'bell'} onClick={() => setOpen(open === 'bell' ? null : 'bell')} className={iconBtn}>
          <span className="size-icon"><BellIcon /></span>
          {hasUnread && <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-danger-dot ring-2 ring-surface" />}
        </button>
        {open === 'bell' && notifications && <div className={phonePanel}>{notifications}</div>}
      </div>
      <div ref={userRef} className="relative">
        <button type="button" aria-expanded={open === 'user'} onClick={() => setOpen(open === 'user' ? null : 'user')} className="flex items-center gap-2 rounded-lg py-1 pl-1 pr-1.5 hover:bg-surface-panel">
          <Avatar name={user.name} color="neutral" size="md" />
          <span className="hidden text-left leading-tight md:block">
            <span className="block text-sm font-semibold text-fg">{user.name}</span>
            <span className="block text-xs text-fg-muted">{user.role}</span>
          </span>
          <span className="hidden size-icon-sm text-fg-faint md:block"><ChevronDownIcon /></span>
        </button>
        {open === 'user' && userMenu && <div className={phonePanel}>{userMenu}</div>}
      </div>
    </header>
  );
}

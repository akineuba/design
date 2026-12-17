import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface AppShellProps {
  /** NavMenu. */
  nav: ReactNode;
  /** TopBar. */
  topBar: ReactNode;
  /** Page content: use Page for the standard padding and gaps. */
  children: ReactNode;
  className?: string;
}

/** Lets the TopBar's menu button open the NavMenu drawer on phones. */
/** Matches --wbiz-duration-exit. */
const EXIT_MS = 160;

const ShellContext = createContext<{ openMenu: () => void } | null>(null);
export const useShell = () => useContext(ShellContext);

/**
 * Frame for every screen: NavMenu on the left, TopBar above the scrolling page. Below 768px the
 * menu leaves the page and slides in as a drawer from the TopBar's menu button.
 */
export function AppShell({ nav, topBar, children, className }: AppShellProps) {
  // closed → open (slides in, ease-out) → closing (slides out, ease-in, quicker) → closed.
  const [drawer, setDrawer] = useState<'closed' | 'open' | 'closing'>('closed');
  const closeDrawer = useCallback(() => {
    setDrawer((d) => (d === 'open' ? 'closing' : d));
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    window.setTimeout(() => setDrawer('closed'), reduced ? 0 : EXIT_MS);
  }, []);
  useEffect(() => {
    if (drawer !== 'open') return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeDrawer(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawer, closeDrawer]);
  return (
    <ShellContext.Provider value={{ openMenu: () => setDrawer('open') }}>
      <div className={cx('flex h-screen min-h-0 w-full overflow-hidden bg-surface-page', className)}>
        <div className="hidden md:flex">{nav}</div>
        {drawer !== 'closed' && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <button type="button" aria-label="Close menu" onClick={closeDrawer} className={cx('absolute inset-0 bg-overlay', drawer === 'closing' ? 'animate-fade-out' : 'animate-fade-in')} />
            {/* The drawer is always full width; the collapse button has no job here. */}
            <div className={cx('relative flex shadow-lg [&_[aria-label=\'Collapse_menu\']]:hidden', drawer === 'closing' ? 'animate-slide-out-left' : 'animate-slide-in-left')}>{nav}</div>
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          {topBar}
          <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
        </div>
      </div>
    </ShellContext.Provider>
  );
}

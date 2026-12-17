import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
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
const ShellContext = createContext<{ openMenu: () => void } | null>(null);
export const useShell = () => useContext(ShellContext);

/**
 * Frame for every screen: NavMenu on the left, TopBar above the scrolling page. Below 768px the
 * menu leaves the page and slides in as a drawer from the TopBar's menu button.
 */
export function AppShell({ nav, topBar, children, className }: AppShellProps) {
  const [drawer, setDrawer] = useState(false);
  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDrawer(false); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawer]);
  return (
    <ShellContext.Provider value={{ openMenu: () => setDrawer(true) }}>
      <div className={cx('flex h-screen min-h-0 w-full overflow-hidden bg-surface-page', className)}>
        <div className="hidden md:flex">{nav}</div>
        {drawer && (
          <div className="fixed inset-0 z-50 flex md:hidden">
            <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)} className="absolute inset-0 animate-fade-in bg-overlay" />
            {/* The drawer is always full width; the collapse button has no job here. */}
            <div className="relative flex animate-slide-in-left shadow-lg [&_[aria-label='Collapse_menu']]:hidden">{nav}</div>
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

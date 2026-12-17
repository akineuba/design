import type { ReactNode } from 'react';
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

/** Frame for every screen: NavMenu on the left, TopBar above the scrolling page. */
export function AppShell({ nav, topBar, children, className }: AppShellProps) {
  return (
    <div className={cx('flex h-screen min-h-0 w-full overflow-hidden bg-surface-page', className)}>
      {nav}
      <div className="flex min-w-0 flex-1 flex-col">
        {topBar}
        <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

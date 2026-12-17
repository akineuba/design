import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';

/** Keyboard shortcut hint ("/", "⌘K") inside search fields and menus. */
export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd className={cx('inline-flex h-5 min-w-5 items-center justify-center rounded-sm border border-line bg-surface px-1 font-sans text-2xs font-medium text-fg-faint', className)}>
      {children}
    </kbd>
  );
}

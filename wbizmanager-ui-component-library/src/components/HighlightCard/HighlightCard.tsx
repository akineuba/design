import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface HighlightCardProps {
  /** Small label: "Next pay run". */
  eyebrow: ReactNode;
  /** The figure or headline: "₦15.2M". */
  value: ReactNode;
  /** Context: "Pays 248 employees on 28 Oct". */
  caption?: ReactNode;
  /** One inverse (white) Button. */
  action?: ReactNode;
  /** Extra rows (e.g. two key/value pairs) under the caption, in white. */
  children?: ReactNode;
  className?: string;
}

/**
 * Solid blue card with a soft glow, for the single next action that matters most on a dashboard
 * (next pay run, cash position). Use only when genuinely needed: most pages have none, and never more than one.
 */
export function HighlightCard({ eyebrow, value, caption, action, children, className }: HighlightCardProps) {
  return (
    <section className={cx('flex h-full min-w-0 flex-col rounded-xl bg-highlight p-4 text-fg-inverse', className)}>
      <p className="text-sm font-medium opacity-80">{eyebrow}</p>
      <p className="mt-1.5 text-2xl font-heading tracking-tight tabular-nums">{value}</p>
      {caption && <p className="mt-1 text-sm opacity-80">{caption}</p>}
      {children && <div className="mt-3 text-sm">{children}</div>}
      {action && <div className="mt-auto pt-4">{action}</div>}
    </section>
  );
}

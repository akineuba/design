import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { InboxIcon } from '../../icons';
import { IconBadge } from '../IconBadge/IconBadge';

export interface EmptyStateProps {
  icon?: ReactNode;
  /** What is missing: "No invoices yet", "No results for "Ade"". */
  title: ReactNode;
  /** What to do next, one sentence. */
  description?: ReactNode;
  /** Primary action for "nothing yet"; a tertiary "Clear filters" for "no results". */
  action?: ReactNode;
  className?: string;
}

/** Shown in place of a table, list or chart with nothing to show. */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cx('flex flex-col items-center justify-center gap-2 px-6 py-10 text-center', className)}>
      <IconBadge icon={icon ?? <InboxIcon />} tone="grey" size="lg" />
      <p className="mt-1 text-md font-semibold text-fg">{title}</p>
      {description && <p className="max-w-sm text-base text-fg-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

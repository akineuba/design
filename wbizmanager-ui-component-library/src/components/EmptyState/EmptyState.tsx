import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { InboxIcon, ErrorIcon, TickCircleIcon } from '../../icons';
import { IconBadge } from '../IconBadge/IconBadge';

export interface EmptyStateProps {
  /**
   * empty: nothing yet / no results (blue or grey icon). error: it couldn't load (rose, Retry).
   * done: nothing left to do ("All caught up", green).
   */
  kind?: 'empty' | 'error' | 'done';
  icon?: ReactNode;
  /** What is missing or what went wrong: "No invoices yet", "We couldn't load employees". */
  title: ReactNode;
  /** What to do next, one sentence. */
  description?: ReactNode;
  /** Buttons: primary + secondary for "nothing yet", Retry for errors, tertiary "Clear filters" for "no results". */
  action?: ReactNode;
  /** Small faint line under the actions: an error reference, when data was last loaded. */
  footnote?: ReactNode;
  /** sm: inside a dashboard card. md: in place of a table or a whole page. */
  size?: 'sm' | 'md';
  className?: string;
}

const icons = { empty: <InboxIcon />, error: <ErrorIcon />, done: <TickCircleIcon /> };
const tones = { empty: 'brand', error: 'rose', done: 'green' } as const;

/** Shown in place of a table, list, chart or page with nothing to show, or that couldn't load. */
export function EmptyState({ kind = 'empty', icon, title, description, action, footnote, size = 'md', className }: EmptyStateProps) {
  const sm = size === 'sm';
  return (
    <div role={kind === 'error' ? 'alert' : undefined} className={cx('flex flex-col items-center justify-center text-center', sm ? 'gap-1.5 px-4 py-6' : 'gap-2 px-6 py-10', className)}>
      <IconBadge icon={icon ?? icons[kind]} tone={tones[kind]} size={sm ? 'md' : 'lg'} />
      <p className={cx('mt-1 font-semibold text-fg', sm ? 'text-base' : 'text-md')}>{title}</p>
      {description && <p className={cx('max-w-sm text-fg-muted', sm ? 'text-sm' : 'text-base')}>{description}</p>}
      {action && <div className={cx('flex flex-wrap justify-center gap-2', sm ? 'mt-1.5' : 'mt-2')}>{action}</div>}
      {footnote && <p className="mt-1 text-caption text-fg-faint">{footnote}</p>}
    </div>
  );
}

import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface PageHeaderProps {
  /** Page name, matching the menu item. 22px, weight 650. */
  title: ReactNode;
  /** One short line: what the page shows, or the period in view. */
  description?: ReactNode;
  /** Right side: page-wide controls (period Select) then actions, primary last. Max three items. */
  actions?: ReactNode;
  className?: string;
}

/** Title row for list pages, dashboards and reports. Sits on the page background, never in a card. */
export function PageHeader({ title, description, actions, className }: PageHeaderProps) {
  return (
    <header className={cx('flex flex-wrap items-end justify-between gap-3', className)}>
      <div className="min-w-0">
        <h1 className="text-xl font-heading tracking-tight text-fg">{title}</h1>
        {description && <p className="mt-0.5 text-base text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 md:shrink-0">{actions}</div>}
    </header>
  );
}

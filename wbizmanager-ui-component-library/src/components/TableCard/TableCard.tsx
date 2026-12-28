import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { CloseIcon } from '../../icons';

export interface TableCardProps {
  /** SummaryStrip with totals for the records (list pages only). Sits first, above the tabs. */
  summary?: ReactNode;
  /** Tabs (variant table) for fixed subsets: All / Draft / Sent / Paid. */
  tabs?: ReactNode;
  /** TableToolbar: search, filter chips, Columns / Download. */
  toolbar?: ReactNode;
  /** BulkBar, shown while rows are selected; it replaces the toolbar. */
  bulkBar?: ReactNode;
  /** The Table. */
  children: ReactNode;
  /** Pagination. */
  footer?: ReactNode;
  className?: string;
}

/**
 * The standard home for a list of records: summary strip → tabs → toolbar (or bulk bar) → table →
 * footer, in one card. The card is as tall as its rows; it never stretches to fill the page.
 */
export function TableCard({ summary, tabs, toolbar, bulkBar, children, footer, className }: TableCardProps) {
  return (
    <section className={cx('flex h-fit min-w-0 flex-col overflow-hidden rounded-xl border border-line bg-surface', className)}>
      {summary}
      {tabs}
      {bulkBar ? <div className="animate-drop">{bulkBar}</div> : toolbar}
      {children}
      {footer}
    </section>
  );
}

export interface TableToolbarProps {
  /** SearchInput then FilterChips, left side. */
  start?: ReactNode;
  /** Columns / Download small secondary buttons, right side. Add New belongs in the PageHeader. */
  end?: ReactNode;
  className?: string;
}

/** The row above a table: search and filters left, view and export actions right. */
export function TableToolbar({ start, end, className }: TableToolbarProps) {
  return (
    <div className={cx('flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5', className)}>
      <div className="flex flex-wrap items-center gap-2">{start}</div>
      {end && <div className="flex items-center gap-2">{end}</div>}
    </div>
  );
}

export interface BulkBarProps {
  count: number;
  /** "Total ₦4.2M" or similar for the selected rows. */
  summary?: ReactNode;
  /** Small buttons for the selection (Approve, Download, Delete last in red). */
  actions?: ReactNode;
  onClear?: () => void;
  className?: string;
}

/** Replaces the toolbar while rows are selected: count, total, actions. Light blue. */
export function BulkBar({ count, summary, actions, onClear, className }: BulkBarProps) {
  return (
    <div className={cx('flex flex-wrap items-center justify-between gap-2 bg-brand-subtle px-3.5 py-2.5', className)}>
      <div className="flex items-center gap-3 text-base">
        <button type="button" onClick={onClear} aria-label="Clear selection" className="flex size-control-xs items-center justify-center rounded-md text-brand-ink hover:bg-surface">
          <span className="size-icon-sm"><CloseIcon /></span>
        </button>
        <span className="font-semibold text-brand-ink">{count} selected</span>
        {summary && <span className="text-fg-secondary">{summary}</span>}
      </div>
      <div className="flex items-center gap-2">{actions}</div>
    </div>
  );
}

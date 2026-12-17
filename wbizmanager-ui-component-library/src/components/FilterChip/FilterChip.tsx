import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { CloseIcon, PlusIcon } from '../../icons';

export interface FilterChipProps {
  /** Field name: "Status", "Department", "Date". */
  label: ReactNode;
  /** The applied value. Without one, the chip is a dashed "+ Label" button that opens the filter. */
  value?: ReactNode;
  onClick?: () => void;
  /** Clears the applied value. */
  onClear?: () => void;
  className?: string;
}

/**
 * Filters in a table toolbar, one chip per field. Empty: dashed "+ Status". Applied: solid chip
 * "Status: Paid ×". Replaces the old FilterBar / FilterDropdown.
 */
export function FilterChip({ label, value, onClick, onClear, className }: FilterChipProps) {
  const applied = value !== undefined && value !== null && value !== '';
  if (!applied) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cx('inline-flex h-control-sm items-center gap-1 rounded-full border border-dashed border-line-strong px-2.5 text-sm font-medium text-fg-muted hover:border-fg-faint hover:text-fg', className)}
      >
        <span className="size-icon-xs"><PlusIcon /></span>
        {label}
      </button>
    );
  }
  return (
    <span className={cx('inline-flex h-control-sm items-center rounded-full border border-brand-subtle bg-brand-subtle text-sm', className)}>
      <button type="button" onClick={onClick} className="pl-2.5 pr-1 text-fg-muted">
        {label}: <span className="font-medium text-brand-ink">{value}</span>
      </button>
      <button type="button" onClick={onClear} aria-label={`Clear ${typeof label === 'string' ? label : 'filter'}`} className="mr-1 flex size-5 items-center justify-center rounded-full text-brand-ink hover:bg-surface">
        <span className="size-icon-xs"><CloseIcon /></span>
      </button>
    </span>
  );
}

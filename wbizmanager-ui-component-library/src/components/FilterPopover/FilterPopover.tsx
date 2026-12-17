import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { FilterLinesIcon } from '../../icons';
import { Popover } from '../Popover/Popover';
import { Button } from '../Button/Button';

export interface FilterPopoverProps {
  /** Filter fields: Selects, DatePickers, a RadioGroup. One per row, or two short ones in a Grid. */
  children: ReactNode;
  /** Filters currently applied. Shows a count on the trigger. */
  count?: number;
  onApply?: () => void;
  onClear?: () => void;
  align?: 'start' | 'end';
  /** Start open (docs and screenshots). */
  defaultOpen?: boolean;
  className?: string;
}

/**
 * The "Filters" button in a TableToolbar and its panel. Use it for the less common filters; the 1–3
 * filters people use every day stay on the toolbar as FilterChips. Applied filters show as chips too.
 */
export function FilterPopover({ children, count = 0, onApply, onClear, align = 'start', defaultOpen, className }: FilterPopoverProps) {
  return (
    <Popover
      className={className}
      align={align}
      defaultOpen={defaultOpen}
      title="Filters"
      trigger={({ open, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={open}
          className={cx(
            'inline-flex h-control-sm items-center gap-1.5 rounded-lg border px-2.5 text-sm font-medium transition-colors',
            open || count > 0 ? 'border-brand bg-brand-subtle text-brand-ink' : 'border-line bg-surface text-fg-secondary hover:border-line-strong hover:text-fg',
          )}
        >
          <span className="size-icon-sm"><FilterLinesIcon /></span>
          Filters
          {count > 0 && <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-brand px-1 text-2xs font-semibold text-fg-inverse">{count}</span>}
        </button>
      )}
      footerStart={onClear && <button type="button" onClick={onClear} className="text-sm font-medium text-fg-muted hover:text-fg">Clear all</button>}
      footer={(close) => (
        <>
          <Button size="sm" variant="destructive" onClick={close}>Cancel</Button>
          <Button size="sm" onClick={() => { onApply?.(); close(); }}>Apply</Button>
        </>
      )}
    >
      {children}
    </Popover>
  );
}

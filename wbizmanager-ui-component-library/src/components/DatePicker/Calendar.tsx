import { cx } from '../../utils/cx';
import { ChevronLeftIcon, ChevronRightIcon } from '../../icons';
import { MONTHS_LONG, toISO } from './dates';

export interface CalendarProps {
  /** First day of the month shown. */
  month: Date;
  onMonthChange?: (month: Date) => void;
  /** Single date, or the ends of a range. */
  selected?: string;
  rangeStart?: string;
  rangeEnd?: string;
  onSelect: (iso: string) => void;
  min?: string;
  max?: string;
  /** Hide the month arrows (the second month of a range picker). */
  hidePrev?: boolean;
  hideNext?: boolean;
  today?: string;
}

const DAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

/** One month grid. Used inside DatePicker and DateRangePicker; weeks start on Monday. */
export function Calendar({ month, onMonthChange, selected, rangeStart, rangeEnd, onSelect, min, max, hidePrev, hideNext, today = toISO(new Date()) }: CalendarProps) {
  const y = month.getFullYear(), m = month.getMonth();
  const lead = (new Date(y, m, 1).getDay() + 6) % 7;
  const days = new Date(y, m + 1, 0).getDate();
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => toISO(new Date(y, m, i + 1)))];
  const nav = 'flex size-control-xs items-center justify-center rounded-md text-fg-muted hover:bg-surface-panel hover:text-fg';
  return (
    <div className="w-calendar">
      <div className="mb-2 flex items-center justify-between">
        {hidePrev ? <span className="size-control-xs" /> : <button type="button" aria-label="Previous month" className={nav} onClick={() => onMonthChange?.(new Date(y, m - 1, 1))}><span className="size-icon-sm"><ChevronLeftIcon /></span></button>}
        <span className="text-base font-semibold text-fg">{MONTHS_LONG[m]} {y}</span>
        {hideNext ? <span className="size-control-xs" /> : <button type="button" aria-label="Next month" className={nav} onClick={() => onMonthChange?.(new Date(y, m + 1, 1))}><span className="size-icon-sm"><ChevronRightIcon /></span></button>}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5 text-center">
        {DAYS.map((d) => <span key={d} className="pb-1 text-2xs font-medium text-fg-faint">{d}</span>)}
        {cells.map((iso, i) => {
          if (!iso) return <span key={`e${i}`} />;
          const off = (min && iso < min) || (max && iso > max);
          const end = iso === selected || iso === rangeStart || iso === rangeEnd;
          const inRange = rangeStart && rangeEnd && iso > rangeStart && iso < rangeEnd;
          return (
            <button
              key={iso}
              type="button"
              disabled={!!off}
              onClick={() => onSelect(iso)}
              aria-pressed={end}
              className={cx(
                'h-control-sm text-sm tabular-nums transition-colors disabled:text-fg-disabled',
                end ? 'rounded-lg bg-brand font-semibold text-fg-inverse' : inRange ? 'bg-brand-subtle text-brand-ink' : 'rounded-lg text-fg-secondary hover:bg-surface-hover hover:text-fg',
                !end && iso === today && 'font-semibold text-brand',
              )}
            >
              {Number(iso.slice(8))}
            </button>
          );
        })}
      </div>
    </div>
  );
}

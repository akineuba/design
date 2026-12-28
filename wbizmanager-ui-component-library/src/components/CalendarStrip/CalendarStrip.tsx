import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Tag } from '../Tag/Tag';

export interface CalendarMarker {
  /** Event kind ("leave", "birthday"). One icon per kind, however many people. */
  kind: string;
  icon: ReactNode;
  label: string;
}

export interface CalendarStripDay {
  /** Day of the month. */
  day: number;
  /** Short weekday ("Mon"). Replaced by "Today" when `today`. */
  weekday: string;
  /** Full date for screen readers and the tooltip ("Monday 28 December"). */
  date: string;
  today?: boolean;
  /** Saturday and Sunday get a grey cell. */
  weekend?: boolean;
  /** Public holiday name; shows a Holiday tag. */
  holiday?: string;
  /** Kinds of thing happening that day, as icons. */
  markers?: CalendarMarker[];
  /** How many people or events; shown under the icons. */
  count?: number;
}

export interface CalendarStripProps {
  days: CalendarStripDay[];
  /** Index of the selected day. Blue outline and tint. */
  selected?: number;
  onSelect?: (index: number) => void;
  /** Icon key under the strip. Pass the same markers the days use. */
  legend?: CalendarMarker[];
  className?: string;
}

/**
 * A run of days (usually two weeks) showing who's away and what's on. Pick a day to see its
 * detail beside the strip. Scrolls sideways when there isn't room for every day.
 */
export function CalendarStrip({ days, selected, onSelect, legend, className }: CalendarStripProps) {
  return (
    <div className={cx('flex min-w-0 flex-col gap-3', className)}>
      <div className="overflow-x-auto">
        <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${days.length}, minmax(var(--spacing-cal-day), 1fr))` } as CSSProperties}>
          {days.map((d, i) => {
            const on = selected === i;
            return (
              <button
                key={i}
                type="button"
                onClick={() => onSelect?.(i)}
                aria-pressed={on}
                aria-label={`${d.date}${d.holiday ? `, ${d.holiday}` : ''}${d.count ? `, ${d.count} on` : ''}`}
                title={d.holiday ?? d.date}
                style={{ ['--wbiz-i' as string]: i }}
                className={cx(
                  'wbiz-fade-late flex min-h-cal-day-h flex-col items-center gap-1.5 rounded-lg border px-1 py-2 transition-colors duration-fast',
                  on ? 'border-brand bg-brand-subtle' : 'border-transparent hover:bg-surface-hover',
                  d.weekend && !on && 'bg-surface-panel',
                )}
              >
                <span className={cx('text-caption', d.today ? 'font-semibold text-brand' : 'text-fg-muted')}>{d.today ? 'Today' : d.weekday}</span>
                <span className={cx('grid size-control-sm place-items-center rounded-full text-sm font-semibold tabular-nums', d.today ? 'bg-brand text-fg-inverse' : 'text-fg')}>{d.day}</span>
                {d.holiday && <Tag tone="sky">Holiday</Tag>}
                <span className="mt-auto flex flex-wrap justify-center gap-1 text-fg-muted">
                  {d.markers?.map((m) => <span key={m.kind} className="size-icon-sm" aria-hidden>{m.icon}</span>)}
                </span>
                {!!d.count && <span className="text-2xs text-fg-muted tabular-nums">{d.count}</span>}
              </button>
            );
          })}
        </div>
      </div>
      {legend && (
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-caption text-fg-muted">
          {legend.map((m) => <span key={m.kind} className="inline-flex items-center gap-1.5"><span className="size-icon-sm" aria-hidden>{m.icon}</span>{m.label}</span>)}
        </div>
      )}
    </div>
  );
}

import { cx } from '../../utils/cx';
import { ArrowRightIcon } from '../../icons';

/** "09:00" → minutes after midnight. Out times before the in time roll over to the next day. */
const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
const span = ([a, b]: [string, string]) => { const d = mins(b) - mins(a); return d < 0 ? d + 1440 : d; };
export const formatDuration = (m: number) => `${Math.floor(Math.abs(m) / 60)}h ${String(Math.abs(m) % 60).padStart(2, '0')}m`;

export interface TimeChangeProps {
  /** Recorded in and out, or null when nothing was recorded. */
  from: [string, string] | null;
  /** The times being asked for. */
  to: [string, string];
  className?: string;
}

/**
 * A correction at a glance: what was recorded, what it should be, and the difference in hours.
 * The requested times are blue; the difference is green when time is added and rose when removed.
 */
export function TimeChange({ from, to, className }: TimeChangeProps) {
  const before = from ? span(from) : 0;
  const after = span(to);
  const diff = after - before;
  const chip = 'inline-flex h-control-xs items-center gap-1 rounded-md px-2 text-sm tabular-nums';
  return (
    <span className={cx('inline-flex flex-wrap items-center gap-1.5', className)}>
      <span className={cx(chip, 'bg-surface-panel text-fg-muted', !from && 'italic')}>
        {from ? <>{from[0]} – {from[1]} <span className="text-fg-faint">({formatDuration(before)})</span></> : 'No record'}
      </span>
      <span className="size-icon-xs text-fg-faint" aria-label="changed to"><ArrowRightIcon /></span>
      <span className={cx(chip, 'bg-brand-subtle font-medium text-brand-ink')}>
        {to[0]} – {to[1]} <span className="font-normal opacity-70">({formatDuration(after)})</span>
      </span>
      {diff !== 0 && (
        <span className={cx('text-sm font-semibold tabular-nums', diff > 0 ? 'text-green-ink' : 'text-rose-ink')}>
          {diff > 0 ? '+' : '−'}{formatDuration(diff)}
        </span>
      )}
    </span>
  );
}

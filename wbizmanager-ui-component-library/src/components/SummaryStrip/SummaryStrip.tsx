import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import type { Tone } from '../../utils/tones';
import { BreakdownBar, type BreakdownSegment } from '../BreakdownBar/BreakdownBar';

export interface SummarySegment {
  label: ReactNode;
  /** 17px figure. */
  value: ReactNode;
  /** One line of context: "14 invoices", "3 overdue". */
  context?: ReactNode;
  /** Colours the value only when it is a warning (rose for overdue). Leave out otherwise. */
  tone?: Extract<Tone, 'rose' | 'amber' | 'green'>;
}

export interface SummaryStripProps {
  /** 2–4 segments. */
  segments: SummarySegment[];
  /** Optional single breakdown bar under the segments (e.g. paid / due / overdue share). */
  breakdown?: BreakdownSegment[];
  className?: string;
}

const valueTone = { rose: 'text-rose-ink', amber: 'text-amber-ink', green: 'text-green-ink' } as const;

/**
 * Totals for the records in a table, in the top of its TableCard (above the tabs). It follows the
 * active tab and filters. No icons, no trends. List and work pages only.
 */
export function SummaryStrip({ segments, breakdown, className }: SummaryStripProps) {
  const shown = segments.slice(0, 4);
  return (
    <div className={cx('border-b border-line', className)}>
      <dl className="grid divide-x divide-line-subtle" style={{ gridTemplateColumns: `repeat(${shown.length}, minmax(0, 1fr))` }}>
        {shown.map((s, i) => (
          <div key={i} className="min-w-0 px-3.5 py-3">
            <dt className="truncate text-sm text-fg-muted">{s.label}</dt>
            <dd className={cx('mt-0.5 text-strip font-semibold tracking-tight tabular-nums', s.tone ? valueTone[s.tone] : 'text-fg')}>{s.value}</dd>
            {s.context && <dd className="truncate text-caption text-fg-muted">{s.context}</dd>}
          </div>
        ))}
      </dl>
      {breakdown && (
        <div className="px-3.5 pb-3">
          <BreakdownBar segments={breakdown} legend="inline" />
        </div>
      )}
    </div>
  );
}

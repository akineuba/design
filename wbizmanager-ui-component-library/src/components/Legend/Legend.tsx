import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { chartVar, type ChartColor } from '../../utils/tones';

export interface LegendItem {
  label: ReactNode;
  color: ChartColor | 'brand';
  /** Optional value after the label. */
  value?: ReactNode;
}

/** Colour key for charts and breakdown bars. inline = one row; stacked = rows with values right-aligned. */
export function Legend({ items, layout = 'inline', className }: { items: LegendItem[]; layout?: 'inline' | 'stacked'; className?: string }) {
  return (
    <ul className={cx(layout === 'inline' ? 'flex flex-wrap gap-x-3.5 gap-y-1' : 'flex flex-col gap-1.5', 'text-sm text-fg-muted', className)}>
      {items.map((it, i) => (
        <li key={i} className={cx('flex items-center gap-1.5', layout === 'stacked' && 'justify-between')}>
          <span className="flex min-w-0 items-center gap-1.5">
            <span className="size-2 shrink-0 rounded-sm" style={{ background: chartVar(it.color) }} aria-hidden />
            <span className="truncate">{it.label}</span>
          </span>
          {it.value !== undefined && <span className={cx('font-medium text-fg tabular-nums', layout === 'inline' && 'ml-0.5')}>{it.value}</span>}
        </li>
      ))}
    </ul>
  );
}

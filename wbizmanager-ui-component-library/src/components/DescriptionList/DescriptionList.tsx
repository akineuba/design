import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface DescriptionItem {
  label: ReactNode;
  value: ReactNode;
}

export interface DescriptionListProps {
  items: DescriptionItem[];
  /** 2: split into two columns with a divider (merges what would be two small cards). */
  columns?: 1 | 2;
  className?: string;
}

/** Label/value pairs for record details: 120px label column, 12.5px text. */
export function DescriptionList({ items, columns = 1, className }: DescriptionListProps) {
  const half = Math.ceil(items.length / columns);
  const groups = columns === 2 ? [items.slice(0, half), items.slice(half)] : [items];
  return (
    <div className={cx('grid', columns === 2 ? 'grid-cols-1 gap-y-1.5 md:grid-cols-2 md:divide-x md:divide-line-subtle' : 'grid-cols-1', className)}>
      {groups.map((g, gi) => (
        <dl key={gi} className={cx('flex flex-col gap-1.5', columns === 2 && (gi === 0 ? 'md:pr-4' : 'md:pl-4'))}>
          {g.map((it, i) => (
            <div key={i} className="grid grid-cols-[var(--wbiz-size-kv-label)_1fr] gap-2 text-table">
              <dt className="text-fg-muted">{it.label}</dt>
              <dd className="min-w-0 font-medium text-fg">{it.value}</dd>
            </div>
          ))}
        </dl>
      ))}
    </div>
  );
}

import { useState, type ReactNode } from 'react';
import { Skeleton } from '../Skeleton/Skeleton';
import { cx } from '../../utils/cx';
import { Checkbox } from '../Checkbox/Checkbox';

export interface Column<T> {
  key: string;
  header: ReactNode;
  /** Cell content. Defaults to row[key]. */
  render?: (row: T) => ReactNode;
  /** Money and counts are right-aligned. */
  align?: 'left' | 'right' | 'center';
  /** Fixed width (CSS length) for narrow columns: dates, status, actions. */
  width?: string;
  /** The record-name column: dark, medium weight. One per table, usually first. */
  primary?: boolean;
}

export interface TableProps<T> {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Adds a checkbox column. Pair with a BulkBar. */
  selectable?: boolean;
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  /** "⋯" ActionMenu (or other trailing control) per row. */
  rowActions?: (row: T) => ReactNode;
  onRowClick?: (row: T) => void;
  /** Highlights one row (the record open in a SidePanel). */
  activeKey?: string;
  /** Rows that were just added or edited: they glow light blue for a moment, then settle. */
  flashKeys?: string[];
  /** Loading: shows skeleton rows (true = 5, or a number) under the real headers. */
  loading?: boolean | number;
  /** Shown instead of rows when there are none (EmptyState). */
  empty?: ReactNode;
  className?: string;
}

const align = { left: 'text-left', right: 'text-right', center: 'text-center' };

/**
 * Dense data table: 11.5px muted headers, 12.5px cells, 7px × 10px padding, 1px row dividers.
 * Sizes to its rows (never stretched to fill a card). Use inside a TableCard.
 */
export function Table<T>({ columns, rows, rowKey, selectable, selected: ctl, onSelectedChange, rowActions, onRowClick, activeKey, flashKeys, loading, empty, className }: TableProps<T>) {
  // Uncontrolled unless `selected` is passed, so tickboxes always work.
  const [inner, setInner] = useState<string[]>([]);
  const selected = ctl ?? inner;
  const setSelected = (ids: string[]) => { setInner(ids); onSelectedChange?.(ids); };
  const all = rows.length > 0 && rows.every((r) => selected.includes(rowKey(r)));
  const some = !all && rows.some((r) => selected.includes(rowKey(r)));
  const toggle = (id: string) => setSelected(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  const th = 'h-8 border-b border-line px-2.5 text-caption font-medium text-fg-muted whitespace-nowrap';
  return (
    <div className={cx('overflow-x-auto', className)}>
      <table aria-busy={loading ? true : undefined} className="w-full border-collapse text-table">
        <thead className="bg-surface-page">
          <tr>
            {selectable && (
              <th className={cx(th, 'w-8 pl-3.5 pr-0')}>
                <Checkbox aria-label="Select all rows" checked={all} indeterminate={some} onChange={() => setSelected(all ? [] : rows.map(rowKey))} />
              </th>
            )}
            {columns.map((c, i) => (
              <th key={c.key} style={c.width ? { width: c.width } : undefined} className={cx(th, align[c.align ?? 'left'], i === 0 && !selectable && 'pl-3.5')}>
                {c.header}
              </th>
            ))}
            {rowActions && <th className={cx(th, 'w-10 pr-3.5')} aria-label="Actions" />}
          </tr>
        </thead>
        <tbody>
          {loading ? Array.from({ length: loading === true ? 5 : loading }, (_, n) => (
            <tr key={`skeleton-${n}`} className="border-b border-line-subtle last:border-b-0" aria-hidden>
              {selectable && <td className="w-8 py-2.5 pl-3.5 pr-0"><Skeleton shape="block" className="size-check rounded-sm" /></td>}
              {columns.map((c, i) => (
                <td key={c.key} className={cx('px-2.5 py-2.5', i === 0 && !selectable && 'pl-3.5')}>
                  <Skeleton width={i === 0 ? '70%' : `${40 + ((n * 7 + i * 13) % 35)}%`} className={c.align === 'right' ? 'ml-auto' : ''} />
                </td>
              ))}
              {rowActions && <td className="w-10 pr-3.5" />}
            </tr>
          )) : rows.map((r) => {
            const id = rowKey(r);
            const isSel = selected.includes(id);
            return (
              <tr
                key={id}
                onClick={onRowClick ? () => onRowClick(r) : undefined}
                className={cx('border-b border-line-subtle transition-colors duration-instant ease-out last:border-b-0', isSel || id === activeKey ? 'bg-surface-selected' : cx('hover:bg-surface-hover', flashKeys?.includes(id) && 'animate-row-flash'), onRowClick && 'cursor-pointer')}
              >
                {selectable && (
                  <td className="w-8 py-1.75 pl-3.5 pr-0" onClick={(e) => e.stopPropagation()}>
                    <Checkbox aria-label={`Select ${id}`} checked={isSel} onChange={() => toggle(id)} />
                  </td>
                )}
                {columns.map((c, i) => (
                  <td key={c.key} className={cx('px-2.5 py-1.75 align-middle', align[c.align ?? 'left'], c.primary ? 'font-medium text-fg' : 'text-fg-secondary', c.align === 'right' && 'tabular-nums', i === 0 && !selectable && 'pl-3.5')}>
                    {c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? '')}
                  </td>
                ))}
                {rowActions && (
                  <td className="w-10 py-1 pr-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                    {rowActions(r)}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      {!loading && rows.length === 0 && empty}
    </div>
  );
}

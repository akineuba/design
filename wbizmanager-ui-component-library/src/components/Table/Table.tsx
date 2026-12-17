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
  /**
   * Phones (below 768px) show each row as a stacked item instead of a table. title: the row's
   * name, top left (defaults to the primary column). end: top right, usually the status (defaults
   * to a column keyed "status"). meta: the line under the title. hide: left out on phones.
   */
  mobile?: 'title' | 'end' | 'meta' | 'hide';
  /** Drop the header label in front of this column's value on phones, for tags and values that explain themselves. */
  mobileBare?: boolean;
  /** What this column shows on phones, when it differs from the table cell (null to skip it on that row). */
  mobileRender?: (row: T) => ReactNode;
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
  const cell = (c: Column<T>, r: T) => (c.render ? c.render(r) : String((r as Record<string, unknown>)[c.key] ?? ''));
  const role = (c: Column<T>, i: number) => c.mobile ?? (c.primary || (i === 0 && !columns.some((x) => x.primary || x.mobile === 'title')) ? 'title' : c.key === 'status' ? 'end' : 'meta');
  const titleCol = columns.find((c, i) => role(c, i) === 'title');
  const endCol = columns.find((c, i) => role(c, i) === 'end');
  const metaCols = columns.filter((c, i) => role(c, i) === 'meta');
  const th = 'h-8 border-b border-line px-2.5 text-caption font-medium text-fg-muted whitespace-nowrap';
  return (
    <div className={cx('overflow-x-auto', className)}>
      {/* Phones: one stacked item per row. Row selection stays on larger screens. */}
      <ul aria-busy={loading ? true : undefined} className="divide-y divide-line-subtle border-t border-line md:hidden">
        {loading ? Array.from({ length: loading === true ? 5 : loading }, (_, n) => (
          <li key={`skeleton-${n}`} className="flex flex-col gap-2 px-3.5 py-3" aria-hidden>
            <div className="flex justify-between"><Skeleton width="40%" /><Skeleton width="22%" /></div>
            <Skeleton width={`${55 + ((n * 11) % 30)}%`} />
          </li>
        )) : rows.map((r) => {
          const id = rowKey(r);
          return (
            <li
              key={id}
              onClick={onRowClick ? () => onRowClick(r) : undefined}
              className={cx('flex items-center gap-3 px-3.5 py-3 transition-colors duration-instant ease-out', id === activeKey ? 'bg-surface-selected' : flashKeys?.includes(id) && 'animate-row-flash', onRowClick && 'cursor-pointer active:bg-surface-hover')}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  {titleCol && <span className="min-w-0 truncate text-base font-medium text-fg">{cell(titleCol, r)}</span>}
                  {endCol && <span className="shrink-0">{cell(endCol, r)}</span>}
                </div>
                {metaCols.length > 0 && (
                  <dl className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-fg-secondary">
                    {metaCols.map((c) => {
                      const v = c.mobileRender ? c.mobileRender(r) : cell(c, r);
                      if (v === null || v === undefined || v === '') return null;
                      return (
                        <div key={c.key} className="flex min-w-0 items-center gap-1">
                          {!c.mobileBare && typeof c.header === 'string' && <dt className="text-fg-muted">{c.header}</dt>}
                          <dd className="min-w-0">{v}</dd>
                        </div>
                      );
                    })}
                  </dl>
                )}
              </div>
              {rowActions && <div className="shrink-0" onClick={(e) => e.stopPropagation()}>{rowActions(r)}</div>}
            </li>
          );
        })}
      </ul>
      <table aria-busy={loading ? true : undefined} className="hidden w-full border-collapse text-table md:table">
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
                    {cell(c, r)}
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

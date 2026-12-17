import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { ChevronDownIcon, PlusIcon, TrashIcon } from '../../icons';

export interface LineColumn<R> {
  key: keyof R & string;
  label: string;
  /** text: free text. number / money: right-aligned figures. select: a native picker. computed: read-only (Amount = Qty × Rate). */
  type?: 'text' | 'number' | 'money' | 'select' | 'computed';
  options?: { value: string; label: string }[];
  /** CSS width ("40%", "96px"). The first text column takes the rest. */
  width?: string;
  placeholder?: string;
  /** For computed columns. */
  compute?: (row: R) => ReactNode;
}

export interface LineItemsProps<R extends { id: string }> {
  columns: LineColumn<R>[];
  rows: R[];
  onChange: (rows: R[]) => void;
  /** Makes a new empty row. */
  newRow: () => R;
  addLabel?: string;
  /** Subtotal, tax, discount, total: shown right-aligned under the lines. The last one is bold. */
  totals?: { label: ReactNode; value: ReactNode }[];
  /** Read-only, for the record's view mode and its PDF-like preview. */
  readOnly?: boolean;
  className?: string;
}

const money = (n: unknown) => (typeof n === 'number' ? n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '');

/**
 * Editable rows of a document: invoice and bill lines, journal entries, requisition items, expense
 * claim lines. Cells look like text until hovered or focused. Totals sit under the lines on the right.
 */
export function LineItems<R extends { id: string }>({ columns, rows, onChange, newRow, addLabel = 'Add line', totals, readOnly, className }: LineItemsProps<R>) {
  const set = (id: string, key: string, v: unknown) => onChange(rows.map((r) => (r.id === id ? { ...r, [key]: v } : r)));
  const cell = 'h-control-sm w-full rounded-md border border-transparent bg-transparent px-2 text-table text-fg outline-hidden transition-colors placeholder:text-fg-faint hover:border-line focus:border-brand focus:bg-surface focus:shadow-focus';
  const right = (c: LineColumn<R>) => c.type === 'number' || c.type === 'money' || c.type === 'computed';
  return (
    <div className={cx('flex flex-col', className)}>
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-surface-page">
              <th className="w-8 px-2 py-2 text-left text-caption font-medium text-fg-muted">#</th>
              {columns.map((c) => (
                <th key={c.key} style={{ width: c.width }} className={cx('px-3.5 py-2 text-caption font-medium text-fg-muted', right(c) ? 'text-right' : 'text-left')}>{c.label}</th>
              ))}
              {!readOnly && <th className="w-10" aria-label="Remove" />}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id} className="group border-t border-line-subtle">
                <td className="px-2 py-1 text-table tabular-nums text-fg-faint">{i + 1}</td>
                {columns.map((c) => {
                  const v = (r as Record<string, unknown>)[c.key];
                  if (c.type === 'computed' || readOnly) {
                    const shown = c.type === 'computed' ? c.compute?.(r) : c.type === 'money' ? money(v) : c.type === 'select' ? c.options?.find((o) => o.value === v)?.label : String(v ?? '');
                    return <td key={c.key} className={cx('px-3.5 py-2 text-table', right(c) ? 'text-right font-medium tabular-nums text-fg' : 'text-fg-secondary')}>{shown}</td>;
                  }
                  return (
                    <td key={c.key} className="px-1.5 py-1">
                      {c.type === 'select' ? (
                        <div className="relative">
                          <select value={String(v ?? '')} onChange={(e) => set(r.id, c.key, e.target.value)} aria-label={`${c.label}, line ${i + 1}`} className={cx(cell, 'appearance-none truncate pr-6', !v && 'text-fg-faint')}>
                            <option value="">{c.placeholder ?? 'Select'}</option>
                            {c.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                          </select>
                          <span className="pointer-events-none absolute right-2 top-1/2 size-icon-xs -translate-y-1/2 text-fg-muted"><ChevronDownIcon /></span>
                        </div>
                      ) : (
                        <input
                          value={c.type === 'money' || c.type === 'number' ? (v === undefined ? '' : String(v)) : String(v ?? '')}
                          inputMode={c.type === 'text' || !c.type ? undefined : 'decimal'}
                          placeholder={c.placeholder}
                          aria-label={`${c.label}, line ${i + 1}`}
                          onChange={(e) => {
                            if (c.type === 'money' || c.type === 'number') {
                              const raw = e.target.value.replace(/[^0-9.]/g, '');
                              set(r.id, c.key, raw === '' ? undefined : Number(raw));
                            } else set(r.id, c.key, e.target.value);
                          }}
                          className={cx(cell, right(c) && 'text-right tabular-nums')}
                        />
                      )}
                    </td>
                  );
                })}
                {!readOnly && (
                  <td className="px-1 py-1 text-center">
                    <button type="button" aria-label={`Remove line ${i + 1}`} disabled={rows.length === 1} onClick={() => onChange(rows.filter((x) => x.id !== r.id))} className="flex size-control-xs items-center justify-center rounded-md text-fg-faint opacity-0 hover:bg-danger-subtle hover:text-danger focus-visible:opacity-100 group-hover:opacity-100 disabled:hidden">
                      <span className="size-icon-sm"><TrashIcon /></span>
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {!readOnly && (
          <button type="button" onClick={() => onChange([...rows, newRow()])} className="flex w-full items-center gap-1.5 border-t border-line-subtle px-3.5 py-2 text-sm font-medium text-brand hover:bg-surface-hover">
            <span className="size-icon-sm"><PlusIcon /></span>{addLabel}
          </button>
        )}
      </div>
      {totals && totals.length > 0 && (
        <dl className="ml-auto mt-3 flex w-full max-w-popover flex-col gap-1.5">
          {totals.map((t, i) => {
            const last = i === totals.length - 1;
            return (
              <div key={i} className={cx('flex items-center justify-between gap-4', last && 'mt-1 border-t border-line pt-2.5')}>
                <dt className={cx(last ? 'text-base font-semibold text-fg' : 'text-base text-fg-muted')}>{t.label}</dt>
                <dd className={cx('tabular-nums', last ? 'text-lg font-semibold text-fg' : 'text-base font-medium text-fg')}>{t.value}</dd>
              </div>
            );
          })}
        </dl>
      )}
    </div>
  );
}

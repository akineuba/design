import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange?: (page: number) => void;
  /** Noun for the count: "Showing 1–10 of 48 invoices". */
  noun?: string;
  className?: string;
}

/** Table footer: "Showing x–y of n" on the left, Previous / Next on the right. */
export function Pagination({ page, pageSize, total, onPageChange, noun = 'results', className }: PaginationProps) {
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const last = Math.max(1, Math.ceil(total / pageSize));
  return (
    <div className={cx('flex items-center justify-between gap-3 border-t border-line px-3.5 py-2.5', className)}>
      <p className="text-sm text-fg-muted">
        Showing <span className="font-medium text-fg">{from}–{to}</span> of <span className="font-medium text-fg">{total}</span> {noun}
      </p>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onPageChange?.(page - 1)}>Previous</Button>
        <Button variant="secondary" size="sm" disabled={page >= last} onClick={() => onPageChange?.(page + 1)}>Next</Button>
      </div>
    </div>
  );
}

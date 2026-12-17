import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface ListItemProps {
  /** Avatar, IconBadge or a date block. */
  leading?: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Value, StatusPill or a small button. */
  trailing?: ReactNode;
  /** Second trailing line (date under an amount). */
  trailingMeta?: ReactNode;
  onClick?: () => void;
  className?: string;
}

/** One row in a card list (upcoming payments, who's out, top customers). Rows are divided by 1px lines. */
export function ListItem({ leading, title, subtitle, trailing, trailingMeta, onClick, className }: ListItemProps) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cx('flex w-full items-center gap-2.5 py-2 text-left', onClick && 'rounded-md hover:bg-surface-hover', className)}
    >
      {leading}
      <div className="min-w-0 flex-1">
        <p className="truncate text-table font-medium text-fg">{title}</p>
        {subtitle && <p className="truncate text-caption text-fg-muted">{subtitle}</p>}
      </div>
      {(trailing || trailingMeta) && (
        <div className="flex shrink-0 flex-col items-end">
          {typeof trailing === 'string' ? <span className="text-table font-semibold text-fg tabular-nums">{trailing}</span> : trailing}
          {trailingMeta && <span className="text-caption text-fg-muted">{trailingMeta}</span>}
        </div>
      )}
    </Tag>
  );
}

/** Wraps ListItems with dividers. */
export function List({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('flex flex-col divide-y divide-line-subtle', className)}>{children}</div>;
}

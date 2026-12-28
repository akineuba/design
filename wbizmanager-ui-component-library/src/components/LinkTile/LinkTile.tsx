import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { IconBadge } from '../IconBadge/IconBadge';
import { ChevronRightIcon } from '../../icons';

export interface LinkTileProps {
  /** Icon from src/icons. Always shown in a blue IconBadge. */
  icon: ReactNode;
  title: ReactNode;
  /** One line on what's inside ("Job postings, candidates and offer letters"). */
  description?: ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
}

/** A card-sized link to another page or module, for hub pages that list where to go next. */
export function LinkTile({ icon, title, description, href, onClick, className }: LinkTileProps) {
  const body = (
    <>
      <IconBadge icon={icon} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-table font-semibold text-fg">{title}</span>
        {description && <span className="mt-0.5 block text-caption text-fg-muted">{description}</span>}
      </span>
      <span className="size-icon-sm shrink-0 self-center text-fg-faint transition-colors duration-fast group-hover:text-brand" aria-hidden><ChevronRightIcon /></span>
    </>
  );
  const cls = cx('group flex h-full w-full items-start gap-3 rounded-xl border border-line bg-surface p-3.5 text-left transition-colors duration-fast hover:border-brand focus-visible:border-brand', className);
  return href ? <a href={href} onClick={onClick && ((e) => { e.preventDefault(); onClick(); })} className={cls}>{body}</a> : <button type="button" onClick={onClick} className={cls}>{body}</button>;
}

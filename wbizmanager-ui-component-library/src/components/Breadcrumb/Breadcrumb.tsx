import { cx } from '../../utils/cx';
import { ChevronRightIcon } from '../../icons';

export interface Crumb {
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface BreadcrumbProps {
  /** Module › page › record. The last item is the current page. */
  items: Crumb[];
  className?: string;
}

/** Where the page sits in the menu. Lives in the TopBar; pages don't repeat it. */
export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={cx('min-w-0', className)}>
      <ol className="flex items-center gap-1.5 text-base">
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return (
            <li key={i} className="flex min-w-0 items-center gap-1.5">
              {i > 0 && <span className="size-icon-sm shrink-0 text-fg-faint" aria-hidden><ChevronRightIcon /></span>}
              {last ? (
                <span aria-current="page" className="truncate font-medium text-fg">{c.label}</span>
              ) : (
                <a href={c.href ?? '#'} onClick={c.onClick} className="truncate text-fg-muted hover:text-fg">{c.label}</a>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

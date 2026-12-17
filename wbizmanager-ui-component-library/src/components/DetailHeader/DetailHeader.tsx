import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { ArrowLeftIcon } from '../../icons';

export interface DetailHeaderProps {
  /** Back link to the list the record came from ("Employees", "Invoices"). */
  back?: { label: string; href?: string; onClick?: () => void };
  /** Avatar for people, IconBadge for documents and accounts. */
  leading?: ReactNode;
  title: ReactNode;
  /** StatusPill shown beside the title. */
  status?: ReactNode;
  /** Short facts in one line, separated by dots: ID, role, department, dates. */
  meta?: ReactNode[];
  /** Record actions, primary last. Cancel-type actions are red. */
  actions?: ReactNode;
  className?: string;
}

/**
 * Header for a single record (employee, invoice, customer). Card-free: it sits on the page
 * background, and the record's PageTabs sit directly under it.
 */
export function DetailHeader({ back, leading, title, status, meta, actions, className }: DetailHeaderProps) {
  return (
    <header className={cx('flex flex-col gap-3', className)}>
      {back && (
        <a href={back.href ?? '#'} onClick={back.onClick && ((e) => { e.preventDefault(); back.onClick?.(); })} className="inline-flex w-fit items-center gap-1 text-sm font-medium text-fg-muted hover:text-fg">
          <span className="size-icon-sm"><ArrowLeftIcon /></span>
          {back.label}
        </a>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3.5">
          {leading}
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-heading tracking-tight text-fg">{title}</h1>
              {status}
            </div>
            {meta && meta.length > 0 && (
              <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-fg-muted">
                {meta.map((m, i) => (
                  <span key={i} className="inline-flex items-center gap-2">
                    {i > 0 && <span className="size-1 rounded-full bg-fg-faint" aria-hidden />}
                    {m}
                  </span>
                ))}
              </p>
            )}
          </div>
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 md:shrink-0">{actions}</div>}
      </div>
    </header>
  );
}

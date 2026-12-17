import type { HTMLAttributes, ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface CardProps extends Omit<HTMLAttributes<HTMLElement>, 'title'> {
  /** Card title, 13.5px semibold. Leave out for cards that are pure content (tables use TableCard). */
  title?: ReactNode;
  /** One line under the title: period, unit or source ("Last 6 months", "₦, millions"). */
  caption?: ReactNode;
  /**
   * Right side of the header: at most one control (a 28px Select for the period, a "View all" link,
   * or a small button). Never tabs.
   */
  actions?: ReactNode;
  /** Footer row pinned to the bottom (a link or summary line). */
  footer?: ReactNode;
  /** none: the body touches the edges (lists with their own dividers, charts that bleed). */
  padding?: 'default' | 'none';
  as?: 'section' | 'div' | 'article';
}

/**
 * White surface with a 1px border and 12px radius. Fills the height of its grid cell so cards in
 * one row line up; the body grows and the footer sits at the bottom.
 */
export function Card({ title, caption, actions, footer, padding = 'default', as: Tag = 'section', className, children, ...rest }: CardProps) {
  const pad = padding === 'default';
  return (
    <Tag className={cx('flex h-full min-w-0 flex-col rounded-xl border border-line bg-surface', className)} {...rest}>
      {(title || actions) && (
        <header className={cx('flex min-h-control-sm items-start justify-between gap-3', pad ? 'px-3.5 pt-3.5' : 'px-3.5 py-3 border-b border-line-subtle')}>
          <div className="min-w-0">
            {title && <h3 className="truncate text-title font-semibold text-fg">{title}</h3>}
            {caption && <p className="mt-0.5 truncate text-caption text-fg-muted">{caption}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cx('flex min-h-0 flex-1 flex-col', pad && (title || actions ? 'px-3.5 pb-3.5 pt-3' : 'p-3.5'))}>{children}</div>
      {footer && <footer className="mt-auto border-t border-line-subtle px-3.5 py-2.5 text-sm text-fg-muted">{footer}</footer>}
    </Tag>
  );
}

/** Text link styled for card headers and footers ("View all"). */
export function CardLink({ children, href = '#', onClick }: { children: ReactNode; href?: string; onClick?: () => void }) {
  return (
    <a href={href} onClick={onClick && ((e) => { e.preventDefault(); onClick(); })} className="inline-flex h-control-sm items-center text-sm font-medium text-brand hover:text-brand-hover">
      {children}
    </a>
  );
}

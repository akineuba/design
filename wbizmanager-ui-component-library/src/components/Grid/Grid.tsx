import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useFirstVisit } from '../../utils/useFirstVisit';

/**
 * Column presets. Every card in a row stretches to the row's height, so bottoms line up.
 * 2 / 3 / 4: equal columns (stat cards, chart pairs). main-side: 1.6fr / 1fr (detail pages, a chart
 * with a list). side-main: the mirror. 2-1: 2fr / 1fr (wide chart with a summary).
 */
export type GridCols = '1' | '2' | '3' | '4' | 'main-side' | 'side-main' | '2-1';

const cols: Record<GridCols, string> = {
  '1': 'grid-cols-1',
  '2': 'grid-cols-1 md:grid-cols-2',
  '3': 'grid-cols-1 md:grid-cols-3',
  '4': 'grid-cols-2 lg:grid-cols-4',
  'main-side': 'grid-cols-1 lg:grid-cols-[1.6fr_1fr]',
  'side-main': 'grid-cols-1 lg:grid-cols-[1fr_1.6fr]',
  '2-1': 'grid-cols-1 lg:grid-cols-[2fr_1fr]',
};

export interface GridProps {
  cols?: GridCols;
  children: ReactNode;
  className?: string;
}

/** The only way to place cards side by side: equal-height rows, aligned column edges, 12px gaps. */
export function Grid({ cols: c = '2', children, className }: GridProps) {
  return <div className={cx('wbiz-grid grid items-stretch gap-3', cols[c], className)}>{children}</div>;
}

/** A vertical stack of cards inside one grid column (keeps the column's total height equal to its neighbour). */
export function Stack({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('flex min-w-0 flex-col gap-3 [&>*]:h-auto [&>*]:flex-1', className)}>{children}</div>;
}

export interface PageProps {
  children: ReactNode;
  /**
   * The page's id (a menu id such as "sales/invoices"). The first time a page is opened in a
   * session its sections and cards fade up in reading order and its charts and meters draw in;
   * later visits show it at rest. Leave it out for no entrance.
   */
  entrance?: string;
  className?: string;
}

/** Page body: 20px / 24px padding and 12px between sections. */
export function Page({ children, entrance, className }: PageProps) {
  const first = useFirstVisit(entrance);
  return <div data-entrance={first || undefined} className={cx('flex flex-col gap-3 px-4 py-4 md:px-6 md:py-5', className)}>{children}</div>;
}

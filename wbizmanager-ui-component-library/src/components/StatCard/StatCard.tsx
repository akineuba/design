import type React from 'react';
import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import type { Tone } from '../../utils/tones';
import { IconBadge } from '../IconBadge/IconBadge';
import { TrendDownIcon, TrendUpIcon } from '../../icons';

export interface StatTrend {
  /** Shown as given, e.g. "4.2%". */
  value: string;
  direction: 'up' | 'down';
  /** Whether this direction is good news. Defaults to up = good. Costs going down are good: set `good="down"`. */
  good?: 'up' | 'down';
  /** Comparison period: "vs last month". */
  label?: string;
}

export interface StatCardProps {
  icon: ReactNode;
  /** Tone of the topic: pay/brand, money in/green, due/amber, overdue/rose, leave/sky, headcount/violet. */
  tone?: Tone;
  /** What and when: "Net pay · October". */
  label: ReactNode;
  /** Shortened figure: "₦15.2M", "248". */
  value: ReactNode;
  trend?: StatTrend;
  /** Context line when there is no trend: "12 due this week". */
  context?: ReactNode;
  /** Mini bar spark (6–12 values). The last bar is blue. */
  spark?: number[];
  /** Makes the whole card a link to the page behind the number. */
  href?: string;
  /** Opens the list or page behind the number (in-app navigation). Makes the card a link like `href`. */
  onClick?: () => void;
  className?: string;
}

/**
 * A headline number on a dashboard or overview. Use 3 or 4 in a row (Grid cols 3 or 4), never on
 * list pages (use SummaryStrip) and never on detail pages (use a summary Card).
 */
export function StatCard({ icon, tone = 'brand', label, value, trend, context, spark, href, onClick, className }: StatCardProps) {
  const good = trend && trend.direction === (trend.good ?? 'up');
  const link = Boolean(href || onClick);
  const Tag = link ? 'a' : 'div';
  const max = spark ? Math.max(...spark, 1) : 1;
  return (
    <Tag
      href={link ? (href ?? '#') : undefined}
      onClick={onClick ? (e: React.MouseEvent) => { e.preventDefault(); onClick(); } : undefined}
      className={cx(
        'flex h-full min-w-0 flex-col gap-2.5 rounded-xl border border-line bg-surface p-3.5',
        link && 'cursor-pointer transition-colors hover:border-line-strong focus-visible:outline-hidden focus-visible:shadow-focus',
        className,
      )}
    >
      <div className="flex items-center gap-2">
        <IconBadge icon={icon} tone={tone} />
        <span className="truncate text-sm font-medium text-fg-muted">{label}</span>
      </div>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <div className="text-xl font-heading tracking-tight text-fg tabular-nums">{value}</div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-caption text-fg-muted">
            {trend && (
              <span className={cx('inline-flex items-center gap-0.5 rounded-full px-1.5 py-px font-semibold', good ? 'bg-green-bg text-green-ink' : 'bg-rose-bg text-rose-ink')}>
                <span className="size-icon-xs">{trend.direction === 'up' ? <TrendUpIcon /> : <TrendDownIcon />}</span>
                {trend.value}
              </span>
            )}
            {trend?.label}
            {!trend && context}
          </div>
        </div>
        {spark && (
          <div className="flex h-spark shrink-0 items-end gap-0.5" aria-hidden>
            {spark.map((v, i) => (
              <span key={i} className={cx('wbiz-grow-y w-1 rounded-sm', i === spark.length - 1 ? 'bg-brand' : 'bg-chart-3')} style={{ height: `${Math.max(12, (v / max) * 100)}%`, ['--wbiz-i' as string]: i }} />
            ))}
          </div>
        )}
      </div>
    </Tag>
  );
}

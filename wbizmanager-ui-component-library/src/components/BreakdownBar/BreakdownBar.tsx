import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { chartVar, type ChartColor } from '../../utils/tones';
import { Legend } from '../Legend/Legend';

export interface BreakdownSegment {
  label: ReactNode;
  value: number;
  color: ChartColor | 'brand';
  /** Shown in the legend; defaults to the share. */
  display?: ReactNode;
}

export interface BreakdownBarProps {
  segments: BreakdownSegment[];
  /** inline legend under the bar, stacked legend (rows with values), or none. */
  legend?: 'inline' | 'stacked' | 'none';
  className?: string;
}

/** One bar split into shares of a whole (paid / due / overdue; headcount by department). */
export function BreakdownBar({ segments, legend = 'inline', className }: BreakdownBarProps) {
  const total = segments.reduce((s, x) => s + x.value, 0) || 1;
  return (
    <div className={cx('flex flex-col gap-2', className)}>
      <div className="flex h-2 gap-0.5 overflow-hidden rounded-full" role="img" aria-label="Breakdown">
        {segments.map((s, i) => (
          <span key={i} style={{ width: `${(s.value / total) * 100}%`, background: chartVar(s.color), ['--wbiz-i' as string]: i }} className="wbiz-grow-x h-full transition-[width] duration-slow ease-out first:rounded-l-full last:rounded-r-full" />
        ))}
      </div>
      {legend !== 'none' && (
        <Legend layout={legend} items={segments.map((s) => ({ label: s.label, color: s.color, value: s.display ?? `${Math.round((s.value / total) * 100)}%` }))} />
      )}
    </div>
  );
}

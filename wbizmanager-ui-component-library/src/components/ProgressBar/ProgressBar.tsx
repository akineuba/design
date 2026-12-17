import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { toneFill, type Tone } from '../../utils/tones';

export interface ProgressBarProps {
  value: number;
  max?: number;
  /** brand for neutral progress; a pastel tone when the bar speaks to a topic (leave = sky). */
  tone?: Tone;
  /** Left label above the bar: "Annual leave". */
  label?: ReactNode;
  /** Right label above the bar: "12 of 20 days". */
  meta?: ReactNode;
  className?: string;
}

/** 6px bar on the panel track: leave balances, budget used, goal progress. */
export function ProgressBar({ value, max = 100, tone = 'brand', label, meta, className }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      {(label || meta) && (
        <div className="flex items-baseline justify-between gap-2 text-sm">
          <span className="truncate font-medium text-fg">{label}</span>
          <span className="shrink-0 text-fg-muted tabular-nums">{meta}</span>
        </div>
      )}
      <div className="h-progress overflow-hidden rounded-full bg-surface-panel" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
        <div className={cx('wbiz-grow-x h-full rounded-full transition-[width] duration-slow ease-out', toneFill[tone])} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

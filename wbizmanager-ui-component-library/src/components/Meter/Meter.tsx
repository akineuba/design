import { cx } from '../../utils/cx';
import type { Tone } from '../../utils/tones';

export type MeterStatus = 'good' | 'warning' | 'critical';

export interface MeterProps {
  value: number;
  max?: number;
  /**
   * gauge: half-circle with the figure inside. For a rate or score per row (attendance, utilisation,
   * on-time delivery) where the number is the point.
   * bar: a short horizontal bar with the figure beside it. For progress towards a total (budget
   * used, onboarding done, stock level) and in narrow columns.
   */
  variant?: 'gauge' | 'bar';
  /**
   * up (default): higher is better (attendance, completion). down: lower is better (budget used,
   * absence, overdue share). Decides which end turns amber and rose.
   */
  direction?: 'up' | 'down';
  /** Percentages where the colour changes. Default: amber below 85, rose below 60 (mirrored for down). */
  thresholds?: { warning: number; critical: number };
  /** Fixed colour instead of the thresholds: brand for neutral progress, or a topic tone. */
  tone?: Tone;
  /** Text inside or beside the meter. Defaults to the rounded percentage. */
  label?: string;
  /** Accessible name: "Attendance". */
  'aria-label'?: string;
  className?: string;
}

const stroke: Record<Tone, string> = {
  brand: 'stroke-brand', green: 'stroke-green-fill', amber: 'stroke-amber-fill', rose: 'stroke-rose-fill',
  violet: 'stroke-violet-fill', sky: 'stroke-sky-fill', grey: 'stroke-grey-fill',
};
const fill: Record<Tone, string> = {
  brand: 'bg-brand', green: 'bg-green-fill', amber: 'bg-amber-fill', rose: 'bg-rose-fill',
  violet: 'bg-violet-fill', sky: 'bg-sky-fill', grey: 'bg-grey-fill',
};

/** Works out good / warning / critical from a percentage. Exported for pills or text that should agree with a meter. */
export function meterStatus(pct: number, direction: 'up' | 'down' = 'up', t = { warning: 85, critical: 60 }): MeterStatus {
  if (direction === 'up') return pct >= t.warning ? 'good' : pct >= t.critical ? 'warning' : 'critical';
  const w = 100 - t.warning, c = 100 - t.critical;
  return pct <= w ? 'good' : pct <= c ? 'warning' : 'critical';
}
const statusTone: Record<MeterStatus, Tone> = { good: 'brand', warning: 'amber', critical: 'rose' };

/**
 * A percentage at a glance inside table rows and cards. Good values are wBiz blue; values past a
 * threshold turn soft amber, then soft rose. Same props for both looks, so a column can switch
 * between gauge and bar without other changes.
 */
export function Meter({ value, max = 100, variant = 'gauge', direction = 'up', thresholds, tone, label, className, 'aria-label': ariaLabel }: MeterProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const t = tone ?? statusTone[meterStatus(pct, direction, thresholds)];
  const text = label ?? `${Math.round(pct)}%`;
  const a11y = { role: 'meter' as const, 'aria-valuenow': value, 'aria-valuemin': 0, 'aria-valuemax': max, 'aria-valuetext': text, 'aria-label': ariaLabel };

  if (variant === 'bar') {
    return (
      <div className={cx('flex w-full max-w-col-sm items-center gap-2', className)} {...a11y}>
        <div className="h-progress min-w-0 flex-1 overflow-hidden rounded-full bg-surface-panel">
          <div className={cx('wbiz-grow-x h-full rounded-full transition-[width] duration-slow ease-out', fill[t])} style={{ width: `${pct}%` }} />
        </div>
        <span className="w-9 shrink-0 text-right text-sm font-medium tabular-nums text-fg">{text}</span>
      </div>
    );
  }

  // Half circle: radius 22 in a 52 × 30 box; the arc length is π·r.
  const r = 22, len = Math.PI * r;
  return (
    <div className={cx('relative inline-flex h-[30px] w-[52px] shrink-0', className)} {...a11y}>
      <svg viewBox="0 0 52 30" className="absolute inset-0 overflow-visible" aria-hidden>
        <path d="M4 27 A22 22 0 0 1 48 27" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-line" />
        <path d="M4 27 A22 22 0 0 1 48 27" fill="none" strokeWidth="4" strokeLinecap="round" className={cx('wbiz-sweep transition-[stroke-dashoffset] duration-slow ease-out', stroke[t])} style={{ ['--wbiz-sweep-from' as string]: len }} strokeDasharray={len} strokeDashoffset={len * (1 - pct / 100)} />
      </svg>
      <span className="absolute inset-x-0 bottom-0 text-center text-xs font-semibold tabular-nums text-fg">{text}</span>
    </div>
  );
}

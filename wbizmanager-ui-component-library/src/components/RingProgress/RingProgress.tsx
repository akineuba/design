import { useId, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface RingProgressProps {
  value: number;
  max?: number;
  /** md 96px for cards beside other content, lg 136px when the ring is the card's main figure. */
  size?: 'md' | 'lg';
  /** Text in the middle. Defaults to the rounded percentage. */
  label?: ReactNode;
  /** Small icon in a white badge on top of the ring (a clock for hours, a tick for tasks). */
  icon?: ReactNode;
  /** Accessible name: "Hours checked in today". */
  'aria-label'?: string;
  className?: string;
}

const dims = { md: { box: 96, stroke: 8, text: 'text-lg' }, lg: { box: 136, stroke: 11, text: 'text-2xl' } };

/**
 * A single progress figure as a full ring in wBiz blue: hours checked in vs expected, a target
 * reached. Pair it with a figure and a caption beside it. For a rate inside a table row use Meter.
 */
export function RingProgress({ value, max = 100, size = 'md', label, icon, className, 'aria-label': ariaLabel }: RingProgressProps) {
  const gid = useId().replace(/:/g, '');
  const pct = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0));
  const d = dims[size];
  const r = (d.box - d.stroke) / 2;
  const len = 2 * Math.PI * r;
  return (
    <div
      role="meter"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={ariaLabel}
      className={cx('relative inline-flex shrink-0 items-center justify-center', className)}
      style={{ width: d.box, height: d.box }}
    >
      <svg viewBox={`0 0 ${d.box} ${d.box}`} className="absolute inset-0 -rotate-90" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="var(--wbiz-color-brand)" />
            <stop offset="100%" stopColor="color-mix(in srgb, var(--wbiz-color-brand) 55%, white)" />
          </linearGradient>
        </defs>
        <circle cx={d.box / 2} cy={d.box / 2} r={r} fill="none" strokeWidth={d.stroke} className="stroke-brand-subtle" />
        <circle
          cx={d.box / 2}
          cy={d.box / 2}
          r={r}
          fill="none"
          stroke={`url(#${gid})`}
          strokeWidth={d.stroke}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - pct / 100)}
          className="wbiz-sweep transition-[stroke-dashoffset] duration-slow ease-out"
          style={{ ['--wbiz-sweep-from' as string]: len }}
        />
      </svg>
      {icon && (
        <span className="absolute -top-2 left-1/2 flex size-badge -translate-x-1/2 items-center justify-center rounded-full border border-line-subtle bg-surface text-brand shadow-xs" aria-hidden>
          <span className="size-icon-sm">{icon}</span>
        </span>
      )}
      <span className={cx('relative font-semibold tabular-nums tracking-tight text-fg', d.text)}>{label ?? `${Math.round(pct)}%`}</span>
    </div>
  );
}

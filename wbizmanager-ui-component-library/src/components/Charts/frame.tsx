import { useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export type ChartHeight = 'sm' | 'md' | 'lg';
export const heightClass: Record<ChartHeight, string> = { sm: 'h-chart-sm', md: 'h-chart', lg: 'h-chart-lg' };

/** Rounds a max up to a tidy axis value. */
export function niceMax(v: number) {
  if (v <= 0) return 0;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

export interface Scale {
  min: number;
  max: number;
  ticks: number[];
  /** 0–100 from the bottom. */
  pct: (v: number) => number;
}

export function makeScale(values: number[], ticks = 4): Scale {
  const hi = niceMax(Math.max(0, ...values));
  const lo = -niceMax(-Math.min(0, ...values));
  const span = hi - lo || 1;
  const step = span / ticks;
  return { min: lo, max: hi, ticks: Array.from({ length: ticks + 1 }, (_, i) => lo + step * i), pct: (v) => ((v - lo) / span) * 100 };
}

export interface FrameProps {
  categories: string[];
  scale: Scale;
  format: (v: number) => string;
  height: ChartHeight;
  /** Renders the plot for the hovered category (or null). */
  children: (hover: number | null) => ReactNode;
  /** Tooltip rows for a category. */
  tooltip: (i: number) => ReactNode;
}

/** Shared axes, grid lines, category labels and hover tooltip for bar and line charts. */
export function ChartFrame({ categories, scale, format, height, children, tooltip }: FrameProps) {
  const [hover, setHover] = useState<number | null>(null);
  const n = categories.length;
  return (
    <div className="flex w-full flex-col gap-1.5">
      <div className={cx('flex w-full gap-2', heightClass[height])}>
        <div className="relative w-8 shrink-0 text-right text-2xs text-fg-faint tabular-nums" aria-hidden>
          {scale.ticks.map((t) => (
            <span key={t} className="absolute right-0 leading-none" style={{ bottom: `calc(${scale.pct(t)}% - 0.35em)` }}>{format(t)}</span>
          ))}
        </div>
        <div className="relative flex-1" onMouseLeave={() => setHover(null)}>
          {scale.ticks.map((t) => (
            <span key={t} className={cx('absolute inset-x-0 h-px', t === 0 && scale.min < 0 ? 'bg-line' : 'bg-chart-grid')} style={{ bottom: `${scale.pct(t)}%` }} aria-hidden />
          ))}
          {children(hover)}
          <div className="absolute inset-0 flex">
            {categories.map((c, i) => (
              <div key={c + i} className="relative flex-1" onMouseEnter={() => setHover(i)}>
                {hover === i && (
                  <div className={cx('pointer-events-none absolute top-0 z-10 w-max rounded-lg border border-line bg-surface px-2.5 py-2 text-sm shadow-md', i > n / 2 ? 'right-1/2' : 'left-1/2')}>
                    <p className="mb-1 font-semibold text-fg">{c}</p>
                    {tooltip(i)}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-2 text-2xs text-fg-faint" aria-hidden>
        <span className="w-8 shrink-0" />
        <div className="flex flex-1">
          {categories.map((c, i) => <span key={c + i} className="flex-1 truncate text-center">{c}</span>)}
        </div>
      </div>
    </div>
  );
}

export function TooltipRow({ color, label, value }: { color: string; label: ReactNode; value: ReactNode }) {
  return (
    <p className="flex items-center justify-between gap-4 text-fg-muted">
      <span className="flex items-center gap-1.5"><span className="size-2 rounded-sm" style={{ background: color }} />{label}</span>
      <span className="font-medium text-fg tabular-nums">{value}</span>
    </p>
  );
}

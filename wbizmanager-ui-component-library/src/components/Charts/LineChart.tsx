import { useId } from 'react';
import { cx } from '../../utils/cx';
import { chartVar, compact, type ChartColor } from '../../utils/tones';
import { ChartFrame, TooltipRow, makeScale, type ChartHeight } from './frame';

export interface LineSeries {
  name: string;
  values: number[];
  color?: ChartColor | 'brand';
  /** Dashed line for targets, forecasts and last-period comparisons. */
  dashed?: boolean;
}

export interface LineChartProps {
  categories: string[];
  /** 1–3 lines. The first is the main one (blue, with an area fill when `area` is on). */
  series: LineSeries[];
  /** Soft blue fill under the first line (revenue, cash balance). */
  area?: boolean;
  height?: ChartHeight;
  format?: (v: number) => string;
  className?: string;
}

/** Trend over time (revenue, balance, headcount). For parts of a total use a stacked BarChart. */
export function LineChart({ categories, series, area = true, height = 'md', format = (v) => compact(v), className }: LineChartProps) {
  const gid = useId().replace(/:/g, '');
  const scale = makeScale(series.flatMap((s) => s.values));
  const n = categories.length;
  const x = (i: number) => ((i + 0.5) / n) * 100;
  const y = (v: number) => 100 - scale.pct(v);
  return (
    <div className={cx('w-full', className)}>
      <ChartFrame
        categories={categories}
        scale={scale}
        format={format}
        height={height}
        tooltip={(i) => series.map((s) => <TooltipRow key={s.name} color={chartVar(s.color ?? 'brand')} label={s.name} value={format(s.values[i] ?? 0)} />)}
      >
        {(hover) => (
          <>
            <svg className="wbiz-reveal-x absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--wbiz-color-brand)" stopOpacity="0.16" />
                  <stop offset="100%" stopColor="var(--wbiz-color-brand)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {area && series[0] && (
                <polygon fill={`url(#${gid})`} points={`${x(0)},${y(scale.min)} ${series[0].values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} ${x(series[0].values.length - 1)},${y(scale.min)}`} />
              )}
              {series.map((s) => (
                <polyline key={s.name} fill="none" stroke={chartVar(s.color ?? 'brand')} strokeWidth="2" strokeDasharray={s.dashed ? '4 4' : undefined} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ')} />
              ))}
            </svg>
            {hover !== null && (
              <>
                <span className="absolute inset-y-0 w-px bg-line" style={{ left: `${x(hover)}%` }} aria-hidden />
                {series.map((s) => (
                  <span key={s.name} className="absolute size-2 -translate-x-1/2 translate-y-1/2 rounded-full border-2 bg-surface" style={{ left: `${x(hover)}%`, bottom: `${scale.pct(s.values[hover] ?? 0)}%`, borderColor: chartVar(s.color ?? 'brand') }} aria-hidden />
                ))}
              </>
            )}
          </>
        )}
      </ChartFrame>
    </div>
  );
}

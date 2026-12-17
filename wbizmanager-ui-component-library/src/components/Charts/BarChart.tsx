import { cx } from '../../utils/cx';
import { chartVar, compact, type ChartColor } from '../../utils/tones';
import { ChartFrame, TooltipRow, makeScale, type ChartHeight } from './frame';

export interface BarSeries {
  name: string;
  values: number[];
  /** chart-1 (blue) for the main series, lighter blues next; pastel tones when the series has a meaning (inflow green, outflow rose). */
  color: ChartColor | 'brand';
}

export interface BarChartProps {
  categories: string[];
  series: BarSeries[];
  /** stacked: parts of one total per category (payroll cost = net + tax + pension). grouped: side-by-side comparison (inflow vs outflow). */
  mode?: 'stacked' | 'grouped';
  /** Optional line drawn over the bars (net cash flow). */
  line?: { name: string; values: number[]; color?: ChartColor | 'brand' };
  height?: ChartHeight;
  /** Axis and tooltip format. Defaults to short numbers (12K, 1.2M). */
  format?: (v: number) => string;
  /** Category to emphasise (the current month): other categories fade slightly. */
  highlight?: number;
  className?: string;
}

/** Bar chart for amounts over time. Pair with a Legend in the card header or footer. */
export function BarChart({ categories, series, mode = 'stacked', line, height = 'md', format = (v) => compact(v), highlight, className }: BarChartProps) {
  const totals = categories.map((_, i) => series.reduce((s, x) => s + Math.max(0, x.values[i] ?? 0), 0));
  const negs = categories.map((_, i) => series.reduce((s, x) => s + Math.min(0, x.values[i] ?? 0), 0));
  const all = mode === 'stacked' ? [...totals, ...negs] : series.flatMap((s) => s.values);
  const scale = makeScale([...all, ...(line?.values ?? [])]);
  const zero = scale.pct(0);
  const n = categories.length;
  const lineColor = chartVar(line?.color ?? 'brand');
  return (
    <div className={cx('w-full', className)}>
      <ChartFrame
        categories={categories}
        scale={scale}
        format={format}
        height={height}
        tooltip={(i) => (
          <>
            {series.map((s) => <TooltipRow key={s.name} color={chartVar(s.color)} label={s.name} value={format(s.values[i] ?? 0)} />)}
            {line && <TooltipRow color={lineColor} label={line.name} value={format(line.values[i] ?? 0)} />}
          </>
        )}
      >
        {(hover) => (
          <>
            <div className="absolute inset-0 flex">
              {categories.map((c, i) => {
                const faded = (highlight !== undefined && highlight !== i && hover === null) || (hover !== null && hover !== i);
                return (
                  <div key={c + i} className={cx('relative flex flex-1 justify-center gap-0.5 transition-opacity', faded && 'opacity-60')}>
                    {mode === 'stacked' ? (
                      <div className="wbiz-grow-y relative h-full w-1/2 max-w-6" style={{ transformOrigin: `center ${100 - zero}%`, ['--wbiz-i' as string]: i }}>
                        {(() => {
                          let up = 0;
                          let down = 0;
                          return series.map((s, si) => {
                            const v = s.values[i] ?? 0;
                            const base = v >= 0 ? up : down;
                            if (v >= 0) up += v; else down += v;
                            const a = scale.pct(base);
                            const b = scale.pct(base + v);
                            const top = si === series.length - 1 || series.slice(si + 1).every((x) => (x.values[i] ?? 0) === 0);
                            return <span key={s.name} className={cx('absolute inset-x-0', top && v > 0 && 'rounded-t-sm')} style={{ bottom: `${Math.min(a, b)}%`, height: `${Math.abs(b - a)}%`, background: chartVar(s.color) }} />;
                          });
                        })()}
                      </div>
                    ) : (
                      series.map((s) => {
                        const v = s.values[i] ?? 0;
                        const h = Math.abs(scale.pct(v) - zero);
                        return (
                          <div key={s.name} className="wbiz-grow-y relative h-full w-full max-w-3.5" style={{ transformOrigin: `center ${100 - zero}%`, ['--wbiz-i' as string]: i }}>
                            <span className={cx('absolute inset-x-0', v >= 0 ? 'rounded-t-sm' : 'rounded-b-sm')} style={{ bottom: `${v >= 0 ? zero : zero - h}%`, height: `${h}%`, background: chartVar(s.color) }} />
                          </div>
                        );
                      })
                    )}
                  </div>
                );
              })}
            </div>
            {line && (
              <div className="wbiz-reveal-x absolute inset-0">
                <svg className="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
                  <polyline fill="none" stroke={lineColor} strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" points={line.values.map((v, i) => `${((i + 0.5) / n) * 100},${100 - scale.pct(v)}`).join(' ')} />
                </svg>
                {line.values.map((v, i) => (
                  <span key={i} className="absolute size-2 -translate-x-1/2 translate-y-1/2 rounded-full border-2 bg-surface" style={{ left: `${((i + 0.5) / n) * 100}%`, bottom: `${scale.pct(v)}%`, borderColor: lineColor }} aria-hidden />
                ))}
              </div>
            )}
          </>
        )}
      </ChartFrame>
    </div>
  );
}

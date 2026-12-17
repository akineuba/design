// Colour roles shared by pills, badges, tags, bars and charts. Blue is the only saturated colour;
// every other tone is the soft (pastel) version from the tokens. Class names are written out in
// full so Tailwind can find them.

/** brand = wBiz blue. The others are pastel tones; grey is neutral. */
export type Tone = 'brand' | 'green' | 'amber' | 'rose' | 'violet' | 'sky' | 'grey';

/** Tinted background (pills, badges, tags, icon circles). */
export const toneBg: Record<Tone, string> = {
  brand: 'bg-brand-subtle',
  green: 'bg-green-bg',
  amber: 'bg-amber-bg',
  rose: 'bg-rose-bg',
  violet: 'bg-violet-bg',
  sky: 'bg-sky-bg',
  grey: 'bg-grey-bg',
};

/** Text and icon colour that sits on the tinted background. */
export const toneInk: Record<Tone, string> = {
  brand: 'text-brand-ink',
  green: 'text-green-ink',
  amber: 'text-amber-ink',
  rose: 'text-rose-ink',
  violet: 'text-violet-ink',
  sky: 'text-sky-ink',
  grey: 'text-grey-ink',
};

/** Solid fill for bars, dots and segments. */
export const toneFill: Record<Tone, string> = {
  brand: 'bg-brand',
  green: 'bg-green-fill',
  amber: 'bg-amber-fill',
  rose: 'bg-rose-fill',
  violet: 'bg-violet-fill',
  sky: 'bg-sky-fill',
  grey: 'bg-grey-fill',
};

/** Dot colour inside pills (the ink, so it reads on the tint). */
export const toneDot: Record<Tone, string> = {
  brand: 'bg-brand',
  green: 'bg-green-ink',
  amber: 'bg-amber-ink',
  rose: 'bg-rose-ink',
  violet: 'bg-violet-ink',
  sky: 'bg-sky-ink',
  grey: 'bg-grey-ink',
};

/** Chart colours: the blue series scale plus the pastel tones. */
export type ChartColor = 'chart-1' | 'chart-2' | 'chart-3' | 'chart-4' | Exclude<Tone, 'brand'>;

/** CSS colour for SVG fills and strokes. */
export const chartVar = (c: ChartColor | 'brand'): string => {
  if (c === 'brand') return 'var(--wbiz-color-brand)';
  if (c.startsWith('chart-')) return `var(--wbiz-color-chart-${c.slice(6)})`;
  return `var(--wbiz-color-${c}-fill)`;
};

/** Short money and number formats used across cards and charts. */
export const compact = (n: number, prefix = ''): string => {
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1e9) return `${sign}${prefix}${+(abs / 1e9).toFixed(1)}B`;
  if (abs >= 1e6) return `${sign}${prefix}${+(abs / 1e6).toFixed(1)}M`;
  if (abs >= 1e3) return `${sign}${prefix}${+(abs / 1e3).toFixed(1)}K`;
  return `${sign}${prefix}${abs}`;
};

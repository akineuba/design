import { useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Avatar } from '../Avatar/Avatar';
import { HomeIcon, MapPinIcon, MinusIcon, PlusIcon } from '../../icons';

export type GeofenceStatus = 'inside' | 'outside' | 'remote';

export interface GeofenceMapProps {
  /** Site the check-in is measured against: "Lagos HQ". */
  site: string;
  /**
   * inside: within the site's geofence (green chip). outside: beyond it, check-in needs an override
   * (rose chip, pin outside the circle). remote: Home or Client site, location is only recorded.
   */
  status: GeofenceStatus;
  /** Person on the pin and the time they were seen. */
  person?: { name: string; time?: string };
  /** How far outside the fence, for the chip ("240 m away"). */
  distance?: string;
  /** Finding the person's position: the pin pulses and the status chip reads "Locating…". */
  locating?: boolean;
  className?: string;
}

const chip = 'pointer-events-auto inline-flex h-control items-center gap-1.5 rounded-full bg-surface px-3 text-sm font-semibold text-fg shadow-md';
const statusChip: Record<GeofenceStatus, { dot: string; ink: string; label: (d?: string) => string }> = {
  inside: { dot: 'bg-green-fill', ink: 'text-green-ink', label: () => 'In geofence' },
  outside: { dot: 'bg-rose-fill', ink: 'text-rose-ink', label: (d) => (d ? `Outside · ${d}` : 'Outside geofence') },
  remote: { dot: 'bg-grey-fill', ink: 'text-fg-secondary', label: () => 'Location recorded' },
};

/** Static street plan drawn in tokens, so it follows light and dark. Not a real map. */
function Streets() {
  const block = 'fill-[var(--wbiz-color-surface-panel)]';
  const blocks: [number, number, number, number][] = [];
  const cols = [0, 62, 150, 228, 300, 372];
  const rows = [0, 58, 132, 214, 270];
  cols.forEach((x, i) => rows.forEach((y, j) => {
    const w = (cols[i + 1] ?? 470) - x - 14;
    const h = (rows[j + 1] ?? 330) - y - 14;
    if (w > 10 && h > 10) blocks.push([x + 7, y + 7, w, h]);
  }));
  return (
    <g>
      <rect width="460" height="320" className="fill-[var(--wbiz-color-surface)]" />
      {blocks.map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} rx="4" className={block} />
          {Array.from({ length: Math.floor(w / 26) }).map((_, k) => (
            <rect key={k} x={x + 5 + k * 26} y={y + 5} width="18" height="12" rx="2" className="fill-[var(--wbiz-color-surface-active)] stroke-[var(--wbiz-color-line)]" strokeWidth="0.5" />
          ))}
          {h > 50 && Array.from({ length: Math.floor(w / 26) }).map((_, k) => (
            <rect key={`b${k}`} x={x + 5 + k * 26} y={y + h - 17} width="18" height="12" rx="2" className="fill-[var(--wbiz-color-surface-active)] stroke-[var(--wbiz-color-line)]" strokeWidth="0.5" />
          ))}
        </g>
      ))}
      <rect x="157" y="139" width="64" height="40" rx="4" className="fill-[var(--wbiz-color-green-bg)]" />
      <path d="M430 0 C410 80 445 150 420 230 C405 280 425 300 418 320 L460 320 L460 0 Z" className="fill-[var(--wbiz-color-sky-bg)]" />
      <path d="M-10 250 L470 165 L470 190 L-10 276 Z" className="fill-[var(--wbiz-color-amber-bg)] stroke-[var(--wbiz-color-amber-fill)]" strokeWidth="1" />
      <circle cx="96" cy="66" r="4" className="fill-[var(--wbiz-color-sky-fill)] stroke-[var(--wbiz-color-surface)]" strokeWidth="2" />
      <circle cx="60" cy="140" r="4" className="fill-[var(--wbiz-color-green-fill)] stroke-[var(--wbiz-color-surface)]" strokeWidth="2" />
      <circle cx="365" cy="268" r="4" className="fill-[var(--wbiz-color-amber-fill)] stroke-[var(--wbiz-color-surface)]" strokeWidth="2" />
      <text x="110" y="130" className="fill-[var(--wbiz-color-fg-faint)] text-[8px]" textAnchor="middle">Oduwobi Street</text>
      <text x="40" y="243" className="fill-[var(--wbiz-color-fg-faint)] text-[8px]">Ikorodu Road</text>
      <text x="189" y="161" className="fill-[var(--wbiz-color-green-ink)] text-[7px]" textAnchor="middle">Ilupeju Park</text>
    </g>
  );
}

/**
 * Where the person is against the site's geofence: a street plan with the dashed fence, the
 * person's pin and two chips (site, inside/outside). Use it on the check-in card. Accuracy and the
 * address go underneath in LocationAccuracy.
 */
export function GeofenceMap({ site, status, person, distance, locating, className }: GeofenceMapProps) {
  const [zoom, setZoom] = useState(1);
  const pin = status === 'outside' ? { x: 78, y: 70 } : { x: 57, y: 47 };
  const s = statusChip[status];
  return (
    <div className={cx('relative h-[220px] overflow-hidden bg-surface-panel', className)}>
      <svg viewBox="0 0 460 320" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full transition-transform duration-base ease-out" style={{ transform: `scale(${zoom})`, transformOrigin: `${pin.x}% ${pin.y}%` }} aria-hidden>
        <Streets />
        {status !== 'remote' && (
          <circle cx={460 * 0.57} cy={320 * 0.47} r="70" className="fill-[color-mix(in_srgb,var(--wbiz-color-brand)_7%,transparent)] stroke-brand" strokeWidth="1.5" strokeDasharray="5 5" />
        )}
        {/* The pin glides to a new position when the location updates. */}
        <g className="transition-transform duration-slow ease-in-out" style={{ transform: `translate(${460 * pin.x / 100}px, ${320 * pin.y / 100}px)` }}>
          {locating && <circle r="26" className="animate-pulse-ring fill-[color-mix(in_srgb,var(--wbiz-color-brand)_22%,transparent)]" />}
          <circle r="26" className={cx('fill-[color-mix(in_srgb,var(--wbiz-color-brand)_16%,transparent)] stroke-[color-mix(in_srgb,var(--wbiz-color-brand)_35%,transparent)] transition-opacity duration-base', locating && 'opacity-40')} />
          <circle r="7" className="fill-brand stroke-[var(--wbiz-color-surface)]" strokeWidth="3" />
        </g>
      </svg>

      {person && (
        <span className={cx(chip, 'absolute -translate-x-1/2 -translate-y-[150%] gap-2 whitespace-nowrap pl-1 font-semibold transition-[left,top,opacity] duration-slow ease-in-out', locating && 'opacity-0')} style={{ left: `${pin.x}%`, top: `${pin.y}%` }}>
          <Avatar name={person.name} size="sm" color="blue" />
          {person.name.split(' ')[0]}{person.time && <span className="font-normal text-fg-muted">· {person.time}</span>}
        </span>
      )}

      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2">
        <span className={chip}><span className="size-icon text-brand">{status === 'remote' ? <HomeIcon /> : <MapPinIcon />}</span>{site}</span>
        {locating
          ? <span key="locating" className={cx(chip, 'animate-fade-in text-fg-secondary')}><span className="size-dot animate-pulse rounded-full bg-brand" />Locating…</span>
          : <span key={status} className={cx(chip, 'animate-fade-in', s.ink)}><span className={cx('size-dot rounded-full', s.dot)} />{s.label(distance)}</span>}
      </div>

      <div className="absolute bottom-3 right-3 flex flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-md">
        <button type="button" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2, z + 0.5))} className="flex size-control items-center justify-center text-fg-secondary hover:bg-surface-hover"><span className="size-icon"><PlusIcon /></span></button>
        <span className="h-px bg-line-subtle" />
        <button type="button" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(1, z - 0.5))} className="flex size-control items-center justify-center text-fg-secondary hover:bg-surface-hover"><span className="size-icon"><MinusIcon /></span></button>
      </div>
    </div>
  );
}

export type AccuracyQuality = 'good' | 'fair' | 'poor';
export const accuracyQuality = (m: number): AccuracyQuality => (m <= 50 ? 'good' : m <= 100 ? 'fair' : 'poor');

export interface LocationAccuracyProps {
  /** Accuracy radius in metres. */
  metres: number;
  /** "Best of 4 · just now". */
  meta?: ReactNode;
  /** Street address, when it has been looked up. */
  address?: ReactNode;
  /** "6.549790, 3.360002". Shown under the address in small mono. */
  coords?: string;
  className?: string;
}

const quality: Record<AccuracyQuality, { label: string; pill: string }> = {
  good: { label: 'Good', pill: 'bg-green-bg text-green-ink' },
  fair: { label: 'Fair', pill: 'bg-amber-bg text-amber-ink' },
  poor: { label: 'Poor', pill: 'bg-rose-bg text-rose-ink' },
};

/** Marker position on the 4-step scale (≤25, ≤50, ≤100, 100+), each step a quarter of the width. */
const marker = (m: number) => {
  const steps = [0, 25, 50, 100, 200];
  const i = Math.min(3, steps.findIndex((_, k) => m <= steps[k + 1]));
  const lo = steps[i], hi = steps[i + 1];
  return Math.min(98, (i + Math.min(1, (m - lo) / (hi - lo))) * 25);
};

/** GPS accuracy under a GeofenceMap: the radius, a Good/Fair/Poor pill, a 4-step scale and the address. */
export function LocationAccuracy({ metres, meta, address, coords, className }: LocationAccuracyProps) {
  const q = quality[accuracyQuality(metres)];
  return (
    <div className={cx('flex flex-col gap-3', className)}>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 64 64" className="size-[64px] shrink-0" aria-hidden>
          <circle cx="32" cy="32" r="30" fill="none" className="stroke-line-strong" strokeDasharray="2 3" />
          <circle cx="32" cy="32" r="20" className="fill-brand-subtle stroke-brand" strokeWidth="2" />
          <circle cx="32" cy="32" r="11" fill="none" className="stroke-brand" strokeDasharray="2 2" />
          <circle cx="32" cy="32" r="3.5" className="fill-brand" />
        </svg>
        <div className="min-w-0">
          <p className="text-2xs font-semibold uppercase tracking-wider text-fg-muted">Accuracy</p>
          <p className="text-brand"><span className="text-2xl font-semibold tabular-nums tracking-tight">±{metres}</span> <span className="text-md font-semibold text-fg">m</span></p>
          <p className="mt-0.5 flex items-center gap-2 text-sm text-fg-muted">
            <span className={cx('rounded-md px-1.5 py-0.5 text-xs font-semibold', q.pill)}>{q.label}</span>
            {meta}
          </p>
        </div>
      </div>
      <div>
        <div className="relative flex gap-1" aria-hidden>
          {['bg-brand', 'bg-[color-mix(in_srgb,var(--wbiz-color-brand)_55%,white)]', 'bg-amber-fill', 'bg-rose-fill'].map((c) => <span key={c} className={cx('h-1.5 flex-1 rounded-full', c)} />)}
          <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface bg-fg shadow-xs transition-[left] duration-slow ease-out" style={{ left: `${marker(metres)}%` }} />
        </div>
        <div className="mt-1.5 flex justify-between text-2xs text-fg-faint tabular-nums"><span>≤25 m</span><span>≤50 m</span><span>≤100 m</span><span>100 m+</span></div>
      </div>
      {address && (
        <div className="flex gap-2 rounded-lg bg-surface-panel px-3 py-2.5">
          <span className="mt-0.5 size-icon shrink-0 text-brand"><MapPinIcon /></span>
          <div className="min-w-0">
            <p className="text-base text-fg">{address}</p>
            {coords && <p className="mt-0.5 font-mono text-xs text-fg-muted">{coords}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

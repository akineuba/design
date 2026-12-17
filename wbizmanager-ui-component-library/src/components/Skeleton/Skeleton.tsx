import type { CSSProperties, ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface SkeletonProps {
  /** line: a line of text (default). block: a chart, image or tile. circle: an avatar or icon badge. */
  shape?: 'line' | 'block' | 'circle';
  /** Width as a CSS length or percentage ("60%", 96). Lines default to 100%. */
  width?: CSSProperties['width'];
  /** Height for blocks and circles (lines take the text height). */
  height?: CSSProperties['height'];
  className?: string;
}

/**
 * A grey placeholder with a soft shimmer, shaped like the content that is loading. Build loading
 * states from these (or the presets below) so the layout doesn't jump when the data arrives.
 */
export function Skeleton({ shape = 'line', width, height, className }: SkeletonProps) {
  return (
    <span
      aria-hidden
      className={cx(
        'animate-shimmer block shrink-0 bg-surface-active',
        shape === 'line' && 'h-2.5 rounded-full',
        shape === 'block' && 'rounded-lg',
        shape === 'circle' && 'rounded-full',
        className,
      )}
      style={{ width: width ?? (shape === 'line' ? '100%' : undefined), height }}
    />
  );
}

/** A few lines of text; the last one is shorter. */
export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <span className={cx('flex flex-col gap-2', className)} aria-hidden>
      {Array.from({ length: lines }, (_, i) => <Skeleton key={i} width={i === lines - 1 && lines > 1 ? '60%' : '100%'} />)}
    </span>
  );
}

/** Stand-in for a StatCard: same padding and height. */
export function SkeletonStatCard({ className }: { className?: string }) {
  return (
    <div role="status" aria-label="Loading" className={cx('flex h-full min-w-0 flex-col gap-2.5 rounded-xl border border-line bg-surface p-3.5', className)}>
      <div className="flex items-center gap-2">
        <Skeleton shape="block" className="size-badge" />
        <Skeleton width="40%" />
      </div>
      <Skeleton shape="block" width="55%" height={24} />
      <Skeleton width="35%" />
    </div>
  );
}

/** Stand-in for a Card: real title if known, placeholder body (lines, a list or a chart). */
export function SkeletonCard({ title, body = 'lines', className }: { title?: ReactNode; body?: 'lines' | 'list' | 'chart'; className?: string }) {
  return (
    <section role="status" aria-label="Loading" className={cx('flex h-full min-w-0 flex-col gap-3 rounded-xl border border-line bg-surface p-3.5', className)}>
      {title ? <h3 className="text-title font-semibold text-fg">{title}</h3> : <Skeleton width="30%" className="h-3" />}
      {body === 'lines' && <SkeletonText lines={4} />}
      {body === 'list' &&
        Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex items-center gap-2.5">
            <Skeleton shape="circle" className="size-avatar-sm" />
            <span className="flex flex-1 flex-col gap-1.5"><Skeleton width="50%" /><Skeleton width="30%" /></span>
          </div>
        ))}
      {body === 'chart' && (
        <div className="flex h-chart items-end gap-3 pt-2">
          {[55, 70, 45, 80, 65, 90].map((h, i) => <Skeleton key={i} shape="block" className="flex-1 rounded-b-none" height={`${h}%`} />)}
        </div>
      )}
    </section>
  );
}

/**
 * Shows the skeleton while loading, then the content, which fades in. The skeleton should take
 * up the same space as the content.
 */
export function Loadable({ loading, skeleton, children }: { loading: boolean; skeleton: ReactNode; children: ReactNode }) {
  if (loading) return <>{skeleton}</>;
  return <div className="animate-fade-in h-full min-w-0">{children}</div>;
}

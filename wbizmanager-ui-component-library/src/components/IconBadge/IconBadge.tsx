import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { toneBg, toneInk, type Tone } from '../../utils/tones';

export interface IconBadgeProps {
  icon: ReactNode;
  /** Pick the tone of what it represents (money in = green, leave = sky, overdue = rose). brand for neutral topics. */
  tone?: Tone;
  /** md 26px (stat cards, list rows), lg 32px (empty states, document tiles). */
  size?: 'md' | 'lg';
  /** square (cards, lists) or round (timelines). */
  shape?: 'square' | 'round';
  className?: string;
}

/** A tinted square or circle holding one icon. */
export function IconBadge({ icon, tone = 'brand', size = 'md', shape = 'square', className }: IconBadgeProps) {
  return (
    <span
      aria-hidden
      className={cx(
        'inline-flex shrink-0 items-center justify-center',
        size === 'md' ? 'size-badge' : 'size-badge-lg',
        shape === 'round' ? 'rounded-full' : 'rounded-lg',
        toneBg[tone],
        toneInk[tone],
        className,
      )}
    >
      <span className={size === 'md' ? 'size-icon-sm' : 'size-icon'}>{icon}</span>
    </span>
  );
}

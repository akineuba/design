import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { toneBg, toneInk, type Tone } from '../../utils/tones';

export interface TagProps {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}

/**
 * A category or annotation, not a status: department, leave type, "Overtime", "Late", "Recurring".
 * Pastel, small radius, no dot, so it never reads as a StatusPill.
 */
export function Tag({ tone = 'grey', children, className }: TagProps) {
  return (
    <span className={cx('inline-flex h-5 shrink-0 items-center whitespace-nowrap rounded-sm px-1.5 text-xs font-medium', toneBg[tone], toneInk[tone], className)}>
      {children}
    </span>
  );
}

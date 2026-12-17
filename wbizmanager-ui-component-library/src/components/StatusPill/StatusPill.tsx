import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { toneBg, toneDot, toneInk, type Tone } from '../../utils/tones';

/**
 * Chosen by meaning, never by colour:
 * success = done / paid / approved / present; warning = waiting / pending / due soon;
 * danger = failed / overdue / rejected / absent; info = in progress / sent / scheduled (blue);
 * neutral = draft / inactive / partial / not started; violet = special states (on leave, overtime, review).
 */
export type StatusKind = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'violet';

const kindTone: Record<StatusKind, Tone> = {
  success: 'green',
  warning: 'amber',
  danger: 'rose',
  info: 'brand',
  neutral: 'grey',
  violet: 'violet',
};

export interface StatusPillProps {
  kind?: StatusKind;
  children: ReactNode;
  /** Hide the leading dot (only in very dense cells). */
  noDot?: boolean;
  className?: string;
}

/** The status of a record: pastel background, darker text and a dot. 11px. */
export function StatusPill({ kind = 'neutral', children, noDot, className }: StatusPillProps) {
  const tone = kindTone[kind];
  return (
    <span className={cx('inline-flex h-5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-xs font-medium', toneBg[tone], toneInk[tone], className)}>
      {!noDot && <span className={cx('size-dot rounded-full', toneDot[tone])} aria-hidden />}
      {children}
    </span>
  );
}

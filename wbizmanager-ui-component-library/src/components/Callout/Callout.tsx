import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { toneBg, toneInk, type Tone } from '../../utils/tones';
import { TickCircleIcon, ErrorIcon, InfoIcon, WarningIcon } from '../../icons';

export type CalloutKind = 'info' | 'warning' | 'danger' | 'success';

const tone: Record<CalloutKind, Tone> = { info: 'brand', warning: 'amber', danger: 'rose', success: 'green' };
const icons: Record<CalloutKind, ReactNode> = { info: <InfoIcon />, warning: <WarningIcon />, danger: <ErrorIcon />, success: <TickCircleIcon /> };

export interface CalloutProps {
  kind?: CalloutKind;
  title?: ReactNode;
  children?: ReactNode;
  /** One tertiary/link action on the right ("Review", "Fix now"). */
  action?: ReactNode;
  className?: string;
}

/**
 * An inline message about the content around it: "3 employees are missing bank details".
 * Pastel background, no border. Replaces the old Alert.
 */
export function Callout({ kind = 'info', title, children, action, className }: CalloutProps) {
  const t = tone[kind];
  return (
    <div role={kind === 'danger' || kind === 'warning' ? 'alert' : 'status'} className={cx('flex flex-wrap items-start gap-x-2.5 gap-y-2 rounded-lg px-3 py-2.5 md:flex-nowrap', toneBg[t], className)}>
      <span className={cx('mt-0.5 size-icon shrink-0', toneInk[t])} aria-hidden>{icons[kind]}</span>
      <div className="min-w-0 flex-1 text-table">
        {title && <p className={cx('font-semibold', toneInk[t])}>{title}</p>}
        {children && <div className="text-fg-secondary">{children}</div>}
      </div>
      {/* Phones: the action drops under the text, lined up with it. */}
      {action && <div className="shrink-0 basis-full pl-6.5 md:basis-auto md:pl-0">{action}</div>}
    </div>
  );
}

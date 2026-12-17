import { useId, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface TooltipProps {
  /** Short text, one line where possible. */
  content: ReactNode;
  /** The element it describes: an icon-only button, a truncated value, a ⓘ icon. */
  children: ReactNode;
  side?: 'top' | 'bottom';
  className?: string;
}

/** Names icon-only buttons and explains a figure on hover and keyboard focus. Never hide essential information in one. */
export function Tooltip({ content, children, side = 'top', className }: TooltipProps) {
  const [show, setShow] = useState(false);
  const id = useId();
  return (
    <span
      className={cx('relative inline-flex', className)}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onFocus={() => setShow(true)}
      onBlur={() => setShow(false)}
      aria-describedby={show ? id : undefined}
    >
      {children}
      {show && (
        <span
          role="tooltip"
          id={id}
          className={cx(
            'animate-pop pointer-events-none absolute left-1/2 z-50 w-max max-w-list -translate-x-1/2 rounded-md bg-fg px-2 py-1 text-caption font-medium text-surface shadow-md',
            side === 'top' ? 'bottom-full mb-1.5' : 'top-full mt-1.5',
          )}
        >
          {content}
        </span>
      )}
    </span>
  );
}

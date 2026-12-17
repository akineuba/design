import { cx } from '../../utils/cx';

export interface SpinnerProps {
  /** sm 14px (inside buttons), md 20px (panels, tables). */
  size?: 'sm' | 'md';
  label?: string;
  className?: string;
}

/** Busy indicator. Inherits the text colour of its parent. */
export function Spinner({ size = 'sm', label = 'Loading', className }: SpinnerProps) {
  return (
    <span role="status" aria-label={label} className={cx('inline-flex shrink-0', size === 'sm' ? 'size-icon-sm' : 'size-icon-lg', className)}>
      <svg viewBox="0 0 24 24" fill="none" className="size-full animate-spin" aria-hidden>
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="3" />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  );
}

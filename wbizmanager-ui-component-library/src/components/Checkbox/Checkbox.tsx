import { useEffect, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  label?: ReactNode;
  /** Some (not all) rows selected: the header checkbox of a table. */
  indeterminate?: boolean;
}

/** 16px checkbox, blue when checked. Selects rows, toggles options in a list. */
export function Checkbox({ label, indeterminate, className, ...rest }: CheckboxProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { if (ref.current) ref.current.indeterminate = !!indeterminate; }, [indeterminate]);
  const box = (
    <span className={cx('relative inline-flex size-check shrink-0', !label && className)}>
      <input
        ref={ref}
        type="checkbox"
        className={cx(
          'peer size-check cursor-pointer appearance-none rounded-sm border border-line-strong bg-surface transition-colors duration-instant ease-out',
          'checked:border-brand checked:bg-brand indeterminate:border-brand indeterminate:bg-brand',
          'focus-visible:outline-hidden focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-50',
        )}
        {...rest}
      />
      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="pointer-events-none absolute inset-0 hidden text-fg-inverse peer-checked:block peer-indeterminate:hidden">
        <path d="M4 8.5l2.5 2.5L12 5.5" pathLength={1} className="animate-tick" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <svg viewBox="0 0 16 16" fill="none" aria-hidden className="pointer-events-none absolute inset-0 hidden text-fg-inverse peer-indeterminate:block">
        <path d="M4.5 8h7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </span>
  );
  if (!label) return box;
  return (
    <label className={cx('inline-flex cursor-pointer items-center gap-2 text-base text-fg-secondary', className)}>
      {box}
      {label}
    </label>
  );
}

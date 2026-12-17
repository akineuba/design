import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface FieldProps {
  label?: ReactNode;
  /** Adds a red asterisk. */
  required?: boolean;
  /** Help under the field. Replaced by `error` when there is one. */
  hint?: ReactNode;
  /** Says what is wrong and how to fix it. */
  error?: ReactNode;
  htmlFor?: string;
  children: ReactNode;
  className?: string;
}

/** Label above, control, then hint or error. Used by Input, Select and Textarea. */
export function Field({ label, required, hint, error, htmlFor, children, className }: FieldProps) {
  return (
    <div className={cx('flex min-w-0 flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={htmlFor} className="text-sm font-medium text-fg-secondary">
          {label}
          {required && <span className="ml-0.5 text-danger" aria-hidden>*</span>}
        </label>
      )}
      {children}
      {(error || hint) && <p className={cx('text-caption', error ? 'text-danger' : 'text-fg-muted')}>{error ?? hint}</p>}
    </div>
  );
}

/** Shared box styles for text-like controls (32px, 8px radius, 1px border, blue focus ring). */
export const controlBox = (invalid?: boolean, disabled?: boolean) =>
  cx(
    'flex h-control w-full items-center gap-2 rounded-lg border bg-surface px-2.5 text-base text-fg transition-colors',
    invalid ? 'border-danger focus-within:shadow-focus-danger' : 'border-line hover:border-line-strong focus-within:border-brand focus-within:shadow-focus',
    disabled && 'cursor-not-allowed bg-surface-page text-fg-faint hover:border-line',
  );

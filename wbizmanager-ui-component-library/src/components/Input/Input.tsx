import { forwardRef, useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { cx } from '../../utils/cx';
import { Field, controlBox } from '../Field/Field';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'prefix'> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Icon or text before the value (₦, a search icon). */
  prefix?: ReactNode;
  /** Unit or icon after the value (days, %). */
  suffix?: ReactNode;
  className?: string;
}

/** Single-line text, number, date and money entry. 32px. */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input({ label, hint, error, prefix, suffix, required, disabled, id, className, ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={fid} className={className}>
      <div className={controlBox(!!error, disabled)}>
        {prefix && <span className="flex shrink-0 items-center text-fg-muted [&_svg]:size-icon">{prefix}</span>}
        <input
          ref={ref}
          id={fid}
          required={required}
          disabled={disabled}
          aria-invalid={!!error || undefined}
          className="h-full min-w-0 flex-1 bg-transparent outline-hidden placeholder:text-fg-faint disabled:cursor-not-allowed"
          {...rest}
        />
        {suffix && <span className="flex shrink-0 items-center text-sm text-fg-muted">{suffix}</span>}
      </div>
    </Field>
  );
});

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
}

/** Multi-line notes and reasons. Grows with rows. */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea({ label, hint, error, required, id, className, rows = 3, ...rest }, ref) {
  const auto = useId();
  const fid = id ?? auto;
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={fid} className={className}>
      <textarea
        ref={ref}
        id={fid}
        rows={rows}
        required={required}
        aria-invalid={!!error || undefined}
        className={cx(controlBox(!!error, rest.disabled), 'h-auto min-h-[76px] resize-y py-2 outline-hidden placeholder:text-fg-faint focus:border-brand focus:shadow-focus')}
        {...rest}
      />
    </Field>
  );
});

import { useId, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { MinusIcon, PlusIcon } from '../../icons';
import { Field, controlBox } from '../Field/Field';

export interface NumberInputProps {
  value?: number;
  onChange?: (value: number | undefined) => void;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  min?: number;
  max?: number;
  step?: number;
  /** Unit after the value: "days", "hrs", "%". */
  unit?: string;
  /** − / + buttons for small whole counts (quantity, days). Off for rates and percentages. */
  stepper?: boolean;
  placeholder?: string;
  className?: string;
}

/** Counts, quantities, days, hours and percentages. Right-aligned figures. Money uses MoneyInput. */
export function NumberInput({ value, onChange, label, hint, error, required, disabled, min, max, step = 1, unit, stepper = false, placeholder, className }: NumberInputProps) {
  const id = useId();
  const clamp = (n: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, n));
  const bump = (d: number) => onChange?.(clamp((value ?? 0) + d));
  const btn = 'flex size-control-xs shrink-0 items-center justify-center rounded-md text-fg-muted hover:bg-surface-panel hover:text-fg disabled:text-fg-disabled disabled:hover:bg-transparent';
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={id} className={className}>
      <div className={cx(controlBox(!!error, disabled), stepper && 'px-1')}>
        {stepper && <button type="button" aria-label="Decrease" disabled={disabled || (min !== undefined && (value ?? 0) <= min)} onClick={() => bump(-step)} className={btn}><span className="size-icon-sm"><MinusIcon /></span></button>}
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={value ?? ''}
          placeholder={placeholder}
          disabled={disabled}
          aria-invalid={!!error || undefined}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^0-9.-]/g, '');
            onChange?.(raw === '' || raw === '-' ? undefined : Number(raw));
          }}
          onBlur={() => value !== undefined && onChange?.(clamp(value))}
          onKeyDown={(e) => { if (e.key === 'ArrowUp') { e.preventDefault(); bump(step); } if (e.key === 'ArrowDown') { e.preventDefault(); bump(-step); } }}
          className={cx('h-full min-w-0 flex-1 bg-transparent tabular-nums outline-hidden placeholder:text-fg-faint', stepper ? 'text-center' : 'text-right')}
        />
        {unit && <span className="shrink-0 text-sm text-fg-muted">{unit}</span>}
        {stepper && <button type="button" aria-label="Increase" disabled={disabled || (max !== undefined && (value ?? 0) >= max)} onClick={() => bump(step)} className={btn}><span className="size-icon-sm"><PlusIcon /></span></button>}
      </div>
    </Field>
  );
}

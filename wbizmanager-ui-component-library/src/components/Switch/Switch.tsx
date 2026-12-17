import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface SwitchProps {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  label?: ReactNode;
  /** Help line under the label. */
  description?: ReactNode;
  disabled?: boolean;
  className?: string;
}

/** A setting that takes effect immediately (no Save). For choices saved with a form, use Checkbox. */
export function Switch({ checked, onChange, label, description, disabled, className }: SwitchProps) {
  const control = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={cx(
        'relative inline-flex h-switch-h w-switch-w shrink-0 items-center rounded-full p-0.5 transition-colors duration-fast ease-out focus-visible:outline-hidden focus-visible:shadow-focus disabled:cursor-not-allowed disabled:opacity-50',
        checked ? 'bg-brand' : 'bg-line-strong',
      )}
    >
      <span className={cx('size-knob rounded-full bg-surface shadow-xs transition-transform duration-fast ease-spring', checked && 'translate-x-3')} />
    </button>
  );
  if (!label) return <span className={className}>{control}</span>;
  return (
    <label className={cx('flex cursor-pointer items-start justify-between gap-4', className)}>
      <span>
        <span className="block text-base text-fg">{label}</span>
        {description && <span className="block text-caption text-fg-muted">{description}</span>}
      </span>
      {control}
    </label>
  );
}

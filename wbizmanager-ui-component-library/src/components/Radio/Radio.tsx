import { useId, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface RadioOption {
  value: string;
  label: ReactNode;
  /** Help line under the label. */
  description?: ReactNode;
}

export interface RadioGroupProps {
  label?: ReactNode;
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  /** row for 2–3 short options; column otherwise. */
  direction?: 'row' | 'column';
  name?: string;
  className?: string;
}

/** Choose one of 2–5 visible options in a form. More options: use Select. */
export function RadioGroup({ label, options, value, onChange, direction = 'column', name, className }: RadioGroupProps) {
  const auto = useId();
  return (
    <fieldset className={cx('flex flex-col gap-1.5', className)}>
      {label && <legend className="mb-1.5 text-sm font-medium text-fg-secondary">{label}</legend>}
      <div className={cx('flex gap-2.5', direction === 'row' ? 'flex-row flex-wrap gap-x-5' : 'flex-col')}>
        {options.map((o) => (
          <label key={o.value} className="flex cursor-pointer items-start gap-2 text-base text-fg-secondary">
            <input
              type="radio"
              name={name ?? auto}
              value={o.value}
              checked={value === o.value}
              onChange={() => onChange?.(o.value)}
              className="mt-0.5 size-check shrink-0 cursor-pointer appearance-none rounded-full border border-line-strong bg-surface transition-colors checked:border-[5px] checked:border-brand focus-visible:outline-hidden focus-visible:shadow-focus"
            />
            <span>
              <span className="block text-fg">{o.label}</span>
              {o.description && <span className="block text-caption text-fg-muted">{o.description}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

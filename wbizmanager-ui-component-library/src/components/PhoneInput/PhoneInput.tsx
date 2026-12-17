import { useCallback, useId, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useDismiss } from '../../utils/useDismiss';
import { CheckIcon, ChevronDownIcon } from '../../icons';
import { Field, controlBox } from '../Field/Field';

export interface DialCode { country: string; code: string; dial: string }
export const dialCodes: DialCode[] = [
  { country: 'Nigeria', code: 'NG', dial: '+234' }, { country: 'Ghana', code: 'GH', dial: '+233' }, { country: 'Kenya', code: 'KE', dial: '+254' },
  { country: 'South Africa', code: 'ZA', dial: '+27' }, { country: 'United Kingdom', code: 'GB', dial: '+44' }, { country: 'United States', code: 'US', dial: '+1' },
];

export interface PhoneInputProps {
  /** Number without the country code. */
  value?: string;
  onChange?: (value: string) => void;
  /** Country code: NG, GH… */
  country?: string;
  onCountryChange?: (code: string) => void;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

/** Phone numbers with a country code picker. Defaults to Nigeria (+234). */
export function PhoneInput({ value, onChange, country = 'NG', onCountryChange, label, hint, error, required, disabled, className }: PhoneInputProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, ref, close);
  const cur = dialCodes.find((d) => d.code === country) ?? dialCodes[0];
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={id} className={className}>
      <div className={cx(controlBox(!!error, disabled), 'pl-0')}>
        <div ref={ref} className="relative h-full shrink-0">
          <button type="button" disabled={disabled} onClick={() => setOpen((o) => !o)} aria-label={`Country code ${cur.dial}`} className="flex h-full items-center gap-1 rounded-l-lg border-r border-line bg-surface-page px-2.5 text-sm font-medium tabular-nums text-fg-secondary hover:text-fg">
            {cur.dial}<span className="size-icon-xs text-fg-muted"><ChevronDownIcon /></span>
          </button>
          {open && (
            <ul className="animate-pop absolute left-0 top-full z-40 mt-1 w-menu rounded-lg border border-line bg-surface p-1 shadow-md">
              {dialCodes.map((d) => (
                <li key={d.code}>
                  <button type="button" onClick={() => { onCountryChange?.(d.code); close(); }} className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-sm text-fg-secondary hover:bg-surface-hover">
                    <span className="flex-1 text-left text-fg">{d.country}</span>
                    <span className="tabular-nums text-fg-muted">{d.dial}</span>
                    {d.code === country && <span className="size-icon-sm text-brand"><CheckIcon /></span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <input id={id} type="tel" inputMode="tel" autoComplete="tel-national" value={value} onChange={(e) => onChange?.(e.target.value.replace(/[^0-9 ]/g, ''))} disabled={disabled} placeholder="801 234 5678" aria-invalid={!!error || undefined} className="h-full min-w-0 flex-1 bg-transparent tabular-nums outline-hidden placeholder:text-fg-faint" />
      </div>
    </Field>
  );
}

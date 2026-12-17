import { useId, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useDismiss } from '../../utils/useDismiss';
import { useCallback, useRef } from 'react';
import { CheckIcon, ChevronDownIcon } from '../../icons';
import { Field, controlBox } from '../Field/Field';

export interface Currency { code: string; symbol: string }
export const currencies: Currency[] = [
  { code: 'NGN', symbol: '₦' }, { code: 'USD', symbol: '$' }, { code: 'GBP', symbol: '£' }, { code: 'EUR', symbol: '€' }, { code: 'GHS', symbol: 'GH₵' }, { code: 'KES', symbol: 'KSh' },
];

export interface MoneyInputProps {
  /** The amount as a number. Shown with thousands separators and 2 decimals when not focused. */
  value?: number;
  onChange?: (value: number | undefined) => void;
  /** ISO code. Defaults to NGN. */
  currency?: string;
  /** Shows the currency as a picker (foreign-currency invoices and bills). Otherwise a fixed symbol. */
  onCurrencyChange?: (code: string) => void;
  currencyOptions?: Currency[];
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
}

const fmt = (n: number) => n.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Amounts: prices, salaries, opening balances, payments. Figures are right-aligned and tabular. */
export function MoneyInput({ value, onChange, currency = 'NGN', onCurrencyChange, currencyOptions = currencies, label, hint, error, required, disabled, placeholder = '0.00', className }: MoneyInputProps) {
  const id = useId();
  const [focus, setFocus] = useState(false);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, ref, close);
  const cur = currencyOptions.find((c) => c.code === currency) ?? { code: currency, symbol: currency };
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={id} className={className}>
      <div className={cx(controlBox(!!error, disabled), onCurrencyChange && 'pl-0')}>
        {onCurrencyChange ? (
          <div ref={ref} className="relative h-full shrink-0">
            <button type="button" disabled={disabled} onClick={() => setOpen((o) => !o)} aria-label="Currency" className="flex h-full items-center gap-1 rounded-l-lg border-r border-line bg-surface-page px-2.5 text-sm font-medium text-fg-secondary hover:text-fg">
              {cur.code}<span className="size-icon-xs text-fg-muted"><ChevronDownIcon /></span>
            </button>
            {open && (
              <ul className="animate-pop absolute left-0 top-full z-40 mt-1 w-col-sm rounded-lg border border-line bg-surface p-1 shadow-md">
                {currencyOptions.map((c) => (
                  <li key={c.code}>
                    <button type="button" onClick={() => { onCurrencyChange(c.code); close(); }} className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm text-fg-secondary hover:bg-surface-hover">
                      <span><span className="font-medium text-fg">{c.code}</span> <span className="text-fg-muted">{c.symbol}</span></span>
                      {c.code === currency && <span className="size-icon-sm text-brand"><CheckIcon /></span>}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ) : (
          <span className="shrink-0 text-fg-muted">{cur.symbol}</span>
        )}
        <input
          id={id}
          inputMode="decimal"
          disabled={disabled}
          placeholder={placeholder}
          aria-invalid={!!error || undefined}
          value={focus ? text : value === undefined ? '' : fmt(value)}
          onFocus={() => { setFocus(true); setText(value === undefined ? '' : String(value)); }}
          onBlur={() => setFocus(false)}
          onChange={(e) => {
            const raw = e.target.value.replace(/[^0-9.]/g, '');
            setText(raw);
            onChange?.(raw === '' ? undefined : Number(raw));
          }}
          className="h-full min-w-0 flex-1 bg-transparent text-right tabular-nums outline-hidden placeholder:text-fg-faint"
        />
      </div>
    </Field>
  );
}

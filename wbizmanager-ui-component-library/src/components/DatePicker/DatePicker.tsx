import { useId, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { CalendarIcon, ChevronDownIcon } from '../../icons';
import { Field, controlBox } from '../Field/Field';
import { Popover } from '../Popover/Popover';
import { Button } from '../Button/Button';
import { Calendar } from './Calendar';
import { addMonths, formatDate, formatRange, fromISO, toISO } from './dates';

export interface DatePickerProps {
  /** ISO date: "2024-10-12". Shown as "12 Oct 2024". */
  value?: string;
  onChange?: (iso: string) => void;
  label?: ReactNode;
  placeholder?: string;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  min?: string;
  max?: string;
  defaultOpen?: boolean;
  className?: string;
}

/** One date: invoice date, due date, start date, date of birth. Typed dates are not accepted; pick from the calendar. */
export function DatePicker({ value, onChange, label, placeholder = 'Select date', hint, error, required, disabled, min, max, defaultOpen, className }: DatePickerProps) {
  const id = useId();
  const [month, setMonth] = useState(() => addMonths(value ? fromISO(value) : new Date(), 0));
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={id} className={className}>
      <Popover
        className="w-full"
        width="auto"
        defaultOpen={defaultOpen}
        trigger={({ open, toggle }) => (
          <button id={id} type="button" disabled={disabled} onClick={toggle} aria-expanded={open} className={cx(controlBox(!!error, disabled), 'text-left focus-visible:outline-hidden', open && 'border-brand shadow-focus')}>
            <span className="size-icon shrink-0 text-fg-muted"><CalendarIcon /></span>
            <span className={cx('flex-1 truncate', !value && 'text-fg-faint')}>{value ? formatDate(value) : placeholder}</span>
          </button>
        )}
        footerStart={(close) => <button type="button" className="text-sm font-medium text-brand" onClick={() => { onChange?.(toISO(new Date())); close(); }}>Today</button>}
      >
        {(close) => <Calendar month={month} onMonthChange={setMonth} selected={value} min={min} max={max} onSelect={(d) => { onChange?.(d); close(); }} />}
      </Popover>
    </Field>
  );
}

export interface DateRange { from?: string; to?: string }
export interface RangePreset { label: string; range: () => DateRange }

const today = () => new Date();
const ym = (y: number, m: number, d: number) => toISO(new Date(y, m, d));
export const defaultPresets: RangePreset[] = [
  { label: 'This month', range: () => { const t = today(); return { from: ym(t.getFullYear(), t.getMonth(), 1), to: ym(t.getFullYear(), t.getMonth() + 1, 0) }; } },
  { label: 'Last month', range: () => { const t = today(); return { from: ym(t.getFullYear(), t.getMonth() - 1, 1), to: ym(t.getFullYear(), t.getMonth(), 0) }; } },
  { label: 'This quarter', range: () => { const t = today(); const q = Math.floor(t.getMonth() / 3) * 3; return { from: ym(t.getFullYear(), q, 1), to: ym(t.getFullYear(), q + 3, 0) }; } },
  { label: 'Last 6 months', range: () => { const t = today(); return { from: ym(t.getFullYear(), t.getMonth() - 5, 1), to: toISO(t) }; } },
  { label: 'This year', range: () => { const t = today(); return { from: ym(t.getFullYear(), 0, 1), to: ym(t.getFullYear(), 11, 31) }; } },
];

export interface DateRangePickerProps {
  value?: DateRange;
  onChange?: (range: DateRange) => void;
  label?: ReactNode;
  placeholder?: string;
  /**
   * md: a form field (report period, leave dates). sm: borderless-until-hover trigger for card
   * headers and table toolbars, like Select size sm.
   */
  size?: 'sm' | 'md';
  presets?: RangePreset[];
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  defaultOpen?: boolean;
  className?: string;
}

/** A period: report ranges, leave, statement dates. Presets on the left, two months on the right. */
export function DateRangePicker({ value = {}, onChange, label, placeholder = 'Select dates', size = 'md', presets = defaultPresets, hint, error, required, defaultOpen, className }: DateRangePickerProps) {
  const id = useId();
  const [draft, setDraft] = useState<DateRange>(value);
  const [month, setMonth] = useState(() => addMonths(value.from ? fromISO(value.from) : new Date(), 0));
  const pick = (d: string) => setDraft((r) => (!r.from || r.to || d < r.from ? { from: d } : { from: r.from, to: d }));
  const sm = size === 'sm';
  const text = value.from ? formatRange(value.from, value.to) : placeholder;
  const picker = (
    <Popover
      className={sm ? undefined : 'w-full'}
      width="auto"
      align={sm ? 'end' : 'start'}
      defaultOpen={defaultOpen}
      onOpenChange={(o) => o && setDraft(value)}
      trigger={({ open, toggle }) =>
        sm ? (
          <button type="button" onClick={toggle} aria-expanded={open} className="inline-flex h-control-sm items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-sm font-medium text-fg-secondary hover:border-line-strong">
            <span className="size-icon-sm text-fg-muted"><CalendarIcon /></span>{text}
            <span className={cx('size-icon-sm text-fg-muted transition-transform', open && 'rotate-180')}><ChevronDownIcon /></span>
          </button>
        ) : (
          <button id={id} type="button" onClick={toggle} aria-expanded={open} className={cx(controlBox(!!error), 'text-left focus-visible:outline-hidden', open && 'border-brand shadow-focus')}>
            <span className="size-icon shrink-0 text-fg-muted"><CalendarIcon /></span>
            <span className={cx('flex-1 truncate', !value.from && 'text-fg-faint')}>{text}</span>
          </button>
        )
      }
      footerStart={<span className="text-sm text-fg-muted">{draft.from ? formatRange(draft.from, draft.to) : 'Pick a start date'}</span>}
      footer={(close) => (
        <>
          <Button size="sm" variant="destructive" onClick={close}>Cancel</Button>
          <Button size="sm" disabled={!draft.from || !draft.to} onClick={() => { onChange?.(draft); close(); }}>Apply</Button>
        </>
      )}
    >
      <div className="flex gap-4">
        {presets.length > 0 && (
          <div className="flex w-col-sm flex-col gap-0.5 border-r border-line-subtle pr-3">
            {presets.map((p) => {
              const r = p.range();
              const on = r.from === draft.from && r.to === draft.to;
              return (
                <button key={p.label} type="button" onClick={() => { setDraft(r); setMonth(addMonths(fromISO(r.from!), 0)); }} className={cx('rounded-md px-2 py-1.5 text-left text-sm', on ? 'bg-surface-active font-semibold text-fg' : 'text-fg-secondary hover:bg-surface-hover')}>
                  {p.label}
                </button>
              );
            })}
          </div>
        )}
        <Calendar month={month} onMonthChange={setMonth} rangeStart={draft.from} rangeEnd={draft.to} onSelect={pick} hideNext />
        <Calendar month={addMonths(month, 1)} onMonthChange={(m) => setMonth(addMonths(m, -1))} rangeStart={draft.from} rangeEnd={draft.to} onSelect={pick} hidePrev />
      </div>
    </Popover>
  );
  if (sm) return <div className={className}>{picker}</div>;
  return <Field label={label} hint={hint} error={error} required={required} htmlFor={id} className={className}>{picker}</Field>;
}

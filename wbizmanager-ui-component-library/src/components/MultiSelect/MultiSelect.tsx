import { useCallback, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useDismiss } from '../../utils/useDismiss';
import { ChevronDownIcon, CloseIcon, SearchIcon } from '../../icons';
import { Field, controlBox } from '../Field/Field';
import { Checkbox } from '../Checkbox/Checkbox';
import type { SelectOption } from '../Select/Select';

export interface MultiSelectProps {
  options: SelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  label?: ReactNode;
  placeholder?: string;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Chips shown before "+3 more". */
  maxChips?: number;
  className?: string;
}

/** Several values from one list: approvers, departments, tags, employees on a pay run. Picked values show as chips. */
export function MultiSelect({ options, value, onChange, label, placeholder = 'Select', hint, error, required, disabled, maxChips = 3, className }: MultiSelectProps) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => { setOpen(false); setQ(''); }, []);
  useDismiss(open, ref, close);
  const shown = useMemo(() => options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase())), [options, q]);
  const picked = value.map((v) => options.find((o) => o.value === v)).filter(Boolean) as SelectOption[];
  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  return (
    <Field label={label} hint={hint} error={error} required={required} htmlFor={id} className={className}>
      <div ref={ref} className="relative">
        <div
          id={id}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
          aria-expanded={open}
          aria-disabled={disabled}
          onClick={() => !disabled && setOpen((o) => !o)}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setOpen((o) => !o); } }}
          className={cx(controlBox(!!error, disabled), 'h-auto min-h-control cursor-pointer flex-wrap py-1 pr-2 focus-visible:outline-hidden', open && 'border-brand shadow-focus')}
        >
          {picked.length === 0 && <span className="flex-1 text-fg-faint">{placeholder}</span>}
          {picked.slice(0, maxChips).map((o) => (
            <span key={o.value} className="inline-flex h-control-xs items-center gap-1 rounded-md bg-surface-panel pl-2 pr-1 text-sm text-fg">
              {o.label}
              <button type="button" aria-label={`Remove ${o.label}`} onClick={(e) => { e.stopPropagation(); toggle(o.value); }} className="flex size-4 items-center justify-center rounded-sm text-fg-muted hover:bg-surface-active hover:text-fg">
                <span className="size-icon-xs"><CloseIcon /></span>
              </button>
            </span>
          ))}
          {picked.length > maxChips && <span className="text-sm font-medium text-fg-muted">+{picked.length - maxChips} more</span>}
          <span className={cx('ml-auto size-icon shrink-0 text-fg-muted transition-transform', open && 'rotate-180')}><ChevronDownIcon /></span>
        </div>
        {open && (
          <div className="animate-pop absolute left-0 top-full z-40 mt-1 w-full rounded-lg border border-line bg-surface p-1 shadow-md">
            <div className="mb-1 flex h-control-sm items-center gap-1.5 border-b border-line-subtle px-2">
              <span className="size-icon-sm text-fg-faint"><SearchIcon /></span>
              <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="min-w-0 flex-1 bg-transparent text-base text-fg outline-hidden placeholder:text-fg-faint" />
              {value.length > 0 && <button type="button" onClick={() => onChange([])} className="text-caption font-medium text-fg-muted hover:text-fg">Clear</button>}
            </div>
            <ul role="listbox" aria-multiselectable className="max-h-list overflow-y-auto">
              {shown.map((o) => (
                <li key={o.value} role="option" aria-selected={value.includes(o.value)} className="rounded-md px-2 py-1.5 hover:bg-surface-hover">
                  <Checkbox label={<span>{o.label}{o.meta && <span className="ml-1.5 text-caption text-fg-muted">{o.meta}</span>}</span>} checked={value.includes(o.value)} onChange={() => toggle(o.value)} />
                </li>
              ))}
              {shown.length === 0 && <li className="px-2 py-2 text-sm text-fg-muted">No matches</li>}
            </ul>
          </div>
        )}
      </div>
    </Field>
  );
}

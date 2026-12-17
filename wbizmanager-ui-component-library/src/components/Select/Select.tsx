import { useCallback, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useDismiss } from '../../utils/useDismiss';
import { CheckIcon, ChevronDownIcon, PlusIcon, SearchIcon } from '../../icons';
import { Field, controlBox } from '../Field/Field';

export interface SelectOption {
  value: string;
  label: string;
  /** Second line in the list (account code, email). */
  meta?: string;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  /**
   * md 32px: forms, panels, page headers. sm 28px, borderless until hover: card headers
   * (period pickers like "Last 6 months").
   */
  size?: 'sm' | 'md';
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  disabled?: boolean;
  /** Adds a search box. On by default when there are more than 7 options. */
  searchable?: boolean;
  /** Adds "Add new …" at the bottom of record lists (customers, accounts). Opens a quick-add Modal. */
  onAddNew?: () => void;
  addNewLabel?: string;
  className?: string;
}

/** Choose one value from a list. Dropdowns are for cards and forms; use Tabs to switch table subsets. */
export function Select({
  options, value, onChange, placeholder = 'Select', size = 'md', label, hint, error, required, disabled, searchable, onAddNew, addNewLabel = 'Add new', className,
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const close = useCallback(() => { setOpen(false); setQ(''); }, []);
  useDismiss(open, ref, close);
  const current = options.find((o) => o.value === value);
  const canSearch = searchable ?? options.length > 7;
  const shown = useMemo(() => options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase())), [options, q]);
  const sm = size === 'sm';

  const trigger = (
    <button
      id={id}
      type="button"
      disabled={disabled}
      aria-haspopup="listbox"
      aria-expanded={open}
      onClick={() => setOpen((o) => !o)}
      className={cx(
        sm
          ? 'inline-flex h-control-sm items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-sm font-medium text-fg-secondary hover:border-line-strong focus-visible:outline-hidden focus-visible:shadow-focus'
          : cx(controlBox(!!error, disabled), 'justify-between text-left focus-visible:outline-hidden'),
        open && !sm && 'border-brand shadow-focus',
      )}
    >
      <span className={cx('truncate', !current && 'text-fg-faint')}>{current?.label ?? placeholder}</span>
      <span className={cx('shrink-0 text-fg-muted transition-transform', sm ? 'size-icon-sm' : 'size-icon', open && 'rotate-180')}><ChevronDownIcon /></span>
    </button>
  );

  const list = open && (
    <div className={cx('animate-pop absolute top-full z-40 mt-1 rounded-lg border border-line bg-surface p-1 shadow-md', sm ? 'right-0 w-menu' : 'left-0 w-full')}>
      {canSearch && (
        <div className="mb-1 flex h-control-sm items-center gap-1.5 border-b border-line-subtle px-2">
          <span className="size-icon-sm text-fg-faint"><SearchIcon /></span>
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="min-w-0 flex-1 bg-transparent text-base text-fg outline-hidden placeholder:text-fg-faint" />
        </div>
      )}
      <ul role="listbox" aria-labelledby={id} className="max-h-list overflow-y-auto">
        {shown.map((o) => {
          const selected = o.value === value;
          return (
            <li key={o.value} role="option" aria-selected={selected}>
              <button
                type="button"
                onClick={() => { onChange?.(o.value); close(); }}
                className={cx('flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-base hover:bg-surface-hover', selected ? 'font-medium text-fg' : 'text-fg-secondary')}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate">{o.label}</span>
                  {o.meta && <span className="block truncate text-caption text-fg-muted">{o.meta}</span>}
                </span>
                {selected && <span className="size-icon-sm shrink-0 text-brand"><CheckIcon /></span>}
              </button>
            </li>
          );
        })}
        {shown.length === 0 && <li className="px-2 py-2 text-sm text-fg-muted">No matches</li>}
      </ul>
      {onAddNew && (
        <button type="button" onClick={() => { close(); onAddNew(); }} className="mt-1 flex w-full items-center gap-1.5 border-t border-line-subtle px-2 pb-1 pt-2 text-base font-medium text-brand">
          <span className="size-icon-sm"><PlusIcon /></span>
          {addNewLabel}
        </button>
      )}
    </div>
  );

  const box = <div ref={ref} className={cx('relative', sm ? 'inline-flex' : 'w-full')}>{trigger}{list}</div>;
  if (sm) return <div className={className}>{box}</div>;
  return <Field label={label} hint={hint} error={error} required={required} htmlFor={id} className={className}>{box}</Field>;
}

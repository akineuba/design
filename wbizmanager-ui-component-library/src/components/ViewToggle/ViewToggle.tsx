import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface ViewToggleOption<T extends string = string> {
  value: T;
  /** Accessible name and tooltip: "List view", "Board view". */
  label: string;
  icon: ReactNode;
}

export interface ViewToggleProps<T extends string = string> {
  options: ViewToggleOption<T>[];
  value: T;
  onChange: (value: T) => void;
  /** "Projects view". */
  'aria-label': string;
  className?: string;
}

/**
 * Icon-only switch between ways of showing the same records: list ↔ board ↔ calendar ↔ grid.
 * Sits at the right of a TableToolbar or PageHeader. Text options are Tabs (table subsets) or a
 * Select (in cards), never a text segmented control.
 */
export function ViewToggle<T extends string = string>({ options, value, onChange, className, 'aria-label': ariaLabel }: ViewToggleProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const onKey = (e: KeyboardEvent, i: number) => {
    const n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? options.length - 1 : -2;
    if (n === -2) return;
    e.preventDefault();
    const j = (n + options.length) % options.length;
    onChange(options[j].value);
    refs.current[j]?.focus();
  };
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={cx('inline-flex h-control-sm items-center gap-0.5 rounded-lg bg-surface-panel p-0.5', className)}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={o.label}
            title={o.label}
            tabIndex={on ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKey(e, i)}
            className={cx(
              'flex h-full aspect-square items-center justify-center rounded-md transition-colors focus-visible:outline-hidden focus-visible:shadow-focus',
              on ? 'bg-surface text-brand shadow-xs' : 'text-fg-muted hover:text-fg',
            )}
          >
            <span className="size-icon-sm">{o.icon}</span>
          </button>
        );
      })}
    </div>
  );
}

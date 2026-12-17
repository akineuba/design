import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cx } from '../../utils/cx';

export interface ChoiceTile {
  value: string;
  label: string;
  icon: ReactNode;
  disabled?: boolean;
}

export interface ChoiceTilesProps {
  options: ChoiceTile[];
  value?: string;
  onChange?: (value: string) => void;
  'aria-label': string;
  className?: string;
}

/**
 * Pick one of 2–4 options that each have an icon: where you're working (Office / Home / Client
 * site), a delivery method. Selected = blue border and tint. For plain text options use RadioGroup;
 * for more than 4 use Select.
 */
export function ChoiceTiles({ options, value, onChange, className, 'aria-label': ariaLabel }: ChoiceTilesProps) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const move = (e: KeyboardEvent, i: number) => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + options.length) % options.length;
    refs.current[n]?.focus();
    onChange?.(options[n].value);
  };
  return (
    <div role="radiogroup" aria-label={ariaLabel} className={cx('grid gap-2', className)} style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
      {options.map((o, i) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            ref={(el) => { refs.current[i] = el; }}
            type="button"
            role="radio"
            aria-checked={on}
            tabIndex={on || (!value && i === 0) ? 0 : -1}
            disabled={o.disabled}
            onClick={() => onChange?.(o.value)}
            onKeyDown={(e) => move(e, i)}
            className={cx(
              'flex min-h-control-lg flex-col items-center justify-center gap-1 whitespace-nowrap rounded-lg border px-2 py-2 text-sm md:flex-row md:gap-2 md:px-3 md:py-0 md:text-base font-medium transition-[color,background-color,border-color] duration-instant ease-out focus-visible:shadow-focus focus-visible:outline-none disabled:opacity-50',
              on ? 'border-brand bg-brand-subtle text-brand-ink' : 'border-line bg-surface text-fg-secondary hover:border-line-strong hover:bg-surface-hover',
            )}
          >
            <span className={cx('size-icon', on ? 'text-brand' : 'text-fg-muted')}>{o.icon}</span>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

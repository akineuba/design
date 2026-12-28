import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Spinner } from '../Spinner/Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'destructive' | 'inverse';
export type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /**
   * primary: the one main action of an area. secondary: supporting actions (Download, Columns).
   * tertiary: low-emphasis text button (Tour, Reset, "View all"). destructive: red label and border,
   * for Cancel / Close / Discard / Reject and Delete. inverse: white button on a HighlightCard only.
   */
  variant?: ButtonVariant;
  /** md 32px (page headers, forms, panel footers). sm 28px (card headers, table toolbars, bulk bars). */
  size?: ButtonSize;
  /** Shows a spinner, sets aria-busy and blocks clicks while keeping the label. */
  loading?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  /** Square button with only an icon. Requires `aria-label`. */
  iconOnly?: boolean;
  fullWidth?: boolean;
}

const sizes: Record<ButtonSize, { box: string; square: string; text: string; icon: string }> = {
  sm: { box: 'h-control-sm px-2.5', square: 'size-control-sm', text: 'gap-1.5 text-sm', icon: 'size-icon-sm' },
  md: { box: 'h-control px-3', square: 'size-control', text: 'gap-1.5 text-base', icon: 'size-icon' },
};

const variants: Record<ButtonVariant, string> = {
  primary: 'border-brand bg-brand text-fg-inverse hover:border-brand-hover hover:bg-brand-hover',
  secondary: 'border-line bg-surface text-fg hover:border-line-strong hover:bg-surface-hover',
  tertiary: 'border-transparent bg-transparent text-fg-muted hover:bg-surface-panel hover:text-fg',
  destructive: 'border-danger-border bg-surface text-danger hover:bg-danger-subtle',
  inverse: 'border-transparent bg-fg-inverse text-brand hover:opacity-90',
};

const disabledStyle: Record<ButtonVariant, string> = {
  primary: 'border-line bg-surface-panel text-fg-faint',
  secondary: 'border-line bg-surface text-fg-disabled',
  tertiary: 'border-transparent bg-transparent text-fg-disabled',
  destructive: 'border-line bg-surface text-fg-disabled',
  inverse: 'border-transparent bg-fg-inverse text-fg-faint',
};

/** Starts an action. One primary per area; Cancel / Close / Discard are destructive (red). */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', loading = false, disabled = false, leadingIcon, trailingIcon, iconOnly = false, fullWidth = false, type = 'button', className, children, onClick, ...rest },
  ref,
) {
  const inert = disabled || loading;
  const s = sizes[size];
  const icon = (node: ReactNode) => <span className={cx('inline-flex shrink-0 items-center justify-center', s.icon)} aria-hidden>{node}</span>;
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-busy={loading || undefined}
      onClick={inert ? (e) => e.preventDefault() : onClick}
      className={cx(
        'inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg border font-sans font-semibold transition-[color,background-color,border-color,box-shadow,transform] duration-instant ease-out enabled:active:scale-[0.97]',
        'focus-visible:outline-hidden focus-visible:shadow-focus disabled:cursor-not-allowed aria-busy:cursor-wait',
        iconOnly ? s.square : s.box,
        s.text,
        disabled ? disabledStyle[variant] : variants[variant],
        loading && 'pointer-events-none',
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner /> : leadingIcon && icon(leadingIcon)}
      {iconOnly ? (loading ? null : icon(children)) : children}
      {!iconOnly && trailingIcon && !loading && icon(trailingIcon)}
    </button>
  );
});

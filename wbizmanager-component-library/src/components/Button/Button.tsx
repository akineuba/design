import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { Spinner } from '../Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'tertiary' | 'destructive';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style. Figma: Button 9 (primary), Button 5 (secondary), Button 04 (tertiary), Button 6 (destructive: also Cancel, Close and Discard in panels, modals and pages),
   * outline (blue border and label) for secondary emphasis. Cancel / Close / Discard use destructive: white with a red border
   * and label. */
  variant?: ButtonVariant;
  /** Height: xs 28px (compact bars, 13px label, 16px icons), sm 34px, md 40px (default in Figma), lg 46px. */
  size?: ButtonSize;
  /** Shows a spinner, sets aria-busy and blocks clicks while keeping the label visible. */
  loading?: boolean;
  /** Icon before the label, typically a 20px Vuesax linear icon. */
  leadingIcon?: ReactNode;
  /** Icon after the label. */
  trailingIcon?: ReactNode;
  /** Square button with only an icon. Requires `aria-label`. */
  iconOnly?: boolean;
  /** Stretch to fill the parent's width. */
  fullWidth?: boolean;
}

const base =
  'relative inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-lg border ' +
  'font-sans font-medium transition-colors duration-150 ' +
  'focus-visible:outline-hidden focus-visible:shadow-focus ' +
  'disabled:cursor-not-allowed aria-busy:cursor-wait';

const sizes: Record<ButtonSize, { box: string; square: string; text: string; icon: string }> = {
  xs: { box: 'h-control-2xs px-2.5', square: 'size-control-2xs', text: 'gap-1.5 text-13', icon: 'size-icon-sm' },
  sm: { box: 'h-control-sm px-3', square: 'size-control-sm', text: 'gap-2 text-sm', icon: 'size-icon' },
  md: { box: 'h-control-md px-4 py-2.5', square: 'size-control-md', text: 'gap-2 text-sm', icon: 'size-icon' },
  lg: { box: 'h-control-lg px-5 py-2.5', square: 'size-control-lg', text: 'gap-2 text-sm', icon: 'size-icon' },
};

const variants: Record<ButtonVariant, string> = {
  primary: 'border-primary bg-primary text-fg-inverse shadow-xs hover:border-primary-hover hover:bg-primary-hover',
  secondary: 'border-line bg-surface text-fg hover:bg-surface-muted',
  outline: 'border-primary bg-surface text-primary hover:bg-primary-subtle',
  tertiary: 'border-transparent bg-transparent text-fg-muted hover:bg-surface-muted hover:text-fg',
  destructive: 'border-error bg-surface text-error hover:bg-error-subtle',
};

// Figma shows disabled primary as a #D0D5DD fill with white text; the other variants keep their
// container and fade the label and border to the disabled colour.
const disabledStyles: Record<ButtonVariant, string> = {
  primary: 'border-surface-disabled bg-surface-disabled text-fg-inverse shadow-none',
  secondary: 'border-line-subtle bg-surface text-fg-disabled',
  outline: 'border-line-subtle bg-surface text-fg-disabled',
  tertiary: 'border-transparent bg-transparent text-fg-disabled',
  destructive: 'border-line-subtle bg-surface text-fg-disabled',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    leadingIcon,
    trailingIcon,
    iconOnly = false,
    fullWidth = false,
    type = 'button',
    className,
    children,
    onClick,
    ...rest
  },
  ref,
) {
  // Loading keeps the variant's colours (it is a busy state, not an unavailable one).
  const isInert = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled}
      aria-disabled={isInert || undefined}
      aria-busy={loading || undefined}
      onClick={isInert ? (e) => e.preventDefault() : onClick}
      className={cx(
        base,
        iconOnly ? sizes[size].square : sizes[size].box,
        sizes[size].text,
        disabled ? disabledStyles[variant] : variants[variant],
        loading && 'pointer-events-none',
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {loading ? <Spinner /> : leadingIcon && <span className={cx('inline-flex shrink-0 items-center justify-center', sizes[size].icon)} aria-hidden>{leadingIcon}</span>}
      {iconOnly ? (
        loading ? null : <span className={cx('inline-flex shrink-0 items-center justify-center', sizes[size].icon)} aria-hidden>{children}</span>
      ) : (
        children
      )}
      {!iconOnly && trailingIcon && !loading && (
        <span className={cx('inline-flex shrink-0 items-center justify-center', sizes[size].icon)} aria-hidden>{trailingIcon}</span>
      )}
    </button>
  );
});

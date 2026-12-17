import { useCallback, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useDismiss } from '../../utils/useDismiss';
import { sheetBackdropClasses, sheetClasses } from '../../utils/sheet';

export interface PopoverProps {
  /** The trigger. Receives `open` and `toggle` so it can show its pressed state. */
  trigger: (state: { open: boolean; toggle: () => void }) => ReactNode;
  /** Panel content. A function gets `close` (for Cancel / Apply). */
  children: ReactNode | ((close: () => void) => ReactNode);
  /** Bold line at the top of the panel ("Filters", "Columns"). */
  title?: ReactNode;
  /** Right-aligned action row at the bottom: Cancel (destructive) then Apply. A function gets `close`. */
  footer?: ReactNode | ((close: () => void) => ReactNode);
  /** Left side of the footer ("Clear all"). */
  footerStart?: ReactNode | ((close: () => void) => ReactNode);
  /** Which edge of the trigger the panel lines up with. */
  align?: 'start' | 'end';
  /** popover 280px (default), menu 200px, wide 360px. */
  width?: 'menu' | 'popover' | 'wide' | 'auto';
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  defaultOpen?: boolean;
  className?: string;
}

const widths = { menu: 'w-menu', popover: 'w-popover', wide: 'w-notifications', auto: 'w-max' };
const run = (n: ReactNode | ((c: () => void) => ReactNode), close: () => void) => (typeof n === 'function' ? n(close) : n);

/**
 * A small floating panel anchored to a button: filters, column choices, date pickers, quick
 * settings. Closes on outside click and Escape. For lists of actions use ActionMenu. On phones it
 * opens as a bottom sheet.
 */
export function Popover({ trigger, children, title, footer, footerStart, align = 'start', width = 'popover', open: ctl, onOpenChange, defaultOpen = false, className }: PopoverProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = ctl ?? inner;
  const set = useCallback((o: boolean) => { setInner(o); onOpenChange?.(o); }, [onOpenChange]);
  const close = useCallback(() => set(false), [set]);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(open, ref, close);
  return (
    <div ref={ref} className={cx('relative inline-flex', className)}>
      {trigger({ open, toggle: () => set(!open) })}
      {open && <div aria-hidden className={sheetBackdropClasses} onClick={close} />}
      {open && (
        <div role="dialog" className={cx('animate-pop absolute top-full z-40 mt-1.5 flex flex-col rounded-xl border border-line bg-surface shadow-md', widths[width], align === 'end' ? 'right-0' : 'left-0', sheetClasses)}>
          <span aria-hidden className="mx-auto mt-2 h-1 w-9 shrink-0 rounded-full bg-line-strong md:hidden" />
          {title && <p className="px-3.5 pb-1 pt-3 text-title font-semibold text-fg max-md:px-4">{title}</p>}
          <div className={cx('flex flex-col gap-3 px-3.5 max-md:px-4', title ? 'pb-3 pt-1.5' : 'py-3')}>{run(children, close)}</div>
          {(footer || footerStart) && (
            <div className="flex items-center justify-between gap-2 border-t border-line-subtle px-3.5 py-2.5 max-md:px-4 max-md:py-3">
              <div>{footerStart && run(footerStart, close)}</div>
              <div className="flex gap-2">{footer && run(footer, close)}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

import { useCallback, useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { useDismiss } from '../../utils/useDismiss';
import { sheetBackdropClasses, sheetClasses } from '../../utils/sheet';
import { MoreHorizontalIcon } from '../../icons';

export interface ActionMenuItem {
  label: string;
  icon?: ReactNode;
  onSelect?: () => void;
  /** danger: Delete, Void, Remove (red). Always last, after a divider. */
  tone?: 'default' | 'danger';
  disabled?: boolean;
}

export interface ActionMenuProps {
  items: ActionMenuItem[];
  /** Name of the record, for the trigger's label ("Actions for INV-0042"). */
  label?: string;
  /** Custom trigger; defaults to a 24px "⋯" button. */
  trigger?: ReactNode;
  align?: 'start' | 'end';
  /** row: the small 24px "⋯" for table rows and cards. header: a secondary-button-sized "⋯" that
   * sits level with the other buttons in a PageHeader or panel header. */
  variant?: 'row' | 'header';
  /** Opens on first render (for previews). */
  defaultOpen?: boolean;
  className?: string;
}

/**
 * The "⋯" menu at the end of a table row or card. Order: View, Edit, related actions, then
 * destructive actions last in red. On phones it opens as an action sheet from the bottom.
 */
export function ActionMenu({ items, label = 'Actions', trigger, align = 'end', variant = 'row', defaultOpen = false, className }: ActionMenuProps) {
  const [open, setOpen] = useState(defaultOpen);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, ref, close);
  const firstDanger = items.findIndex((i) => i.tone === 'danger');
  return (
    <div ref={ref} className={cx('relative inline-flex', className)}>
      <button
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cx(
          'flex items-center justify-center',
          variant === 'header'
            ? cx('size-control rounded-lg border bg-surface text-fg transition-[background-color,border-color,transform] duration-instant ease-out active:scale-[0.97]', open ? 'border-line-strong bg-surface-hover' : 'border-line hover:border-line-strong hover:bg-surface-hover')
            : cx('size-control-xs rounded-md text-fg-muted hover:bg-surface-panel hover:text-fg', open && 'bg-surface-panel text-fg'),
        )}
      >
        {trigger ?? <span className="size-icon"><MoreHorizontalIcon /></span>}
      </button>
      {open && <div aria-hidden className={sheetBackdropClasses} onClick={close} />}
      {open && (
        <div role="menu" className={cx('animate-pop absolute top-full z-40 mt-1 w-menu min-w-max rounded-lg border border-line bg-surface p-1 shadow-md', align === 'end' ? 'right-0' : 'left-0', sheetClasses, 'max-md:px-2 max-md:pt-1')}>
          <span aria-hidden className="mx-auto mb-1.5 mt-1 block h-1 w-9 rounded-full bg-line-strong md:hidden" />
          {items.map((it, i) => (
            <div key={it.label}>
              {i === firstDanger && i > 0 && <div className="my-1 h-px bg-line-subtle" />}
              <button
                type="button"
                role="menuitem"
                disabled={it.disabled}
                onClick={() => { it.onSelect?.(); close(); }}
                className={cx(
                  'flex h-control-sm w-full items-center gap-2 rounded-md px-2 text-left text-base max-md:h-control-lg max-md:gap-3 max-md:px-3 disabled:cursor-not-allowed disabled:text-fg-disabled',
                  it.tone === 'danger' ? 'text-danger hover:bg-danger-subtle' : 'text-fg-secondary hover:bg-surface-hover hover:text-fg',
                )}
              >
                {it.icon && <span className="size-icon-sm shrink-0">{it.icon}</span>}
                {it.label}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

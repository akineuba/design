import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { usePresence } from '../../utils/usePresence';
import { CloseIcon } from '../../icons';

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  /** One line under the title. */
  description?: ReactNode;
  children?: ReactNode;
  /** Right-aligned buttons: Cancel (destructive, red) then the primary action. */
  footer?: ReactNode;
  /** md 480px (confirmations, quick-add). lg 640px (short two-column forms). */
  size?: 'md' | 'lg';
  className?: string;
}

/**
 * Centred dialog over a dimmed page, for quick-add forms and confirmations. Records are created
 * and edited in a SidePanel instead. Escape and the backdrop close it.
 */
export function Modal({ open, onClose, title, description, children, footer, size = 'md', className }: ModalProps) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [open, onClose]);
  const { mounted, closing } = usePresence(open);
  if (!mounted) return null;
  return (
    <div className={cx('fixed inset-0 z-50 flex items-center justify-center bg-overlay p-4', closing ? 'pointer-events-none animate-fade-out' : 'animate-fade-in')} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        tabIndex={-1}
        className={cx(closing ? 'animate-scale-out' : 'animate-scale-in', 'flex max-h-full w-full flex-col rounded-2xl bg-surface shadow-lg outline-hidden', size === 'md' ? 'max-w-modal' : 'max-w-modal-lg', className)}
      >
        <header className="flex items-start justify-between gap-3 px-5 pb-2 pt-4">
          <div>
            <h2 id={id} className="text-lg font-semibold text-fg">{title}</h2>
            {description && <p className="mt-0.5 text-base text-fg-muted">{description}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-1.5 flex size-control-sm items-center justify-center rounded-md text-fg-muted hover:bg-surface-panel hover:text-fg">
            <span className="size-icon"><CloseIcon /></span>
          </button>
        </header>
        {children && <div className="overflow-y-auto px-5 py-2 text-base text-fg-secondary">{children}</div>}
        {footer && <footer className="flex justify-end gap-2 px-5 pb-4 pt-3">{footer}</footer>}
      </div>
    </div>
  );
}

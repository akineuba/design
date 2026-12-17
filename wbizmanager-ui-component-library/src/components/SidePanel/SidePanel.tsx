import { useEffect, useId, useRef, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { usePresence } from '../../utils/usePresence';
import { ArrowLeftIcon, CloseIcon } from '../../icons';

export interface SidePanelProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  /** StatusPill above the title (record status). */
  status?: ReactNode;
  /** One line of facts under the title: "PR-2024-10 · 248 employees". */
  meta?: ReactNode;
  /** Header actions left of Close (an ActionMenu, an Edit button). */
  headerActions?: ReactNode;
  children: ReactNode;
  /** Sticky footer, right-aligned: Cancel (red) then the primary action. */
  footer?: ReactNode;
  /** Left side of the footer: "Save as draft", a total, or Delete in view mode. */
  footerStart?: ReactNode;
  /** Back arrow before the title, for a panel opened from another panel (a line item, an approver). */
  onBack?: () => void;
  /**
   * sm 400px: short flat forms (Tax, Department). md 460px: most records, view and edit.
   * lg 600px: two-column forms, line items, records with tables.
   */
  size?: 'sm' | 'md' | 'lg';
  /** inline: rendered in the page flow, for docs and screenshots. */
  inline?: boolean;
  className?: string;
}

/**
 * Right-hand panel for viewing, creating and editing one record without leaving the list. Full
 * height, slides in from the right over a dimmed page.
 */
export function SidePanel({ open, onClose, title, status, meta, headerActions, children, footer, footerStart, onBack, size = 'md', inline, className }: SidePanelProps) {
  const id = useId();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open || inline) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); prev?.focus?.(); };
  }, [open, inline, onClose]);
  const { mounted, closing } = usePresence(open && !inline);
  if (!open && !(mounted && !inline)) return null;
  const panel = (
    <aside
      ref={ref}
      role="dialog"
      aria-modal={!inline || undefined}
      aria-labelledby={id}
      tabIndex={-1}
      className={cx(
        'flex h-full w-full flex-col bg-surface outline-hidden',
        { sm: 'max-w-side-panel-sm', md: 'max-w-side-panel', lg: 'max-w-side-panel-lg' }[size],
        inline ? 'rounded-xl border border-line' : cx(closing ? 'animate-slide-out-right' : 'animate-slide-in-right', 'border-l border-line shadow-lg'),
        className,
      )}
    >
      <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
        {onBack && (
          <button type="button" onClick={onBack} aria-label="Back" className="-ml-1.5 flex size-control-sm shrink-0 items-center justify-center rounded-md text-fg-muted hover:bg-surface-panel hover:text-fg">
            <span className="size-icon"><ArrowLeftIcon /></span>
          </button>
        )}
        <div className="min-w-0 flex-1">
          {status && <div className="mb-1.5">{status}</div>}
          <h2 id={id} className="truncate text-lg font-semibold text-fg">{title}</h2>
          {meta && <p className="mt-0.5 text-sm text-fg-muted">{meta}</p>}
        </div>
        <div className="-mr-1.5 flex shrink-0 items-center gap-1">
          {headerActions}
          <button type="button" onClick={onClose} aria-label="Close panel" className="flex size-control-sm items-center justify-center rounded-md text-fg-muted hover:bg-surface-panel hover:text-fg">
            <span className="size-icon"><CloseIcon /></span>
          </button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">{children}</div>
      {(footer || footerStart) && (
        <footer className="flex items-center justify-between gap-2 border-t border-line px-5 py-3">
          <div className="flex items-center gap-2">{footerStart}</div>
          <div className="flex items-center gap-2">{footer}</div>
        </footer>
      )}
    </aside>
  );
  if (inline) return panel;
  return (
    <div className={cx('fixed inset-0 z-50 flex justify-end bg-overlay', closing ? 'pointer-events-none animate-fade-out' : 'animate-fade-in')} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      {panel}
    </div>
  );
}

/** A titled group inside a SidePanel ("Summary", "Approval", "Documents"). */
export function PanelSection({ title, action, children }: { title: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <h3 className="text-caption font-semibold uppercase tracking-wide text-fg-muted">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

/** 2–4 small figure tiles in a SidePanel ("Gross", "Deductions", "Net"). */
export function PanelTiles({ items }: { items: { label: ReactNode; value: ReactNode }[] }) {
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}>
      {items.map((t, i) => (
        <div key={i} className="rounded-lg bg-surface-page px-3 py-2.5">
          <p className="text-caption text-fg-muted">{t.label}</p>
          <p className="mt-0.5 text-md font-semibold text-fg tabular-nums">{t.value}</p>
        </div>
      ))}
    </div>
  );
}

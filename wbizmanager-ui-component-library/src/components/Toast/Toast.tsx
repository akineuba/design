import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { CloseIcon, ErrorIcon, InfoIcon, TickCircleIcon, WarningIcon } from '../../icons';

export type ToastKind = 'success' | 'info' | 'warning' | 'danger';

export interface ToastProps {
  kind?: ToastKind;
  /** What happened, past tense: "Invoice INV-0418 sent". */
  title: ReactNode;
  description?: ReactNode;
  /** One text action: Undo, View. */
  action?: { label: string; onClick: () => void };
  onClose?: () => void;
  className?: string;
}

const look: Record<ToastKind, { icon: ReactNode; tint: string }> = {
  success: { icon: <TickCircleIcon />, tint: 'text-green-ink' },
  info: { icon: <InfoIcon />, tint: 'text-brand' },
  warning: { icon: <WarningIcon />, tint: 'text-amber-ink' },
  danger: { icon: <ErrorIcon />, tint: 'text-danger' },
};

/** Short confirmation after an action, top centre just under the top bar. Use Callout for messages that must stay on the page. */
export function Toast({ kind = 'success', title, description, action, onClose, className }: ToastProps) {
  const l = look[kind];
  return (
    <div role={kind === 'danger' ? 'alert' : 'status'} className={cx('animate-drop flex w-toast max-w-full items-start gap-2.5 rounded-xl border border-line bg-surface px-3.5 py-3 shadow-lg', className)}>
      <span className={cx('mt-px size-icon-md shrink-0', l.tint)}>{l.icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-base font-semibold text-fg">{title}</p>
        {description && <p className="mt-0.5 text-sm text-fg-muted">{description}</p>}
      </div>
      {action && <button type="button" onClick={action.onClick} className="shrink-0 text-sm font-semibold text-brand hover:text-brand-hover">{action.label}</button>}
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Dismiss" className="-mr-1 flex size-control-xs shrink-0 items-center justify-center rounded-md text-fg-faint hover:bg-surface-panel hover:text-fg">
          <span className="size-icon-sm"><CloseIcon /></span>
        </button>
      )}
    </div>
  );
}

/** Where toasts sit: fixed, top centre, 12px under the top bar, above panels and modals. */
export const toastRegion = 'pointer-events-none fixed inset-x-0 top-[calc(var(--spacing-topbar)+12px)] z-[60] flex flex-col items-center gap-2 px-4';

type Item = ToastProps & { id: number };
const Ctx = createContext<(t: Omit<ToastProps, 'onClose'>) => void>(() => {});

/** Wrap the app once. Toasts appear top centre, just under the top bar, newest on top, and leave after 5 seconds (errors stay until closed). */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<Item[]>([]);
  const remove = useCallback((id: number) => setItems((l) => l.filter((t) => t.id !== id)), []);
  const show = useCallback((t: Omit<ToastProps, 'onClose'>) => {
    const id = Date.now() + Math.random();
    setItems((l) => [...l.slice(-2), { ...t, id }]);
    if (t.kind !== 'danger') setTimeout(() => remove(id), 5000);
  }, [remove]);
  return (
    <Ctx.Provider value={show}>
      {children}
      <div aria-live="polite" className={toastRegion}>
        {[...items].reverse().map(({ id, ...t }) => <div key={id} className="pointer-events-auto"><Toast {...t} onClose={() => remove(id)} /></div>)}
      </div>
    </Ctx.Provider>
  );
}

/** `const toast = useToast(); toast({ title: 'Pay run approved' })` */
export const useToast = () => useContext(Ctx);

import type { ReactNode } from 'react';
import { Modal } from '../Modal/Modal';
import { Button } from '../Button/Button';
import { IconBadge } from '../IconBadge/IconBadge';
import { InfoIcon, WarningIcon } from '../../icons';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  /** Name the action and the record: "Void INV-0402?" */
  title: ReactNode;
  /** What happens, and whether it can be undone. */
  description?: ReactNode;
  /** Verb + noun: "Void invoice", "Approve pay run". */
  confirmLabel: string;
  /** "Keep invoice", "Go back". */
  cancelLabel?: string;
  /**
   * danger: the action deletes, voids, rejects or discards (red confirm, neutral cancel).
   * default: approve, submit, post (blue confirm, red cancel).
   */
  tone?: 'danger' | 'default';
  loading?: boolean;
  /** A reason field for Reject / Void, or a short summary of what is about to change. */
  children?: ReactNode;
}

/** Asks before an action that is hard to undo or affects other people. */
export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel, cancelLabel = 'Cancel', tone = 'default', loading, children }: ConfirmDialogProps) {
  const danger = tone === 'danger';
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2.5">
          <IconBadge icon={danger ? <WarningIcon /> : <InfoIcon />} tone={danger ? 'rose' : 'brand'} shape="round" />
          {title}
        </span>
      }
      description={description && <span className="block pl-[calc(var(--wbiz-size-badge)+10px)]">{description}</span>}
      footer={
        <>
          <Button variant={danger ? 'secondary' : 'destructive'} onClick={onClose}>{cancelLabel}</Button>
          <Button variant={danger ? 'destructive' : 'primary'} loading={loading} onClick={onConfirm}>{confirmLabel}</Button>
        </>
      }
    >
      {children && <div className="flex flex-col gap-3 pl-[calc(var(--wbiz-size-badge)+10px)]">{children}</div>}
    </Modal>
  );
}

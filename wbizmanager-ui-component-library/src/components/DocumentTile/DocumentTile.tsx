import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { DownloadIcon, FileIcon } from '../../icons';
import { IconBadge } from '../IconBadge/IconBadge';
import type { Tone } from '../../utils/tones';

export interface DocumentTileProps {
  name: string;
  /** "PDF · 240 KB · 12 Oct". */
  meta?: ReactNode;
  tone?: Tone;
  icon?: ReactNode;
  /** Defaults to a download icon button. */
  action?: ReactNode;
  onDownload?: () => void;
  className?: string;
}

/** An attached file: payslips, contracts, receipts. Put tiles in a 2-column Grid inside a Card. */
export function DocumentTile({ name, meta, tone = 'brand', icon, action, onDownload, className }: DocumentTileProps) {
  return (
    <div className={cx('flex items-center gap-2.5 rounded-lg border border-line px-2.5 py-2', className)}>
      <IconBadge icon={icon ?? <FileIcon />} tone={tone} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-table font-medium text-fg">{name}</p>
        {meta && <p className="truncate text-caption text-fg-muted">{meta}</p>}
      </div>
      {action ?? (
        <button type="button" aria-label={`Download ${name}`} onClick={onDownload} className="flex size-control-xs items-center justify-center rounded-md text-fg-muted hover:bg-surface-panel hover:text-fg">
          <span className="size-icon-sm"><DownloadIcon /></span>
        </button>
      )}
    </div>
  );
}

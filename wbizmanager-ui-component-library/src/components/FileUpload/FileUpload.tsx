import { useRef, useState, type ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { UploadIcon } from '../../icons';
import { IconBadge } from '../IconBadge/IconBadge';

export interface FileUploadProps {
  label?: ReactNode;
  /** "PDF or JPG, up to 5 MB". */
  hint?: ReactNode;
  accept?: string;
  multiple?: boolean;
  onFiles?: (files: File[]) => void;
  className?: string;
}

/** Dashed drop zone. Uploaded files are listed as DocumentTiles below it. */
export function FileUpload({ label, hint = 'PDF, JPG or PNG, up to 5 MB', accept, multiple, onFiles, className }: FileUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      {label && <span className="text-sm font-medium text-fg-secondary">{label}</span>}
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); onFiles?.(Array.from(e.dataTransfer.files)); }}
        className={cx(
          'flex items-center gap-3 rounded-lg border border-dashed px-3.5 py-3 text-left transition-colors focus-visible:outline-hidden focus-visible:shadow-focus',
          over ? 'border-brand bg-brand-soft' : 'border-line-strong bg-surface hover:bg-surface-hover',
        )}
      >
        <IconBadge icon={<UploadIcon />} tone="brand" />
        <span>
          <span className="block text-base text-fg"><span className="font-semibold text-brand">Click to upload</span> or drag and drop</span>
          <span className="block text-caption text-fg-muted">{hint}</span>
        </span>
      </button>
      <input ref={input} type="file" hidden accept={accept} multiple={multiple} onChange={(e) => onFiles?.(Array.from(e.target.files ?? []))} />
    </div>
  );
}

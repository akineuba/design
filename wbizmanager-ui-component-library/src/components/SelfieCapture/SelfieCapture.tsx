import { useId } from 'react';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { CameraIcon, RefreshIcon } from '../../icons';

export interface SelfieCaptureProps {
  /** Photo URL once taken. `demo` draws a placeholder portrait for docs and sample screens. */
  src?: string | 'demo';
  /** Opens the camera. */
  onCapture?: () => void;
  onRetake?: () => void;
  /** Taken at, shown under the photo ("08:52"). */
  takenAt?: string;
  className?: string;
}

/** Placeholder portrait: soft background, head and shoulders. Never a real person. */
export function DemoPortrait({ cover }: { cover?: boolean }) {
  const g = useId().replace(/:/g, '');
  return (
    <svg viewBox={cover ? '-22 4 140 105' : '0 0 96 96'} preserveAspectRatio={cover ? 'xMidYMid slice' : undefined} className="size-full" aria-hidden>
      <defs>
        <linearGradient id={g} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--wbiz-color-sky-bg)" />
          <stop offset="1" stopColor="var(--wbiz-color-violet-bg)" />
        </linearGradient>
      </defs>
      <rect x="-40" y="0" width="176" height="120" fill={`url(#${g})`} />
      <path d="M12 120V96c2-20 16-30 36-30s34 10 36 30v24z" fill="var(--wbiz-color-brand)" opacity="0.85" />
      <path d="M40 58h16v10c-4 4-12 4-16 0z" fill="#8d5a3b" />
      <ellipse cx="48" cy="42" rx="15" ry="18" fill="#a86b45" />
      <path d="M33 40c0-14 8-21 15-21 9 0 16 7 16 19-3-6-9-9-16-9-6 0-11 4-15 11z" fill="#2b1d17" />
    </svg>
  );
}

/**
 * Selfie step for check-in: an empty circle with Take selfie, then the photo with Retake. The
 * camera itself is SelfieCamera: full screen on mobile, a Modal on desktop.
 */
export function SelfieCapture({ src, onCapture, onRetake, takenAt, className }: SelfieCaptureProps) {
  const taken = Boolean(src);
  return (
    <div className={cx('flex items-center gap-3', className)}>
      <div
        className={cx(
          'relative flex size-[72px] shrink-0 items-center justify-center overflow-hidden rounded-full',
          taken ? 'ring-2 ring-green-fill ring-offset-2 ring-offset-surface' : 'border-2 border-dashed border-line-strong bg-surface-panel text-fg-faint',
        )}
      >
        {taken ? (
          <span key={src} className="animate-scale-in size-full">{src === 'demo' ? <DemoPortrait /> : <img src={src} alt="Your check-in selfie" className="size-full object-cover" />}</span>
        ) : <span className="size-icon-lg"><CameraIcon /></span>}
      </div>
      <div className="flex min-w-0 flex-col items-start gap-1">
        <p className="text-base font-medium text-fg">{taken ? 'Selfie taken' : 'Selfie'}</p>
        {taken ? (
          <>
            {takenAt && <p className="text-caption text-fg-muted">{takenAt}</p>}
            <Button size="sm" variant="tertiary" leadingIcon={<RefreshIcon />} onClick={onRetake}>Retake</Button>
          </>
        ) : (
          <Button size="sm" variant="secondary" leadingIcon={<CameraIcon />} onClick={onCapture}>Take selfie</Button>
        )}
      </div>
    </div>
  );
}

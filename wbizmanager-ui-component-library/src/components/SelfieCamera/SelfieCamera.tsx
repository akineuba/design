import { useEffect, useRef, useState } from 'react';
import { cx } from '../../utils/cx';
import { Modal } from '../Modal/Modal';
import { Button } from '../Button/Button';
import { DemoPortrait } from '../SelfieCapture/SelfieCapture';
import { CameraIcon, CheckIcon, RefreshIcon } from '../../icons';

export type SelfieCameraStep = 'starting' | 'live' | 'review';

export interface SelfieCameraProps {
  open: boolean;
  onClose: () => void;
  /** Called with the photo (a data URL, or `demo`) when the person taps Use photo. */
  onUse: (src: string) => void;
  /** Stamped on the photo: check-in time and site ("09:23 · Lagos HQ"). */
  stamp?: string;
  /** Docs and sample screens: draw a placeholder portrait instead of opening the real camera. */
  demo?: boolean;
  /** Docs only: open at a given step and stay there. */
  initialStep?: SelfieCameraStep;
}

/**
 * A plain camera for the check-in selfie: a Modal on desktop, full screen on mobile. The feed with
 * Capture, then the photo with Retake or Use photo. No face detection. If the browser
 * refuses the camera the dialog simply closes; the browser's own prompt explains it.
 */
export function SelfieCamera({ open, onClose, onUse, stamp, demo, initialStep }: SelfieCameraProps) {
  const [step, setStep] = useState<SelfieCameraStep>(initialStep ?? 'starting');
  const [photo, setPhoto] = useState<string>();
  const [flash, setFlash] = useState(0);
  const video = useRef<HTMLVideoElement>(null);

  // Start the camera (or the demo) each time the dialog opens or the person taps Try again.
  useEffect(() => {
    if (!open) return;
    setPhoto(initialStep === 'review' ? 'demo' : undefined);
    if (initialStep) { setStep(initialStep); return; }
    setStep('starting');
    if (demo) {
      const t = setTimeout(() => setStep('live'), 600);
      return () => clearTimeout(t);
    }
    let stream: MediaStream | undefined;
    let cancelled = false;
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'user' } })
      .then((s) => {
        if (cancelled) { s.getTracks().forEach((t) => t.stop()); return; }
        stream = s;
        if (video.current) video.current.srcObject = s;
        setStep('live');
      })
      .catch(() => !cancelled && onClose());
    return () => { cancelled = true; stream?.getTracks().forEach((t) => t.stop()); };
    }, [open, demo, initialStep]);

  const capture = () => {
    let src = 'demo';
    const v = video.current;
    if (!demo && v && v.videoWidth) {
      const c = document.createElement('canvas');
      c.width = v.videoWidth; c.height = v.videoHeight;
      const ctx = c.getContext('2d')!;
      ctx.translate(c.width, 0); ctx.scale(-1, 1); // keep the mirrored view the person saw
      ctx.drawImage(v, 0, 0);
      src = c.toDataURL('image/jpeg', 0.85);
    }
    setPhoto(src);
    setFlash((f) => f + 1);
    setStep('review');
  };

  const footer =
    step === 'review' ? (
      <>
        <Button variant="secondary" leadingIcon={<RefreshIcon />} onClick={() => { setPhoto(undefined); setStep('live'); }}>Retake</Button>
        <Button leadingIcon={<CheckIcon />} onClick={() => photo && onUse(photo)}>Use photo</Button>
      </>
    ) : (
      <>
        <Button variant="destructive" onClick={onClose}>Cancel</Button>
        <Button leadingIcon={<CameraIcon />} disabled={step !== 'live'} onClick={capture}>Capture</Button>
      </>
    );

  return (
    <Modal open={open} onClose={onClose} title="Take a selfie" description="One photo, saved with today’s check-in." footer={footer}>
        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#111214]">
          {/* The feed (live) or the frozen photo (review), mirrored like a mirror. */}
          {step === 'review' ? (
            photo === 'demo' || !photo ? <DemoPortrait cover /> : <img src={photo} alt="Your selfie" className="size-full object-cover" />
          ) : demo ? (
            <div className={cx('size-full transition-opacity duration-500', step === 'starting' ? 'opacity-0' : 'opacity-100')}><DemoPortrait cover /></div>
          ) : (
            <video ref={video} autoPlay playsInline muted className="size-full -scale-x-100 object-cover" />
          )}

          {step === 'starting' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[rgb(255_255_255/0.6)]">
              <span className="size-8 animate-pulse" aria-hidden><CameraIcon /></span>
              <span className="text-caption" role="status">Starting your camera…</span>
            </div>
          )}

          {stamp && step !== 'starting' && (
            <span className="absolute right-3 top-3 rounded-full bg-[rgb(0_0_0/0.5)] px-2.5 py-1 text-caption font-medium text-[#fff] backdrop-blur-sm">{stamp}</span>
          )}

          {flash > 0 && step === 'review' && <span key={flash} className="pointer-events-none absolute inset-0 animate-flash bg-[#fff]" aria-hidden />}
        </div>
      <p className="mt-3 text-center text-caption text-fg-muted">Face the camera in good light.</p>
    </Modal>
  );
}

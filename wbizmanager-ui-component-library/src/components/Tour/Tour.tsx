import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '../../utils/cx';
import { Button } from '../Button/Button';
import { CloseIcon } from '../../icons';

export interface TourStep {
  /** The `data-tour` name of the element to highlight (`<div data-tour="selfie">`). */
  target?: string;
  /** Or any CSS selector, for elements you can't tag (`[role=tab][data-tab="requests"]`). */
  selector?: string;
  /** Short heading: what this part is ("Take a quick selfie"). */
  title: ReactNode;
  /** One or two sentences: what to do here and what happens next. */
  body: ReactNode;
}

export interface TourProps {
  steps: TourStep[];
  open: boolean;
  /** Closing early (X, Escape) and finishing both call this. */
  onClose: () => void;
  /** Label on the last step's button. */
  doneLabel?: string;
}

const GAP = 12; // between the highlight and the card
const PAD = 6; // around the highlighted element
const EDGE = 12; // from the screen edge
const CARD_W = 300;

/** First match that is actually on screen: some components render a phone and a desktop copy. */
const find = (s: TourStep) => [...document.querySelectorAll<HTMLElement>(s.selector ?? `[data-tour="${s.target}"]`)].find((el) => el.getClientRects().length > 0) ?? null;
const shown = (el: HTMLElement | null) => !!el && el.getClientRects().length > 0;

/**
 * A guided walkthrough of a page ("How it works"). Each step rings one part of the page in blue
 * (a soft pulse, the page lightly dimmed) and puts a short note with an arrow right under it (or above it, near the bottom of the
 * screen). Steps whose part isn't on screen (e.g. the check-in form once you're checked in) are
 * skipped. Arrow keys move between steps; Escape closes.
 */
export function Tour({ steps, open, onClose, doneLabel = 'Got it' }: TourProps) {
  const [live, setLive] = useState<TourStep[]>([]);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [cardH, setCardH] = useState(170);
  const card = useRef<HTMLDivElement>(null);
  const id = useId();

  // Which steps have something to point at, decided when the tour opens.
  useEffect(() => {
    if (!open) return;
    setLive(steps.filter((s) => shown(find(s))));
    setI(0);
  }, [open, steps]);

  const step = live[i];

  // Bring the part into view, then follow it (scrolling, resizing, content moving).
  useEffect(() => {
    if (!open || !step) return;
    const el = find(step);
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < 80 || r.bottom > window.innerHeight - 200) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    let raf = 0;
    const tick = () => {
      const now = find(step)?.getBoundingClientRect() ?? null;
      setRect((old) => (old && now && old.top === now.top && old.left === now.left && old.width === now.width && old.height === now.height ? old : now));
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [open, step]);

  useLayoutEffect(() => { if (card.current) setCardH(card.current.offsetHeight); }, [i, rect?.width, open]);
  useEffect(() => { if (open && step) card.current?.focus({ preventScroll: true }); }, [open, step]);

  const next = useCallback(() => (i < live.length - 1 ? setI(i + 1) : onClose()), [i, live.length, onClose]);
  const back = useCallback(() => setI((n) => Math.max(0, n - 1)), []);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') back();
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [open, next, back, onClose]);

  if (!open || !step || !rect) return null;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const w = Math.min(CARD_W, vw - EDGE * 2);
  const hole = { top: rect.top - PAD, left: rect.left - PAD, width: rect.width + PAD * 2, height: rect.height + PAD * 2 };
  // Under the part when it fits, otherwise above it.
  const below = hole.top + hole.height + GAP + cardH <= vh - EDGE || hole.top - GAP - cardH < EDGE;
  const top = below ? Math.min(hole.top + hole.height + GAP, vh - cardH - EDGE) : hole.top - GAP - cardH;
  const left = Math.min(Math.max(rect.left, EDGE), vw - w - EDGE);
  const arrow = Math.min(Math.max(rect.left + rect.width / 2 - left, 22), w - 22);

  return createPortal(
    <div className="fixed inset-0 z-50">
      {/* Catches clicks so the page can't be used mid-tour. */}
      <div aria-hidden className="absolute inset-0" />
      {/* A very light dim around the part, so the page stays readable. */}
      <div aria-hidden className="wbiz-tour-dim pointer-events-none absolute rounded-xl" style={hole} />
      {/* The ring: a blue outline that breathes softly. */}
      <div key={`ring-${i}`} aria-hidden className="wbiz-tour-ring pointer-events-none absolute rounded-xl border border-brand" style={hole} />
      <div
        key={i}
        ref={card}
        role="dialog"
        aria-modal
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-b`}
        tabIndex={-1}
        className={cx('wbiz-coach absolute flex flex-col gap-1.5 rounded-xl border border-line-subtle bg-surface px-4 pb-3 pt-3.5 shadow-lg outline-hidden')}
        style={{ top, left, width: w }}
      >
        <span
          aria-hidden
          className={cx('absolute size-3 rotate-45 bg-surface', below ? '-top-[7px] border-l border-t border-line-subtle' : '-bottom-[7px] border-b border-r border-line-subtle')}
          style={{ left: arrow - 6 } as CSSProperties}
        />
        <div className="flex items-start justify-between gap-3">
          <p id={`${id}-t`} className="text-base font-semibold text-fg">{step.title}</p>
          <button type="button" onClick={onClose} aria-label="Close tour" className="-mr-1.5 -mt-1 flex size-control-sm shrink-0 items-center justify-center rounded-md text-fg-muted hover:bg-surface-panel hover:text-fg">
            <span className="size-icon-sm"><CloseIcon /></span>
          </button>
        </div>
        <p id={`${id}-b`} className="text-sm text-fg-secondary">{step.body}</p>
        <div className="mt-1.5 flex items-center justify-between gap-3">
          <span className="text-caption font-medium text-brand">Step {i + 1} of {live.length}</span>
          <div className="flex gap-2">
            {i > 0 && <Button size="sm" variant="secondary" onClick={back}>Back</Button>}
            <Button size="sm" onClick={next}>{i < live.length - 1 ? 'Next' : doneLabel}</Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

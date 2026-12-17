import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { toneBg, toneInk, type Tone } from '../../utils/tones';
import { CheckIcon } from '../../icons';

export interface ActivityEvent {
  icon: ReactNode;
  tone?: Tone;
  title: ReactNode;
  /** Who / detail line. */
  meta?: ReactNode;
  /** "2h ago", "12 Oct". */
  time?: ReactNode;
}

/** Recent activity on a record or dashboard: tinted icon circles joined by a thin line. */
/** `animateNew`: events added after the first render fade up into place (live activity, e.g. today's check-ins). */
export function ActivityTimeline({ events, animateNew, className }: { events: ActivityEvent[]; animateNew?: boolean; className?: string }) {
  return (
    <ol className={cx('flex flex-col', className)}>
      {events.map((e, i) => (
        <li key={i} className={cx('relative flex gap-2.5 pb-3 last:pb-0', animateNew && 'animate-fade-up')}>
          {i < events.length - 1 && <span className="absolute left-3 top-6 bottom-0 w-px bg-line" aria-hidden />}
          <span className={cx('z-10 flex size-avatar-sm shrink-0 items-center justify-center rounded-full', toneBg[e.tone ?? 'brand'], toneInk[e.tone ?? 'brand'])} aria-hidden>
            <span className="size-icon-xs">{e.icon}</span>
          </span>
          <div className="min-w-0 flex-1 pt-0.5">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-table font-medium text-fg">{e.title}</p>
              {e.time && <span className="shrink-0 text-caption text-fg-faint">{e.time}</span>}
            </div>
            {e.meta && <p className="text-caption text-fg-muted">{e.meta}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export interface ProgressStep {
  title: ReactNode;
  /** Who acted and when (done), or who acts next (current). */
  meta?: ReactNode;
  state: 'done' | 'current' | 'upcoming';
}

/**
 * Where a record is in its approval flow (Draft → Review → Approved → Paid). Done = green tick,
 * current = blue ring, upcoming = grey. Replaces the old StageProgress.
 */
export function ProgressTimeline({ steps, className }: { steps: ProgressStep[]; className?: string }) {
  return (
    <ol className={cx('flex flex-col', className)}>
      {steps.map((s, i) => (
        <li key={i} className="relative flex gap-2.5 pb-3.5 last:pb-0" aria-current={s.state === 'current' ? 'step' : undefined}>
          {i < steps.length - 1 && <span className={cx('absolute left-2.5 top-5 bottom-0 w-px', s.state === 'done' ? 'bg-green-fill' : 'bg-line')} aria-hidden />}
          <span
            className={cx(
              'z-10 flex size-avatar-xs shrink-0 items-center justify-center rounded-full',
              s.state === 'done' && 'bg-green-bg text-green-ink',
              s.state === 'current' && 'border-2 border-brand bg-surface',
              s.state === 'upcoming' && 'border border-line-strong bg-surface',
            )}
            aria-hidden
          >
            {s.state === 'done' && <span className="size-icon-xs"><CheckIcon /></span>}
            {s.state === 'current' && <span className="size-1.5 rounded-full bg-brand" />}
          </span>
          <div className="min-w-0 pt-px">
            <p className={cx('text-table font-medium', s.state === 'upcoming' ? 'text-fg-muted' : 'text-fg')}>{s.title}</p>
            {s.meta && <p className="text-caption text-fg-muted">{s.meta}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}

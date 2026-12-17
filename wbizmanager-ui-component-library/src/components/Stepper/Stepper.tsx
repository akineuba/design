import type { ReactNode } from 'react';
import { cx } from '../../utils/cx';
import { CheckIcon, CloseIcon } from '../../icons';

export interface Step {
  id: string;
  label: string;
  /** Under the label: who acted and when, or what the step needs. */
  meta?: ReactNode;
  /** Overrides the state worked out from `current`. */
  state?: 'done' | 'current' | 'upcoming' | 'rejected';
}

export interface StepperProps {
  steps: Step[];
  /** The step the record or form is on. Earlier steps are done. */
  current: string;
  /** Lets people go back to a finished step in a multi-step form. */
  onStepClick?: (id: string) => void;
  'aria-label'?: string;
  className?: string;
}

/**
 * Horizontal steps: multi-step create flows (Run payroll: Period → Employees → Review → Approve) and
 * a record's stage in a DetailHeader (Draft → Submitted → Approved → Posted). For a dated history
 * use ProgressTimeline (vertical, in a side card or SidePanel).
 */
export function Stepper({ steps, current, onStepClick, className, 'aria-label': ariaLabel = 'Progress' }: StepperProps) {
  const at = steps.findIndex((s) => s.id === current);
  return (
    <ol aria-label={ariaLabel} className={cx('flex w-full items-start', className)}>
      {steps.map((s, i) => {
        const state = s.state ?? (i < at ? 'done' : i === at ? 'current' : 'upcoming');
        const clickable = onStepClick && state === 'done';
        const dot = (
          <span
            className={cx(
              'flex size-avatar-sm shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums',
              state === 'done' && 'bg-green-fill text-green-ink',
              state === 'current' && 'bg-brand text-fg-inverse ring-4 ring-brand-subtle',
              state === 'upcoming' && 'border border-line bg-surface text-fg-muted',
              state === 'rejected' && 'bg-rose-fill text-danger',
            )}
          >
            {state === 'done' ? <span className="size-icon-sm"><CheckIcon /></span> : state === 'rejected' ? <span className="size-icon-sm"><CloseIcon /></span> : i + 1}
          </span>
        );
        return (
          <li key={s.id} aria-current={state === 'current' ? 'step' : undefined} className="flex min-w-0 flex-1 items-start last:flex-none">
            <div className="flex min-w-0 items-start gap-2">
              {clickable ? <button type="button" onClick={() => onStepClick(s.id)} aria-label={`Go to ${s.label}`}>{dot}</button> : dot}
              <div className="min-w-0 pt-0.5">
                <p className={cx('truncate text-base', state === 'current' ? 'font-semibold text-fg' : state === 'upcoming' ? 'text-fg-muted' : 'font-medium text-fg-secondary')}>{s.label}</p>
                {s.meta && <p className="truncate text-caption text-fg-muted">{s.meta}</p>}
              </div>
            </div>
            {i < steps.length - 1 && <span className={cx('mx-3 mt-3 h-px min-w-6 flex-1', i < at ? 'bg-green-ink/40' : 'bg-line')} />}
          </li>
        );
      })}
    </ol>
  );
}

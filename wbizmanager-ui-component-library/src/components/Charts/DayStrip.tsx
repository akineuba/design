import { cx } from '../../utils/cx';
import { Legend } from '../Legend/Legend';

export type DayStatus = 'present' | 'late' | 'absent' | 'leave' | 'off' | 'upcoming';

export interface Day {
  /** Short label under the cell ("M", "1"). */
  label: string;
  status: DayStatus;
  /** Tooltip, e.g. "Mon 14 Oct · In 09:12". */
  title?: string;
}

const fill: Record<DayStatus, string> = {
  present: 'bg-green-fill',
  late: 'bg-amber-fill',
  absent: 'bg-rose-fill',
  leave: 'bg-sky-fill',
  off: 'bg-surface-panel',
  upcoming: 'border border-dashed border-line-strong',
};

/** Compact attendance row: one 22px cell per day, coloured by status. For a week or a month. */
export function DayStrip({ days, legend = true, className }: { days: Day[]; legend?: boolean; className?: string }) {
  return (
    <div className={cx('flex flex-col gap-2', className)}>
      <div className="flex gap-1">
        {days.map((d, i) => (
          <div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1">
            <span title={d.title ?? `${d.label}: ${d.status}`} style={{ ['--wbiz-i' as string]: i }} className={cx('wbiz-fade-late h-daystrip w-full rounded-sm', fill[d.status])} />
            <span className="text-2xs text-fg-faint">{d.label}</span>
          </div>
        ))}
      </div>
      {legend && (
        <Legend items={[{ label: 'Present', color: 'green' }, { label: 'Late', color: 'amber' }, { label: 'Absent', color: 'rose' }, { label: 'Leave', color: 'sky' }]} />
      )}
    </div>
  );
}

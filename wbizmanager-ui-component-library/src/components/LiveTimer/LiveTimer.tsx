import { useEffect, useState } from 'react';
import { cx } from '../../utils/cx';

export interface LiveTimerProps {
  /** Seconds already elapsed when the timer mounts. */
  seconds: number;
  /** Ticks every second while true (on the clock). False freezes it (on a break, checked out). */
  running?: boolean;
  /** The parent owns `seconds` and updates it (e.g. to drive a ring from the same clock); the timer only shows it. */
  controlled?: boolean;
  /** lg: the main figure on the check-in card. md: inside rows and panels. */
  size?: 'md' | 'lg';
  className?: string;
}

const pad = (n: number) => String(n).padStart(2, '0');
export const formatClock = (s: number) => `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;

/** Time on the clock as HH:MM:SS. Tabular digits so the width never jumps. */
export function LiveTimer({ seconds, running = true, controlled = false, size = 'lg', className }: LiveTimerProps) {
  const [s, setS] = useState(seconds);
  useEffect(() => setS(seconds), [seconds]);
  useEffect(() => {
    if (!running || controlled) return;
    const id = window.setInterval(() => setS((v) => v + 1), 1000);
    return () => window.clearInterval(id);
  }, [running, controlled]);
  return (
    <span
      role="timer"
      aria-live="off"
      className={cx('font-semibold tabular-nums tracking-tight text-fg', size === 'lg' ? 'text-[40px] leading-none' : 'text-xl', !running && 'text-fg-secondary', className)}
    >
      {formatClock(s)}
    </span>
  );
}

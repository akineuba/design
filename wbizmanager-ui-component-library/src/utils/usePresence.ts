import { useEffect, useState } from 'react';

/** Exit time in ms; matches the duration.exit token. */
export const EXIT_MS = 160;

/**
 * Keeps an overlay mounted while it plays its exit animation.
 * `mounted`: render it. `closing`: it is on its way out, so use the exit animation classes.
 */
export function usePresence(open: boolean, exitMs = EXIT_MS) {
  const [mounted, setMounted] = useState(open);
  useEffect(() => {
    if (open) {
      setMounted(true);
      return;
    }
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(() => setMounted(false), reduce ? 0 : exitMs);
    return () => clearTimeout(t);
  }, [open, exitMs]);
  return { mounted: open || mounted, closing: !open && mounted };
}

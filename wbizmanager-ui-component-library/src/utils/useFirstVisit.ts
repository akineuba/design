import { useState } from 'react';

const KEY = 'wbiz-seen-pages';
const seen = new Set<string>();

function load() {
  if (seen.size || typeof window === 'undefined') return;
  try {
    for (const k of JSON.parse(window.sessionStorage.getItem(KEY) ?? '[]') as string[]) seen.add(k);
  } catch {
    /* storage unavailable: fall back to this tab's memory */
  }
}

/**
 * True the first time `key` (a page id) is shown in this browser session, false afterwards.
 * Pages use it to play their entrance once; coming back to a page shows it at rest.
 */
export function useFirstVisit(key: string | undefined) {
  const [first] = useState(() => {
    if (!key) return false;
    load();
    if (seen.has(key)) return false;
    seen.add(key);
    try {
      window.sessionStorage.setItem(KEY, JSON.stringify([...seen]));
    } catch {
      /* ignore */
    }
    return true;
  });
  return first;
}

/** Forget which pages were seen, so every page plays its entrance again (docs and demos). */
export function resetFirstVisits() {
  seen.clear();
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

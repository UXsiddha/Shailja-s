import { useSyncExternalStore } from 'react';
import type { ShelfId } from '../../content';

/* Which shelf objects this visitor has opened, in the order they found them.
 * Kept in localStorage so "earlier discoveries" survive a reload; if storage is
 * unavailable it simply lasts for the visit. */

const KEY = 'shailja:about:discovered';
const read = (): ShelfId[] => {
  try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; }
};

let seen: ShelfId[] = read();
const subs = new Set<() => void>();
const emit = () => subs.forEach(f => f());

export const discovery = {
  mark(id: ShelfId) {
    if (seen.includes(id)) return;
    seen = [...seen, id];
    try { localStorage.setItem(KEY, JSON.stringify(seen)); } catch { /* private mode: keep in memory */ }
    emit();
  },
  reset() {
    seen = [];
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
    emit();
  },
};

export function useDiscovered(): ShelfId[] {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => seen, () => seen);
}

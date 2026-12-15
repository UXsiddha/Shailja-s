import { useSyncExternalStore } from 'react';

/* A tiny path router: '/' (home) and '/about'. No dependency needed. */
const subs = new Set<() => void>();
const emit = () => subs.forEach(f => f());
addEventListener('popstate', emit);

export function usePath() {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => location.pathname.replace(/\/+$/, '') || '/', () => '/');
}

/** Navigate within the app. `hash` (a section id) is scrolled to after the page renders. */
export function navigate(path: string, hash?: string) {
  const url = path + (hash ? '#' + hash : '');
  if (location.pathname + location.hash === url) return;
  history.pushState(null, '', url);
  pendingHash = hash ?? null;
  emit();
  dispatchEvent(new Event('shailja:navigate'));   // ambient layers (Atmosphere) ease through the page change
}
export let pendingHash: string | null = null;
export function takePendingHash() { const h = pendingHash ?? (location.hash.slice(1) || null); pendingHash = null; return h; }

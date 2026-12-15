/* Theme: light by default, persisted in localStorage, applied as data-theme on <html>
 * (index.html applies the saved value before first paint). Canvas scenes subscribe
 * to re-read their colour tokens. */
import { useSyncExternalStore } from 'react';

export type Theme = 'light' | 'dark';
const KEY = 'bloom-theme';
const listeners = new Set<() => void>();

export const getTheme = (): Theme =>
  document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';

export function onTheme(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function setTheme(next: Theme, origin?: { x: number; y: number }) {
  const root = document.documentElement;
  const apply = () => {
    root.setAttribute('data-theme', next);
    try { localStorage.setItem(KEY, next); } catch { /* private mode */ }
    listeners.forEach(l => l());
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
  if (!reduce && doc.startViewTransition && origin) {
    // the new light grows out of the toggle, like a sunrise / nightfall
    const r = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y));
    root.style.setProperty('--vt-x', `${origin.x}px`);
    root.style.setProperty('--vt-y', `${origin.y}px`);
    root.style.setProperty('--vt-r', `${r}px`);
    doc.startViewTransition(apply);
  } else if (!reduce) {
    root.classList.add('theme-fade');
    apply();
    setTimeout(() => root.classList.remove('theme-fade'), 700);
  } else {
    apply();
  }
}

export function useTheme(): Theme {
  return useSyncExternalStore(onTheme, getTheme, () => 'light');
}

/** read a set of CSS custom properties from <html> */
export function readTokens<K extends string>(names: readonly K[]): Record<K, string> {
  const cs = getComputedStyle(document.documentElement);
  const out = {} as Record<K, string>;
  for (const n of names) out[n] = cs.getPropertyValue(`--${n}`).trim();
  return out;
}

/** any token colour (#rgb, #rrggbb, rgb(), rgba()) at a given alpha — so gradients fade
 *  to a transparent version of the same colour instead of to transparent black */
export function withAlpha(col: string, a: number) {
  const c = col.trim();
  if (c.startsWith('#')) {
    const h = c.length === 4 ? c.slice(1).split('').map(x => x + x).join('') : c.slice(1, 7);
    const n = parseInt(h, 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (m) {
    const [r, g, b, a0 = '1'] = m[1].split(',').map(s => s.trim());
    return `rgba(${r},${g},${b},${a * parseFloat(a0)})`;
  }
  return c;
}

/* Two pages (0130): the home page ("/") and the About book ("/about"). A tiny router on the History API:
 * usePath() re-renders on change; go() moves between them (and to a section) behind the bend sheet. */
import { useEffect, useState } from 'react';
import { bend } from './transition';
import { jumpTo, reducedMotion, scrollToId } from './scroll';

export type Path = '/' | '/about';
const norm = (p: string): Path => (p.replace(/\/+$/, '') === '/about' ? '/about' : '/');
let path: Path = typeof location === 'undefined' ? '/' : norm(location.pathname);
const subs = new Set<(p: Path) => void>();
const set = (p: Path) => { path = p; subs.forEach(f => f(p)); };

export function usePath() {
  const [p, setP] = useState(path);
  useEffect(() => {
    subs.add(setP);
    const pop = () => set(norm(location.pathname));
    addEventListener('popstate', pop);
    return () => { subs.delete(setP); removeEventListener('popstate', pop); };
  }, []);
  return p;
}
export const currentPath = () => path;

const frames = (n: number) => new Promise<void>(r => { const f = () => (n-- <= 0 ? r() : requestAnimationFrame(f)); f(); });

/* go to a page and/or a section. On the same page with no sheet asked for, it simply glides. */
export async function go({ to = path, id, label, sheet = true }: { to?: Path; id?: string; label: string; sheet?: boolean }) {
  const url = to === '/about' ? '/about' : id ? `/#${id}` : '/';
  if (to === path && !sheet) { scrollToId(id ?? 'top'); history.replaceState(null, '', url); return; }
  const dark = to === '/about';
  await bend(label, dark, async () => {
    if (to !== path) { history.pushState(null, '', url); set(to); await frames(2); }
    else history.replaceState(null, '', url);
    jumpTo(id);
    await frames(1);
  });
  if (reducedMotion()) (document.getElementById(id ?? '') ?? document.querySelector('h1'))?.focus?.({ preventScroll: true });
}

/* Two pages without a router: the home page ("/") and About ("/about").
 * Moving between them is done in place (history.pushState), so a click on the nav's About
 * link is still the click that lets the qila's music start. Direct visits work too: the
 * host sends every path to index.html (vercel.json, and Vite's dev server does the same). */
import { useSyncExternalStore } from 'react';
import { getLenis, ScrollTrigger } from './gsap';

export type Page = 'home' | 'about';
export const ABOUT_PATH = '/about';

const listeners = new Set<() => void>();
const notify = () => listeners.forEach(fn => fn());
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  addEventListener('popstate', fn);
  return () => { listeners.delete(fn); removeEventListener('popstate', fn); };
};
export const currentPage = (): Page => (location.pathname.replace(/\/+$/, '') === ABOUT_PATH ? 'about' : 'home');
export const usePage = () => useSyncExternalStore(subscribe, currentPage);

/** true once the visitor has moved between pages in place (so they have clicked on this page) */
export let arrivedInApp = false;

/** go to a page (and optionally a section on it), in place */
export function navigate(path: string, hash = '') {
  arrivedInApp = true;
  if (location.pathname + location.hash !== path + hash) history.pushState(null, '', path + hash);
  notify();
  // start the new page at its top, or at the section asked for, once it has rendered
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const el = hash ? document.getElementById(hash.slice(1)) : null;
    const lenis = getLenis();
    ScrollTrigger.refresh();
    const y = el ? el.getBoundingClientRect().top + scrollY : 0;
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true }); else scrollTo(0, y);
    ScrollTrigger.update();
  }));
}

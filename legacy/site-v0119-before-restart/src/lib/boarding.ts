/* The boarding loader's state: whether it is showing, and a way for the hero and the sky to wait
 * for it. Decided once, when the app loads: it shows on the home page, once per visit (session),
 * never with Motion off and never when the visitor arrives at a section link (#work …). */
import { motionOff } from './motion';
import { currentPage } from './route';

const KEY = 'ss-boarded';
const seen = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch { return false; } };

let active = !motionOff() && currentPage() === 'home' && !location.hash && !seen();
const waiters = new Set<() => void>();
if (active) document.documentElement.setAttribute('data-boarding', '');

export const isBoarding = () => active;

/** the loader has finished (or was skipped): run everything that was waiting for it */
export function boarded() {
  if (!active) return;
  active = false;
  document.documentElement.removeAttribute('data-boarding');
  try { sessionStorage.setItem(KEY, '1'); } catch { /* storage blocked */ }
  const fns = [...waiters]; waiters.clear(); fns.forEach(fn => fn());
}

/** run fn once boarding is over (now, if it isn't showing); returns a cancel function */
export function whenBoarded(fn: () => void) {
  if (!active) { fn(); return () => {}; }
  waiters.add(fn);
  return () => { waiters.delete(fn); };
}

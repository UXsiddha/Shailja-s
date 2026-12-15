import { useEffect, useState } from 'react';
import { getLenis, gsap, revealAll, ScrollTrigger, startSmoothScroll, stopSmoothScroll } from './gsap';

/** motion is off when the visitor turned it off with the switch, or prefers reduced motion */
export const motionOff = () => document.documentElement.classList.contains('no-motion');

const listeners = new Set<(off: boolean) => void>();
export function setMotion(on: boolean) {
  document.documentElement.classList.toggle('no-motion', !on);
  try { localStorage.setItem('ss-motion', on ? 'on' : 'off'); } catch { /* storage blocked */ }
  listeners.forEach(fn => fn(!on));
}
export function useMotionOff() {
  const [off, setOff] = useState(motionOff);
  useEffect(() => { listeners.add(setOff); return () => { listeners.delete(setOff); }; }, []);
  return off;
}

/** dark mode: the night sky, with the moon and stars.
 *  It follows the visitor's clock: dark from 5pm (DARK_AT), light from 6am (LIGHT_AT), switching live.
 *  The switch in the nav overrides the clock until the next change-over. */
export const DARK_AT = 17, LIGHT_AT = 6;
export const isDark = () => document.documentElement.classList.contains('theme-dark');
const clockDark = (d = new Date()) => d.getHours() >= DARK_AT || d.getHours() < LIGHT_AT;
/** the next 6am or 5pm after now */
function nextChange(now = new Date()) {
  const t = new Date(now);
  t.setMinutes(0, 0, 0);
  const h = now.getHours();
  if (h < LIGHT_AT) t.setHours(LIGHT_AT);
  else if (h < DARK_AT) t.setHours(DARK_AT);
  else { t.setDate(t.getDate() + 1); t.setHours(LIGHT_AT); }
  return t.getTime();
}
const KEY = 'ss-theme-override';
function override(): boolean | null {
  try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); return o && o.until > Date.now() ? !!o.dark : null; } catch { return null; }
}
const themeListeners = new Set<(dark: boolean) => void>();
function apply(dark: boolean) {
  if (dark === isDark()) return;
  document.documentElement.classList.toggle('theme-dark', dark);
  themeListeners.forEach(fn => fn(dark));
}
/** from the switch: holds until the next change-over */
export function setDark(dark: boolean) {
  try { localStorage.setItem(KEY, JSON.stringify({ dark, until: nextChange() })); } catch { /* storage blocked */ }
  apply(dark);
}
/** checks the clock every 30s and when the tab comes back; started once */
let clock = 0;
function startClock() {
  if (clock) return;
  const tick = () => { const o = override(); apply(o ?? clockDark()); };
  clock = window.setInterval(tick, 30000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
}
export function useDark() {
  const [dark, set] = useState(isDark);
  useEffect(() => { startClock(); themeListeners.add(set); set(isDark()); return () => { themeListeners.delete(set); }; }, []);
  return dark;
}

/** GSAP scroll reveals for the whole page; with motion off, everything is simply shown */
export function useReveal(key = '') {   // key: the page, so a new page's reveals are set up
  const off = useMotionOff();
  useEffect(() => {
    if (off) {
      document.documentElement.classList.add('reveal-off');
      return () => document.documentElement.classList.remove('reveal-off');
    }
    const ctx = gsap.context(() => revealAll(document));
    // fonts and images change layout: recompute trigger positions once they settle
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    const onLoad = () => { getLenis()?.resize(); ScrollTrigger.refresh(); };
    if (document.readyState !== 'complete') addEventListener('load', onLoad, { once: true });
    return () => { clearTimeout(t); removeEventListener('load', onLoad); ctx.revert(); };
  }, [off, key]);
}

/** smooth, eased page scrolling (Lenis on GSAP's ticker); off with the Motion switch */
export function useSmoothScroll() {
  const off = useMotionOff();
  useEffect(() => {
    if (off) return;
    startSmoothScroll();
    return () => stopSmoothScroll();
  }, [off]);
}
export const lockScroll = (on: boolean) => { const l = getLenis(); if (on) l?.stop(); else l?.start(); };

/** smooth anchor scrolling (instant when motion is off) */
export function goTo(e: React.MouseEvent, href: string, after?: () => void) {
  if (!href.startsWith('#')) return;
  const el = document.getElementById(href.slice(1));
  if (!el) return;
  e.preventDefault();
  after?.();
  const lenis = getLenis();
  if (lenis && !motionOff()) lenis.scrollTo(el, { duration: 1.6, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView({ behavior: 'auto', block: 'start' });
  history.replaceState(null, '', href);
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

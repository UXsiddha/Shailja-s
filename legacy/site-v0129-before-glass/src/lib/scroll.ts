/* Smooth scroll and scroll-linked motion: GSAP with ScrollTrigger, and Lenis running on GSAP's ticker
 * so scrolling, ScrollTrigger and every tween share one clock. Reduced motion: no Lenis, and the
 * sections set themselves straight to their final state. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

export const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;
let locked = false;
/* hold the page still (the preloader is up) */
export function lockScroll(on: boolean) {
  locked = on;
  document.documentElement.classList.toggle('is-locked', on);
  if (on) { scrollTo(0, 0); lenis?.stop(); } else { lenis?.start(); ScrollTrigger.refresh(); }
}

/* the intro: the hero starts once the preloader lifts (at once if there is none) */
let introDone!: () => void;
export const intro = new Promise<void>(r => { introDone = r; });
export const finishIntro = () => introDone();

/* the preloader's stickers, handed to the hero as it lifts: each sticker's picture and where it is on
   screen at that moment, so it can carry on from there into its place on the page */
export type Handed = { c: HTMLCanvasElement; half: number; x: number; y: number; rot: number };
export let handed: Handed[] | null = null;
export const handOver = (h: Handed[]) => { handed = h; };
let tick: ((t: number) => void) | null = null;
export function startSmoothScroll() {
  if (lenis || reducedMotion()) return () => {};
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  if (locked) lenis.stop();
  tick = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
  // layout settles once the fonts and images are in: measure again then
  const refresh = () => ScrollTrigger.refresh();
  document.fonts?.ready.then(refresh);
  addEventListener('load', refresh);
  return () => { if (tick) gsap.ticker.remove(tick); lenis?.destroy(); lenis = null; tick = null; removeEventListener('load', refresh); };
}

/* how fast the page is scrolling, in px a frame (0 without smooth scroll): the work pictures bend with it */
export const scrollVelocity = () => lenis?.velocity ?? 0;

/* glide to a section (the nav and the guide use this) */
export function scrollToId(id: string) {
  const el = document.getElementById(id); if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -24, duration: 1.4 });
  else el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
}

/* split a heading's text into letters for the title rise (keeps the words together) */
export function letters(text: string) {
  return text.split(' ').map((w, i, all) => ({ w, last: i === all.length - 1 }));
}

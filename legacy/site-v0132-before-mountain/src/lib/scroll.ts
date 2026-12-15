/* Smooth scroll and scroll-linked motion: GSAP with ScrollTrigger, and Lenis running on GSAP's ticker
 * so scrolling, ScrollTrigger and every tween share one clock. Reduced motion: no Lenis, and the
 * sections set themselves straight to their final state. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger };

export const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* the intro: the hero starts once the preloader lifts (at once if there is none) */
let introDone!: () => void;
export const intro = new Promise<void>(r => { introDone = r; });
export const finishIntro = () => introDone();

let lenis: Lenis | null = null;
let tick: ((t: number) => void) | null = null;
export function startSmoothScroll() {
  if (lenis || reducedMotion()) return () => {};
  lenis = new Lenis({ lerp: 0.09, smoothWheel: true, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  if (document.documentElement.classList.contains('is-held')) lenis.stop();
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
/* hold the page still while the preloader is up */
export const holdScroll = (on: boolean) => { if (on) lenis?.stop(); else lenis?.start(); document.documentElement.classList.toggle('is-held', on); };

export const scrollVelocity = () => lenis?.velocity ?? 0;

/* glide to a section */
export function scrollToId(id: string) {
  const el = document.getElementById(id); if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -24, duration: 1.4 });
  else el.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' });
}

/* jump there at once (behind the bend transition's sheet); no id: the top */
export function jumpTo(id?: string) {
  lenis?.resize();
  const el = id ? document.getElementById(id) : null;
  const y = el ? el.getBoundingClientRect().top + scrollY - 24 : 0;
  if (lenis) lenis.scrollTo(Math.max(0, y), { immediate: true, force: true });
  else scrollTo(0, Math.max(0, y));
  ScrollTrigger.refresh();
}

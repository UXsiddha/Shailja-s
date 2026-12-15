import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger } from './gsap';
import { prefersReducedMotion } from './spring';

/* Smooth scrolling (decision 0033). Lenis eases wheel and trackpad input, and it is driven by GSAP's ticker,
 * so the scroll position and every ScrollTrigger / framer scroll animation advance on the same frame.
 *  - Touch keeps native scrolling (momentum is already smooth there; Lenis' default).
 *  - Keyboard, scrollbar and find-in-page scroll natively; Lenis follows them.
 *  - Off entirely under prefers-reduced-motion: plain native scrolling, nothing eased.
 * Everything that scrolls the page programmatically goes through scrollToEl / scrollToTop below. */

let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (lenis || typeof window === 'undefined' || prefersReducedMotion()) return lenis;
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, smoothWheel: true, anchors: false });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(time => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

export const smooth = () => lenis;

/** pause while the loader is up (the page is overflow-hidden then), resume after */
export function setScrollLocked(locked: boolean) {
  if (!lenis) return;
  if (locked) lenis.stop(); else lenis.start();
}

/** scroll an element into view; smooth unless reduced motion or `instant` */
export function scrollToEl(el: Element | null, { block = 'start', instant = false }: { block?: 'start' | 'center'; instant?: boolean } = {}) {
  if (!el) return;
  if (lenis && !instant) {
    const offset = block === 'center' ? -(innerHeight - (el as HTMLElement).getBoundingClientRect().height) / 2 : 0;
    lenis.scrollTo(el as HTMLElement, { offset, duration: 1.2, easing: t => 1 - Math.pow(1 - t, 4) });
    return;
  }
  if (lenis) { lenis.scrollTo(el as HTMLElement, { immediate: true, offset: 0 }); return; }
  el.scrollIntoView({ behavior: instant || prefersReducedMotion() ? 'auto' : 'smooth', block });
}

export function scrollToTop({ instant = false } = {}) {
  if (lenis) { lenis.scrollTo(0, instant ? { immediate: true } : { duration: 1.4, easing: t => 1 - Math.pow(1 - t, 4) }); return; }
  window.scrollTo({ top: 0, behavior: instant || prefersReducedMotion() ? 'auto' : 'smooth' });
}

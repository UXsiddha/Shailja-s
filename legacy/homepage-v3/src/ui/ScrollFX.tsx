import { useEffect, useLayoutEffect } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';
import { useStore } from '../lib/store';

/* Scroll-linked motion for the whole portfolio, in one place.
 * Components opt in with data attributes; this controller finds them after each page
 * swap and wires them to ScrollTrigger (native scroll — there is no smooth-scroll layer).
 *
 *   data-sfx-parallax="n"  moves at a different speed than the page (n = share of its height, e.g. .06)
 *   data-sfx="progress"    sets --sfx-p (0→1) as the element scrolls past the middle of the screen (CSS draws the rail)
 *   data-sfx="wordmark"    the footer wordmark rises out of the page edge as the footer arrives
 *
 * Everything is scrubbed (tied to scroll position, so it never makes anyone wait) and switched
 * off under prefers-reduced-motion. Entrances that should play once stay with framer-motion. */
export default function ScrollFX({ page }: { page: string }) {
  const ready = useStore(s => s.introDone);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('[data-sfx-parallax]').forEach(el => {
        const n = parseFloat(el.dataset.sfxParallax || '0.06') * 100;
        gsap.fromTo(el, { yPercent: n }, {
          yPercent: -n, ease: 'none',
          scrollTrigger: { trigger: el.parentElement ?? el, start: 'top bottom', end: 'bottom top', scrub: true },
        });
      });
      gsap.utils.toArray<HTMLElement>('[data-sfx="progress"]').forEach(el => {
        gsap.fromTo(el, { '--sfx-p': 0 }, {
          '--sfx-p': 1, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 55%', end: 'bottom 55%', scrub: 0.4 },
        });
      });
      gsap.utils.toArray<HTMLElement>('[data-sfx="wordmark"]').forEach(el => {
        gsap.fromTo(el, { yPercent: 55, opacity: 0.2 }, {
          yPercent: 0, opacity: 1, ease: 'none',
          scrollTrigger: { trigger: el.parentElement ?? el, start: 'top 85%', end: 'bottom bottom', scrub: 0.6 },
        });
      });
    });
    return () => mm.revert();   // also clears --sfx-p, so the rail shows full under reduced motion
  }, [page]);

  // positions change when the loader lifts, fonts settle and lazy images arrive — re-measure
  useEffect(() => { if (ready) ScrollTrigger.refresh(); }, [ready, page]);
  useEffect(() => {
    let t = 0;
    const ro = new ResizeObserver(() => { clearTimeout(t); t = window.setTimeout(() => ScrollTrigger.refresh(), 150); });
    ro.observe(document.body);
    return () => { ro.disconnect(); clearTimeout(t); };
  }, []);
  return null;
}

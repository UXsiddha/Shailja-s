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
 *   data-atmos="b|c|d"     the section fades in that atmosphere sheet (ui/Atmosphere.tsx) as it arrives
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
    // the atmosphere: colour, not movement, so it runs under reduced motion too (opacity crossfades only)
    const ctx = gsap.context(() => {
      const seen = new Set<string>();
      gsap.utils.toArray<HTMLElement>('[data-atmos]').forEach(sec => {
        const k = sec.dataset.atmos!;
        if (seen.has(k)) return; seen.add(k);
        const sheet = document.querySelector(`[data-atmos-sheet="${k}"]`);
        if (!sheet) return;
        gsap.fromTo(sheet, { opacity: 0 }, { opacity: 1, ease: 'none',
          scrollTrigger: { trigger: sec, start: 'top 85%', end: 'top 25%', scrub: true } });
      });
      // sheets for stretches this page doesn't have stay hidden
      document.querySelectorAll<HTMLElement>('[data-atmos-sheet]').forEach(s => { if (!seen.has(s.dataset.atmosSheet!)) gsap.set(s, { opacity: 0 }); });
    });
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const sun = document.querySelector('[data-atmos-sun]');
      if (sun) gsap.fromTo(sun, { yPercent: -10 }, { yPercent: 70, ease: 'none',
        scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.8 } });
    });
    return () => { mm.revert(); ctx.revert(); };   // also clears --sfx-p, so the rail shows full under reduced motion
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

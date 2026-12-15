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
 *   data-sfx="rise"        a section's opening: its children rise and fade in, one after another, as it enters
 *   data-sfx="lift"        a card lifts into place from lower down (odd columns travel further, so a row staggers)
 *   data-sfx="settle"      the footer panel settles from slightly smaller and lower into place — the closing
 *
 * Everything is scrubbed (tied to scroll position, so it never makes anyone wait) — Lenis (lib/smooth) already
 * eases the scroll itself, so scrubs follow it closely (true / 0.3 s) instead of adding a second lag — and switched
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
          scrollTrigger: { trigger: el, start: 'top 55%', end: 'bottom 55%', scrub: true },
        });
      });
      // section transitions — one language for the whole page: things arrive from below, in order, tied to scroll
      gsap.utils.toArray<HTMLElement>('[data-sfx="rise"]').forEach(el => {
        gsap.fromTo(Array.from(el.children), { y: 64, opacity: 0 }, {
          y: 0, opacity: 1, ease: 'none', stagger: 0.14,
          scrollTrigger: { trigger: el, start: 'top 92%', end: 'top 50%', scrub: 0.3 },
        });
      });
      gsap.utils.toArray<HTMLElement>('[data-sfx="lift"]').forEach((el, i) => {
        const odd = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) % 2 : i % 2;
        gsap.fromTo(el, { y: odd ? 150 : 90, rotate: odd ? 1.2 : -1.2 }, {
          y: 0, rotate: 0, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 55%', scrub: 0.3 },
        });
      });
      gsap.utils.toArray<HTMLElement>('[data-sfx="settle"]').forEach(el => {
        gsap.fromTo(el, { scale: 0.93, y: 80, transformOrigin: '50% 0%' }, {
          scale: 1, y: 0, ease: 'none',
          scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 35%', scrub: 0.3 },
        });
      });
      gsap.utils.toArray<HTMLElement>('[data-sfx="wordmark"]').forEach(el => {
        gsap.fromTo(el, { yPercent: 55, opacity: 0.2 }, {
          yPercent: 0, opacity: 1, ease: 'none',
          scrollTrigger: { trigger: el.parentElement ?? el, start: 'top 85%', end: 'bottom bottom', scrub: 0.3 },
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

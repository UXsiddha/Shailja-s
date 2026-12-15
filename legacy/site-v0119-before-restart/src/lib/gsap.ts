/* GSAP setup for the whole site (following the official gsap-skills in .claude/skills):
 *  - registers ScrollTrigger and useGSAP once;
 *  - runs Lenis smooth scrolling on GSAP's ticker, so scroll, ScrollTrigger and every
 *    tween share one clock (no drift, no double rAF);
 *  - a shared ease vocabulary so all motion feels like one system;
 *  - scroll reveals for every [data-reveal] element, batched with ScrollTrigger.batch.
 * Everything is skipped with the Motion switch off or under reduced motion: elements are
 * simply set to their final state. */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, useGSAP);
gsap.defaults({ ease: 'expo.out', duration: 1.1 });
// only transform + opacity animate: both are composited on the GPU (no layout, no paint)

export { gsap, ScrollTrigger, useGSAP };

/** one vocabulary of eases */
export const EASE = { out: 'expo.out', soft: 'power3.out', io: 'power2.inOut', spring: 'back.out(1.6)', bounce: 'elastic.out(1, 0.55)' };

/* ---------------- Lenis on the GSAP ticker ---------------- */
let lenis: Lenis | null = null;
let tick: ((t: number) => void) | null = null;
export function startSmoothScroll() {
  if (lenis) return;
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: true, wheelMultiplier: 0.95 });
  lenis.on('scroll', ScrollTrigger.update);
  tick = (t: number) => lenis?.raf(t * 1000);
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);
}
export function stopSmoothScroll() {
  if (tick) gsap.ticker.remove(tick);
  lenis?.destroy(); lenis = null; tick = null;
}
export const getLenis = () => lenis;

/* ---------------- scroll reveals ---------------- */
/** Sets up reveals inside `root`. Returns nothing; everything lives in the caller's gsap context. */
export function revealAll(root: HTMLElement | Document = document) {
  const q = <T extends Element = HTMLElement>(s: string) => Array.from(root.querySelectorAll<T>(s) as NodeListOf<T>);

  // 1. headings set word by word: words blur, rise and sharpen in turn
  q('.wrd').forEach(el => {
    const words = el.querySelectorAll('.wrd__w');
    gsap.fromTo(words, { autoAlpha: 0, yPercent: 60, rotation: 2 }, {
      autoAlpha: 1, yPercent: 0, rotation: 0, duration: 1.4, stagger: 0.08, ease: 'power4.out', transformOrigin: '0% 100%',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true },
    });
  });

  // 2. big masked lines slide up out of their mask
  q('.line').forEach(el => {
    gsap.fromTo(el.querySelector('.line__in'), { yPercent: 105, autoAlpha: 1 }, {
      yPercent: 0, duration: 1.3, delay: parseFloat(getComputedStyle(el).getPropertyValue('--d')) / 1000 || 0,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  // 3. section labels: the rule draws in
  q('.sec-label__rule').forEach(el => {
    gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: EASE.io, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  // 4. project cards arrive: scale, rise and sharpen
  q('.fcard').forEach(el => {
    gsap.fromTo(el, { autoAlpha: 0, y: 90, scale: 0.94 }, {
      autoAlpha: 1, y: 0, scale: 1, duration: 1.6, ease: 'power4.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  // 5. everything else: batched, so neighbours that enter together stagger together
  const rest = q('[data-reveal]').filter(el => !el.matches('.wrd, .fcard, .sec-label') && !el.querySelector('.line'));
  gsap.set(rest, { autoAlpha: 0, y: 40 });
  ScrollTrigger.batch(rest, {
    start: 'top 88%', once: true,
    onEnter: batch => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.3, ease: 'power3.out', stagger: 0.1, overwrite: true }),
  });
  // labels themselves just fade (their rule draws)
  q('.sec-label').forEach(el => gsap.fromTo(el, { autoAlpha: 0, x: -12 }, { autoAlpha: 1, x: 0, duration: 1, scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
}

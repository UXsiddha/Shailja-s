import { useEffect, useRef, useState, type RefObject } from 'react';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function useReducedMotion() {
  const [reduce, setReduce] = useState(prefersReducedMotion);
  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduce(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduce;
}

/** One-time reveals: anything with [data-reveal] gets .is-in the first time it enters
 *  the viewport. Entrance animations never replay. */
export function useRevealObserver() {
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('is-in')); return; }
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    els.forEach(e => io.observe(e));
    return () => io.disconnect();
  }, []);
}

/** true while the element is on screen (used to pause canvas loops) */
export function useOnScreen(ref: RefObject<Element>, margin = '120px') {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return on;
}

/** a frame loop that runs only while `active`, at most `fps` */
export function useFrameLoop(active: boolean, tick: (t: number, dt: number) => void, fps = 60) {
  const tickRef = useRef(tick);
  tickRef.current = tick;
  useEffect(() => {
    if (!active) return;
    let raf = 0, last = 0;
    const min = 1000 / fps - 1;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) return;
      if (last && t - last < min) return;
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 1 / fps;
      last = t;
      tickRef.current(t / 1000, dt);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active, fps]);
}

/** split "Part *builder.*" into [{text, accent}] */
export function accentParts(s: string) {
  return s.split(/(\*[^*]+\*)/).filter(Boolean).map(p =>
    p.startsWith('*') ? { text: p.slice(1, -1), accent: true } : { text: p, accent: false });
}

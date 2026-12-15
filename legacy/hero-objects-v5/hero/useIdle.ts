import { useEffect, type RefObject } from 'react';

/* Ambient life for the hero. One controller, one object at a time: after the entrance has
 * settled it picks an object, sets data-idle on it (CSS in hero.css plays that object's own
 * small motion — an ear twitch, ice bobbing, a cord sway…), clears it, rests 2.5–6s, repeats.
 * Never the same object twice running. It skips objects that are hidden (phones), hovered,
 * mid-interaction (data-busy) or being dragged, and it stops entirely while the hero is off
 * screen, the tab is hidden, or the visitor prefers reduced motion. No React state: attributes only. */

const LENGTH: Record<string, number> = { rio: 1900, tea: 2400, lamp: 1900, flight: 3400, passport: 1500, tools: 1700, sign: 2200, lighter: 1300 };

export function useIdle(hero: RefObject<HTMLElement>, enabled: boolean) {
  useEffect(() => {
    const el = hero.current;
    if (!el || !enabled || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0, last = '', active: HTMLElement | null = null, onScreen = true;

    const candidates = () => [...el.querySelectorAll<HTMLElement>('.ho')].filter(o =>
      o.dataset.obj !== last && o.offsetParent !== null && !o.matches(':hover') && !o.hasAttribute('data-busy') && LENGTH[o.dataset.obj ?? '']);
    const stop = () => { clearTimeout(timer); if (active) { active.removeAttribute('data-idle'); delete el.dataset.idle; active = null; } };
    const rest = () => { clearTimeout(timer); timer = window.setTimeout(play, 2500 + Math.random() * 3500); };
    const play = () => {
      if (!onScreen || document.hidden) return;
      const pool = candidates();
      if (!pool.length) return rest();
      const o = pool[Math.floor(Math.random() * pool.length)], id = o.dataset.obj!;
      active = o; last = id; o.setAttribute('data-idle', ''); el.dataset.idle = id;
      timer = window.setTimeout(() => { if (active === o) { o.removeAttribute('data-idle'); delete el.dataset.idle; active = null; } rest(); }, LENGTH[id]);
    };
    // a click or press on an object marks it busy for a while, so idle never fights an interaction
    const busy = (e: Event) => {
      const o = (e.target as HTMLElement).closest<HTMLElement>('.ho'); if (!o) return;
      if (o === active) stop();
      o.setAttribute('data-busy', ''); window.setTimeout(() => o.removeAttribute('data-busy'), 4000);
    };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) rest(); else stop(); });
    const vis = () => { if (document.hidden) stop(); else if (onScreen) rest(); };
    io.observe(el); document.addEventListener('visibilitychange', vis); el.addEventListener('pointerdown', busy);
    timer = window.setTimeout(play, 3200);   // the entrance finishes first
    return () => { stop(); io.disconnect(); document.removeEventListener('visibilitychange', vis); el.removeEventListener('pointerdown', busy); };
  }, [hero, enabled]);
}

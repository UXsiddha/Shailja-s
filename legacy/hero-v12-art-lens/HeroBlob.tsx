import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../../lib/spring';

/* A soft light behind the hero's words (decision 0083): a large, diffused blob that follows the pointer inside the
 * hero with a little lag, appears as the pointer comes in and fades as it leaves.
 *
 * Three overlapping radial-gradient layers (periwinkle, cream, blue; colours per theme in home.css) chase the
 * pointer on springs of different stiffness, each with its own slow breathing offset and scale, so the shape
 * morphs and never reads as a circle; when the pointer rests it keeps drifting a little. Only transform and
 * opacity change (no blur filter), and the loop runs only while the hero is on screen and the blob is active.
 * Touch / no hover: no tracking; it drifts slowly on its own. Reduced motion: one still, soft glow.
 * pointer-events: none, under the words: it never blocks a link or a button. */

type L = { x: number; y: number; vx: number; vy: number; k: number; d: number; ph: number; r: number };

export default function HeroBlob({ host, away }: { host: React.RefObject<HTMLElement>; away: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const layers = useRef<(HTMLSpanElement | null)[]>([]);
  const awayRef = useRef(away);
  awayRef.current = away;
  const wake = useRef<() => void>(() => {});

  useEffect(() => {
    const sec = host.current, el = root.current; if (!sec || !el) return;
    const reduced = prefersReducedMotion();
    const touch = !matchMedia('(hover: hover) and (pointer: fine)').matches;
    const L: L[] = [
      { x: 0, y: 0, vx: 0, vy: 0, k: 70, d: 15, ph: 0.0, r: 1.00 },   // lead: periwinkle
      { x: 0, y: 0, vx: 0, vy: 0, k: 38, d: 11, ph: 2.1, r: 0.82 },   // lags: warm cream
      { x: 0, y: 0, vx: 0, vy: 0, k: 22, d: 8.5, ph: 4.2, r: 0.70 },  // lags most: blue
    ];
    let W = sec.clientWidth, H = sec.clientHeight;
    let tx = W / 2, ty = H * 0.42, inside = false, raf = 0, last = 0, t = 0, quietSince = 0;
    L.forEach(l => { l.x = tx; l.y = ty; });

    const paint = () => {
      // how deep into the hero's dusk the light is (0 up top … 1 near the navy): its colours mix towards night (home.css)
      el.style.setProperty('--bd', Math.max(0, Math.min(1, (L[0].y / H - 0.45) / 0.4)).toFixed(3));
      L.forEach((l, i) => {
        const s = layers.current[i]; if (!s) return;
        // breathing: a slow wander and a size pulse, out of phase per layer, so the outline keeps changing
        const wx = Math.sin(t * 0.55 + l.ph) * 26 + Math.sin(t * 0.23 + l.ph * 1.7) * 18;
        const wy = Math.cos(t * 0.47 + l.ph) * 20 + Math.cos(t * 0.19 + l.ph * 1.3) * 14;
        const sc = l.r * (1 + Math.sin(t * 0.6 + l.ph) * 0.07);
        const sx = sc * (1 + Math.sin(t * 0.37 + l.ph) * 0.06), sy = sc * (1 - Math.sin(t * 0.37 + l.ph) * 0.06);
        s.style.transform = `translate3d(${l.x + wx}px, ${l.y + wy}px, 0) translate(-50%, -50%) scale(${sx}, ${sy})`;
      });
    };

    if (reduced) { el.dataset.on = 'still'; paint(); return; }   // a still glow, no loop

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016); last = now; t += dt;
      if (touch) {                                               // ambient: a slow figure-of-eight round the middle
        tx = W * (0.5 + Math.sin(t * 0.21) * 0.22); ty = H * (0.42 + Math.sin(t * 0.33) * 0.12);
      }
      let moving = false;
      for (const l of L) {                                       // a damped spring per layer: smooth, slightly late
        const ax = (tx - l.x) * l.k - l.vx * l.d, ay = (ty - l.y) * l.k - l.vy * l.d;
        l.vx += ax * dt; l.vy += ay * dt; l.x += l.vx * dt; l.y += l.vy * dt;
        if (Math.abs(l.vx) + Math.abs(l.vy) > 2) moving = true;
      }
      paint();
      // keep going while it's on screen and either tracking, settling, fading out, or ambient on touch
      if (!moving && !inside && !touch) { if (!quietSince) quietSince = now; } else quietSince = 0;
      const asleep = awayRef.current || document.hidden || (quietSince && now - quietSince > 1200);
      if (!asleep) raf = requestAnimationFrame(tick); else last = 0;
    };
    const start = () => { if (!raf && !awayRef.current && !document.hidden) { quietSince = 0; raf = requestAnimationFrame(tick); } };
    wake.current = start;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const r = sec.getBoundingClientRect();
      tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!inside) { inside = true; el.dataset.on = 'on'; }
      start();
    };
    const leave = () => { inside = false; delete el.dataset.on; start(); };
    const resize = () => { W = sec.clientWidth; H = sec.clientHeight; };

    if (touch) { el.dataset.on = 'ambient'; start(); }
    else { sec.addEventListener('pointermove', move); sec.addEventListener('pointerleave', leave); }
    addEventListener('resize', resize);
    document.addEventListener('visibilitychange', start);
    return () => {
      cancelAnimationFrame(raf);
      sec.removeEventListener('pointermove', move); sec.removeEventListener('pointerleave', leave);
      removeEventListener('resize', resize); document.removeEventListener('visibilitychange', start);
    };
  }, [host]);

  // back on screen (ambient on touch, or settling): resume
  useEffect(() => { if (!away) wake.current(); }, [away]);

  return (
    <div ref={root} className="hx-blob" aria-hidden="true">
      {[0, 1, 2].map(i => <span key={i} ref={n => { layers.current[i] = n; }} className={`hx-blob__l hx-blob__l--${i + 1}`} />)}
    </div>
  );
}

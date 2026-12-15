import { useEffect, useRef, type ReactNode } from 'react';
import { prefersReducedMotion } from '../../lib/spring';

/* A magnifying lens over the hero heading (decision 0085, after blobtracker.framer.website's tracking window).
 * A circular lens follows the pointer over the heading with a little inertia, appears as the pointer comes onto the
 * heading and closes as it leaves. Inside it, an exact copy of the heading is scaled ~1.2× about the lens centre;
 * the original heading is masked out inside the same circle (with the same feathered edge), so the two never show
 * at once and nothing outside the lens changes. A hairline ring and a faint inner shadow make it read as glass.
 * The copy is aria-hidden, inert and unselectable; the real heading keeps its text, label and selection.
 * Desktop pointer only; off on touch and with reduced motion. */

const ZOOM = 1.22;

export default function HeroLens({ wrap, children }: { wrap: React.RefObject<HTMLDivElement>; children: ReactNode }) {
  const lens = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrap.current; if (!el || !lens.current) return;
    if (prefersReducedMotion() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, r = 0, tr = 0, raf = 0, placed = false, last = 0;
    const target = () => {
      const fs = parseFloat(getComputedStyle(el.querySelector('.hx__title') as Element).fontSize) || 120;
      return Math.max(52, Math.min(100, fs * 0.58));
    };
    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.12, last ? (now - last) / 1000 : 0.016); last = now;
      // inertia, by time (the same feel at any frame rate): position eases at ~14/s, the size at ~12/s
      const kp = 1 - Math.exp(-dt * 14), kr = 1 - Math.exp(-dt * 12);
      x += (tx - x) * kp; y += (ty - y) * kp; r += (tr - r) * kr;
      el.style.setProperty('--lx', `${x.toFixed(1)}px`);
      el.style.setProperty('--ly', `${y.toFixed(1)}px`);
      el.style.setProperty('--lr', `${Math.max(0, r).toFixed(1)}px`);
      const settled = Math.abs(tx - x) < 0.2 && Math.abs(ty - y) < 0.2 && Math.abs(tr - r) < 0.2;
      if (tr === 0 && r < 0.5) { el.classList.remove('is-lens'); r = 0; last = 0; return; }   // closed: drop the masks entirely
      if (!settled) raf = requestAnimationFrame(tick); else last = 0;
    };
    const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const b = el.getBoundingClientRect();
      tx = e.clientX - b.left; ty = e.clientY - b.top;
      if (!placed || tr === 0) { x = tx; y = ty; placed = true; }   // opens where the pointer is, then follows
      tr = target(); el.classList.add('is-lens'); go();
    };
    const leave = () => { tr = 0; go(); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); el.classList.remove('is-lens'); };
  }, [wrap]);

  return (
    <div ref={lens} className="hx-lens" aria-hidden="true" {...{ inert: '' }} style={{ '--zoom': ZOOM } as React.CSSProperties}>
      <div className="hx__title hx-lens__copy">{children}</div>
      <span className="hx-lens__ring" />
    </div>
  );
}

/* The light behind the glass (0130). Glass shows nothing over a flat page, so behind everything lie a few
 * large soft pools of colour (peach, periwinkle, rose, mint; radial gradients, no blur filter). As you
 * scroll they drift to new places, so each section sits over a different mix of light, and they lean a
 * little towards the pointer. A faint grain over them keeps the gradients from banding.
 * Transforms only. Reduced motion: they stay where they start. Not shown on the dark About book. */
import { useEffect, useRef } from 'react';
import { gsap, reducedMotion } from '../lib/scroll';

/* each pool: colour, size (vmax), and where it is (in vw, vh) at the top and at the bottom of the page */
const POOLS = [
  { c: 'var(--pool-peach)', s: 70, a: [62, -18], b: [-14, 40] },
  { c: 'var(--pool-blue)', s: 78, a: [-22, 30], b: [58, -10] },
  { c: 'var(--pool-rose)', s: 52, a: [30, 62], b: [70, 58] },
  { c: 'var(--pool-mint)', s: 58, a: [78, 70], b: [8, 82] },
];

export default function Ambient() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const els = [...root.current!.querySelectorAll<HTMLElement>('.amb__pool')];
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
    const place = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
      const t = Math.min(1, Math.max(0, scrollY / max));
      ptr.x += (ptr.tx - ptr.x) * 0.04; ptr.y += (ptr.ty - ptr.y) * 0.04;
      els.forEach((el, i) => {
        const p = POOLS[i], k = (i % 2 ? -1 : 1) * (1 + i * 0.4);
        // an s-curve between the two places, with a slow wave so they never move in step
        const e = t * t * (3 - 2 * t), wave = Math.sin(t * Math.PI * 2 + i) * 6;
        const x = (p.a[0] + (p.b[0] - p.a[0]) * e + wave) * innerWidth / 100 + ptr.x * 30 * k;
        const y = (p.a[1] + (p.b[1] - p.a[1]) * e) * innerHeight / 100 + ptr.y * 24 * k;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
    };
    place();
    if (reducedMotion()) { addEventListener('resize', place); return () => removeEventListener('resize', place); }
    const move = (e: PointerEvent) => { ptr.tx = e.clientX / innerWidth - 0.5; ptr.ty = e.clientY / innerHeight - 0.5; };
    addEventListener('pointermove', move, { passive: true });
    gsap.ticker.add(place);
    return () => { gsap.ticker.remove(place); removeEventListener('pointermove', move); };
  }, []);
  return (
    <div className="amb" ref={root} aria-hidden="true">
      {POOLS.map((p, i) => (
        <span key={i} className="amb__pool" style={{ width: `${p.s}vmax`, height: `${p.s}vmax`, marginLeft: `${-p.s / 2}vmax`, marginTop: `${-p.s / 2}vmax`, background: `radial-gradient(closest-side, ${p.c}, transparent)` }} />
      ))}
      <span className="amb__grain" />
    </div>
  );
}

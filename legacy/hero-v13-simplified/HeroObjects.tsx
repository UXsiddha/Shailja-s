import { useEffect, useRef } from 'react';
import { useScroll, useMotionValueEvent } from 'framer-motion';
import { prefersReducedMotion } from '../../lib/spring';

/* The hero's things (decisions 0084, 0086): three real 3D renders from the About archive, the Gwalior phone, the
 * passport and peach iced tea, at the edges of the hero, away from the words, the navigation and the buttons.
 * Motion, transform-only: each floats on its own slow cycle and shifts a little with the pointer and with scroll,
 * by depth. The loop runs only while the hero is on screen and the pointer has moved. Reduced motion: still. */

type Item = { id: string; depth: number; src: string; alt: string };
const ITEMS: Item[] = [
  { id: 'phone', depth: 1.0, src: '/assets/still/phone.webp', alt: '' },      // Gwalior, 0 km away: where it began
  { id: 'passport', depth: 0.7, src: '/assets/still/passport.webp', alt: '' }, // GWL → anywhere
  { id: 'peach', depth: 0.85, src: '/assets/still/peach.webp', alt: '' },      // peach iced tea, always
];

export default function HeroObjects({ host, away }: { host: React.RefObject<HTMLElement>; away: boolean }) {
  const layer = useRef<HTMLDivElement>(null);
  const awayRef = useRef(away); awayRef.current = away;

  // scroll: --sy from 0 (top) to 1 (hero gone)
  const { scrollYProgress } = useScroll({ target: host, offset: ['start start', 'end start'] });
  useMotionValueEvent(scrollYProgress, 'change', v => { layer.current?.style.setProperty('--sy', v.toFixed(4)); });

  // pointer: eased --px / --py in -1…1
  useEffect(() => {
    const sec = host.current, el = layer.current; if (!sec || !el) return;
    if (prefersReducedMotion() || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const tick = () => {
      raf = 0;
      x += (tx - x) * 0.07; y += (ty - y) * 0.07;
      el.style.setProperty('--px', x.toFixed(4)); el.style.setProperty('--py', y.toFixed(4));
      if (!awayRef.current && (Math.abs(tx - x) > 0.001 || Math.abs(ty - y) > 0.001)) raf = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      const r = sec.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1; ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const leave = () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(tick); };
    sec.addEventListener('pointermove', move); sec.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); sec.removeEventListener('pointermove', move); sec.removeEventListener('pointerleave', leave); };
  }, [host]);

  return (
    <div ref={layer} className="hxo" aria-hidden={false}>
      {ITEMS.map((it, i) => (
        <div key={it.id} className={`hxo__item hxo__item--${it.id}`} style={{ '--z': it.depth, '--i': i } as React.CSSProperties}>
          <div className="hxo__float">
            <img className="hxo__img" src={it.src} alt={it.alt} draggable={false} loading="eager" decoding="async" />
          </div>
        </div>
      ))}
    </div>
  );
}

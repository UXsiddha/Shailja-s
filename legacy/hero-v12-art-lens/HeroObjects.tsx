import { useEffect, useRef } from 'react';
import { useScroll, useMotionValueEvent } from 'framer-motion';
import { prefersReducedMotion } from '../../lib/spring';
import { store, useStore } from '../../lib/store';
import RioObject from './inline/RioObject';
import LampObject from './inline/LampObject';
import ToolsInline from './inline/ToolsInline';

/* The hero's things (decision 0084, after rezwanul.com's scattered artefacts): real 3D renders from the About
 * archive (the Gwalior phone, the passport, green tea, peach iced tea; public/assets/still) and the three working
 * objects (Rio says hello, the lamp switches warm mode, the tools fan out), set around the headline at different
 * sizes, angles and depths. A few overlap the words' edges; none sits over a word's body.
 *
 * Motion, all transform-only: each object floats on its own slow cycle; the layer shifts with the pointer
 * (--px/--py, eased) and with scroll (--sy), each object by its depth, so near things move more. One small loop,
 * running only while the hero is on screen and the pointer has moved recently. Reduced motion: still.
 * Mobile: four objects, above and below the words, never over them (home.css). */

type Item = { id: string; depth: number; src?: string; alt?: string; node?: 'rio' | 'lamp' | 'tools' };
const ITEMS: Item[] = [
  { id: 'phone', depth: 1.0, src: '/assets/still/phone.webp', alt: '' },
  { id: 'passport', depth: 0.7, src: '/assets/still/passport.webp', alt: '' },
  { id: 'green', depth: 0.5, src: '/assets/still/green.webp', alt: '' },
  { id: 'peach', depth: 0.85, src: '/assets/still/peach.webp', alt: '' },
  { id: 'rio', depth: 0.6, node: 'rio' },
  { id: 'lamp', depth: 0.4, node: 'lamp' },
  { id: 'tools', depth: 0.75, node: 'tools' },
];

export default function HeroObjects({ host, away }: { host: React.RefObject<HTMLElement>; away: boolean }) {
  const layer = useRef<HTMLDivElement>(null);
  const warm = useStore(s => s.warm);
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
            {it.src && <img className="hxo__img" src={it.src} alt={it.alt} draggable={false} loading="eager" decoding="async" />}
            {it.node === 'rio' && <span className="hxo__ill hxo__ill--rio"><RioObject /></span>}
            {it.node === 'lamp' && <span className="hxo__ill hxo__ill--lamp"><LampObject on={warm} onToggle={() => store.set({ warm: !store.get().warm })} /></span>}
            {it.node === 'tools' && <span className="hxo__ill hxo__ill--tools"><ToolsInline /></span>}
          </div>
        </div>
      ))}
    </div>
  );
}

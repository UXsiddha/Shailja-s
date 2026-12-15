import { useEffect, useRef, type ReactNode } from 'react';

/* A magnetic hold: within `radius` px of its centre the child leans toward the pointer (by `pull` of the
 * distance) and springs back when the pointer leaves. Writes `translate` straight to the element in a rAF.
 * Fine pointers only; nothing under reduced motion or on touch. */
export default function Magnetic({ children, radius = 140, pull = 0.32, className = '' }: { children: ReactNode; radius?: number; pull?: number; className?: string }) {
  const host = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = host.current;
    if (!el || !matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return;
    let raf = 0, x = 0, y = 0;
    const move = (e: PointerEvent) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(apply); };
    const apply = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy), reach = radius + Math.max(r.width, r.height) / 2;
      el.style.translate = d < reach ? `${(dx * pull).toFixed(1)}px ${(dy * pull).toFixed(1)}px` : '';
    };
    // listen only while it's on screen
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting) addEventListener('pointermove', move, { passive: true });
      else { removeEventListener('pointermove', move); el.style.translate = ''; }
    });
    io.observe(el);
    return () => { io.disconnect(); removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, [radius, pull]);
  return <span ref={host} className={`magnet ${className}`}>{children}</span>;
}

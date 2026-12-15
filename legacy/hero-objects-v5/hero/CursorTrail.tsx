import { useEffect, useRef, type RefObject } from 'react';

/* A soft light that follows the pointer across the paper — cyan through periwinkle, low alpha,
 * drawn under the objects and the text so it can never cover them. Fine pointers only; no loop
 * runs unless there are live points; off when the hero is off screen or motion is reduced. */
export default function CursorTrail({ hero }: { hero: RefObject<HTMLElement> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = hero.current, c = ref.current;
    // fine pointers only, no reduced motion, and not on low-power machines (≤ 4 cores), where it costs frames
    if (!el || !c || !matchMedia('(hover: hover) and (pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.hardwareConcurrency || 8) <= 4) return;
    const g = c.getContext('2d')!; const pts: { x: number; y: number; t: number }[] = [];
    let raf = 0, on = true, dirty: [number, number, number, number] | null = null;
    const LIFE = 650, R = 30;
    // soft dots pre-rendered once, cyan → periwinkle; each frame only stamps them (no gradients per frame)
    const sprites = [188, 204, 220, 236, 252].map(hue => {
      const s = document.createElement('canvas'); s.width = s.height = R * 2; const sg = s.getContext('2d')!;
      const grd = sg.createRadialGradient(R, R, 0, R, R, R); grd.addColorStop(0, `hsla(${hue}, 85%, 66%, 1)`); grd.addColorStop(1, `hsla(${hue}, 85%, 66%, 0)`);
      sg.fillStyle = grd; sg.fillRect(0, 0, R * 2, R * 2); return s;
    });
    // 1× resolution is plenty for a blur of light, and keeps the canvas cheap
    const size = () => { const r = el.getBoundingClientRect(); c.width = r.width; c.height = r.height; };
    const draw = () => {
      const now = performance.now();
      while (pts.length && now - pts[0].t > LIFE) pts.shift();
      if (dirty) g.clearRect(dirty[0], dirty[1], dirty[2] - dirty[0], dirty[3] - dirty[1]);
      let x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9;
      pts.forEach((p, i) => {
        const age = (now - p.t) / LIFE, r = R * (0.35 + 0.65 * (1 - age));
        g.globalAlpha = (1 - age) * 0.13;
        g.drawImage(sprites[Math.min(4, Math.floor((i / pts.length) * 5))], p.x - r, p.y - r, r * 2, r * 2);
        x1 = Math.min(x1, p.x - r); y1 = Math.min(y1, p.y - r); x2 = Math.max(x2, p.x + r); y2 = Math.max(y2, p.y + r);
      });
      dirty = pts.length ? [x1 - 2, y1 - 2, x2 + 2, y2 + 2] : null;
      raf = pts.length ? requestAnimationFrame(draw) : 0;
    };
    const move = (e: PointerEvent) => {
      if (!on || e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect(); pts.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() });
      if (pts.length > 24) pts.shift();
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (!on) { pts.length = 0; } });
    const ro = new ResizeObserver(size);
    size(); io.observe(el); ro.observe(el); el.addEventListener('pointermove', move);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); el.removeEventListener('pointermove', move); };
  }, [hero]);
  return <canvas ref={ref} className="hero__trail" aria-hidden="true" />;
}

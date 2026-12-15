/* The sky: puffy, flat-bottomed clouds drifting behind the whole page.
 *
 * Each cloud is a small inline SVG (overlapping round puffs on a flat base, white on
 * top fading to a pale blue underneath), in three depths: far (small, pale, slow),
 * mid, and near (big, partly off-screen). One rAF loop moves them:
 *   - auto: they drift sideways, bob gently and breathe; a cloud that leaves the
 *     right edge comes back on the left;
 *   - pointer: the whole sky shifts a little with the pointer (nearer clouds more),
 *     and clouds near the pointer swell and drift aside, then spring back;
 *   - click / tap on empty sky: the nearest cloud puffs up with a springy bounce;
 *   - scroll: depth parallax, wrapped so the sky never empties.
 * Cheap: ~12 transformed elements, paused in background tabs; with Motion off the
 * clouds are placed once and stay still. */
import { useEffect, useRef } from 'react';
import { useMotionOff } from '../lib/motion';

type Puff = { cx: number; cy: number; r: number };
type Cloud = {
  el: HTMLDivElement; w: number; depth: number;
  x: number; y0: number; speed: number; phase: number;
  px: number; py: number; vx: number; vy: number;   // pointer push offset + velocity
  s: number; sv: number;                              // spring scale
};

/** a cloud outline: 3–5 puffs, tallest near the middle, all sitting on one flat base */
function puffs(rand: () => number): Puff[] {
  const n = 3 + Math.floor(rand() * 3);
  const out: Puff[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const mid = 1 - Math.abs(t - 0.5) * 1.6;
    const r = 16 + mid * 22 + rand() * 8;
    out.push({ cx: 22 + t * 156 + (rand() - 0.5) * 10, cy: 78 - r * 0.62 - mid * 8, r });
  }
  return out;
}

function cloudSVG(p: Puff[], grad: string) {
  const circles = p.map(c => `<circle cx="${c.cx.toFixed(1)}" cy="${c.cy.toFixed(1)}" r="${c.r.toFixed(1)}"/>`).join('');
  const x0 = Math.min(...p.map(c => c.cx - c.r * 0.6)), x1 = Math.max(...p.map(c => c.cx + c.r * 0.6));
  return `<svg viewBox="0 0 200 100" aria-hidden="true"><g fill="url(#${grad})">${circles}<rect x="${x0.toFixed(1)}" y="56" width="${(x1 - x0).toFixed(1)}" height="30" rx="15"/></g></svg>`;
}

const LAYERS = [
  { n: 5, nMob: 3, w: [110, 210], depth: [0.15, 0.3], band: [0.02, 0.95], grad: 'cg-far', speed: [6, 10] },
  { n: 4, nMob: 2, w: [230, 380], depth: [0.4, 0.6], band: [0.05, 0.9], grad: 'cg-mid', speed: [10, 16] },
  { n: 3, nMob: 2, w: [460, 720], depth: [0.75, 1], band: [0.5, 1.05], grad: 'cg-near', speed: [14, 22] },
];

export default function Sky() {
  const ref = useRef<HTMLDivElement>(null);
  const off = useMotionOff();

  useEffect(() => {
    const root = ref.current!;
    let seed = 11;
    const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    let W = innerWidth, H = innerHeight;
    const k = () => Math.max(0.55, Math.min(1.15, W / 1440));
    const clouds: Cloud[] = [];
    const mobile = W < 700;
    LAYERS.forEach(L => {
      const n = mobile ? L.nMob : L.n;
      for (let i = 0; i < n; i++) {
        const el = document.createElement('div');
        el.className = `cloud cloud--${L.grad.slice(3)}`;
        el.innerHTML = cloudSVG(puffs(rand), L.grad);
        root.appendChild(el);
        clouds.push({
          el, w: lerp(L.w[0], L.w[1], rand()), depth: lerp(L.depth[0], L.depth[1], rand()),
          x: lerp(-0.1, 1, (i + rand() * 0.8) / n), y0: lerp(L.band[0], L.band[1], rand()),
          speed: lerp(L.speed[0], L.speed[1], rand()), phase: rand() * Math.PI * 2,
          px: 0, py: 0, vx: 0, vy: 0, s: 1, sv: 0,
        });
      }
    });

    let ptrX = -1e4, ptrY = -1e4, parX = 0, parY = 0, tParX = 0, tParY = 0;
    const place = (c: Cloud, t: number) => {
      const kk = k(), w = c.w * kk, h = w / 2;
      const span = W + w;
      const x = ((c.x * W) % span + span) % span - w;            // wraps across the screen
      const vSpan = H + h * 1.4;
      const yRaw = c.y0 * H - scrollY * (0.08 + c.depth * 0.32);
      const y = ((yRaw % vSpan) + vSpan) % vSpan - h * 0.7;      // parallax, wrapped
      const bob = Math.sin(t * 0.55 + c.phase) * (3 + c.depth * 7);
      const breathe = 1 + Math.sin(t * 0.4 + c.phase * 2) * 0.012;
      return { x: x + parX * c.depth + c.px, y: y + bob + parY * c.depth + c.py, w, h, sc: c.s * breathe };
    };
    const render = (t: number) => {
      for (const c of clouds) {
        const p = place(c, t);
        c.el.style.width = `${p.w.toFixed(0)}px`;
        c.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) scale(${p.sc.toFixed(4)})`;
      }
    };

    let raf = 0, last = performance.now();
    const t0 = last;
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (document.hidden) { last = now; return; }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = (now - t0) / 1000;
      parX += (tParX - parX) * 0.04; parY += (tParY - parY) * 0.04;
      for (const c of clouds) {
        c.x += (c.speed * (0.4 + c.depth) * dt) / W;
        // pointer: clouds near it swell and drift aside, then spring back
        const p = place(c, t);
        const dx = p.x + p.w / 2 - ptrX, dy = p.y + p.h * 0.6 - ptrY, d = Math.hypot(dx, dy);
        const reach = p.w * 0.75;
        const prox = d < reach ? 1 - d / reach : 0;
        const tx = prox ? (dx / (d || 1)) * prox * 60 * c.depth : 0;
        const ty = prox ? (dy / (d || 1)) * prox * 26 * c.depth : 0;
        c.vx += (tx - c.px) * 0.06 - c.vx * 0.22; c.vy += (ty - c.py) * 0.06 - c.vy * 0.22;
        c.px += c.vx; c.py += c.vy;
        c.sv += (1 + prox * 0.06 - c.s) * 0.12; c.sv *= 0.8; c.s += c.sv;
      }
      render(t);
    };

    const onMove = (e: PointerEvent) => {
      ptrX = e.clientX; ptrY = e.clientY;
      if (e.pointerType === 'mouse') { tParX = (e.clientX / W - 0.5) * -40; tParY = (e.clientY / H - 0.5) * -22; }
    };
    const onLeave = () => { ptrX = ptrY = -1e4; tParX = tParY = 0; };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a, button, input, textarea, .fcard, .fan__card')) return;
      const t = (performance.now() - t0) / 1000;
      let best: Cloud | null = null, bd = 1e9;
      for (const c of clouds) {
        const p = place(c, t);
        const d = Math.hypot(p.x + p.w / 2 - e.clientX, p.y + p.h * 0.6 - e.clientY);
        if (d < p.w * 0.6 && d < bd) { bd = d; best = c; }
      }
      if (best) best.sv += 0.09;
    };
    const onResize = () => { W = innerWidth; H = innerHeight; if (off) render(0); };
    const onScroll = () => { if (off) render(0); };

    addEventListener('resize', onResize);
    addEventListener('scroll', onScroll, { passive: true });
    if (off) render(0);
    else {
      addEventListener('pointermove', onMove, { passive: true });
      addEventListener('pointerdown', onDown, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
      raf = requestAnimationFrame(step);
    }
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', onResize); removeEventListener('scroll', onScroll);
      removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onDown);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      clouds.forEach(c => c.el.remove());
    };
  }, [off]);

  return (
    <div className="sky" aria-hidden="true" ref={ref}>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <defs>
          <linearGradient id="cg-near" x1="0" y1="10" x2="0" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset=".6" stopColor="#FAFCFF" />
            <stop offset="1" stopColor="#D9E8F8" />
          </linearGradient>
          <linearGradient id="cg-mid" x1="0" y1="10" x2="0" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset=".68" stopColor="#F5F9FE" />
            <stop offset="1" stopColor="#D3E4F6" />
          </linearGradient>
          <linearGradient id="cg-far" x1="0" y1="10" x2="0" y2="88" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#E2EDF9" />
          </linearGradient>
        </defs>
      </svg>
      <div className="sky__glow" />
    </div>
  );
}

import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../lib/spring';

/* A sunflower field at the end of the portfolio (decision 0090), in the pixel-grid / tiny-mosaic manner of the
 * landscape on Ishita Bhore's portfolio: a wide panorama of far hills, a mid-field of small sunflowers and a few
 * large ones in front, every flower on its own spring, swaying in a calm breeze with gusts that travel across.
 *
 * How it is drawn: each frame the scene is painted at very low resolution (one pixel = one cell) on an offscreen
 * canvas, then every cell is laid down as a small square with a gap on the visible, DPR-sharp canvas, so soft
 * edges become a dithered mosaic. Colours mix between a day and a night light by the page's --sky-day (the footer
 * sits at the night end of the sky). Runs at ~30 fps only while visible; reduced motion: one still frame.
 * The pointer adds a small local breeze. No library, no WebGL. */

type RGB = [number, number, number];
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgba = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

// [night, day]
const PAL: Record<string, [RGB, RGB]> = {
  far:    [[70, 78, 128], [178, 192, 226]],
  near:   [[52, 70, 92], [150, 176, 168]],
  ground: [[34, 52, 44], [112, 150, 96]],
  stem:   [[62, 100, 62], [88, 138, 72]],
  leaf:   [[78, 122, 70], [110, 162, 84]],
  leafDk: [[48, 82, 54], [74, 120, 64]],
  petal:  [[226, 176, 74], [250, 202, 70]],
  petal2: [[204, 144, 54], [236, 168, 48]],
  centre: [[78, 50, 28], [104, 66, 32]],
  dot:    [[52, 34, 20], [70, 44, 22]],
};

type Flower = { x: number; base: number; h: number; r: number; layer: number; ph: number; f: number; a: number; va: number; leaf: number };
type Gust = { x: number; v: number; w: number; s: number };

function rng(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

export default function SunflowerField() {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = wrap.current, canvas = cv.current; if (!host || !canvas) return;
    const g = canvas.getContext('2d'); if (!g) return;
    const low = document.createElement('canvas');
    const l = low.getContext('2d', { willReadFrequently: true }); if (!l) return;
    const reduced = prefersReducedMotion();

    let cols = 0, rows = 0, cell = 6, dpr = 1, flowers: Flower[] = [], hills: number[][] = [];
    let raf = 0, last = 0, t = 0, visible = false, day = 0, dayAt = 0, nextGust = 0.6;
    const gusts: Gust[] = [];
    let px = -1e9, pv = 0;   // pointer x (cells) and its recent horizontal speed

    const build = () => {
      const W = host.clientWidth, H = host.clientHeight;
      cell = W < 700 ? 5 : 6;
      dpr = Math.min(2, devicePixelRatio || 1);
      cols = Math.ceil(W / cell); rows = Math.ceil(H / cell);
      low.width = cols; low.height = rows;
      canvas.width = Math.round(cols * cell * dpr); canvas.height = Math.round(rows * cell * dpr);
      canvas.style.width = `${cols * cell}px`; canvas.style.height = `${rows * cell}px`;
      const r = rng(7);
      // hills: two silhouettes from a few summed sines
      hills = [0, 1].map(k => Array.from({ length: cols + 1 }, (_, x) => {
        const u = x / cols;
        return rows * (k ? 0.56 : 0.44) - (Math.sin(u * 5.3 + k * 2) * 0.08 + Math.sin(u * 11.7 + 1 + k) * 0.03 + Math.sin(u * 2.1 + k * 4) * 0.07) * rows;
      }));
      // flowers, sparser on phones; back to front
      const dens = W < 700 ? 0.6 : 1;
      const make = (n: number, layer: number, baseLo: number, baseHi: number, hLo: number, hHi: number, rLo: number, rHi: number) => {
        for (let i = 0; i < n; i++) {
          const x = (i + r() * 0.9) / n * (cols + 6) - 3;
          flowers.push({ x, base: rows * (baseLo + r() * (baseHi - baseLo)), h: hLo + r() * (hHi - hLo), r: rLo + r() * (rHi - rLo),
            layer, ph: r() * 6.28, f: 0.5 + r() * 0.45, a: 0, va: 0, leaf: r() });
        }
      };
      flowers = [];
      // 0093: a fuller field: far rows packed to the horizon, a dense mid-field, more tall ones in front
      make(Math.round(cols / 1.4 * dens), 0, 0.58, 0.68, rows * 0.03, rows * 0.07, 0.6, 1.0);   // far: a fine, hazy band at the horizon
      make(Math.round(cols / 2.4 * dens), 1, 0.7, 0.8, rows * 0.1, rows * 0.17, 1.1, 1.6);      // mid, back
      make(Math.round(cols / 3.2 * dens), 1, 0.8, 0.92, rows * 0.15, rows * 0.26, 1.4, 2.1);    // mid, front
      make(Math.round(cols / 12 * dens), 2, 1.03, 1.12, rows * 0.5, rows * 0.8, 3.4, 5.2);      // near: tall, rising above the rest
      flowers.sort((a, b) => a.base - b.base);                                                  // paint back to front
    };

    const P = (k: string) => mix(PAL[k][0], PAL[k][1], day);

    const head = (x: number, y: number, r: number, tilt: number, haze = 0) => {
      const H = (k: string) => haze ? mix(P(k), P('far'), haze) : P(k);
      l.save(); l.translate(x, y); l.rotate(tilt); l.scale(1, 0.9);
      // petals: a ring of small lobes, two tones, then the dark centre with seeds
      const n = r > 2.5 ? 14 : 10;
      for (let i = 0; i < n; i++) {
        const q = (i / n) * Math.PI * 2;
        l.fillStyle = rgba(i % 2 ? H('petal2') : H('petal'));
        l.beginPath(); l.ellipse(Math.cos(q) * r * 0.95, Math.sin(q) * r * 0.95, r * 0.52, r * 0.3, q, 0, 6.283); l.fill();
      }
      l.fillStyle = rgba(H('petal')); l.beginPath(); l.arc(0, 0, r * 0.78, 0, 6.283); l.fill();
      l.fillStyle = rgba(H('centre')); l.beginPath(); l.arc(0, 0, r * 0.52, 0, 6.283); l.fill();
      if (r > 2.5) { l.fillStyle = rgba(P('dot')); for (let k = 0; k < 5; k++) { l.beginPath(); l.arc(Math.cos(k * 1.3) * r * 0.24, Math.sin(k * 1.3) * r * 0.24, 0.45, 0, 6.283); l.fill(); } }
      l.restore();
    };

    const paint = () => {
      l.clearRect(0, 0, cols, rows);
      // far and near hills
      hills.forEach((hl, k) => {
        const c = P(k ? 'near' : 'far');
        const top = Math.min(...hl);
        const gr = l.createLinearGradient(0, top, 0, rows * 0.8);
        gr.addColorStop(0, rgba(c, k ? 0.32 : 0.14)); gr.addColorStop(0.5, rgba(c, k ? 0.58 : 0.3)); gr.addColorStop(1, rgba(c, k ? 0.72 : 0.42));
        l.fillStyle = gr; l.beginPath(); l.moveTo(0, rows);
        hl.forEach((y, x) => l.lineTo(x, y)); l.lineTo(cols, rows); l.closePath(); l.fill();
      });
      // the field's floor
      const gg = l.createLinearGradient(0, rows * 0.6, 0, rows);
      gg.addColorStop(0, rgba(P('ground'), 0)); gg.addColorStop(0.35, rgba(P('ground'), 0.85)); gg.addColorStop(1, rgba(P('ground'), 1));
      l.fillStyle = gg; l.fillRect(0, rows * 0.6, cols, rows * 0.4);
      // flowers, back to front
      for (const fl of flowers) {
        const bend = fl.a;
        const tx = fl.x + Math.sin(bend) * fl.h, ty = fl.base - Math.cos(bend) * fl.h;
        const cx = fl.x + Math.sin(bend * 0.45) * fl.h * 0.55, cy = fl.base - fl.h * 0.55;
        l.strokeStyle = rgba(fl.layer === 0 ? mix(P('stem'), P('far'), 0.5) : P('stem')); l.lineWidth = fl.layer === 2 ? 1.1 : fl.layer === 1 ? 0.75 : 0.5;
        l.beginPath(); l.moveTo(fl.x, fl.base); l.quadraticCurveTo(cx, cy, tx, ty); l.stroke();
        if (fl.layer > 0) {   // a leaf or two along the stem, following the bend
          const lr = fl.layer === 2 ? fl.r * 0.9 : fl.r * 0.8;
          for (let k = 0; k < (fl.layer === 2 ? 2 : 1); k++) {
            const u = 0.38 + k * 0.22, sx = fl.x + (cx - fl.x) * u * 1.6, sy = fl.base + (cy - fl.base) * u * 1.6, side = (k + (fl.leaf > 0.5 ? 1 : 0)) % 2 ? 1 : -1;
            l.save(); l.translate(sx, sy); l.rotate(side * 0.9 + bend * 0.8);
            l.fillStyle = rgba(k ? P('leafDk') : P('leaf')); l.beginPath(); l.ellipse(side * lr * 0.9, 0, lr, lr * 0.42, 0, 0, 6.283); l.fill(); l.restore();
          }
        }
        head(tx, ty, fl.r, bend * 0.6, fl.layer === 0 ? 0.55 : fl.layer === 1 ? 0.22 : 0);
      }
      // to the visible canvas: one square per cell, alpha from the scene; the last rows let go into the footer
      const img = l.getImageData(0, 0, cols, rows).data;
      g.clearRect(0, 0, canvas.width, canvas.height);
      const s = cell * dpr, sq = Math.max(1, Math.round((cell - 1) * dpr));
      for (let y = 0; y < rows; y++) {
        const fade = y > rows * 0.84 ? Math.max(0, 1 - (y - rows * 0.84) / (rows * 0.16)) : 1;
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4, a = img[i + 3] / 255 * fade;
          if (a < 0.04) continue;
          g.fillStyle = `rgba(${img[i]},${img[i + 1]},${img[i + 2]},${a.toFixed(2)})`;
          g.fillRect(Math.round(x * s), Math.round(y * s), sq, sq);
        }
      }
    };

    const step = (dt: number) => {
      t += dt;
      // gusts: now and then a wave of wind crosses the field, left to right, at its own speed and width
      nextGust -= dt;
      if (nextGust <= 0) { gusts.push({ x: -cols * 0.25, v: cols / (4 + Math.random() * 3), w: cols * (0.1 + Math.random() * 0.12), s: 0.24 + Math.random() * 0.2 }); nextGust = 2 + Math.random() * 3.5; }
      for (let i = gusts.length - 1; i >= 0; i--) { gusts[i].x += gusts[i].v * dt; if (gusts[i].x > cols * 1.3) gusts.splice(i, 1); }
      pv *= Math.exp(-dt * 3);
      for (const fl of flowers) {
        const amp = fl.layer === 2 ? 1 : fl.layer === 1 ? 0.72 : 0.45;
        let gust = 0; for (const q of gusts) { const d = (fl.x - q.x) / q.w; gust += q.s * Math.exp(-d * d); }
        const local = Math.max(-0.35, Math.min(0.35, pv * 0.02)) * Math.exp(-(((fl.x - px) / 26) ** 2));
        // a steady breeze: a slow wave that rolls through the field on its own, so it is always moving, plus each flower's own sway
        const breeze = 0.07 + Math.sin(fl.x * 0.045 - t * 1.1) * 0.06 + Math.sin(fl.x * 0.017 - t * 0.45) * 0.04;
        const target = (Math.sin(t * fl.f * 1.3 + fl.ph) * 0.05 + Math.sin(t * fl.f * 0.5 + fl.ph * 2) * 0.035 + breeze + gust + local) * amp;
        const k = fl.layer === 0 ? 30 : fl.layer === 1 ? 20 : 13, d = fl.layer === 0 ? 7 : 5;   // stiffer far away, softer up close
        fl.va += ((target - fl.a) * k - fl.va * d) * dt; fl.a += fl.va * dt;
      }
    };

    const readDay = (now: number) => {
      if (now - dayAt < 500) return; dayAt = now;
      const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sky-day'));
      day = Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0;
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      if (now - last >= 32) {   // ~30 fps is plenty for a breeze
        const dt = Math.min(0.1, last ? (now - last) / 1000 : 0.033); last = now;
        readDay(now); step(dt); paint();
      }
      raf = requestAnimationFrame(frame);
    };
    const start = () => { if (!raf && visible && !reduced) { last = 0; raf = requestAnimationFrame(frame); } };

    build(); readDay(performance.now() + 1000); paint();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { readDay(performance.now() + 1000); if (reduced) paint(); else start(); } }, { rootMargin: '100px 0px' });
    io.observe(host);
    const ro = new ResizeObserver(() => { build(); paint(); });
    ro.observe(host);
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect(); const x = (e.clientX - r.left) / cell;
      if (px > -1e8) pv += (x - px) * 0.6; px = x;
    };
    const leave = () => { px = -1e9; };
    if (!reduced) { canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerleave', leave); }
    document.addEventListener('visibilitychange', start);
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerleave', leave); document.removeEventListener('visibilitychange', start); };
  }, []);

  return (
    <div ref={wrap} className="sunfield" aria-hidden="true">
      <canvas ref={cv} className="sunfield__cv" />
    </div>
  );
}

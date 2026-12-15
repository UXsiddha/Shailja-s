/* =====================================================================
 * THE SUNFLOWER FIELD — the footer's closing scene.
 *
 * A panoramic meadow drawn in vector on one canvas: two hills under a golden-hour
 * haze, a dense band of tiny flowers at the horizon, mid-field rows, and detailed
 * sunflowers in front (stem, two leaves, two rings of petals, a textured seed head).
 *
 * Wind: a slow breeze rolls across the width all the time, and gusts travel left to
 * right in waves. Every flower is a damped spring towards the wind's lean, softer in
 * front and stiffer far away, so near and far flowers move at different speeds; leaves
 * lift and petals flutter with the local wind.
 *
 * ~30 fps only while visible, fewer flowers on phones, one still frame under reduced
 * motion. Colours come from the --meadow-* tokens (day: golden hour; night: moonlit).
 * ===================================================================== */
import { useEffect, useRef } from 'react';
import { onTheme, readTokens, withAlpha } from '../lib/theme';
import { prefersReducedMotion } from '../lib/motion';

const TOK = ['meadow-hill-far', 'meadow-hill-near', 'meadow-ground', 'meadow-stem', 'meadow-leaf',
  'meadow-petal-1', 'meadow-petal-2', 'meadow-seed', 'meadow-haze', 'meadow-sun'] as const;

type F = {
  x: number; z: number; yb: number; s: number;
  ang: number; vel: number; k: number; c: number; ph: number;
  petals: number; face: number; tilt: number; lean: number; leafA: number; leafB: number;
};

function rng(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}

export default function Meadow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = prefersReducedMotion();
    let tok = readTokens(TOK);
    let dark = document.documentElement.getAttribute('data-theme') === 'dark';
    let W = 0, H = 0, dpr = 1, horizon = 0;
    let flowers: F[] = [];
    let flies: { x: number; y: number; ph: number; sp: number }[] = [];
    const gusts: { x: number; v: number; w: number; a: number }[] = [];
    let nextGust = 0.6;

    function build() {
      const rect = canvas.getBoundingClientRect();
      W = rect.width; H = rect.height;
      dpr = Math.min(2, devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      horizon = H * 0.2;
      const r = rng(4242);
      const m = W < 640 ? 0.5 : W < 1024 ? 0.75 : 1;
      const dens = W / 1440;
      flowers = [];
      const add = (n: number, z0: number, z1: number) => {
        for (let i = 0; i < n; i++) {
          const z = z0 + (z1 - z0) * Math.pow(r(), 0.9);
          const front = z >= 0.66;
          const s = front ? 0.75 + ((z - 0.66) / 0.34) * 1.45 : 0.1 + Math.pow(z, 2.2) * 1.3;
          // the front row grows from below the frame, so heads stand tall in front of the field
          const yb = front ? H * (0.92 + (z - 0.66) * 0.9) : horizon + Math.pow(z, 1.35) * (H - horizon) * 1.02 + 6;
          flowers.push({
            x: r() * (W + 80) - 40, z, yb, s,
            ang: 0, vel: 0,
            k: 26 - z * 16, c: 4.5 - z * 1.8, ph: r() * Math.PI * 2,
            petals: z > 0.72 ? 20 : z > 0.4 ? 14 : 10,
            face: 0.72 + r() * 0.28, tilt: (r() - 0.5) * 0.5, lean: (r() - 0.5) * 0.12,
            leafA: 0.35 + r() * 0.15, leafB: 0.55 + r() * 0.15,
          });
        }
      };
      add(Math.round(300 * m * dens + 60), 0, 0.28);   // horizon band
      add(Math.round(120 * m * dens + 20), 0.28, 0.62); // mid-field
      add(Math.round(16 * m * dens + 5), 0.66, 1);      // foreground
      flowers.sort((a, b) => a.z - b.z);
      const rf = rng(99);
      flies = Array.from({ length: W < 640 ? 10 : 22 }, () => ({ x: rf() * W, y: horizon + rf() * (H - horizon) * 0.8, ph: rf() * 6, sp: 0.3 + rf() * 0.6 }));
    }

    const windAt = (x: number, t: number) => {
      let w = 0.1 + 0.11 * Math.sin(x * 0.0042 - t * 0.85) + 0.05 * Math.sin(x * 0.013 - t * 1.9 + 1.3);
      for (const g of gusts) { const d = (x - g.x) / g.w; w += g.a * Math.exp(-d * d); }
      return w;
    };

    function hill(yBase: number, amp: number, f1: number, f2: number, phase: number, col: string) {
      ctx!.fillStyle = col;
      ctx!.beginPath();
      ctx!.moveTo(0, H);
      for (let x = 0; x <= W + 20; x += 20) {
        const y = yBase - amp * (0.6 * Math.sin(x * f1 + phase) + 0.4 * Math.sin(x * f2 + phase * 2));
        ctx!.lineTo(x, y);
      }
      ctx!.lineTo(W, H); ctx!.closePath(); ctx!.fill();
    }

    function leaf(x: number, y: number, ang: number, len: number, wid: number) {
      const c = ctx!;
      c.save(); c.translate(x, y); c.rotate(ang);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(len * 0.45, -wid, len, wid * 0.15);
      c.quadraticCurveTo(len * 0.45, wid * 0.9, 0, 0);
      c.fill();
      c.restore();
    }

    function flower(f: F, t: number, wind: number) {
      const c = ctx!;
      const S = f.s;
      const len = 150 * S;
      const a = f.ang + f.lean;
      const hx = f.x + Math.sin(a) * len, hy = f.yb - Math.cos(a) * len;
      const cpx = f.x + Math.sin(a * 0.4) * len * 0.5, cpy = f.yb - len * 0.55;
      const far = f.z < 0.28;
      if (far) c.globalAlpha = 0.55 + f.z * 1.4;
      // stem
      c.strokeStyle = tok['meadow-stem'];
      c.lineWidth = Math.max(0.6, 5 * S);
      c.lineCap = 'round';
      // far away, stems disappear into the field: only the heads read
      if (f.z > 0.16) { c.beginPath(); c.moveTo(f.x, f.yb); c.quadraticCurveTo(cpx, cpy, hx, hy); c.stroke(); }
      if (!far) {
        // leaves lift with the wind
        c.fillStyle = tok['meadow-leaf'];
        const flut = reduce ? 0 : Math.sin(t * 3 + f.ph) * 0.08 * (0.4 + wind);
        for (const [u, side] of [[f.leafA, -1], [f.leafB, 1]] as const) {
          const lx = (1 - u) * (1 - u) * f.x + 2 * (1 - u) * u * cpx + u * u * hx;
          const ly = (1 - u) * (1 - u) * f.yb + 2 * (1 - u) * u * cpy + u * u * hy;
          const base = side < 0 ? Math.PI + 0.55 : -0.55;
          leaf(lx, ly, base + a * 0.6 - side * (wind * 0.35) + flut, 62 * S, 18 * S);
        }
      }
      // head: faces the light, nods with the wind
      const R = 30 * S;
      c.save();
      c.translate(hx, hy);
      c.rotate(a * 0.9 + f.tilt);
      c.scale(f.face, 1);
      if (far) {
        c.fillStyle = tok['meadow-petal-1'];
        c.beginPath(); c.arc(0, 0, Math.max(1.2, R * 1.05), 0, Math.PI * 2); c.fill();
        c.fillStyle = tok['meadow-seed'];
        c.beginPath(); c.arc(0, 0, Math.max(0.6, R * 0.45), 0, Math.PI * 2); c.fill();
      } else {
        const n = f.petals;
        for (let ring = 0; ring < 2; ring++) {
          c.fillStyle = ring === 0 ? tok['meadow-petal-2'] : tok['meadow-petal-1'];
          for (let i = 0; i < n; i++) {
            const pa = (i / n) * Math.PI * 2 + (ring === 0 ? Math.PI / n : 0);
            const fl = reduce ? 0 : Math.sin(t * 4 + i * 1.7 + f.ph) * 0.07 * (0.3 + wind * 2);
            const pl = R * (ring === 0 ? 0.95 : 1.05) * (1 + Math.sin(i * 2.1 + f.ph) * 0.06);
            c.save();
            c.rotate(pa + fl);
            c.beginPath();
            c.ellipse(0, -R * 0.42 - pl * 0.5, R * 0.19, pl * 0.55, 0, 0, Math.PI * 2);
            c.fill();
            c.restore();
          }
        }
        c.fillStyle = tok['meadow-seed'];
        c.beginPath(); c.arc(0, 0, R * 0.46, 0, Math.PI * 2); c.fill();
        if (f.z > 0.4) {
          // a golden rim of florets around the seed head
          c.strokeStyle = tok['meadow-petal-2']; c.lineWidth = Math.max(0.6, R * 0.06); c.globalAlpha = 0.8;
          c.beginPath(); c.arc(0, 0, R * 0.44, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1;
        }
        if (f.z > 0.7) {
          // seed texture: a few phyllotaxis dots catching the light
          c.fillStyle = tok['meadow-petal-2'];
          c.globalAlpha = 0.35;
          for (let i = 0; i < 34; i++) {
            const rr = Math.sqrt(i / 34) * R * 0.4, aa = i * 2.39996;
            c.fillRect(Math.cos(aa) * rr, Math.sin(aa) * rr, 1.2 * S + 0.4, 1.2 * S + 0.4);
          }
          c.globalAlpha = 1;
        }
      }
      c.restore();
      c.globalAlpha = 1;
    }

    function draw(t: number) {
      const c = ctx!;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      hill(horizon + 18, 16, 0.0031, 0.0071, 0.4, tok['meadow-hill-far']);
      hill(horizon + 46, 22, 0.0022, 0.0053, 2.1, tok['meadow-hill-near']);
      const gr = c.createLinearGradient(0, horizon + 40, 0, H);
      gr.addColorStop(0, tok['meadow-hill-near']); gr.addColorStop(1, tok['meadow-ground']);
      c.fillStyle = gr; c.fillRect(0, horizon + 60, W, H);

      let hazed = false;
      for (const f of flowers) {
        if (!hazed && f.z >= 0.3) {
          // atmospheric perspective over the far band
          const hz = c.createLinearGradient(0, horizon - 20, 0, horizon + (H - horizon) * 0.35);
          hz.addColorStop(0, tok['meadow-haze']); hz.addColorStop(1, withAlpha(tok['meadow-haze'], 0));
          c.fillStyle = hz; c.fillRect(0, horizon - 20, W, (H - horizon) * 0.4);
          hazed = true;
        }
        flower(f, t, Math.max(0, windAt(f.x, t)));
      }
      if (dark) {
        // fireflies in the night field
        for (const fl of flies) {
          const x = fl.x + Math.sin(t * 0.4 * fl.sp + fl.ph) * 30;
          const y = fl.y + Math.cos(t * 0.5 * fl.sp + fl.ph) * 14;
          const a = reduce ? 0.6 : 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.4 * fl.sp + fl.ph));
          const g = c.createRadialGradient(x, y, 0, x, y, 7);
          g.addColorStop(0, tok['meadow-sun']); g.addColorStop(1, withAlpha(tok['meadow-sun'], 0));
          c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - 7, y - 7, 14, 14);
        }
        c.globalAlpha = 1;
      }
    }

    function step(t: number, dt: number) {
      nextGust -= dt;
      if (nextGust <= 0) {
        gusts.push({ x: -400, v: 220 + Math.random() * 160, w: 160 + Math.random() * 220, a: 0.18 + Math.random() * 0.22 });
        nextGust = 2 + Math.random() * 3.5;
      }
      for (let i = gusts.length - 1; i >= 0; i--) { gusts[i].x += gusts[i].v * dt; if (gusts[i].x > W + 600) gusts.splice(i, 1); }
      for (const f of flowers) {
        const target = windAt(f.x, t) * (0.35 + f.z * 0.55) + Math.sin(t * (1.1 - f.z * 0.4) + f.ph) * 0.03;
        f.vel += ((target - f.ang) * f.k - f.vel * f.c) * dt;
        f.ang += f.vel * dt;
      }
    }

    build();
    if (!reduce) {
      // settle the springs so the first frame already leans with the breeze
      for (let i = 0; i < 60; i++) step(i / 30, 1 / 30);
    } else for (const f of flowers) f.ang = windAt(f.x, 0) * (0.35 + f.z * 0.55);

    let raf = 0, last = 0, visible = false, clock = 2;
    const loop = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      raf = requestAnimationFrame(loop);
      if (last && now - last < 32) return;
      const dt = last ? Math.min(0.06, (now - last) / 1000) : 1 / 30;
      last = now; clock += dt;
      step(clock, dt);
      draw(clock);
    };
    const start = () => { if (reduce) { draw(0); return; } if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { rootMargin: '100px' });
    io.observe(canvas);
    const onVis = () => { if (!document.hidden && visible) start(); };
    document.addEventListener('visibilitychange', onVis);
    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = window.setTimeout(() => { build(); draw(clock); }, 150); };
    addEventListener('resize', onResize);
    const off = onTheme(() => { tok = readTokens(TOK); dark = document.documentElement.getAttribute('data-theme') === 'dark'; draw(clock); });
    draw(clock);

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); clearTimeout(rt);
      document.removeEventListener('visibilitychange', onVis); removeEventListener('resize', onResize); off();
    };
  }, []);

  return <canvas ref={ref} className="meadow__canvas" aria-hidden="true" />;
}

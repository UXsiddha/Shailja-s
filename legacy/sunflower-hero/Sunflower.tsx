/* The hero sunflower: a few thousand particles on one 2D canvas.
 *
 *  Shape    stem and two leaves, a seed head laid out on the golden angle (phyllotaxis),
 *           and two rings of petals (13 inner, 21 outer), sampled as outline + fill points.
 *  Forming  particles drift in from around the hero and settle: stem first, then leaves,
 *           seeds from the centre outwards, then petals around the ring (about 3 s).
 *  Alive    every particle is on a spring to its place. The pointer pushes particles
 *           aside, a click or tap scatters them, and they spring back. The seed spiral
 *           turns slowly and the flower sways a little.
 *  Scroll   as the hero leaves the screen the flower loosens into drifting pollen.
 *  Calm     with the Motion switch off or reduced motion, it's drawn once, fully formed.
 *  Cheap    pre-rendered dot sprites, ~60 fps cap, fewer particles on small screens,
 *           paused while off screen or in a background tab. */
import { useEffect, useRef } from 'react';
import { useMotionOff } from '../lib/motion';

const COLORS = {
  seed: ['#2B1A0D', '#3D2511', '#553318', '#6E4320'],
  fleck: ['#9A6726', '#B88A35'],
  petal: ['#D9871C', '#E59F27', '#EDB536', '#F3C850', '#F7D96F'],
  stem: ['#4E6934', '#5E7A3C', '#6F8C47'],
  leaf: ['#557535', '#68873F', '#7E9C50', '#94B064'],
  pollen: ['#E8B53A', '#D9A23A'],
};
type Kind = 'seed' | 'petal' | 'stem' | 'leaf' | 'pollen';

type P = {
  kind: Kind;
  /* home, in flower space: head particles are polar (r, a) around the head centre;
     stem/leaf particles are (u, v) offsets from the stem base, in units of R */
  r: number; a: number; u: number; v: number;
  ring: number;            // petal ring index (for sway), or -1
  x: number; y: number; vx: number; vy: number;
  sx: number; sy: number;  // where it starts forming from
  delay: number; size: number; spr: number; alpha: number;
  dx: number; dy: number;  // scroll-drift direction
  swirl: number;
};

const GOLDEN = Math.PI * (3 - Math.sqrt(5));
const FORM_DUR = 1.35;

/** a soft round dot, pre-rendered once per colour */
function sprite(col: string) {
  const s = 32, c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  grd.addColorStop(0, col); grd.addColorStop(0.55, col); grd.addColorStop(1, col + '00');
  g.fillStyle = grd; g.beginPath(); g.arc(s / 2, s / 2, s / 2, 0, Math.PI * 2); g.fill();
  return c;
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(arr: T[]) => arr[(Math.random() * arr.length) | 0];
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export default function Sunflower({ heroRef }: { heroRef: React.RefObject<HTMLElement> }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const off = useMotionOff();

  useEffect(() => {
    const cv = canvasRef.current, hero = heroRef.current;
    if (!cv || !hero) return;
    const ctx = cv.getContext('2d')!;

    // sprites: one per colour, indexed
    const palette: string[] = [];
    const sprIndex = (col: string) => { let i = palette.indexOf(col); if (i < 0) { palette.push(col); i = palette.length - 1; } return i; };
    Object.values(COLORS).flat().forEach(sprIndex);
    const sprites = palette.map(sprite);

    let W = 0, H = 0, dpr = 1;
    let cx = 0, cy = 0, R = 160, baseX = 0, baseY = 0, stemLen = 0, fadeY = 1e9;
    let parts: P[] = [];

    /* --------------------------- layout --------------------------- */
    const layout = () => {
      const hr = hero.getBoundingClientRect();
      W = hr.width; H = hr.height;
      dpr = Math.min(devicePixelRatio || 1, W < 700 ? 1.5 : 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      cv.style.width = W + 'px'; cv.style.height = H + 'px';

      // keep the flower clear of the copy: measure the widest headline line
      const copy = hero.querySelector('.hero__copy')?.getBoundingClientRect();
      const lines = Array.from(hero.querySelectorAll('.hl__in')).map(e => e.getBoundingClientRect());
      const blocks = Array.from(hero.querySelectorAll('.hero__support, .hero__ctas')).map(e => e.getBoundingClientRect());
      const textRight = Math.max(copy ? copy.left : 0, ...lines.map(l => l.right), ...blocks.map(r => r.right)) - hr.left;
      const gutter = Math.max(20, Math.min(56, W * 0.039));
      fadeY = 1e9;
      if (copy && W > 860) {
        // desktop: in the open space right of the copy, growing up from the bottom
        const left = textRight + 40, right = W - gutter;
        R = Math.max(100, Math.min((right - left) * 0.42, H * 0.21, 250));
        cx = left + (right - left) * 0.55;
        cy = Math.max(120 + R * 1.05, H * 0.4);
      } else if (copy) {
        // phones and tablets: small, top right, above the copy
        const cTop = copy.top - hr.top;
        R = Math.max(54, Math.min(W * 0.22, (cTop - 100) / 2.1, 150));
        cx = W - gutter - R * 1.05;
        cy = cTop - 18 - R * 0.95;
        fadeY = cTop + 10; // the stem fades where it passes behind the copy
      } else {
        R = Math.min(W, H) * 0.2; cx = W * 0.75; cy = H * 0.4;
      }
      baseX = cx; baseY = cy;
      stemLen = (H + 40 - cy) / R;
    };

    /* --------------------------- the shape --------------------------- */
    const build = () => {
      const q = W < 640 ? 0.42 : W < 1100 ? 0.7 : 1;
      const list: P[] = [];
      const S = 0.37; // seed head radius, in R
      const add = (o: Partial<P> & { kind: Kind }) => {
        const ang = Math.random() * Math.PI * 2, dist = rnd(0.5, 1.4) * Math.max(W, H) * 0.6;
        list.push({
          r: 0, a: 0, u: 0, v: 0, ring: -1, x: 0, y: 0, vx: 0, vy: 0,
          sx: cx + Math.cos(ang) * dist, sy: cy + Math.sin(ang) * dist * 0.8,
          delay: 0, size: 1, spr: 0, alpha: 1,
          dx: rnd(-1, 1), dy: rnd(-1.2, -0.2), swirl: rnd(-1, 1),
          ...o,
        });
      };

      // stem: a gentle curve from the head down past the bottom of the hero
      const nStem = Math.round(260 * q * Math.min(1.6, stemLen / 3));
      for (let i = 0; i < nStem; i++) {
        const t = Math.random();
        const w = (0.045 - t * 0.012) * (Math.random() < 0.4 ? 1 : Math.random());
        add({ kind: 'stem', u: Math.sin(t * 2.2) * 0.12 + rnd(-1, 1) * w, v: S * 0.85 + t * stemLen,
          delay: 0.1 + t * 0.5, size: rnd(2.2, 3.4), spr: sprIndex(pick(COLORS.stem)), alpha: rnd(0.75, 1) });
      }
      // two leaves on opposite sides
      const leaves = [{ t: 0.3, side: -1 }, { t: 0.52, side: 1 }];
      leaves.forEach((L, li) => {
        const n = Math.round(260 * q);
        const ox = Math.sin(L.t * 2.2) * 0.12, oy = S * 0.85 + L.t * Math.min(stemLen, 3.2);
        const len = 1.05;
        // the leaf points outwards and a little up; n is its normal
        const dirx = L.side * Math.cos(0.5), diry = -Math.sin(0.5);
        const nx = -diry * L.side, ny = dirx * L.side;
        for (let i = 0; i < n; i++) {
          const t = Math.random();
          const half = Math.sin(Math.PI * Math.pow(t, 0.8)) * 0.24;
          const edge = Math.random() < 0.35;
          const s = edge ? (Math.random() < 0.5 ? -1 : 1) : rnd(-1, 1) * Math.sqrt(Math.random());
          const lx = t * len, ly = s * half - Math.sin(t * Math.PI) * 0.12; // slight curl
          const u = ox + lx * dirx + ly * nx;
          const v = oy + lx * diry + ly * ny;
          const rib = Math.abs(s) < 0.08;
          add({ kind: 'leaf', u, v, delay: 0.45 + li * 0.18 + t * 0.35, size: rnd(2.2, 3.4),
            spr: sprIndex(rib ? COLORS.stem[0] : pick(COLORS.leaf)), alpha: rnd(0.7, 1) });
        }
      });
      // petals: outer ring (21) behind, inner ring (13) in front
      const ring = (count: number, r0: number, r1: number, width: number, per: number, off0: number, delay0: number, ringIdx: number) => {
        for (let k = 0; k < count; k++) {
          const base = off0 + (k / count) * Math.PI * 2 + rnd(-0.04, 0.04);
          const lenJ = rnd(0.92, 1.06);
          const n = Math.round(per * q);
          for (let i = 0; i < n; i++) {
            const t = Math.pow(Math.random(), 0.85);
            const half = Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.04)), 0.75) * width * (1 - t * 0.25);
            const edge = Math.random() < 0.4;
            const s = edge ? (Math.random() < 0.5 ? -1 : 1) * rnd(0.85, 1) : rnd(-1, 1);
            const rr = r0 + (r1 - r0) * lenJ * t;
            const aa = base + (s * half) / Math.max(rr, 0.2);
            const ci = Math.min(COLORS.petal.length - 1, Math.max(0, Math.floor(t * 4.2 + rnd(-0.6, 0.6))));
            add({ kind: 'petal', r: rr, a: aa, ring: ringIdx * 100 + k,
              delay: delay0 + (k / count) * 0.45 + t * 0.2, size: rnd(2.4, 3.8),
              spr: sprIndex(COLORS.petal[ci]), alpha: rnd(0.8, 1) });
          }
        }
      };
      ring(21, S * 0.86, 1.0, 0.13, 120, 0, 1.05, 0);
      ring(13, S * 0.82, 0.8, 0.12, 92, Math.PI / 13, 0.95, 1);
      // seeds: phyllotaxis, darkest in the centre, golden flecks at the rim
      const nSeed = Math.round(1100 * Math.max(q, 0.6));
      for (let i = 0; i < nSeed; i++) {
        const f = (i + 0.5) / nSeed;
        const rr = S * Math.sqrt(f);
        const col = f > 0.86 && Math.random() < 0.35 ? pick(COLORS.fleck) : COLORS.seed[Math.min(3, Math.floor(f * 3.2 + rnd(-0.4, 0.4)))] ?? COLORS.seed[3];
        add({ kind: 'seed', r: rr, a: i * GOLDEN, delay: 0.55 + f * 0.55, size: rnd(2.6, 3.6) * (0.85 + f * 0.3),
          spr: sprIndex(col), alpha: 1 });
      }
      // pollen floating around the head
      const nPollen = Math.round(120 * q);
      for (let i = 0; i < nPollen; i++) {
        add({ kind: 'pollen', r: rnd(0.9, 2.1), a: rnd(0, Math.PI * 2), delay: rnd(1.2, 2.4), size: rnd(1.4, 2.6),
          spr: sprIndex(pick(COLORS.pollen)), alpha: rnd(0.25, 0.6) });
      }
      // draw order: stem, leaves, outer petals, inner petals, seeds, pollen
      const order: Record<Kind, number> = { stem: 0, leaf: 1, petal: 2, seed: 4, pollen: 5 };
      list.sort((A, B) => (order[A.kind] + (A.kind === 'petal' && A.ring >= 100 ? 1 : 0)) - (order[B.kind] + (B.kind === 'petal' && B.ring >= 100 ? 1 : 0)));
      list.forEach(p => { p.x = p.sx; p.y = p.sy; });
      parts = list;
    };

    /* --------------------------- motion --------------------------- */
    let t0 = performance.now(), last = t0, raf = 0, running = false;
    let px = -1e4, py = -1e4, pInside = false;
    let parX = 0, parY = 0, tParX = 0, tParY = 0;
    let scrollP = 0;

    /** where particle p wants to be at time t (seconds) */
    const homeOf = (p: P, t: number, out: { x: number; y: number }) => {
      const sway = Math.sin(t * 0.55) * 0.018 + Math.sin(t * 1.3) * 0.006;
      const breathe = 1 + Math.sin(t * 1.1) * 0.012;
      const hx = baseX + parX, hy = baseY + parY;
      if (p.kind === 'stem' || p.kind === 'leaf') {
        // the stem bends from its base: more sway higher up
        const bend = sway * Math.max(0, stemLen - p.v) * 0.25;
        out.x = baseX + (p.u + bend) * R + parX * Math.max(0, 1 - p.v / 3);
        out.y = baseY + p.v * R + parY * Math.max(0, 1 - p.v / 3);
        return;
      }
      let a = p.a, r = p.r * breathe;
      if (p.kind === 'seed') a += t * 0.06;
      else if (p.kind === 'petal') a += sway + Math.sin(t * 0.9 + p.ring) * 0.012;
      else { a += t * 0.08 * (p.swirl > 0 ? 1 : -1); r += Math.sin(t * 0.7 + p.swirl * 5) * 0.06; }
      out.x = hx + Math.cos(a) * r * R + sway * R * 0.6;
      out.y = hy + Math.sin(a) * r * R * 0.97;
    };

    const tmp = { x: 0, y: 0 };
    const step = (now: number) => {
      const dt = Math.min(2.2, (now - last) / 16.67);
      last = now;
      const t = (now - t0) / 1000;
      parX += (tParX - parX) * 0.05 * dt; parY += (tParY - parY) * 0.05 * dt;
      const rp = Math.max(70, R * 0.5), rp2 = rp * rp;
      const damp = Math.pow(0.86, dt);
      for (const p of parts) {
        homeOf(p, t, tmp);
        let tx = tmp.x, ty = tmp.y, k = 0.05;
        const local = t - p.delay;
        if (local < FORM_DUR) {
          const e = local <= 0 ? 0 : ease(local / FORM_DUR);
          const sw = Math.sin(Math.PI * e) * p.swirl * R * 0.8;
          const dx = tx - p.sx, dy = ty - p.sy, len = Math.hypot(dx, dy) || 1;
          tx = p.sx + dx * e - (dy / len) * sw;
          ty = p.sy + dy * e + (dx / len) * sw;
          k = 0.16;
        }
        // spring towards the target
        p.vx += (tx - p.x) * k * dt;
        p.vy += (ty - p.y) * k * dt;
        // the pointer pushes particles aside
        if (pInside) {
          const ddx = p.x - px, ddy = p.y - py, d2 = ddx * ddx + ddy * ddy;
          if (d2 < rp2 && d2 > 0.01) {
            const d = Math.sqrt(d2), f = (1 - d / rp) ** 2 * 2.4 * dt;
            p.vx += (ddx / d) * f; p.vy += (ddy / d) * f;
          }
        }
        p.vx *= damp; p.vy *= damp;
        p.x += p.vx * dt; p.y += p.vy * dt;
      }
    };

    const draw = (formed: boolean) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const u = R / 180;
      // a faint warm halo behind the head
      const g = ctx.createRadialGradient(baseX + parX, baseY + parY, R * 0.2, baseX + parX, baseY + parY, R * 1.7);
      g.addColorStop(0, `rgba(246, 205, 110, ${0.28 * (1 - scrollP)})`); g.addColorStop(1, 'rgba(246, 205, 110, 0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      const sp = scrollP * scrollP;
      for (const p of parts) {
        let x = formed ? p.x : p.x, y = p.y;
        if (sp > 0) { x += p.dx * sp * R * 1.6; y += p.dy * sp * R * 1.8; }
        const s = p.size * Math.max(0.75, u);
        const behind = y > fadeY && (p.kind === 'stem' || p.kind === 'leaf') ? 0.28 : 1;
        ctx.globalAlpha = p.alpha * (1 - sp * 0.85) * behind;
        ctx.drawImage(sprites[p.spr], x - s, y - s, s * 2, s * 2);
      }
      ctx.globalAlpha = 1;
    };

    const settle = () => {
      // jump everything to its final place (no motion)
      const t = 4;
      for (const p of parts) { homeOf(p, t, tmp); p.x = tmp.x; p.y = tmp.y; p.vx = p.vy = 0; p.delay = -10; }
      t0 = performance.now() - t * 1000;
    };

    let lastFrame = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - lastFrame < 15) return; // ~60 fps cap on fast displays
      lastFrame = now;
      step(now);
      draw(false);
    };
    const start = () => { if (running || off) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    /* --------------------------- input --------------------------- */
    const toLocal = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const onMove = (e: PointerEvent) => {
      [px, py] = toLocal(e); pInside = true;
      if (e.pointerType === 'mouse') { tParX = (px / W - 0.5) * -R * 0.12; tParY = (py / H - 0.5) * -R * 0.08; }
    };
    const onLeave = () => { pInside = false; px = py = -1e4; tParX = tParY = 0; };
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('a, button')) return;
      const [x, y] = toLocal(e);
      const rc = R * 1.4;
      for (const p of parts) {
        const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1;
        if (d < rc) { const f = (1 - d / rc) ** 1.2 * rnd(14, 30); p.vx += (dx / d) * f; p.vy += (dy / d) * f - 2; }
      }
    };
    const onScroll = () => {
      const r = hero.getBoundingClientRect();
      scrollP = Math.min(1, Math.max(0, -r.top / (r.height * 0.85)));
      if (off) draw(true);
    };

    /* --------------------------- lifecycle --------------------------- */
    const init = () => { layout(); build(); if (off) { settle(); draw(true); } };
    // wait for the web font so the headline (which the layout reads) is final
    let alive = true;
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      if (!alive) return;
      init();
      if (!off) { t0 = performance.now(); start(); }
    });

    let rT = 0, lastW = innerWidth;
    const onResize = () => {
      clearTimeout(rT);
      rT = window.setTimeout(() => {
        // ignore height-only changes from mobile browser bars
        if (Math.abs(innerWidth - lastW) < 2 && running) return;
        lastW = innerWidth;
        layout(); build(); settle(); draw(true);
      }, 150);
    };

    const io = new IntersectionObserver(([en]) => { if (en.isIntersecting && !document.hidden) start(); else stop(); });
    io.observe(hero);
    const onVis = () => { if (document.hidden) stop(); else if (hero.getBoundingClientRect().bottom > 0) start(); };

    if (!off) {
      hero.addEventListener('pointermove', onMove, { passive: true });
      hero.addEventListener('pointerleave', onLeave);
      hero.addEventListener('pointerdown', onDown, { passive: true });
    }
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVis);

    return () => {
      alive = false; stop(); io.disconnect(); clearTimeout(rT);
      hero.removeEventListener('pointermove', onMove);
      hero.removeEventListener('pointerleave', onLeave);
      hero.removeEventListener('pointerdown', onDown);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [off, heroRef]);

  return <canvas ref={canvasRef} className="hero__flower" aria-hidden="true" />;
}

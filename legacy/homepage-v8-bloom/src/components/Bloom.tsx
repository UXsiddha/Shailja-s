/* =====================================================================
 * THE BLOOM — one canvas that is both the preloader and the hero sculpture.
 *
 * Particles drift over the ivory page, then gather into a sunflower:
 * golden seeds first (phyllotaxis, golden angle), then the petals one by one
 * around the head, then green particles for the stem, leaves and bracts. The
 * finished flower glides up into the hero, translucent glass petals light up
 * behind it, and it keeps breathing gently, with depth parallax on the pointer.
 *
 * Rules: the formation is ~2.3 s, any input fast-forwards it, it plays once per
 * session (later visits do a short settle), reduced motion draws the formed
 * flower still, and the loop pauses whenever the hero is off screen.
 * ===================================================================== */
import { useEffect, useRef } from 'react';
import { onTheme, readTokens, withAlpha } from '../lib/theme';
import { prefersReducedMotion } from '../lib/motion';

type Kind = 0 | 1 | 2 | 3; // seed, petal, green, dust
type P = {
  kind: Kind;
  // local target in flower units (R = 1), recomputed on layout for green parts
  lx: number; ly: number;
  // stored parameters for green parts: part (0 stem, 1/2 leaves, 3 bract), u along, s across
  part: number; u: number; s: number;
  petal: number;      // petal index (or -1)
  depth: number;      // 0 far … 1 near
  size: number;
  ci: number;         // palette index
  a: number;          // base alpha
  delay: number; dur: number;
  fx: number; fy: number;  // free position, normalised
  ph: number; sp: number;  // wander phase / speed
  curl: number;
  spark: boolean;
};

const PAL = ['flower-seed-1', 'flower-seed-2', 'flower-seed-3', 'flower-petal-1', 'flower-petal-2', 'flower-petal-3',
  'flower-leaf-1', 'flower-leaf-2', 'flower-spark', 'flower-dust', 'flower-glass', 'flower-glass-edge', 'flower-alpha'] as const;

const GOLDEN = Math.PI * (3 - Math.sqrt(5)); // ≈ 137.5°
const OUTER = 21, INNER = 13;
const SEED_R = 0.36;

// deterministic random so the flower looks the same on every visit
function rng(seed: number) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
}

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** petal half-width profile along its length: narrow base, full belly, pointed tip */
const petalW = (t: number) => Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.85);

function petalGeom(k: number, ring: 0 | 1) {
  const n = ring === 1 ? OUTER : INNER;
  const ang = (k / n) * Math.PI * 2 + (ring === 0 ? Math.PI / n : 0) - Math.PI / 2;
  const r0 = SEED_R * 0.9;
  const len = (ring === 1 ? 0.64 : 0.52) * (1 + 0.07 * Math.sin(k * 2.3 + ring));
  const wid = (ring === 1 ? 0.15 : 0.13);
  const twist = Math.sin(k * 1.7 + ring * 3) * 0.6;
  return { ang, r0, len, wid, twist };
}

function build(q: number) {
  const r = rng(20261202);
  const ps: P[] = [];
  const base = (kind: Kind): P => ({
    kind, lx: 0, ly: 0, part: -1, u: 0, s: 0, petal: -1, depth: r(), size: 1, ci: 0, a: 1,
    delay: 0, dur: 1, fx: r(), fy: r(), ph: r() * Math.PI * 2, sp: 0.4 + r() * 0.8,
    curl: (r() - 0.5) * 2, spark: false,
  });

  // — green: stem, two leaves, bracts between petals (drawn first, behind) —
  const nStem = Math.round(260 * q), nLeaf = Math.round(340 * q), nBract = Math.round(130 * q);
  for (let i = 0; i < nStem; i++) {
    const p = base(2); p.part = 0; p.u = r(); p.s = (r() - 0.5) * 2;
    p.ci = r() < 0.6 ? 6 : 7; p.size = 1 + r() * 1.3; p.a = 0.8 + r() * 0.2;
    p.delay = 1.25 + p.u * 0.45 + r() * 0.15; p.dur = 0.85; ps.push(p);
  }
  for (const leaf of [1, 2]) for (let i = 0; i < nLeaf; i++) {
    const p = base(2); p.part = leaf;
    const mode = r();
    p.u = Math.pow(r(), 0.9);
    const w = Math.pow(Math.sin(Math.PI * p.u), 0.8);
    if (mode < 0.32) p.s = (r() < 0.5 ? -1 : 1) * w;          // outline
    else if (mode < 0.48) p.s = 0;                            // midrib
    else if (mode < 0.62) {                                    // veins
      const v = Math.floor(r() * 5) / 5 + 0.1; const along = r();
      p.u = clamp(v + along * 0.18, 0, 1); p.s = (r() < 0.5 ? -1 : 1) * along * Math.pow(Math.sin(Math.PI * p.u), 0.8) * 0.95;
    } else p.s = (r() * 2 - 1) * w;                            // fill
    p.ci = mode < 0.48 ? 6 : (r() < 0.5 ? 7 : 6); p.size = 1.1 + r() * 1.5; p.a = 0.75 + r() * 0.25;
    p.delay = 1.45 + p.u * 0.4 + (leaf - 1) * 0.12 + r() * 0.12; p.dur = 0.85; ps.push(p);
  }
  for (let i = 0; i < nBract; i++) {
    const p = base(2); p.part = 3; p.u = r(); p.s = (r() - 0.5) * 2;
    p.petal = Math.floor(r() * OUTER); p.ci = 6; p.size = 0.9 + r(); p.a = 0.75;
    p.delay = 1.2 + r() * 0.3; p.dur = 0.8; ps.push(p);
  }

  // — petals: back ring then front ring, each sampled inside its outline —
  for (const ring of [0, 1] as const) {
    const n = ring === 1 ? OUTER : INNER;
    const per = Math.round((ring === 1 ? 110 : 80) * q);
    for (let k = 0; k < n; k++) {
      const g = petalGeom(k, ring);
      for (let i = 0; i < per; i++) {
        const p = base(1); p.petal = k + (ring === 1 ? INNER : 0);
        const mode = r();
        let t = Math.pow(r(), 0.85), s: number;
        if (mode < 0.34) s = (r() < 0.5 ? -1 : 1) * petalW(t);        // outline
        else if (mode < 0.46) s = (r() - 0.5) * 0.12;                  // midrib
        else s = (r() * 2 - 1) * petalW(t) * 0.92;                     // fill
        if (mode < 0.34 && r() < 0.15) t = 0.97 + r() * 0.03;          // tips
        const along = g.r0 + t * g.len;
        const across = s * g.wid + g.twist * t * t * g.wid * 0.6;
        p.lx = Math.cos(g.ang) * along - Math.sin(g.ang) * across;
        p.ly = Math.sin(g.ang) * along + Math.cos(g.ang) * across;
        p.u = t; p.s = s;
        p.ci = t < 0.22 || Math.abs(s) < 0.08 ? 4 : (mode < 0.34 && r() < 0.5 ? 5 : (ring === 0 ? 4 : 3));
        if (ring === 0 && r() < 0.4) p.ci = 4;
        p.size = 1.3 + r() * 1.6; p.a = (ring === 0 ? 0.85 : 0.95) * (0.85 + r() * 0.15);
        p.spark = r() < 0.06;
        p.delay = (ring === 1 ? 0.95 : 0.82) + (k / n) * (ring === 1 ? 0.75 : 0.55) + r() * 0.1;
        p.dur = 0.85;
        ps.push(p);
      }
    }
  }

  // — seed head: phyllotaxis, dark centre to a golden rim of florets —
  const nSeed = Math.round(820 * Math.max(q, 0.7));
  for (let i = 0; i < nSeed; i++) {
    const p = base(0);
    const rr = Math.sqrt((i + 0.5) / nSeed);
    const a = i * GOLDEN;
    p.lx = Math.cos(a) * rr * SEED_R; p.ly = Math.sin(a) * rr * SEED_R;
    p.u = rr;
    // lighter seeds over the dark disc give the head its spiral texture; golden florets at the rim
    p.ci = rr < 0.86 ? (r() < 0.55 ? 1 : 2) : 2;
    if (rr > 0.9 && r() < 0.4) p.ci = 3;
    p.size = 0.9 + rr * 1.5 + r() * 0.4; p.a = 0.88 + r() * 0.12;
    p.spark = rr > 0.6 && r() < 0.05;
    p.delay = 0.2 + rr * 0.35 + r() * 0.35; p.dur = 0.95;
    ps.push(p);
  }

  // — ambient dust: never forms; floats around the flower in depth —
  const nDust = Math.round(420 * q);
  const dust: P[] = [];
  for (let i = 0; i < nDust; i++) {
    const p = base(3);
    p.ci = r() < 0.55 ? 9 : r() < 0.7 ? 3 : r() < 0.5 ? 7 : 5;
    p.size = 0.7 + Math.pow(r(), 2) * 2.6; p.a = 0.18 + p.depth * 0.4;
    p.spark = r() < 0.08;
    dust.push(p);
  }
  return { ps, dust };
}

export type BloomProps = {
  /** fires once, when the flower is complete and starts gliding into the hero */
  onFormed: () => void;
  /** where the hero copy starts (px from the top of the hero), so the flower sits above and behind it */
  copyTopRef: React.RefObject<HTMLElement>;
};

export default function Bloom({ onFormed, copyTopRef }: BloomProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const formedCb = useRef(onFormed);
  formedCb.current = onFormed;

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d');
    const root = document.documentElement;
    if (!ctx) { formedCb.current(); return; } // graceful fallback: just show the hero

    const reduce = prefersReducedMotion();
    const forming = root.classList.contains('is-forming') && !reduce;
    const quick = !forming && !reduce; // returning visitor: short settle, no full formation

    let W = 0, H = 0, dpr = 1, maxDpr = 2;
    let q = 1;
    let pal = readTokens(PAL);
    let ps: P[] = [], dust: P[] = [];
    // flower placement
    let heroCx = 0, heroCy = 0, heroR = 100, formCx = 0, formCy = 0, formR = 100, stemLen = 3;

    const sizeQ = () => (innerWidth < 640 ? 0.45 : innerWidth < 1024 ? 0.7 : 1);

    function layout() {
      const rect = canvas.parentElement!.getBoundingClientRect();
      W = rect.width; H = rect.height;
      dpr = Math.min(maxDpr, devicePixelRatio || 1);
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';

      const copy = copyTopRef.current;
      const copyTop = copy ? copy.offsetTop : H * 0.48;
      const mobile = W < 640;
      const top = mobile ? 76 : 96; // clear of the header
      // the head sits above the headline; its lower petals tuck just behind the first line
      heroR = clamp(Math.min((copyTop - top) / 1.55, W * (mobile ? 0.4 : 0.2)), 80, 280);
      heroCx = W / 2;
      heroCy = Math.max(top + heroR, copyTop - heroR * 0.55);
      formR = clamp(Math.min(W, innerHeight) * (mobile ? 0.36 : 0.3), 110, 300);
      formCx = W / 2; formCy = Math.min(H, innerHeight) * 0.46;
      stemLen = (H - heroCy) / heroR + 0.6;

      // green targets depend on the stem length
      const leafAt = [0, 0.16, 0.27];
      for (const p of ps) {
        if (p.kind !== 2) continue;
        if (p.part === 0) {
          const y = 0.25 + p.u * stemLen;
          const w = 0.045 * (1 - p.u * 0.35);
          p.lx = Math.sin(p.u * 2.2) * 0.08 + p.s * w; p.ly = y;
        } else if (p.part === 1 || p.part === 2) {
          const side = p.part === 1 ? -1 : 1;
          const su = leafAt[p.part];
          const ax = Math.sin(su * 2.2) * 0.08, ay = 0.25 + su * stemLen;
          const len = 1.05, wid = 0.32;
          const ang = side < 0 ? Math.PI + 0.35 : -0.35; // leaves rise from the stem, then droop
          const t = p.u;
          const along = t * len;
          const droop = t * t * 0.32;
          const across = p.s * wid * Math.pow(Math.sin(Math.PI * t), 0.8) * (p.s === 0 ? 0 : 1);
          const cx = Math.cos(ang), sy = Math.sin(ang);
          p.lx = ax + cx * along - sy * across;
          p.ly = ay + sy * along + cx * across + droop;
        } else if (p.part === 3) {
          // bracts peek out between the outer petals
          const ang = ((p.petal + 0.5) / OUTER) * Math.PI * 2 - Math.PI / 2;
          const along = SEED_R * 0.95 + p.u * 0.16;
          const across = p.s * 0.03 * (1 - p.u);
          p.lx = Math.cos(ang) * along - Math.sin(ang) * across;
          p.ly = Math.sin(ang) * along + Math.cos(ang) * across;
        }
      }
    }

    function init() {
      q = sizeQ();
      const b = build(q);
      ps = b.ps; dust = b.dust;
      if (quick) for (const p of ps) { p.delay = Math.random() * 0.25; p.dur = 0.7 + Math.random() * 0.3; }
      layout();
    }
    init();

    // — clocks —
    let clock = forming ? 0 : reduce ? 99 : 0;
    let speed = 1;
    const FORMED_AT = forming ? 2.35 : quick ? 0.95 : 0;
    const GLIDE = forming ? 1.0 : 0;
    let formedFired = false;
    const fireFormed = () => {
      if (formedFired) return;
      formedFired = true;
      try { sessionStorage.setItem('bloom-formed', '1'); } catch { /* ignore */ }
      formedCb.current();
    };
    if (!forming) fireFormed();

    // any input during the formation fast-forwards it
    const skip = () => { if (clock < FORMED_AT) speed = 5; };
    if (forming) {
      addEventListener('pointerdown', skip, { passive: true });
      addEventListener('keydown', skip);
      addEventListener('wheel', skip, { passive: true });
      addEventListener('touchstart', skip, { passive: true });
    }

    // pointer parallax (smoothed)
    let px = 0, py = 0, tpx = 0, tpy = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      tpx = (e.clientX / innerWidth) * 2 - 1; tpy = (e.clientY / innerHeight) * 2 - 1;
    };
    addEventListener('pointermove', onMove, { passive: true });

    // floating glass petals around the flower
    const r2 = rng(7);
    const floaters = Array.from({ length: innerWidth < 640 ? 4 : 7 }, (_, i) => ({
      a: (i / 7) * Math.PI * 2 + r2() * 0.6, d: 1.25 + r2() * 0.65, s: 0.12 + r2() * 0.1,
      rot: r2() * Math.PI * 2, sp: 0.15 + r2() * 0.25, ph: r2() * 6, depth: 0.3 + r2() * 0.7,
    }));

    function petalPath(ang: number, r0: number, len: number, wid: number, R: number) {
      const c = Math.cos(ang), s = Math.sin(ang);
      const P = (along: number, across: number) => [(c * along - s * across) * R, (s * along + c * across) * R] as const;
      const b = P(r0, 0), t = P(r0 + len, 0);
      const l1 = P(r0 + len * 0.35, -wid * 1.15), l2 = P(r0 + len * 0.85, -wid * 0.55);
      const q1 = P(r0 + len * 0.85, wid * 0.55), q2 = P(r0 + len * 0.35, wid * 1.15);
      ctx!.moveTo(b[0], b[1]);
      ctx!.bezierCurveTo(l1[0], l1[1], l2[0], l2[1], t[0], t[1]);
      ctx!.bezierCurveTo(q1[0], q1[1], q2[0], q2[1], b[0], b[1]);
    }

    function draw(t: number) {
      const c = ctx!;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);
      const alphaMul = parseFloat(pal['flower-alpha']) || 1;

      px += (tpx - px) * 0.05; py += (tpy - py) * 0.05;

      // glide from the loader position into the hero
      const g = GLIDE ? easeInOut(clamp((clock - FORMED_AT) / GLIDE)) : 1;
      const R = formR + (heroR - formR) * g;
      const sway = reduce ? 0 : Math.sin(t * 0.35) * 0.012;
      const cx = formCx + (heroCx - formCx) * g + (reduce ? 0 : Math.sin(t * 0.3) * 3);
      const cy = formCy + (heroCy - formCy) * g;
      const rot = sway;
      const cr = Math.cos(rot), sr = Math.sin(rot);
      const done = clamp((clock - FORMED_AT) / (GLIDE || 1));
      const ambient = reduce ? 1 : done;

      // soft sunlight behind the head
      const glowA = 0.5 * clamp(clock / 1.6);
      if (glowA > 0) {
        const grd = c.createRadialGradient(cx, cy, 0, cx, cy, R * 1.9);
        grd.addColorStop(0, pal['flower-glass']);
        grd.addColorStop(1, withAlpha(pal['flower-glass'], 0));
        c.globalAlpha = glowA; c.fillStyle = grd;
        c.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4);
      }

      // translucent glass petals (the sculpture), lit from the top-left
      if (ambient > 0) {
        c.save();
        c.translate(cx + px * 6, cy + py * 5);
        c.rotate(rot * 0.6);
        const lg = c.createLinearGradient(-R, -R, R, R);
        lg.addColorStop(0, withAlpha(pal['flower-petal-3'], 0.55));
        lg.addColorStop(0.5, withAlpha(pal['flower-petal-1'], 0.3));
        lg.addColorStop(1, withAlpha(pal['flower-petal-2'], 0.12));
        c.globalAlpha = 0.55 * ambient * alphaMul;
        c.fillStyle = lg;
        c.strokeStyle = pal['flower-glass-edge'];
        c.lineWidth = 0.8;
        for (let k = 0; k < OUTER; k++) {
          const gm = petalGeom(k, 1);
          const breathe = reduce ? 1 : 1 + 0.025 * Math.sin(t * 0.8 + k * 0.6);
          c.beginPath();
          petalPath(gm.ang, gm.r0, (gm.len + 0.1) * breathe, gm.wid * 1.15, R);
          c.fill();
          c.globalAlpha = 0.35 * ambient * alphaMul; c.stroke();
          c.globalAlpha = 0.55 * ambient * alphaMul;
        }
        c.restore();
      }

      // ambient dust (behind)
      const drawP = (p: P, x: number, y: number, a: number) => {
        if (a <= 0.01) return;
        const s = p.size * (R / 220 + 0.45);
        c.globalAlpha = a * alphaMul;
        c.fillStyle = pal[PAL[p.ci]];
        if (s < 1.6) c.fillRect(x - s / 2, y - s / 2, s, s);
        else { c.beginPath(); c.arc(x, y, s / 2, 0, Math.PI * 2); c.fill(); }
        if (p.spark) {
          c.globalAlpha = a * alphaMul * (0.5 + 0.5 * Math.sin(t * 2.2 + p.ph));
          c.fillStyle = pal['flower-spark'];
          c.fillRect(x - s * 0.35, y - s * 0.35, s * 0.4, s * 0.4);
        }
      };

      for (const p of dust) {
        if (p.depth > 0.75) continue;
        const ox = Math.sin(t * 0.13 * p.sp + p.ph) * 40 + Math.sin(t * 0.07 + p.ph * 2) * 30;
        const oy = Math.cos(t * 0.11 * p.sp + p.ph) * 30 - ((t * 6 * p.sp) % (H + 60));
        let x = p.fx * W + ox - px * (4 + p.depth * 18);
        let y = ((p.fy * H + oy) % (H + 60) + H + 60) % (H + 60) - 30 - py * (3 + p.depth * 12);
        x = ((x % W) + W) % W;
        drawP(p, x, y, p.a);
      }

      // the seed head's dark disc fills in under the seeds as they arrive
      const T = clock;
      const discA = reduce ? 1 : easeOut(clamp((T - 0.55) / 1.1));
      if (discA > 0) {
        const hx = cx + px * 14, hy = cy + py * 10, hr = SEED_R * R * 0.97;
        const dg = c.createRadialGradient(hx - hr * 0.2, hy - hr * 0.25, hr * 0.1, hx, hy, hr);
        dg.addColorStop(0, pal['flower-seed-1']); dg.addColorStop(0.75, pal['flower-seed-1']); dg.addColorStop(1, withAlpha(pal['flower-seed-1'], 0.6));
        c.globalAlpha = 0.72 * discA * alphaMul; c.fillStyle = dg;
        c.beginPath(); c.arc(hx, hy, hr, 0, Math.PI * 2); c.fill();
      }

      // the flower
      for (const p of ps) {
        const f = reduce ? 1 : easeOut(clamp((T - p.delay) / p.dur));
        let lx = p.lx, ly = p.ly;
        if (p.kind === 1 && !reduce) {
          const br = 1 + 0.018 * Math.sin(t * 0.9 + p.petal * 0.55) * p.u;
          lx *= br; ly *= br;
        }
        const depthPar = p.kind === 2 ? 0.5 : p.kind === 1 ? 0.8 : 1;
        let tx = cx + (lx * cr - ly * sr) * R + px * (5 + depthPar * 9);
        let ty = cy + (lx * sr + ly * cr) * R + py * (4 + depthPar * 6);
        if (!reduce) {
          tx += Math.sin(t * 1.3 + p.ph) * 0.6; ty += Math.cos(t * 1.1 + p.ph) * 0.6;
        }
        // the stem fades out behind the copy
        // once settled in the hero, the stem fades out behind the copy and the leaves soften,
        // so the headline stays clean
        const settle = reduce ? 1 : GLIDE ? clamp((clock - FORMED_AT) / GLIDE) : 1;
        const fadeA = p.kind !== 2 || p.part === 3 ? 1
          : p.part === 0 ? 1 - Math.min(0.9, p.u * stemLen * 0.32) * settle
          : 1 - 0.72 * settle;
        if (f >= 1) { drawP(p, tx, ty, p.a * fadeA); continue; }
        // free drift position
        let fxp: number, fyp: number;
        if (quick) {
          fxp = tx + Math.cos(p.ph) * 60 * p.sp; fyp = ty + Math.sin(p.ph) * 60 * p.sp;
        } else {
          fxp = p.fx * W + Math.sin(t * 0.4 * p.sp + p.ph) * 50;
          fyp = p.fy * Math.min(H, innerHeight) + Math.cos(t * 0.33 * p.sp + p.ph) * 40;
        }
        // curved approach, so particles swirl in rather than fly straight
        const bend = Math.sin(Math.PI * f) * 70 * p.curl;
        const dx = tx - fxp, dy = ty - fyp;
        const len = Math.hypot(dx, dy) || 1;
        const x = fxp + dx * f + (-dy / len) * bend;
        const y = fyp + dy * f + (dx / len) * bend;
        const a = p.a * (quick ? 0.3 + 0.7 * f : 0.35 + 0.65 * f);
        drawP(p, x, y, a * fadeA);
      }

      // floating glass petals
      if (ambient > 0) {
        for (const fl of floaters) {
          const a = fl.a + (reduce ? 0 : t * 0.04 * fl.sp);
          const d = fl.d + (reduce ? 0 : Math.sin(t * 0.3 + fl.ph) * 0.05);
          const x = cx + Math.cos(a) * d * R - px * fl.depth * 22;
          const y = cy + Math.sin(a) * d * R * 0.85 + (reduce ? 0 : Math.sin(t * 0.5 + fl.ph) * 6) - py * fl.depth * 16;
          c.save();
          c.translate(x, y);
          c.rotate(fl.rot + (reduce ? 0 : Math.sin(t * 0.4 + fl.ph) * 0.4));
          const sz = fl.s * R;
          const lg = c.createLinearGradient(-sz, -sz, sz, sz);
          lg.addColorStop(0, pal['flower-glass-edge']); lg.addColorStop(1, pal['flower-petal-1']);
          c.globalAlpha = 0.28 * ambient * fl.depth * alphaMul;
          c.fillStyle = lg;
          c.beginPath();
          c.ellipse(0, 0, sz * 0.32, sz, 0, 0, Math.PI * 2);
          c.fill();
          c.globalAlpha = 0.5 * ambient * fl.depth * alphaMul;
          c.strokeStyle = pal['flower-glass-edge']; c.lineWidth = 0.7; c.stroke();
          c.restore();
        }
      }

      // near dust (in front)
      for (const p of dust) {
        if (p.depth <= 0.75) continue;
        const ox = Math.sin(t * 0.13 * p.sp + p.ph) * 50;
        const oy = -((t * 9 * p.sp) % (H + 60));
        let x = p.fx * W + ox - px * (10 + p.depth * 26);
        let y = ((p.fy * H + oy) % (H + 60) + H + 60) % (H + 60) - 30 - py * (8 + p.depth * 18);
        x = ((x % W) + W) % W;
        drawP(p, x, y, p.a * 0.9);
      }
      c.globalAlpha = 1;
    }

    // — loop: runs only while the hero is visible —
    let raf = 0, last = 0, visible = true, running = false, slowN = 0, degraded = false;
    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) { running = false; return; }
      if (last && now - last < 15) { raf = requestAnimationFrame(frame); return; } // ≤ ~60 fps on high-refresh screens
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      clock += dt * speed;
      // adaptive quality: if frames are slow, render at 1x pixel density from now on
      if (!degraded) {
        slowN = dt > 0.034 ? slowN + 1 : Math.max(0, slowN - 1);
        if (slowN > 20 && dpr > 1) { degraded = true; maxDpr = 1; layout(); }
      }
      if (clock >= FORMED_AT) { speed = 1; fireFormed(); }
      draw(now / 1000);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (reduce) { draw(0); return; }
      if (running) return;
      running = true; last = 0; raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { rootMargin: '80px' });
    io.observe(canvas);
    const onVis = () => { if (!document.hidden) start(); };
    document.addEventListener('visibilitychange', onVis);

    // hard timeout: the content never waits on the canvas
    // (on a slow device the clock can lag wall time: jump to the finished flower so the
    // copy never appears over a half-formed one)
    const failsafe = setTimeout(() => {
      if (clock < FORMED_AT + GLIDE) clock = FORMED_AT + GLIDE;
      fireFormed();
    }, 4000);

    let rt = 0;
    const onResize = () => {
      clearTimeout(rt);
      rt = window.setTimeout(() => {
        if (sizeQ() !== q) { init(); clock = Math.max(clock, FORMED_AT + GLIDE); } else layout();
        if (reduce) draw(0);
      }, 120);
    };
    addEventListener('resize', onResize);
    const offTheme = onTheme(() => { pal = readTokens(PAL); if (reduce) draw(0); });
    // fonts change the copy height, so re-place the flower once they've loaded
    document.fonts?.ready.then(() => { layout(); if (reduce) draw(0); });

    start();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      clearTimeout(failsafe); clearTimeout(rt);
      removeEventListener('pointerdown', skip); removeEventListener('keydown', skip);
      removeEventListener('wheel', skip); removeEventListener('touchstart', skip);
      removeEventListener('pointermove', onMove); removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVis);
      offTheme();
    };
  }, [copyTopRef]);

  return <canvas ref={canvasRef} className="bloom__canvas" aria-hidden="true" />;
}

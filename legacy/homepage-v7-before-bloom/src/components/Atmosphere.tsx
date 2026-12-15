import { useEffect, useId, useReducer, useRef } from 'react';
import { useStore } from '../lib/store';
import { prefersReducedMotion } from '../lib/spring';
import { usePath } from '../lib/router';

/* A sunlit atmosphere laid over the whole site (decision 0055): soft leaf shadows falling from two corners,
 * and a few butterflies wandering the margins. Purely additive: fixed, pointer-events none, never in layout.
 *
 * Leaf shadows (reworked in 0057): one sun at the upper left. Botanical branches (tapering stems, ovate leaves
 * with drip tips, side twigs) are generated once, seeded, and pre-rendered to transparent canvases at two blurs,
 * near the wall (crisp) and further away (soft), in a warm grey. Each layer sways about its base on its own slow
 * clock (9–16 s, layered incommensurate sines, so it never visibly loops). Rotation is under 1.5° and scale is
 * uniform within ±0.5%, so the shapes never stretch. Occasional breezes swell and settle over seconds; now and
 * then a thin cloud softens the light; the two blurs crossfade slowly. Only transform and opacity change per frame.
 *
 * Butterflies: steering with a wander target in the page margins, a bobbing flight, flaps driven per frame,
 * occasional perches with slow wing beats. Each keeps to its own side margin, so none flies across the text. Pointer proximity (not CSS hover) startles them: they flap faster,
 * veer away, then calm down and resume. Touch: a tap near one does the same.
 * Reduced motion: shadows hold still and two butterflies rest, wings open. */

/* ---------- small helpers ---------- */
const rng = (seed: number) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const TAU = Math.PI * 2;

/* ======================================================================
   Leaf shadows
   ====================================================================== */
type Branch = { leaves: Path2D[]; stem: Path2D };

/** one leaf: an ovate blade with an acuminate tip, slightly asymmetric halves and a curving midrib.
 *  (bx, by) = where the petiole meets the blade; ang = direction of the blade; L/W = length / half-width. */
function leafPath(bx: number, by: number, ang: number, L: number, W: number, curl: number, asym: number) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const T = (u: number, v: number): [number, number] => [bx + u * ca - v * sa, by + u * sa + v * ca];
  const N = 22, top: [number, number][] = [], bot: [number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    const half = W * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.72)), 1.15) * (1 - 0.12 * u);   // widest a third of the way up, tapering to a drip tip
    const mid = curl * L * u * u;                                                             // the midrib bends
    top.push(T(u * L, mid - half * (1 + asym))); bot.push(T(u * L, mid + half * (1 - asym)));
  }
  const p = new Path2D();
  p.moveTo(...top[0]);
  for (let i = 1; i <= N; i++) p.lineTo(...top[i]);
  for (let i = N; i >= 0; i--) p.lineTo(...bot[i]);
  p.closePath();
  return p;
}

/** a tapering stem with alternate leaves that droop with gravity, a couple of side twigs, a small leaf pair at
 *  the tip. Local space: base at (0,0), heading along `a0` (radians). Seeded, so it never changes between visits. */
function growBranch(seed: number, len: number, leafCount: number, bend: number, a0: number): Branch {
  const r = rng(seed);
  const stem = new Path2D(); const leaves: Path2D[] = [];
  const twig = (x0: number, y0: number, ang: number, length: number, count: number, w0: number, b: number, depth: number) => {
    const pts: [number, number, number][] = [];
    let x = x0, y = y0, a = ang;
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      pts.push([x, y, a]);
      a += (b / steps) * (0.5 + r()) + 0.004;                // a slight sag downward
      x += Math.cos(a) * (length / steps); y += Math.sin(a) * (length / steps);
    }
    // stem outline, tapering from w0 to a thread
    const L: [number, number][] = [], R: [number, number][] = [];
    pts.forEach(([px, py, pa], i) => { const w = w0 * (1 - (i / steps) * 0.8) / 2; L.push([px - Math.sin(pa) * w, py + Math.cos(pa) * w]); R.push([px + Math.sin(pa) * w, py - Math.cos(pa) * w]); });
    stem.moveTo(...L[0]); L.forEach(q => stem.lineTo(...q)); R.reverse().forEach(q => stem.lineTo(...q)); stem.closePath();
    for (let i = 0; i < count; i++) {
      const t = 0.14 + (i / count) * 0.82 + (r() - 0.5) * 0.05;
      const [px, py, pa] = pts[Math.min(steps, Math.round(t * steps))];
      const side = i % 2 ? 1 : -1;
      let ang = pa + side * (0.5 + r() * 0.55);
      ang += (Math.PI / 2 - ang) * 0.18 * r();               // leaves hang a little
      const Lf = (60 + r() * 46) * (1.08 - t * 0.4) * (depth ? 0.8 : 1);
      const foreshorten = 0.55 + r() * 0.45;                  // some leaves are turned edge-on to the light
      const Wf = Lf * (0.2 + r() * 0.07) * foreshorten;
      const pet = 5 + r() * 7;
      const bx = px + Math.cos(ang) * pet, by = py + Math.sin(ang) * pet;
      stem.moveTo(px, py); stem.lineTo(bx + Math.sin(ang) * 0.9, by - Math.cos(ang) * 0.9); stem.lineTo(bx - Math.sin(ang) * 0.9, by + Math.cos(ang) * 0.9); stem.closePath();
      leaves.push(leafPath(bx, by, ang, Lf, Wf, (r() - 0.5) * 0.28, (r() - 0.5) * 0.25));
      // a side twig now and then
      if (!depth && i % 5 === 2 && r() > 0.3) twig(px, py, pa + side * (0.6 + r() * 0.3), length * 0.32, 5, w0 * 0.45, -side * 0.4, 1);
    }
    // the tip: a pair of young leaves
    const [tx, ty, ta] = pts[steps];
    leaves.push(leafPath(tx, ty, ta - 0.35, 34 + r() * 10, 7, 0.05, 0.1));
    leaves.push(leafPath(tx, ty, ta + 0.3, 30 + r() * 10, 6, -0.05, -0.1));
  };
  twig(0, 0, a0, len, leafCount, 8, bend, 0);
  return { leaves, stem };
}

/* One light: low sun through a window at the upper left. The foliage hangs between it and the wall, so its
 * shadow falls in from the top-left corner; a second, smaller spray reaches in from the right edge further down.
 * Branches in each cluster are layered by distance from the wall: nearer = crisper and darker, further = softer. */
type LayerSpec = { seed: number; len: number; leaves: number; bend: number; dir: number; base: [number, number]; blurNear: number; blurFar: number; amp: number; period: number; depth: number };
type ClusterSpec = { id: 'a' | 'b'; corner: 'tl' | 'r'; layers: LayerSpec[] };

/* Decision 0065: fewer, larger, much softer clusters (blur 35–65 css px), a warm neutral tone at very low strength,
 * on a background layer behind all content. Leaves are painted large so their silhouettes survive the blur as soft
 * dappled masses rather than readable leaf outlines; each leaf has its own softness and density. */
const CLUSTERS: ClusterSpec[] = [
  { id: 'a', corner: 'tl', layers: [
    { seed: 11, len: 640, leaves: 16, bend: 0.55, dir: 0.62, base: [120, 0], blurNear: 36, blurFar: 56, amp: 0.9, period: 11, depth: 1 },
    { seed: 43, len: 520, leaves: 12, bend: 0.6, dir: 0.3, base: [380, 0], blurNear: 46, blurFar: 65, amp: 1.4, period: 9.2, depth: 0.7 },
  ] },
  { id: 'b', corner: 'r', layers: [
    { seed: 71, len: 560, leaves: 13, bend: -0.5, dir: Math.PI - 0.38, base: [0, -60], blurNear: 40, blurFar: 62, amp: 1.0, period: 12.6, depth: 0.9 },
  ] },
];
const BOX = 1000;      // each layer's canvas covers BOX×BOX css px, painted at a quarter resolution (it's very soft)
const RES = 0.25;
const GROW = 1.7;      // branches drawn larger than life: a leaf shadow close to a window is big and soft
const SHADE = 'rgb(118, 98, 74)';  // warm neutral (a sunlit wall's own shade), never grey or black

function paintLayer(spec: LayerSpec, corner: 'tl' | 'r', blur: number) {
  const c = document.createElement('canvas');
  c.width = c.height = BOX * RES;
  const g = c.getContext('2d'); if (!g) return c;
  const { leaves, stem } = growBranch(spec.seed, spec.len, spec.leaves, spec.bend, spec.dir);
  g.scale(RES, RES);
  g.translate((corner === 'tl' ? 8 : BOX - 8) + spec.base[0], (corner === 'tl' ? 8 : BOX * 0.45) + spec.base[1]);   // each branch enters at its own point along the edge
  g.scale(GROW, GROW);
  g.fillStyle = SHADE;
  const r = rng(spec.seed * 3 + 1);
  // canvas filter blur is in canvas pixels: css px × RES
  g.filter = `blur(${(blur * RES * 1.2).toFixed(1)}px)`; g.globalAlpha = 0.5; g.fill(stem);
  leaves.forEach(l => { g.filter = `blur(${(blur * RES * (0.8 + r() * 0.5)).toFixed(1)}px)`; g.globalAlpha = 0.55 + r() * 0.45; g.fill(l); });
  return c;
}

/** smooth, non-repeating motion in about [-1, 1] with a chosen base period (seconds) */
const drift = (t: number, period: number, p: number) => {
  const w = TAU / period;
  return Math.sin(t * w + p) * 0.55 + Math.sin(t * w * 0.618 + p * 1.9) * 0.3 + Math.sin(t * w * 1.47 + p * 0.7) * 0.15;
};
const smooth = (x: number) => x * x * (3 - 2 * x);

function LeafShadows({ reduced, small }: { reduced: boolean; small: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current; if (!el) return;
    const clusters = small ? CLUSTERS.slice(0, 1) : CLUSTERS;
    type L = { spec: LayerSpec; wrap: HTMLDivElement; near: HTMLCanvasElement; far: HTMLCanvasElement; phase: number };
    const all: { root: HTMLDivElement; layers: L[]; gust: number; corner: 'tl' | 'r' }[] = [];
    el.replaceChildren();
    clusters.forEach(cl => {
      const root = document.createElement('div');
      root.className = `leafsh leafsh--${cl.id}`;
      const layers = (small ? cl.layers.slice(0, 2) : cl.layers).map((spec, i) => {
        const wrap = document.createElement('div');
        wrap.className = 'leafsh__layer';
        wrap.style.opacity = (0.5 + spec.depth * 0.5).toFixed(2);
        const near = paintLayer(spec, cl.corner, spec.blurNear);
        const far = paintLayer(spec, cl.corner, spec.blurFar);
        near.style.opacity = '.75'; far.style.opacity = '.25';
        wrap.append(near, far); root.append(wrap);
        return { spec, wrap, near, far, phase: i * 2.3 + spec.seed * 0.41 };
      });
      el.append(root);
      all.push({ root, layers, gust: 0, corner: cl.corner });
    });
    // reduced motion: the same light, moving far less (no pointer response, no gusts), never frozen
    const calm = reduced ? 0.35 : 1;

    // breezes: occasional; each swells over ~1.5 s and settles over ~4 s
    let nextGust = performance.now() / 1000 + 4 + Math.random() * 5;
    // the sun: now and then a thin cloud softens the light for a few seconds
    let sun = 1, sunFrom = 1, sunTo = 1, sunT0 = 0, sunDur = 1, nextCloud = performance.now() / 1000 + 20 + Math.random() * 20;
    // interaction (decision 0064): the light leans with the pointer (springy parallax, as if the sun shifted), and
    // moving through the foliage rustles it; a tap does the same on touch
    let px = 0, py = 0, lx = 0, ly = 0, lvx = 0, lvy = 0;
    const onMove = (e: PointerEvent) => {
      if (reduced) return;
      px = (e.clientX / innerWidth) * 2 - 1; py = (e.clientY / innerHeight) * 2 - 1;
      const sp = Math.min(1, Math.hypot(e.movementX || 0, e.movementY || 0) / 30) || (e.pointerType === 'mouse' ? 0 : 0.8);
      if (sp < 0.05) return;
      all.forEach(c => {
        const r = c.root.getBoundingClientRect();
        const cx = c.corner === 'tl' ? r.left : r.right, cy = c.corner === 'tl' ? r.top : r.top + r.height * 0.45;
        const d = Math.hypot(e.clientX - cx, e.clientY - cy) / (r.width * 0.95);
        if (d < 1) c.gust = Math.min(1.4, c.gust + sp * (1 - d) * 0.45);
      });
    };
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerdown', onMove, { passive: true });
    // transitions: the light fades in on arrival, dips and returns on a page change, and eases through theme/lamp changes
    let fade = 0, fadeTo = 1;
    const dip = () => { fadeTo = 0.25; window.setTimeout(() => { fadeTo = 1; }, 520); };
    addEventListener('popstate', dip);
    const mo = new MutationObserver(dip);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-warm'] });
    const onNav = () => dip();
    addEventListener('shailja:navigate', onNav);

    let raf = 0, last = performance.now();
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const t = now / 1000, dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (!reduced && t > nextGust) { all.forEach(c => { c.gust = Math.min(1.4, c.gust + 0.5 + Math.random() * 0.4); }); nextGust = t + 7 + Math.random() * 10; }
      if (t > nextCloud) { sunFrom = sun; sunTo = sunTo < 1 ? 1 : 0.7 + Math.random() * 0.15; sunT0 = t; sunDur = 4 + Math.random() * 3; nextCloud = t + (sunTo < 1 ? 6 + Math.random() * 5 : 22 + Math.random() * 22); }
      sun = sunFrom + (sunTo - sunFrom) * smooth(Math.min(1, (t - sunT0) / sunDur));
      fade += (fadeTo - fade) * Math.min(1, dt * (fadeTo > fade ? 1.1 : 6));
      // pointer parallax on a soft spring (slight overshoot, then settles)
      lvx += ((px - lx) * 14 - lvx * 5.2) * dt; lvy += ((py - ly) * 14 - lvy * 5.2) * dt; lx += lvx * dt; ly += lvy * dt;
      all.forEach(c => {
        c.gust *= Math.exp(-dt / 2.6);                         // a breeze dies away over a few seconds
        const g = c.gust, sign = c.corner === 'tl' ? 1 : -1;
        c.root.style.opacity = (fade * sun * (0.9 + 0.1 * drift(t, 17, c.corner === 'tl' ? 0 : 2))).toFixed(3);
        c.layers.forEach(({ spec, wrap, near, far, phase }) => {
          // each layer on its own clock (≈ 6–11 s); a breeze widens the sway and adds a livelier swing
          const per = spec.period * 0.65;
          const sway = (drift(t, per, phase) * spec.amp * 2.2 * (1 + g) + Math.sin(t * TAU / 2.6 + phase) * g * spec.amp * 1.6) * calm;
          const dx = (drift(t, per * 1.9, phase + 1) * 14 * spec.depth - lx * 26 * spec.depth) * calm;
          const dy = (drift(t, per * 2.3, phase + 2.4) * 9 * spec.depth - ly * 18 * spec.depth) * calm;
          const sc = 1 + drift(t, per * 1.5, phase + 3) * 0.014 * calm;            // uniform: shapes never stretch
          wrap.style.transform = `translate3d(${(dx * sign).toFixed(2)}px, ${dy.toFixed(2)}px, 0) rotate(${(sway * sign).toFixed(3)}deg) scale(${sc.toFixed(4)})`;
          // leaves nearing and leaving the wall: crisp ↔ soft; a gust blurs them a little
          const soft = Math.min(1, 0.15 + 0.4 * (0.5 + 0.5 * drift(t, per * 1.7, phase + 4)) + g * 0.25);
          far.style.opacity = soft.toFixed(3); near.style.opacity = (1 - soft * 0.85).toFixed(3);
        });
      });
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onMove); removeEventListener('popstate', dip); removeEventListener('shailja:navigate', onNav); mo.disconnect(); };
  }, [reduced, small]);
  return <div ref={host} className="atmo__shadows" aria-hidden="true" />;
}

/* ======================================================================
   Butterflies
   ====================================================================== */
type Palette = { a: string; b: string; edge: string; tip: string; spot: string; body: string };
const PALETTES: Palette[] = [
  { a: '#F6EBA8', b: '#E2CB62', edge: '#B59A34', tip: '#7D6A2A', spot: '#C9832F', body: '#3A352E' },   // a pale brimstone
  { a: '#F7CD6B', b: '#EBA23F', edge: '#C47A26', tip: '#3B2C20', spot: '#FFF6E2', body: '#2E241C' },   // a soft orange
  { a: '#B9CCE6', b: '#8EA7D2', edge: '#4D5A7C', tip: '#454F6E', spot: '#F3F6FB', body: '#2F3346' },   // a pale blue
];

/* A butterfly as three parts (decision 0065): two wings that flap independently in 3D (rotateY about the body,
 * with perspective, so they foreshorten like real wings) and the body. Wings are drawn without outlines — a thin
 * membrane with a gradient, a darker apex and fine veins — so they read as insects, not stickers. */
function Wing({ p, id }: { p: Palette; id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="1" y2="-.6"><stop offset="0" stopColor={p.b} /><stop offset=".55" stopColor={p.a} /><stop offset="1" stopColor={p.b} /></linearGradient>
        <linearGradient id={`h${id}`} x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stopColor={p.b} /><stop offset=".6" stopColor={p.a} /><stop offset="1" stopColor={p.b} /></linearGradient>
      </defs>
      <g opacity=".93">
        <path d="M1.5 1C13 2 27 6 31 15c2 10-7 18-17 17C7 30 3 18 1 6z" fill={`url(#h${id})`} />
        <path d="M2 -5C9 -24 28 -35 43 -31c5 7 0 21-8 30C24 4 11 3 2 -1z" fill={`url(#f${id})`} />
        <path d="M43 -31c5 7 0 21-8 30c-1-6 2-15 0-20c3-4 6-7 8-10z" fill={p.tip} opacity=".7" />
        <path d="M14 31c4 0 10-3 13-8" stroke={p.tip} strokeWidth="1.6" fill="none" opacity=".35" strokeLinecap="round" />
        <circle cx="24" cy="-12" r="2" fill={p.spot} opacity=".55" />
        <path d="M3 -3C14 -12 27 -20 38 -27M3 -2C14 -6 25 -8 34 -6M4 -1C15 -1 24 -2 31 0M2 2C12 6 21 12 26 20M2 3C8 10 13 18 15 26" stroke={p.edge} strokeWidth=".35" fill="none" opacity=".45" />
      </g>
    </>
  );
}
function ButterflySvg({ p }: { p: Palette }) {
  const id = useId().replace(/:/g, '');
  return (
    <span className="bfly__rig" aria-hidden="true">
      <span className="bfly__wing bfly__wing--r"><svg viewBox="0 -42 50 84"><Wing p={p} id={`r${id}`} /></svg></span>
      <span className="bfly__wing bfly__wing--l"><svg viewBox="-50 -42 50 84"><g transform="scale(-1 1)"><Wing p={p} id={`l${id}`} /></g></svg></span>
      <svg className="bfly__body" viewBox="-50 -42 100 84">
        <path d="M0 -10c-2 5-2 26 0 32c2-6 2-27 0-32z" fill={p.body} />
        <ellipse cx="0" cy="-10" rx="2.2" ry="2.8" fill={p.body} />
        <path d="M-1 -12C-4 -22-7 -28-10 -32M1 -12C4 -22 7 -28 10 -32" stroke={p.body} strokeWidth=".6" fill="none" strokeLinecap="round" />
        <circle cx="-10" cy="-32" r=".9" fill={p.body} /><circle cx="10" cy="-32" r=".9" fill={p.body} />
      </svg>
    </span>
  );
}

type Fly = {
  el: HTMLDivElement; x: number; y: number; vx: number; vy: number; tx: number; ty: number; heading: number;
  speed: number; agility: number; flapHz: number; bobAmp: number; bobF: number; phase: number; bob: number; wander: number;
  fear: number; perch: number; restBeat: number; side: number;
  /** the left wing trails the right by a frame or two, and each wing has its own reach */
  ol: number; reachR: number; reachL: number;
};

const COUNT = { desktop: 3, tablet: 2, mobile: 2 };

function Butterflies({ reduced, kind, quiet }: { reduced: boolean; kind: keyof typeof COUNT; quiet: boolean }) {
  const n = reduced ? 2 : Math.min(COUNT[kind], quiet ? 2 : 9);   // the About page asks for one or two at most
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const introDone = useStore(s => s.introDone);

  useEffect(() => {
    const els = refs.current.slice(0, n).filter(Boolean) as HTMLDivElement[];
    const W = () => innerWidth, H = () => innerHeight;
    const margin = () => (W() >= 1280 ? 0.14 : W() >= 1024 ? 0.09 : W() >= 768 ? 0.08 : 0.02);
    // targets live in the side margins (clear of the reading column and the nav); now and then, a crossing
    // never aim (or perch) on content: text, links, buttons, images, the hero's objects
    const OBST = 'h1,h2,h3,h4,p,a,button,img,svg,figure,blockquote,li,label,input,textarea,.sig__l,.tag-p,.still__hit,.wcard,.pg-item';
    const obstacles = () => [...document.querySelectorAll<HTMLElement>(OBST)].filter(e => !e.closest('.atmo, [aria-hidden="true"].page-grid')).map(e => e.getBoundingClientRect())
      .filter(r => r.width > 4 && r.height > 4 && r.bottom > 0 && r.top < H() && r.right > 0 && r.left < W() && r.width < W() * 0.98);
    const pick = (f: Fly) => {
      const m = margin() * W(), e = W() < 768 ? 10 : 32;   // phones: the content runs edge to edge, so they keep to the screen's rim
      const obs = obstacles(), pad = 26;
      let best: [number, number] | null = null;
      for (let k = 0; k < 10; k++) {
        const x = f.side ? W() - e - Math.random() * m : e + Math.random() * m, y = H() * (0.16 + Math.random() * 0.74);
        if (!obs.some(r => x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad)) return [x, y] as const;
        if (!best) best = [f.side ? W() - e : e, y];
      }
      return best!;                                          // nothing clear: the very edge of its side
    };
    const flies: Fly[] = els.map((el, i) => {
      const side = i % 2;
      const f: Fly = {
        el, x: side ? W() + 40 : -40, y: H() * (0.3 + i * 0.22), vx: 0, vy: 0, tx: 0, ty: 0, heading: side ? -Math.PI / 2 : Math.PI / 2,
        speed: [86, 70, 104][i % 3] * (kind === 'mobile' ? 0.8 : 1), agility: [1.5, 1.1, 1.9][i % 3], flapHz: [10, 8.5, 12][i % 3],
        bobAmp: [7, 10, 5][i % 3], bobF: [2.4, 1.8, 3.1][i % 3], phase: Math.random() * TAU, bob: Math.random() * TAU, wander: Math.random() * TAU,
        fear: 0, perch: 0, restBeat: 0, side, ol: 1, reachR: 74 + Math.random() * 8, reachL: 74 + Math.random() * 8,
      };
      [f.tx, f.ty] = pick(f);
      return f;
    });

    const render = (f: Fly, open: number) => {
      const y = f.y + Math.sin(f.bob) * f.bobAmp * (f.perch > 0 ? 0 : 1);
      f.el.style.transform = `translate3d(${f.x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${(f.heading + Math.PI / 2).toFixed(3)}rad)`;
      f.ol += (open - f.ol) * 0.55;                            // the left wing lags a touch: never perfectly mirrored
      f.el.style.setProperty('--ar', `${((1 - open) * f.reachR).toFixed(1)}deg`);
      f.el.style.setProperty('--al', `${((1 - f.ol) * f.reachL).toFixed(1)}deg`);
    };

    if (reduced) {
      // still: resting in the margins, wings open
      flies.forEach((f, i) => { f.x = i ? W() * 0.93 : W() * 0.06; f.y = H() * (i ? 0.7 : 0.42); f.heading = i ? -Math.PI * 0.62 : -Math.PI * 0.38; render(f, 1); });
      return;
    }
    if (!introDone) { flies.forEach(f => render(f, 1)); return; }

    let px = -9999, py = -9999, ptrT = 0;
    const onPtr = (e: PointerEvent) => {
      px = e.clientX; py = e.clientY; ptrT = performance.now();
      if (e.type === 'pointerdown' && e.pointerType !== 'mouse') {
        // a tap near one startles it a little more; touch has no hover to approach with
        flies.forEach(f => { if (Math.hypot(f.x - px, f.y - py) < 120) f.fear = Math.min(1, f.fear + 0.7); });
      }
    };
    const onLeave = () => { px = py = -9999; };
    addEventListener('pointermove', onPtr, { passive: true });
    addEventListener('pointerdown', onPtr, { passive: true });
    document.addEventListener('pointerleave', onLeave);

    let raf = 0, last = performance.now(), lastCheck = 0;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (now - ptrT > 2500 && px > -9999 && matchMedia('(pointer: coarse)').matches) { px = py = -9999; }
      // the page scrolls under them: a few times a second, anything resting on (or heading for) content moves off it
      if (now - lastCheck > 450) {
        lastCheck = now;
        const obs = obstacles(), on = (x: number, y: number, pad: number) => obs.some(r => x > r.left - pad && x < r.right + pad && y > r.top - pad && y < r.bottom + pad);
        flies.forEach(f => {
          if (f.perch > 0 && on(f.x, f.y, 6)) { f.perch = 0; [f.tx, f.ty] = pick(f); }
          else if (f.perch <= 0 && on(f.tx, f.ty, 12)) [f.tx, f.ty] = pick(f);
        });
      }
      flies.forEach(f => {
        const R = kind === 'mobile' ? 90 : 140;
        const dx = f.x - px, dy = f.y - py, d = Math.hypot(dx, dy);
        if (d < R) f.fear = Math.min(1, f.fear + dt * 6 * (1 - d / R) + dt);
        f.fear = Math.max(0, f.fear - dt * 0.45);

        if (f.perch > 0) {
          f.perch -= dt;
          if (f.fear > 0.15) f.perch = 0;                        // something came close: take off
          // resting: wings mostly open, a slow beat every second or two
          f.restBeat -= dt;
          if (f.restBeat <= 0) { f.restBeat = 1 + Math.random() * 2.2; f.phase = 0; }
          f.phase = Math.min(Math.PI, f.phase + dt * 5);
          render(f, 1 - Math.sin(f.phase) * 0.75);
          if (f.perch <= 0) [f.tx, f.ty] = pick(f);
          return;
        }

        // steer toward the wander target, with a meandering sideways drift so paths curve
        f.wander += (Math.random() - 0.5) * dt * 6;
        let ax = f.tx - f.x, ay = f.ty - f.y;
        const dist = Math.hypot(ax, ay) || 1;
        const sp = f.speed * (1 + f.fear * 1.6) * Math.min(1, 0.35 + dist / 160);
        const mw = (0.18 + 0.27 * Math.min(1, dist / 300)) * (W() < 768 ? 0.35 : 1);    // the meander settles as it nears the spot; narrower on phones
        ax = (ax / dist) * sp + Math.cos(f.wander) * sp * mw; ay = (ay / dist) * sp + Math.sin(f.wander) * sp * mw;
        // away from the pointer, and pick somewhere else to be
        if (d < R * 1.3) {
          const k = (1 - d / (R * 1.3)) * 900;
          ax += (dx / (d || 1)) * k; ay += (dy / (d || 1)) * k;
          if (f.fear > 0.3 && Math.hypot(f.tx - px, f.ty - py) < R * 2.2) { [f.tx, f.ty] = pick(f); if (Math.abs(f.ty - py) < R) f.ty = py > H() / 2 ? H() * 0.2 : H() * 0.85; }
        }
        const kSteer = f.agility * (1 + f.fear);
        f.vx += (ax - f.vx) * Math.min(1, dt * kSteer); f.vy += (ay - f.vy) * Math.min(1, dt * kSteer);
        f.x += f.vx * dt; f.y += f.vy * dt;
        f.x = Math.max(f.perch > 0 ? 16 : -30, Math.min(W() + 30, f.x)); f.y = Math.max(70, Math.min(H() - 16, f.y));
        f.bob += dt * f.bobF * TAU * (1 + f.fear * 0.6);
        // face the direction of travel, turning smoothly
        const want = Math.atan2(f.vy, f.vx);
        let dh = want - f.heading; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
        f.heading += dh * Math.min(1, dt * 4.5);
        f.phase += dt * f.flapHz * TAU * (1 + f.fear * 0.9);
        // flap with brief glides: the beat fades out when the bob is at its crest
        const glide = f.fear > 0.2 ? 1 : 0.55 + 0.45 * Math.max(0, Math.sin(f.bob * 0.5 + 1));
        const open = 1 - Math.abs(Math.sin(f.phase)) * 0.82 * glide;
        render(f, open);

        if (dist < 26) {
          if (Math.random() < 0.38 && f.fear < 0.1) { f.perch = 2.5 + Math.random() * 5.5; f.restBeat = 0.4; f.vx = f.vy = 0; }
          else [f.tx, f.ty] = pick(f);
        }
      });
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', onPtr); removeEventListener('pointerdown', onPtr); document.removeEventListener('pointerleave', onLeave); };
  }, [n, reduced, introDone, kind]);

  return (
    <div className="atmo__flies" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} ref={el => { refs.current[i] = el; }} className={`bfly bfly--${i}`}>
          <span className="bfly__shadow"><ButterflySvg p={PALETTES[i % 3]} /></span>
          <ButterflySvg p={PALETTES[i % 3]} />
        </div>
      ))}
    </div>
  );
}

/* ======================================================================
   The layer
   ====================================================================== */
const sizeKind = (): keyof typeof COUNT => (innerWidth >= 1024 ? 'desktop' : innerWidth >= 768 ? 'tablet' : 'mobile');

export default function Atmosphere() {
  const path = usePath();
  const reduced = useRef(prefersReducedMotion()).current;
  const kindRef = useRef(sizeKind());
  const [, force] = useForce();
  useEffect(() => {
    let t = 0;
    const onResize = () => { clearTimeout(t); t = window.setTimeout(() => { const k = sizeKind(); if (k !== kindRef.current) { kindRef.current = k; force(); } }, 200); };
    addEventListener('resize', onResize);
    return () => { removeEventListener('resize', onResize); clearTimeout(t); };
  }, [force]);
  const kind = kindRef.current;
  return (
    <>
    {/* behind all content (z-index 0; main and footer sit above at z-index 1) */}
    <div className="atmo-bg" aria-hidden="true">
      <LeafShadows reduced={reduced} small={kind !== 'desktop'} />
    </div>
    <div className="atmo" aria-hidden="true">
      <Butterflies reduced={reduced} kind={kind} quiet={path === '/about'} />
    </div>
    </>
  );
}

function useForce() { return useReducer((x: number) => x + 1, 0); }

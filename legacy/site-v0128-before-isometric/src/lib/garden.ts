/* The hero's sunflower garden, after the owner's "Letterbloom" brief (with sunflowers for poppies).
 *
 * The line types itself out as one big serif word set on a canvas. As each letter arrives the whole
 * word re-measures, eases smaller and re-centres, so the type glides. Sunflowers grow from every
 * letter: stems draw on like ink and weave behind and in front of the letters (with small gaps where
 * they pass under), fine hairs and broad leaves spring out along them, and each stem ends in a
 * sunflower that opens petal by petal before its seeds pop in, or in a bud, a leaf or a curl. Each
 * finished word bursts into a bloom or two from its last letter. New letters sway as they settle,
 * a soft breeze rocks the stems and heads, stems lean towards the pointer and the flowers turn to face
 * it. The heads are drawn to look real (0123): shaded ray petals, bracts, and a seed spiral in the disc.
 *
 * Geometry is in units of the type size S, relative to each letter's baseline centre (negative y is
 * up), so the garden scales with the type. Nothing here is an image: it is all drawn live.
 * Motion off: everything is drawn once, finished, and redrawn only on resize. */

export type GardenOpts = {
  text: string;
  colors: { ink: string; stem: string; leaf: string; vein: string; petal: string; petalBack: string; petalLine: string; disc: string; discDark: string; seed: string };
  font: string;                         // with {S} for the size in px
  still: boolean;                       // reduced motion: draw the finished garden
  onTyped?: () => void;                 // the line has finished typing
  onLayout?: (l: { S: number; bottom: number }) => void;   // the finished layout (for the text below)
};

type Pt = [number, number];
type Seg = { a: number; b: number; layer: 0 | 1 };
type Leaf = { at: number; side: 1 | -1; ang: number; len: number };
type Hair = { at: number; side: 1 | -1 };
type Tip = { kind: 'sun' | 'bud' | 'leaf' | 'none'; size: number; rot: number; ph: number; twin: number; twinTip?: Tip };
type Stem = { id: number; pts: Pt[]; delay: number; dur: number; width: number; segs: Seg[]; leaves: Leaf[]; hairs: Hair[]; tip: Tip };
type Letter = { line: number; ch: string; tx: number; ty: number; x: number; y: number; w: number; born: number; stems: Stem[]; lean: Pt; odd: boolean };

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const smooth = (t: number) => { t = clamp01(t); return t * t * (3 - 2 * t); };
function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x632be5ab, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2d); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };

/* a wandering vine: 40 equal steps, its heading bending and waving */
function vine(r: () => number, base: Pt, dir: number, len: number, curvy: number, curl: boolean): Pt[] {
  const n = 40, step = len / n, amp = (0.22 + r() * 0.3) * curvy, waves = 1 + r() * 1.4, bend = (r() - 0.5) * 0.9, ph = r() * 6.28;
  const pts: Pt[] = [base]; let [x, y] = base, h = dir;
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    h = dir + bend * u + amp * Math.sin(u * Math.PI * waves + ph) * Math.min(1, 3 * u);
    x += Math.cos(h) * step; y += Math.sin(h) * step; pts.push([x, y]);
  }
  if (curl) {                                    // a 1.6-turn spiral at the tip
    const side = r() < 0.5 ? 1 : -1, rad = 0.05 + r() * 0.05;
    for (let i = 1; i <= 14; i++) {
      const u = i / 14; h += side * (Math.PI * 3.2) / 14; const rr = rad * (1 - u * 0.5);
      x += Math.cos(h) * rr * 0.45; y += Math.sin(h) * rr * 0.45; pts.push([x, y]);
    }
  }
  return pts;
}
const plen = (p: Pt[]) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);

/* split a stem into stretches that alternate behind and in front of the letters, some with a gap */
function weave(r: () => number): Seg[] {
  const cuts = Array.from({ length: 1 + Math.floor(r() * 3) }, () => 0.15 + r() * 0.7).sort();
  const segs: Seg[] = []; let a = 0, layer: 0 | 1 = r() < 0.5 ? 0 : 1;
  for (const c of [...cuts, 1]) {
    const gap = c < 1 && r() < 0.3 ? 0.02 + r() * 0.03 : 0;
    segs.push({ a, b: c - gap, layer }); a = c; layer = layer ? 0 : 1;
  }
  return segs;
}

let nextId = 1;
function makeStem(r: () => number, base: Pt, dir: number, len: number, delay: number, curvy: number, tip: Tip['kind'], leafy: number, width = 0.017, scale = 1): Stem {
  const pts = vine(r, base, dir, len, curvy, tip === 'none');
  const leaves: Leaf[] = [];
  const nl = Math.floor(r() * 2.4 * leafy);
  for (let i = 0; i < nl; i++) leaves.push({ at: 0.25 + r() * 0.5, side: i % 2 ? 1 : -1, ang: 0.6 + r() * 0.5, len: (0.16 + r() * 0.16) * scale });
  const hairs: Hair[] = Array.from({ length: Math.floor(r() * 3) }, () => ({ at: 0.2 + r() * 0.6, side: r() < 0.5 ? 1 : -1 }));
  const segs = weave(r), end = pts[pts.length - 1];
  if (end[1] > -1.3) segs[segs.length - 1].layer = 0;    // a head over the letters goes behind them, so the word stays readable
  const size = (tip === 'sun' ? 0.42 + r() * 0.2 : tip === 'bud' ? 0.1 + r() * 0.05 : 0.16 + r() * 0.12) * scale;
  const head: Tip = { kind: tip, size, rot: (r() - 0.5) * 1.0, ph: r() * 6.28, twin: tip === 'sun' && r() < 0.12 ? 0.6 + r() * 0.3 : 0 };
  if (head.twin) head.twinTip = { ...head, ph: head.ph + 1 };
  return { id: nextId++, pts, delay, dur: Math.max(380, plen(pts) * 700), width, segs, leaves, hairs, tip: head };
}

/* what grows from one letter (L.w: its width in S units) */
function grow(L: Letter, seed: number, first: boolean, wp: { sun: number; leafy: number; lean: number; curvy: number }) {
  const r = rng(seed);
  const pick = (): Tip['kind'] => (r() < wp.sun ? 'sun' : r() < 0.45 ? 'bud' : r() < 0.3 ? 'leaf' : 'none');
  const up = () => -Math.PI / 2 + wp.lean / 2 + (r() - 0.5) * 0.7;
  L.stems.push(makeStem(r, [(r() - 0.5) * 0.7 * L.w, -0.05 - r() * 0.3], up(), 1.35 + r() * 0.6, 40, wp.curvy, first ? 'sun' : pick(), wp.leafy));
  if (r() < 0.3) L.stems.push(makeStem(r, [(r() - 0.5) * 0.7 * L.w, -0.05 - r() * 0.3], up(), 0.9 + r() * 0.5, 170, wp.curvy, pick(), wp.leafy));
  if (r() < 0.3) L.stems.push(makeStem(r, [(r() - 0.5) * 0.5 * L.w, -0.1 - r() * 0.3], Math.PI / 2 + (r() - 0.5) * 0.8, 0.3 + r() * 0.25, 160, wp.curvy, r() < 0.5 ? 'leaf' : 'none', 0.6));
  if (first) L.stems.push(makeStem(r, [-0.3 * L.w, -0.2 - r() * 0.3], Math.PI + 0.45 + r() * 0.3, 0.45 + r() * 0.3, 120, wp.curvy, 'none', 0.5, 0.014));
}
/* the end of a word: one to three side stems fanned up and right from its last letter */
function burst(L: Letter, seed: number, at: number) {
  const r = rng(seed); const n = 1 + Math.floor(r() * 1.8);
  for (let i = 0; i < n; i++) {
    L.stems.push(makeStem(r, [0.2 * L.w, -0.3 - r() * 0.3], -1.15 + i * 0.5 + (r() - 0.5) * 0.3, 0.8 + r() * 0.5, at - L.born + i * 90, 1, i === 0 || r() < 0.5 ? 'sun' : 'bud', 0.7, 0.015, 0.8));
  }
}

/* ---- the sunflower head ----
   Green bracts, a back ring of deeper-orange ray petals and a front ring of golden ones (each petal
   its own length, width, tilt and curl, shaded from orange at the root to pale gold at the tip, with
   fine grooves), a soft shadow where the disc sits on them, and the disc: a greenish heart, dark
   seeds packed on the golden-angle spiral, and a ring of pollen-yellow florets at its rim.
   Opening: the bracts spread, the petals unfold one after another, the disc swells, and the florets
   appear from the rim inwards, as on a real head. Once open, each head is kept as a picture
   (one for the petals, one for the disc) and only placed each frame. */
const RAYS = 22, OPEN = 1900;
const back = (t: number, c = 1.3) => { t = clamp01(t); return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const pv = (seed: number, i: number, k: number) => hash(seed * 31 + i, k);
function petals(g: CanvasRenderingContext2D, R: number, t: number, tip: Tip) {
  const seed = Math.floor(tip.ph * 1e4);
  // bracts
  for (let i = 0; i < 14; i++) {
    const s = ease((t - i * 12) / 520); if (s <= 0) continue;
    const a = (i / 14) * Math.PI * 2 + tip.ph + 0.11, L = (0.5 + 0.18 * pv(seed, i, 9)) * R * s;
    g.save(); g.rotate(a);
    g.beginPath(); g.moveTo(0.26 * R, -0.075 * R); g.quadraticCurveTo(0.26 * R + L * 0.55, -0.06 * R, 0.26 * R + L, 0.012 * R);
    g.quadraticCurveTo(0.26 * R + L * 0.55, 0.06 * R, 0.26 * R, 0.075 * R); g.fillStyle = '#4E7A32'; g.fill();
    g.restore();
  }
  const ring = (front: boolean) => {
    const grad = g.createRadialGradient(0, 0, 0.3 * R, 0, 0, 1.08 * R);
    if (front) { grad.addColorStop(0, '#D9820A'); grad.addColorStop(0.28, '#F2AE16'); grad.addColorStop(0.7, '#F9C22A'); grad.addColorStop(1, '#FCD860'); }
    else { grad.addColorStop(0, '#9C5408'); grad.addColorStop(0.35, '#D08A10'); grad.addColorStop(1, '#E9AE2C'); }
    for (let i = 0; i < RAYS; i++) {
      const st = (front ? 200 : 90) + i * 19, s = back((t - st) / 760); if (s <= 0) continue;
      const k = front ? 0 : 50;
      const len = (front ? 0.72 : 0.7) * (0.86 + 0.26 * pv(seed, i, 1 + k)) * R;
      const wid = (front ? 0.135 : 0.15) * (0.82 + 0.36 * pv(seed, i, 2 + k)) * R;
      const curl = (pv(seed, i, 3 + k) - 0.5) * 0.5 * wid;
      const a = ((i + (front ? 0 : 0.5)) / RAYS) * Math.PI * 2 + tip.ph + (pv(seed, i, 4 + k) - 0.5) * 0.12;
      const r0 = 0.3 * R, L = len * (0.3 + 0.7 * s), w = wid * (0.45 + 0.55 * Math.min(1, s));
      g.save(); g.rotate(a + (1 - Math.min(1, s)) * 0.4);
      g.beginPath(); g.moveTo(r0, -w * 0.3);
      g.bezierCurveTo(r0 + L * 0.3, -w * 1.05 + curl * 0.4, r0 + L * 0.74, -w * 0.95 + curl, r0 + L * 0.95, -w * 0.22 + curl * 1.5);
      g.quadraticCurveTo(r0 + L * 1.01, curl * 1.7, r0 + L * 0.95, w * 0.22 + curl * 1.5);
      g.bezierCurveTo(r0 + L * 0.74, w * 0.95 + curl, r0 + L * 0.3, w * 1.05 + curl * 0.4, r0, w * 0.3);
      g.closePath(); g.fillStyle = grad; g.fill();
      if (R >= 12 && s > 0.5) {
        g.globalAlpha = Math.min(1, (s - 0.5) * 2) * (front ? 0.32 : 0.22);
        g.strokeStyle = '#A85E06'; g.lineWidth = Math.max(0.5, 0.011 * R); g.beginPath();
        for (const o2 of [-0.32, 0, 0.32]) { g.moveTo(r0 + L * 0.12, w * o2); g.quadraticCurveTo(r0 + L * 0.5, w * o2 + curl * 0.6, r0 + L * 0.8, w * o2 * 0.6 + curl * 1.1); }
        g.stroke(); g.globalAlpha = 1;
      }
      g.restore();
    }
  };
  ring(false);
  // the back ring sits in the front ring's shadow
  const sh = g.createRadialGradient(0, 0, 0.3 * R, 0, 0, 0.8 * R);
  const so = 0.28 * ease((t - 500) / 700);          // only once the petals are out to catch it
  sh.addColorStop(0, `rgba(90, 40, 0, ${so})`); sh.addColorStop(1, 'rgba(90, 40, 0, 0)');
  g.fillStyle = sh; g.beginPath(); g.arc(0, 0, 0.8 * R, 0, Math.PI * 2); g.fill();
  ring(true);
}
function disc(g: CanvasRenderingContext2D, R: number, t: number) {
  const D = 0.38 * R * Math.max(ease((t - 260) / 700), 0.82);   // covers the petal roots from the first frame
  if (D < 0.4) return;
  // its shadow on the petals
  const sh = g.createRadialGradient(0, 0, D * 0.85, 0, 0, D * 1.4);
  sh.addColorStop(0, `rgba(70, 30, 0, ${0.4 * ease((t - 500) / 700)})`); sh.addColorStop(1, 'rgba(70, 30, 0, 0)');
  g.fillStyle = sh; g.beginPath(); g.arc(0, 0, D * 1.4, 0, Math.PI * 2); g.fill();
  const base = g.createRadialGradient(0, 0, 0, 0, 0, D);
  base.addColorStop(0, '#3C4318'); base.addColorStop(0.22, '#3A2A12'); base.addColorStop(0.7, '#3E2410'); base.addColorStop(0.9, '#6A4214'); base.addColorStop(1, '#8A5A18');
  g.fillStyle = base; g.beginPath(); g.arc(0, 0, D, 0, Math.PI * 2); g.fill();
  if (R >= 7) {
    const n = Math.max(40, Math.min(340, Math.round(D * 7))), c = D / Math.sqrt(n), ga = 2.39996;
    for (let i = 2; i < n; i++) {
      const u = Math.sqrt(i / n), rr = D * 0.97 * u;
      // the florets open from the rim inwards
      const s = ease((t - 500 - (1 - u) * 1000) / 260); if (s <= 0) continue;
      const a = i * ga, x = Math.cos(a) * rr, y = Math.sin(a) * rr, sz = c * (0.34 + 0.2 * u) * s;
      if (u > 0.8) g.fillStyle = i % 3 ? '#D69A22' : '#F0BF48';
      else if (u < 0.22) g.fillStyle = i % 2 ? '#4C5420' : '#2A2A10';
      else g.fillStyle = i % 2 ? '#1E1108' : '#5C3A18';
      g.beginPath(); g.ellipse(x, y, sz, sz * 0.72, a, 0, Math.PI * 2); g.fill();
    }
  }
  const hl = g.createRadialGradient(-0.3 * D, -0.35 * D, 0, -0.3 * D, -0.35 * D, 0.8 * D);
  hl.addColorStop(0, 'rgba(255, 240, 200, 0.16)'); hl.addColorStop(1, 'rgba(255, 240, 200, 0)');
  g.fillStyle = hl; g.beginPath(); g.arc(0, 0, D, 0, Math.PI * 2); g.fill();
}
/* a finished sunflower head on any canvas, centred at the origin (for the preloader's stickers) */
export function paintSunflower(g: CanvasRenderingContext2D, R: number, ph: number) {
  const tip = { kind: 'sun', size: 0, rot: 0, ph, twin: 0 } as Tip;
  petals(g, R, 1e6, tip); disc(g, R, 1e6);
}

/* where the open sunflower heads are this frame, in the canvas's CSS px (the butterflies land on them) */
export const openHeads: { x: number; y: number; r: number }[] = [];

export function createGarden(canvas: HTMLCanvasElement, o: GardenOpts) {
  const ctx = canvas.getContext('2d')!;
  const C = o.colors;
  let W = 0, H = 0, dpr = 1, S = 100, St = 100;
  const widths = new Map<string, number>();
  const measure = (ch: string) => {
    if (!widths.has(ch)) { ctx.font = o.font.replace('{S}', '100'); widths.set(ch, ctx.measureText(ch).width / 100); }
    return widths.get(ch)!;
  };
  const TEXT = o.text;

  /* lay out some text: as big as fits on one line, or wrapped by words when it would get too small */
  function layout(text: string) {
    const words = text.split(' ').filter(Boolean);
    const ww = words.map(w => Array.from(w).reduce((s, c) => s + measure(c), 0));
    const sp = measure(' ') * 1.4;
    const maxW = W * (W < 600 ? 0.74 : 0.86);
    const total = ww.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    let size = Math.min(H * 0.28, maxW / Math.max(total, 0.01));
    let lines: number[][] = [words.map((_, i) => i)];
    const LH = 2.1;
    if (size < H * 0.1 && words.length > 1) {
      const wrap = (s: number) => {
        const out: number[][] = []; let cur: number[] = [], cw = 0;
        words.forEach((_, i) => {
          const add = (cur.length ? sp : 0) + ww[i];
          if (cur.length && (cw + add) * s > maxW) { out.push(cur); cur = [i]; cw = ww[i]; } else { cur.push(i); cw += add; }
        });
        out.push(cur);
        return out.every(l => (l.reduce((a, i) => a + ww[i], 0) + sp * (l.length - 1)) * s <= maxW) && out.length * LH * s <= H * 0.72 ? out : null;
      };
      let lo = H * 0.03, hi = H * 0.15;
      for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (wrap(m)) lo = m; else hi = m; }
      size = lo; lines = wrap(lo) || lines;
    }
    const n = lines.length, cy = H * (n > 1 ? 0.46 : 0.52);
    const pos: { x: number; y: number; line: number }[] = [];
    lines.forEach((l, k) => {
      const lw = (l.reduce((a, i) => a + ww[i], 0) + sp * (l.length - 1)) * size;
      let x = (W - lw) / 2; const y = cy + (k - (n - 1) / 2) * LH * size + 0.33 * size;
      l.forEach(i => {
        Array.from(words[i]).forEach(c => { const w = measure(c); pos.push({ x: x + (w * size) / 2, y, line: k }); x += w * size; });
        x += sp * size;
      });
    });
    return { S: size, pos };
  }

  /* the letters, each with the garden it will grow, and when each is typed */
  const letters: Letter[] = [];
  const prefixes: string[] = [];                  // the text as it stands once each letter is in
  let doneAt = 0;
  (function build() {
    const words = TEXT.split(' ');
    let t = 650, typed = '';
    words.forEach((word, w) => {
      const wr = rng(9173 + w * 131);
      const wp = { sun: 0.1 + wr() * 0.12, leafy: 0.6 + wr() * 0.7, lean: (wr() - 0.5) * 0.5, curvy: 0.8 + wr() * 0.5 };
      if (w) typed += ' ';
      Array.from(word).forEach((ch, i) => {
        const L: Letter = { line: 0, ch, tx: 0, ty: 0, x: 0, y: 0, w: measure(ch), born: t, stems: [], lean: [0, 0], odd: letters.length % 2 === 1 };
        grow(L, 7 + letters.length * 7919, i === 0, wp);
        letters.push(L); typed += ch; prefixes.push(typed);
        t += 85 + ((letters.length * 37) % 5) * 9;      // a slightly uneven hand
      });
      burst(letters[letters.length - 1], 31 + w * 17, t + 40);
      t += 190;                                         // the space: a beat
    });
    doneAt = t;
  })();

  let shown = 0;                                        // how many letters the layout is set for
  function place(count: number, snap: boolean) {
    const { S: s, pos } = layout(prefixes[count - 1]);
    St = s;
    for (let i = 0; i < count; i++) {
      const L = letters[i]; L.tx = pos[i].x; L.ty = pos[i].y; L.line = pos[i].line;
      if (snap || i >= shown) { L.x = L.tx; L.y = L.ty; }   // a new letter lands in place; the rest glide
    }
    if (snap) S = St;
    shown = count;
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const fin = layout(TEXT);
    o.onLayout?.({ S: fin.S, bottom: fin.pos[fin.pos.length - 1].y });
    if (shown) place(shown, true); else St = S = Math.min(H * 0.28, fin.S * 2);
  }

  /* pointer: stems lean towards it, flowers turn to face it */
  let ptr: Pt | null = null, clock = 0, settled = false;
  const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); ptr = [e.clientX - r.left, e.clientY - r.top]; };
  const onLeave = () => { ptr = null; };

  /* a point of a letter's garden in px: the lean towards the pointer, and the sway of a new letter */
  function at(L: Letter, p: Pt, age: number): Pt {
    const h = Math.min(2.5, Math.max(0, -p[1]));
    const k = 0.5 * h * h + 0.5 * h;
    let x = L.x + p[0] * S + L.lean[0] * 0.1 * S * k;
    let y = L.y + p[1] * S + L.lean[1] * 0.05 * S * k;
    if (!o.still) {
      x += Math.sin(clock / 1900 + L.x * 0.005) * 0.012 * S * h * h;   // the breeze: tall stems sway most
      if (age < 3000) {
        const s = age / 1000, d = Math.exp(-2.4 * s) * (L.odd ? -1 : 1);
        x += 0.06 * S * h * d * Math.sin(7 * s); y += 0.03 * S * h * d * Math.sin(7 * s + 1.2);
      }
    }
    return [x, y];
  }
  function pointAt(st: Stem, f: number): Pt {
    const n = st.pts.length - 1, fi = clamp01(f) * n, i = Math.min(n - 1, Math.floor(fi)), u = fi - i;
    return [st.pts[i][0] + (st.pts[i + 1][0] - st.pts[i][0]) * u, st.pts[i][1] + (st.pts[i + 1][1] - st.pts[i][1]) * u];
  }
  function strokePart(L: Letter, st: Stem, from: number, to: number, age: number) {
    if (to <= from) return;
    const n = st.pts.length - 1;
    // a stem tapers from its root to its tip, and catches the light along one edge
    const qs: Pt[] = [], fs: number[] = [];
    for (let f = from * n; ; ) {
      qs.push(at(L, pointAt(st, f / n), age)); fs.push(f / n);
      if (f >= to * n) break;
      f = Math.min(to * n, Math.floor(f) + 1);
    }
    if (qs.length < 2) return;
    const wAt = (f: number) => st.width * S * (1.35 - 0.6 * f) * 0.5;
    const nrm = qs.map((_q, i) => { const a = qs[Math.max(0, i - 1)], b = qs[Math.min(qs.length - 1, i + 1)]; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d] as Pt; });
    ctx.beginPath();
    qs.forEach((q, i) => { const w = wAt(fs[i]); ctx.lineTo(q[0] + nrm[i][0] * w, q[1] + nrm[i][1] * w); });
    for (let i = qs.length - 1; i >= 0; i--) { const w = wAt(fs[i]); ctx.lineTo(qs[i][0] - nrm[i][0] * w, qs[i][1] - nrm[i][1] * w); }
    ctx.closePath(); ctx.fillStyle = C.stem; ctx.fill();
    for (const k of [0, qs.length - 1]) { ctx.beginPath(); ctx.arc(qs[k][0], qs[k][1], wAt(fs[k]), 0, Math.PI * 2); ctx.fill(); }
    if (st.width * S > 2.5) {
      ctx.beginPath();
      qs.forEach((q, i) => { const w = wAt(fs[i]) * 0.45; ctx.lineTo(q[0] - nrm[i][0] * w, q[1] - nrm[i][1] * w); });
      ctx.lineWidth = Math.max(0.6, st.width * S * 0.22); ctx.strokeStyle = 'rgba(150, 190, 110, 0.55)'; ctx.stroke();
    }
  }
  function along(L: Letter, st: Stem, f: number, age: number): { p: Pt; ang: number } {
    const a = at(L, pointAt(st, f - 0.015), age), b = at(L, pointAt(st, f), age);
    return { p: b, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }

  /* a broad sunflower leaf: heart-ish and toothed, darker on one side of the midrib (the fold),
     with a pale midrib and side veins */
  function leafShape(len: number) {
    const N = 24, left: Pt[] = [], right: Pt[] = [];
    const hwAt = (u: number) => 0.4 * len * Math.sin(Math.PI * Math.pow(u, 0.7)) * (1 - 0.25 * u);
    for (let i = 0; i <= N; i++) {
      const u = i / N, tooth = 1 + 0.07 * ((u * 13) % 1) * (u > 0.08 && u < 0.95 ? 1 : 0);
      const hw = hwAt(u) * tooth, bend = Math.sin(u * Math.PI) * 0.06 * len;
      left.push([u * len, -hw + bend]); right.push([u * len, hw + bend]);
    }
    ctx.beginPath(); ctx.moveTo(0, 0);
    left.forEach(p => ctx.lineTo(p[0], p[1]));
    for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
    ctx.closePath(); ctx.fillStyle = C.leaf; ctx.fill();
    // the far half in shade
    ctx.beginPath(); ctx.moveTo(0, 0);
    for (let i = 0; i <= N; i++) { const u = i / N; ctx.lineTo(u * len, Math.sin(u * Math.PI) * 0.06 * len); }
    for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
    ctx.closePath(); ctx.fillStyle = 'rgba(28, 58, 18, 0.22)'; ctx.fill();
    if (len < 6) return;
    ctx.strokeStyle = C.vein; ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.moveTo(len * 0.02, 0); ctx.quadraticCurveTo(len * 0.5, 0.06 * len, len * 0.92, 0.02 * len);
    ctx.lineWidth = Math.max(0.7, 0.028 * len); ctx.stroke();
    ctx.lineWidth = Math.max(0.5, 0.014 * len); ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const u = 0.16 + k * 0.17, b = Math.sin(u * Math.PI) * 0.06 * len, hw = hwAt(u + 0.16) * 0.78;
      for (const sd of [-1, 1]) { ctx.moveTo(u * len, b); ctx.quadraticCurveTo((u + 0.06) * len, b + sd * hw * 0.5, (u + 0.2) * len, b + sd * hw); }
    }
    ctx.stroke(); ctx.globalAlpha = 1;
  }

  type Sprite = { c: HTMLCanvasElement; R: number; dpr: number; half: number };
  const sprites = new Map<string, Sprite>();
  function sprite(key: string, R: number, draw: (g: CanvasRenderingContext2D) => void, ext: number): Sprite {
    let sp = sprites.get(key);
    const off = sp ? Math.abs(R / sp.R - 1) : 1;
    if (!sp || sp.dpr !== dpr || off > 0.12 || (settled && off > 0.004)) {
      const half = ext * R, px = Math.ceil(2 * half * dpr) + 2;
      const c = sp?.c ?? document.createElement('canvas');
      c.width = c.height = px;
      const g = c.getContext('2d')!; g.setTransform(dpr, 0, 0, dpr, px / 2, px / 2); g.clearRect(-px, -px, px * 2, px * 2);
      draw(g); sp = { c, R, dpr, half }; sprites.set(key, sp);
    }
    return sp;
  }
  const place2 = (sp: Sprite, R: number) => { const h = sp.half * (R / sp.R); ctx.drawImage(sp.c, -h, -h, 2 * h, 2 * h); };
  function sunflower(R: number, t: number, tip: Tip, face: Pt, wobble: number, key: string) {
    ctx.save();
    ctx.rotate(tip.rot + wobble + face[0] * 0.22);
    const f = Math.min(1, Math.hypot(face[0], face[1]));
    if (f > 0.01) {                                  // turning to face the pointer: squash along that direction
      const a = Math.atan2(face[1], face[0]);
      ctx.rotate(a); ctx.scale(1 - 0.22 * f, 1); ctx.rotate(-a);
    }
    const open = t >= OPEN && !o.still ? true : o.still;
    if (open) place2(sprite(key + 'p', R, g => petals(g, R, 1e6, tip), 1.12), R); else petals(ctx, R, t, tip);
    ctx.translate(face[0] * 0.09 * R, face[1] * 0.09 * R);   // the disc, lifted a little towards the pointer
    if (open) place2(sprite(key + 'd', R, g => disc(g, R, 1e6), 0.56), R); else disc(ctx, R, t);
    ctx.restore();
  }

  /* a sunflower bud: a green ball wrapped in pointed bracts, a sliver of gold at its tip */
  function bud(len: number, s: number) {
    const L = len * s; if (L < 0.5) return;
    ctx.beginPath(); ctx.ellipse(L * 0.55, 0, L * 0.55, L * 0.46, 0, 0, Math.PI * 2); ctx.fillStyle = '#4E7A32'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(L * 0.98, 0, L * 0.1, L * 0.22, 0, 0, Math.PI * 2); ctx.fillStyle = '#F2AE16'; ctx.fill();
    for (const k of [-1, -0.45, 0.45, 1]) {
      ctx.beginPath(); ctx.moveTo(L * 0.15, k * L * 0.25); ctx.quadraticCurveTo(L * 0.75, k * L * 0.55, L * 1.12, k * L * 0.18);
      ctx.quadraticCurveTo(L * 0.7, k * L * 0.28, L * 0.25, k * L * 0.05); ctx.closePath(); ctx.fillStyle = k * k > 0.5 ? C.stem : C.leaf; ctx.fill();
    }
  }

  /* one layer of one letter's garden: 0 = behind the letters, 1 = in front */
  function drawGarden(L: Letter, t: number, pass: 0 | 1) {
    const age = t - L.born; if (age < 0) return;
    // a wrapped line's garden grows up into the line above, so it all stays behind the letters
    if (L.line > 0 && pass === 1) return;
    const layer = pass, own = (l: 0 | 1) => (L.line > 0 ? 0 : l);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const st of L.stems) {
      const local = age - st.delay; if (local < 0) continue;
      const p = ease(local / st.dur);
      const layerAt = (f: number) => (st.segs.find(g => f >= g.a && f <= g.b) || st.segs[st.segs.length - 1]).layer;
      // the breeze: heads and leaves rock gently, each on its own phase
      const wob = o.still ? 0 : Math.sin(clock / 1500 + L.x * 0.006 + st.id * 1.7) * 0.05;
      for (const g of st.segs) if (own(g.layer) === layer) strokePart(L, st, g.a, Math.min(g.b, p), age);
      for (const hr of st.hairs) {
        if (p < hr.at || own(layerAt(hr.at)) !== layer) continue;
        const { p: q, ang } = along(L, st, hr.at, age), a = ang + hr.side * 2.5, l = 0.035 * S;
        ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] - Math.cos(a) * l, q[1] - Math.sin(a) * l);
        ctx.lineWidth = 0.01 * S; ctx.strokeStyle = C.stem; ctx.stroke();
      }
      for (const lf of st.leaves) {
        if (p < lf.at || own(layerAt(lf.at)) !== layer) continue;
        const s = back((local - lf.at * st.dur) / 700, 1.1);
        const { p: q, ang } = along(L, st, lf.at, age);
        ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(ang + lf.side * lf.ang + wob * 0.6); ctx.scale(s, s); leafShape(lf.len * S); ctx.restore();
      }
      if (st.tip.kind !== 'none' && p >= 0.8 && own(layerAt(1)) === layer) {
        const tt = local - 0.8 * st.dur;
        const { p: q, ang } = along(L, st, p, age);
        ctx.save(); ctx.translate(q[0], q[1]);
        if (st.tip.kind === 'sun') {
          if (tt > OPEN) openHeads.push({ x: q[0], y: q[1], r: st.tip.size * S });
          sunflower(st.tip.size * S, tt, st.tip, L.lean, wob, `${st.id}a`);
          if (st.tip.twin) {
            const d = st.tip.size * S * 1.1;
            ctx.translate(Math.cos(ang + 1.4) * d, Math.sin(ang + 1.4) * d);
            sunflower(st.tip.size * st.tip.twin * S, tt - 120, st.tip.twinTip!, L.lean, -wob, `${st.id}b`);
          }
        } else {
          ctx.rotate(ang + wob); const s = back(tt / 700, 1.1);
          if (st.tip.kind === 'bud') bud(st.tip.size * S, s); else { ctx.scale(s, s); leafShape(st.tip.size * S); }
        }
        ctx.restore();
      }
    }
  }

  let t0 = 0, last = 0, raf = 0, running = false, typedSent = false, lastKey = -1e9;
  function frame(now: number) {
    const t = o.still ? 1e7 : now - t0;
    const dt = Math.min(64, Math.max(0, now - last)); last = now;
    // how many letters are in: re-lay the word whenever that changes, then ease towards it
    let count = 0; while (count < letters.length && letters[count].born <= t) count++;
    if (count !== shown && count > 0) { place(count, o.still); lastKey = t; }
    const k = o.still ? 1 : 1 - Math.exp(-dt / 80);
    S += (St - S) * k;
    for (let i = 0; i < count; i++) { const L = letters[i]; L.x += (L.tx - L.x) * k; L.y += (L.ty - L.y) * k; }
    // lean towards the pointer
    for (const L of letters) {
      let tx = 0, ty = 0;
      if (ptr && !o.still) {
        const dx = ptr[0] - L.x, dy = ptr[1] - (L.y - 0.6 * S), d = Math.hypot(dx, dy), reach = Math.max(260, 3.2 * S);
        if (d > 1) { const m = smooth(1 - d / reach); tx = (dx / d) * m; ty = (dy / d) * m; }
      }
      const kl = 1 - Math.exp(-dt / 160);
      L.lean[0] += (tx - L.lean[0]) * kl; L.lean[1] += (ty - L.lean[1]) * kl;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    clock = t; settled = Math.abs(St - S) < 0.001 * St; openHeads.length = 0;
    const live = letters.slice(0, count);
    for (const L of live) drawGarden(L, t, 0);
    ctx.font = o.font.replace('{S}', S.toFixed(2)); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = C.ink;
    for (const L of live) ctx.fillText(L.ch, L.x, L.y);
    for (const L of live) drawGarden(L, t, 1);
    // the caret: grows in, blinks, stays solid just after a letter; fades once the line is done
    if (!o.still && t < doneAt + 1400) {
      const lastL = live[live.length - 1];
      const x = lastL ? lastL.x + (lastL.w / 2) * S + 0.07 * S : W / 2;
      const y = (lastL ? lastL.y : H * 0.52 + 0.33 * S) - 0.33 * S;
      const hgt = 0.8 * S * ease(t / 600), wd = Math.max(2, 0.03 * S);
      const fade = 1 - clamp01((t - doneAt - 1000) / 400);
      if (t - lastKey < 500 || Math.floor(t / 530) % 2 === 0) { ctx.globalAlpha = fade; ctx.fillStyle = C.ink; ctx.fillRect(x - wd / 2, y - hgt / 2, wd, hgt); ctx.globalAlpha = 1; }
    }
    if (!typedSent && (o.still || t >= doneAt)) { typedSent = true; o.onTyped?.(); }
    if (running) raf = requestAnimationFrame(frame);
  }

  const start = () => { if (running || o.still) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  let inView = false, pausedAt = 0;
  // pausing also holds the clock, so the reveal never plays out off screen
  function sync() {
    const go = inView && !document.hidden;
    if (go && !running) { if (pausedAt) { t0 += performance.now() - pausedAt; pausedAt = 0; } start(); }
    else if (!go && running) { stop(); pausedAt = performance.now(); }
  }
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); });
  const onResize = () => { resize(); if (o.still) frame(performance.now()); };

  t0 = performance.now();
  resize();
  if (o.still) frame(t0); else io.observe(canvas);
  addEventListener('resize', onResize);
  addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', sync);
  return () => {
    stop(); io.disconnect();
    removeEventListener('resize', onResize); removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave); document.removeEventListener('visibilitychange', sync);
  };
}

/* The hero's sunflower garden, after the owner's "Letterbloom" brief (with sunflowers for poppies).
 *
 * The line types itself out as one big serif word set on a canvas. As each letter arrives the whole
 * word re-measures, eases smaller and re-centres, so the type glides. Sunflowers grow from every
 * letter: stems draw on like ink and weave behind and in front of the letters (with small gaps where
 * they pass under), fine hairs and broad leaves spring out along them, and each stem ends in a
 * sunflower that opens petal by petal before its seeds pop in, or in a bud, a leaf or a curl. Each
 * finished word bursts into a bloom or two from its last letter. New letters sway as they settle,
 * the linework trembles like a stop-motion drawing, stems lean towards the pointer and the flowers
 * turn to face it.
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
type Tip = { kind: 'sun' | 'bud' | 'leaf' | 'none'; size: number; rot: number; ph: number; twin: number };
type Stem = { id: number; pts: Pt[]; delay: number; dur: number; width: number; segs: Seg[]; leaves: Leaf[]; hairs: Hair[]; tip: Tip };
type Letter = { line: number; ch: string; tx: number; ty: number; x: number; y: number; w: number; born: number; stems: Stem[]; lean: Pt; odd: boolean };

const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
const ease = (t: number) => 1 - Math.pow(1 - clamp01(t), 3);
const spring = (t: number, a = 8, b = 14) => (t <= 0 ? 0 : 1 - Math.exp(-a * t) * Math.cos(b * t));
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
  return {
    id: nextId++, pts, delay, dur: Math.max(320, plen(pts) * 620), width, segs, leaves, hairs,
    tip: { kind: tip, size, rot: (r() - 0.5) * 1.0, ph: r() * 6.28, twin: tip === 'sun' && r() < 0.12 ? 0.6 + r() * 0.3 : 0 },
  };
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
  let ptr: Pt | null = null;
  const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); ptr = [e.clientX - r.left, e.clientY - r.top]; };
  const onLeave = () => { ptr = null; };

  /* a point of a letter's garden in px: the lean towards the pointer, and the sway of a new letter */
  function at(L: Letter, p: Pt, age: number): Pt {
    const h = Math.min(2.5, Math.max(0, -p[1]));
    const k = 0.5 * h * h + 0.5 * h;
    let x = L.x + p[0] * S + L.lean[0] * 0.1 * S * k;
    let y = L.y + p[1] * S + L.lean[1] * 0.05 * S * k;
    if (!o.still && age < 2500) {
      const s = age / 1000, d = Math.exp(-3.2 * s) * (L.odd ? -1 : 1);
      x += 0.07 * S * h * d * Math.sin(11 * s); y += 0.035 * S * h * d * Math.sin(11 * s + 1.2);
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
    ctx.beginPath();
    let first = true;
    for (let f = from * n; ; ) {
      const q = at(L, pointAt(st, f / n), age);
      if (first) { ctx.moveTo(q[0], q[1]); first = false; } else ctx.lineTo(q[0], q[1]);
      if (f >= to * n) break;
      f = Math.min(to * n, Math.floor(f) + 1);
    }
    ctx.lineWidth = st.width * S; ctx.strokeStyle = C.stem; ctx.stroke();
  }
  function along(L: Letter, st: Stem, f: number, age: number): { p: Pt; ang: number } {
    const a = at(L, pointAt(st, f - 0.015), age), b = at(L, pointAt(st, f), age);
    return { p: b, ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }

  function leafShape(len: number) {
    // a broad sunflower leaf: heart-ish, widest near the base, gently toothed, with a pale vein
    const N = 22, left: Pt[] = [], right: Pt[] = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, hw = 0.4 * len * Math.sin(Math.PI * Math.pow(u, 0.7)) * (1 - 0.25 * u) * (1 + 0.05 * Math.sin(u * 38));
      const bend = Math.sin(u * Math.PI) * 0.06 * len;
      left.push([u * len, -hw + bend]); right.push([u * len, hw + bend]);
    }
    ctx.beginPath(); ctx.moveTo(0, 0);
    left.forEach(p => ctx.lineTo(p[0], p[1]));
    for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i][0], right[i][1]);
    ctx.closePath(); ctx.fillStyle = C.leaf; ctx.fill();
    ctx.beginPath(); ctx.moveTo(len * 0.05, 0); ctx.quadraticCurveTo(len * 0.5, 0.05 * len, len * 0.85, 0.02 * len);
    ctx.lineWidth = Math.max(0.7, 0.03 * len); ctx.strokeStyle = C.vein; ctx.stroke();
  }

  const PETALS = 16;
  function sunflower(R: number, t: number, tip: Tip, face: Pt, wobble: number) {
    // green sepals; a back ring then a front ring of pointed petals, each springing open in turn and
    // drawing its fine line once it's out; then the disc grows and its seeds pop in, centre outwards
    ctx.save();
    ctx.rotate(tip.rot + wobble + face[0] * 0.22);
    const f = Math.min(1, Math.hypot(face[0], face[1]));
    if (f > 0.01) {                                  // turning to face the pointer: squash along that direction
      const a = Math.atan2(face[1], face[0]);
      ctx.rotate(a); ctx.scale(1 - 0.22 * f, 1); ctx.rotate(-a);
    }
    for (let i = 0; i < 12; i++) {
      const s = spring((t - i * 10) / 1000, 7, 12); if (s <= 0) continue;
      ctx.save(); ctx.rotate((i / 12) * Math.PI * 2 + tip.ph);
      ctx.beginPath(); ctx.moveTo(0.3 * R, -0.07 * R); ctx.quadraticCurveTo(0.52 * R * s, -0.03 * R, 0.64 * R * s, 0); ctx.quadraticCurveTo(0.52 * R * s, 0.03 * R, 0.3 * R, 0.07 * R);
      ctx.fillStyle = C.leaf; ctx.fill(); ctx.restore();
    }
    const petal = (a: number, len: number, wid: number, s: number, col: string, line: boolean) => {
      ctx.save(); ctx.rotate(a + (1 - Math.min(1, s)) * 0.5);
      const r0 = 0.3 * R, L = len * R * s;
      ctx.beginPath(); ctx.moveTo(r0, 0);
      ctx.bezierCurveTo(r0 + L * 0.25, -wid * R, r0 + L * 0.7, -wid * R * 0.8, r0 + L, 0);
      ctx.bezierCurveTo(r0 + L * 0.7, wid * R * 0.8, r0 + L * 0.25, wid * R, r0, 0);
      ctx.fillStyle = col; ctx.fill();
      if (line && R >= 10 && s > 0.4) {
        const d = Math.min(1, (s - 0.4) / 0.5);
        ctx.beginPath(); ctx.moveTo(r0 + L * 0.12, 0); ctx.lineTo(r0 + L * (0.12 + 0.62 * d), 0);
        ctx.lineWidth = Math.max(0.6, 0.026 * R); ctx.strokeStyle = C.petalLine; ctx.stroke();
      }
      ctx.restore();
    };
    for (let i = 0; i < PETALS; i++) {
      const s = spring((t - 60 - i * 26) / 1000); if (s <= 0) continue;
      petal(((i + 0.5) / PETALS) * Math.PI * 2 + tip.ph, 0.7, 0.16, s, C.petalBack, false);
    }
    for (let i = 0; i < PETALS; i++) {
      const s = spring((t - 140 - i * 26) / 1000); if (s <= 0) continue;
      petal((i / PETALS) * Math.PI * 2 + tip.ph, 0.74, 0.15, s, C.petal, true);
    }
    // the disc, lifted a little towards the pointer
    const t0 = 140 + PETALS * 26 + 80, prog = ease((t - t0) / 520);
    ctx.translate(face[0] * 0.09 * R, face[1] * 0.09 * R);
    const dr = 0.36 * R * Math.max(prog, clamp01(t / 160) * 0.86);   // covers the petals' roots at once
    if (dr > 0.3) {
      ctx.beginPath(); ctx.ellipse(0, 0, dr, dr * 0.95, 0, 0, Math.PI * 2); ctx.fillStyle = C.disc; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, dr * 0.64, dr * 0.62, 0, 0, Math.PI * 2); ctx.fillStyle = C.discDark; ctx.fill();
      if (R >= 8) {
        const n = 40, ga = 2.39996;
        ctx.fillStyle = C.seed;
        for (let i = 1; i < n; i++) {
          const s = spring((t - t0 - 120 - i * 14) / 1000, 9, 16); if (s <= 0) continue;
          const rr = 0.36 * R * 0.92 * Math.sqrt(i / n), a = i * ga;
          ctx.beginPath(); ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, Math.max(0.5, 0.026 * R * s), 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function bud(len: number, s: number) {
    const L = len * s;
    ctx.beginPath(); ctx.ellipse(L * 0.55, 0, L * 0.55, L * 0.42, 0, 0, Math.PI * 2); ctx.fillStyle = C.leaf; ctx.fill();
    ctx.beginPath(); ctx.ellipse(L * 1.0, 0, L * 0.12, L * 0.2, 0, 0, Math.PI * 2); ctx.fillStyle = C.petal; ctx.fill();
    for (const k of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(L * 0.2, k * L * 0.3); ctx.quadraticCurveTo(L * 0.8, k * L * 0.5, L * 1.05, k * L * 0.12);
      ctx.quadraticCurveTo(L * 0.7, k * L * 0.32, L * 0.25, k * L * 0.12); ctx.closePath(); ctx.fillStyle = C.stem; ctx.fill();
    }
  }

  /* one layer of one letter's garden: 0 = behind the letters, 1 = in front */
  function drawGarden(L: Letter, t: number, pass: 0 | 1, frameNo: number) {
    const age = t - L.born; if (age < 0) return;
    // a wrapped line's garden grows up into the line above, so it all stays behind the letters
    if (L.line > 0 && pass === 1) return;
    const layer = pass, own = (l: 0 | 1) => (L.line > 0 ? 0 : l);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const amp = o.still ? 0 : Math.max(0.8, 0.01 * S);
    for (const st of L.stems) {
      const local = age - st.delay; if (local < 0) continue;
      const p = ease(local / st.dur);
      const layerAt = (f: number) => (st.segs.find(g => f >= g.a && f <= g.b) || st.segs[st.segs.length - 1]).layer;
      // the boil: every 120 ms each stem shifts a hair, like a hand-drawn frame
      const bx = (hash(st.id, frameNo) - 0.5) * 2 * amp, by = (hash(st.id + 7, frameNo) - 0.5) * 2 * amp;
      const wob = o.still ? 0 : (hash(st.id + 13, frameNo) - 0.5) * 0.07;
      ctx.save(); ctx.translate(bx, by);
      for (const g of st.segs) if (own(g.layer) === layer) strokePart(L, st, g.a, Math.min(g.b, p), age);
      for (const hr of st.hairs) {
        if (p < hr.at || own(layerAt(hr.at)) !== layer) continue;
        const { p: q, ang } = along(L, st, hr.at, age), a = ang + hr.side * 2.5, l = 0.035 * S;
        ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] - Math.cos(a) * l, q[1] - Math.sin(a) * l);
        ctx.lineWidth = 0.012 * S; ctx.strokeStyle = C.stem; ctx.stroke();
      }
      for (const lf of st.leaves) {
        if (p < lf.at || own(layerAt(lf.at)) !== layer) continue;
        const s = spring((local - lf.at * st.dur) / 1000, 7, 15);
        const { p: q, ang } = along(L, st, lf.at, age);
        ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(ang + lf.side * lf.ang + wob); ctx.scale(s, s); leafShape(lf.len * S); ctx.restore();
      }
      if (st.tip.kind !== 'none' && p >= 0.8 && own(layerAt(1)) === layer) {
        const tt = local - 0.8 * st.dur;
        const { p: q, ang } = along(L, st, p, age);
        ctx.save(); ctx.translate(q[0], q[1]);
        if (st.tip.kind === 'sun') {
          sunflower(st.tip.size * S, tt, st.tip, L.lean, wob);
          if (st.tip.twin) {
            const d = st.tip.size * S * 1.1;
            ctx.translate(Math.cos(ang + 1.4) * d, Math.sin(ang + 1.4) * d);
            sunflower(st.tip.size * st.tip.twin * S, tt - 120, { ...st.tip, ph: st.tip.ph + 1 }, L.lean, -wob);
          }
        } else {
          ctx.rotate(ang + wob); const s = spring(tt / 1000, 7, 15);
          if (st.tip.kind === 'bud') bud(st.tip.size * S, s); else { ctx.scale(s, s); leafShape(st.tip.size * S); }
        }
        ctx.restore();
      }
      ctx.restore();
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
      L.lean[0] += (tx - L.lean[0]) * 0.07; L.lean[1] += (ty - L.lean[1]) * 0.07;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const frameNo = Math.floor(t / 120);
    const live = letters.slice(0, count);
    for (const L of live) drawGarden(L, t, 0, frameNo);
    ctx.font = o.font.replace('{S}', S.toFixed(2)); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = C.ink;
    for (const L of live) ctx.fillText(L.ch, L.x, L.y);
    for (const L of live) drawGarden(L, t, 1, frameNo);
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

/* The hero's sunflower garden (after the "Letterbloom" brief, with sunflowers for poppies).
 *
 * One line of big condensed capitals types itself out on a canvas, and sunflowers grow from its
 * letters: stems draw on like ink and weave behind and in front of the letters, broad leaves spring
 * out along them, and each stem ends in a sunflower that opens petal by petal, a green bud, a leaf
 * or a curl. A finished word gets a last burst of blooms from its final letter. Stems lean towards
 * the pointer and the flowers turn to face it.
 *
 * Geometry is kept in units of the type size S, relative to each letter's baseline centre (y up is
 * negative), so the garden scales with the type. Nothing here is an image: it is all drawn live.
 * Motion off: everything is drawn once, fully grown, and redrawn only on resize. */

export type GardenOpts = {
  text: string;
  colors: { ink: string; stem: string; leaf: string; vein: string; petal: string; petalBack: string; petalLine: string; disc: string; discDark: string; seed: string };
  font: string;                         // e.g. '700 {S}px Antonio' with {S} replaced
  still: boolean;                       // reduced motion: draw the finished garden
  onTyped?: () => void;                 // the line has finished typing
  onLayout?: (l: { S: number; top: number; bottom: number }) => void;
};

type Pt = [number, number];
type Seg = { a: number; b: number; layer: 0 | 1 };
type Leaf = { at: number; side: 1 | -1; ang: number; len: number };
type Tip = { kind: 'sun' | 'bud' | 'leaf' | 'none'; size: number; rot: number; ph: number };
type Stem = { pts: Pt[]; delay: number; dur: number; width: number; segs: Seg[]; leaves: Leaf[]; tip: Tip };
type Letter = {
  ch: string; tx: number; ty: number; x: number; y: number; w: number; born: number; word: number;
  stems: Stem[]; lean: Pt; odd: boolean;
};

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const spring = (t: number, a = 8, b = 14) => (t <= 0 ? 0 : 1 - Math.exp(-a * t) * Math.cos(b * t));
const smooth = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
function rng(seed: number) {
  return () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* a wandering vine: 40 equal steps, the heading bending and waving as it goes */
function vine(r: () => number, base: Pt, dir: number, len: number, curvy: number, curl: boolean): Pt[] {
  const n = 40, step = len / n, amp = (0.22 + r() * 0.3) * curvy, waves = 1 + r() * 1.4, bend = (r() - 0.5) * 1.0, ph = r() * 6.28;
  const pts: Pt[] = [base]; let [x, y] = base, h = dir;
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    h = dir + bend * u + amp * Math.sin(u * Math.PI * waves + ph) * Math.min(1, 3 * u);
    x += Math.cos(h) * step; y += Math.sin(h) * step; pts.push([x, y]);
  }
  if (curl) {                                    // a spiral at the tip
    const side = r() < 0.5 ? 1 : -1, rad = 0.05 + r() * 0.04;
    for (let i = 1; i <= 14; i++) {
      const u = i / 14; h += side * (Math.PI * 3.2) / 14; const rr = rad * (1 - u * 0.5);
      x += Math.cos(h) * rr * 0.45; y += Math.sin(h) * rr * 0.45; pts.push([x, y]);
    }
  }
  return pts;
}
const plen = (p: Pt[]) => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);

function weave(r: () => number): Seg[] {
  const cuts = Array.from({ length: 1 + Math.floor(r() * 2) }, () => 0.2 + r() * 0.6).sort();
  const segs: Seg[] = []; let a = 0, layer: 0 | 1 = r() < 0.55 ? 0 : 1;
  for (const c of [...cuts, 1]) { segs.push({ a, b: c, layer }); a = c; layer = layer ? 0 : 1; }
  return segs;
}

function makeStem(r: () => number, base: Pt, dir: number, len: number, delay: number, curvy: number, tip: Tip['kind'], leafy: number, width = 0.017): Stem {
  const pts = vine(r, base, dir, len, curvy, tip === 'none');
  const leaves: Leaf[] = [];
  const nl = Math.floor(r() * 2.2 * leafy);
  for (let i = 0; i < nl; i++) leaves.push({ at: 0.25 + r() * 0.55, side: i % 2 ? 1 : -1, ang: 0.6 + r() * 0.5, len: 0.16 + r() * 0.16 });
  const segs = weave(r), end = pts[pts.length - 1];
  if (end[1] > -0.9) segs[segs.length - 1].layer = 0;    // ending over the letters: behind them, so the word stays readable
  const size = tip === 'sun' ? 0.2 + r() * 0.1 : tip === 'bud' ? 0.09 + r() * 0.04 : 0.15 + r() * 0.12;
  return { pts, delay, dur: Math.max(340, plen(pts) * 640), width, segs, leaves, tip: { kind: tip, size, rot: (r() - 0.5) * 0.8, ph: r() * 6.28 } };
}

/* what grows from one letter (w: its width in S units) */
function grow(L: Letter, seed: number, first: boolean, wordP: { sun: number; leafy: number; lean: number; curvy: number }) {
  const r = rng(seed);
  const pick = (): Tip['kind'] => (r() < wordP.sun ? 'sun' : r() < 0.45 ? 'bud' : r() < 0.3 ? 'leaf' : 'none');
  const up = () => -Math.PI / 2 + wordP.lean / 2 + (r() - 0.5) * 0.7;
  L.stems.push(makeStem(r, [(r() - 0.5) * 0.7 * L.w, -0.05 - r() * 0.3], up(), 0.95 + r() * 0.5, 40, wordP.curvy, first ? 'sun' : pick(), wordP.leafy));
  if (r() < 0.22) L.stems.push(makeStem(r, [(r() - 0.5) * 0.7 * L.w, -0.05 - r() * 0.3], up(), 0.7 + r() * 0.4, 170, wordP.curvy, pick(), wordP.leafy));
  if (r() < 0.18) L.stems.push(makeStem(r, [(r() - 0.5) * 0.5 * L.w, -0.1 - r() * 0.3], Math.PI / 2 + (r() - 0.5) * 0.8, 0.3 + r() * 0.2, 160, wordP.curvy, r() < 0.5 ? 'leaf' : 'none', 0.6));
  if (first) L.stems.push(makeStem(r, [-0.3 * L.w, -0.2 - r() * 0.3], Math.PI + 0.5 + r() * 0.3, 0.4 + r() * 0.25, 120, wordP.curvy, 'none', 0.5, 0.014));
}
/* the end of a word: a burst of one or two side stems from its last letter */
function burst(L: Letter, seed: number, at: number) {
  const r = rng(seed); const n = 1 + (r() < 0.45 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    L.stems.push(makeStem(r, [0.25 * L.w, -0.3 - r() * 0.3], -0.95 + i * 0.5 + (r() - 0.5) * 0.3, 0.45 + r() * 0.35, at - L.born, 1, i === 0 ? 'sun' : 'bud', 0.7, 0.015));
  }
}

export function createGarden(canvas: HTMLCanvasElement, o: GardenOpts) {
  const ctx = canvas.getContext('2d')!;
  const C = o.colors;
  let W = 0, H = 0, dpr = 1, S = 100;
  const widths = new Map<string, number>();
  const measure = (ch: string) => {
    if (!widths.has(ch)) { ctx.font = o.font.replace('{S}', '100'); widths.set(ch, ctx.measureText(ch).width / 100); }
    return widths.get(ch)!;
  };
  const TEXT = o.text.toUpperCase();
  const TRACK = 0.025;                                   // a little air between the letters (S units)

  /* lay the line out: one line if it fits big enough, otherwise wrapped by words */
  function layout() {
    const words = TEXT.split(' ');
    const ww = words.map(w => Array.from(w).reduce((s, c) => s + measure(c) + TRACK, 0) - TRACK);
    const sp = measure(' ') * 1.3;
    const maxW = W * (W < 600 ? 0.88 : 0.84);
    const total = ww.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
    let size = Math.min(H * 0.2, maxW / total);
    let lines: number[][] = [words.map((_, i) => i)];
    const LH = 1.75;                                      // line height: room for flowers between lines
    if (size < H * 0.1 && words.length > 1) {
      const wrap = (s: number) => {
        const out: number[][] = []; let cur: number[] = [], cw = 0;
        words.forEach((_, i) => {
          const add = (cur.length ? sp : 0) + ww[i];
          if (cur.length && (cw + add) * s > maxW) { out.push(cur); cur = [i]; cw = ww[i]; } else { cur.push(i); cw += add; }
        });
        out.push(cur);
        return out.every(l => (l.reduce((a, i) => a + ww[i], 0) + sp * (l.length - 1)) * s <= maxW) && out.length * LH * s <= H * 0.56 ? out : null;
      };
      let lo = H * 0.03, hi = H * 0.16;
      for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (wrap(m)) lo = m; else hi = m; }
      size = lo; lines = wrap(lo) || lines;
    }
    S = size;
    const n = lines.length, cy = H * (n > 1 ? 0.4 : 0.48);
    const pos: { x: number; y: number; w: number }[] = [];
    lines.forEach((l, k) => {
      const lw = (l.reduce((a, i) => a + ww[i], 0) + sp * (l.length - 1)) * S;
      let x = (W - lw) / 2; const y = cy + (k - (n - 1) / 2) * LH * S + 0.36 * S;
      l.forEach(i => {
        Array.from(words[i]).forEach(c => { const w = measure(c); pos.push({ x: x + (w * S) / 2, y, w }); x += (w + TRACK) * S; });
        x += sp * S;
      });
    });
    const last = pos[pos.length - 1], firstY = pos[0].y;
    o.onLayout?.({ S, top: firstY - 0.72 * S, bottom: last.y });
    return pos;
  }

  /* the letters, each with the garden it will grow */
  const letters: Letter[] = [];
  const schedule: number[] = [];                          // when each letter is typed (ms from start)
  let doneAt = 0;
  (function build() {
    const words = TEXT.split(' ');
    let t = 450, wi = 0;
    words.forEach((word, w) => {
      const wr = rng(9173 + w * 131);
      const wordP = { sun: 0.12 + wr() * 0.14, leafy: 0.7 + wr() * 0.6, lean: (wr() - 0.5) * 0.5, curvy: 0.8 + wr() * 0.5 };
      Array.from(word).forEach((ch, i) => {
        const L: Letter = { ch, tx: 0, ty: 0, x: 0, y: 0, w: measure(ch), born: t, word: w, stems: [], lean: [0, 0], odd: letters.length % 2 === 1 };
        grow(L, 7 + letters.length * 7919, i === 0, wordP);
        letters.push(L); schedule.push(t); t += 95; wi++;
      });
      burst(letters[letters.length - 1], 31 + w * 17, t + 60);
      t += 140;
    });
    doneAt = t;
  })();

  function resize() {
    const rect = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    const pos = layout();
    letters.forEach((L, i) => { L.tx = L.x = pos[i].x; L.ty = L.y = pos[i].y; L.w = pos[i].w; });
  }

  /* pointer: stems lean towards it, flowers turn to face it */
  let ptr: Pt | null = null;
  const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); ptr = [e.clientX - r.left, e.clientY - r.top]; };
  const onLeave = () => { ptr = null; };

  /* a point of a letter's garden, in px: lean, birth sway */
  function at(L: Letter, p: Pt, age: number): Pt {
    const h = Math.min(2.5, Math.max(0, -p[1]));
    const k = 0.5 * h * h + 0.5 * h;
    let x = L.x + p[0] * S + L.lean[0] * 0.1 * S * k;
    let y = L.y + p[1] * S + L.lean[1] * 0.05 * S * k;
    if (!o.still && age < 2500) {
      const s = age / 1000, d = Math.exp(-3.2 * s) * (L.odd ? -1 : 1);
      x += 0.06 * S * h * d * Math.sin(11 * s); y += 0.03 * S * h * d * Math.sin(11 * s + 1.2);
    }
    return [x, y];
  }

  function strokePart(L: Letter, st: Stem, from: number, to: number, age: number) {
    const n = st.pts.length - 1; if (to <= from) return;
    const a = from * n, b = to * n;
    ctx.beginPath();
    for (let f = a; ; f = Math.min(b, Math.floor(f) + 1)) {
      const i = Math.min(n - 1, Math.floor(f)), u = f - i;
      const p: Pt = [st.pts[i][0] + (st.pts[i + 1][0] - st.pts[i][0]) * u, st.pts[i][1] + (st.pts[i + 1][1] - st.pts[i][1]) * u];
      const q = at(L, p, age);
      if (f === a) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
      if (f >= b) break;
    }
    ctx.lineWidth = st.width * S; ctx.strokeStyle = C.stem; ctx.stroke();
  }
  /* where along a stem (fraction) a point and its heading are, in px */
  function along(L: Letter, st: Stem, f: number, age: number): { p: Pt; ang: number } {
    const n = st.pts.length - 1, i = Math.min(n - 1, Math.floor(f * n));
    const a = at(L, st.pts[i], age), b = at(L, st.pts[i + 1], age);
    const u = f * n - i;
    return { p: [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], ang: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }

  function leafShape(len: number) {
    // a broad sunflower leaf: heart-ish, widest near the base, gently toothed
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
    ctx.beginPath(); ctx.moveTo(len * 0.04, 0); ctx.quadraticCurveTo(len * 0.5, 0.05 * len, len * 0.86, 0.02 * len);
    ctx.lineWidth = Math.max(0.7, 0.03 * len); ctx.strokeStyle = C.vein; ctx.stroke();
  }

  function sunflower(R: number, t: number, tip: Tip, face: Pt) {
    // green sepals, two rings of pointed petals opening one by one, then the seed disc
    const N = 16;
    ctx.save();
    ctx.rotate(tip.rot);
    const sq = 1 - 0.14 * Math.min(1, Math.hypot(face[0], face[1]));
    ctx.scale(1 - (1 - sq) * Math.abs(face[0]), 1 - (1 - sq) * Math.abs(face[1]));
    const disc = ease(t / 420);
    for (let i = 0; i < 12; i++) {                         // sepals
      const s = spring((t - 40 - i * 10) / 1000, 7, 12); if (s <= 0) continue;
      const a = (i / 12) * Math.PI * 2 + tip.ph;
      ctx.save(); ctx.rotate(a);
      ctx.beginPath(); ctx.moveTo(0.3 * R, -0.07 * R); ctx.quadraticCurveTo(0.52 * R * s, -0.03 * R, 0.62 * R * s, 0); ctx.quadraticCurveTo(0.52 * R * s, 0.03 * R, 0.3 * R, 0.07 * R);
      ctx.fillStyle = C.leaf; ctx.fill(); ctx.restore();
    }
    const petal = (a: number, len: number, wid: number, s: number, col: string, line: boolean) => {
      ctx.save(); ctx.rotate(a + (1 - Math.min(1, s)) * 0.6);
      const r0 = 0.3 * R, L = len * R * s;
      ctx.beginPath(); ctx.moveTo(r0, 0);
      ctx.bezierCurveTo(r0 + L * 0.25, -wid * R, r0 + L * 0.7, -wid * R * 0.8, r0 + L, 0);
      ctx.bezierCurveTo(r0 + L * 0.7, wid * R * 0.8, r0 + L * 0.25, wid * R, r0, 0);
      ctx.fillStyle = col; ctx.fill();
      if (line && R >= 9 && s > 0.5) {
        ctx.beginPath(); ctx.moveTo(r0 + L * 0.15, 0); ctx.lineTo(r0 + L * 0.75 * Math.min(1, (s - 0.5) * 2), 0);
        ctx.lineWidth = Math.max(0.6, 0.025 * R); ctx.strokeStyle = C.petalLine; ctx.stroke();
      }
      ctx.restore();
    };
    for (let i = 0; i < N; i++) {                          // back ring, half a step round
      const s = spring((t - 120 - i * 22) / 1000); if (s <= 0) continue;
      petal(((i + 0.5) / N) * Math.PI * 2 + tip.ph, 0.68, 0.15, s, C.petalBack, false);
    }
    for (let i = 0; i < N; i++) {                          // front ring
      const s = spring((t - 200 - i * 22) / 1000); if (s <= 0) continue;
      petal((i / N) * Math.PI * 2 + tip.ph, 0.72, 0.14, s, C.petal, true);
    }
    // the disc, shifted a little towards the pointer
    ctx.translate(face[0] * 0.08 * R, face[1] * 0.08 * R);
    const dr = 0.36 * R * disc;
    if (dr > 0.3) {
      ctx.beginPath(); ctx.ellipse(0, 0, dr, dr * 0.96, 0, 0, Math.PI * 2); ctx.fillStyle = C.disc; ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, dr * 0.66, dr * 0.64, 0, 0, Math.PI * 2); ctx.fillStyle = C.discDark; ctx.fill();
      if (R >= 8) {
        const n = 34, ga = 2.39996;
        ctx.fillStyle = C.seed;
        for (let i = 1; i < n; i++) {
          const rr = dr * 0.92 * Math.sqrt(i / n), a = i * ga;
          ctx.beginPath(); ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, Math.max(0.5, 0.026 * R), 0, Math.PI * 2); ctx.fill();
        }
      }
    }
    ctx.restore();
  }

  function bud(len: number, s: number) {
    const L = len * s;
    ctx.beginPath(); ctx.ellipse(L * 0.55, 0, L * 0.55, L * 0.42, 0, 0, Math.PI * 2); ctx.fillStyle = C.leaf; ctx.fill();
    ctx.beginPath(); ctx.ellipse(L * 1.0, 0, L * 0.12, L * 0.2, 0, 0, Math.PI * 2); ctx.fillStyle = C.petal; ctx.fill();   // yellow peeking out
    for (const k of [-1, 1]) {                             // sepals curling round it
      ctx.beginPath(); ctx.moveTo(L * 0.2, k * L * 0.3); ctx.quadraticCurveTo(L * 0.8, k * L * 0.5, L * 1.05, k * L * 0.12);
      ctx.quadraticCurveTo(L * 0.7, k * L * 0.32, L * 0.25, k * L * 0.12); ctx.closePath(); ctx.fillStyle = C.stem; ctx.fill();
    }
  }

  /* draw one layer of one letter's garden: 0 = behind the letters, 1 = in front */
  function drawGarden(L: Letter, t: number, layer: 0 | 1) {
    const age = t - L.born; if (age < 0) return;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const st of L.stems) {
      const local = age - st.delay; if (local < 0) continue;
      const p = ease(local / st.dur);
      const layerAt = (f: number) => (st.segs.find(g => f >= g.a && f <= g.b) || st.segs[st.segs.length - 1]).layer;
      for (const g of st.segs) if (g.layer === layer) strokePart(L, st, g.a, Math.min(g.b, p), age);
      for (const lf of st.leaves) {
        if (p < lf.at || layerAt(lf.at) !== layer) continue;
        const s = spring((local - lf.at * st.dur) / 1000, 7, 15);
        const { p: q, ang } = along(L, st, lf.at, age);
        ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(ang + lf.side * lf.ang); ctx.scale(s, s); leafShape(lf.len * S); ctx.restore();
      }
      if (st.tip.kind !== 'none' && p >= 0.8 && layerAt(1) === layer) {
        const tt = local - 0.8 * st.dur;
        const { p: q, ang } = along(L, st, p, age);
        ctx.save(); ctx.translate(q[0], q[1]);
        if (st.tip.kind === 'sun') sunflower(st.tip.size * S, tt, st.tip, L.lean);
        else { ctx.rotate(ang); const s = spring(tt / 1000, 7, 15); if (st.tip.kind === 'bud') bud(st.tip.size * S, s); else { ctx.scale(s, s); leafShape(st.tip.size * S); } }
        ctx.restore();
      }
    }
  }

  let t0 = performance.now(), raf = 0, running = false, typedSent = false;
  function frame(now: number) {
    const t = o.still ? 1e7 : now - t0;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    // lean towards the pointer
    for (const L of letters) {
      let tx = 0, ty = 0;
      if (ptr && !o.still) {
        const dx = ptr[0] - L.x, dy = ptr[1] - (L.y - 0.6 * S), d = Math.hypot(dx, dy), reach = Math.max(260, 3.2 * S);
        if (d > 1) { const k = smooth(1 - d / reach); tx = (dx / d) * k; ty = (dy / d) * k; }
      }
      L.lean[0] += (tx - L.lean[0]) * 0.07; L.lean[1] += (ty - L.lean[1]) * 0.07;
    }
    const live = letters.filter(L => t >= L.born);
    for (const L of live) drawGarden(L, t, 0);
    ctx.font = o.font.replace('{S}', String(S)); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = C.ink;
    for (const L of live) {
      const s = o.still ? 1 : 0.9 + 0.1 * ease((t - L.born) / 140);
      ctx.save(); ctx.translate(L.x, L.y); ctx.scale(s, s); ctx.fillText(L.ch, 0, 0); ctx.restore();
    }
    for (const L of live) drawGarden(L, t, 1);
    // the caret, while typing
    if (!o.still && t < doneAt + 500) {
      const last = live[live.length - 1];
      const x = last ? last.x + (last.w / 2) * S + 0.07 * S : W / 2;
      const y = (last ? last.y : letters[0].y) - 0.36 * S;
      if (Math.floor(t / 530) % 2 === 0 || t < doneAt) { ctx.fillStyle = C.ink; ctx.fillRect(x - Math.max(2, 0.03 * S) / 2, y - 0.4 * S, Math.max(2, 0.03 * S), 0.8 * S); }
    }
    if (!typedSent && (o.still || t >= doneAt)) { typedSent = true; o.onTyped?.(); }
    if (running) raf = requestAnimationFrame(frame);
  }

  const start = () => { if (running || o.still) return; running = true; raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  let inView = false;
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView && !document.hidden) start(); else stop(); });
  const onVis = () => { if (document.hidden || !inView) stop(); else start(); };
  const onResize = () => { resize(); if (o.still) frame(performance.now()); };

  resize();
  t0 = performance.now();
  if (o.still) frame(t0); else { io.observe(canvas); }
  addEventListener('resize', onResize);
  addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', onVis);
  return () => {
    stop(); io.disconnect();
    removeEventListener('resize', onResize); removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave); document.removeEventListener('visibilitychange', onVis);
  };
}

import { useLayoutEffect, useState } from 'react';
import { prefersReducedMotion } from '../../lib/spring';

/* The hero's arrival (decision 0074), after the HelloAsso identity's motion (Bruno, 2026): "the mosaic assembles
 * and splits", and "where a message has to appear, one square splits in two and its second half becomes the space
 * for text". (The brand site itself could not be loaded, so this follows that published description, not a capture.)
 *
 * Over each line of the poster headline, square tiles (one line tall) in Shailja's pastels, with the odd ink and
 * periwinkle square, assemble in a diagonal wave so the mosaic takes the exact ragged shape of the headline. Then,
 * line by line, every tile splits in two: its second half gives way first, then the first, and the words are there.
 * The inline objects pop in after their line has opened; the support line and actions arrive last (home.css).
 * Measured from the real words, so it fits every breakpoint; removed from the DOM once it has played.
 * Reduced motion: no mosaic, the headline simply fades in. */

type Tile = { x: number; y: number; s: number; h: number; c: string; a: number; b: number };
const COLORS = ['var(--pastel-lav-2)', 'var(--pastel-peach-2)', 'var(--pastel-green-2)', 'var(--pastel-blue-2)', 'var(--lav-200)', 'var(--pastel-peach)', 'var(--pastel-lav)'];
const ACCENTS = ['var(--ink)', 'var(--peri)'];
export const MOSAIC_MS = 3000;   // when the last tile has gone

export default function HeroMosaic({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const [tiles, setTiles] = useState<Tile[] | null>(null);

  useLayoutEffect(() => {
    if (!ready) return;
    if (prefersReducedMotion()) { onDone(); return; }
    const title = document.getElementById('hx-title');
    const inner = title?.closest<HTMLElement>('.hx__inner');
    if (!title || !inner) { onDone(); return; }
    // the loader's sheet still covers the page for ~0.7s after ready; on a repeat visit there is no sheet
    const base = document.querySelector('.loader') ? 0.45 : 0.1;
    title.closest<HTMLElement>('.hx')?.style.setProperty('--hx-base', `${base}s`);
    const ib = inner.getBoundingClientRect();
    // the headline's lines, from the words' own boxes (the masks), grouped by top
    const rows = new Map<number, { l: number; r: number; t: number; b: number }>();
    title.querySelectorAll<HTMLElement>('.hx__m, .hx__ill').forEach(el => {
      const r = el.getBoundingClientRect(); if (!r.width) return;
      const key = [...rows.keys()].find(k => Math.abs(k - r.top) < r.height * 0.5) ?? r.top;
      const row = rows.get(key);
      if (row) { row.l = Math.min(row.l, r.left); row.r = Math.max(row.r, r.right); }
      else rows.set(key, { l: r.left, r: r.right, t: r.top, b: r.bottom });
    });
    // a tile is one line tall: it covers the line's whole box (ascenders and descenders included), nearly square
    let seed = 5;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
    const sorted = [...rows.values()].sort((p, q) => p.t - q.t);
    const grid = sorted.map(row => {
      const h = row.b - row.t;
      const cols = Math.max(1, Math.ceil((row.r - row.l) / h));
      return { row, h, cols, w: (row.r - row.l) / cols };   // tiles share the line's width exactly
    });
    // the assemble wave is normalised so every tile has fully landed before the words are placed under them (home.css)
    const diag = Math.max(1, ...grid.map((g, ri) => ri + (g.cols - 1) * 0.6));
    const out: Tile[] = [];
    grid.forEach(({ row, h, cols, w }, ri) => {
      for (let ci = 0; ci < cols; ci++) {
        const accent = rnd() < 0.12;
        out.push({
          x: row.l - ib.left + ci * w, y: row.t - ib.top - 1, s: w, h: h + 2,
          c: accent ? ACCENTS[Math.floor(rnd() * ACCENTS.length)] : COLORS[Math.floor(rnd() * COLORS.length)],
          a: 0.36 * (ri + ci * 0.6) / diag + rnd() * 0.04,   // assemble: a diagonal wave from the top left, done by 0.9s
          b: 1.0 + ri * 0.14 + ci * 0.035,                    // split: line by line, left to right
        });
      }
    });
    setTiles(out);
    // removed once the last tile's first half has gone (its split starts at b + .12s and lasts .42s, home.css)
    const end = Math.max(...out.map(o => o.b)) + 0.12 + 0.42;
    const t = window.setTimeout(() => { setTiles(null); onDone(); }, Math.max(MOSAIC_MS - 700 + base * 1000, (base + end) * 1000 + 50));
    return () => clearTimeout(t);
  }, [ready, onDone]);

  if (!tiles) return null;
  return (
    <span className="hxm" aria-hidden="true">
      {tiles.map((t, i) => (
        <span key={i} className="hxm__t" style={{ left: t.x, top: t.y, width: t.s + 0.5, height: t.h, '--c': t.c, '--a': `${t.a}s`, '--b': `${t.b}s` } as React.CSSProperties}>
          <i /><i />
        </span>
      ))}
    </span>
  );
}

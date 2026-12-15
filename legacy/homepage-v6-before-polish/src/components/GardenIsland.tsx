import { memo, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

/* Shailja's garden (decisions 0045, 0047): an original illustrated island — a tiny botanical world.
 * Drawn in a 600 × 400 box; planted flowers are laid over it in the same coordinate space (stored as % of
 * the box, so they never move when the viewport changes), anchored at the soil, scaled by depth and stacked
 * front-to-back so they stand in the meadow. Ambient life — grass and flowers in the breeze, a petal now and
 * then, two butterflies, a slow shift of light — is CSS only and pauses while the garden is off screen. */

export type Planted = { id: string; src: string; ar: number; x: number; y: number; colors: string[]; slot: number; at: number };

export const VB = { w: 600, h: 400 };
/** the island's top surface: an organic, slightly lobed meadow */
const TOP = 'M58 182C46 150 70 116 112 102c34-12 58-4 86-14 34-12 58-30 102-28 40 2 58 20 92 22 36 2 62-10 98 4 44 18 64 54 58 88-4 26-24 40-22 62 2 26-20 46-56 54-38 8-66-2-104 6-42 9-76 24-124 20-44-4-70-22-106-30-36-8-64-20-74-48-8-22 10-38 2-56Z';
const AREA = { cx: 306, cy: 186, rx: 214, ry: 82 };
const inArea = (x: number, y: number, k = 1) => ((x - AREA.cx) / (AREA.rx * k)) ** 2 + ((y - AREA.cy) / (AREA.ry * k)) ** 2 < 1;

// deterministic scatter: the garden never shifts between renders
let seed = 23;
const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const pick = (k = 1.05) => { for (;;) { const x = AREA.cx + (rnd() * 2 - 1) * AREA.rx * k, y = AREA.cy + (rnd() * 2 - 1) * AREA.ry * k; if (inArea(x, y, k)) return [x, y]; } };
const depth = (y: number) => 0.62 + ((y - (AREA.cy - AREA.ry)) / (2 * AREA.ry)) * 0.62;

type Kind = 'daisy' | 'tulip' | 'wild' | 'poppy' | 'lavender' | 'bell';
const FLOWERS: { x: number; y: number; kind: Kind; c: string; h: number; d: number }[] = [
  [128, 176, 'daisy', '#FFFFFF'], [170, 150, 'lavender', '#A79BE0'], [214, 226, 'tulip', '#EE8A3C'], [252, 140, 'wild', '#EE9DB8'],
  [300, 250, 'daisy', '#FFFFFF'], [342, 132, 'poppy', '#D9534A'], [384, 214, 'bell', '#8FA8E8'], [420, 154, 'tulip', '#EE9DB8'],
  [462, 236, 'wild', '#EDC24B'], [494, 178, 'lavender', '#A79BE0'], [156, 238, 'wild', '#EDC24B'], [276, 186, 'bell', '#F6F0EA'],
  [520, 214, 'daisy', '#FFFFFF'], [228, 118, 'poppy', '#EE8A3C'], [372, 262, 'tulip', '#D9534A'], [448, 118, 'daisy', '#FFFFFF'],
  [104, 212, 'poppy', '#EE9DB8'], [330, 174, 'wild', '#F2A07B'],
].map(([x, y, kind, c], i) => ({ x: x as number, y: y as number, kind: kind as Kind, c: c as string, h: 26 + ((i * 37) % 14), d: (i * 0.53) % 4 }));

/** places a new flower may grow: a jittered grid over the meadow, kept clear of the garden's own flowers */
export const SLOTS: { x: number; y: number }[] = (() => {
  const out: { x: number; y: number }[] = [];
  let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let gy = AREA.cy - AREA.ry * 0.8; gy <= AREA.cy + AREA.ry * 0.85; gy += 26)
    for (let gx = AREA.cx - AREA.rx * 0.85; gx <= AREA.cx + AREA.rx * 0.85; gx += 34) {
      const x = gx + (r() - 0.5) * 16, y = gy + (r() - 0.5) * 10;
      if (inArea(x, y, 0.86) && FLOWERS.every(f => Math.hypot(f.x - x, (f.y - y) * 1.5) > 26)) out.push({ x: (x / VB.w) * 100, y: (y / VB.h) * 100 });
    }
  return out;
})();
/** a free slot (never on top of another flower); when the garden is full, the least crowded one */
export function pickSlot(taken: number[]): number {
  const free = SLOTS.map((_, i) => i).filter(i => !taken.includes(i));
  if (free.length) return free[(Math.random() * free.length) | 0];
  return (Math.random() * SLOTS.length) | 0;
}

function Bloom({ kind, c }: { kind: Kind; c: string }) {
  switch (kind) {
    case 'daisy': return <g>{Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx="0" cy="-6.2" rx="2" ry="5.2" fill={c} stroke="#E7E1D3" strokeWidth=".4" transform={`rotate(${i * 36})`} />)}<circle r="3.4" fill="#EDB83A" /><circle r="3.4" fill="url(#gd-seed)" /></g>;
    case 'tulip': return <g transform="translate(0 2)"><path d="M-6 -2C-7-10-4-15 0-17 4-15 7-10 6-2 4 3-4 3-6-2Z" fill={c} /><path d="M-6-2c1-6 3-10 6-12 3 2 5 6 6 12" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth=".8" /><path d="M0-17c-2 4-2 10 0 18" stroke="#fff" strokeOpacity=".3" strokeWidth="1.2" fill="none" /></g>;
    case 'poppy': return <g>{[0, 90, 180, 270].map(r => <circle key={r} cx="0" cy="-4.6" r="5" fill={c} transform={`rotate(${r + 20})`} />)}<circle r="2.6" fill="#2B2117" /></g>;
    case 'lavender': return <g>{Array.from({ length: 7 }, (_, i) => <ellipse key={i} cx={i % 2 ? 1.6 : -1.6} cy={-i * 3.2} rx="2" ry="2.6" fill={c} opacity={1 - i * 0.06} />)}</g>;
    case 'bell': return <g transform="translate(0 4)"><path d="M0-14c5 0 7 5 7 10 0 3 2 4 2 5H-9c0-1 2-2 2-5 0-5 2-10 7-10Z" fill={c} /><circle cy="2" r="1.4" fill="#EDB83A" /></g>;
    default: return <g>{[0, 72, 144, 216, 288].map(r => <ellipse key={r} cx="0" cy="-5" rx="3.4" ry="5" fill={c} transform={`rotate(${r})`} />)}<circle r="2.6" fill="#E9B83A" /></g>;
  }
}

const blades = Array.from({ length: 220 }, () => { const [x, y] = pick(1.02); const s = depth(y); return { x, y, s, h: (6 + rnd() * 6) * s, lean: (rnd() - 0.5) * 6, c: rnd() < 0.5 ? '#7FA34A' : '#94B85C' }; });
const tufts = Array.from({ length: 34 }, (_, i) => { const [x, y] = pick(0.98); return { x, y, s: depth(y) * (0.9 + rnd() * 0.4), g: i % 3 }; });
const clover = Array.from({ length: 18 }, () => { const [x, y] = pick(0.95); return { x, y, s: depth(y) }; });
const moss = Array.from({ length: 10 }, () => { const [x, y] = pick(0.9); return { x, y, r: 14 + rnd() * 22 }; });
const Meadow = memo(function Meadow() {
  return (
    <svg className="garden__art" viewBox={`0 0 ${VB.w} ${VB.h}`} aria-hidden="true">
      <defs>
        <linearGradient id="gd-top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFD786" /><stop offset=".6" stopColor="#A6C46A" /><stop offset="1" stopColor="#93B55A" /></linearGradient>
        <linearGradient id="gd-soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A37C54" /><stop offset=".55" stopColor="#87633F" /><stop offset="1" stopColor="#6A4C30" /></linearGradient>
        <radialGradient id="gd-light" cx="38%" cy="30%" r="70%"><stop offset="0" stopColor="#FFF6D6" stopOpacity=".55" /><stop offset="1" stopColor="#FFF6D6" stopOpacity="0" /></radialGradient>
        <radialGradient id="gd-seed" cx="40%" cy="35%" r="60%"><stop offset="0" stopColor="#fff" stopOpacity=".35" /><stop offset="1" stopColor="#B07A1A" stopOpacity=".35" /></radialGradient>
        <clipPath id="gd-clip"><path d={TOP} /></clipPath>
        <filter id="gd-soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="12" /></filter>
      </defs>
      {/* contact shadow on the page */}
      <ellipse cx="312" cy="356" rx="262" ry="22" fill="#4E3B26" opacity=".2" filter="url(#gd-soft)" />
      <ellipse cx="312" cy="342" rx="200" ry="9" fill="#4E3B26" opacity=".14" filter="url(#gd-soft)" />
      {/* soil: three strata, pebbles and a few roots below */}
      <g className="garden__roots" stroke="#6A4C30" strokeWidth="1.4" fill="none" strokeLinecap="round" opacity=".7">
        <path d="M206 330c-2 10 2 16-2 24" /><path d="M318 338c3 8-1 14 3 22" /><path d="M420 326c-2 9 3 13 0 19" />
      </g>
      <path d={TOP} transform="translate(0 58)" fill="#5A402A" />
      <path d={TOP} transform="translate(0 44)" fill="url(#gd-soil)" />
      <g clipPath="url(#gd-clip)" transform="translate(0 44)" opacity=".5" fill="none" stroke="#5E432B" strokeWidth="1.2">
        <path d="M40 300c80-8 160 6 250-2 90-8 170 4 280-6" /><path d="M40 286c90-6 180 8 270 0 90-8 160 2 270-4" />
      </g>
      <g fill="#C2A47C" opacity=".6"><ellipse cx="140" cy="294" rx="6" ry="3.5" /><ellipse cx="236" cy="318" rx="8" ry="4" /><ellipse cx="404" cy="314" rx="9" ry="4.5" /><ellipse cx="506" cy="282" rx="5" ry="3" /><ellipse cx="330" cy="326" rx="5" ry="2.6" /></g>
      {/* grass lip and the meadow */}
      <path d={TOP} transform="translate(0 14)" fill="#6C9140" />
      <path d={TOP} fill="url(#gd-top)" />
      <g clipPath="url(#gd-clip)">
        {moss.map((m, i) => <ellipse key={i} cx={m.x} cy={m.y} rx={m.r} ry={m.r * 0.45} fill={i % 2 ? '#CBDF96' : '#89AC52'} opacity=".35" />)}
        <g stroke="#ffffff" strokeOpacity=".07" strokeWidth="20">{[0, 1, 2, 3, 4, 5, 6, 7].map(i => <line key={i} x1={40 + i * 80} y1="60" x2={-20 + i * 80} y2="330" />)}</g>
        {/* short blades all over, then clover */}
        <g strokeLinecap="round" strokeWidth="1.1">{blades.map((b, i) => <line key={i} x1={b.x} y1={b.y} x2={b.x + b.lean * b.s} y2={b.y - b.h} stroke={b.c} />)}</g>
        {clover.map((c, i) => <g key={i} transform={`translate(${c.x} ${c.y}) scale(${c.s})`} fill="#6E9A45">{[0, 120, 240].map(r => <circle key={r} cx="0" cy="-2.6" r="2.4" transform={`rotate(${r})`} />)}</g>)}
        {/* the light moves slowly across the meadow */}
        <path className="garden__light" d={TOP} fill="url(#gd-light)" />
      </g>
      <path d={TOP} fill="none" stroke="#DCEAAE" strokeWidth="2" opacity=".6" />
      {/* tufts sway in three groups, each on its own timing */}
      {tufts.map((t, i) => (
        <g key={i} transform={`translate(${t.x} ${t.y}) scale(${t.s})`}>
          <g className={`gtuft gtuft--${t.g}`}><path d="M0 0c-1-6-4-9-8-12M0 0c0-7 1-12 2-15M0 0c2-5 6-7 9-8M0 0c-1-4-1-8-3-10" fill="none" stroke="#5F8A3A" strokeWidth="1.6" strokeLinecap="round" /></g>
        </g>
      ))}
      {/* the garden's own flowers, front-to-back, each swaying from its base */}
      {[...FLOWERS].sort((a, b) => a.y - b.y).map((f, i) => {
        const s = depth(f.y);
        return (
          <g key={i} transform={`translate(${f.x} ${f.y}) scale(${s})`}>
            <ellipse cx="0" cy="1" rx="6" ry="1.8" fill="#4E6E2A" opacity=".3" />
            <g className="gflora" style={{ animationDelay: `${-f.d}s` }}>
              <path d={`M0 0C-1 ${-f.h * 0.4} 1 ${-f.h * 0.7} 0 ${-f.h}`} stroke="#5E8F48" strokeWidth="1.8" fill="none" strokeLinecap="round" />
              <path d={`M0 ${-f.h * 0.35}c-6-1-9-5-9-9 5 0 8 4 9 9z`} fill="#6F9A4E" />
              {f.kind !== 'lavender' && <path d={`M0 ${-f.h * 0.55}c5-1 8-4 8-8-4 0-7 3-8 8z`} fill="#7FA857" />}
              <g transform={`translate(0 ${-f.h})`}><Bloom kind={f.kind} c={f.c} /></g>
            </g>
          </g>
        );
      })}
    </svg>
  );
});

export default function GardenIsland({ flowers, fresh }: { flowers: Planted[]; fresh: string | null }) {
  const root = useRef<HTMLDivElement>(null);
  // ambient animation only while the garden is on screen
  useEffect(() => {
    const el = root.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-off', !e.isIntersecting));
    io.observe(el); return () => io.disconnect();
  }, []);
  const sorted = [...flowers].sort((a, b) => a.y - b.y);
  return (
    <div ref={root} className="garden" role="img" aria-label={`Shailja’s garden${flowers.length ? `, with ${flowers.length} flower${flowers.length > 1 ? 's' : ''} you planted` : ''}`}>
      <Meadow />
      {/* a petal now and then, and two butterflies */}
      <div className="garden__air" aria-hidden="true">
        <i className="gpetal gpetal--1" /><i className="gpetal gpetal--2" /><i className="gpetal gpetal--3" />
        {[1, 2].map(n => (
          <span key={n} className={`gfly gfly--${n}`}><span className="gfly__body">
            <svg viewBox="0 0 24 18"><g className="gfly__w gfly__w--l"><path d="M12 9C8 1 1 1 2 6s7 5 10 3Z" /><path d="M12 9c-3 3-8 7-8 4s4-5 8-4Z" /></g>
              <g className="gfly__w gfly__w--r"><path d="M12 9c4-8 11-8 10-3s-7 5-10 3Z" /><path d="M12 9c3 3 8 7 8 4s-4-5-8-4Z" /></g>
              <path d="M12 5v9" stroke="#4A3A2A" strokeWidth="1.2" strokeLinecap="round" /></svg>
          </span></span>
        ))}
      </div>
      <div className="garden__beds">
        {sorted.map(f => {
          const s = 0.66 + ((f.y - 22) / 46) * 0.6;            // back of the meadow (≈22%) → front (≈68%)
          const isNew = f.id === fresh;
          const grow = (d: number) => (isNew ? d : 0);
          return (
            <div key={f.id} className={`gflower${isNew ? ' is-new' : ''}`} style={{ left: `${f.x}%`, top: `${f.y}%`, zIndex: Math.round(f.y * 10), ['--s' as string]: s.toFixed(3), ['--ar' as string]: Math.min(1.6, Math.max(0.6, f.ar)).toFixed(3), ['--sw' as string]: `${-(f.at % 4000) / 1000}s` }}>
              {/* 1 · the spot: a little soil turned over */}
              <motion.span className="gflower__soil" initial={isNew ? { scale: 0, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', duration: 0.5, bounce: 0.5 }} />
              {isNew && <span className="gflower__puff" aria-hidden="true"><i /><i /><i /></span>}
              <span className="gflower__plant">
                {/* 2 · the stem grows up from the ground, 3 · leaves unfold */}
                <svg className="gflower__stem" viewBox="0 0 30 60" preserveAspectRatio="xMidYMax meet">
                  <motion.path d="M15 60C13 44 17 26 15 2" stroke="#5E8F48" strokeWidth="2.6" fill="none" strokeLinecap="round"
                    initial={isNew ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: [0.3, 0.7, 0.4, 1], delay: grow(0.35) }} />
                  <motion.path d="M15 40c-8-1-12-6-12-11 6 0 10 5 12 11z" fill="#6F9A4E" style={{ transformOrigin: '15px 40px' }}
                    initial={isNew ? { scale: 0, rotate: 30 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', duration: 0.6, bounce: 0.4, delay: grow(0.85) }} />
                  <motion.path d="M15 28c8-1 11-5 11-10-6 0-9 4-11 10z" fill="#7FA857" style={{ transformOrigin: '15px 28px' }}
                    initial={isNew ? { scale: 0, rotate: -30 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', duration: 0.6, bounce: 0.4, delay: grow(1.0) }} />
                </svg>
                {/* 4 · the flower head appears, 5 · its petals open */}
                <motion.img className="gflower__head" src={f.src} alt="" draggable={false}
                  initial={isNew ? { scale: 0.15, rotate: -24, clipPath: 'circle(8% at 50% 60%)' } : false}
                  animate={{ scale: 1, rotate: 0, clipPath: 'circle(75% at 50% 50%)' }}
                  transition={{ type: 'spring', duration: 0.9, bounce: 0.42, delay: grow(1.15), clipPath: { duration: 0.7, ease: 'easeOut', delay: grow(1.15) } }} />
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

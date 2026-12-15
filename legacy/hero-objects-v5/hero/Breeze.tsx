import { useEffect, useRef } from 'react';
import { Spring } from '../../lib/spring';
import { sfx } from '../../lib/sound';

/* The breeze (decision 0038). The lamp is the only switch: `on` is store.warm.
 *  - Leaves: always, while the hero is on screen — an occasional leaf every 4–8 s with the lamp off (at most
 *    three), and with the lamp on the breeze picks up: every 2–4 s, now and then a small gust of two or three
 *    (never more than six at once), from past the left edge to past the right,
 *    in the bands above and below the introduction. Each is a Web Animation on transform/opacity only, with a
 *    gusting speed, slow waves, a tilt that follows its path and a gentle turn-over (decision 0039).
 *    Off screen: paused.
 *  - Wind chime: hangs from the top edge. Every piece is its own under-damped spring chasing a wind target
 *    (sum of two slow sines per piece, so they never sync). Lamp off: the wind eases to zero and the springs
 *    settle; the rAF loop stops once everything is still. A leaf passing nearby, a hover, or a click adds
 *    an impulse — clicks also ring it (sound only if the visitor has turned sound on).
 *  - Reduced motion: no leaves, no sway; clicking still rings. */

/* Leaf blades in a 48×24 box: stalk at the left (x≈2), tip at the right (x≈46), midrib along y≈12.
 * Each comes with its own vein pattern, so they read as small illustrated leaves, not blobs. */
const LEAVES: { blade: string; veins: string }[] = [
  { blade: 'M6 12C11 4.5 22 2.5 33 5c6 1.4 10.5 4 13 7-2.5 3-7 5.6-13 7C22 21.5 11 19.5 6 12Z',
    veins: 'M14 12l5-5.5M22 12l5-6M30 12l4-5M14 12l5 5.5M22 12l5 6M30 12l4 5' },
  { blade: 'M6 12C10 6 18 3.5 27 4.2 37 5 43.5 9 46 12c-2.5 3-9 7-19 7.8C18 20.5 10 18 6 12Z',
    veins: 'M15 12l4-6M24 12l5-6.5M33 12l4-5.5M15 12l4 6M24 12l5 6.5M33 12l4 5.5' },
  { blade: 'M6 12c5-6 12-8.5 19-8.5 9 0 16 3.5 21 8.5-5 5-12 8.5-21 8.5-7 0-14-2.5-19-8.5Z',
    veins: 'M13 12l4-5M20 12l5-6.5M28 12l5-6.5M36 12l4-4.5M13 12l4 5M20 12l5 6.5M28 12l5 6.5M36 12l4 4.5' },
];
/* [light, dark, vein] — muted sage, olive and warm green */
const TONES = [['#B7C69E', '#869B6C', '#6F8457'], ['#A3AE6A', '#76813F', '#5F6A33'], ['#AFBB80', '#7F8E52', '#68773F'], ['#C2CBA4', '#93A47A', '#7A8C62'], ['#9FB487', '#6E8A5C', '#5A744A']];

type Piece = { el: SVGGElement | null; s: Spring; amp: number; w1: number; w2: number; p1: number; p2: number };

export default function Breeze({ on, away, reduced, hero }: { on: boolean; away: boolean; reduced: boolean; hero: React.RefObject<HTMLElement> }) {
  const layer = useRef<HTMLDivElement>(null);
  const chime = useRef<HTMLButtonElement>(null);
  const live = useRef({ on, away, reduced });
  live.current = { on, away, reduced };
  const kick = useRef<(strength: number) => void>(() => {});
  const wake = useRef<() => void>(() => {});

  /* ------------------------------ wind chime ------------------------------ */
  const pieces = useRef<Piece[]>([]);
  useEffect(() => {
    const host = chime.current; if (!host) return;
    const els = Array.from(host.querySelectorAll<SVGGElement>('[data-swing]'));
    pieces.current = els.map((el, i) => ({
      el, s: new Spring(0, 0.9 + i * 0.09, 0.22),
      amp: Number(el.dataset.swing) || 6, w1: 0.55 + i * 0.13, w2: 1.3 + i * 0.21, p1: i * 1.7, p2: i * 0.9,
    }));
    const wind = new Spring(0, 2.2, 1);         // the breeze itself fades in and out over a couple of seconds
    let raf = 0, last = 0, t = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; t += dt;
      wind.set(live.current.on && !live.current.reduced ? 1 : 0); wind.step(dt);
      let moving = !wind.settled || wind.value > 0.001;
      for (const p of pieces.current) {
        const w = wind.value;
        p.s.set(w * (p.amp * (0.62 * Math.sin(t * p.w1 + p.p1) + 0.38 * Math.sin(t * p.w2 + p.p2)) + p.amp * 0.35));
        if (p.s.step(dt)) moving = true;
        if (p.el) p.el.style.rotate = `${p.s.value.toFixed(2)}deg`;
      }
      if (moving && !live.current.away) raf = requestAnimationFrame(frame); else raf = 0;
    };
    wake.current = () => { if (!raf && !live.current.away) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    kick.current = (k: number) => {
      if (live.current.reduced) return;
      pieces.current.forEach((p, i) => { p.s.velocity += k * (0.8 + ((i * 37) % 10) / 10) * (i % 2 ? 1 : -0.7); });
      wake.current();
    };
    wake.current();
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => { wake.current(); }, [on, away]);

  /* -------------------------------- leaves -------------------------------- */
  useEffect(() => {
    const box = layer.current, stage = hero.current; if (!box || !stage) return;
    if (reduced) return;                          // leaves drift through whether or not the lamp is on (decision 0041)
    const flying = new Set<Animation>();
    const timers = new Set<number>();
    const later = (fn: () => void, ms: number) => { const id = window.setTimeout(() => { timers.delete(id); fn(); }, ms); timers.add(id); };
    // lamp off: an occasional leaf; lamp on: the breeze picks up — more often, and now and then a small gust

    /* One leaf carried on the breeze. The path is sampled densely (40 steps, linear between them) so the
     * motion is continuous: the leaf's speed swells and eases like a gust, it rides one or two slow waves,
     * it tilts to follow its own direction of travel with a gentle flutter around that, and it "turns over"
     * by narrowing to its edge and widening again (scaleY) — no 3D flips, no spinning. */
    const fly = (band: [number, number], delay = 0) => {
      const W = stage.clientWidth, H = stage.clientHeight;
      const near = Math.random();                                   // 0 = far and small, 1 = near and larger
      const size = 18 + near * 16;                                  // 18–34 px
      const y0 = H * (band[0] + Math.random() * (band[1] - band[0]));
      const dur = (15000 - near * 4000) * (0.85 + Math.random() * 0.3);   // nearer leaves cross a little faster
      const lift = (Math.random() - 0.4) * H * 0.07;                // a gentle overall rise or fall
      const amp = 8 + Math.random() * 16, waves = 1 + Math.random() * 0.8, ph = Math.random() * Math.PI * 2;
      const gust = 0.25 + Math.random() * 0.35, gph = Math.random() * Math.PI * 2;
      const flutter = 8 + Math.random() * 10, flutterHz = 2.5 + Math.random() * 2, fph = Math.random() * Math.PI * 2;
      const turns = Math.random() < 0.5 ? 1 : 2, tph = Math.random() * Math.PI;   // how often it turns over
      const lean = -6 + Math.random() * 18;                         // its resting angle in the wind
      const shape = LEAVES[(Math.random() * LEAVES.length) | 0];
      const [hi, lo, vein] = TONES[(Math.random() * TONES.length) | 0];

      const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      el.setAttribute('viewBox', '0 0 48 24'); el.setAttribute('class', 'leaf'); el.setAttribute('aria-hidden', 'true');
      el.style.width = `${size}px`; el.style.height = `${size / 2}px`;
      el.style.opacity = '0';
      const gid = `lg${Math.random().toString(36).slice(2, 8)}`;
      el.innerHTML = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${lo}"/><stop offset="1" stop-color="${lo}" stop-opacity=".92"/></linearGradient></defs>`
        + `<path d="M1 12.4C3 12.2 5 12.1 7 12" stroke="${vein}" stroke-width="1.1" stroke-linecap="round" fill="none"/>`
        + `<path d="${shape.blade}" fill="url(#${gid})"/>`
        + `<path d="M6.5 12C18 11.6 32 11.6 45 12" stroke="${vein}" stroke-width=".8" fill="none" opacity=".75"/>`
        + `<path d="${shape.veins}" stroke="${vein}" stroke-width=".45" fill="none" opacity=".5" stroke-linecap="round"/>`
        + `<path d="${shape.blade}" fill="none" stroke="#fff" stroke-width=".5" opacity=".18"/>`;
      el.style.setProperty('--leaf-o', (0.62 + near * 0.3).toFixed(2));
      box.appendChild(el);

      const x0 = -40, x1 = W + 40, N = 40, kf: Keyframe[] = [];
      // position along the way: monotonic, but faster in the gusts and slower in the lulls
      const px = (u: number) => u + (gust / (2 * Math.PI)) * Math.sin(2 * Math.PI * u + gph) - (gust / (2 * Math.PI)) * Math.sin(gph);
      const pt = (u: number) => [x0 + (x1 - x0) * px(u), y0 + lift * u + amp * Math.sin(2 * Math.PI * waves * u + ph)];
      for (let i = 0; i <= N; i++) {
        const u = i / N;
        const [x, y] = pt(u), [xa, ya] = pt(Math.min(1, u + 0.01)), [xb, yb] = pt(Math.max(0, u - 0.01));
        const heading = Math.atan2(ya - yb, xa - xb) * 180 / Math.PI;          // follow the path
        const r = lean + heading * 0.7 + flutter * Math.sin(2 * Math.PI * flutterHz * u + fph);
        const sy = 0.58 + 0.42 * Math.abs(Math.cos(Math.PI * turns * u + tph)); // turns over: tilted away, then face-on
        const o = Math.min(1, u / 0.07, (1 - u) / 0.09);
        kf.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(1, ${sy.toFixed(3)})`, opacity: o, offset: u });
      }
      const a = el.animate(kf, { duration: dur, delay, easing: 'linear', fill: 'both' });
      flying.add(a);
      // the chime feels it when a leaf in the upper band passes close by
      const cr = chime.current?.getBoundingClientRect(), sr = stage.getBoundingClientRect();
      if (cr && band[0] < 0.5) {
        const target = (cr.left + cr.width / 2 - sr.left - x0) / (x1 - x0);
        let lo2 = 0, hi2 = 1; for (let k = 0; k < 20; k++) { const m = (lo2 + hi2) / 2; if (px(m) < target) lo2 = m; else hi2 = m; }
        later(() => { if (a.playState === 'running') kick.current((live.current.on ? 18 : 9) + near * (live.current.on ? 16 : 8)); }, delay + lo2 * dur);
      }
      a.onfinish = a.oncancel = () => { flying.delete(a); el.remove(); };
    };

    // a breeze comes in waves: a single leaf most of the time, now and then a little gust of two or three
    const spawn = () => {
      const lit = live.current.on, MAX = lit ? 6 : 3;
      later(spawn, lit ? 1800 + Math.random() * 2600 : 4000 + Math.random() * 4000);
      if (live.current.away || flying.size >= MAX) return;
      const band: [number, number] = Math.random() < 0.5 ? [0.08, 0.22] : [0.82, 0.95];   // above or below the introduction, well clear of the statement
      const n = lit && Math.random() < 0.28 ? 2 + (Math.random() < 0.4 ? 1 : 0) : 1;
      for (let i = 0; i < n && flying.size < MAX; i++) {
        const b: [number, number] = i === 0 ? band : [Math.max(0.06, band[0] - 0.03), Math.min(0.94, band[1] + 0.03)];
        fly(b, i * (500 + Math.random() * 900));
      }
    };
    later(spawn, 1600 + Math.random() * 1400);   // the first leaf shortly after the hero settles
    return () => { timers.forEach(clearTimeout); timers.clear(); };   // leaves already in flight finish on their own
  }, [reduced, hero]);

  // off screen: pause every leaf; back on screen: carry on
  useEffect(() => {
    layer.current?.querySelectorAll('.leaf').forEach(l => l.getAnimations().forEach(a => (away ? a.pause() : a.play())));
  }, [away]);

  const ring = () => { kick.current(140); sfx('chime'); };
  return (
    <>
      <div ref={layer} className="breeze" aria-hidden="true" />
      <button ref={chime} type="button" className={`chime${on ? ' is-windy' : ''}`} onClick={ring}
        onPointerEnter={e => { if (e.pointerType === 'mouse') kick.current(40); }}
        aria-label="A small wind chime. Ring it">
        <svg viewBox="0 0 120 230" aria-hidden="true">
          <defs>
            <linearGradient id="chime-rod" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="#8D8A80" /><stop offset=".35" stopColor="#E9E5DA" /><stop offset=".6" stopColor="#B9B4A6" /><stop offset="1" stopColor="#7E7A70" />
            </linearGradient>
            <linearGradient id="chime-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C49A6C" /><stop offset="1" stopColor="#8F6A44" /></linearGradient>
          </defs>
          {/* the whole chime swings from its hook at the top edge */}
          <g data-swing="4" style={{ transformOrigin: '60px 0px', transformBox: 'view-box' }}>
            <line x1="60" y1="0" x2="60" y2="40" stroke="#6E655A" strokeWidth=".9" />
            <ellipse cx="60" cy="44" rx="34" ry="6" fill="url(#chime-wood)" />
            <ellipse cx="60" cy="42.5" rx="34" ry="5" fill="#D4AE80" opacity=".6" />
            {/* five tubes, each on its own thread */}
            {[[32, 78], [46, 96], [60, 112], [74, 92], [88, 74]].map(([x, len], i) => (
              <g key={i} data-swing={String(5 + (i % 3) * 2)} style={{ transformOrigin: `${x}px 48px`, transformBox: 'view-box' }}>
                <line x1={x} y1="48" x2={x} y2="62" stroke="#6E655A" strokeWidth=".7" />
                <rect x={x - 3.2} y="62" width="6.4" height={len} rx="3.2" fill="url(#chime-rod)" />
                <rect x={x - 1.6} y="64" width="1.4" height={len - 6} rx=".7" fill="#fff" opacity=".55" />
              </g>
            ))}
            {/* the striker and its wooden sail */}
            <g data-swing="11" style={{ transformOrigin: '60px 48px', transformBox: 'view-box' }}>
              <line x1="60" y1="48" x2="60" y2="196" stroke="#6E655A" strokeWidth=".7" />
              <ellipse cx="60" cy="150" rx="11" ry="3.2" fill="url(#chime-wood)" />
              <path d="M60 196c9 6 11 18 0 30-11-12-9-24 0-30z" fill="url(#chime-wood)" />
              <path d="M60 199v24" stroke="#7A5734" strokeWidth=".6" opacity=".6" />
            </g>
          </g>
        </svg>
      </button>
    </>
  );
}

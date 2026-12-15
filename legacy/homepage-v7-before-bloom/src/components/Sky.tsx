import { forwardRef, useEffect, useRef } from 'react';
import { useStore } from '../lib/store';
import { usePath } from '../lib/router';
import { prefersReducedMotion } from '../lib/spring';

/* The sky (decision 0066). A day passes as you scroll: a pale morning behind the hero, a bright afternoon
 * through Work, golden hour around About and Experience, a lavender-and-peach sunset after Experience, and
 * night by the footer. It is painted on one fixed canvas behind everything (under the leaf shadows), so
 * every transparent section shows it.
 *
 * Time of day comes from scroll, anchored to sections: an element with data-tod="0.6" means "when its
 * top reaches the middle of the screen, it is 0.6 into the day" (0 = morning, 1 = night). Between anchors it
 * is linear. The page's own ink follows the sky: once it is dark enough, the colour tokens switch (with a
 * short crossfade) to the night set (the same values as tokens.css' [data-theme="night"]), so text, cards
 * and lines stay readable over the sky behind them.
 *
 * What's in it: a vertical gradient that warms toward the horizon; a soft sun that crosses from upper right
 * and sets below the bottom edge at dusk, with a glow that widens as it lowers; a few soft clouds that drift
 * and sit at a different depth from the page (they move a little as you scroll), lit pink at sunset; stars
 * and a thin crescent moon once it's dark.
 *
 * The lamp (warm mode) holds the day at golden hour: the room is lamp-lit, so the sky never goes dark.
 * Reduced motion: the sky still follows the scroll (it is colour, not travel) but clouds don't drift and
 * stars don't twinkle. Painted at half resolution (it is all soft gradients); the loop sleeps while the
 * tab is hidden and only redraws continuously while clouds are on screen and moving. */

type RGB = [number, number, number];
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (a: number, b: number, x: number) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };

/* the day, as keyframes: top of the screen, the middle, the horizon at the bottom */
const KEYS: { t: number; top: string; mid: string; low: string }[] = [
  { t: 0.00, top: '#D9E6F4', mid: '#EEF2F6', low: '#F8F7F4' },   // morning: the page's own off-white under a pale blue
  { t: 0.35, top: '#CBDDF2', mid: '#E9F0F7', low: '#FAF6EE' },   // afternoon
  { t: 0.62, top: '#D3D8F1', mid: '#F1E8EA', low: '#FCE9D8' },   // golden hour
  { t: 0.80, top: '#A9A6DA', mid: '#E2C2D2', low: '#F9C9A8' },   // sunset: lavender over peach
  { t: 0.90, top: '#3A3670', mid: '#6E5A8E', low: '#B9809A' },   // dusk
  { t: 1.00, top: '#100F18', mid: '#16151F', low: '#221F36' },   // night
];
function skyAt(t: number) {
  let i = 0;
  while (i < KEYS.length - 2 && t > KEYS[i + 1].t) i++;
  const a = KEYS[i], b = KEYS[i + 1];
  const k = smooth(0, 1, (t - a.t) / (b.t - a.t));
  return { top: mix(hex(a.top), hex(b.top), k), mid: mix(hex(a.mid), hex(b.mid), k), low: mix(hex(a.low), hex(b.low), k) };
}

/* day ↔ night tokens (tokens.css :root and [data-theme="night"]); mixed by how dark the sky is */
const TOKENS: [string, string, string][] = [
  ['--bg', '#F8F7F4', '#17161F'], ['--paper', '#FCFBF9', '#1D1C27'], ['--surface', '#FFFFFF', '#23222E'],
  ['--lilac', '#F1EFFA', '#23213A'], ['--lav', '#C9C7F2', '#2B2858'], ['--lav-2', '#B7B3EE', '#36326A'], ['--peri-ink', '#4D53C4', '#A9AEFF'], ['--accent', '#4650C2', '#A9B0FF'], ['--accent-hover', '#3A43AC', '#C3C8FF'], ['--accent-active', '#30388F', '#8F97EE'], ['--accent-2', '#94590F', '#E3B66E'], ['--accent-2-fill', '#E0A14A', '#D9A55A'], ['--accent-warm', '#C4601A', '#F2A15E'],
  ['--ink', '#202020', '#EEECF6'], ['--ink-2', '#474644', '#CFCCE0'], ['--muted', '#6B6966', '#9C99B0'], ['--warm', '#E8E1D5', '#2A2733'],
  ['--pastel-lav', '#F0EDFA', '#26233A'], ['--pastel-peach', '#FFF0E6', '#33261F'], ['--pastel-green', '#EDF5E8', '#212B22'], ['--pastel-blue', '#EAF2FA', '#1E2833'],
  ['--pastel-lav-2', '#E3DEF6', '#312D4A'], ['--pastel-peach-2', '#FCE1CF', '#3F2F26'], ['--pastel-green-2', '#DCEBD3', '#2A372B'], ['--pastel-blue-2', '#D7E6F4', '#263342'],
];
/** how dark it is (0 day … 1 night): the ink flips through the short dusk, not across the whole sunset */
const nightOf = (t: number) => smooth(0.83, 0.93, t);

let isNight: boolean | null = null;
let shiftTimer = 0;
/** The ink flips in one step, with every colour crossfading for a moment (the lamp's `is-shifting`), rather than
 *  scrubbing with the scroll: scrubbed, ink, cards and sky all pass through the same mid-grey at one point of dusk.
 *  Hysteresis (night above 0.55, day below 0.45) keeps it from flickering at the boundary. */
function applyTokens(n: number, on: boolean) {
  const root = document.documentElement;
  const want = on ? (isNight ? n > 0.45 : n > 0.55) : false;
  if (want === isNight) return;
  const first = isNight === null;
  isNight = want;
  if (!first) {
    root.classList.add('is-shifting');
    clearTimeout(shiftTimer);
    shiftTimer = window.setTimeout(() => root.classList.remove('is-shifting'), 1250);
  }
  if (want) {
    TOKENS.forEach(([k, , ni]) => root.style.setProperty(k, ni));
    root.style.setProperty('--line', 'rgba(255,255,255,.1)');
    root.dataset.sky = 'night';
  } else {
    TOKENS.forEach(([k]) => root.style.removeProperty(k));
    root.style.removeProperty('--line');
    delete root.dataset.sky;
  }
}

/* scroll → time of day, from the page's [data-tod] anchors */
function todFromScroll(): number {
  const y = scrollY, mid = innerHeight * 0.5;
  const pts: [number, number][] = [[0, 0]];
  document.querySelectorAll<HTMLElement>('[data-tod]').forEach(el => {
    const at = el.getBoundingClientRect().top + y - mid;   // the scroll position at which its top crosses the middle
    pts.push([Math.max(1, at), parseFloat(el.dataset.tod || '0')]);
  });
  pts.sort((a, b) => a[0] - b[0]);
  if (y <= pts[0][0]) return pts[0][1];
  for (let i = 0; i < pts.length - 1; i++) {
    const [y0, t0] = pts[i], [y1, t1] = pts[i + 1];
    if (y <= y1) return t0 + (t1 - t0) * ((y - y0) / Math.max(1, y1 - y0));
  }
  // past the last anchor: keep going toward night at the end of the page
  const [yl, tl] = pts[pts.length - 1];
  const end = Math.max(yl + 1, document.documentElement.scrollHeight - innerHeight);
  return tl + (1 - tl) * clamp01((y - yl) / (end - yl));
}

/* a few soft clouds: clusters of round puffs, seeded so they're the same every visit */
type Cloud = { x: number; y: number; s: number; speed: number; depth: number; puffs: [number, number, number][] };
function makeClouds(): Cloud[] {
  let seed = 7;
  const r = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  return Array.from({ length: 6 }, (_, i) => {
    const n = 4 + Math.floor(r() * 3);
    const puffs: [number, number, number][] = Array.from({ length: n }, (_, k) => [(k - (n - 1) / 2) * (0.5 + r() * 0.25), (r() - 0.6) * 0.35, 0.45 + r() * 0.45]);
    return { x: r(), y: 0.08 + (i / 6) * 0.9 + r() * 0.08, s: 0.07 + r() * 0.07, speed: 0.0035 + r() * 0.004, depth: 0.12 + r() * 0.22, puffs };
  });
}

/* stars: fixed positions in the upper three-quarters, each with its own twinkle */
const STARS = (() => {
  let seed = 31;
  const r = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  return Array.from({ length: 140 }, () => ({ x: r(), y: Math.pow(r(), 1.4) * 0.8, s: r() < 0.12 ? 1.6 : 0.9 + r() * 0.5, f: 0.4 + r() * 1.6, p: r() * 6.28 }));
})();

const RES = 0.5;

/* the sky as it is right now, for the button sweep (lib/sweep.ts): its three colours and the ink that reads on them */
let nowT = 0;
export function skyNow() {
  const c = skyAt(nowT);
  const lum = (k: RGB) => (0.2126 * k[0] + 0.7152 * k[1] + 0.0722 * k[2]) / 255;
  const dark = lum(c.mid) < 0.5;
  const sun = mix(hex('#FFE7B8'), hex('#FFA36E'), smooth(0.45, 0.85, nowT));
  return { top: css(c.top), mid: css(c.mid), low: css(c.low), sun: css(sun, 0.9 * (1 - smooth(0.86, 0.95, nowT))), ink: dark ? '#F4F2FB' : '#1E1D2B', night: nightOf(nowT) };
}

/* The crescent moon: one closed path, two arcs meeting exactly where the moon's disc (r = 1) and the shadow's disc
 * (r = .9, centred .5 to the right) cross, at (.44, ±.898). So the horns are clean and symmetrical, and no part of
 * the shadow disc can show outside the moon (the old canvas version filled two circles 'evenodd', and the shadow
 * circle reached past the rim: it read as two overlapping circles, and the half-resolution canvas blurred it).
 * Tilted a fixed -23°, lit side to the lower left as before. No earthshine disc: it read as a second circle.
 * Same place and size as the old moon: centred at 80% / 20% of the screen, 6.4vmin across (home.css .sky__moon).
 * Its opacity follows how dark the sky is (set by Sky's loop); the soft glow behind it stays on the canvas. */
const Moon = forwardRef<SVGSVGElement>(function Moon(_, ref) {
  return (
    <svg ref={ref} className="sky__moon" viewBox="-1.25 -1.25 2.5 2.5" aria-hidden="true" style={{ opacity: 0 }}>
      <g transform="rotate(-23)">
        <path d="M .44 -.898 A 1 1 0 1 0 .44 .898 A .9 .9 0 0 1 .44 -.898 Z" fill="#F6F3FF" fillOpacity=".95" />
      </g>
    </svg>
  );
});

export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);
  const moonRef = useRef<SVGSVGElement>(null);
  const warm = useStore(s => s.warm);
  const theme = useStore(s => s.theme);
  const themeRef = useRef(theme);
  themeRef.current = theme;
  const path = usePath();
  const warmRef = useRef(warm);
  warmRef.current = warm;

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const g = cv.getContext('2d'); if (!g) return;
    const reduced = prefersReducedMotion();
    const clouds = makeClouds();
    let W = 0, H = 0, raf = 0, last = performance.now(), clock = 0, drawnKey = '', lastDraw = 0, lastDay = '', lastMoon = '', themeMix = -1;

    const size = () => {
      W = innerWidth; H = innerHeight;
      cv.width = Math.ceil(W * RES); cv.height = Math.ceil(H * RES);
      drawnKey = '';
    };

    const draw = (t: number) => {
      const w = cv.width, h = cv.height;
      const n = nightOf(t);
      const sky = skyAt(t);
      g.setTransform(1, 0, 0, 1, 0, 0);

      // 1. the open sky
      const grd = g.createLinearGradient(0, 0, 0, h);
      grd.addColorStop(0, css(sky.top)); grd.addColorStop(0.55, css(sky.mid)); grd.addColorStop(1, css(sky.low));
      g.fillStyle = grd; g.fillRect(0, 0, w, h);

      // 2. the sun: crosses from upper right, lowering, and sets below the bottom edge by dusk
      const sp = clamp01(t / 0.9);
      const sx = w * (0.82 - 0.5 * sp), sy = h * (0.16 + 1.0 * Math.pow(sp, 1.6));
      const low = smooth(0.45, 0.85, t);                                        // golden: the sun reddens and its glow widens
      const sunCol = mix(hex('#FFEFC4'), hex('#FFB27A'), low);   // 0094: a touch warmer, so it reads against the pale morning sky
      const sunA = 1 - smooth(0.86, 0.95, t);
      if (sunA > 0.01) {
        const R = Math.min(w, h);
        // 0094: a more present sun: a wider, warmer halo and a larger, brighter disc
        const halo = g.createRadialGradient(sx, sy, 0, sx, sy, R * (0.6 + 0.5 * low));
        halo.addColorStop(0, css(sunCol, 0.75 * sunA)); halo.addColorStop(0.3, css(sunCol, 0.3 * sunA)); halo.addColorStop(0.65, css(sunCol, 0.08 * sunA)); halo.addColorStop(1, css(sunCol, 0));
        g.fillStyle = halo; g.fillRect(0, 0, w, h);
        const disc = g.createRadialGradient(sx, sy, 0, sx, sy, R * 0.075);
        disc.addColorStop(0, css(mix(sunCol, hex('#FFFFFF'), 0.65), 1 * sunA)); disc.addColorStop(0.72, css(mix(sunCol, hex('#FFD98A'), 0.35), 0.92 * sunA)); disc.addColorStop(1, css(sunCol, 0));
        g.fillStyle = disc; g.beginPath(); g.arc(sx, sy, R * 0.075, 0, 6.2832); g.fill();
        // the horizon glow at golden hour and sunset
        const hz = smooth(0.5, 0.8, t) * (1 - smooth(0.88, 0.98, t));
        if (hz > 0.01) {
          const hg = g.createLinearGradient(0, h, 0, h * 0.45);
          hg.addColorStop(0, css(hex('#FFB48A'), 0.45 * hz)); hg.addColorStop(1, css(hex('#FFB48A'), 0));
          g.fillStyle = hg; g.fillRect(0, h * 0.45, w, h * 0.55);
        }
      }

      // 3. stars and the moon
      if (n > 0.02) {
        g.fillStyle = '#FFFFFF';
        for (const s of STARS) {
          const tw = reduced ? 0.8 : 0.55 + 0.45 * Math.sin(clock * s.f + s.p);
          g.globalAlpha = n * tw * (s.s > 1.4 ? 0.95 : 0.6);
          g.fillRect(s.x * w, s.y * h, s.s, s.s);
        }
        g.globalAlpha = 1;
        const mx = w * 0.8, my = h * 0.2, mr = Math.min(w, h) * 0.032;
        const mg = g.createRadialGradient(mx, my, 0, mx, my, mr * 6);
        mg.addColorStop(0, `rgba(230,228,255,${0.18 * n})`); mg.addColorStop(1, 'rgba(230,228,255,0)');
        g.fillStyle = mg; g.fillRect(mx - mr * 6, my - mr * 6, mr * 12, mr * 12);
        // the crescent itself is the SVG over this canvas (crisp at full resolution; see <Moon> below); this is only its glow
      }

      // 4. clouds: white by day, lit pink underneath at sunset, faint and cool at night
      const lit = smooth(0.55, 0.82, t) * (1 - n);
      const body = mix(mix(hex('#FFFFFF'), hex('#F7D9DF'), lit), hex('#2A2840'), n);
      const rim = mix(hex('#FFFFFF'), hex('#FFC49E'), lit);
      const ca = 0.55 - 0.3 * n;
      for (const c of clouds) {
        const scrollShift = (scrollY / H) * c.depth;                       // they sit deeper than the page
        const cy = ((c.y - scrollShift) % 1.2 + 1.2) % 1.2 - 0.1;
        const cx = (((c.x + clock * c.speed) % 1.4) + 1.4) % 1.4 - 0.2;
        const S = c.s * Math.max(w, h * 1.4);
        for (const [px, py, pr] of c.puffs) {
          const x = cx * w + px * S, y = cy * h + py * S, rr = pr * S;
          const pg = g.createRadialGradient(x, y + rr * 0.25, 0, x, y, rr);   // lit from below, blended into the body
          pg.addColorStop(0, css(mix(body, rim, 0.25), ca * 0.85)); pg.addColorStop(0.6, css(body, ca * 0.45)); pg.addColorStop(1, css(body, 0));
          g.fillStyle = pg; g.fillRect(x - rr, y - rr, rr * 2, rr * 2);
        }
      }
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      if (!reduced) clock += dt;
      const lamp = warmRef.current;
      const dark = themeRef.current === 'night';
      // night theme chosen: it is night all the way down. The switch eases (about .9s) instead of jumping, so the sky,
      // the moon and the ink fade across together; the first frame takes the theme as it is
      const target = dark ? 1 : 0;
      themeMix = themeMix < 0 ? target : themeMix + (target - themeMix) * (1 - Math.exp(-dt * 5.5));
      if (Math.abs(target - themeMix) < 0.002) themeMix = target;
      let t = todFromScroll();
      if (lamp) t = Math.min(t, 0.66);                                  // the lamp holds golden hour
      t = t + (1 - t) * themeMix;
      nowT = t;
      applyTokens(nightOf(t), !lamp && !dark);                          // otherwise the stylesheet's own theme / warm tokens apply
      const day = (Math.round((1 - nightOf(t)) * 50) / 50).toFixed(2);
      const moon = (Math.round(nightOf(t) * 50) / 50).toFixed(2);
      if (moon !== lastMoon && moonRef.current) { lastMoon = moon; moonRef.current.style.opacity = moon; }   // only on change
      if (day !== lastDay) { lastDay = day; document.documentElement.style.setProperty('--sky-day', day); }   // only on change: a root property restyles the page
      const key = `${t.toFixed(4)}|${W}x${H}|${Math.round(scrollY)}`;
      // redraw when time or scroll changed; otherwise ~24 fps for the drift and twinkle
      if (key !== drawnKey || (!reduced && now - lastDraw > 41)) { draw(t); drawnKey = key; lastDraw = now; }
      if (!document.hidden) raf = requestAnimationFrame(tick);
    };
    const wake = () => { if (!raf && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const onResize = () => { size(); wake(); };
    size();
    addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', wake);
    wake();
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', wake);
      applyTokens(0, false);
      isNight = null;
    };
  }, []);

  // a new page: start its day again (the anchors are re-read every frame)
  useEffect(() => { isNight = null; }, [path]);

  return (
    <>
      <canvas ref={ref} className="sky" aria-hidden="true" />
      <Moon ref={moonRef} />
    </>
  );
}

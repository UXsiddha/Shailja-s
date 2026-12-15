/* =====================================================================
 * THE LIVING SKY — one fixed layer behind the whole page.
 *
 * A pale-blue-to-ivory sky (CSS) with diffused sunlight, and a canvas of soft
 * clouds in three depths: very large faint far clouds, medium clouds, and
 * small translucent wisps that move a little faster. Every cloud is its own
 * sprite, built from many soft puffs (lit from the sun's side, shaded
 * underneath), and when one leaves the screen it is rebuilt with a new
 * shape, height, size and speed, so nothing visibly repeats.
 *
 * Cheap by design: the canvas renders at half resolution (clouds are soft),
 * ~30 fps, pauses when the tab is hidden, has fewer clouds on phones, and
 * draws one still frame under reduced motion. Scroll adds gentle parallax.
 * ===================================================================== */
import { useEffect, useRef } from 'react';
import { onTheme, readTokens, withAlpha } from '../lib/theme';
import { prefersReducedMotion } from '../lib/motion';

const TOK = ['cloud-body', 'cloud-light', 'cloud-shade', 'cloud-alpha'] as const;

type Cloud = { img: HTMLCanvasElement; x: number; y: number; w: number; h: number; v: number; a: number; layer: number; seed: number };

const LAYERS = [
  // far: huge and faint, slow; mid: medium; near: wisps, faster
  { count: 3, size: [0.5, 0.75], speed: [3, 6], alpha: [0.35, 0.5], par: 0.03, band: [0.04, 0.45], puffs: 22, flat: 0.42 },
  { count: 4, size: [0.24, 0.38], speed: [7, 12], alpha: [0.5, 0.7], par: 0.07, band: [0.08, 0.75], puffs: 16, flat: 0.5 },
  { count: 4, size: [0.18, 0.3], speed: [13, 22], alpha: [0.25, 0.4], par: 0.14, band: [0.1, 0.9], puffs: 10, flat: 0.28 },
];

let seedN = 1;
function rnd(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function makeSprite(w: number, h: number, puffs: number, flat: number, seed: number, tok: Record<string, string>, wispy: boolean) {
  const r = rnd(seed);
  const W = Math.max(8, Math.round(w)), H = Math.max(8, Math.round(h));
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  const base = H * (wispy ? 0.6 : 0.7);
  // a cumulus is many overlapping soft puffs: taller in the middle, a flatter base
  const n = puffs * (wispy ? 2 : 3);
  const blobs: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < n; i++) {
    const t = Math.pow(r(), 1) ;
    const hump = Math.pow(Math.sin(Math.PI * (0.08 + t * 0.84)), 0.8);
    const rad = H * (wispy ? 0.07 + 0.1 * r() : (0.08 + 0.17 * hump) * (0.6 + r() * 0.7));
    const x = W * (0.1 + t * 0.8);
    const y = base - rad * 0.4 - hump * H * (wispy ? 0.08 : 0.3) * r();
    blobs.push({ x, y, r: rad });
  }
  const puff = (x: number, y: number, rad: number, col: string, a: number, sx = 1) => {
    g.save(); g.translate(x, y); g.scale(sx, 1);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad);
    gr.addColorStop(0, withAlpha(col, a)); gr.addColorStop(0.45, withAlpha(col, a * 0.8)); gr.addColorStop(1, withAlpha(col, 0));
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rad, 0, Math.PI * 2); g.fill();
    g.restore();
  };
  const sx = wispy ? 2.6 : 1.25;
  // soft shade underneath, the body, then the sun-lit upper edges (sun is to the upper right)
  for (const b of blobs) puff(b.x, b.y + b.r * 0.35, b.r * 1.05, tok['cloud-shade'], 0.28, sx);
  for (const b of blobs) puff(b.x, b.y, b.r, tok['cloud-body'], 0.42, sx);
  for (const b of blobs) if (b.y < base - b.r * 0.6) puff(b.x + b.r * 0.2, b.y - b.r * 0.25, b.r * 0.7, tok['cloud-light'], 0.32, sx);
  // flatten the base
  g.globalCompositeOperation = 'destination-out';
  const fade = g.createLinearGradient(0, base + H * flat * 0.05, 0, H);
  fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = fade; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
  // a blur pass so no puff edge is ever visible
  const out = document.createElement('canvas');
  out.width = W; out.height = H;
  const o = out.getContext('2d')!;
  o.filter = `blur(${Math.max(1.5, H * 0.035).toFixed(1)}px)`;
  o.drawImage(c, 0, 0);
  return out;
}

export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduce = prefersReducedMotion();
    const SCALE = 0.5; // clouds are soft: half resolution is plenty
    let W = 0, H = 0, mobile = false;
    let tok = readTokens(TOK);
    let clouds: Cloud[] = [];

    const spawn = (layer: number, anywhere: boolean): Cloud => {
      const L = LAYERS[layer];
      const r = rnd(seedN++ * 7919 + layer * 104729 + Math.floor(performance.now()));
      const span = Math.max(W, 700);
      const w = lerp(L.size[0], L.size[1], r()) * span * (mobile ? 1.6 : 1);
      const h = w * lerp(0.26, 0.36, r()) * (layer === 2 ? 0.45 : 1);
      const seed = Math.floor(r() * 1e9);
      const img = makeSprite(w * SCALE, h * SCALE, L.puffs, L.flat, seed, tok, layer === 2);
      return {
        img, w, h, layer, seed,
        x: anywhere ? lerp(-w * 0.5, W, r()) : -w - r() * W * 0.3,
        y: lerp(L.band[0], L.band[1], r()) * H - h * 0.5,
        v: lerp(L.speed[0], L.speed[1], r()) * (W / 1440 + 0.4),
        a: lerp(L.alpha[0], L.alpha[1], r()),
      };
    };

    const build = () => {
      W = innerWidth; H = innerHeight; mobile = W < 700;
      canvas.width = Math.round(W * SCALE); canvas.height = Math.round(H * SCALE);
      clouds = [];
      LAYERS.forEach((L, li) => {
        const n = mobile ? Math.max(2, Math.ceil(L.count * 0.5)) : L.count;
        for (let i = 0; i < n; i++) clouds.push(spawn(li, true));
      });
    };
    build();

    const rebake = () => {
      tok = readTokens(TOK);
      for (const c of clouds) {
        const L = LAYERS[c.layer];
        c.img = makeSprite(c.w * SCALE, c.h * SCALE, L.puffs, L.flat, c.seed, tok, c.layer === 2);
      }
    };

    let sy = scrollY;
    const draw = () => {
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const alphaMul = parseFloat(tok['cloud-alpha']) || 1;
      const docH = Math.max(1, document.documentElement.scrollHeight - H);
      for (const c of clouds) {
        const L = LAYERS[c.layer];
        // parallax: deeper layers drift up less as you scroll, wrapped so the sky never empties
        // (wrapping happens off screen: a cloud that leaves the top re-enters below the fold)
        const span = H + c.h;
        const y = ((((c.y + c.h - sy * L.par) % span) + span) % span) - c.h;
        // clouds thin out a touch lower down the page so the footer's golden hour can glow
        const thin = 1 - Math.min(0.35, (sy / docH) * 0.35);
        ctx.globalAlpha = c.a * alphaMul * thin;
        ctx.drawImage(c.img, c.x, y, c.w, c.h);
      }
      ctx.globalAlpha = 1;
    };

    let raf = 0, last = 0;
    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (document.hidden) { last = 0; return; }
      if (last && now - last < (mobile ? 40 : 32)) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      for (let i = 0; i < clouds.length; i++) {
        const c = clouds[i];
        c.x += c.v * dt;
        if (c.x > W + 20) clouds[i] = spawn(c.layer, false); // a new cloud, never the same one again
      }
      draw();
    };

    const onScroll = () => { sy = scrollY; if (reduce) draw(); };
    addEventListener('scroll', onScroll, { passive: true });
    let rt = 0;
    const onResize = () => { clearTimeout(rt); rt = window.setTimeout(() => { build(); draw(); }, 200); };
    addEventListener('resize', onResize);
    const off = onTheme(() => { rebake(); draw(); });

    if (reduce) draw(); else raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(rt);
      removeEventListener('scroll', onScroll); removeEventListener('resize', onResize); off();
    };
  }, []);

  return (
    <div className="sky" aria-hidden="true">
      <div className="sky__sun" />
      <canvas ref={ref} className="sky__clouds" />
    </div>
  );
}

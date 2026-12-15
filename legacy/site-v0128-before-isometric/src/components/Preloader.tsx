/* The preloader (0124), after motionsites.ai's "Sticker Type" loader: on a warm off-white screen a
 * big serif counter climbs to 100, and as it does, die-cut stickers (lib/stickers.ts: sunflowers,
 * leaves, a pencil, a pen nib, a code chip, a bulb, a phone and so on) pop onto a slowly turning ring
 * round it, one by one. At 100 the counter fades and the stickers gather into a row across the middle;
 * then they are handed to the hero (HeroStickers.tsx) and fly on to their places on the homepage while
 * the screen fades away from under them and the hero starts to type.
 *
 * The count follows real loading (the fonts and the page), with a short minimum so it never flashes,
 * and gives up waiting after a few seconds. Transforms and opacity only. Reduced motion: no preloader,
 * the page is simply there. */
import { useEffect, useRef, useState } from 'react';
import { preloader } from '../content';
import { finishIntro, gsap, handOver, lockScroll, reducedMotion } from '../lib/scroll';
import { makeSticker, STICKER_ORDER } from '../lib/stickers';

const ease = (t: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
const inOut = (t: number) => { t = Math.min(1, Math.max(0, t)); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const backOut = (t: number) => { t = Math.min(1, Math.max(0, t)); const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

export default function Preloader() {
  const [on, setOn] = useState(() => !reducedMotion());
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!on) { finishIntro(); return; }
    lockScroll(true);
    const cv = canvas.current!, g = cv.getContext('2d')!;
    let W = 0, H = 0, dpr = 1, size = 80, raf = 0, dead = false;
    let stickers: { c: HTMLCanvasElement; half: number }[] = [];
    const img = new Image(); img.src = preloader.phoneScreen;
    const build = () => {
      dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      size = Math.max(44, Math.min(108, Math.min(W, H) * 0.105));
      stickers = STICKER_ORDER.map(n => makeSticker(n, n.startsWith('sunflower') ? size * 1.15 : size, dpr, img));
    };
    build();
    const onResize = () => build();
    addEventListener('resize', onResize);

    // what "loaded" means: the fonts, the page, and the phone's screen
    let ready = false;
    const loaded = new Promise<void>(r => (document.readyState === 'complete' ? r() : addEventListener('load', () => r(), { once: true })));
    Promise.all([document.fonts?.ready, loaded, img.decode().catch(() => {})]).then(() => { ready = true; build(); });

    const N = stickers.length, MIN = 1900, GIVE_UP = 6000;
    const t0 = performance.now();
    let shown = 0, doneAt = 0, lifted = false;
    const rowAt = (i: number) => { const step = Math.min(size * 0.66, (W * 0.9) / N); return { x: W / 2 + (i - (N - 1) / 2) * step, y: H / 2 + Math.sin(i * 1.3) * size * 0.08 }; };
    const tilt = (i: number) => [-0.25, 0.18, -0.1, 0.3, -0.2, 0.12, 0.22, -0.3, 0.08, -0.15, 0.26, -0.06, 0.2, -0.28][i % 14];

    const frame = (now: number) => {
      if (dead) return;
      const e = now - t0;
      // the count eases up with time, and holds at 90 until the page is in
      const cap = ready || e > GIVE_UP ? 100 : 90;
      const target = Math.min(cap, 100 * ease(e / MIN));
      shown += (target - shown) * 0.12;
      if (target >= 100 && shown > 99.5) shown = 100;
      num.current!.textContent = String(Math.floor(shown));
      if (shown === 100 && !doneAt) doneAt = e;
      const after = doneAt ? e - doneAt : 0;
      count.current!.style.opacity = String(1 - ease((after - 150) / 350));
      count.current!.style.transform = `translate(-50%, -50%) scale(${1 - 0.08 * ease((after - 150) / 350)})`;

      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      const R = Math.min(W, H) * (W < 600 ? 0.34 : 0.27), cx = W / 2, cy = H / 2, spin = e * 0.00009;
      for (let i = 0; i < N; i++) {
        const at = ((i + 0.6) / N) * 100;                       // its turn on the count
        const born = (shown - at) / 9; if (born <= 0) continue;  // pops in over the next few percent
        const s = backOut(born);
        const a = -0.4 - (i / N) * Math.PI * 2 + spin;
        let x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R + Math.sin(e / 700 + i) * 3, rot = tilt(i) + (1 - Math.min(1, s)) * -0.6;
        // at 100 they gather into a row across the middle
        const k = doneAt ? inOut((after - 250 - i * 28) / 850) : 0;
        if (k > 0) {
          const { x: rx, y: ry } = rowAt(i);
          x += (rx - x) * k; y += (ry - y) * k; rot += (tilt(i) * 0.4 - rot) * k;
        }
        const sp = stickers[i];
        g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.drawImage(sp.c, -sp.half, -sp.half, sp.half * 2, sp.half * 2); g.restore();
      }
      // then the stickers are handed to the hero (they carry on into their places on the page) and the
      // screen fades away from under them
      if (doneAt && after > 250 + N * 28 + 850 + 120 && !lifted) {
        lifted = true;
        handOver(stickers.map((sp, i) => ({ ...sp, ...rowAt(i), rot: tilt(i) * 0.4 })));
        g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
        finishIntro();
        gsap.to(root.current, { autoAlpha: 0, duration: 0.9, ease: 'power2.inOut', onComplete: () => { lockScroll(false); setOn(false); } });
        return;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => { dead = true; cancelAnimationFrame(raf); removeEventListener('resize', onResize); };
  }, [on]);

  if (!on) return null;
  return (
    <div className="pre" ref={root} role="status" aria-live="polite" aria-label={preloader.label}>
      <canvas className="pre__c" ref={canvas} aria-hidden="true" />
      <div className="pre__count" ref={count} aria-hidden="true">
        <span className="pre__num" ref={num}>0</span><span className="pre__pct">%</span>
        <span className="pre__label">{preloader.label}</span>
      </div>
    </div>
  );
}

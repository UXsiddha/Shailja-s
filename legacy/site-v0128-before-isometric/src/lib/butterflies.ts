/* Butterflies round the hero text (0126), after the drifting butterflies of motionsites.ai's "Organic
 * Odyssey". All drawn here: a monarch, a pale brimstone and a blue, each a body, two pairs of wings
 * and antennae, the wings flapping in perspective (they narrow as they rise towards you).
 *  - In flight each follows its own wandering target round the line of type (a slow, looping path),
 *    steering softly towards it, bobbing with every wingbeat.
 *  - Every so often one picks an open sunflower (garden.ts → openHeads), flies to it and lands; there
 *    it rests a few seconds, opening and closing its wings slowly, then takes off again.
 *  - A pointer coming close startles them: they take off and veer away.
 * The canvas pauses when the hero is off screen or the tab is hidden. Not used under reduced motion. */
import { openHeads } from './garden';

type Kind = { wing: string; edge: string; spot: string; dots: boolean };
const KINDS: Kind[] = [
  { wing: '#F08A1C', edge: '#2A1A10', spot: '#FFFFFF', dots: true },     // monarch
  { wing: '#F3E37A', edge: '#C9A82A', spot: '#E9851C', dots: false },    // brimstone
  { wing: '#6E9BE0', edge: '#22315A', spot: '#CFE0FA', dots: true },     // blue
];
type Fly = {
  x: number; y: number; vx: number; vy: number; ph: number; kind: Kind; size: number; seed: number;
  mode: 'fly' | 'land' | 'rest'; until: number; head: number; hx: number; hy: number; ang: number;
};

type Spot = { x: number; y: number; r: number };
/* spots: where they may land (the hero's sunflowers by default; Shailja's avatar since 0127), and onRest
   tells the page when one settles (with where) or takes off again (null) */
export function createButterflies(canvas: HTMLCanvasElement, opts: { count: number; spots?: () => Spot[]; onRest?: (pt: { x: number; y: number } | null) => void }) {
  let heads: Spot[] = openHeads;
  const g = canvas.getContext('2d')!;
  let W = 0, H = 0, dpr = 1, raf = 0, running = false, last = 0, clock = 0;
  let ptr: [number, number] | null = null;
  let resting: Fly | null = null;
  const resize = () => {
    const r = canvas.getBoundingClientRect(); dpr = Math.min(2, devicePixelRatio || 1);
    W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  };
  resize();
  const flies: Fly[] = Array.from({ length: opts.count }, (_, i) => {
    const fromLeft = i % 2 === 0;
    return {
      x: fromLeft ? -40 : W + 40, y: H * (0.25 + 0.15 * i), vx: fromLeft ? 1 : -1, vy: 0, ph: i * 2.1,
      kind: KINDS[i % KINDS.length], size: Math.max(16, Math.min(32, W * 0.021)) * (0.85 + (i % 3) * 0.12), seed: i * 7.31 + 1,
      mode: 'fly', until: 6000 + i * 3500, head: -1, hx: 0, hy: 0, ang: 0,
    };
  });

  // the wandering target: a slow looping path round the type (in the upper two thirds of the hero)
  const target = (f: Fly, t: number) => {
    const s = t / 1000, k = f.seed;
    return [
      W * (0.5 + 0.42 * Math.sin(s * 0.11 + k) * Math.cos(s * 0.07 + k * 0.5)),
      H * (0.42 + 0.26 * Math.sin(s * 0.17 + k * 1.3) + 0.05 * Math.sin(s * 0.9 + k)),
    ];
  };

  function wing(fore: boolean, k: Kind, s: number) {
    g.beginPath();
    if (fore) { g.moveTo(0, -0.1 * s); g.bezierCurveTo(0.35 * s, -0.95 * s, 1.05 * s, -0.95 * s, 1.0 * s, -0.42 * s); g.bezierCurveTo(0.95 * s, -0.12 * s, 0.45 * s, 0.02 * s, 0, 0.05 * s); }
    else { g.moveTo(0, 0.05 * s); g.bezierCurveTo(0.55 * s, -0.05 * s, 0.85 * s, 0.35 * s, 0.62 * s, 0.68 * s); g.bezierCurveTo(0.42 * s, 0.9 * s, 0.12 * s, 0.6 * s, 0, 0.25 * s); }
    g.closePath(); g.fillStyle = k.wing; g.fill();
    g.lineWidth = Math.max(1, s * 0.09); g.strokeStyle = k.edge; g.stroke();
    if (k.dots) {
      g.fillStyle = k.spot;
      const pts = fore ? [[0.86, -0.5], [0.72, -0.72], [0.95, -0.36]] : [[0.6, 0.55], [0.45, 0.7]];
      for (const [a, b] of pts) { g.beginPath(); g.arc(a * s, b * s, Math.max(0.6, s * 0.045), 0, Math.PI * 2); g.fill(); }
    } else {
      g.fillStyle = k.spot; g.beginPath(); g.arc((fore ? 0.55 : 0.38) * s, (fore ? -0.45 : 0.32) * s, Math.max(0.8, s * 0.06), 0, Math.PI * 2); g.fill();
    }
  }
  function draw(f: Fly) {
    const s = f.size, k = f.kind;
    // the wingbeat: fast in flight, slow at rest; open = 1, closed (seen edge-on) = ~0.1
    const open = f.mode === 'rest' ? 0.55 + 0.45 * Math.cos(f.ph) : 0.12 + 0.88 * Math.abs(Math.cos(f.ph));
    g.save(); g.translate(f.x, f.y); g.rotate(f.ang);
    for (const side of [-1, 1]) {
      g.save(); g.scale(side * open, 1);
      wing(false, k, s); wing(true, k, s);
      g.restore();
    }
    g.fillStyle = '#2A1A10';
    g.beginPath(); g.ellipse(0, 0.1 * s, 0.07 * s, 0.45 * s, 0, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#2A1A10'; g.lineWidth = Math.max(0.6, s * 0.035); g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, -0.3 * s); g.quadraticCurveTo(-0.15 * s, -0.7 * s, -0.25 * s, -0.78 * s); g.moveTo(0, -0.3 * s); g.quadraticCurveTo(0.15 * s, -0.7 * s, 0.25 * s, -0.78 * s); g.stroke();
    g.restore();
  }

  function step(dt: number) {
    heads = opts.spots ? opts.spots() : openHeads;
    for (const f of flies) {
      const startled = ptr && Math.hypot(ptr[0] - f.x, ptr[1] - f.y) < 110;
      if (f.mode === 'rest') {
        f.ph += dt * 0.0022;
        const h = heads[f.head];
        if (h) { f.x += (h.x - h.r * 0.15 - f.x) * 0.2; f.y += (h.y - h.r * 0.35 - f.y) * 0.2; }
        if (startled || clock > f.until || !h) { if (resting === f) { resting = null; opts.onRest?.(null); } f.mode = 'fly'; f.until = clock + 7000 + Math.random() * 7000; f.vy = -2.2; f.vx = (Math.random() - 0.5) * 3; }
        continue;
      }
      f.ph += dt * (f.mode === 'land' ? 0.03 : 0.042);
      let tx: number, ty: number;
      if (f.mode === 'land') {
        const h = heads[f.head];
        if (!h) { f.mode = 'fly'; continue; }
        tx = h.x - h.r * 0.15; ty = h.y - h.r * 0.35;
        if (Math.hypot(tx - f.x, ty - f.y) < 4) { f.mode = 'rest'; if (!resting) { resting = f; opts.onRest?.({ x: tx, y: ty }); } f.until = clock + 3000 + Math.random() * 3500; f.ph = 0; f.vx = f.vy = 0; continue; }
      } else {
        [tx, ty] = target(f, clock);
        if (clock > f.until && heads.length && !startled) {
          // pick a flower nobody else is on
          const taken = new Set(flies.filter(o => o !== f && o.mode !== 'fly').map(o => o.head));
          const free = heads.map((_, i) => i).filter(i => !taken.has(i));
          if (free.length) { f.head = free[Math.floor(Math.random() * free.length)]; f.mode = 'land'; }
          else f.until = clock + 4000;
        }
      }
      // steer softly towards the target, bob with each wingbeat, veer away from the pointer
      const dx = tx - f.x, dy = ty - f.y, d = Math.hypot(dx, dy) || 1;
      const maxV = f.mode === 'land' ? Math.min(2.6, 0.5 + d * 0.03) : 2.4;
      let ax = (dx / d) * 0.09, ay = (dy / d) * 0.09;
      if (startled && ptr) { const px = f.x - ptr[0], py = f.y - ptr[1], pd = Math.hypot(px, py) || 1; ax += (px / pd) * 0.6; ay += (py / pd) * 0.6 - 0.1; }
      const k = dt / 16.7;
      f.vx += ax * k; f.vy += ay * k;
      const v = Math.hypot(f.vx, f.vy), cap = startled ? 5 : maxV;
      if (v > cap) { f.vx *= cap / v; f.vy *= cap / v; }
      f.vx *= 0.985; f.vy *= 0.985;
      f.x += f.vx * k; f.y += f.vy * k + Math.sin(f.ph) * 0.6 * k;
      // face roughly the way it's going, but mostly upright, as butterflies do
      const want = Math.max(-0.7, Math.min(0.7, Math.atan2(f.vx, -f.vy) * 0.5));
      f.ang += (want - f.ang) * 0.08;
    }
  }

  const frame = (now: number) => {
    const dt = Math.min(48, now - last); last = now; clock += dt;
    step(dt);
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    for (const f of flies) draw(f);
    if (running) raf = requestAnimationFrame(frame);
  };
  const start = () => { if (running) return; running = true; last = performance.now(); raf = requestAnimationFrame(frame); };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  let inView = true;
  const sync = () => (inView && !document.hidden ? start() : stop());
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); });
  io.observe(canvas);
  const onMove = (e: PointerEvent) => { const r = canvas.getBoundingClientRect(); ptr = [e.clientX - r.left, e.clientY - r.top]; };
  const onLeave = () => { ptr = null; };
  addEventListener('resize', resize);
  addEventListener('pointermove', onMove, { passive: true });
  document.documentElement.addEventListener('pointerleave', onLeave);
  document.addEventListener('visibilitychange', sync);
  sync();
  return () => {
    stop(); io.disconnect();
    removeEventListener('resize', resize); removeEventListener('pointermove', onMove);
    document.documentElement.removeEventListener('pointerleave', onLeave); document.removeEventListener('visibilitychange', sync);
  };
}

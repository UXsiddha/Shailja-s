/* Shailja, the whole character (0135): the owner's rig (character-rig.js) as one figure that moves through
 * the home page with you. She steps out of the splash at its end, walks to the summit of the mountain in
 * the hero and stands there while you climb; then, section by section, she moves to the place each
 * layout leaves free (beside the work, by the experience cards, next to the about text, over the footer's
 * ranges), turning towards where she is going, and settles with a nod, a smile or a wink. Her picture
 * ends at the waist, so that edge fades away, as if she stands behind whatever is below her.
 * She watches the pointer, glances the way the page scrolls (a fast flick surprises her), smiles and nods
 * when you point at her, does something small on her own when the page is quiet, and reacts to taps
 * (sunglasses, nose, cheek; elsewhere a different reaction each time). No speech bubbles. Transforms only (the canvas keeps one size; she is moved and scaled as a whole).
 * Reduced motion: she jumps to each place, calm. No WebGL2: her picture, as shared. */
import { useEffect, useRef, useState } from 'react';
import { story } from '../content';
import { character, type Face, type Spot } from '../lib/character';
import { gsap, intro, reducedMotion } from '../lib/scroll';
import { startRig, type Rig } from '../lib/rig';

const BOX = 360;   // her canvas, in CSS pixels, before scaling
type Move = 'talk' | 'shades' | 'groove' | 'nod' | 'shake' | 'peek';
type Place = { id: string; face: Face; move: Move };
const PLACES: Place[] = [
  { id: 'work', face: 'smile', move: 'peek' },
  { id: 'experience', face: 'thinking', move: 'nod' },
  { id: 'about', face: 'wink', move: 'shades' },
  { id: 'connect', face: 'laugh', move: 'talk' },
];
/* where she stands beside each section (centre x, waist line y, height in px) */
function spotFor(id: string, vw: number, vh: number): Spot {
  if (vw < 760) return { x: vw - 64, y: vh + 8, s: 150 / BOX };
  const h = (f: number) => (vh * f) / BOX;
  switch (id) {
    case 'work': return { x: vw * 0.92, y: vh + 24, s: h(0.32) };
    case 'experience': return { x: vw * 0.9, y: vh + 16, s: h(0.4) };
    case 'about': return { x: vw * 0.76, y: vh + 12, s: h(0.66) };
    default: return { x: vw * 0.7, y: vh + 12, s: h(0.56) };
  }
}

export default function Character() {
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const rig = useRef<Rig | null>(null);
  const [none, setNone] = useState(false);
  const [on, setOn] = useState(false);
  const [front, setFront] = useState(false);

  useEffect(() => {
    let live = true;
    startRig(cv.current!, reducedMotion()).then(r => { if (!live) { r?.destroy(); return; } if (!r) { setNone(true); return; } rig.current = r; r.express('smile'); });
    return () => { live = false; rig.current?.destroy(); rig.current = null; };
  }, []);

  // her resting face (set when she arrives somewhere); short reactions always come back to it
  const base = useRef<Face>('smile');
  const back = useRef<ReturnType<typeof setTimeout>>();
  const rmRef = useRef(reducedMotion());
  const act = (m: Move) => { if (!rmRef.current) rig.current?.move(m); };          // reduced motion: no moves
  const react = (f: Face, ms: number, then?: Face) => {
    const R = rig.current; if (!R) return;
    clearTimeout(back.current); R.express(f);
    back.current = setTimeout(() => rig.current?.express(then ?? base.current), ms);
  };
  const settle = (f: Face) => { base.current = f; clearTimeout(back.current); rig.current?.express(f); };

  useEffect(() => {
    const el = root.current!, rm = rmRef.current;
    const cur = { x: innerWidth / 2, y: innerHeight * 0.86, s: 0.5, r: 0 };
    let placed = false, at = '', shown = false, walkTill = 0, front = false, last = performance.now();
    const tick = () => {
      const now = performance.now(), dt = Math.min(64, now - last) / 16.667; last = now;   // in 60fps frames
      const vw = innerWidth, vh = innerHeight;
      let want: Spot | null = null, id = '';
      if (character.splash) { want = { x: vw / 2, y: vh + 10, s: Math.min(vw, vh) * 0.4 / BOX }; id = 'splash'; }
      else if (character.summit) { want = character.summit; id = 'top'; }
      else {
        id = 'work';
        for (const p of PLACES) { const t = document.getElementById(p.id); if (t && t.getBoundingClientRect().top < vh * 0.55) id = p.id; }
        want = spotFor(id, vw, vh);
      }
      if (!want) return;
      if (!shown && (character.splash || character.summit)) { shown = true; setOn(true); }
      if (id === 'splash' && at !== 'splash') placed = false;
      if (at === 'splash' && id !== 'splash') walkTill = now + 1800;
      const walking = now < walkTill;
      const f = character.splash || walking;
      if (f !== front) { front = f; setFront(f); }                                     // only on change
      // ease towards the spot, the same speed at any refresh rate
      const k0 = rm || !placed ? 1 : walking ? 0.05 : id === 'top' ? 0.22 : 0.075;
      const k = 1 - Math.pow(1 - k0, dt);
      const dx = want.x - cur.x;
      cur.x += dx * k; cur.y += (want.y - cur.y) * k; cur.s += (want.s - cur.s) * k;
      // she leans only when she is really travelling (not while she rides the summit with the scroll)
      const lean = rm || Math.abs(dx) < 40 ? 0 : Math.max(-6, Math.min(6, dx * 0.015));
      cur.r += (lean - cur.r) * (1 - Math.pow(0.88, dt));
      placed = true;
      el.style.transform = `translate3d(${(cur.x - BOX / 2).toFixed(1)}px, ${(cur.y - BOX).toFixed(1)}px, 0) scale(${cur.s.toFixed(4)}) rotate(${cur.r.toFixed(2)}deg)`;
      if (id !== at) {
        at = id;
        const p = PLACES.find(q => q.id === id);
        if (rig.current) { if (p) setTimeout(() => { settle(p.face); act(p.move); }, 700); else if (id === 'top') settle('smile'); }
      }
    };
    gsap.ticker.add(tick);
    // she follows the pointer; when it leaves the window she looks back at you
    let px = -1, py = -1, lastY = scrollY, lastAct = performance.now(), flick = 0, asleep = false;
    const c1 = (v: number) => Math.max(-1, Math.min(1, v));
    const look = (sy = 0) => {
      const R = rig.current; if (!R) return;
      if (px < 0) { R.lookAt(0, c1(sy)); return; }
      const b = el.getBoundingClientRect();
      R.lookAt(c1((px - (b.left + b.width * 0.5)) / (innerWidth * 0.5)), c1((py - (b.top + b.height * 0.38)) / (innerHeight * 0.5) + sy));
    };
    // after 25s with nothing happening she dozes off; the next movement wakes her with a start
    const wake = () => {
      lastAct = performance.now();
      if (asleep) { asleep = false; react('surprised', 700); }
    };
    const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; wake(); look(); };
    const leave = (e: PointerEvent) => { if (!e.relatedTarget) { px = py = -1; look(); } };
    const scroll = () => {
      const v = scrollY - lastY; lastY = scrollY; wake();
      look(Math.max(-0.5, Math.min(0.5, v * 0.015)));
      if (!rig.current || rm) return;
      if (Math.abs(v) > 140 && performance.now() > flick) { flick = performance.now() + 5000; react('surprised', 900); }
    };
    addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    document.addEventListener('pointerout', leave);
    addEventListener('scroll', scroll, { passive: true });
    addEventListener('keydown', wake);
    const idle = setInterval(() => {
      if (!rig.current || asleep || document.hidden) return;
      if (performance.now() - lastAct > 25000) { asleep = true; clearTimeout(back.current); rig.current.express('sleepy'); }
    }, 1000);
    // entrance: she peeks up as the hero opens, then says hello
    let ok = true;
    intro.then(() => { if (!ok) return; setTimeout(() => { act('peek'); setTimeout(() => ok && act('talk'), 1700); }, 200); });
    return () => { ok = false; clearTimeout(back.current); gsap.ticker.remove(tick); removeEventListener('pointermove', move); document.documentElement.removeEventListener('pointerleave', leave); document.removeEventListener('pointerout', leave); removeEventListener('scroll', scroll); removeEventListener('keydown', wake); clearInterval(idle); };
  }, []);

  // taps: a short reaction, then back to how she was. Pointer cursor only over the parts that react.
  const tap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const R = rig.current; if (!R) return;
    if (e.detail === 0) { react('wink', 1500); return; }                                   // keyboard
    const b = cv.current!.getBoundingClientRect(), h = R.hit((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height);
    if (h === 'shades') { act('shades'); return; }
    if (h === 'hair') { act('shake'); return; }
    const f: Partial<Record<string, Face>> = { nose: 'surprised', cheek: 'shy', face: 'wink', shirt: 'laugh' };
    if (h && f[h]) react(f[h]!, 1500);
  };
  const aim = (e: React.PointerEvent<HTMLButtonElement>) => {
    const R = rig.current, t = e.currentTarget; if (!R) return;
    const b = cv.current!.getBoundingClientRect();
    t.style.cursor = R.hit((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height) ? 'pointer' : 'default';
  };

  return (
    <div className={`char${on ? ' is-on' : ''}${front ? ' is-front' : ''}`} ref={root} style={{ width: BOX, height: BOX }}>
      {none ? <img className="char__art" src="/assets/avatar/shailja.webp" alt="" draggable={false} /> : <canvas className="char__art" ref={cv} />}
      <button type="button" className="char__hit" onClick={tap} onPointerMove={aim} aria-label={story.hearts} />
    </div>
  );
}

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
type Place = { id: string; face: Face; move: 'nod' | 'peek' | 'talk' | 'shades' };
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

  useEffect(() => {
    const el = root.current!, rm = reducedMotion();
    const cur = { x: innerWidth / 2, y: innerHeight * 0.86, s: 0.5, r: 0 };
    let placed = false, at = '', shown = false, walkTill = 0;
    const tick = () => {
      const vw = innerWidth, vh = innerHeight;
      // where she should be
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
      // glide there (a quick follow on the mountain, a softer walk between sections)
      if (id === 'splash' && at !== 'splash') placed = false;          // she appears right there, under her name
      if (at === 'splash' && id !== 'splash') walkTill = performance.now() + 1800;   // her walk out to the summit
      const walking = performance.now() < walkTill;
      setFront(character.splash || walking);                          // over the paper until she is out
      const k = rm || !placed ? 1 : walking ? 0.05 : id === 'top' ? 0.22 : 0.075;
      const dx = want.x - cur.x;
      cur.x += dx * k; cur.y += (want.y - cur.y) * k; cur.s += (want.s - cur.s) * k;
      cur.r += ((rm ? 0 : Math.max(-8, Math.min(8, dx * 0.02))) - cur.r) * 0.15;   // she leans the way she goes
      placed = true;
      // (transform origin: her bottom centre, so scaling and leaning keep her standing on the same spot)
      el.style.transform = `translate3d(${(cur.x - BOX / 2).toFixed(1)}px, ${(cur.y - BOX).toFixed(1)}px, 0) scale(${cur.s.toFixed(4)}) rotate(${cur.r.toFixed(2)}deg)`;
      // arriving somewhere new: a little gesture
      if (id !== at) {
        at = id;
        const p = PLACES.find(q => q.id === id), R = rig.current;
        if (R) { if (p) { setTimeout(() => { R.express(p.face); R.move(p.move); }, 700); } else if (id === 'top') R.express('smile'); }
      }
    };
    gsap.ticker.add(tick);
    // she follows the pointer with her eyes and head; while the page scrolls she glances the way it goes,
    // and a fast flick surprises her
    let px = innerWidth / 2, py = innerHeight / 2, lastY = scrollY, lastAct = performance.now(), flick = 0;
    const look = (sy = 0) => {
      const b = el.getBoundingClientRect(), R = rig.current; if (!R) return;
      R.lookAt((px - (b.left + b.width * 0.52)) / (innerWidth * 0.4), (py - (b.top + b.height * 0.36)) / (innerHeight * 0.4) + sy);
    };
    const move = (e: PointerEvent) => { px = e.clientX; py = e.clientY; lastAct = performance.now(); look(); };
    const scroll = () => {
      const v = scrollY - lastY; lastY = scrollY; lastAct = performance.now();
      look(Math.max(-0.6, Math.min(0.6, v * 0.02)));
      const R = rig.current; if (!R || rm) return;
      if (Math.abs(v) > 120 && performance.now() > flick) { flick = performance.now() + 4000; R.express('surprised'); setTimeout(() => R.express('smile'), 1200); }
    };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('scroll', scroll, { passive: true });
    // when the page is quiet for a while she does something small on her own
    const IDLE: ('nod' | 'shades' | 'talk' | 'groove')[] = ['nod', 'shades', 'talk', 'nod', 'groove'];
    let n = 0;
    const idle = setInterval(() => {
      const R = rig.current; if (!R || rm || document.hidden) return;
      if (performance.now() - lastAct > 6500) { R.move(IDLE[n++ % IDLE.length]); lastAct = performance.now(); }
    }, 1500);
    let ok = true; intro.then(() => { if (ok) setTimeout(() => rig.current?.move('peek'), 200); });
    return () => { ok = false; gsap.ticker.remove(tick); removeEventListener('pointermove', move); removeEventListener('scroll', scroll); clearInterval(idle); };
  }, []);

  const taps = useRef(0);
  const tap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const R = rig.current; if (!R) return;
    const b = cv.current!.getBoundingClientRect(), h = R.hit((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height);
    if (h === 'shades') { R.move('shades'); return; }
    if (h === 'nose') { R.express('laugh'); R.move('nod'); return; }
    if (h === 'cheek') { R.express('shy'); return; }
    // anywhere else: a different reaction each time
    const seq: [Face, 'nod' | 'shake' | 'talk' | 'groove' | 'peek'][] = [['laugh', 'talk'], ['wink', 'nod'], ['surprised', 'shake'], ['smile', 'groove'], ['skeptical', 'talk'], ['laugh', 'peek']];
    const [f, m] = seq[taps.current++ % seq.length]; R.express(f); R.move(m);
  };
  const hover = (on: boolean) => { const R = rig.current; if (!R) return; if (on) { R.express('smile'); R.move('nod'); } };

  return (
    <div className={`char${on ? ' is-on' : ''}${front ? ' is-front' : ''}`} ref={root} style={{ width: BOX, height: BOX }}>
      {none ? <img className="char__art" src="/assets/avatar/shailja.webp" alt="" draggable={false} /> : <canvas className="char__art" ref={cv} />}
      <button type="button" className="char__hit" onClick={tap} onPointerEnter={() => hover(true)} onFocus={() => hover(true)} aria-label={story.hearts} />
    </div>
  );
}

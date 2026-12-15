/* Shailja, travelling with you (0134). One live portrait pin (the owner's character rig in a round glass
 * frame, with a little point under it) fixed over the home page:
 *  - in the journey she walks the trail: Journey.tsx sets the screen point she stands on each frame;
 *  - after it, she docks at the lower right and follows the sections, saying each one's line as you reach it
 *    (content.ts → story) and changing expression.
 * She watches the pointer, and reacts when tapped (sunglasses, nose, cheek, hair, shirt). Her speech
 * shows in a bubble beside her for a few seconds after she speaks. Transforms only; the canvas is a fixed
 * size so the rig never re-allocates while she moves. Reduced motion: she jumps instead of gliding, and
 * the rig is calm. No WebGL2: her picture, as shared, in the frame. */
import { useEffect, useRef, useState } from 'react';
import { story } from '../content';
import { companion, type Face } from '../lib/companion';
import { gsap, intro, reducedMotion } from '../lib/scroll';
import { startRig, type Rig } from '../lib/rig';

const SECTIONS: { id: string; say: string; face: Face }[] = [
  { id: 'work', say: story.work[0], face: 'smile' },
  { id: 'experience', say: story.experience[0], face: 'thinking' },
  { id: 'about', say: story.about[1], face: 'wink' },
  { id: 'connect', say: story.connect[0], face: 'laugh' },
];

export default function Companion() {
  const root = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const rig = useRef<Rig | null>(null);
  const [none, setNone] = useState(false);
  const [say, setSay] = useState('');
  const [shown, setShown] = useState(false);
  const [talking, setTalking] = useState(false);

  // acting (0137): her resting face comes from what she last said; short reactions return to it.
  // Reduced motion: no rig moves at all, only expressions.
  const rm = useRef(reducedMotion());
  const base = useRef<Face>('smile');
  const back = useRef<ReturnType<typeof setTimeout>>();
  const act = (m: 'talk' | 'shades' | 'groove' | 'nod' | 'shake' | 'peek') => { if (!rm.current) rig.current?.move(m); };
  const react = (f: Face, ms: number) => {
    const R = rig.current; if (!R) return;
    clearTimeout(back.current); R.express(f);
    back.current = setTimeout(() => rig.current?.express(base.current), ms);
  };

  // the rig; she peeks up as the hero opens
  useEffect(() => {
    let on = true;
    startRig(cv.current!, rm.current).then(r => { if (!on) { r?.destroy(); return; } if (!r) { setNone(true); return; } rig.current = r; r.express(base.current); });
    intro.then(() => { if (on) { setShown(true); setTimeout(() => act('peek'), 400); } });
    return () => { on = false; clearTimeout(back.current); rig.current?.destroy(); rig.current = null; };
  }, []);

  // her words: the face first, then she talks; a small nod as she finishes
  useEffect(() => {
    let hide = 0, nod = 0;
    const off = companion.on(({ say, face }) => {
      base.current = face; clearTimeout(back.current);
      setSay(say); setTalking(true); rig.current?.express(face); act('talk');
      const ms = 2600 + say.length * 45;
      clearTimeout(hide); clearTimeout(nod);
      nod = window.setTimeout(() => act('nod'), Math.min(ms - 600, 1800));
      hide = window.setTimeout(() => setTalking(false), ms);
    });
    return () => { off(); clearTimeout(hide); clearTimeout(nod); };
  }, []);

  // where she goes: the journey's point, or docked; and the sections' lines once docked
  useEffect(() => {
    const el = root.current!, calm = rm.current;
    const pos = { x: innerWidth - 90, y: innerHeight - 90 };
    let first = true, last = performance.now(), step = 0, vx = 0, vy = 0;
    const tick = () => {
      const now = performance.now(), dt = Math.min(64, now - last) / 16.667; last = now;
      const narrow = innerWidth < 760, size = narrow ? 76 : 104;
      const lead = companion.lead;
      const tx = lead ? lead.x : innerWidth - size / 2 - (narrow ? 14 : 30);
      const ty = lead ? Math.min(lead.y, innerHeight - (narrow ? 120 : 60)) - size - 10 : innerHeight - size - (narrow ? 22 : 34);
      const k0 = first || calm ? 1 : lead ? 0.3 : 0.1, k = 1 - Math.pow(1 - k0, dt);
      first = false;
      const dx = (tx - pos.x) * k, dy = (ty - pos.y) * k;
      pos.x += dx; pos.y += dy;
      // walking: a little bounce in her step and a lean the way she goes, only while she is moving
      const sp = Math.hypot(dx, dy) / dt;
      vx += (dx / dt - vx) * 0.2; vy += (dy / dt - vy) * 0.2;
      step += Math.min(sp, 6) * 0.09 * dt;
      const moving = !calm && sp > 0.4;
      const hop = moving ? -Math.abs(Math.sin(step)) * Math.min(6, sp * 1.5) : 0;
      const lean = moving ? Math.max(-7, Math.min(7, vx * 1.2)) : 0;
      el.style.transform = `translate3d(${(pos.x - size / 2).toFixed(1)}px, ${(pos.y + hop).toFixed(1)}px, 0) rotate(${lean.toFixed(2)}deg)`;
      el.classList.toggle('is-docked', !lead);
      // while she climbs she looks where she is going; otherwise at your pointer
      if (moving && rig.current && px < 0) rig.current.lookAt(c1(vx * 0.4), c1(vy * 0.4));
    };
    gsap.ticker.add(tick);
    const io = new IntersectionObserver(es => {
      es.forEach(e => {
        if (!e.isIntersecting || companion.lead) return;
        const s = SECTIONS.find(x => x.id === e.target.id); if (s) companion.tell(s.say, s.face);
      });
    }, { rootMargin: '-40% 0px -50% 0px' });
    const watch = () => SECTIONS.forEach(s => { const t = document.getElementById(s.id); if (t) io.observe(t); });
    watch(); const again = setTimeout(watch, 800);
    // she watches the pointer, and looks back at you when it leaves the window
    let px = -1, py = -1, lastAct = performance.now(), asleep = false;
    const c1 = (v: number) => Math.max(-1, Math.min(1, v));
    const wake = () => { lastAct = performance.now(); if (asleep) { asleep = false; react('surprised', 700); } };
    const move = (e: PointerEvent) => {
      px = e.clientX; py = e.clientY; wake();
      const b = el.getBoundingClientRect(); if (!rig.current) return;
      rig.current.lookAt(c1((px - (b.left + b.width / 2)) / (innerWidth * 0.35)), c1((py - (b.top + b.height / 2)) / (innerHeight * 0.35)));
    };
    const leave = (e: PointerEvent) => { if (!e.relatedTarget) { px = py = -1; rig.current?.lookAt(0, 0); } };
    addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerout', leave);
    addEventListener('scroll', wake, { passive: true });
    addEventListener('keydown', wake);
    // left alone for 25s she dozes off; the next movement wakes her with a start
    const idle = setInterval(() => {
      if (!rig.current || asleep || document.hidden) return;
      if (performance.now() - lastAct > 25000) { asleep = true; clearTimeout(back.current); rig.current.express('sleepy'); }
    }, 1000);
    return () => { gsap.ticker.remove(tick); io.disconnect(); clearTimeout(again); clearInterval(idle); removeEventListener('pointermove', move); document.removeEventListener('pointerout', leave); removeEventListener('scroll', wake); removeEventListener('keydown', wake); };
  }, []);

  // taps: a short reaction on the part you touched, then back to her resting face
  const tap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const R = rig.current; if (!R) return;
    if (e.detail === 0) { react('wink', 1500); act('nod'); return; }                 // keyboard
    const c = cv.current!.getBoundingClientRect();
    const h = R.hit((e.clientX - c.left) / c.width, (e.clientY - c.top) / c.height);
    if (h === 'shades') act('shades');
    else if (h === 'hair') act('shake');
    else if (h === 'nose') react('surprised', 1500);
    else if (h === 'cheek') react('shy', 1500);
    else if (h === 'shirt') { react('laugh', 1500); act('groove'); }
    else { react('wink', 1500); act('nod'); }
  };

  return (
    <div className={`buddy${shown ? ' is-shown' : ''}${talking ? ' is-talking' : ''}`} ref={root}>
      <p className="buddy__say" aria-live="polite">{say}</p>
      <button type="button" className="buddy__pin" onClick={tap} aria-label={story.hearts}>
        <span className="buddy__frame">
          {none ? <img src="/assets/avatar/shailja.webp" alt="" draggable={false} /> : <canvas ref={cv} />}
        </span>
        <span className="buddy__tip" aria-hidden="true" />
      </button>
    </div>
  );
}

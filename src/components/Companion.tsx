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

  // the rig
  useEffect(() => {
    let on = true;
    startRig(cv.current!, reducedMotion()).then(r => { if (!on) { r?.destroy(); return; } if (!r) { setNone(true); return; } rig.current = r; r.express('smile'); });
    intro.then(() => { if (on) { setShown(true); setTimeout(() => rig.current?.move('peek'), 400); } });
    return () => { on = false; rig.current?.destroy(); rig.current = null; };
  }, []);

  // her words
  useEffect(() => {
    let hide = 0;
    const off = companion.on(({ say, face }) => {
      setSay(say); setTalking(true); rig.current?.express(face); rig.current?.move('talk');
      clearTimeout(hide); hide = window.setTimeout(() => setTalking(false), 2600 + say.length * 45);
    });
    return () => { off(); clearTimeout(hide); };
  }, []);

  // where she goes: the journey's point, or docked; and the sections' lines once docked
  useEffect(() => {
    const el = root.current!, rm = reducedMotion();
    const pos = { x: innerWidth - 90, y: innerHeight - 90 };
    let first = true;
    const tick = () => {
      const narrow = innerWidth < 760, size = narrow ? 76 : 104;
      const lead = companion.lead;
      const tx = lead ? lead.x : innerWidth - size / 2 - (narrow ? 14 : 30);
      const ty = lead ? Math.min(lead.y, innerHeight - (narrow ? 120 : 60)) - size - 10 : innerHeight - size - (narrow ? 22 : 34);
      const k = first || rm ? 1 : lead ? 0.35 : 0.12;
      first = false;
      pos.x += (tx - pos.x) * k; pos.y += (ty - pos.y) * k;
      el.style.transform = `translate3d(${(pos.x - size / 2).toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
      el.classList.toggle('is-docked', !lead);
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
    // she watches the pointer
    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect(); if (!rig.current) return;
      rig.current.lookAt((e.clientX - (b.left + b.width / 2)) / (innerWidth * 0.35), (e.clientY - (b.top + b.height / 2)) / (innerHeight * 0.35));
    };
    addEventListener('pointermove', move, { passive: true });
    return () => { gsap.ticker.remove(tick); io.disconnect(); clearTimeout(again); removeEventListener('pointermove', move); };
  }, []);

  const tap = (e: React.MouseEvent<HTMLButtonElement>) => {
    const R = rig.current; companion.tell(story.hearts, 'surprised'); if (!R) return;
    // the frame shows her face and shoulders: map the tap back onto the whole picture
    const b = e.currentTarget.getBoundingClientRect(), c = cv.current!.getBoundingClientRect();
    const h = R.hit((e.clientX - c.left) / c.width, (e.clientY - c.top) / c.height); void b;
    if (h === 'shades') R.move('shades'); else if (h === 'nose') { R.express('laugh'); R.move('nod'); } else if (h === 'cheek') R.express('shy');
    else if (h === 'hair') R.move('shake'); else if (h === 'shirt') R.move('groove'); else R.move('nod');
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

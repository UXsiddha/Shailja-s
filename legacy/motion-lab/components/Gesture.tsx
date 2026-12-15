import { useLayoutEffect, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useTransform, type MotionValue, type PanInfo, type Transition, type ValueAnimationTransition } from 'framer-motion';
import { process } from '../../content';
import { useT } from './speed';

/* 04 — Gesture and physics.
 * Left: a stack of cards (my process steps). Throw the top card; past a distance or speed
 * it flies off and tucks in at the back, otherwise it springs home.
 * Right: a puck with momentum that snaps to the nearest dock it would have coasted to. */

/** spring a single motion value (framer's value overload wants its own transition type) */
const to = (mv: MotionValue<number>, v: number, t: Transition, onComplete?: () => void) => animate(mv, v, { ...(t as ValueAnimationTransition<number>), onComplete });

const TONES = ['#E3DEF6', '#FCE1CF', '#DCEBD3', '#D7E6F4'];

function Deck() {
  const { sp } = useT();
  const [order, setOrder] = useState(() => process.steps.map((_, i) => i));
  const x = useMotionValue(0);
  const rot = useTransform(x, [-220, 0, 220], [-14, 0, 14]);
  const send = (dir: number) => {
    to(x, dir * 420, sp(0.35, 0), () => { setOrder(o => [...o.slice(1), o[0]]); x.set(0); });
  };
  const end = (_: unknown, i: PanInfo) => {
    if (Math.abs(i.offset.x) > 110 || Math.abs(i.velocity.x) > 600) send(Math.sign(i.offset.x || i.velocity.x));
    else to(x, 0, sp(0.45, 0.35));
  };
  return (
    <div className="deck">
      <div className="deck__stack">
        {order.slice().reverse().map((idx, k, arr) => {
          const depth = arr.length - 1 - k; const top = depth === 0; const s = process.steps[idx];
          return (
            <motion.div key={idx} className={`deck__card${top ? ' is-top' : ''}`} style={{ background: TONES[idx % TONES.length], zIndex: 10 - depth, ...(top ? { x, rotate: rot } : {}) }}
              animate={{ y: depth * 10, scale: 1 - depth * 0.05 }} transition={sp(0.45, 0.2)}
              drag={top ? 'x' : false} dragElastic={0.9} dragConstraints={{ left: 0, right: 0 }} onDragEnd={top ? end : undefined}>
              <span className="mono">{String(idx + 1).padStart(2, '0')}</span>
              <b>{s.title}</b>
              <span>{s.body}</span>
            </motion.div>
          );
        })}
      </div>
      <button type="button" className="mx-ctl" onClick={() => send(1)}>Next card</button>
    </div>
  );
}

function Docks() {
  const { sp } = useT();
  const area = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const [at, setAt] = useState(0); const atRef = useRef(0);
  const docks = () => { const r = area.current!.getBoundingClientRect(); return [[0.2, 0.3], [0.78, 0.26], [0.5, 0.78]].map(([a, b]) => [a * r.width, b * r.height]); };
  const goTo = (i: number) => { const [dx, dy] = docks()[i]; setAt(i); atRef.current = i; to(x, dx - 32, sp(0.6, 0.3)); to(y, dy - 32, sp(0.6, 0.3)); };
  // start docked at the first dock, and stay docked if the preview resizes
  useLayoutEffect(() => {
    const place = () => { const [dx, dy] = docks()[atRef.current]; x.set(dx - 32); y.set(dy - 32); };
    place(); const ro = new ResizeObserver(place); ro.observe(area.current!); return () => ro.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const end = (_: unknown, i: PanInfo) => {
    // where would it coast to? project the throw, then settle at the nearest dock
    const px = x.get() + 32 + i.velocity.x * 0.18, py = y.get() + 32 + i.velocity.y * 0.18;
    const d = docks().map(([dx, dy]) => Math.hypot(dx - px, dy - py));
    goTo(d.indexOf(Math.min(...d)));
  };
  return (
    <div ref={area} className="docks">
      {[0, 1, 2].map(i => <span key={i} className={`docks__dock docks__dock--${i}${at === i ? ' is-on' : ''}`} aria-hidden="true" />)}
      <motion.button type="button" className="puck" aria-label={`Puck, docked at ${at + 1} of 3. Use arrow keys to move it`}
        style={{ x, y }} drag dragMomentum={false} dragConstraints={area} dragElastic={0.15} onDragEnd={end}
        onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); goTo((at + 1) % 3); } if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); goTo((at + 2) % 3); } }}
      />
      <p className="docks__cap mono">throw it — it snaps where it would have landed</p>
    </div>
  );
}

export default function Gesture({ resetKey }: { resetKey: number }) {
  return <div className="mx-gesture" key={resetKey}><Deck /><Docks /></div>;
}

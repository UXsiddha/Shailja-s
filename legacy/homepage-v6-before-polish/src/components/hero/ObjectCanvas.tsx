import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { animate, motion, useMotionValue, useSpring, useTransform, useVelocity, type MotionValue } from 'framer-motion';
import { prefersReducedMotion } from '../../lib/spring';
import { useStore } from '../../lib/store';

/* ObjectCanvas — the "table" the personal objects sit on.
 *
 * Every object is a <HeroObject>, a stack of independent layers so the motions never fight:
 *   .ho            placement: --x / --y (centre, % of its zone), --s scale, --r rotation, z-index.
 *                  Authored at a 1440×900 reference and scaled by --k (set from the stage size).
 *   .ho__scroll    scroll: drifts outward along its own vector and fades as the hero leaves.
 *   .ho__drag      drag-to-rearrange (fine pointers only, so touch scrolling stays natural).
 *   .ho__enter     entrance: each object falls, slides or drifts in on a spring (overshoot on position + angle).
 *   .ho__idle      ambient motion: HeroSection's idle controller sets data-idle on one object at a time.
 *   .ho__tilt      3D parallax: tilts and shifts with the pointer by the object's depth.
 * Positions per breakpoint live in styles/hero.css. */

type Ctx = {
  stage: RefObject<HTMLElement>;
  progress: MotionValue<number>;
  mx: MotionValue<number>;
  my: MotionValue<number>;
  fine: boolean;
  reduced: boolean;
  /** mobile: the hero is taller than the screen, so objects stay put while it scrolls */
  compact: boolean;
  register: (reset: () => void, moved: () => boolean) => () => void;
  onMoved: () => void;
  front: () => number;
};
const CanvasCtx = createContext<Ctx | null>(null);
const useCanvas = () => useContext(CanvasCtx)!;

function useMedia(q: string) {
  const [m, setM] = useState(() => typeof matchMedia !== 'undefined' && matchMedia(q).matches);
  useEffect(() => { const mq = matchMedia(q); const on = () => setM(mq.matches); mq.addEventListener('change', on); return () => mq.removeEventListener('change', on); }, [q]);
  return m;
}

export function ObjectCanvas({ stage, progress, children }: { stage: RefObject<HTMLElement>; progress: MotionValue<number>; children: ReactNode }) {
  const fine = useMedia('(hover: hover) and (pointer: fine)');
  const compact = useMedia('(max-width: 760px)');
  const [reduced] = useState(prefersReducedMotion);
  const rawX = useMotionValue(0), rawY = useMotionValue(0);
  const mx = useSpring(rawX, { stiffness: 60, damping: 18, mass: 0.8 });
  const my = useSpring(rawY, { stiffness: 60, damping: 18, mass: 0.8 });
  const items = useRef(new Set<{ reset: () => void; moved: () => boolean }>());
  const [moved, setMoved] = useState(false);
  const z = useRef(20);

  // --k: one scale for the whole composition, from the tighter of width / height
  useEffect(() => {
    const el = stage.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width: w, height: h } = e.contentRect;
      const k = w <= 760 ? Math.min(w / 640, h / 1500) : w <= 1100 && h > w ? Math.min(w / 1000, h / 1000) : Math.min(w / 1440, h / 900);
      el.style.setProperty('--k', Math.max(0.42, Math.min(k, 1.45)).toFixed(4));
    });
    ro.observe(el); return () => ro.disconnect();
  }, [stage]);

  // pointer → normalised -1..1 across the stage
  useEffect(() => {
    const el = stage.current; if (!el || !fine || reduced) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      rawX.set(((e.clientX - r.left) / r.width) * 2 - 1);
      rawY.set(((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const leave = () => { rawX.set(0); rawY.set(0); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, [stage, fine, reduced, rawX, rawY]);

  const register = useCallback((reset: () => void, isMoved: () => boolean) => {
    const it = { reset, moved: isMoved }; items.current.add(it);
    return () => { items.current.delete(it); };
  }, []);
  const tidy = () => { items.current.forEach(i => i.reset()); setMoved(false); };
  const ctx = useMemo<Ctx>(() => ({
    stage, progress, mx, my, fine, reduced, compact, register,
    onMoved: () => setMoved(true),
    front: () => ++z.current,
  }), [stage, progress, mx, my, fine, reduced, compact, register]);

  return (
    <CanvasCtx.Provider value={ctx}>
      {children}
      {fine && (
        <motion.button type="button" className="tidy mono" onClick={tidy}
          initial={false} animate={{ opacity: moved ? 1 : 0, y: moved ? 0 : 8, pointerEvents: moved ? 'auto' : 'none' }}
          transition={{ duration: 0.3 }} aria-hidden={!moved} tabIndex={moved ? 0 : -1}>
          ↺ Tidy up
        </motion.button>
      )}
    </CanvasCtx.Provider>
  );
}

/** One zone of the canvas. Desktop/tablet: both zones overlay the stage. Mobile: "above" sits over the introduction, "below" under it. */
export function Zone({ name, children }: { name: 'above' | 'below'; children: ReactNode }) {
  return <div className={`oc oc--${name}`}>{children}</div>;
}

type ObjProps = {
  id: string;
  /** reveal order */
  order: number;
  /** 0.3 (far) … 1.4 (near): how strongly it follows the pointer */
  depth?: number;
  /** where it drifts as the hero scrolls away, in reference px */
  drift?: [number, number];
  spin?: number;
  draggable?: boolean;
  /** entrance: which way it drops in */
  from?: 'top' | 'left' | 'right' | 'bottom';
  children: ReactNode;
  className?: string;
};

export function HeroObject({ id, order, depth = 1, drift = [0, -120], spin = 0, draggable = true, from = 'top', children, className = '' }: ObjProps) {
  const ready = useStore(st => st.introDone);
  const { stage, progress, mx, my, fine, reduced, compact, register, onMoved, front } = useCanvas();
  const still = reduced || compact;
  // scroll layer
  const sx = useTransform(progress, [0, 1], [0, still ? 0 : drift[0]]);
  const sy = useTransform(progress, [0, 1], [0, still ? 0 : drift[1]]);
  const sr = useTransform(progress, [0, 1], [0, still ? 0 : spin]);
  const so = useTransform(progress, [0, 0.45, 0.85], still ? [1, 1, 1] : [1, 1, 0]);
  // pointer layer (3D)
  const tx = useTransform(mx, v => v * 14 * depth);
  const ty = useTransform(my, v => v * 10 * depth);
  const rY = useTransform(mx, v => v * 9 * depth);
  const rX = useTransform(my, v => v * -7 * depth);
  // drag layer
  const dx = useMotionValue(0), dy = useMotionValue(0);
  // a dragged object leans into its motion and springs upright when it stops
  const vx = useVelocity(dx);
  const lean = useSpring(useTransform(vx, [-1600, 1600], [-14, 14], { clamp: true }), { stiffness: 260, damping: 20 });
  const root = useRef<HTMLDivElement>(null);
  const [z, setZ] = useState<number | undefined>();
  // the introduction is protected: an object that comes to rest over it is nudged out along the shortest way
  const keepClear = () => {
    const body = root.current?.querySelector('.ho__enter')?.getBoundingClientRect();
    const text = document.querySelector('.intro__inner')?.getBoundingClientRect();
    if (!body || !text) return;
    const m = 16;
    const L = body.right - (text.left - m), R = (text.right + m) - body.left, T = body.bottom - (text.top - m), B = (text.bottom + m) - body.top;
    if (L <= 0 || R <= 0 || T <= 0 || B <= 0) return;
    const k = parseFloat(getComputedStyle(root.current!).getPropertyValue('--k')) || 1;
    const sc = k * (parseFloat(getComputedStyle(root.current!).getPropertyValue('--s')) || 1);   // drag runs in the object's scaled space
    const min = Math.min(L, R, T, B), spring = { type: 'spring', duration: 0.6, bounce: 0.35 } as const;
    if (min === L) animate(dx, dx.get() - L / sc, spring); else if (min === R) animate(dx, dx.get() + R / sc, spring);
    else if (min === T) animate(dy, dy.get() - T / sc, spring); else animate(dy, dy.get() + B / sc, spring);
  };
  const dragged = useRef(false);
  useEffect(() => register(
    () => { animate(dx, 0, { type: 'spring', stiffness: 160, damping: 22 }); animate(dy, 0, { type: 'spring', stiffness: 160, damping: 22 }); },
    () => dx.get() !== 0 || dy.get() !== 0,
  ), [register, dx, dy]);

  // falls from above, slides in from a side, or drifts up — then settles with a little overshoot
  const enter = {
    top: { y: -150, rotateZ: -12 },
    left: { x: -120, rotateZ: -10 },
    right: { x: 120, rotateZ: 10 },
    bottom: { y: 110, rotateZ: 7 },
  }[from];
  const bounce = { top: 0.38, left: 0.22, right: 0.22, bottom: 0.18 }[from];
  // most objects arrive once the statement is complete; Rio comes with the hello, the plane with "I turn"
  const at = ({ rio: 0.45, flight: 0.8 } as Record<string, number>)[id] ?? 1.55 + order * 0.12;
  const canDrag = draggable && fine && !reduced;

  return (
    <div ref={root} className={`ho ho--${id} ${className}`} style={z ? { zIndex: z } : undefined} data-obj={id}>
      <motion.div className="ho__scroll" style={{ x: sx, y: sy, rotate: sr, opacity: so }}>
        <motion.div
          className={`ho__drag${canDrag ? ' is-draggable' : ''}`}
          style={{ x: dx, y: dy, rotate: lean }}
          drag={canDrag}
          dragConstraints={stage}
          dragMomentum
          dragElastic={0.12}
          dragTransition={{ power: 0.18, timeConstant: 220 }}
          whileDrag={{ scale: 1.04 }}
          onDragStart={() => { dragged.current = true; setZ(front()); root.current?.setAttribute('data-busy', ''); }}
          onDragEnd={() => { onMoved(); setTimeout(() => { dragged.current = false; }, 60); }}
          onDragTransitionEnd={() => { keepClear(); setTimeout(() => root.current?.removeAttribute('data-busy'), 1500); }}
          onClickCapture={e => { if (dragged.current) { e.stopPropagation(); e.preventDefault(); } }}
        >
          <motion.div
            className="ho__enter"
            style={{ transformPerspective: 900 }}
            initial={reduced ? { opacity: 0 } : { opacity: 0, ...enter }}
            animate={ready ? { opacity: 1, x: 0, y: 0, rotateZ: 0 } : undefined}
            transition={reduced ? { duration: 0.4, delay: 0.3 + order * 0.05 } : { type: 'spring', duration: 1.05, bounce, delay: at, opacity: { duration: 0.35, delay: at } }}
          >
            <div className="ho__idle">
              <motion.div className="ho__tilt" style={reduced ? undefined : { x: tx, y: ty, rotateX: rX, rotateY: rY, transformPerspective: 1100 }}>
                {children}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/** Pointer parallax for non-object layers (the introduction moves against the objects). */
export function useCounterParallax(strength = 8) {
  const { mx, my } = useCanvas();
  return { x: useTransform(mx, v => v * -strength), y: useTransform(my, v => v * -strength * 0.6) };
}

import { useRef, useState } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useT } from './speed';

/* 05 — Spatial motion without WebGL: a card that tilts toward the pointer (or finger),
 * layers that sit at different depths and separate on hover, and a light that follows. */

export default function Spatial() {
  const { speed } = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [lifted, setLifted] = useState(false);
  const px = useMotionValue(0.5), py = useMotionValue(0.5);
  const cfg = { stiffness: 170 * speed * speed, damping: 20 * speed };
  const sx = useSpring(px, cfg), sy = useSpring(py, cfg);
  const rotY = useTransform(sx, [0, 1], [-14, 14]), rotX = useTransform(sy, [0, 1], [12, -12]);
  const lx = useTransform(sx, v => `${v * 100}%`), ly = useTransform(sy, v => `${v * 100}%`);
  const light = useMotionTemplate`radial-gradient(420px circle at ${lx} ${ly}, rgba(255,255,255,.55), transparent 55%)`;
  const shadowX = useTransform(sx, [0, 1], [24, -24]);
  const shadow = useMotionTemplate`${shadowX}px 40px 60px -30px rgba(30,29,43,.45)`;
  const move = (e: React.PointerEvent) => { const r = ref.current!.getBoundingClientRect(); px.set((e.clientX - r.left) / r.width); py.set((e.clientY - r.top) / r.height); };
  const rest = () => { px.set(0.5); py.set(0.5); setLifted(false); };
  const z = (n: number) => ({ transform: `translateZ(${(lifted ? n * 1.7 : n)}px)`, transition: `transform ${0.35 / speed}s cubic-bezier(.22,1,.36,1)` });

  return (
    <div className="sp" onPointerMove={move} onPointerEnter={() => setLifted(true)} onPointerLeave={rest}
      onPointerDown={e => { setLifted(true); move(e); }} onPointerUp={e => { if (e.pointerType !== 'mouse') rest(); }}>
      <motion.div ref={ref} className="sp__card" style={{ rotateX: rotX, rotateY: rotY, boxShadow: shadow }}
        tabIndex={0} role="img" aria-label="A layered card that tilts toward the pointer"
        onFocus={() => setLifted(true)} onBlur={rest}>
        <span className="sp__layer sp__sky" style={z(0)} />
        <span className="sp__layer sp__sun" style={z(14)} />
        <span className="sp__layer sp__hill sp__hill--b" style={z(26)} />
        <span className="sp__layer sp__hill sp__hill--f" style={z(40)} />
        <span className="sp__layer sp__label" style={z(56)}><b>Depth</b><span className="mono">5 layers · 0–56px</span></span>
        <motion.span className="sp__light" style={{ background: light, opacity: lifted ? 1 : 0 }} />
      </motion.div>
      <p className="sp__cap mono">{lifted ? 'layers spread apart on hover' : 'move over the card — or drag a finger'}</p>
    </div>
  );
}

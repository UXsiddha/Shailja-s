import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { useT } from './speed';

/* 01 — Micro-interactions: four small controls, each showing one kind of feedback. */

function Press() {
  const { sp } = useT();
  const [n, setN] = useState(0);
  return (
    <div className="mi mi--press">
      <motion.button type="button" className="key" whileTap={{ y: 4, boxShadow: '0 1px 0 var(--key-edge), 0 2px 6px -2px rgba(30,29,43,.25)' }}
        transition={sp(0.2, 0.35)} onClick={() => setN(v => v + 1)}>
        Press me
      </motion.button>
      <p className="mi__cap mono" aria-live="polite">{n === 0 ? 'travel 4px · 200ms spring' : `pressed ${n}×`}</p>
    </div>
  );
}

function Toggle() {
  const { sp, tw } = useT();
  const [on, setOn] = useState(false);
  return (
    <div className="mi mi--toggle">
      <button type="button" role="switch" aria-checked={on} aria-label="Notifications" className={`sw${on ? ' is-on' : ''}`} onClick={() => setOn(v => !v)}>
        <motion.span className="sw__track" animate={{ backgroundColor: on ? '#4D53C4' : '#D6D3E4' }} transition={tw(0.25)} />
        <motion.span className="sw__knob" layout transition={sp(0.35, 0.3)}>
          <motion.span className="sw__dot" animate={{ scale: on ? 1 : 0.4, opacity: on ? 1 : 0 }} transition={tw(0.2)} />
        </motion.span>
      </button>
      <p className="mi__cap mono">{on ? 'on — knob springs, track fades' : 'off'}</p>
    </div>
  );
}

function Magnetic() {
  const { speed } = useT();
  const area = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0), y = useMotionValue(0);
  const cfg = { stiffness: 220 * speed * speed, damping: 18 * speed };
  const sx = useSpring(x, cfg), sy = useSpring(y, cfg);
  const lx = useTransform(sx, v => v * 0.45), ly = useTransform(sy, v => v * 0.45);   // the label follows further
  const pull = (e: React.PointerEvent) => {
    const r = area.current!.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    x.set(dx * 0.35); y.set(dy * 0.35);
  };
  const rest = () => { x.set(0); y.set(0); };
  return (
    <div ref={area} className="mi mi--mag" onPointerMove={pull} onPointerLeave={rest} onPointerUp={e => { if (e.pointerType !== 'mouse') rest(); }}>
      <motion.button type="button" className="mag" style={{ x: sx, y: sy }} onFocus={() => { x.set(0); y.set(-6); }} onBlur={rest}>
        <motion.span style={{ x: lx, y: ly, display: 'inline-block' }}>Magnetic</motion.span>
      </motion.button>
      <p className="mi__cap mono">pulled toward the pointer · drag a finger on touch</p>
    </div>
  );
}

function Icons() {
  const { tw, sp, ms } = useT();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const bar = (r: number, yy: number) => ({ rotate: open ? r : 0, y: open ? yy : 0 });
  return (
    <div className="mi mi--icons">
      <button type="button" className="icbtn" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(v => !v)}>
        <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
          <motion.line x1="4" x2="20" y1="7" y2="7" initial={false} animate={bar(45, 5)} transition={sp(0.3, 0.2)} style={{ originX: '12px', originY: '7px' }} />
          <motion.line x1="4" x2="20" y1="12" y2="12" initial={false} animate={{ opacity: open ? 0 : 1, scaleX: open ? 0.2 : 1 }} transition={tw(0.15)} />
          <motion.line x1="4" x2="20" y1="17" y2="17" initial={false} animate={bar(-45, -5)} transition={sp(0.3, 0.2)} style={{ originX: '12px', originY: '17px' }} />
        </svg>
      </button>
      <button type="button" className="icbtn" aria-label={copied ? 'Copied' : 'Copy link'} onClick={() => { setCopied(true); setTimeout(() => setCopied(false), ms(1.4)); }}>
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={copied ? 'y' : 'n'} initial={{ scale: 0.4, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.4, opacity: 0, rotate: 30 }} transition={sp(0.3, 0.35)} style={{ display: 'grid' }}>
            {copied ? <Check size={20} /> : <Copy size={20} />}
          </motion.span>
        </AnimatePresence>
      </button>
      <p className="mi__cap mono">state, not swap: lines rotate · icons cross</p>
    </div>
  );
}

export default function Micro() {
  return <div className="mx-micro"><Press /><Toggle /><Magnetic /><Icons /></div>;
}

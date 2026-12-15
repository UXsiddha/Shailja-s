import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pause, Play, Plus, X } from 'lucide-react';
import { useT } from './speed';

/* 06 — Feedback and states: a button that becomes its own loader, progress and success;
 * toasts that stack and leave; and a list that moves from empty to filled. */

type Phase = 'idle' | 'loading' | 'progress' | 'done';

function Send() {
  const { tw, sp, ms } = useT();
  const [phase, setPhase] = useState<Phase>('idle');
  const [p, setP] = useState(0); const [paused, setPaused] = useState(false);
  const raf = useRef(0); const last = useRef(0);
  useEffect(() => {
    if (phase === 'loading') { const t = setTimeout(() => setPhase('progress'), ms(0.7)); return () => clearTimeout(t); }
    if (phase === 'done') { const t = setTimeout(() => { setPhase('idle'); setP(0); }, ms(1.8)); return () => clearTimeout(t); }
    if (phase !== 'progress' || paused) return;
    last.current = performance.now();
    const step = (now: number) => {
      const dt = now - last.current; last.current = now;
      setP(v => { const n = Math.min(1, v + dt / ms(1.8)); if (n >= 1) setPhase('done'); return n; });
      raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [phase, paused, ms]);
  const label = { idle: 'Upload file', loading: 'Preparing…', progress: `Uploading ${Math.round(p * 100)}%`, done: 'Uploaded' }[phase];
  return (
    <div className="fb fb--send">
      <motion.button type="button" className={`up up--${phase}`} onClick={() => phase === 'idle' && setPhase('loading')} aria-live="polite" aria-label={label}
        layout transition={sp(0.4, 0.15)}>
        <AnimatePresence mode="popLayout" initial={false}>
          {phase === 'idle' && <motion.span key="i" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={tw(0.2)}>Upload file</motion.span>}
          {phase === 'loading' && <motion.span key="l" className="up__spin" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, rotate: 360 }} exit={{ opacity: 0 }} transition={{ rotate: { repeat: Infinity, ease: 'linear', duration: 0.8 }, default: tw(0.2) }} />}
          {phase === 'progress' && <motion.span key="p" className="up__pct mono" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={tw(0.15)}>{Math.round(p * 100)}%</motion.span>}
          {phase === 'done' && (
            <motion.svg key="d" viewBox="0 0 24 24" width="22" height="22" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={sp(0.35, 0.4)}>
              <motion.path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={tw(0.35, { delay: 0.05 })} />
            </motion.svg>
          )}
        </AnimatePresence>
        {phase === 'progress' && <span className="up__fill" style={{ transform: `scaleX(${p})` }} aria-hidden="true" />}
      </motion.button>
      <div className="fb__row">
        <span className="fb__track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(p * 100)} aria-label="Upload progress"><span style={{ transform: `scaleX(${phase === 'done' ? 1 : p})` }} /></span>
        <button type="button" className="mx-ctl mx-ctl--icon" disabled={phase !== 'progress'} onClick={() => setPaused(v => !v)} aria-label={paused ? 'Resume' : 'Pause'}>{paused ? <Play size={14} /> : <Pause size={14} />}</button>
      </div>
      <p className="fb__cap mono">{label} · idle → loading → progress → success</p>
    </div>
  );
}

function Toasts() {
  const { tw, sp, ms } = useT();
  const [list, setList] = useState<{ id: number; text: string }[]>([]);
  const n = useRef(0);
  const texts = ['Saved to your plans', 'Link copied', 'Note added'];
  const push = () => {
    const id = ++n.current; setList(l => [...l.slice(-2), { id, text: texts[id % texts.length] }]);
    setTimeout(() => setList(l => l.filter(t => t.id !== id)), ms(2.8));
  };
  return (
    <div className="fb fb--toast">
      <button type="button" className="mx-ctl" onClick={push}>Show a toast</button>
      <ol className="toasts" aria-live="polite">
        <AnimatePresence initial={false}>
          {list.map(t => (
            <motion.li key={t.id} layout className="toast" initial={{ opacity: 0, y: 24, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, transition: tw(0.2) }} transition={sp(0.4, 0.2)}
              drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.5} onDragEnd={(_, i) => { if (Math.abs(i.offset.x) > 60) setList(l => l.filter(x => x.id !== t.id)); }}>
              <span>{t.text}</span>
              <button type="button" aria-label="Dismiss" onClick={() => setList(l => l.filter(x => x.id !== t.id))}><X size={14} /></button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ol>
    </div>
  );
}

function EmptyToFilled() {
  const { tw, sp } = useT();
  const [items, setItems] = useState<string[]>([]);
  const pool = ['Sketch the flow', 'Test with five people', 'Simplify again'];
  return (
    <div className="fb fb--list">
      <div className="fb__list">
        <AnimatePresence mode="popLayout" initial={false}>
          {items.length === 0 ? (
            <motion.div key="empty" className="empty" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }} transition={tw(0.3)}>
              <span className="empty__art" aria-hidden="true"><i /><i /><i /></span>
              <p>No tasks yet</p>
            </motion.div>
          ) : items.map(t => (
            <motion.div key={t} layout className="task" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} transition={sp(0.4, 0.2)}>
              <span className="task__dot" aria-hidden="true" />{t}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="fb__row">
        <button type="button" className="mx-ctl" disabled={items.length >= pool.length} onClick={() => setItems(l => [...l, pool[l.length]])}><Plus size={14} /> Add</button>
        <button type="button" className="mx-ctl" disabled={!items.length} onClick={() => setItems([])}>Clear</button>
      </div>
    </div>
  );
}

export default function Feedback({ resetKey }: { resetKey: number }) {
  return <div className="mx-feedback" key={resetKey}><Send /><Toasts /><EmptyToFilled /></div>;
}

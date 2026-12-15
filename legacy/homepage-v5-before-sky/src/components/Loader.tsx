import { useEffect, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { cardImages, person, projects } from '../content';
import { store } from '../lib/store';
import { prefersReducedMotion } from '../lib/spring';

/* Loader — shown on every full page load until the page is actually ready.
 * Progress is real: the web fonts plus every screen the Work panels show, counted as
 * they arrive. It's drawn as the hero's flight route, GWL → ANY: the line fills and a
 * small plane rides its head. At 100% the plane carries on off the route and the paper
 * lifts to uncover the hero, whose entrance starts underneath.
 * Cached visits finish in well under a second; slow ones are capped at 8s.
 * Reduced motion: same loader, no plane travel, a plain fade out.
 * Motion (decision 0041): everything that moves is a transform — the line fills with scaleX, the plane rides
 * a full-width runner translated by the progress, and the sheet lifts away with translateY (the old exit
 * animated a full-screen clip-path, and the old fill/plane animated width/left, which stuttered). */
const EASE = [0.22, 1, 0.36, 1] as const;
const MIN_MS = 800, CAP_MS = 8000;

const assets = () => [...new Set(projects.flatMap(p => { const c = cardImages(p); return [c.main, ...c.layers]; }).filter(Boolean))];

function useLoadProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const list = assets();
    const total = list.length + 1;          // + fonts
    let done = 0, alive = true;
    const tick = () => { done++; if (alive) setP(done / total); };
    (document.fonts?.ready ?? Promise.resolve()).then(tick);
    // decode() so the first scroll into Work doesn't pay for decoding big screenshots
    list.forEach(src => { const im = new Image(); im.src = src; im.decode().catch(() => undefined).then(tick); });
    const cap = setTimeout(() => alive && setP(1), CAP_MS);
    return () => { alive = false; clearTimeout(cap); };
  }, []);
  return p;
}

export default function Loader() {
  const [reduced] = useState(prefersReducedMotion);
  const [phase, setPhase] = useState<'load' | 'leave' | 'gone'>('load');
  const target = useLoadProgress();
  const shown = useMotionValue(0);                       // eased display value 0..1
  const pct = useTransform(shown, v => `${Math.round(v * 100)}`);
  const head = useTransform(shown, v => `${v * 100}%`);   // the runner's translateX (it is as wide as the track)
  const [start] = useState(() => performance.now());
  const [now, setNow] = useState(0);
  useEffect(() => shown.on('change', v => setNow(Math.round(v * 10) * 10)), [shown]);

  useEffect(() => { document.documentElement.classList.add('is-loading'); }, []);

  // ease the visible progress toward the real progress; never faster than MIN_MS overall
  useEffect(() => {
    const elapsed = performance.now() - start;
    const capped = Math.min(target, Math.max(0.15, elapsed / MIN_MS));
    const c = animate(shown, Math.max(shown.get(), target >= 1 ? 1 : capped), { duration: target >= 1 ? Math.max(0.35, (MIN_MS - elapsed) / 1000) : 0.5, ease: EASE });
    c.then(() => { if (target >= 1 && shown.get() >= 0.999) setPhase(ph => ph === 'load' ? 'leave' : ph); });
    return () => c.stop();
  }, [target, shown, start]);

  // release the hero entrance shortly after the loader starts lifting. Not tied to the
  // phase effect's cleanup, so it always fires even if the loader finishes first.
  useEffect(() => {
    if (phase === 'load') return;
    const t = setTimeout(() => store.set({ introDone: true }), phase === 'gone' ? 0 : reduced ? 150 : 300);
    return () => { clearTimeout(t); if (!store.get().introDone) store.set({ introDone: true }); };
  }, [phase, reduced]);

  return (
    <AnimatePresence onExitComplete={() => document.documentElement.classList.remove('is-loading')}>
      {phase !== 'gone' && (
        <motion.div key="loader" className="loader" role="progressbar" aria-label="Loading the portfolio" aria-valuemin={0} aria-valuemax={100} aria-valuenow={now}
          initial={false}
          animate={phase === 'leave' ? (reduced ? { opacity: 0 } : { y: '-104%' }) : { y: '0%', opacity: 1 }}
          transition={reduced ? { duration: 0.3 } : { duration: 0.9, ease: [0.76, 0, 0.24, 1], delay: 0.45 }}
          onAnimationComplete={() => { if (phase === 'leave') setPhase('gone'); }}>
          <span className="loader__edge" aria-hidden="true" />
          <motion.div className="loader__route" animate={{ opacity: phase === 'leave' ? 0 : 1 }} transition={{ duration: 0.35, delay: phase === 'leave' ? 0.2 : 0 }}>
            <span className="loader__code mono">GWL</span>
            <span className="loader__track" aria-hidden="true">
              <motion.span className="loader__fill" style={{ scaleX: shown }} />
              <motion.span className="loader__runner" style={{ x: head }}>
                <motion.span className="loader__plane"
                  animate={phase === 'leave' && !reduced ? { x: 260, y: -40, rotate: -12, opacity: 0 } : {}}
                  transition={{ duration: 0.6, ease: [0.5, 0, 0.75, 0] }}>
                <svg viewBox="0 0 28 16" width="28" height="16" style={{ transform: 'scaleX(-1)' }}><path d="M2 8.5 9 7l6-6h3l-3.5 6.3L23 7c2.6 0 4 .6 4 1.5S25.6 10 23 10l-8.5-.3L18 15h-3l-6-5.5L2 9z" fill="currentColor" /></svg>
                </motion.span>
              </motion.span>
            </span>
            <span className="loader__code mono">ANY</span>
          </motion.div>
          <motion.div className="loader__foot" animate={{ opacity: phase === 'leave' ? 0 : 1 }} transition={{ duration: 0.3 }}>
            <span>{person.name} · {person.role}</span>
            <span className="loader__pct mono"><motion.span>{pct}</motion.span>%</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

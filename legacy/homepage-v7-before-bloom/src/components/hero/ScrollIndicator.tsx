import { motion, useTransform, type MotionValue } from 'framer-motion';
import { goTo } from '../../lib/nav';
import { useStore } from '../../lib/store';

/* "Scroll to explore work" — also a button, for anyone who'd rather click. */
export default function ScrollIndicator({ progress }: { progress: MotionValue<number> }) {
  const opacity = useTransform(progress, [0, 0.18], [1, 0]);
  const ready = useStore(s => s.introDone);
  return (
    <motion.div className="scroll-cue" style={{ opacity }}
      initial={{ y: 16 }} animate={ready ? { y: 0 } : undefined} transition={{ duration: 0.8, delay: 2.3, ease: [0.22, 1, 0.36, 1] }}>
      <motion.button type="button" className="scroll-cue__btn" onClick={() => goTo('work')}
        initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : undefined} transition={{ duration: 0.8, delay: 2.3 }}>
        <span className="mono">Scroll to explore work</span>
        <span className="scroll-cue__arrow" aria-hidden="true">
          <svg viewBox="0 0 16 24" width="14" height="22"><path d="M8 2v18M2 14l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </motion.button>
    </motion.div>
  );
}

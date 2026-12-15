import { motion, useTransform, type MotionValue } from 'framer-motion';
import { person } from '../../content';
import { motionTokens } from '../../lib/tokens';
import { useCounterParallax } from './ObjectCanvas';
import { useStore } from '../../lib/store';

/* The typographic focal point, centred on the canvas. Words rise out of masks on load;
 * on scroll the block lifts away and fades. It stays still while objects are hovered —
 * only a very slight counter-drift with the pointer, so it reads as the anchor. */
export default function HeroIntroduction({ progress }: { progress: MotionValue<number> }) {
  const { greeting, name, line, support } = person.hero;
  const lines = [greeting, ...name];
  const y = useTransform(progress, [0, 0.7], [0, -140]);
  const opacity = useTransform(progress, [0, 0.5], [1, 0]);
  const par = useCounterParallax(4);
  const ready = useStore(s => s.introDone);
  const t = (d: number) => ({ ...motionTokens.tween.enter, duration: 0.9, delay: d });

  return (
    <motion.div className="intro" style={{ y, opacity }}>
      <motion.div className="intro__inner" style={par}>
        <h1 className="intro__title" aria-label={`${greeting} ${name.join(' ')}`}>
          {lines.map((l, i) => (
            <span key={l} className={`intro__line intro__line--${i}`} aria-hidden="true">
              <motion.span className="intro__i" initial={{ y: '105%', rotate: i % 2 ? 2 : -2 }} animate={ready ? { y: '0%', rotate: 0 } : undefined} transition={t(0.1 + i * 0.09)}>
                {i === 2 ? <>{l.replace(/\.$/, '')}<span className="intro__dot">.</span></> : l}
              </motion.span>
            </span>
          ))}
        </h1>
        <motion.p className="intro__line-sub" initial={{ opacity: 0, y: 12 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={t(0.45)}>
          {line}
        </motion.p>
        <motion.p className="intro__support" initial={{ opacity: 0, y: 12 }} animate={ready ? { opacity: 1, y: 0 } : undefined} transition={t(0.55)}>
          {support}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}

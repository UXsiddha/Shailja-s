import { motion, type Variants } from 'framer-motion';
import type { Stage } from '../content';
import { isPlaceholder } from '../content';
import { motionTokens } from '../lib/tokens';

/* One milestone of the journey: an oversized number on the rail, the details on a light glass panel.
 * Company / position / duration / achievements are editable in content.ts.
 * Entrance (driven by the parent li): the node lights, the number rises through its mask, then the panel
 * fades up — the panel animates its own opacity, never an ancestor's, so its blur is live throughout. */
const ease = motionTokens.ease as unknown as number[];
const num: Variants = { hide: { y: '100%' }, show: { y: '0%', transition: { duration: 0.9, ease } } };
const panel: Variants = { hide: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease, delay: 0.15 } } };
const node: Variants = { hide: { scale: 0.3 }, show: { scale: 1, transition: { type: 'spring', duration: 0.6, bounce: 0.4 } } };

export default function ExperienceItem({ s }: { s: Stage }) {
  const ph = (x: string) => (isPlaceholder(x) ? 'ph' : '');
  return (
    <div className="xp">
      <motion.span className="xp__node" variants={node} aria-hidden="true" />
      <span className="xp__n" aria-hidden="true"><motion.span className="xp__ni" variants={num}>{s.n}</motion.span></span>
      <motion.div className="xp__body" variants={panel}>
        {s.note && <span className="xp__note hand" aria-hidden="true">{s.note}</span>}
        <h3 className="xp__title"><span className="sr-only">{s.n} — </span><span className={ph(s.title)}>{s.title}</span></h3>
        <p className="xp__meta mono">
          {[s.org, s.role, s.dates].filter(Boolean).map((x, i) => <span key={i} className={ph(x)}>{x}</span>)}
        </p>
        <p className={`xp__text ${ph(s.body)}`}>{s.body}</p>
        {s.achievements.length > 0 && <ul className="xp__ach">{s.achievements.map((a, i) => <li key={i}><span className={ph(a)}>{a}</span></li>)}</ul>}
      </motion.div>
    </div>
  );
}

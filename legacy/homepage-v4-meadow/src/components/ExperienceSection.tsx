import { experience } from '../content';
import ExperienceItem from './ExperienceItem';
import { motion } from 'framer-motion';
import { Words } from '../ui/Text';

/* Experience — an editorial vertical timeline. On desktop the heading stays pinned on the left
 * (CSS sticky) while the numbered milestones scroll past on the right, strung on a rail that fills
 * with scroll (data-sfx="progress"); each milestone's node, number and panel arrive in turn.
 * On phones it's one column. No scroll-jacking. */
export default function ExperienceSection() {
  return (
    <section id="journey" className="journey" aria-labelledby="journey-title" data-chapter="journey" data-atmos="d">
      <div className="wrap journey__grid">
        <header className="journey__head">
          <h2 id="journey-title" className="journey__title"><Words text={experience.heading} /></h2>
          <p className="journey__support">{experience.support}</p>
          <p className="journey__note mono">{experience.note}</p>
        </header>
        <ol className="journey__list" data-sfx="progress">
          {experience.stages.map((s, i) => (
            <motion.li key={s.n} className="journey__item" initial="hide" whileInView="show" viewport={{ once: true, amount: 0.35 }} transition={{ delayChildren: i === 0 ? 0.1 : 0 }}>
              <ExperienceItem s={s} />
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}

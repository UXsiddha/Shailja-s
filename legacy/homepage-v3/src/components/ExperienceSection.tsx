import { experience } from '../content';
import ExperienceItem from './ExperienceItem';
import { Reveal } from '../ui/Chrome';
import { Words } from '../ui/Text';

/* Experience — a plain vertical scroll. On desktop the heading stays pinned on the left
 * (CSS sticky) while the numbered entries scroll past on the right; each entry rises in
 * as it arrives. On phones it's one column. No scroll-jacking. */
export default function ExperienceSection() {
  return (
    <section id="journey" className="journey" aria-labelledby="journey-title" data-chapter="journey">
      <div className="wrap journey__grid">
        <header className="journey__head">
          <h2 id="journey-title" className="journey__title"><Words text={experience.heading} /></h2>
          <p className="journey__support">{experience.support}</p>
          <p className="journey__note mono">{experience.note}</p>
        </header>
        <ol className="journey__list" data-sfx="progress">
          {experience.stages.map((s, i) => (
            <Reveal as="li" key={s.n} delay={i * 0.06} className="journey__item">
              <ExperienceItem s={s} />
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

import { experience } from '../content';
import ExperienceItem from './ExperienceItem';
import { Reveal } from '../ui/Chrome';
import MaskText from '../ui/MaskText';

/* Experience — a plain vertical scroll. On desktop the heading stays pinned on the left
 * (CSS sticky) while the numbered entries scroll past on the right; each entry rises in
 * as it arrives. On phones it's one column. No scroll-jacking. */
export default function ExperienceSection() {
  return (
    <section id="journey" className="journey" data-tod="0.86" aria-labelledby="journey-title" data-chapter="journey">
      <div className="wrap journey__grid">
        <header className="journey__head">
          <MaskText as="h2" id="journey-title" className="journey__title" text={experience.heading} />
          <p className="journey__support">{experience.support}</p>
          <p className="journey__note mono">{experience.note}</p>
        </header>
        <ol className="journey__list">
          {experience.stages.map((s, i) => (
            <Reveal as="li" key={s.n} delay={0.1 + i * 0.12} className="journey__item">
              <ExperienceItem s={s} />
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

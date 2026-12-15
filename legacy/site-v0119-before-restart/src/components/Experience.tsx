/* Experience: the roles, one row each (on the home page; it used to follow the About section). */
import { experience } from '../content';
import { Ph, SecLabel } from './bits';

export default function Experience() {
  return (
    <section className="wrap xp" id="experience" aria-labelledby="xp-title">
      <SecLabel n="02" id="xp-title">{experience.label}</SecLabel>
      <ol className="xp__list">
        {experience.roles.map((r, i) => (
          <li key={i} className="xp__row" data-reveal>
            <Ph className="xp__dates" text={r.dates} />
            <div className="xp__main">
              <Ph className="xp__co" text={r.company} />
              <Ph className="xp__summary" text={r.summary} />
            </div>
            <Ph className="xp__role" text={r.role} />
          </li>
        ))}
      </ol>
    </section>
  );
}

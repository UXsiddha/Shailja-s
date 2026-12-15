/* About: "Beyond the / pixels." in huge type crossing a portrait, then the bio in two
 * columns, then a short experience list. Until a real photo is supplied, the
 * portrait is an honest dashed frame (never an illustration standing in). */
import { about, experience, contact, isPlaceholder } from '../content';
import { Arrow, Line, Ph, SecLabel } from './bits';

export default function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="wrap">
        <SecLabel n="02">{about.label}</SecLabel>

        <div className="hello" data-reveal>
          <figure className={`hello__photo${about.portrait ? '' : ' is-empty'}`}>
            {about.portrait
              ? <img src={about.portrait} alt={about.portraitAlt} loading="lazy" decoding="async" />
              : <figcaption className="ph">[Portrait — to supply]</figcaption>}
          </figure>
          <h2 className="big hello__text" id="about-title">
            <Line className="hello__a">{about.hello[0]}</Line>
            <Line className="hello__b" delay={120}>{about.hello[1]}</Line>
          </h2>
        </div>

        <div className="about__cols">
          <div className="about__bio" data-reveal>
            {about.bio.map(t => <p key={t.slice(0, 20)}>{t}</p>)}
          </div>
          <div className="about__side" data-reveal>
            <Ph as="p" text={about.aside} />
            <div className="pills">
              {isPlaceholder(contact.email)
                ? <span className="pill is-ph">Email</span>
                : <a className="pill" href={`mailto:${contact.email}`}>Email <Arrow dir="ne" /></a>}
              {isPlaceholder(contact.linkedin)
                ? <span className="pill is-ph">LinkedIn</span>
                : <a className="pill" href={contact.linkedin} target="_blank" rel="noopener">LinkedIn <Arrow dir="ne" /></a>}
            </div>
          </div>
        </div>
      </div>

      <div className="wrap xp" id="experience" aria-labelledby="xp-title">
        <SecLabel n="03" id="xp-title">{experience.label}</SecLabel>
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
      </div>
    </section>
  );
}

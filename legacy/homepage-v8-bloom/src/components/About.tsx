import { about } from '../content';
import { Accent, Ph } from './Work';

/** a small drawn sunflower head, used as a botanical detail */
export function Sprig({ className = '' }: { className?: string }) {
  const petals = Array.from({ length: 16 }, (_, i) => i * (360 / 16));
  return (
    <svg className={`sprig ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      <g className="sprig__petals">
        {petals.map(a => <ellipse key={a} cx="50" cy="24" rx="6.5" ry="17" transform={`rotate(${a} 50 50)`} />)}
      </g>
      <circle className="sprig__seed" cx="50" cy="50" r="15" />
      <circle className="sprig__rim" cx="50" cy="50" r="15" />
    </svg>
  );
}

const icons: Record<string, JSX.Element> = {
  photography: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="3" /><path d="M8.5 7 10 4.5h4L15.5 7" /><circle cx="12" cy="13.5" r="3.6" /></svg>,
  music: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18V5.5l10-2V16" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="16.5" cy="16" r="2.5" /></svg>,
  coffee: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h13v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Z" /><path d="M17 10.5h1.5a2.5 2.5 0 0 1 0 5H17" /><path d="M8.5 3.5c-.8 1 .8 2-0 3M12 3.5c-.8 1 .8 2 0 3" /></svg>,
};

export default function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <Sprig className="about__sprig about__sprig--a" />
      <Sprig className="about__sprig about__sprig--b" />
      <div className="wrap">
        <p className="label" data-reveal><span className="seed" aria-hidden="true" />{about.label}</p>
        <div className="about__grid">
          <div className="about__intro">
            <h2 className="h2" id="about-title" data-reveal><Accent text={about.heading} /></h2>
            <p className="about__statement" data-reveal>{about.intro}</p>
            <p className="lead" data-reveal><Ph text={about.bio} /></p>
          </div>
          <div className="about__art" data-reveal>
            {about.artefacts.map((a, i) => (
              <figure key={a.src} className={`artefact artefact--${i}`}>
                <img src={a.src} alt={a.alt} loading="lazy" decoding="async" />
                <figcaption>{a.caption}</figcaption>
              </figure>
            ))}
          </div>
        </div>
        {about.photos.some(p => p.src) && (
          <div className="about__photos" data-reveal>
            {about.photos.filter(p => p.src).map((ph, i) => (
              <figure key={i} className="photo"><img src={ph.src} alt={ph.caption} loading="lazy" /><figcaption>{ph.caption}</figcaption></figure>
            ))}
          </div>
        )}

        <div className="about__cols">
          <article className="pane" data-reveal>
            <h3 className="pane__title">{about.approach.title}</h3>
            <p className="pane__lede">{about.approach.lede}</p>
            <ol className="steps">
              {about.approach.steps.map((s, i) => (
                <li key={s.title}><span className="label">{String(i + 1).padStart(2, '0')}</span><b>{s.title}</b><span>{s.body}</span></li>
              ))}
            </ol>
          </article>
          <article className="pane" data-reveal>
            <h3 className="pane__title">{about.building.title}</h3>
            <p className="pane__lede">{about.building.body}</p>
            <ul className="tags" aria-label="Tools">
              {about.building.tools.map(t => <li key={t}>{t}</li>)}
            </ul>
          </article>
        </div>

        <ul className="interests" aria-label="Outside work">
          {about.interests.map(it => (
            <li key={it.id} className="interest" data-reveal>
              <span className="interest__ic">{icons[it.id]}</span>
              <b>{it.title}</b>
              <Ph text={it.note} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

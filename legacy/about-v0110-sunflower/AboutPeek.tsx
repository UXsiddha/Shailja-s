/* The About section on the home page: a short summary and the way into the About page. */
import { aboutPeek as a } from '../content';
import { navigate } from '../lib/route';
import { Arrow, SecLabel } from './bits';

export default function AboutPeek() {
  return (
    <section className="peek wrap" id="about-peek" aria-labelledby="peek-title">
      <SecLabel n="02">{a.label}</SecLabel>
      <div className="peek__grid">
        <h2 className="big peek__title" id="peek-title" data-reveal>{a.heading[0]} <br />{a.heading[1]}</h2>
        <div className="peek__side" data-reveal>
          <p className="peek__text">{a.summary}</p>
          <a className="gbtn" href="/about" onClick={e => { e.preventDefault(); navigate('/about'); }}>{a.more} <Arrow /></a>
        </div>
      </div>
    </section>
  );
}

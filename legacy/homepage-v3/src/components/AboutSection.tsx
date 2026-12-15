import { ArrowRight } from 'lucide-react';
import { about } from '../content';
import { navigate } from '../lib/router';
import { Ph, Reveal } from '../ui/Chrome';
import { Words } from '../ui/Text';

/* About, on the homepage: kept short on purpose — the heading, one statement,
 * a line of facts and the way to the full About page. */
export default function AboutSection() {
  return (
    <section className="about" id="about" aria-labelledby="about-title" data-chapter="about">
      <div className="wrap about__grid">
        <h2 id="about-title" className="display about__title"><Words text={about.heading} /></h2>
        <Reveal className="about__body">
          <p className="about__lead">{about.intro}</p>
          <p className="about__facts">{about.facts.map(f => <Ph key={f} className="about__fact">{f}</Ph>)}</p>
          <a className="btn btn--dark" href="/about" onClick={e => { e.preventDefault(); navigate('/about'); }}>
            More about me <ArrowRight size={16} />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

import { useRef } from 'react';
import { useInView } from 'framer-motion';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { about } from '../content';
import { navigate } from '../lib/router';
import { goTo } from '../lib/nav';
import { Reveal } from '../ui/Chrome';
import { Words } from '../ui/Text';
import { Desk, TextVersion, useOpenChapter } from './about/Desk';

/* About, on the homepage: stepping into Shailja's own space. The sunset atmosphere turns golden here
 * (data-atmos="c"), but the desk itself stays physical — paper-cut portrait, her objects, a cloth-bound
 * journal with a 3D page turn. No glass on anything in this section. The desk's layered entrance waits
 * until it scrolls into view. The same desk lives on /about. */
export default function AboutSection() {
  const { journalRef, openChapter } = useOpenChapter();
  const stage = useRef<HTMLDivElement>(null);
  const inView = useInView(stage, { once: true, amount: 0.12 });
  return (
    <section className="about about-home" id="about" aria-labelledby="about-title" data-chapter="about" data-atmos="c">
      <header className="wrap about__head">
        <h2 id="about-title" className="about__title"><Words text={about.heading} /></h2>
        <Reveal className="about__body">
          <p className="about__lead">{about.intro}</p>
        </Reveal>
      </header>
      <div ref={stage} className="ad__stage about__desk" aria-label="Shailja’s desk" role="region">
        <Desk onOpenChapter={openChapter} journalRef={journalRef} inView={inView} />
      </div>
      <div className="wrap about__after">
        <TextVersion />
        <button type="button" className="about__next" onClick={() => goTo('journey')}>Continue to my experience <ArrowDown size={16} aria-hidden="true" /></button>
        <a className="about__more" href="/about" onClick={e => { e.preventDefault(); navigate('/about'); }}>
          The desk on its own page <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Clock3 } from 'lucide-react';
import { projects, moreProjects, workIntro } from '../content';
import { Ph } from '../ui/Chrome';
import MaskText from '../ui/MaskText';
import WorkCard from './WorkCard';
import { useDeck } from './HeroDeck';

/* Selected work (decision 0069, after varunkhandelwal.in's My work): the heading on the sky, then one frosted glass
 * sheet with Rio peeking over its edge, holding an even two-column grid of 4:3 previews; each has a small title, a
 * caption line and a two-line description that rises over the screens on hover.
 * (0059: two large cards, asymmetric (7 / 5, the second set lower), on a pale sky surface that fades in
 * from the hero's canvas (decision 0059); the heading rises line by line, then the cards arrive one after the other.
 * (was: an editorial gallery on a fine grid: two columns of large cards
 * (one on phones), each a staged preview of the real screens above a context line,
 * a status and the title. Every project in `projects` gets a card; `moreProjects`
 * flagged `show: true` follow as a compact list. The grid lines fade in as the
 * section arrives; cards arrive as they enter the viewport (see WorkCard). */
export default function WorkSection() {
  const more = moreProjects.filter(p => p.show);
  const decked = useDeck();   // desktop, full motion: the previews fly in from the hero instead of lifting into place
  // Rio pops up over the sheet's edge once the sheet is on screen
  const sheet = useRef<HTMLDivElement>(null);
  const [peek, setPeek] = useState(false);
  useEffect(() => {
    const el = sheet.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setPeek(e.isIntersecting), { rootMargin: '0px 0px -25% 0px' });
    io.observe(el); return () => io.disconnect();
  }, []);
  return (
    <section className="work" id="work" data-tod="0.42" aria-labelledby="work-title" data-chapter="work">
      <header className="work__head wrap">
        <MaskText as="h2" id="work-title" className="work__title" text={workIntro.heading} />
        <MaskText as="p" className="work__support" text={workIntro.support} delay={0.18} step={0.06} />
      </header>
      {/* one sheet of frosted glass holds the work; Rio peeks over its top edge (decision 0069) */}
      <div className="wrap">
      <div ref={sheet} className={`work__sheet${peek ? ' is-peeking' : ''}`}>
      <span className="work__peek" aria-hidden="true"><img src="/assets/about/rio.webp" alt="" width="768" height="1024" loading="lazy" decoding="async" /></span>
      <ol className="work__grid">
        {projects.map((p, i) => (
          <li key={p.id} data-sfx={decked ? undefined : 'lift'}><WorkCard project={p} col={i % 2} decked={decked} /></li>
        ))}
      </ol>
      {more.length > 0 && (
        <div className="work__list">
          <ul className="more-list">
            {more.map(p => (
              <li key={p.id}>
                <a href={p.url || undefined} target={p.url ? '_blank' : undefined} rel="noopener" className="more-row" data-cursor={p.url ? 'Open' : 'Coming soon'}>
                  <span className="more-row__title">{p.title}</span>
                  <span className="more-row__sum">{p.summary}</span>
                  <Ph className="mono">{p.year}</Ph>
                  {p.url ? <ArrowUpRight size={16} /> : <Clock3 size={16} />}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      </div>
      </div>
    </section>
  );
}

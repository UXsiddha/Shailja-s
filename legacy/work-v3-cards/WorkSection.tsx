import { ArrowUpRight, Clock3 } from 'lucide-react';
import { projects, moreProjects, workIntro } from '../content';
import { Ph } from '../ui/Chrome';
import MaskText from '../ui/MaskText';
import WorkCard from './WorkCard';
import { useDeck } from './HeroDeck';

/* Selected work — two large cards, asymmetric (7 / 5, the second set lower), on a pale sky surface that fades in
 * from the hero's canvas (decision 0059); the heading rises line by line, then the cards arrive one after the other.
 * (was: an editorial gallery on a fine grid: two columns of large cards
 * (one on phones), each a staged preview of the real screens above a context line,
 * a status and the title. Every project in `projects` gets a card; `moreProjects`
 * flagged `show: true` follow as a compact list. The grid lines fade in as the
 * section arrives; cards arrive as they enter the viewport (see WorkCard). */
export default function WorkSection() {
  const more = moreProjects.filter(p => p.show);
  const decked = useDeck();   // desktop, full motion: the previews fly in from the hero instead of lifting into place
  return (
    <section className="work" id="work" data-tod="0.2" aria-labelledby="work-title" data-chapter="work">
      <header className="work__head wrap">
        <MaskText as="h2" id="work-title" className="work__title" text={workIntro.heading} />
        <MaskText as="p" className="work__support" text={workIntro.support} delay={0.18} step={0.06} />
      </header>
      <ol className="wrap work__grid">
        {projects.map((p, i) => (
          <li key={p.id} data-sfx={decked ? undefined : 'lift'}><WorkCard project={p} col={i % 2} decked={decked} /></li>
        ))}
      </ol>
      {more.length > 0 && (
        <div className="wrap work__list">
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
    </section>
  );
}

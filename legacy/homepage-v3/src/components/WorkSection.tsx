import { motion } from 'framer-motion';
import { ArrowUpRight, Clock3 } from 'lucide-react';
import { projects, moreProjects } from '../content';
import { Ph, Reveal } from '../ui/Chrome';
import { Words } from '../ui/Text';
import WorkCard from './WorkCard';

/* Selected work — an editorial gallery on a fine grid: two columns of large cards
 * (one on phones), each a staged preview of the real screens above a context line,
 * a status and the title. Every project in `projects` gets a card; `moreProjects`
 * flagged `show: true` follow as a compact list. The grid lines fade in as the
 * section arrives; cards arrive as they enter the viewport (see WorkCard). */
export default function WorkSection() {
  const more = moreProjects.filter(p => p.show);
  return (
    <section className="work" id="work" aria-labelledby="work-title" data-chapter="work">
      <motion.span className="work__lines" aria-hidden="true" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.05 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
      <header className="work__head wrap">
        <h2 id="work-title" className="work__title"><Words text="Selected work." /></h2>
        <Reveal className="work__aside">
          <p>A collection of products, experiences and ideas I’ve helped bring to life.</p>
        </Reveal>
      </header>
      <ol className="wrap work__grid">
        {projects.map((p, i) => (
          <li key={p.id}><WorkCard project={p} col={i % 2} /></li>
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

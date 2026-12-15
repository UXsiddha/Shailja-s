/* The footer (0133): the end of the climb. A big serif "let's connect" that rises letter by letter, the
 * ways to get in touch (still placeholders, so not links), and along the bottom the far ranges of the
 * journey's mountains with the name, the links and the year over them. Copy: content.ts → contact,
 * ending, navBar, sectionLabels, site. */
import { useMemo } from 'react';
import { contact, ending, isPlaceholder, navBar, sectionLabels, site } from '../content';
import { go } from '../lib/route';
import { W, range } from '../lib/mountain';
import Title from './Title';

function Way({ label, value, href }: { label: string; value: string; href: (v: string) => string }) {
  return (
    <li className="foot__way glass">
      <span className="foot__label">{label}</span>
      {isPlaceholder(value) ? <span className="ph">{value}</span> : <a href={href(value)} target="_blank" rel="noopener">{value}</a>}
    </li>
  );
}

export default function Ending() {
  const far = useMemo(() => range(3, 560, 120, 60), []), near = useMemo(() => range(9, 700, 140, 48), []);
  const click = (id: string, label: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (id === 'about') go({ to: '/about', label }); else go({ id, label });
  };
  return (
    <footer className="foot" id="connect" aria-labelledby="end-title">
      <Title id="end-title" text={sectionLabels.connect} className="foot__word" />
      <ul className="foot__ways">
        <Way label="Email" value={contact.email} href={v => `mailto:${v}`} />
        <Way label="LinkedIn" value={contact.linkedin} href={v => v} />
      </ul>
      <div className="foot__land" aria-hidden="true">
        <svg viewBox={`0 420 ${W} 330`} preserveAspectRatio="none"><polygon points={far} fill="#D6DDF1" /><polygon points={near} fill="#C3CBE8" /></svg>
      </div>
      <div className="foot__bar">
        <a className="foot__name" href="/" onClick={e => { e.preventDefault(); go({ label: 'shailja sharma' }); }}>{site.first} {site.last}</a>
        <ul className="foot__links">
          {navBar.links.slice(0, 3).map(l => <li key={l.id}><a href={l.id === 'about' ? '/about' : `/#${l.id}`} onClick={click(l.id, l.label)}>{l.label}</a></li>)}
        </ul>
        <p className="foot__rights">© {site.year} {ending.rights}</p>
      </div>
    </footer>
  );
}

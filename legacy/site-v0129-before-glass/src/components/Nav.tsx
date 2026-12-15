/* The nav (0124): (plain white since 0129) a pill fixed at the top: the name (back to the top) and the four
 * sections. The section in view is marked; links glide there on the smooth scroll. It drops in once
 * the preloader has lifted. Copy: content.ts → navBar. */
import { useEffect, useState } from 'react';
import { navBar } from '../content';
import { intro, scrollToId } from '../lib/scroll';

export default function Nav() {
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState('');
  useEffect(() => { intro.then(() => setShown(true)); }, []);
  useEffect(() => {
    const els = navBar.links.map(l => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    els.forEach(el => io.observe(el));
    const top = () => { if (scrollY < innerHeight * 0.4) setActive(''); };
    addEventListener('scroll', top, { passive: true });
    return () => { io.disconnect(); removeEventListener('scroll', top); };
  }, []);
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); scrollToId(id); history.replaceState(null, '', id === 'top' ? location.pathname : `#${id}`); };
  return (
    <nav className={`nav${shown ? ' is-shown' : ''}`} aria-label="Main">
      <a className="nav__home" href="#top" onClick={go('top')}>{navBar.home}</a>
      <ul className="nav__links">
        {navBar.links.map(l => (
          <li key={l.id}><a href={`#${l.id}`} onClick={go(l.id)} aria-current={active === l.id ? 'true' : undefined}>{l.label}</a></li>
        ))}
      </ul>
    </nav>
  );
}

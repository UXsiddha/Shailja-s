/* The nav (0130; a full width bar since 0132, after the pixel world's reference: the name on the left,
 * the links on the right, frosting once the page has moved). The name (home, top), Work, Experience, About me (the
 * About book, its own dark page) and Let's connect. Every link moves behind the bend sheet
 * (lib/transition.ts). On the home page the section in view is marked. On the About book it turns dark
 * glass. Copy: content.ts → navBar. */
import { useEffect, useState } from 'react';
import { navBar } from '../content';
import { go, usePath } from '../lib/route';
import { intro } from '../lib/scroll';

const LABEL: Record<string, string> = { top: 'shailja sharma' };


export default function Nav() {
  const path = usePath();
  const [shown, setShown] = useState(false);
  const [active, setActive] = useState('');
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => { const f = () => setScrolled(scrollY > 40); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  useEffect(() => { intro.then(() => setTimeout(() => setShown(true), 250)); }, []);
  useEffect(() => {
    if (path !== '/') { setActive('about'); return; }
    setActive('');
    const els = navBar.links.map(l => document.getElementById(l.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(es => {
      es.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    els.forEach(el => io.observe(el));
    const top = () => { if (scrollY < innerHeight * 0.4) setActive(''); };
    addEventListener('scroll', top, { passive: true });
    return () => { io.disconnect(); removeEventListener('scroll', top); };
  }, [path]);

  const click = (id: string, label: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (id === 'about') go({ to: '/about', label });
    else go({ to: '/', id: id === 'top' ? undefined : id, label });
  };
  return (
    <nav className={`nav${shown ? ' is-shown' : ''}${scrolled ? ' is-scrolled' : ''}${path === '/about' ? ' is-dark' : ''}`} aria-label="Main">
      <a className="nav__home" href="/" onClick={click('top', LABEL.top)}>{navBar.home}</a>
      <ul className="nav__links">
        {navBar.links.map(l => (
          <li key={l.id}>
            <a href={l.id === 'about' ? '/about' : `/#${l.id}`} onClick={click(l.id, l.label)} aria-current={active === l.id ? (l.id === 'about' ? 'page' : 'true') : undefined}>{l.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { navLinks, person } from '../content';
import { useStore } from '../lib/store';
import { goTo } from '../lib/nav';
import { usePath, navigate } from '../lib/router';
import { LightToggle, SoundToggle, spring } from '../ui/Chrome';
import { motionTokens } from '../lib/tokens';

/* One floating pill: monogram · section links · "Let's talk".
 * It tightens slightly once the page scrolls. Below 760px the links fold into a menu. */
function useScrolled() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const f = () => setOn(scrollY > 24);
    f(); addEventListener('scroll', f, { passive: true });
    return () => removeEventListener('scroll', f);
  }, []);
  return on;
}

export default function Navigation() {
  const [open, setOpen] = useState(false);
  const chapter = useStore(s => s.chapter);
  const path = usePath();
  const scrolled = useScrolled();
  const ready = useStore(s => s.introDone);
  const onAbout = path === '/about';
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    addEventListener('keydown', onKey); return () => removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => setOpen(false), [path]);
  const active = (id: string) => (onAbout ? id === 'about' : chapter === id);
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); setOpen(false); goTo(id); };

  return (
    <motion.header className={`nav${scrolled ? ' is-scrolled' : ''}`}
      initial={{ y: -28, opacity: 0 }} animate={ready ? { y: 0, opacity: 1 } : undefined} transition={{ ...motionTokens.tween.enter, delay: 0.1 }}>
      <div className="nav__bar">
        <a className="nav__name" href="/" onClick={go('hello')} aria-label={`${person.name} — home`}>
          <span className="nav__mark" aria-hidden="true">S</span>
          <span className="nav__wordmark">{person.firstName}</span>
        </a>

        <nav className="nav__links" aria-label="Primary">
          {navLinks.map(l => (
            <a key={l.id} href={`/#${l.id}`} aria-current={active(l.id) ? 'true' : undefined} onClick={go(l.id)}>{l.label}</a>
          ))}
        </nav>

        <div className="nav__right">
          <span className="nav__tools"><LightToggle compact /></span>
          <a className="nav__cta" href="/#contact" onClick={go('contact')}>Let’s talk <ArrowUpRight size={15} aria-hidden="true" /></a>
          <button className="nav__menu-btn" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}>
            <span className="nav__burger" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div id="menu" className="menu" initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }} transition={spring}>
            <p className="menu__label mono">Menu</p>
            {navLinks.map(c => (
              <a key={c.id} href={`/#${c.id}`} aria-current={active(c.id) ? 'true' : undefined} onClick={go(c.id)}>{c.label}</a>
            ))}
            <a href="/about" aria-current={onAbout ? 'page' : undefined} onClick={e => { e.preventDefault(); setOpen(false); navigate('/about'); }}>About me <span className="mono">— page</span></a>
            <div className="menu__tools"><LightToggle /><SoundToggle /></div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

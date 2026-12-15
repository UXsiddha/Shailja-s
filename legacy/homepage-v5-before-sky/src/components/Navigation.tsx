import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { navLinks, person } from '../content';
import { useStore } from '../lib/store';
import { goTo } from '../lib/nav';
import { usePath, navigate } from '../lib/router';
import { LightToggle, SoundToggle, spring } from '../ui/Chrome';
import { motionTokens } from '../lib/tokens';

/* Minimal floating navigation (decision 0059): the name on the left; Work · About · Experience · Contact and a small
 * light toggle on the right. No panel at the top of the page; once the page scrolls, a faint backing keeps the links
 * legible over content. Below 760px the links fold into a menu. About goes to the About page. */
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
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); setOpen(false); goTo(id); };
  const page = (to: string) => (e: React.MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); setOpen(false); navigate(to); };

  return (
    <motion.header className={`nav${scrolled ? ' is-scrolled' : ''}`}
      initial={{ y: -28, opacity: 0 }} animate={ready ? { y: 0, opacity: 1 } : undefined} transition={{ ...motionTokens.tween.enter, delay: 0.1 }}>
      <div className="nav__bar">
        <a className="nav__name" href="/" onClick={go('hello')} aria-label={`${person.name} — home`}>
          <span className="nav__wordmark">{person.firstName}</span>
        </a>

        <div className="nav__right">
          <nav className="nav__links" aria-label="Primary">
            {navLinks.map(l => l.page
              ? <a key={l.id} href={l.page} aria-current={onAbout && l.id === 'about' ? 'page' : undefined} onClick={page(l.page)}>{l.label}</a>
              : <a key={l.id} href={`/#${l.id}`} aria-current={!onAbout && chapter === l.id ? 'true' : undefined} onClick={go(l.id)}>{l.label}</a>)}
          </nav>
          <span className="nav__tools"><LightToggle compact /></span>
          <button className="nav__menu-btn" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(o => !o)}>
            <span className="nav__burger" aria-hidden="true"><i /><i /></span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div id="menu" className="menu" initial={{ opacity: 0, y: -6, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -6, scale: 0.98 }} transition={spring}>
            <p className="menu__label mono">Menu</p>
            {navLinks.map(c => c.page
              ? <a key={c.id} href={c.page} aria-current={onAbout && c.id === 'about' ? 'page' : undefined} onClick={page(c.page)}>{c.label}</a>
              : <a key={c.id} href={`/#${c.id}`} aria-current={!onAbout && chapter === c.id ? 'true' : undefined} onClick={go(c.id)}>{c.label}</a>)}
            <div className="menu__tools"><LightToggle /><SoundToggle /></div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}

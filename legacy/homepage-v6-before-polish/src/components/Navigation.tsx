import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { navLinks, person } from '../content';
import { useStore } from '../lib/store';
import { goTo } from '../lib/nav';
import { usePath, navigate } from '../lib/router';
import { LightToggle, SoundToggle, spring } from '../ui/Chrome';
import { motionTokens } from '../lib/tokens';

/* Floating glass navigation (decisions 0059, 0067): the name on the left; Work · About · Experience · Contact and a
 * small light toggle on the right, on a bar of frosted glass that takes its tint from the sky behind it. A soft glass
 * pill slides (with a little spring) to whichever link you point at, and settles back on the current section.
 * Below 760px the links fold into a menu. About goes to the About page. */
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
  // the glass highlight: follows the hovered link, and rests on the current one (decision 0067)
  const links = useRef<HTMLElement>(null);
  const glow = useRef<HTMLSpanElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const current = navLinks.findIndex(l => (l.page ? onAbout && l.id === 'about' : !onAbout && chapter === l.id));
  const target = hover ?? (current >= 0 ? current : null);
  useLayoutEffect(() => {
    const g = glow.current, box = links.current; if (!g || !box) return;
    const place = () => {
      const a = target == null ? null : (box.children[target + 1] as HTMLElement | undefined);   // children[0] is the glow
      if (!a) { g.style.opacity = '0'; return; }
      g.style.opacity = '1';
      g.style.width = `${a.offsetWidth}px`;
      g.style.transform = `translateX(${a.offsetLeft}px)`;
    };
    place();
    addEventListener('resize', place); document.fonts?.ready.then(place);
    return () => removeEventListener('resize', place);
  }, [target]);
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
          <nav ref={links} className="nav__links" aria-label="Primary" onPointerLeave={() => setHover(null)} onBlur={() => setHover(null)}>
            <span ref={glow} className="nav__glow" aria-hidden="true" />
            {navLinks.map((l, i) => l.page
              ? <a key={l.id} href={l.page} aria-current={onAbout && l.id === 'about' ? 'page' : undefined} onClick={page(l.page)} onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)}>{l.label}</a>
              : <a key={l.id} href={`/#${l.id}`} aria-current={!onAbout && chapter === l.id ? 'true' : undefined} onClick={go(l.id)} onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)}>{l.label}</a>)}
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

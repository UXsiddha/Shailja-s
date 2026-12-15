/* Navigation, after vandanar.design's header:
 *  - a header that sits on top of the hero and scrolls away with the page:
 *    the identity on the left, small uppercase tracked links on the right, with the
 *    yin-yang where the reference keeps its motion switch;
 *  - once the hero has scrolled away, the same links come back folded into a small
 *    "Menu" dock at the top right that unfolds sideways;
 *  - on phones the links fold into a two-bar button that opens a full-screen menu
 *    with numbered links, the theme switch and contact links.
 * Letters roll up on hover; the current section is marked with a small gold seed. */
import { useEffect, useRef, useState } from 'react';
import { nav, site, contact, isPlaceholder } from '../content';
import ThemeToggle from './ThemeToggle';

function Roll({ text }: { text: string }) {
  return (
    <>
      <span className="sr-only">{text}</span>
      <span className="roll" aria-hidden="true">
        {Array.from(text).map((ch, i) => (
          <span className="ch" key={i} style={{ ['--i' as string]: i }}>{ch}</span>
        ))}
      </span>
    </>
  );
}

function useActiveSection() {
  const [active, setActive] = useState('');
  useEffect(() => {
    const ids = nav.map(n => n.id);
    const els = ids.map(id => document.getElementById(id)).filter(Boolean) as HTMLElement[];
    const update = () => {
      const mid = innerHeight * 0.4;
      let cur = '';
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) cur = el.id;
      }
      setActive(cur);
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => { removeEventListener('scroll', update); removeEventListener('resize', update); };
  }, []);
  return active;
}

/** smooth anchor scrolling (instant under reduced motion) */
export function goTo(e: React.MouseEvent, href: string, after?: () => void) {
  if (!href.startsWith('#')) return;
  const el = document.getElementById(href.slice(1));
  if (!el) return;
  e.preventDefault();
  after?.();
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', href);
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

export default function Nav() {
  const active = useActiveSection();
  const [past, setPast] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // the dock appears once the hero has scrolled away
  useEffect(() => {
    const hero = document.getElementById('top');
    const update = () => {
      const p = hero ? hero.getBoundingClientRect().bottom < 60 : scrollY > innerHeight * 0.9;
      setPast(p);
      if (!p) setDockOpen(false);
    };
    update();
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, []);

  // full-screen menu: lock scroll, Escape closes, focus stays inside
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    root.classList.add('menu-open');
    const first = menuRef.current?.querySelector<HTMLElement>('a, button');
    first?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenuOpen(false); return; }
      if (e.key !== 'Tab' || !menuRef.current) return;
      const f = Array.from(menuRef.current.querySelectorAll<HTMLElement>('a[href], button'));
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    addEventListener('keydown', onKey);
    return () => { root.classList.remove('menu-open'); removeEventListener('keydown', onKey); menuBtn.current?.focus(); };
  }, [menuOpen]);

  useEffect(() => {
    if (!dockOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDockOpen(false); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [dockOpen]);

  const link = (n: { id: string; label: string }, extra: Record<string, unknown> = {}, after?: () => void) => (
    <a
      key={n.id}
      href={`#${n.id}`}
      className="roll-host"
      aria-current={active === n.id ? 'location' : undefined}
      onClick={e => goTo(e, `#${n.id}`, after)}
      {...extra}
    >
      <Roll text={n.label} />
    </a>
  );

  return (
    <>
      <a className="skip" href="#work">Skip to content</a>

      <header className="head">
        <a className="ident roll-host" href="#top" aria-label={`${site.wordmark}, home`} onClick={e => goTo(e, '#top')}>
          <Roll text={site.wordmark} />
        </a>
        <nav className="head__nav" aria-label="Main">
          {nav.map(n => link(n))}
          <ThemeToggle className="head__theme" />
        </nav>
        <button
          ref={menuBtn}
          type="button"
          className="bars"
          aria-controls="menu"
          aria-expanded={menuOpen}
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
        ><span /><span /></button>
      </header>

      <div className={`dock${past ? ' is-in' : ''}${dockOpen ? ' is-open' : ''}`} {...(!past ? { inert: '' } : {})}>
        <nav className="dock__links" id="dock-links" aria-label="Main, folded">
          <div>
            {nav.map((n, i) => link(n, { style: { ['--i' as string]: i }, tabIndex: dockOpen ? 0 : -1 }, () => setDockOpen(false)))}
          </div>
        </nav>
        <ThemeToggle className="dock__theme" />
        <button
          type="button"
          className="dock__btn"
          aria-expanded={dockOpen}
          aria-controls="dock-links"
          tabIndex={past ? 0 : -1}
          onClick={() => {
            if (innerWidth <= 860) setMenuOpen(true); else setDockOpen(o => !o);
          }}
        >
          <span className="dock__say"><span className="m">Menu</span><span className="c">Close</span></span>
          <span className="dock__ic" aria-hidden="true"><i /><i /></span>
        </button>
      </div>

      <div className="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menu" hidden={!menuOpen} ref={menuRef}>
        <div className="menu__top">
          <a className="ident" href="#top" onClick={e => goTo(e, '#top', () => setMenuOpen(false))}>{site.wordmark}</a>
          <button type="button" className="bars is-x" aria-label="Close menu" onClick={() => setMenuOpen(false)}><span /><span /></button>
        </div>
        <nav aria-label="Site">
          <ol>
            {nav.map((n, i) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  style={{ ['--i' as string]: i }}
                  aria-current={active === n.id ? 'location' : undefined}
                  onClick={e => goTo(e, `#${n.id}`, () => setMenuOpen(false))}
                >
                  <small>{String(i + 1).padStart(2, '0')}</small>{n.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="menu__foot">
          <ThemeToggle label />
          <div className="menu__links">
            {isPlaceholder(contact.email)
              ? <span className="pill ph">Email</span>
              : <a className="pill" href={`mailto:${contact.email}`}>Email <i aria-hidden="true">↗</i></a>}
            {isPlaceholder(contact.linkedin)
              ? <span className="pill ph">LinkedIn</span>
              : <a className="pill" href={contact.linkedin} target="_blank" rel="noopener">LinkedIn <i aria-hidden="true">↗</i><span className="sr-only">(opens in a new tab)</span></a>}
          </div>
        </div>
      </div>
    </>
  );
}

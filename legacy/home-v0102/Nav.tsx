/* Navigation, after vandanar.design's header:
 *  - a header on top of the hero that scrolls away with the page: the name stacked
 *    on the left, small uppercase tracked links on the right, then the dark-mode switch (sun by day, moon and stars by night);
 *  - past the hero the links come back folded into a small "Menu" dock (top right)
 *    that unfolds sideways;
 *  - on phones a two-bar button opens a full-screen menu with numbered links.
 * Letters roll up on hover; the current section gets a small dot. */
import { useEffect, useRef, useState } from 'react';
import { nav, site, contact, isPlaceholder } from '../content';
import { goTo, lockScroll, motionOff, setDark, useDark } from '../lib/motion';
import { gsap } from '../lib/gsap';

export function Roll({ text }: { text: string }) {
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

export function ThemeSwitch({ className = '' }: { className?: string }) {
  const dark = useDark();
  return (
    <button type="button" role="switch" aria-checked={dark} aria-label="Dark mode" className={`theme ${className}`} onClick={() => setDark(!dark)}>
      <span className="theme__track" aria-hidden="true">
        <i className="theme__star" /><i className="theme__star" /><i className="theme__star" />
        <span className="theme__knob"><b /></span>
      </span>
    </button>
  );
}

function useActiveSection() {
  const [active, setActive] = useState('');
  useEffect(() => {
    const els = nav.map(n => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const update = () => {
      const mid = innerHeight * 0.45;
      let cur = '';
      for (const el of els) { const r = el.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) cur = el.id; }
      setActive(cur);
    };
    update();
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    return () => { removeEventListener('scroll', update); removeEventListener('resize', update); };
  }, []);
  return active;
}

export default function Nav() {
  const active = useActiveSection();
  const [past, setPast] = useState(false);
  const [dockOpen, setDockOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const hero = document.getElementById('top');
    const update = () => {
      const p = hero ? hero.getBoundingClientRect().bottom < 80 : scrollY > innerHeight * 0.9;
      setPast(p);
      if (!p) setDockOpen(false);
    };
    update();
    addEventListener('scroll', update, { passive: true });
    return () => removeEventListener('scroll', update);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    root.classList.add('menu-open'); lockScroll(true);
    // the menu opens with a GSAP timeline: the sheet wipes down, the links rise in turn
    const tl = motionOff() ? null : gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo(menuRef.current, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8, ease: 'power3.inOut' })
      .fromTo(menuRef.current!.querySelectorAll('nav a'), { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.06 }, '-=0.35')
      .fromTo(menuRef.current!.querySelectorAll('.menu__foot > *'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.06 }, '-=0.7');
    menuRef.current?.querySelector<HTMLElement>('a, button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setMenuOpen(false); return; }
      if (e.key !== 'Tab' || !menuRef.current) return;
      const f = Array.from(menuRef.current.querySelectorAll<HTMLElement>('a[href], button'));
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    };
    addEventListener('keydown', onKey);
    return () => { tl?.kill(); root.classList.remove('menu-open'); lockScroll(false); removeEventListener('keydown', onKey); menuBtn.current?.focus(); };
  }, [menuOpen]);

  useEffect(() => {
    if (!dockOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setDockOpen(false); };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [dockOpen]);

  const link = (n: { id: string; label: string }, extra: Record<string, unknown> = {}, after?: () => void) => (
    <a key={n.id} href={`#${n.id}`} className="roll-host" aria-current={active === n.id ? 'location' : undefined} onClick={e => goTo(e, `#${n.id}`, after)} {...extra}>
      <Roll text={n.label} />
    </a>
  );

  const name = `${site.first} ${site.last}`;

  return (
    <>
      <a className="skip" href="#work">Skip to content</a>

      <header className="head">
        <a className="ident roll-host" href="#top" aria-label={`${name}, home`} onClick={e => goTo(e, '#top')}>
          <Roll text={site.first} /><Roll text={site.last} />
        </a>
        <nav className="head__nav" aria-label="Main">
          {nav.map(n => link(n))}
          <ThemeSwitch />
        </nav>
        <button ref={menuBtn} type="button" className="bars" aria-controls="menu" aria-expanded={menuOpen} aria-label="Open menu" onClick={() => setMenuOpen(true)}><span /><span /></button>
      </header>

      <div className={`dock${past ? ' is-in' : ''}${dockOpen ? ' is-open' : ''}`} {...(!past ? { inert: '' } : {})}>
        <nav className="dock__links" id="dock-links" aria-label="Main, folded">
          <div>{nav.map((n, i) => link(n, { style: { ['--i' as string]: i }, tabIndex: dockOpen ? 0 : -1 }, () => setDockOpen(false)))}</div>
        </nav>
        <button type="button" className="dock__btn" aria-expanded={dockOpen} aria-controls="dock-links" tabIndex={past ? 0 : -1}
          onClick={() => { if (innerWidth <= 860) setMenuOpen(true); else setDockOpen(o => !o); }}>
          <span className="dock__say"><span className="m">Menu</span><span className="c">Close</span></span>
          <span className="dock__ic" aria-hidden="true"><i /><i /></span>
        </button>
      </div>

      <div className="menu" id="menu" data-lenis-prevent role="dialog" aria-modal="true" aria-label="Menu" hidden={!menuOpen} ref={menuRef}>
        <div className="menu__top">
          <a className="ident" href="#top" onClick={e => goTo(e, '#top', () => setMenuOpen(false))}><span>{site.first}</span><span>{site.last}</span></a>
          <button type="button" className="bars is-x" aria-label="Close menu" onClick={() => setMenuOpen(false)}><span /><span /></button>
        </div>
        <nav aria-label="Site">
          <ol>
            {nav.map((n, i) => (
              <li key={n.id}>
                <a href={`#${n.id}`} style={{ ['--i' as string]: i }} aria-current={active === n.id ? 'location' : undefined} onClick={e => goTo(e, `#${n.id}`, () => setMenuOpen(false))}>
                  <small>{String(i + 1).padStart(2, '0')}</small>{n.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <div className="menu__foot">
          <ThemeSwitch />
          <div className="menu__links">
            {isPlaceholder(contact.email) ? <span className="pill is-ph">Email</span> : <a className="pill" href={`mailto:${contact.email}`}>Email ↗</a>}
            {isPlaceholder(contact.linkedin) ? <span className="pill is-ph">LinkedIn</span> : <a className="pill" href={contact.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a>}
          </div>
        </div>
      </div>
    </>
  );
}

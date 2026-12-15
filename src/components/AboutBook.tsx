/* The About book (0130), its own dark page at /about, after howtotalktowhitekidsaboutracism.com: a black
 * page with an open book in the middle, white serif type, one thing to a page, turned with Previous and
 * Next (or the arrow keys, or a swipe). Each leaf turns over on its spine in 3D (transforms only).
 * Spreads: her, live (the owner's character rig, Live.tsx), and the title; the two paragraphs; the tools and a line still to be
 * written. On phones the book shows one page at a time and each page turns the same way.
 * It is reached from the nav through the bend sheet, which is dark going in.
 * Reduced motion: the pages change without turning. Copy: content.ts → aboutGlass, aboutBook. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { aboutBook, aboutGlass, glassHome } from '../content';
import { gsap, intro, reducedMotion } from '../lib/scroll';
import { go } from '../lib/route';
import { Ph } from './Experience';
import Live from './Live';

type Page = { key: string; body: React.ReactNode };

function pages(): Page[] {
  return [
    { key: 'title', body: (
      <div className="pg pg--title">
        <h1 className="pg__h" tabIndex={-1}>{aboutGlass.title}</h1>
        <p className="pg__role">{aboutGlass.role}</p>
      </div>
    ) },
    { key: 'me', body: (
      <div className="pg pg--me"><Live className="pg__live" label="Shailja Sharma" /></div>
    ) },
    { key: 'bio1', body: <div className="pg pg--text"><p>{aboutGlass.bio[0]}</p></div> },
    { key: 'bio2', body: <div className="pg pg--text"><p>{aboutGlass.bio[1]}</p></div> },
    { key: 'tools', body: (
      <div className="pg pg--tools"><ul>{aboutGlass.tools.map(t => <li key={t}>{t}</li>)}</ul></div>
    ) },
    { key: 'aside', body: <div className="pg pg--text"><p><Ph t={aboutGlass.aside} /></p></div> },
  ];
}

export default function AboutBook() {
  const all = useMemo(pages, []);
  const [narrow, setNarrow] = useState(() => innerWidth < 860);
  const per = narrow ? 1 : 2;
  const count = Math.ceil(all.length / per);       // how many views (spreads, or single pages)
  const [at, setAt] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const rm = reducedMotion();

  useEffect(() => {
    const r = () => setNarrow(innerWidth < 860);
    addEventListener('resize', r);
    document.documentElement.classList.add('is-dark');
    return () => { removeEventListener('resize', r); document.documentElement.classList.remove('is-dark'); };
  }, []);
  useEffect(() => { setAt(a => Math.min(a, count - 1)); }, [count]);

  const step = (d: number) => setAt(a => Math.max(0, Math.min(count - 1, a + d)));
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    addEventListener('keydown', k);
    let x0 = 0;
    const down = (e: TouchEvent) => { x0 = e.touches[0].clientX; };
    const up = (e: TouchEvent) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) step(d < 0 ? 1 : -1); };
    const el = root.current!;
    el.addEventListener('touchstart', down, { passive: true }); el.addEventListener('touchend', up);
    return () => { removeEventListener('keydown', k); el.removeEventListener('touchstart', down); el.removeEventListener('touchend', up); };
  }, [count]);

  // the book opens as you arrive: it rises and the first leaf settles flat
  useEffect(() => {
    if (rm) return;
    let ctx: gsap.Context | null = null, on = true;
    intro.then(() => { if (on) ctx = gsap.context(() => {
      gsap.from('.book', { y: 80, rotateX: 18, opacity: 0, duration: 1.4, ease: 'expo.out', delay: 0.35 });
      gsap.from('.about__bar > *', { y: 20, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.8 });
    }, root); });
    return () => { on = false; ctx?.revert(); };
  }, [rm]);

  /* leaves: spread layout. Left base = page 0; leaf k (front = page 2k+1, back = page 2k+2); the last
     right page sits under them. Single layout: each page is a leaf turned away to the left. */
  const leaves: { front: Page; back?: Page }[] = [];
  if (per === 2) for (let k = 0; k < count - 1; k++) leaves.push({ front: all[2 * k + 1], back: all[2 * k + 2] });
  else for (let k = 0; k < all.length - 1; k++) leaves.push({ front: all[k] });
  const base = per === 2 ? all[0] : null;
  const last = all[all.length - 1];
  const lastRight = per === 2 ? all[2 * (count - 1) + 1] : last;

  return (
    <div className="about" ref={root}>
      <p className="sr-only" aria-live="polite">{aboutBook.page} {at + 1} / {count}</p>
      <div className={`book${per === 1 ? ' book--single' : ''}${rm ? ' is-still' : ''}`}>
        {per === 2 && <div className="book__base book__base--left">{base!.body}</div>}
        <div className="book__base book__base--right">{lastRight ? lastRight.body : null}</div>
        {leaves.map((l, k) => {
          const turned = k < at;
          return (
            <div key={`${per}-${k}`} className={`leaf${turned ? ' is-turned' : ''}`}
              style={{ zIndex: turned ? 10 + k : 100 - k }} aria-hidden={per === 2 ? !(k === at || k === at - 1) : k !== at}>
              <div className="leaf__face leaf__face--front">{l.front.body}</div>
              {l.back && <div className="leaf__face leaf__face--back">{l.back.body}</div>}
            </div>
          );
        })}
      </div>
      <div className="about__bar">
        <button type="button" className="about__btn" onClick={() => step(-1)} disabled={at === 0} aria-label={aboutBook.prev}>←</button>
        <span className="about__count" aria-hidden="true">{at + 1} / {count}</span>
        <button type="button" className="about__btn" onClick={() => step(1)} disabled={at === count - 1} aria-label={aboutBook.next}>→</button>
      </div>
      <a className="about__back" href="/" onClick={e => { e.preventDefault(); go({ to: '/', label: 'shailja sharma' }); }}>{aboutBook.back}</a>
      <span className="sr-only">{glassHome.more}</span>
    </div>
  );
}

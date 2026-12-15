/* Inside the work (0122), after spencergabor.work's "more work" grid: square tiles of screens from the
 * three projects, three to a row (two on phones), on soft shadows with a slight tilt each.
 *  - as you scroll, the middle column drifts against the outer ones, and each tile rises and
 *    straightens into place as it comes into view;
 *  - hovering tips a tile towards the pointer in 3D and lifts it; a tile opens its case study
 *    (the diabetes tracker has none yet, so its tile is not a link).
 * Reduced motion: a still grid. Copy and tiles: content.ts → screens. */
import { useEffect, useRef } from 'react';
import { projects, screens } from '../content';
import { gsap, ScrollTrigger, reducedMotion } from '../lib/scroll';
import Title from './Title';

const byId = Object.fromEntries(projects.map(p => [p.id, p]));
const tilt = (i: number) => [-2.2, 1.4, -0.8, 2, -1.6, 0.9, 1.8, -1.2, 0.6][i % 9];

export default function Screens() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.batch('.tile', {
        start: 'top 92%', once: true,
        onEnter: els => gsap.from(els, { y: 90, rotation: (i: number) => (i % 2 ? 6 : -6), scale: 0.86, autoAlpha: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08 }),
      });
      // the middle column drifts against the outer ones
      const mm = gsap.matchMedia();
      mm.add('(min-width: 761px)', () => {
        gsap.fromTo('.tiles__col--1', { y: 120 }, { y: -120, ease: 'none', scrollTrigger: { trigger: '.tiles', start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  // hover: tip towards the pointer
  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse' || reducedMotion()) return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty('--rx', `${(-y * 12).toFixed(2)}deg`); el.style.setProperty('--ry', `${(x * 12).toFixed(2)}deg`);
  };
  const onLeave = (e: React.PointerEvent<HTMLElement>) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };

  // three columns, dealt left to right
  const cols: number[][] = [[], [], []];
  screens.tiles.forEach((_, i) => cols[i % 3].push(i));

  return (
    <section className="scr" id="screens" ref={root} aria-labelledby="scr-title">
      <Title id="scr-title" text={screens.title} sub={screens.sub} />
      <div className="tiles">
        {cols.map((col, c) => (
          <div key={c} className={`tiles__col tiles__col--${c}`}>
            {col.map(i => {
              const t = screens.tiles[i], p = byId[t.project];
              const img = <img src={t.src} alt={t.alt} loading="lazy" decoding="async" draggable={false} />;
              const style = { ['--t' as string]: `${tilt(i)}deg` } as React.CSSProperties;
              return p?.url
                ? <a key={i} className="tile" href={p.url} target="_blank" rel="noopener" style={style} onPointerMove={onMove} onPointerLeave={onLeave} title={p.title}>{img}<span className="tile__tag">{p.title}</span></a>
                : <div key={i} className="tile" style={style} onPointerMove={onMove} onPointerLeave={onLeave}>{img}<span className="tile__tag">{p?.title}</span></div>;
            })}
          </div>
        ))}
      </div>
    </section>
  );
}

/* Featured work (0122), after spencergabor.work's curved carousel: the projects as big cards on an
 * arc. The centre card stands straight; its neighbours sit lower, tilted away and partly off screen.
 * Click (or tap) a side card, swipe, or use the arrow keys, and the arc swings to bring it to the
 * centre; the pill under it names the project. The centre card opens its case study (a project
 * without one says so in the pill). The section's title rises in letter by letter, and the arc deals
 * its cards in as it comes into view.
 *
 * The projects are drawn twice round the arc so a card never has to fly across the middle when it
 * wraps: the ones that jump are far off screen. Copy: content.ts → featured, projects. */
import { useEffect, useRef, useState } from 'react';
import { featured, projects } from '../content';
import { gsap, ScrollTrigger, reducedMotion } from '../lib/scroll';
import Title from './Title';

const N = projects.length;
const SLOTS = [...projects, ...projects];          // twice round, so the wrap happens out of sight
const wrap = (d: number, m: number) => ((((d + m / 2) % m) + m) % m) - m / 2;

export default function Featured() {
  const [pos, setPos] = useState(0);                // which card is in the middle (unbounded)
  const root = useRef<HTMLElement>(null);
  const arc = useRef<HTMLDivElement>(null);
  const active = ((pos % N) + N) % N;
  const p = projects[active];

  // drag / swipe to turn the arc
  const drag = useRef<{ x: number; moved: boolean } | null>(null);
  const onDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, moved: false }; };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return;
    if (Math.abs(e.clientX - d.x) > 60) { setPos(v => v + (e.clientX < d.x ? 1 : -1)); d.x = e.clientX; d.moved = true; }
  };
  const onUp = () => { setTimeout(() => { drag.current = null; }, 0); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); setPos(v => v + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); setPos(v => v - 1); }
  };

  // as the section comes into view, the arc deals its cards in
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.arc__deal', {
        yPercent: 40, rotation: (i: number) => (i % 2 ? 10 : -10), autoAlpha: 0, duration: 1.2, ease: 'expo.out', stagger: 0.08,
        scrollTrigger: { trigger: arc.current, start: 'top 85%', once: true },
      });
      gsap.from('.feat__pill', { y: 16, autoAlpha: 0, duration: 0.9, ease: 'expo.out', delay: 0.3, scrollTrigger: { trigger: arc.current, start: 'top 85%', once: true } });
    }, root);
    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, []);

  return (
    <section className="feat" id="work" ref={root} aria-labelledby="feat-title">
      <Title id="feat-title" text={featured.title} sub={featured.sub} />
      <div className="arc" ref={arc} role="group" aria-roledescription="carousel" aria-label={featured.title}
        tabIndex={0} onKeyDown={onKey} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        {SLOTS.map((q, i) => {
          const d = wrap(i - pos, SLOTS.length);
          const centre = d === 0;
          const style = { ['--d' as string]: d, ['--ad' as string]: Math.abs(d), zIndex: 10 - Math.abs(d) } as React.CSSProperties;
          const body = <img src={featured.cards[q.id]} alt={centre ? q.alt : ''} draggable={false} loading="lazy" decoding="async" />;
          const hidden = Math.abs(d) > 1;
          return (
            <div key={i} className={`arc__slot${centre ? ' is-centre' : ''}${hidden ? ' is-away' : ''}`} style={style} aria-hidden={!centre}>
              <div className={Math.abs(d) <= 1 ? 'arc__deal' : ''}>
                {centre && q.url
                  ? <a className="arc__card" href={q.url} target="_blank" rel="noopener" aria-label={`${q.title}: ${featured.open}`} onClick={e => { if (drag.current?.moved) e.preventDefault(); }}>{body}</a>
                  : centre
                    ? <div className="arc__card">{body}</div>
                    : <button type="button" className="arc__card" tabIndex={hidden ? -1 : 0} aria-label={`Show ${q.title}`} onClick={() => { if (!drag.current?.moved) setPos(pos + d); }}>{body}</button>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="feat__pill" aria-live="polite">
        <span className="feat__name">{p.title}</span>
        <span className="feat__meta">{p.url ? p.meta : featured.soon}</span>
      </div>
    </section>
  );
}

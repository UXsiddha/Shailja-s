/* The journey: an editorial vertical timeline. A thin stem grows with scroll; the entry
 * nearest the middle of the screen is lit (a soft bevelled glass surface), the others stay
 * readable but quieter. No snapping, no pinning. */
import { useEffect, useRef, useState } from 'react';
import { experience } from '../content';
import { Accent, Ph } from './Work';

export default function Experience() {
  const list = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = list.current!;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const mid = innerHeight * 0.5;
      const p = Math.min(1, Math.max(0, (mid - r.top) / r.height));
      el.style.setProperty('--grow', p.toFixed(3));
      let best = 0, bestD = Infinity;
      Array.from(el.children).forEach((c, i) => {
        const cr = (c as HTMLElement).getBoundingClientRect();
        const d = Math.abs(cr.top + Math.min(cr.height, 260) / 2 - mid);
        if (d < bestD) { bestD = d; best = i; }
      });
      setActive(best);
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    update();
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section className="section journey" id="experience" aria-labelledby="exp-title">
      <div className="wrap journey__grid">
        <header className="journey__head">
          <p className="label" data-reveal><span className="seed" aria-hidden="true" />{experience.label}</p>
          <h2 className="h2" id="exp-title" data-reveal><Accent text={experience.heading} /></h2>
          <p className="lead" data-reveal>{experience.support}</p>
        </header>
        <ol className="tl" ref={list}>
          {experience.roles.map((r, i) => (
            <li key={i} className={`tl__item${i === active ? ' is-active' : ''}${i < active ? ' is-past' : ''}`} data-reveal>
              <span className="tl__node" aria-hidden="true" />
              <div className="tl__card">
                <p className="tl__dates label"><Ph text={r.dates} /></p>
                <h3 className="tl__company"><Ph text={r.company} /></h3>
                <p className="tl__role"><Ph text={r.role} /></p>
                <p className="tl__summary"><Ph text={r.summary} /></p>
                {r.contributions.length > 0 && (
                  <ul className="tl__list">
                    {r.contributions.map((c, j) => <li key={j}>{c}</li>)}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

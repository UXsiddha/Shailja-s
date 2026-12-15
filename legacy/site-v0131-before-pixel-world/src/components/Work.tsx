/* Work (0130): each project a big picture with a glass card laid over its lower corner, frosting the
 * picture beneath it: the title, the caption, the description and the link. They alternate sides.
 * The pictures still bend as you scroll (lib/bend.ts: a WebGL sheet that bows with the scroll's speed
 * and springs flat when you stop) and ease in a little on hover. The bend canvas is put straight into
 * <body> so no glass or transformed parent can trap it. Each card rises in, and its description lights
 * up word by word with the scroll.
 * Reduced motion, or no WebGL: the plain pictures, no bend. Copy: content.ts → workGrid, projects. */
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { projects, workGrid } from '../content';
import { gsap, reducedMotion, scrollVelocity } from '../lib/scroll';
import { startBend } from '../lib/bend';
import Title from './Title';
import Words from './Words';

export default function Work() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const imgs = [...root.current!.querySelectorAll<HTMLImageElement>('.wcard__media img')];
    const stop = startBend(canvas.current!, imgs, scrollVelocity);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.wcard').forEach(card => {
        gsap.from(card.querySelector('.wcard__media'), { yPercent: 12, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 88%', once: true } });
        gsap.from(card.querySelector('.wcard__glass'), { y: 80, opacity: 0, duration: 1.3, delay: 0.15, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 80%', once: true } });
      });
    }, root);
    return () => { stop(); ctx.revert(); };
  }, []);

  return (
    <section className="sec work" id="work" ref={root} aria-labelledby="work-title">
      {createPortal(<canvas className="work__gl" ref={canvas} aria-hidden="true" />, document.body)}
      <div className="sec__head">
        <Title id="work-title" text={workGrid.title} />
      </div>
      <div className="work__list">
        {projects.map((p, i) => {
          const c = workGrid.cards[p.id];
          return (
            <article key={p.id} className={`wcard${i % 2 ? ' wcard--flip' : ''}`}>
              <a className="wcard__media" href={p.url || undefined} target={p.url ? '_blank' : undefined} rel="noopener" tabIndex={-1}>
                <img src={c.src} alt={p.alt} decoding="async" draggable={false} />
              </a>
              <div className="wcard__glass glass">
                <h3 className="wcard__title">{c.title}</h3>
                <p className="wcard__cap">{c.caption}</p>
                <Words className="wcard__desc" text={p.description} />
                {p.url
                  ? <a className="btn btn--ink" href={p.url} target="_blank" rel="noopener">{workGrid.open}</a>
                  : <span className="btn btn--quiet">{workGrid.soon}</span>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

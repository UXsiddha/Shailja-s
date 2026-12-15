/* Work (0132), laid out after the reference's selected work: big pictures two to a row, each with a
 * small line on what it was, the description as the card's title, and "View case study". The pictures
 * still bend as you scroll (lib/bend.ts; the canvas is put straight into <body>). In the empty place
 * beside the last project Shailja (her picture as shared) stands with a speech bubble about the work;
 * pointing at a project makes her say what it is. Each card rises in, its description lighting up word
 * by word. Reduced motion, or no WebGL: the plain pictures, no bend.
 * Copy: content.ts → workGrid, projects, sectionLabels, story. */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { projects, sectionLabels, story, workGrid } from '../content';
import { gsap, reducedMotion, scrollVelocity } from '../lib/scroll';
import { startBend } from '../lib/bend';
import Title from './Title';
import Words from './Words';

export default function Work() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [say, setSay] = useState(story.work[0]);

  useEffect(() => {
    if (reducedMotion()) return;
    const imgs = [...root.current!.querySelectorAll<HTMLImageElement>('.wcard__media img')];
    const stop = startBend(canvas.current!, imgs, scrollVelocity, 22);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.wcard, .work__me').forEach((card, i) =>
        gsap.from(card, { y: 100, opacity: 0, duration: 1.3, delay: (i % 2) * 0.12, ease: 'expo.out', scrollTrigger: { trigger: card, start: 'top 92%', once: true } }));
    }, root);
    return () => { stop(); ctx.revert(); };
  }, []);

  return (
    <section className="sec work" id="work" ref={root} aria-labelledby="work-title">
      {createPortal(<canvas className="work__gl" ref={canvas} aria-hidden="true" />, document.body)}
      <div className="sec__head"><Title id="work-title" text={sectionLabels.work} /></div>
      <div className="work__grid">
        {projects.map(p => {
          const c = workGrid.cards[p.id];
          return (
            <article key={p.id} className="wcard" onPointerEnter={() => setSay(story.cards[p.id])} onPointerLeave={() => setSay(story.work[1])}>
              <a className="wcard__media" href={p.url || undefined} target={p.url ? '_blank' : undefined} rel="noopener" tabIndex={-1}>
                <img src={c.src} alt={p.alt} decoding="async" draggable={false} />
              </a>
              <p className="wcard__cap"><b>{c.title}</b> {c.caption}</p>
              <Words as="h3" className="wcard__desc" text={p.description} />
              {p.url
                ? <a className="wcard__go" href={p.url} target="_blank" rel="noopener">{workGrid.open} <span aria-hidden="true">→</span></a>
                : <span className="wcard__go is-soon">{workGrid.soon}</span>}
            </article>
          );
        })}
        <div className="work__me" aria-live="polite">
          <span className="bubble bubble--left">{say}</span>
          <img src="/assets/avatar/shailja.webp" alt="" draggable={false} />
        </div>
      </div>
    </section>
  );
}

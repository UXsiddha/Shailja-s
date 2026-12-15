/* Work (0135), after the work page of oorjakapoor.com, in this site's light theme: a big serif "Selected
 * work" in the sunset orange, then one row per project between hairlines (its name in large serif, a line
 * on what it was, and an orange "View case study" button), and under it a wide gallery strip of that
 * project's pictures that drifts sideways as you scroll past. The pictures still bend with the scroll's
 * speed (lib/bend.ts: a WebGL sheet over each picture, the canvas in <body>) and ease in on hover.
 * No project numbers (the owner's rule against numbered labels). Reduced motion, or no WebGL: the plain
 * pictures, no drift. Copy: content.ts → projects, workGrid, workGallery, sectionLabels. */
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { projects, sectionLabels, workGallery, workGrid } from '../content';
import { gsap, reducedMotion, scrollVelocity } from '../lib/scroll';
import { startBend } from '../lib/bend';
import Title from './Title';

export default function Work() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const imgs = [...root.current!.querySelectorAll<HTMLImageElement>('.wr__pic img')];
    const stop = startBend(canvas.current!, imgs, scrollVelocity, 14);
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.wr').forEach((row, i) => {
        gsap.from(row.querySelectorAll('.wr__head > *'), { y: 40, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: row, start: 'top 85%', once: true } });
        gsap.from(row.querySelectorAll('.wr__pic'), { y: 80, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: row, start: 'top 75%', once: true } });
        // the strip drifts sideways as the row passes (alternating directions)
        gsap.fromTo(row.querySelector('.wr__strip'), { xPercent: i % 2 ? -6 : 0 }, { xPercent: i % 2 ? 0 : -6, ease: 'none', scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
      gsap.from('.work__rule', { scaleX: 0, transformOrigin: '0 50%', duration: 1.2, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.work__rows', start: 'top 85%', once: true } });
    }, root);
    return () => { stop(); ctx.revert(); };
  }, []);

  return (
    <section className="work" id="work" ref={root} aria-labelledby="work-title">
      {createPortal(<canvas className="work__gl" ref={canvas} aria-hidden="true" />, document.body)}
      <Title id="work-title" text={sectionLabels.work} className="work__title" />
      <div className="work__rows">
        {projects.map(p => {
          const c = workGrid.cards[p.id];
          return (
            <article key={p.id} className="wr">
              <span className="work__rule" aria-hidden="true" />
              <div className="wr__head">
                <h3 className="wr__name">{c.title}</h3>
                <p className="wr__desc">{p.description}</p>
                {p.url
                  ? <a className="wr__go" href={p.url} target="_blank" rel="noopener">{workGrid.open} <span aria-hidden="true">↗</span></a>
                  : <span className="wr__go is-soon">{workGrid.soon}</span>}
              </div>
              <div className="wr__view">
                <div className="wr__strip">
                  {(workGallery[p.id] ?? [c.src]).map((src, i) => (
                    <a key={src} className={`wr__pic wr__pic--${i % 3}`} href={p.url || undefined} target={p.url ? '_blank' : undefined} rel="noopener" tabIndex={-1}>
                      <img src={src} alt={i === 0 ? p.alt : ''} decoding="async" draggable={false} />
                    </a>
                  ))}
                </div>
              </div>
            </article>
          );
        })}
        <span className="work__rule" aria-hidden="true" />
      </div>
    </section>
  );
}

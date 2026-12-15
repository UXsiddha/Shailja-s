/* Work (0123; made quieter in 0129): the projects one under another in the column beside Shailja, each a
 * big picture with its title and a one line caption under it. The pictures bend as you scroll
 * (lib/bend.ts: a WebGL sheet that bows with the scroll's speed and springs flat when you stop) and
 * ease in a little on hover, where the project's description rises over the picture.
 * As each project passes the middle of the screen, Shailja tells you what it is (World.tsx).
 * Reduced motion, or no WebGL: the plain pictures, no bend. Copy: content.ts → workGrid, projects. */
import { useEffect, useRef } from 'react';
import { projects, workGrid } from '../content';
import { reducedMotion, scrollVelocity } from '../lib/scroll';
import { startBend } from '../lib/bend';
import Title from './Title';
import { cue } from '../lib/story';

export default function Work() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const imgs = [...root.current!.querySelectorAll<HTMLImageElement>('.wcard__media img')];
    return startBend(canvas.current!, imgs, scrollVelocity);
  }, []);

  return (
    <section className="sec work" id="work" ref={root} aria-labelledby="work-title">
      <canvas className="work__gl" ref={canvas} aria-hidden="true" />
      <Title id="work-title" text={workGrid.title} />
      <div className="work__list">
        {projects.map(p => {
          const c = workGrid.cards[p.id];
          const inner = (
            <>
              <div className="wcard__media">
                <img src={c.src} alt={p.alt} decoding="async" draggable={false} />
                <p className="wcard__over">{p.description}</p>
              </div>
              <div className="wcard__text">
                <h3 className="wcard__title">{c.title}</h3>
                <p className="wcard__cap">{c.caption}</p>
                <span className="wcard__go">{p.url ? workGrid.open : workGrid.soon}</span>
              </div>
            </>
          );
          const props = {
            className: 'wcard',
            'data-card': p.id,
            onPointerEnter: (e: React.PointerEvent<HTMLElement>) => cue({ kind: 'card', id: p.id, el: e.currentTarget }),
            onPointerLeave: () => cue({ kind: 'leave' }),
            onFocus: (e: React.FocusEvent<HTMLElement>) => cue({ kind: 'card', id: p.id, el: e.currentTarget }),
            onBlur: () => cue({ kind: 'leave' }),
          };
          return p.url
            ? <a key={p.id} href={p.url} target="_blank" rel="noopener" {...props}>{inner}</a>
            : <div key={p.id} {...props}>{inner}</div>;
        })}
      </div>
    </section>
  );
}

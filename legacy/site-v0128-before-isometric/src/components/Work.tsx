/* Work (0123), after varunkhandelwal.in's: the projects as cards in a soft rounded panel, two to a row
 * with the first across the top. Each card is its picture with the title and a one-line caption under
 * it. On hover the picture eases in a little, a dark wash rises from its foot with the project's
 * description, and a small label follows the pointer ("View case study", or "Case study soon" for a
 * project without one). The cards rise and unclip into view as you scroll to them.
 * Reduced motion: all in place, no following label. Copy: content.ts → workGrid, projects. */
import { useEffect, useRef } from 'react';
import { projects, workGrid } from '../content';
import { gsap, ScrollTrigger, reducedMotion } from '../lib/scroll';
import Title from './Title';
import { cue } from '../lib/story';

export default function Work() {
  const root = useRef<HTMLElement>(null);
  const tag = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.set('.wcard', { y: 70, autoAlpha: 0 });
      gsap.set('.wcard__media', { clipPath: 'inset(14% 4% 0% 4% round 18px)' });
      ScrollTrigger.batch('.wcard', {
        start: 'top 90%', once: true,
        onEnter: els => {
          gsap.to(els, { y: 0, autoAlpha: 1, duration: 1.2, ease: 'expo.out', stagger: 0.12 });
          gsap.to(els.map(e => e.querySelector('.wcard__media')), { clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.4, ease: 'expo.out', stagger: 0.12 });
        },
      });
    }, root);
    // the label that follows the pointer
    const el = tag.current!;
    const xTo = gsap.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse') { xTo(e.clientX + 16); yTo(e.clientY + 18); } };
    addEventListener('pointermove', move, { passive: true });
    return () => { ctx.revert(); removeEventListener('pointermove', move); };
  }, []);

  const show = (text: string) => { const el = tag.current; if (!el || reducedMotion()) return; el.textContent = text; el.classList.add('is-on'); };
  const hide = () => tag.current?.classList.remove('is-on');

  return (
    <section className="work" id="work" ref={root} aria-labelledby="work-title">
      <Title id="work-title" text={workGrid.title} />
      <div className="work__panel glass">
        {projects.map((p, i) => {
          const c = workGrid.cards[p.id];
          const inner = (
            <>
              <div className="wcard__media">
                <img src={c.src} alt={p.alt} loading="lazy" decoding="async" draggable={false} />
                <p className="wcard__over">{p.description}</p>
              </div>
              <h3 className="wcard__title">{c.title}</h3>
              <p className="wcard__cap">{c.caption}{p.url ? '' : `, ${workGrid.soon.toLowerCase()}`}</p>
            </>
          );
          const props = {
            className: `wcard${i === 0 ? ' wcard--wide' : ''}`,
            onPointerEnter: (e: React.PointerEvent<HTMLElement>) => { if (e.pointerType === 'mouse') show(p.url ? workGrid.open : workGrid.soon); cue({ kind: 'card', id: p.id, el: e.currentTarget }); },
            onPointerLeave: () => { hide(); cue({ kind: 'leave' }); },
            onFocus: (e: React.FocusEvent<HTMLElement>) => cue({ kind: 'card', id: p.id, el: e.currentTarget }),
            onBlur: () => cue({ kind: 'leave' }),
          };
          return p.url
            ? <a key={p.id} href={p.url} target="_blank" rel="noopener" {...props}>{inner}</a>
            : <div key={p.id} {...props}>{inner}</div>;
        })}
      </div>
      <div className="work__tag" ref={tag} aria-hidden="true" />
    </section>
  );
}

/* The hero (0130), after bikiron.in's: a big plain introduction on the left ("hi, i am / shailja sharma"),
 * the roles and one line on the work under it, and two buttons. On the right, her picture exactly as she
 * shared it, rising out of a glass disc; it drifts a little towards the pointer (the whole picture,
 * transforms only). The letters rise in once on load; as you scroll away the hero sinks back (it slides,
 * shrinks a touch and fades, scrubbed) so Work comes up over it.
 * Reduced motion: all in place. Copy: content.ts → home, glassHome, navBar. */
import { useEffect, useRef, useState } from 'react';
import { glassHome, home, navBar } from '../content';
import { gsap, intro, reducedMotion } from '../lib/scroll';
import { go } from '../lib/route';

/* "a product designer, vibe coder and a curious thinker" */
const tagline = home.roles.map(r => r.text).reduce((a, t, i, all) => a + (i === 0 ? '' : i === all.length - 1 ? ' and ' : ', ') + t, '');
const [l1, l2] = ['hi, i am', 'shailja sharma'];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const pic = useRef<HTMLDivElement>(null);
  const [inn, setIn] = useState(false);
  useEffect(() => { let on = true; intro.then(() => requestAnimationFrame(() => on && setIn(true))); return () => { on = false; }; }, []);
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to('.hero__copy', { yPercent: -18, scale: 0.94, opacity: 0, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom 20%', scrub: true } });
      gsap.to('.hero__art', { yPercent: -30, ease: 'none', scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true } });
    }, root);
    const x = gsap.quickTo(pic.current!, 'x', { duration: 1.2, ease: 'power3.out' });
    const y = gsap.quickTo(pic.current!, 'y', { duration: 1.2, ease: 'power3.out' });
    const move = (e: PointerEvent) => { x((e.clientX / innerWidth - 0.5) * 22); y((e.clientY / innerHeight - 0.5) * 14); };
    addEventListener('pointermove', move, { passive: true });
    return () => { ctx.revert(); removeEventListener('pointermove', move); };
  }, []);

  let n = 0;
  const letters = (s: string) => s.split(' ').map((w, wi) => (
    <span className="hero__w" key={wi}>{[...w].map((ch, ci) => <span className="hero__l" key={ci} style={{ ['--i' as string]: n++ }}>{ch}</span>)}</span>
  ));
  return (
    <section id="top" ref={root} className={`hero${inn ? ' is-in' : ''}`} aria-labelledby="hero-title">
      <div className="hero__copy">
        <p className="hero__chip glass">{glassHome.role}</p>
        <h1 className="hero__title" id="hero-title" tabIndex={-1}>
          <span className="sr-only">{l1} {l2}, {tagline}.</span>
          <span aria-hidden="true"><span className="hero__line">{letters(l1)}</span><span className="hero__line hero__line--name">{letters(l2)}</span></span>
        </h1>
        <p className="hero__tag" aria-hidden="true">{tagline}</p>
        <p className="hero__intro">{glassHome.intro}</p>
        <div className="hero__ctas">
          <a className="btn btn--peach" href="/#connect" onClick={e => { e.preventDefault(); go({ id: 'connect', label: navBar.links[3].label }); }}>{navBar.links[3].label}</a>
          <a className="btn glass" href="/#work" onClick={e => { e.preventDefault(); go({ id: 'work', label: glassHome.work }); }}>{glassHome.work}</a>
        </div>
      </div>
      <div className="hero__art" aria-hidden="true">
        <div className="hero__pic" ref={pic}>
          <span className="hero__disc glass" />
          <span className="hero__me"><img src="/assets/avatar/shailja.webp" alt="" draggable={false} /></span>
        </div>
      </div>
    </section>
  );
}

/* About (its own page, /about): from the sky straight down into a field of sunflowers.
 *
 * The page opens in the clouds (Sky.tsx) with "Beyond the pixels." As you scroll you drop: a puff of
 * mist as you pass through the cloud, and the camera comes down into a sunflower field drawn in
 * particles (Field.tsx), which moves in the wind and parts around the pointer. The words sit over the
 * field on frosted glass, with the way on (glass buttons) at the end. Copy: content.ts → about.
 * Motion: GSAP ScrollTrigger, scrubbed; transforms and opacity only. Motion off: no mist, the field
 * holds still (it still follows the scroll), the words are simply there. */
import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { about } from '../content';
import { goTo, useMotionOff } from '../lib/motion';
import { navigate } from '../lib/route';
import { Arrow, Ph, SecLabel } from './bits';
import Field from './Field';

export default function About() {
  const ref = useRef<HTMLElement>(null);
  const off = useMotionOff();
  const touch = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches;

  useGSAP(() => {
    if (off) return;
    const q = gsap.utils.selector(ref.current);
    // the title rises and fades as you drop; the mist thickens as you pass through the cloud, then clears
    gsap.timeline({ scrollTrigger: { trigger: q('.af__hero')[0], start: 'top top', end: 'bottom top', scrub: true } })
      .to(q('.af__hero > *'), { yPercent: -40, autoAlpha: 0, ease: 'power1.in', stagger: 0.04 }, 0);
    gsap.timeline({ scrollTrigger: { trigger: q('.af__fall')[0], start: 'top bottom', end: 'bottom center', scrub: true } })
      .fromTo(q('.af__mist')[0], { autoAlpha: 0 }, { autoAlpha: 1, ease: 'power1.in', duration: 0.45 }, 0)
      .to(q('.af__mist')[0], { autoAlpha: 0, ease: 'power1.out', duration: 0.55 }, 0.45);
  }, { scope: ref, dependencies: [off], revertOnUpdate: true });

  const c = about;
  return (
    <section className={`af${off ? ' is-still' : ''}`} id="about" aria-labelledby="about-title" ref={ref}>
      <Field />
      <i className="af__mist" aria-hidden="true" />
      <div className="af__hero wrap">
        <SecLabel n="">{c.label}</SecLabel>
        <h1 className="af__title" id="about-title">{c.hello[0]} {c.hello[1]}</h1>
        <p className="af__drop">{c.drop} <Arrow dir="down" /></p>
      </div>
      <div className="af__fall" aria-hidden="true" />
      <div className="af__body wrap">
        <div className="af__intro glass" data-reveal>
          <p className="af__hi">{c.intro.hi}</p>
          {c.intro.lines.map(l => <p key={l} className="af__line">{l}</p>)}
        </div>
        <div className="af__cards">
          {c.cards.map(k => (
            <article key={k.title} className="af__card glass" data-reveal>
              <h2 className="af__h">{k.title}</h2>
              <p>{k.text}</p>
              {'tags' in k && k.tags && <ul className="af__tags">{k.tags.map(t => <li key={t}>{t}</li>)}</ul>}
            </article>
          ))}
        </div>
        <div className="af__little glass" data-reveal>
          <h2 className="af__h">{c.little.title}</h2>
          <dl>{c.little.items.map(i => <div key={i.k}><dt>{i.k}</dt><dd>{i.v}</dd></div>)}</dl>
          <Ph as="p" className="af__aside" text={c.aside} />
        </div>
        <div className="af__ctas" data-reveal>
          <a className="gbtn" href="/#work" onClick={e => { e.preventDefault(); navigate('/', '#work'); }}>{c.ctas.work} <Arrow /></a>
          <a className="gbtn gbtn--quiet" href="#contact" onClick={e => goTo(e, '#contact')}>{c.ctas.hello}</a>
        </div>
        {!off && <p className="af__hint">{touch ? c.hintTouch : c.hint}</p>}
      </div>
    </section>
  );
}

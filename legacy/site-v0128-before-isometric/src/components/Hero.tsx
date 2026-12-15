/* The hero (0127, after motionsites.ai's "Pulse 3D": a big playful character on a vivid stage with
 * calligraphy behind it). A full-bleed sunflower-yellow stage (the yellow of her avatar's own picture)
 * with her name written large in drifting italic script behind; "hi, i am shailja sharma" rises in
 * letter by letter at the top; the roles with their pixel icons sit bottom left and a "Let's connect"
 * button bottom right. Shailja's avatar stands in the middle: she is drawn by Companion.tsx (fixed on
 * the page, so she can come along as you scroll), not here. The preloader's stickers land around her
 * (HeroStickers.tsx) and butterflies wander about and land on her (lib/butterflies.ts).
 * The sunflower garden that grew from the letters (0120 to 0126) was removed here; it is kept in
 * lib/garden.ts (its sunflower is still drawn for the stickers) and legacy/site-v0127-before-avatar/.
 * Reduced motion: everything in place. Copy: content.ts → home, navBar, site. */
import { useEffect, useRef, useState } from 'react';
import { home, navBar, site } from '../content';
import Glitch from './Glitch';
import HeroStickers from './HeroStickers';
import { createButterflies } from '../lib/butterflies';
import { gsap, intro, reducedMotion, scrollToId } from '../lib/scroll';
import { cue, her } from '../lib/story';

/* "a product designer, vibe coder and a curious thinker" */
const tagline = home.roles.map(r => r.text).reduce((a, t, i, all) => a + (i === 0 ? '' : i === all.length - 1 ? ' and ' : ', ') + t, '');
/* where butterflies may land on her (fractions of her picture): her sunglasses, her hand, her shoulders */
const SPOTS = [[0.41, 0.128], [0.56, 0.135], [0.665, 0.172], [0.27, 0.64], [0.83, 0.6]];

export default function Hero() {
  const hero = useRef<HTMLElement>(null);
  const flies = useRef<HTMLCanvasElement>(null);
  const [inn, setIn] = useState(false);
  const [typed, setTyped] = useState(false);

  useEffect(() => {
    let t = 0;
    intro.then(() => { setIn(true); t = window.setTimeout(() => setTyped(true), reducedMotion() ? 0 : 1600); });
    return () => clearTimeout(t);
  }, []);

  // the stage rounds off and settles back a little as you scroll away from it
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.to('.hero__stage', {
        clipPath: 'inset(0% 2.5% 4% 2.5% round 0px 0px 48px 48px)', ease: 'none',
        scrollTrigger: { trigger: hero.current, start: 'top top', end: 'bottom top', scrub: 0.4 },
      });
      gsap.to('.hero__copy', { y: -80, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: hero.current, start: 'top top', end: '60% top', scrub: 0.4 } });
    }, hero);
    return () => ctx.revert();
  }, []);

  // butterflies, once the line is in: they wander round and now and then land on her
  useEffect(() => {
    if (!typed || reducedMotion()) return;
    const cv = flies.current!;
    return createButterflies(cv, {
      count: innerWidth < 700 ? 2 : 3,
      spots: () => {
        const el = her.el; if (!el || her.docked > 0.02) return [];
        const r = el.getBoundingClientRect(), c = cv.getBoundingClientRect();
        return SPOTS.map(([u, v]) => ({ x: r.left + u * r.width - c.left, y: r.top + v * r.height - c.top, r: 0 }));
      },
      onRest: pt => {
        const c = cv.getBoundingClientRect();
        her.avatar?.lookAt(pt ? { x: pt.x + c.left, y: pt.y + c.top } : null);
        if (pt) her.avatar?.setMood('smile', 2600);
      },
    });
  }, [typed]);

  let n = 0;
  return (
    <section id="hero" className={`hero${inn ? ' is-in' : ''}${typed ? ' is-typed' : ''}`} ref={hero} aria-labelledby="hero-title">
      <div className="hero__stage" aria-hidden="true">
        <div className="hero__script">
          {[0, 1, 2, 3].map(i => <div key={i} className="hero__scriptrow">{Array(6).fill(site.first.toLowerCase()).join(' ')}</div>)}
        </div>
      </div>
      <div className="hero__copy">
        <h1 className="hero__title" id="hero-title">
          <span className="sr-only">{home.hello}, {tagline}.</span>
          <span aria-hidden="true">
            {home.hello.split(' ').map((w, wi) => (
              <span className="hero__w" key={wi}>
                {[...w].map((ch, ci) => <span className="hero__l" key={ci} style={{ ['--i' as string]: n++ }}>{ch}</span>)}
              </span>
            ))}
          </span>
        </h1>
      </div>
      <p className="hero__tag" aria-hidden="true">
        {home.roles.map((r, i) => (
          <span key={r.text}>
            <span className="hero__role">{r.text}<Glitch icon={r.icon} i={i} />{i < home.roles.length - 2 ? ',' : ''}</span>
            {i < home.roles.length - 2 ? ' ' : i === home.roles.length - 2 ? ' and ' : ''}
          </span>
        ))}
      </p>
      <a className="hero__cta" href="#connect"
        onClick={e => { e.preventDefault(); scrollToId('connect'); }}
        onPointerEnter={e => cue({ kind: 'love', el: e.currentTarget })} onPointerLeave={() => cue({ kind: 'leave' })}
        onFocus={e => cue({ kind: 'love', el: e.currentTarget })} onBlur={() => cue({ kind: 'leave' })}>
        {navBar.links[3].label}
      </a>
      <canvas className="hero__flies" ref={flies} aria-hidden="true" />
      <HeroStickers />
    </section>
  );
}

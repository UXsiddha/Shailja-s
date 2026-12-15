/* The hero (0129): clean and light. A white page with "hi, i am shailja sharma" large on the left,
 * the roles under it in sage italic, and a "Let's connect" button. Shailja herself stands on the right,
 * on the first slab of the isometric world (World.tsx draws her and the world, fixed behind the page),
 * and says hello. The letters rise in once; nothing else moves.
 * The yellow stage, drifting script, butterflies, stickers and glitch icons of 0124 to 0128 are gone;
 * they are kept in legacy/site-v0128-before-isometric/. Reduced motion: all in place.
 * Copy: content.ts → home, navBar. */
import { useEffect, useState } from 'react';
import { home, navBar } from '../content';
import { scrollToId } from '../lib/scroll';
import { cue } from '../lib/story';

/* "a product designer, vibe coder and a curious thinker" */
const tagline = home.roles.map(r => r.text).reduce((a, t, i, all) => a + (i === 0 ? '' : i === all.length - 1 ? ' and ' : ', ') + t, '');

export default function Hero() {
  const [inn, setIn] = useState(false);
  useEffect(() => { const t = requestAnimationFrame(() => setIn(true)); return () => cancelAnimationFrame(t); }, []);

  let n = 0;
  return (
    <section id="hero" className={`hero${inn ? ' is-in' : ''}`} aria-labelledby="hero-title">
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
        <p className="hero__tag" aria-hidden="true">{tagline}</p>
        <a className="hero__cta" href="#connect"
          onClick={e => { e.preventDefault(); scrollToId('connect'); }}
          onPointerEnter={e => cue({ kind: 'love', el: e.currentTarget })} onPointerLeave={() => cue({ kind: 'leave' })}
          onFocus={e => cue({ kind: 'love', el: e.currentTarget })} onBlur={() => cue({ kind: 'leave' })}>
          {navBar.links[3].label}
        </a>
      </div>
    </section>
  );
}

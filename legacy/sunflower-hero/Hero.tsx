/* The hero: copy on the left, a particle sunflower (Sunflower.tsx) growing up from the
 * bottom of the screen on the right, passing clouds behind everything (Sky.tsx).
 *
 * The headline is three lines from the brief. On its own, the emphasis moves from line
 * to line: the active line darkens and its letters lift in a small wave, its full stop
 * turns sunflower gold, and the others rest in a softer grey. It pauses while the hero
 * is off screen or the tab is hidden; with Motion off all three lines are simply ink. */
import { useEffect, useRef, useState } from 'react';
import { hero, site } from '../content';
import { goTo, useMotionOff } from '../lib/motion';
import { Arrow, Ph } from './bits';
import Sunflower from './Sunflower';

function HLine({ text, index, active, gen }: { text: string; index: number; active: boolean; gen: number }) {
  const words = text.replace(/\.$/, '').split(' ');
  let n = 0;
  return (
    <span className={`hl${active ? ' is-on' : ''}`} style={{ ['--l' as string]: index }}>
      {/* re-keyed on activation so the wave replays */}
      <span className="hl__in" key={active ? `on${gen}` : 'off'}>
        {words.map((w, wi) => (
          <span key={wi}>
            <span className="hl__word">
              {Array.from(w).map(ch => <span key={n} className="c" style={{ ['--i' as string]: n++ }}>{ch}</span>)}
              {wi === words.length - 1 && <span className="hl__dot">.</span>}
            </span>
            {wi < words.length - 1 && ' '}
          </span>
        ))}
      </span>
    </span>
  );
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const off = useMotionOff();
  const touch = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches;
  const [gen, setGen] = useState(0);

  useEffect(() => {
    if (off) return;
    const el = ref.current!;
    let visible = true, timer = 0;
    const schedule = () => {
      clearTimeout(timer);
      if (!visible || document.hidden) return;
      timer = window.setTimeout(() => { setGen(g => g + 1); schedule(); }, hero.beat);
    };
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; schedule(); }, { threshold: 0.2 });
    io.observe(el);
    document.addEventListener('visibilitychange', schedule);
    return () => { io.disconnect(); clearTimeout(timer); document.removeEventListener('visibilitychange', schedule); };
  }, [off]);

  const active = off ? -1 : gen % hero.lines.length;

  return (
    <section className={`hero${off ? ' is-still' : ''}`} id="top" ref={ref} aria-labelledby="hero-title">
      <Sunflower heroRef={ref} />
      <div className="hero__copy">
        <p className="hero__where eyebrow eyebrow--rule">{hero.where}</p>
        <h1 className="hero__title" id="hero-title">
          <span className="sr-only">{site.first} {site.last}. </span>
          {hero.lines.map((l, i) => <HLine key={l} text={l} index={i} active={i === active} gen={gen} />)}
        </h1>
        <p className="hero__support">{hero.support}</p>
        <div className="hero__ctas">
          <a className="btn btn--solid" href={hero.primary.href} onClick={e => goTo(e, hero.primary.href)}>{hero.primary.label} <Arrow dir="down" /></a>
          <a className="btn btn--line" href={hero.secondary.href} onClick={e => goTo(e, hero.secondary.href)}>{hero.secondary.label}</a>
        </div>
      </div>
      <div className="hero__foot">
        <Ph className="eyebrow" text={site.location} />
        <p className="hero__hint">{off ? '' : touch ? hero.hintTouch : hero.hint}</p>
        <a className="hero__scroll roll-host" href="#statement" onClick={e => goTo(e, '#statement')}>
          Scroll <Arrow dir="down" />
        </a>
      </div>
    </section>
  );
}

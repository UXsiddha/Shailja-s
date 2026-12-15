import { Fragment, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useStore } from '../../lib/store';
import { goTo } from '../../lib/nav';
import { navigate } from '../../lib/router';
import { hero2 } from '../../content';
import HeroObjects from './HeroObjects';

/* Hero (decisions 0084, 0086): an oversized three-line statement with one word in the warm accent, a quiet
 * support line and the two actions, centred; three real objects at the edges (HeroObjects); a soft light-to-dusk
 * atmosphere behind (.hx-dusk). 0086 simplified it: no cursor blob, no lens, three objects instead of seven, no
 * butterflies over the hero. Entrance: words rise from behind their masks. Leaving: the statement recedes.
 * Previous versions: legacy/hero-v12-art-lens, legacy/hero-v11-geist-blob. */

const ACCENT = new Set(hero2.accent);

export default function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const ready = useStore(s => s.introDone);
  const reduce = useReducedMotion();
  const [away, setAway] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    // while the hero is in view the page's butterflies step out of it (decision 0086)
    const io = new IntersectionObserver(([e]) => { setAway(!e.isIntersecting); document.documentElement.dataset.hero = e.isIntersecting ? 'in' : 'out'; }, { threshold: 0.35 });
    io.observe(el); return () => io.disconnect();
  }, []);
  // leaving: the statement recedes as Work rises over it
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const op = useTransform(scrollYProgress, [0, 0.75], [1, reduce ? 1 : 0.15]);
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -90]);
  const sc = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.96]);

  /* the statement's words, each behind its own mask for the entrance */
  const lines = () => {
    let w = 0;  // word index, for the entrance stagger
    return hero2.lines.map((line, li) => (
      <Fragment key={li}>
        {li > 0 && <br className="hx__br" />}
        {li > 0 && ' '}
        <span className="hx__line">
          {line.map((t, k) => (
            <Fragment key={k}>
              {k > 0 ? ' ' : ''}
              <span className="hx__m" aria-hidden="true">
                <span className={`hx__w${ACCENT.has(t) ? ' hx__w--warm' : ''}`} style={{ '--d': w++ } as React.CSSProperties}>{t}</span>
              </span>
            </Fragment>
          ))}
        </span>
      </Fragment>
    ));
  };
  return (
    <section id="hello" ref={ref} className={`hx hx--art${ready ? ' is-ready' : ''}${away ? ' is-away' : ''}`} aria-labelledby="hx-title" data-chapter="hello">
      <div className="hx-dusk" aria-hidden="true" />
      <motion.div className="hx__inner" style={{ opacity: op, y, scale: sc }}>
        <h1 id="hx-title" className="hx__title" aria-label={hero2.sentence}>{lines()}</h1>
        <p className="hx__sub">{hero2.support}</p>
        <div className="hx__actions">
          <a className="btn btn--dark btn--lg hx__cta" href="/#work" onClick={e => { e.preventDefault(); goTo('work'); }}>
            {hero2.cta} <ArrowDown size={16} aria-hidden="true" />
          </a>
          <a className="hx__link" href="/about" onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); navigate('/about'); }}>
            {hero2.secondary} <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
      </motion.div>
      <HeroObjects host={ref} away={away} />
    </section>
  );
}

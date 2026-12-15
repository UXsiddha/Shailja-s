import { Fragment, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { useStore } from '../../lib/store';
import { goTo } from '../../lib/nav';
import { navigate } from '../../lib/router';
import { hero2 } from '../../content';
import HeroBlob from './HeroBlob';
import HeroObjects from './HeroObjects';
import HeroLens from './HeroLens';

/* Hero (decision 0084), after rezwanul.com's art direction, in Shailja's own palette and copy.
 * An oversized three-line statement (hero display face behind --hero-display, a stand-in until the typography
 * reference arrives), one word in the warm accent, the support line and the actions; her things float around it
 * at different depths (HeroObjects). The background turns from the morning sky to a soft navy towards the bottom of
 * the hero and lets go of it again before Work, so it reads as one environment (.hx-dusk). The soft light still
 * follows the pointer (HeroBlob), behind the words and the objects.
 * Entrance: words rise from behind their masks, a gentle wave. Leaving: the statement recedes as Work comes up.
 * Previous hero (centred Geist with inline objects): legacy/hero-v11-geist-blob. */

const ACCENT = new Set(hero2.accent);

export default function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const ready = useStore(s => s.introDone);
  const reduce = useReducedMotion();
  const [away, setAway] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting), { threshold: 0 });
    io.observe(el); return () => io.disconnect();
  }, []);
  // leaving: the statement recedes as Work rises over it
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const op = useTransform(scrollYProgress, [0, 0.75], [1, reduce ? 1 : 0.15]);
  const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -90]);
  const sc = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.96]);

  const tw = useRef<HTMLDivElement>(null);
  /* the statement's words; rendered twice: the heading, and the lens's magnified copy (same layout, same stagger) */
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
      <HeroBlob host={ref} away={away} />
      <motion.div className="hx__inner" style={{ opacity: op, y, scale: sc }}>
        <div ref={tw} className="hx__tw">
          <h1 id="hx-title" className="hx__title" aria-label={hero2.sentence}>{lines()}</h1>
          <HeroLens wrap={tw}>{lines()}</HeroLens>
        </div>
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

import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { store, useStore } from '../../lib/store';
import { goTo } from '../../lib/nav';
import { navigate } from '../../lib/router';
import { hero2 } from '../../content';
import RioObject from './inline/RioObject';
import MugObject from './inline/MugObject';
import LampObject from './inline/LampObject';
import ToolsInline from './inline/ToolsInline';
import HeroMosaic from './HeroMosaic';

/* Hero (decisions 0059, 0072) — typography tells the story, the illustrations bring the words to life.
 * One centred, art-directed statement with Shailja's things set inline like visual words:
 *   I'm Shailja [Rio], a / product designer [tools] who / turns complex problems / into [lamp] thoughtful / digital experiences.[mug]
 * Line breaks are fixed from tablet up (<br class="hx__br">); on phones the sentence wraps naturally (balanced).
 * Each illustration is a fixed em-sized box; every reaction is a transform inside it, so the words never move.
 * Entrance: words rise from behind their own mask, a gentle wave; the illustrations pop in after.
 * Leaving: as Work comes up, the statement recedes (fades, rises a little, softens in scale). The previous hero
 * (signature + 3D still life) is in legacy/hero-still-life-v6 and legacy/hero-objects-v5. */

type Ill = { ill: 'rio' | 'tools' | 'lamp' | 'mug' };
/* decision 0079: one word carries the accent, for hierarchy; the rest of the headline stays neutral */
const ACCENT = new Set(['thoughtful']);
/* groups render as one unbreakable unit; 'br' = an art-directed line break (tablet up) */
/* decision 0072: set as a poster — five dense lines, left-aligned (desktop/tablet breaks; phones wrap naturally) */
const GROUPS: ((string | Ill)[] | 'br')[] = [
  ['I’m'], ['Shailja', { ill: 'rio' }, ','], 'br',
  ['a'], ['product'], ['designer', { ill: 'tools' }], 'br',
  ['who'], ['turns'], ['complex'], ['problems'], 'br',
  ['into', { ill: 'lamp' }], ['thoughtful'], ['digital'], 'br',
  ['experiences.', { ill: 'mug' }],
];

export default function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const ready = useStore(s => s.introDone);
  const warm = useStore(s => s.warm);
  const reduce = useReducedMotion();
  const [away, setAway] = useState(false);
  // the arrival: the mosaic assembles over the headline and splits to reveal it (decision 0074)
  const [arrived, setArrived] = useState(false);
  const onArrived = useCallback(() => setArrived(true), []);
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

  let w = 0;  // word index, for the entrance stagger
  const ill = (k: 'rio' | 'tools' | 'lamp' | 'mug'): ReactNode => ({
    rio: <RioObject />,
    tools: <ToolsInline />,
    lamp: <LampObject on={warm} onToggle={() => store.set({ warm: !store.get().warm })} />,
    mug: <MugObject />,
  })[k];

  return (
    <section id="hello" ref={ref} className={`hx hx--mosaic${ready ? ' is-ready' : ''}${arrived ? ' is-arrived' : ''}${away ? ' is-away' : ''}`} aria-labelledby="hx-title" data-chapter="hello">
      <motion.div className="hx__inner" style={{ opacity: op, y, scale: sc }}>
        <HeroMosaic ready={ready} onDone={onArrived} />
        <h1 id="hx-title" className="hx__title" aria-label={hero2.sentence}>
          {GROUPS.map((g, gi) => g === 'br' ? <br key={gi} className="hx__br" /> : (
            <Fragment key={gi}>
              {gi > 0 ? ' ' : ''}
              {/* a word and the illustration after it never part: no illustration starts a line on its own */}
              <span className={g.length > 1 ? 'hx__g' : undefined}>
                {g.map((t, k) => typeof t === 'string'
                  ? <Fragment key={k}>{k > 0 && t !== ',' ? ' ' : ''}<span className="hx__m" aria-hidden="true"><span className={`hx__w${ACCENT.has(t) ? ' hx__w--accent' : ''}`} style={{ '--d': w++ } as React.CSSProperties}>{t}</span></span></Fragment>
                  : <Fragment key={k}>{' '}<span className="hx__ill" style={{ '--d': w + 2 } as React.CSSProperties}>{ill(t.ill)}</span></Fragment>)}
              </span>
            </Fragment>
          ))}
        </h1>
        <div className="hx__foot">
        <p className="hx__sub">{hero2.support}</p>
        <div className="hx__actions">
          <a className="btn btn--dark btn--lg hx__cta" href="/#work" onClick={e => { e.preventDefault(); goTo('work'); }}>
            {hero2.cta} <ArrowDown size={17} aria-hidden="true" />
          </a>
          <a className="hx__link" href="/about" onClick={e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); navigate('/about'); }}>
            {hero2.secondary} <ArrowRight size={16} aria-hidden="true" />
          </a>
        </div>
        </div>
      </motion.div>
    </section>
  );
}

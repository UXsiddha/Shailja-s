import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowDown, Eye } from 'lucide-react';
import { person, projects } from '../content';
import { store, useStore } from '../lib/store';
import { goTo } from '../lib/nav';
import { sfx } from '../lib/sound';
import { prefersReducedMotion } from '../lib/spring';
import { motionTokens } from '../lib/tokens';
import TravelSet from './TravelSet';

gsap.registerPlugin(ScrollTrigger, useGSAP);
const Scene = lazy(() => import('../scene/Scene'));

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
const rise = (d: number) => ({
  initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 },
  transition: { ...motionTokens.tween.enter, delay: d },
});

/* Scroll-driven headline: the words of the greeting separate, each on its own path
 * and tilt, shrink into small lavender tags and settle in a horizontal row above the
 * desk while the camera dives into the monitor. The final full stop becomes a dot.
 * Scrubbed 1:1 with scroll (direct manipulation); reduced motion keeps it static. */
function useHeadlineScroll(section: React.RefObject<HTMLElement>, stage: React.RefObject<HTMLDivElement>, title: React.RefObject<HTMLHeadingElement>) {
  useGSAP(() => {
    if (prefersReducedMotion() || !section.current || !stage.current || !title.current) return;
    const words = gsap.utils.toArray<HTMLElement>('.hw', title.current);
    const tilt = [-7, 5, -4, 6];
    let m: { dx: number; dy: number; s: number }[] = [];
    const measure = () => {
      const st = stage.current!.getBoundingClientRect(), tt = title.current!.getBoundingClientRect();
      const W = st.width, H = st.height, gap = Math.max(8, W * 0.008);
      const ws = words.map(w => ({ w: w.offsetWidth, h: w.offsetHeight, cx: w.offsetLeft + w.offsetWidth / 2, cy: w.offsetTop + w.offsetHeight / 2 }));
      const sum = ws.reduce((a, b) => a + b.w, 0);
      const s = Math.min(0.24, (W * 0.8 - gap * (ws.length - 1)) / sum);
      const total = sum * s + gap * (ws.length - 1);
      let x = (W - total) / 2 - (tt.left - st.left);
      const rowY = H * (W < 760 ? 0.15 : 0.16) - (tt.top - st.top);
      m = ws.map(o => { const cx = x + (o.w * s) / 2; x += o.w * s + gap; return { dx: cx - o.cx, dy: rowY - o.cy, s }; });
    };
    measure();
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: true, invalidateOnRefresh: true, onRefreshInit: measure },
    });
    tl.to('.hero__sub', { y: -40, opacity: 0, duration: 0.18 }, 0)
      .to('.hero__band', { y: 30, opacity: 0, duration: 0.14 }, 0)
      .to('.travel', { y: 40, opacity: 0, duration: 0.14 }, 0)
      .to(words, {
        x: i => m[i].dx, y: i => m[i].dy, scale: i => m[i].s, rotation: i => tilt[i % tilt.length],
        duration: 0.34, ease: motionTokens.gsapEase, stagger: 0.025,
      }, 0.02)
      .to(words, { rotation: 0, '--chip': 1, duration: 0.12, ease: motionTokens.gsapEase, stagger: 0.02 }, 0.3)
      .to('.hw__dot', { color: 'var(--peri)', scale: 1.8, duration: 0.12 }, 0.3)
      .to(words, { y: i => m[i].dy - 24, opacity: 0, duration: 0.08, stagger: 0.012 }, 0.5)
      .to({}, { duration: 0 }, 1); // pad to exactly 1 so positions map 1:1 onto hero scroll progress
  }, { scope: section });
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [gate, setGate] = useState<HTMLElement | null>(null);
  const [webgl] = useState(hasWebGL);
  const ready = useStore(s => s.sceneReady);
  const viewing = useStore(s => s.viewing);
  useEffect(() => { setGate(ref.current); store.set({ webgl }); }, [webgl]);
  useHeadlineScroll(ref, stage, title);
  const [w1, w2, w3, w4] = person.hero.headline;
  const pre = projects.find(p => p.id === 'pre')!, util = projects.find(p => p.id === 'util')!;

  const word = (text: string, i: number, extra?: React.ReactNode) => (
    <span className="hw" aria-hidden="true">
      <motion.span className="hw__i" initial={{ y: '35%', opacity: 0 }} animate={{ y: '0%', opacity: 1 }} transition={{ ...motionTokens.tween.enter, delay: 0.25 + i * 0.06 }}>
        {text}{extra}
      </motion.span>
    </span>
  );

  return (
    <section id="hello" ref={ref} className={`hero${webgl ? '' : ' hero--static'}${viewing ? ' is-viewing' : ''}`} aria-label="Introduction">
      <div className="hero__stage" ref={stage}>
        {webgl ? (
          <div className={`hero__scene${ready ? ' is-ready' : ''}`}>
            <Suspense fallback={null}><Scene gateEl={gate} /></Suspense>
          </div>
        ) : (
          <div className="hero__fallback" aria-hidden="true">
            <div className="fallback-monitor">
              <div className="fallback-monitor__bar"><i /><i /><i /><span>shailja / selected-work</span></div>
              <div className="fallback-monitor__grid"><img src={pre.media.main.src} alt="" /><img src={util.media.main.src} alt="" /></div>
            </div>
          </div>
        )}

        <div className="hero__copy" data-hero-fade-soft>
          <h1 className="hero__title" ref={title} aria-label={person.hero.headline.join(' ')}>
            <span className="hero__row">{word(w1, 0)} {word(w2, 1)}</span>
            <span className="hero__row">{word(w3, 2)} {word(w4.replace(/\.$/, ''), 3, w4.endsWith('.') ? <span className="hw__dot">.</span> : null)}</span>
          </h1>
          <div className="hero__sub">
            <motion.p className="hero__line" {...rise(0.6)}>{person.hero.line}</motion.p>
          </div>
        </div>

        {/* travel keepsakes on the floor, left of the desk — clear of the headline */}
        <motion.div className="travel-wrap" {...rise(1.1)}><TravelSet /></motion.div>

        {/* bottom band: supporting line · actions · scroll cue — sits on the floor below the desk */}
        <div className="hero__band">
          <motion.p className="hero__support" {...rise(0.8)}>{person.hero.support}</motion.p>
          <motion.div className="hero__actions" {...rise(0.9)}>
            <button className="btn btn--dark" onClick={() => goTo('work')}>See selected work <ArrowDown size={16} /></button>
            {webgl && (
              <button className="btn" onClick={() => { sfx('whoosh'); scrollTo({ top: 0, behavior: 'smooth' }); store.set({ viewing: true }); }}>
                <Eye size={16} /> Look around the desk
              </button>
            )}
          </motion.div>
          <motion.p className="hero__meta mono" {...rise(1.05)} aria-hidden="true">
            Scroll to step inside <span className="hero__cue-line" />
          </motion.p>
        </div>

        <div className="hero__veil" aria-hidden="true" />
      </div>
    </section>
  );
}

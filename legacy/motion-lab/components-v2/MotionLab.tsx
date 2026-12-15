import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, Hand, MousePointer2, MoveVertical, RotateCcw } from 'lucide-react';
import { gsap } from '../../lib/gsap';
import { goTo } from '../../lib/nav';
import { SpeedContext } from './speed';
import Micro from './Micro';
import Transitions from './Transitions';
import ScrollDriven from './ScrollDriven';
import Gesture from './Gesture';
import Spatial from './Spatial';
import Feedback from './Feedback';
import '../../styles/motion.css';

/* Thinking in Motion — its own section, between Work and About. Six live experiments; each preview is the
 * thing itself, not a recording. Scroll reveal: GSAP ScrollTrigger (scrubbed, see ScrollFX);
 * the experiments: framer-motion springs/tweens on the site's timing scale (motionTokens.timing). */

type Ex = {
  n: string; title: string; text: string; cue: string; cueIcon: ReactNode; tone: string; shape: string;
  reset?: 'Reset' | 'Replay'; body: (k: number) => ReactNode;
};

const EXPERIMENTS: Ex[] = [
  { n: '01', title: 'Micro-interactions', text: 'Feedback in the first 200ms: a key that travels, a switch that springs, a button that leans toward you, icons that change state instead of swapping.',
    cue: 'Press, flip, hover', cueIcon: <MousePointer2 size={14} />, tone: 'lav', shape: 'grid', body: () => <Micro /> },
  { n: '02', title: 'UI transitions', text: 'Where did it go? Tabs slide the way you moved, a card grows into its own page, a sheet scales in, and a page is revealed from the button you pressed.',
    cue: 'Switch tabs, open a card, press →', cueIcon: <MousePointer2 size={14} />, tone: 'peach', shape: 'wide', reset: 'Reset', body: k => <Transitions resetKey={k} /> },
  { n: '03', title: 'Scroll-driven motion', text: 'Motion tied to scroll position, never to a timer — so it can’t make anyone wait. Masked type, parallax, layers at three speeds, a section that wipes in.',
    cue: 'Scroll inside the preview', cueIcon: <MoveVertical size={14} />, tone: 'green', shape: 'tall', reset: 'Replay', body: k => <ScrollDriven resetKey={k} /> },
  { n: '04', title: 'Gesture and physics', text: 'Things you throw should keep their speed. Cards fly off and tuck in behind; the puck coasts and snaps to where it would have landed.',
    cue: 'Drag and throw', cueIcon: <Hand size={14} />, tone: 'blue', shape: 'split', reset: 'Reset', body: k => <Gesture resetKey={k} /> },
  { n: '05', title: 'Spatial and 3D', text: 'Depth from layers rather than a 3D engine: the card tilts toward you, its layers separate on hover and a soft light follows the pointer.',
    cue: 'Move over it, or drag a finger', cueIcon: <MousePointer2 size={14} />, tone: 'paper', shape: 'center', body: () => <Spatial /> },
  { n: '06', title: 'Feedback and states', text: 'Every wait gets a shape: loading becomes progress becomes success. Toasts arrive, stack and leave. Empty states fill in place.',
    cue: 'Upload, toast, add', cueIcon: <MousePointer2 size={14} />, tone: 'lav', shape: 'trio', reset: 'Reset', body: k => <Feedback resetKey={k} /> },
];

function Experiment({ ex }: { ex: Ex }) {
  const [k, setK] = useState(0);
  return (
    <article className={`mx mx--${ex.tone} mx--${ex.shape}`} aria-labelledby={`mx-${ex.n}`} data-mx-enter>
      <header className="mx__text">
        <p className="mx__n mono">{ex.n}</p>
        <h3 id={`mx-${ex.n}`} className="mx__t">{ex.title}</h3>
        <p className="mx__p">{ex.text}</p>
        <p className="mx__cue mono">{ex.cueIcon}{ex.cue}</p>
        {ex.reset && <button type="button" className="mx-ctl" onClick={() => setK(v => v + 1)}><RotateCcw size={14} aria-hidden="true" /> {ex.reset}</button>}
      </header>
      <div className="mx__stage">{ex.body(k)}</div>
    </article>
  );
}

export default function MotionLab() {
  const root = useRef<HTMLElement>(null);
  const [speed, setSpeed] = useState(1);

  // intro: heading lines rise through their masks and copy follows, scrubbed to scroll;
  // previews come forward from slight depth once, as each reaches the viewport
  useLayoutEffect(() => {
    const el = root.current; if (!el) return;
    const mm = gsap.matchMedia(el);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: el.querySelector('.ml__intro'), start: 'top 85%', end: 'top 35%', scrub: 0.6 } });
      tl.fromTo('.ml__line > span', { yPercent: 105 }, { yPercent: 0, stagger: 0.12, ease: 'power2.out' })
        .fromTo('.ml__sub, .ml__desc, .ml__speed', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, ease: 'power2.out' }, '-=0.25');
      // played once (not scrubbed) so a preview is never left half-faded when scrolling stops
      gsap.utils.toArray<HTMLElement>('[data-mx-enter]').forEach(card => {
        gsap.from(card, { y: 48, scale: 0.98, opacity: 0, duration: 0.7, ease: 'expo.out',
          scrollTrigger: { trigger: card, start: 'top 88%', once: true } });
      });
    });
    return () => mm.revert();
  }, []);

  return (
    <section ref={root} className="ml wrap" id="motion" aria-labelledby="ml-title" data-chapter="motion" data-atmos="b">
      <div className="ml__sky" aria-hidden="true">
        <span className="wsky wsky--m1" data-sfx-parallax="0.22"><i /><i /><i /></span>
        <span className="wsky wsky--m2" data-sfx-parallax="0.14"><i /><i /></span>
        <span className="wsky wsky--m3" data-sfx-parallax="0.3"><i /><i /><i /></span>
      </div>
      <header className="ml__intro">
        <p className="ml__eyebrow mono">Specialty · interaction design</p>
        <h2 id="ml-title" className="ml__title"><span className="ml__line"><span>Thinking</span></span> <span className="ml__line"><span>in Motion.</span></span></h2>
        <p className="ml__sub">It’s not just how it looks. It’s how it feels.</p>
        <p className="ml__desc">A collection of interactions, transitions and motion experiments exploring the details that make digital experiences feel intuitive and alive.</p>
        <div className="ml__speed" role="radiogroup" aria-label="Motion speed for the experiments">
          <span className="mono">Speed</span>
          {[0.5, 1, 2].map(s => (
            <button key={s} type="button" role="radio" aria-checked={speed === s} className={speed === s ? 'is-on' : ''} onClick={() => setSpeed(s)}>{s}×</button>
          ))}
        </div>
      </header>
      <SpeedContext.Provider value={speed}>
        <div className="ml__list">{EXPERIMENTS.map(ex => <Experiment key={ex.n} ex={ex} />)}</div>
      </SpeedContext.Provider>
      <footer className="ml__end">
        <p>Motion is how an interface explains itself.</p>
        <button type="button" className="btn btn--dark btn--lg" onClick={() => goTo('about')}>Next: a little about me <ArrowDown size={16} /></button>
      </footer>
    </section>
  );
}

import { useRef, useState } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowDown } from 'lucide-react';
import { aboutPage as A } from '../content';
import { prefersReducedMotion } from '../lib/spring';
import { RioIllustration } from './hero/inline/RioObject';
import MugObject from './hero/inline/MugObject';
import LampObject from './hero/inline/LampObject';

/* The About page as a scroll story (decision 0080), after karolortyl.com/about, in Shailja's palette and type.
 *   1 · Opener     one arched line ("More than pixels") with a "keep scrolling" marquee
 *   2 · Collage    pinned: the full-bleed photo slot fades in behind, the line continues on torn dark paper
 *                  ("Curious by nature, designer by choice."), Rio and her objects join (illustrations until photos arrive)
 *   3 · Statements her own lines, one at a time: the one in the middle of the screen is lit, the rest dim
 *   4 · Beliefs    pinned: "I believe" and her three notes, one per step, around the lamp and the mug
 * Pinned beats are CSS sticky inside tall sections, scrubbed by framer's useScroll (window scroll, Lenis-driven).
 * Reduced motion: nothing pins or scrubs; every beat is shown in order, statically.
 * The objects here are copies for the picture: `inert` + aria-hidden, so they add no second buttons or warm-mode toggles. */

const S = A.story;

function useStage(reduced: boolean) {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  return { ref, p: scrollYProgress as MotionValue<number>, reduced };
}
/** a value that follows scroll, or sits at its end state with reduced motion */
function useT(p: MotionValue<number>, reduced: boolean, input: number[], output: (number | string)[]) {
  const v = useTransform(p, input, output as number[]);
  return reduced ? output[output.length - 1] : v;
}

function Arc({ text }: { text: string }) {
  return (
    <svg className="st-arc" viewBox="0 0 1000 380" aria-hidden="true">
      <path id="st-arc-path" d="M40 330C220 110 420 60 560 120S860 300 960 150" fill="none" />
      <text><textPath href="#st-arc-path" startOffset="50%" textAnchor="middle">{text.toUpperCase()}</textPath></text>
    </svg>
  );
}

function Marquee() {
  const items = Array.from({ length: 8 }, () => S.scroll);
  return (
    <div className="st-marquee" aria-hidden="true">
      <div className="st-marquee__track">{[...items, ...items].map((t, i) => <span key={i}>{t}</span>)}</div>
    </div>
  );
}

/* 1 + 2 · the opener, then the collage, in one pinned stage */
function Opening({ reduced }: { reduced: boolean }) {
  const { ref, p } = useStage(reduced);
  const arcY = useT(p, reduced, [0, 0.35], ['0%', '-12%']);
  const cue = useT(p, reduced, [0, 0.12], [1, 0]);
  const photo = useT(p, reduced, [0.12, 0.34], [0, 1]);
  const photoS = useT(p, reduced, [0.12, 0.5], [1.08, 1]);
  const t1 = useT(p, reduced, [0.32, 0.44], [0, 1]);
  const t1s = useT(p, reduced, [0.32, 0.44], [0.86, 1]);
  const t2 = useT(p, reduced, [0.42, 0.54], [0, 1]);
  const t2s = useT(p, reduced, [0.42, 0.54], [0.86, 1]);
  const rio = useT(p, reduced, [0.54, 0.64], [0, 1]);
  const rioY = useT(p, reduced, [0.54, 0.66], ['24%', '0%']);
  const obj = useT(p, reduced, [0.6, 0.7], [0, 1]);
  const objY = useT(p, reduced, [0.6, 0.72], ['20%', '0%']);
  return (
    <section ref={ref} className={`st-open${reduced ? ' is-static' : ''}`} aria-labelledby="st-title">
      <div className="st-open__stage">
        <motion.div className="st-photo" style={{ opacity: photo, scale: photoS }}>
          {S.photo ? <img src={S.photo} alt="" /> : <span className="st-photo__ph ph">{S.photoHint}</span>}
        </motion.div>
        <h1 id="st-title" className="sr-only">{S.opener}. {S.torn.join(' ')}</h1>
        <motion.div className="st-open__arc" style={{ y: arcY }}><Arc text={S.opener} /></motion.div>
        <div className="st-torn" aria-hidden="true">
          <motion.span className="st-torn__strip st-torn__strip--1" style={{ opacity: t1, scale: t1s }}>{S.torn[0]}</motion.span>
          <motion.span className="st-torn__strip st-torn__strip--2" style={{ opacity: t2, scale: t2s }}>{S.torn[1]}</motion.span>
        </div>
        <motion.div className="st-obj st-obj--rio" style={{ opacity: rio, y: rioY }} aria-hidden="true"><RioIllustration /></motion.div>
        <motion.div className="st-obj st-obj--mug" style={{ opacity: obj, y: objY }} aria-hidden="true" {...{ inert: '' }}><MugObject /></motion.div>
        <motion.div className="st-cue" style={{ opacity: cue }}>
          <Marquee />
          <ArrowDown className="st-cue__arrow" size={18} aria-hidden="true" />
        </motion.div>
      </div>
    </section>
  );
}

/* 3 · statements: each lights as it crosses the middle of the screen */
function Statement({ text, reduced }: { text: string; reduced: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 15%'] });
  const o = useTransform(scrollYProgress, [0, 0.4, 0.6, 1], [0.3, 1, 1, 0.3]);
  return <motion.p ref={ref} className="st-line" style={{ opacity: reduced ? 1 : o }}>{text}</motion.p>;
}

/* 4 · beliefs: "I believe", then one note per step */
function Beliefs({ reduced }: { reduced: boolean }) {
  const { ref, p } = useStage(reduced);
  const notes = A.craft.notes;
  const lead = useT(p, reduced, [0.02, 0.14], [0.3, 1]);
  const o0 = useT(p, reduced, [0.16, 0.3], [0.3, 1]);
  const o1 = useT(p, reduced, [0.38, 0.52], [0.3, 1]);
  const o2 = useT(p, reduced, [0.6, 0.74], [0.3, 1]);
  const ops = [o0, o1, o2];
  const lamp = useT(p, reduced, [0, 0.2], [0.4, 1]);
  return (
    <section ref={ref} className={`st-believe${reduced ? ' is-static' : ''}`} aria-labelledby="st-believe-title">
      <div className="st-believe__stage">
        <motion.div className="st-obj st-obj--lamp" style={{ opacity: lamp }} aria-hidden="true" {...{ inert: '' }}><LampObject on={false} onToggle={() => {}} /></motion.div>
        <div className="st-believe__text">
          <motion.h2 id="st-believe-title" className="st-believe__lead" style={{ opacity: lead }}>{S.believe}</motion.h2>
          <ol className="st-believe__list">
            {notes.map((n, i) => <motion.li key={i} style={{ opacity: ops[i] ?? 1 }}>{n}</motion.li>)}
          </ol>
        </div>
        <div className="st-obj st-obj--rio2" aria-hidden="true"><RioIllustration /></div>
      </div>
    </section>
  );
}

export default function AboutStory() {
  const [reduced] = useState(prefersReducedMotion);
  return (
    <>
      <Opening reduced={reduced} />
      <section className="st-lines" aria-label="About me">
        {S.statements.map((t, i) => <Statement key={i} text={t} reduced={reduced} />)}
      </section>
      <Beliefs reduced={reduced} />
    </>
  );
}

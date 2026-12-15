import { Fragment, useEffect, useRef, useState } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';
import { person } from '../../content';
import { useCounterParallax } from './ObjectCanvas';
import { useStore } from '../../lib/store';
import { sfx } from '../../lib/sound';

/* The hero is about Shailja (decisions 0030, 0043): her name is the centre of the page, and the words
 * themselves respond — there are no instructions or arrows.
 *   hello, I’m
 *   Shailja Sharma              ← her signature: writes itself in; hover draws a pen flourish under it and lifts it
 *                                  as one piece; click (or Enter) signs it again
 *   (Product Designer) & (Vibe Coder)   ← hover: a design-tool selection frame · `<Vibe Coder/>` with a caret
 *   I turn complex problems into (thoughtful) digital experiences.
 *          ↑ hover / focus / tap “complex problems” or “thoughtful”: the letters drift apart and settle back;
 *            “thoughtful”'s scribbled circle redraws
 * Copy lives in content.ts (person.hero). Everything that moves is transform / opacity / stroke.
 * Reduced motion: no drift or flourish draw; every control still works. */

const EASE = [0.22, 1, 0.36, 1] as const;
const reducedQ = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------------------------- signature ---------------------------------- */
function Signature({ ready, still, signKey, onSign }: { ready: boolean; still: boolean; signKey: number; onSign: () => void }) {
  // hover: the whole signature lifts and tilts a touch and the ink deepens (CSS) — the joined script is never
  // pulled apart letter by letter (decision 0042)
  const words = person.name.split(' ');
  return (
    <span className={`sig__name${signKey ? ' is-signing' : ''}`} key={`n${signKey}`} role="button" tabIndex={0} aria-label="Sign the name again"
      onClick={onSign} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSign(); } }}>
      {/* the clip wipe writes the name in, left to right; a new key replays it */}
      <motion.span key={signKey} className="sig__ink"
        initial={still ? { opacity: 0 } : { clipPath: 'inset(-25% 100% -35% 0)' }}
        animate={ready ? (still ? { opacity: 1 } : { clipPath: 'inset(-25% -4% -35% 0)' }) : undefined}
        transition={{ duration: still ? 0.4 : signKey ? 1.3 : 1.7, ease: [0.45, 0.05, 0.3, 1], delay: signKey ? 0.05 : 0.25 }}>
        {words.map((w, wi) => (
          <span key={wi} className="sig__w">{wi > 0 && <span className="sig__sp"> </span>}{w.split('').map((ch, i) => <span key={i} className="sig__l">{ch}</span>)}</span>
        ))}
      </motion.span>
      {/* hover: a pen flourish draws under the name, as if signing it (decision 0043) */}
      <svg className="sig__flourish" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true">
        <path pathLength={1} d="M8 26C90 14 190 30 300 22 400 15 470 12 540 18c22 2 40 7 52 14-30-4-62-8-96-6" />
      </svg>
    </span>
  );
}

/* ---------------------------------- the tags ---------------------------------- */
/** the two roles. Product Designer: on hover it is selected like a frame in a design tool (corner handles).
 *  Vibe Coder: on hover it turns into code — `<Vibe Coder/>` in mono with a blinking caret. */
function Tag({ text, tone }: { text: string; tone: 'design' | 'code' }) {
  return (
    <span className={`tag-p tag-p--${tone}`} tabIndex={0}>
      {tone === 'code' && <span className="tag-p__b" aria-hidden="true">&lt;</span>}
      <span className="tag-p__t">{text}</span>
      {tone === 'code' && <><span className="tag-p__b" aria-hidden="true">/&gt;</span><span className="tag-p__caret" aria-hidden="true" /></>}
      {tone === 'design' && <span aria-hidden="true"><i className="tag-p__h tag-p__h--tl" /><i className="tag-p__h tag-p__h--tr" /><i className="tag-p__h tag-p__h--bl" /><i className="tag-p__h tag-p__h--br" /></span>}
    </span>
  );
}

/* ---------------------------------- the statement ---------------------------------- */
// a fixed, hand-picked scatter, so it never jumps between renders
const MESS = [[-12, -6], [9, 5], [-6, -9], [14, 4], [-10, 7], [6, -5], [-15, 3], [0, 0], [11, -7], [-7, 8], [13, -4], [-9, 6], [8, -8], [-13, 5], [10, 3], [-5, -6]];
/** Words that come apart when you touch them: on hover / focus / tap the letters drift loose — each its own
 *  way — and settle back into place (one keyframe pass per touch, restarted on the next). Calm at rest. */
function Jumble({ text, className = '', circled = false, show = false, pulse = 0 }: { text: string; className?: string; circled?: boolean; show?: boolean; pulse?: number }) {
  const [k, setK] = useState(0);
  // the sentence around it can ask for a redraw too (hover over the description, keyboard focus)
  useEffect(() => { if (pulse) setK(v => v + 1); }, [pulse]);
  const last = useRef(0);
  const go = () => { const now = performance.now(); if (now - last.current < 700) return; last.current = now; setK(v => v + 1); };
  return (
    <span className={`jumble ${className}${circled ? ' circled' : ''}${circled && show ? ' is-in' : ''}`} tabIndex={0} aria-label={text}
      onPointerEnter={go} onFocus={go} onClick={go}>
      <span key={k} className={`jumble__w${k ? ' is-going' : ''}`} aria-hidden="true">
        {text.split('').map((ch, i) => {
          const [r, y] = MESS[(i * 7 + text.length) % MESS.length];
          return <span key={i} className="jumble__l" style={{ ['--r' as string]: `${r * 0.75}deg`, ['--y' as string]: `${y * 0.55}px`, ['--x' as string]: `${(i % 3 - 1) * 2}px`, ['--d' as string]: `${i * 28}ms` }}>{ch === ' ' ? '\u00a0' : ch}</span>;
        })}
      </span>
      {circled && (
        <svg key={`c${k}`} className="circled__ring" viewBox="0 0 200 70" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength={1} d="M24 38c4-22 66-30 112-27 38 3 60 14 56 28-5 17-60 24-108 21C38 57 6 48 12 33 17 21 58 12 98 10" />
        </svg>
      )}
    </span>
  );
}

/* ---------------------------------- the hero text ---------------------------------- */
export default function HeroIntroduction({ progress }: { progress: MotionValue<number> }) {
  const { story, tags, line } = person.hero;
  const ready = useStore(s => s.introDone);
  const [still] = useState(reducedQ);
  const [compact] = useState(() => matchMedia('(max-width: 760px)').matches);
  const k = compact ? 0.7 : 1;
  const t = (s: number) => s * k;
  const [signKey, setSignKey] = useState(0);
  const [pulse, setPulse] = useState(0);              // redraws the oval around “thoughtful”
  const [signed, setSigned] = useState(false);       // the scribbled circle arrives once the name is written
  useEffect(() => { if (!ready) return; const id = window.setTimeout(() => setSigned(true), (still ? 0.6 : 2.3) * 1000 * k); return () => clearTimeout(id); }, [ready, still, k]);
  const resign = () => {
    setSignKey(n => n + 1); sfx('tick');
  };

  // leaving: the block lifts and fades, the signature recedes — transform and opacity only
  const y = useTransform(progress, [0, 0.7], [0, -110]);
  const opacity = useTransform(progress, [0.3, 0.62], [1, 0]);
  const recede = useTransform(progress, [0, 0.6], [1, compact || still ? 1 : 0.92]);
  const lean = useCounterParallax(5);
  const fade = (d: number) => ({ initial: { opacity: 0, y: 12 }, animate: ready ? { opacity: 1, y: 0 } : undefined, transition: { duration: 0.8, ease: EASE, delay: t(d) } });
  // a springy pop (the tags) and a rise out of a mask (the statement's words); a plain fade under reduced motion
  const pop = (d: number) => still ? fade(d) : ({ initial: { opacity: 0, scale: 0.6, y: 10 }, animate: ready ? { opacity: 1, scale: 1, y: 0 } : undefined, transition: { type: 'spring' as const, duration: 0.7, bounce: 0.45, delay: t(d) } });
  const rise = (d: number) => still ? fade(d) : ({ initial: { y: '110%' }, animate: ready ? { y: '0%' } : undefined, transition: { duration: 0.8, ease: EASE, delay: t(d) } });

  return (
    <motion.div className="intro" style={{ y, opacity }}>
      <div className="intro__inner">
        {/* "hello, I'm" hangs from the name's first letter: both share one block, so they align at every size */}
        <div className="sig__block">
        <motion.p className="sig__hello" aria-hidden="true" {...fade(0.05)}>Hello, I’m</motion.p>
        <h1 className="sig" aria-label={`${person.name} — ${line.replace(/\.$/, '')}`}>
          <motion.span className="sig__lean" style={{ ...lean, scale: recede }} aria-hidden="true">
            <Signature ready={ready} still={still} signKey={signKey} onSign={resign} />
          </motion.span>
        </h1>
        </div>

        {/* the two roles pop in one after the other, after the name is written */}
        <div className="tags">
          <motion.span className="tags__slot tags__slot--l" {...pop(1.45)}><Tag text={tags.design} tone="design" /></motion.span>
          <motion.span className="tags__amp" aria-hidden="true" {...pop(1.55)}>&amp;</motion.span>
          <motion.span className="tags__slot tags__slot--r" {...pop(1.65)}><Tag text={tags.code} tone="code" /></motion.span>
        </div>

        {/* the statement arrives word by word, each rising out of its own line */}
        <p className="sig__statement" onPointerEnter={e => { if (e.pointerType === 'mouse') setPulse(n => n + 1); }}>
          {[
            ...story.a.split(' ').map(w => ({ k: w, el: <>{w}</> })),
            { k: 'tangle', el: <Jumble text={story.b.join(' ').toLowerCase()} className="jumble--strong" /> },
            { k: story.c, el: <>{story.c}</>, br: true },   // the deliberate break: "…into" / "thoughtful digital experiences." 
            { k: 'circled', el: <Jumble text={story.d} className="jumble--em" circled show={signed} pulse={pulse} />, fade: true },   // its circle reaches outside the line, so it fades instead of rising through a mask
            ...story.e.split(' ').map(w => ({ k: w, el: <>{w}</> })),
          ].map((seg, i) => (
            <Fragment key={seg.k + i}>
              <span className={`sw${'fade' in seg ? ' sw--open' : ''}`}><motion.span className="sw__i" {...('fade' in seg ? fade(1.8 + i * 0.07) : rise(1.8 + i * 0.07))}>{seg.el}</motion.span></span>{'br' in seg ? <br className="sig__br" /> : ' '}
            </Fragment>
          ))}
        </p>
      </div>
    </motion.div>
  );
}

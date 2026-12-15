import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';
import { person } from '../../content';
import { useCounterParallax } from './ObjectCanvas';
import { useStore } from '../../lib/store';

/* The hero is a typographic statement that unfolds:
 *   HELLO, I'M  SHAILJA.                       ← stage 1: the name comes into focus
 *   I TURN  COMPLEX                            ← stage 2: phrases rise through masks, one after another;
 *   PROBLEMS  INTO                               "complex problems" resolves out of a scramble
 *   THOUGHTFUL                                 ← stage 3: emphasis — light italic, the one soft word
 *   DIGITAL EXPERIENCES.
 *   I'M A PRODUCT DESIGNER & CREATIVE THINKER. ← stage 4: closing + description; objects arrive around it
 * Once in, the type stays still (no idle motion); rows answer the cursor by a few px, two words react
 * to hover. Scrolling away, the rows part and the title dissolves through a dot mask. */

const EASE = [0.22, 1, 0.36, 1] as const;
const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ#%&*+=?/<>';

/** a word rising out of its mask */
function M({ children, d, ready, className = '', scale = false }: { children: ReactNode; d: number; ready: boolean; className?: string; scale?: boolean }) {
  return (
    <span className={`hx__m ${className}`}>
      <motion.span className="hx__mi" initial={{ y: '108%', scale: scale ? 0.92 : 1 }} animate={ready ? { y: '0%', scale: 1 } : undefined}
        transition={{ duration: 0.9, ease: EASE, delay: d }}>{children}</motion.span>
    </span>
  );
}

/** a word that resolves out of a scramble, left to right — once on entry, again (briefly) on hover */
function Scramble({ text, d, ready, still }: { text: string; d: number; ready: boolean; still: boolean }) {
  const fx = useRef<HTMLSpanElement>(null), real = useRef<HTMLSpanElement>(null);
  const busy = useRef(false);
  const run = (ms: number) => {
    const a = fx.current, r = real.current; if (!a || !r || busy.current || still) return;
    busy.current = true; r.style.visibility = 'hidden';
    const t0 = performance.now(); let raf = 0, lastSwap = 0;
    const frame = (now: number) => {
      const p = Math.min(1, (now - t0) / ms), fixed = Math.floor(p * text.length);
      if (now - lastSwap > 45 || p === 1) {   // swap glyphs ~22×/s — readable, not a blur
        lastSwap = now;
        a.textContent = text.split('').map((ch, i) => (i < fixed || ch === ' ' ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
      }
      if (p < 1) raf = requestAnimationFrame(frame);
      else { a.textContent = ''; r.style.visibility = ''; window.setTimeout(() => { busy.current = false; }, 1200); }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  };
  useEffect(() => { if (!ready) return; const t = window.setTimeout(() => run(760), d * 1000); return () => clearTimeout(t); }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span className="hx__m hx__xl hx__strong hx__hover" onPointerEnter={() => run(420)}>
      <motion.span className="hx__mi hx__sc" initial={{ y: '108%' }} animate={ready ? { y: '0%' } : undefined} transition={{ duration: 0.9, ease: EASE, delay: d }}>
        <span ref={real}>{text}</span><span ref={fx} className="hx__fx" aria-hidden="true" />
      </motion.span>
    </span>
  );
}

export default function HeroIntroduction({ progress }: { progress: MotionValue<number> }) {
  const { opening, story, closing, support } = person.hero;
  const ready = useStore(s => s.introDone);
  const [still] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [compact] = useState(() => matchMedia('(max-width: 760px)').matches);
  const k = compact ? 0.65 : 1;            // phones: a shorter sequence
  const t = (s: number) => s * k;

  // leaving: the rows part, the block lifts and the title dissolves through a dot mask
  const y = useTransform(progress, [0, 0.7], [0, -120]);
  const opacity = useTransform(progress, [0.3, 0.62], [1, 0]);
  const away = compact || still ? 0 : 1;
  const xL = useTransform(progress, [0, 0.6], [0, -140 * away]);
  const xR = useTransform(progress, [0, 0.6], [0, 140 * away]);
  const yUp = useTransform(progress, [0, 0.6], [0, -50 * away]);
  const mask = useTransform(progress, p => {
    if (compact || still || p < 0.03) return 'none';
    const r = Math.max(0, 4.3 * (1 - (p - 0.03) / 0.5));
    return `radial-gradient(circle, #000 ${r.toFixed(2)}px, transparent ${(r + 0.6).toFixed(2)}px)`;
  });
  // the cursor nudges each row a different amount (the type itself never idles)
  const p1 = useCounterParallax(3), p2 = useCounterParallax(-4), p3 = useCounterParallax(6), p4 = useCounterParallax(2);
  const fade = (d: number) => ({ initial: { opacity: 0, y: 14 }, animate: ready ? { opacity: 1, y: 0 } : undefined, transition: { duration: 0.8, ease: EASE, delay: t(d) } });
  const label = `${opening.hello} ${opening.name} ${story.a} ${story.b.join(' ')} ${story.c} ${story.d} ${story.e}`;

  return (
    <motion.div className="intro" style={{ y, opacity }}>
      <div className="intro__inner">
        <motion.h1 className="intro__title hx" aria-label={label} style={{ maskImage: mask, WebkitMaskImage: mask }}>
          <span className="hx__row hx__row--hello" aria-hidden="true">
            <M d={t(0.1)} ready={ready} className="hx__hello">{opening.hello}</M>
            <M d={t(0.24)} ready={ready} className="hx__name">{opening.name}</M>
          </span>
          <motion.span className="hx__row hx__row--1" aria-hidden="true" style={{ x: xL }}>
            <motion.span className="hx__rin" style={p1}>
              <M d={t(0.62)} ready={ready} className="hx__s">{story.a}</M>
              <Scramble text={story.b[0]} d={t(0.74)} ready={ready} still={still} />
            </motion.span>
          </motion.span>
          <motion.span className="hx__row hx__row--2" aria-hidden="true" style={{ x: xR }}>
            <motion.span className="hx__rin" style={p2}>
              <Scramble text={story.b[1]} d={t(0.9)} ready={ready} still={still} />
              <M d={t(1.04)} ready={ready} className="hx__s">{story.c}</M>
            </motion.span>
          </motion.span>
          <motion.span className="hx__row hx__row--3" aria-hidden="true" style={{ y: yUp }}>
            <motion.span className="hx__rin" style={p3}>
              <M d={t(1.18)} ready={ready} scale className="hx__xl hx__soft hx__hover">{story.d}</M>
            </motion.span>
          </motion.span>
          <span className="hx__row hx__row--4" aria-hidden="true">
            <motion.span className="hx__rin" style={p4}>
              <M d={t(1.36)} ready={ready} className="hx__l">{story.e}</M>
            </motion.span>
          </span>
        </motion.h1>
        <motion.p className="intro__line-sub" {...fade(1.62)}>
          {closing.split('&').map((part, i, all) => <span key={i}>{part}{i < all.length - 1 && <span className="intro__amp">&amp;</span>}</span>)}
        </motion.p>
        <motion.p className="intro__support" {...fade(1.76)}>{support}</motion.p>
      </div>
    </motion.div>
  );
}

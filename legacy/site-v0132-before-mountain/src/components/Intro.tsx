/* The intro (0132), after the reference's: one large sentence with its key phrases set on soft colour
 * chips that wipe in one after another as it comes into view (scaleX of the chip behind the words), and
 * beside it her picture (as shared) on a tilted card that straightens when pointed at.
 * Reduced motion: chips in place. Copy: content.ts → introLine. */
import { useEffect, useRef } from 'react';
import { introLine } from '../content';
import { ScrollTrigger, gsap, reducedMotion } from '../lib/scroll';

export default function Intro() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current!;
    if (reducedMotion()) { el.classList.add('is-on'); return; }
    const st = ScrollTrigger.create({ trigger: el, start: 'top 70%', once: true, onEnter: () => el.classList.add('is-on') });
    const ctx = gsap.context(() => {
      gsap.from('.intro__card', { y: 80, rotate: 8, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 75%', once: true } });
    }, el);
    return () => { st.kill(); ctx.revert(); };
  }, []);
  let k = 0;
  return (
    <section className="intro" ref={root} aria-label="Introduction">
      <p className="intro__line">
        {introLine.map((p, i) => p.hl
          ? <span key={i} className={`hl hl--${p.hl}`} style={{ ['--k' as string]: k++ }}><span className="hl__bg" aria-hidden="true" />{p.t}</span>
          : <span key={i}>{p.t}</span>)}
      </p>
      <div className="intro__card" aria-hidden="true"><img src="/assets/avatar/shailja.webp" alt="" draggable={false} /></div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { experience, isPlaceholder } from '../content';
import MaskText from '../ui/MaskText';

/* Experience as a fan of cards (decision 0078, after hipuku.dev/experiments).
 * The roles are three tilted, overlapping cards in a dusk progression (lavender, peach, butter) over a large
 * centred heading and a one-line support. Each card: a status in its corner ("now", or the dates), the company,
 * one line on the work, and outlined pills for the role and dates (and achievements, once there are any).
 * Hover, keyboard focus or a tap brings a card forward: it straightens, lifts, and a small hand-drawn line draws
 * itself in its empty top (a pulse for health; a loop; an arrow). On arrival the cards fan out from a stack.
 * Phones: a compact, slightly overlapping vertical stack. Reduced motion: no fan-out or drawing, only fades.
 * Placeholders keep the site's dashed placeholder style (content.ts). Previous version: legacy/experience-v1-sticky-list. */

const DOODLES = [
  'M2 36h52l8-18 10 34 9-28 7 12h112',                                   // a pulse: health
  'M4 40c18-30 38-30 44-2s30 18 42-10 34-22 48 6 28 12 56-10',          // a loop
  'M6 48c40-38 104-42 150-12m0 0-15-1m15 1-7 13',                        // an arrow onward
];
const ph = (x: string) => (isPlaceholder(x) ? ' ph' : '');

export default function ExperienceSection() {
  const fan = useRef<HTMLOListElement>(null);
  const [inView, setInView] = useState(false);
  const [active, setActive] = useState<number | null>(null);   // a tapped card stays forward on touch

  useEffect(() => {
    const el = fan.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { rootMargin: '0px 0px -15% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="journey" className="journey xfan-sec" data-tod="0.86" aria-labelledby="journey-title" data-chapter="journey">
      <div className="wrap">
        <ol ref={fan} className={`xfan${inView ? ' is-in' : ''}${active !== null ? ' has-active' : ''}`}>
          {experience.stages.map((s, i) => {
            const pills = [s.role, s.dates, ...s.achievements].filter(Boolean);
            return (
              <li key={s.n} className={`xcard xcard--${i + 1}${active === i ? ' is-active' : ''}`} tabIndex={0}
                style={{ '--i': i } as React.CSSProperties}
                onClick={() => setActive(a => (a === i ? null : i))}
                onBlur={() => setActive(a => (a === i ? null : a))}>
                <span className="xcard__status">{s.note || <span className={ph(s.dates).trim()}>{s.dates}</span>}</span>
                <svg className="xcard__doodle" viewBox="0 0 200 60" aria-hidden="true">
                  <path d={DOODLES[i % DOODLES.length]} pathLength={1} />
                </svg>
                <h3 className="xcard__title"><span className="sr-only">{s.n}: </span><span className={ph(s.title).trim()}>{s.title}</span></h3>
                <p className={`xcard__text${ph(s.body)}`}>{s.body}</p>
                {pills.length > 0 && (
                  <ul className="xcard__pills">
                    {pills.map((p, k) => <li key={k} className={`xcard__pill${ph(p)}`}>{p}</li>)}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>
        <header className="xfan__head">
          <MaskText as="h2" id="journey-title" className="journey__title xfan__title" text={experience.heading} />
          <p className="journey__support xfan__support">{experience.support}</p>
          {experience.note && <p className="journey__note xfan__note mono">{experience.note}</p>}
        </header>
      </div>
    </section>
  );
}

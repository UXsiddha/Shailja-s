/* Experience (0131), after the "My Journey" section of sujitpradhan.com (seen on wallofportfolios.in): the
 * roles as a hand of glass cards, newest first, each tilted a little and overlapping the next. Each card
 * has the company and the dates on top, the role, and a line on the work. As the section comes up they
 * fan out from a stack in the middle (scrubbed to the scroll; x and y transforms, opacity); pointing at
 * or focusing a card straightens it and lifts it to the front (the CSS rotate, scale and translate
 * properties, so they never fight the scroll's transform). On phones they stack in a column, still
 * tilted and overlapping a little. No logos: the company names are set as text.
 * Unknowns show as dashed placeholders. Reduced motion: the hand is simply laid out.
 * Copy: content.ts → experienceGlass. */
import { useEffect, useRef } from 'react';
import { experienceGlass, isPlaceholder } from '../content';
import { gsap, reducedMotion } from '../lib/scroll';
import Title from './Title';

export const Ph = ({ t }: { t: string }) => (isPlaceholder(t) ? <span className="ph">{t}</span> : <>{t}</>);

/* each card's tilt (deg) and drop (px), in turn */
const TILT = [-6, 3, -2.5, 5, -4];
const DROP = [26, 0, 14, -8, 20];

export default function Experience() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', () => {
      const cards = gsap.utils.toArray<HTMLElement>('.jr__card', root.current);
      const mid = (cards.length - 1) / 2;
      gsap.fromTo(cards,
        { x: i => (mid - i) * 300, y: 120, opacity: 0 },
        { x: 0, y: 0, opacity: 1, ease: 'none', stagger: 0.04,
          scrollTrigger: { trigger: '.jr', start: 'top 92%', end: 'top 45%', scrub: 0.7 } });
    });
    mm.add('(max-width: 899px)', () => {
      gsap.utils.toArray<HTMLElement>('.jr__card', root.current).forEach(c =>
        gsap.from(c, { y: 70, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 92%', once: true } }));
    });
    return () => mm.revert();
  }, []);
  return (
    <section className="sec" id="experience" ref={root} aria-labelledby="xp-title">
      <div className="sec__head sec__head--center"><Title id="xp-title" text={experienceGlass.title} /></div>
      <ol className="jr">
        {experienceGlass.roles.map((r, i) => (
          <li className="jr__card glass" key={i} tabIndex={0}
            style={{ ['--tilt' as string]: `${TILT[i % TILT.length]}deg`, ['--drop' as string]: `${DROP[i % DROP.length]}px`, zIndex: experienceGlass.roles.length - i }}>
            <div className="jr__top">
              <span className="jr__co"><Ph t={r.company} /></span>
              <span className="jr__dates"><Ph t={r.dates} /></span>
            </div>
            <h3 className="jr__role"><Ph t={r.role} /></h3>
            <p className="jr__sum"><Ph t={r.summary} /></p>
          </li>
        ))}
      </ol>
    </section>
  );
}

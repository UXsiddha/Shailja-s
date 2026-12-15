/* Experience (0124): (plain white since 0129) a panel listing the roles, newest first: company and role on the
 * left, dates on the right, a line on the work under them. Unknowns show as dashed placeholders.
 * The rows rise in as you reach them. Copy: content.ts → experienceGlass. */
import { useEffect, useRef } from 'react';
import { experienceGlass, isPlaceholder } from '../content';
import { gsap, reducedMotion } from '../lib/scroll';
import Title from './Title';

export const Ph = ({ t }: { t: string }) => (isPlaceholder(t) ? <span className="ph">{t}</span> : <>{t}</>);

export default function Experience() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.xp__row', { y: 40, autoAlpha: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.xp', start: 'top 85%', once: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section className="sec" id="experience" ref={root} aria-labelledby="xp-title">
      <Title id="xp-title" text={experienceGlass.title} />
      <ol className="xp">
        {experienceGlass.roles.map((r, i) => (
          <li className="xp__row" key={i}>
            <div className="xp__head">
              <h3 className="xp__co"><Ph t={r.company} /></h3>
              <span className="xp__dates"><Ph t={r.dates} /></span>
            </div>
            <p className="xp__role"><Ph t={r.role} /></p>
            <p className="xp__sum"><Ph t={r.summary} /></p>
          </li>
        ))}
      </ol>
    </section>
  );
}

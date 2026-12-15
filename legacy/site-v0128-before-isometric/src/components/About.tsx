/* About me (0124): a frosted-glass panel: the photo (a placeholder frame until one is supplied) beside
 * the role, two paragraphs of bio, the tools as small glass chips, and a line still to be written.
 * It rises in as you reach it. Copy: content.ts → aboutGlass. */
import { useEffect, useRef } from 'react';
import { aboutGlass } from '../content';
import { gsap, reducedMotion } from '../lib/scroll';
import Title from './Title';
import { Ph } from './Experience';

export default function About() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.ab > *', { y: 40, autoAlpha: 0, duration: 1.1, ease: 'expo.out', stagger: 0.12, scrollTrigger: { trigger: '.ab', start: 'top 85%', once: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section className="sec" id="about" ref={root} aria-labelledby="ab-title">
      <Title id="ab-title" text={aboutGlass.title} />
      <div className="ab glass">
        <div className="ab__photo" role="img" aria-label="Photo to come"><span className="ph">{aboutGlass.photo}</span></div>
        <div className="ab__text">
          <p className="ab__role">{aboutGlass.role}</p>
          {aboutGlass.bio.map(b => <p key={b} className="ab__bio">{b}</p>)}
          <ul className="ab__tools">{aboutGlass.tools.map(t => <li key={t} className="chip glass">{t}</li>)}</ul>
          <p className="ab__aside"><Ph t={aboutGlass.aside} /></p>
        </div>
      </div>
    </section>
  );
}

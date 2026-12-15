/* About me on the home page (0130): a short glass panel (the role and the first paragraph, lighting up
 * word by word) with a button into the About book, its own dark page (AboutBook.tsx), reached through
 * the bend sheet. Copy: content.ts → aboutGlass, glassHome. */
import { useEffect, useRef } from 'react';
import { aboutGlass, glassHome } from '../content';
import { gsap, reducedMotion } from '../lib/scroll';
import { go } from '../lib/route';
import Title from './Title';
import Words from './Words';

export default function About() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.abt', { y: 90, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: '.abt', start: 'top 92%', once: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <section className="sec" id="about" ref={root} aria-labelledby="ab-title">
      <div className="sec__head"><Title id="ab-title" text={aboutGlass.title} /></div>
      <div className="abt glass">
        <p className="abt__role">{aboutGlass.role}</p>
        <Words className="abt__bio" text={aboutGlass.bio[0]} />
        <a className="btn btn--ink" href="/about" onClick={e => { e.preventDefault(); go({ to: '/about', label: glassHome.more }); }}>{glassHome.more}</a>
      </div>
    </section>
  );
}

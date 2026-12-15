/* Let's connect (0124; first built in 0122 after spencergabor.work): a frosted-glass card where the
 * heading, "let's connect", is squashed flat as it comes up the screen and stretches to full height as
 * you reach it (scrubbed to the scroll; transforms only). Under it the ways to get in touch; the email
 * and LinkedIn are still placeholders, so they show as such and aren't links. Reduced motion: in place. */
import { useEffect, useRef } from 'react';
import { contact, ending, isPlaceholder, site } from '../content';
import { gsap, reducedMotion } from '../lib/scroll';
import { cue } from '../lib/story';

function Way({ label, value, href }: { label: string; value: string; href: (v: string) => string }) {
  return (
    <li className="end__way chip glass" onPointerEnter={e => cue({ kind: 'love', el: e.currentTarget })} onPointerLeave={() => cue({ kind: 'leave' })}>
      <span className="end__label">{label}</span>
      {isPlaceholder(value) ? <span className="ph">{value}</span> : <a href={href(value)} target="_blank" rel="noopener">{value}</a>}
    </li>
  );
}

export default function Ending() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.end__word', { scaleY: 0.2, scaleX: 1.1 }, {
        scaleY: 1, scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: '.end__card', start: 'top bottom', end: 'center 60%', scrub: 0.6 },
      });
      gsap.from('.end__ways > *', { y: 14, autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.end__ways', start: 'top 95%', once: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <footer className="end" id="connect" ref={root} aria-labelledby="end-title">
      <div className="end__card glass">
        <h2 className="end__word" id="end-title">{ending.title}</h2>
        <ul className="end__ways">
          <Way label="Email" value={contact.email} href={v => `mailto:${v}`} />
          <Way label="LinkedIn" value={contact.linkedin} href={v => v} />
        </ul>
      </div>
      <p className="end__rights">{ending.rights} {site.year} {site.first} {site.last}</p>
    </footer>
  );
}

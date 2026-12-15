/* Contact (0122), after spencergabor.work's ending: a sage block where one huge word, "contact", is
 * squashed flat and wide as it comes up the screen and stretches to its full height as you reach it
 * (scrubbed to the scroll; transforms only). Under it the ways to get in touch; the email and LinkedIn
 * are still placeholders, so they show as such and aren't links. Reduced motion: the word in place. */
import { useEffect, useRef } from 'react';
import { contact, ending, isPlaceholder, site } from '../content';
import { gsap, reducedMotion } from '../lib/scroll';

function Way({ label, value, href }: { label: string; value: string; href: (v: string) => string }) {
  const ph = isPlaceholder(value);
  return (
    <li className="end__way">
      <span className="end__label">{label}</span>
      {ph ? <span className="ph">{value}</span> : <a href={href(value)} target="_blank" rel="noopener">{value}</a>}
    </li>
  );
}

export default function Ending() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.end__word', { scaleY: 0.18, scaleX: 1.12 }, {
        scaleY: 1, scaleX: 1, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 },
      });
      gsap.from('.end__ways > *', { y: 14, autoAlpha: 0, duration: 0.8, ease: 'expo.out', stagger: 0.06, scrollTrigger: { trigger: '.end__ways', start: 'top 95%', once: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  return (
    <footer className="end" id="contact" ref={root} aria-labelledby="end-title">
      <h2 className="end__word" id="end-title">{ending.title}</h2>
      <ul className="end__ways">
        <Way label="Email" value={contact.email} href={v => `mailto:${v}`} />
        <Way label="LinkedIn" value={contact.linkedin} href={v => v} />
      </ul>
      <p className="end__rights">{ending.rights} {site.year} {site.first} {site.last}</p>
    </footer>
  );
}

/* The footer (0130): a wide glass card that grows into place as you reach it (scrubbed; scale and
 * opacity), "let's connect" rising letter by letter, the ways to get in touch as glass chips (the email
 * and LinkedIn are still placeholders, so they show as such and aren't links), and under the card a
 * line with the name, the nav again and the rights. Copy: content.ts → ending, contact, navBar, site. */
import { useEffect, useRef } from 'react';
import { contact, ending, isPlaceholder, navBar, site } from '../content';
import { gsap, reducedMotion } from '../lib/scroll';
import { go } from '../lib/route';
import Title from './Title';

function Way({ label, value, href }: { label: string; value: string; href: (v: string) => string }) {
  return (
    <li className="foot__way glass">
      <span className="foot__label">{label}</span>
      {isPlaceholder(value) ? <span className="ph">{value}</span> : <a href={href(value)} target="_blank" rel="noopener">{value}</a>}
    </li>
  );
}

export default function Ending() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.foot__card', { scale: 0.88, opacity: 0.3, yPercent: 8 }, {
        scale: 1, opacity: 1, yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: '.foot__card', start: 'top bottom', end: 'top 35%', scrub: 0.6 },
      });
      gsap.from('.foot__ways > *', { y: 24, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: '.foot__ways', start: 'top 95%', once: true } });
    }, root);
    return () => ctx.revert();
  }, []);
  const click = (id: string, label: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (id === 'about') go({ to: '/about', label }); else go({ id, label });
  };
  return (
    <footer className="foot" id="connect" ref={root} aria-labelledby="end-title">
      <div className="foot__card glass">
        <Title id="end-title" text={ending.title} className="foot__word" />
        <ul className="foot__ways">
          <Way label="Email" value={contact.email} href={v => `mailto:${v}`} />
          <Way label="LinkedIn" value={contact.linkedin} href={v => v} />
        </ul>
      </div>
      <div className="foot__bar">
        <a className="foot__name" href="/" onClick={e => { e.preventDefault(); go({ label: 'shailja sharma' }); }}>{site.first} {site.last}</a>
        <ul className="foot__links">
          {navBar.links.slice(0, 3).map(l => <li key={l.id}><a href={l.id === 'about' ? '/about' : `/#${l.id}`} onClick={click(l.id, l.label)}>{l.label}</a></li>)}
        </ul>
        <p className="foot__rights">{ending.rights} {site.year}</p>
      </div>
    </footer>
  );
}

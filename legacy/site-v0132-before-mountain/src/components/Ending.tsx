/* The footer (0132), after the reference's: on the left "let's connect" and the ways to get in touch
 * (still placeholders, so not links); in the middle our own pixel desk (lib/pixel.ts), and as you reach
 * it Shailja (her picture as shared) rises up from behind the desk, gives a little wave (the whole
 * picture turns a few degrees, back and forth) and her speech bubble types out hello; on the right her
 * name and the year. Clicking her makes her hop and wave again.
 * Transforms and opacity only. Reduced motion: she stands there with the whole line.
 * Copy: content.ts → contact, ending, site, story, navBar. */
import { useEffect, useRef, useState } from 'react';
import { contact, ending, isPlaceholder, navBar, sectionLabels, site, story } from '../content';
import { ScrollTrigger, gsap, reducedMotion } from '../lib/scroll';
import { go } from '../lib/route';
import { DESK, deskBack, deskFront, svg } from '../lib/pixel';

const BACK = svg(DESK.w, DESK.h, deskBack());
const FRONT = svg(DESK.w, DESK.h, deskFront());
const LINE = story.connect[0];

function Way({ label, value, href }: { label: string; value: string; href: (v: string) => string }) {
  return (
    <li className="foot__way">
      <span className="foot__label">{label}</span>
      {isPlaceholder(value) ? <span className="ph">{value}</span> : <a href={href(value)} target="_blank" rel="noopener">{value}</a>}
    </li>
  );
}

export default function Ending() {
  const root = useRef<HTMLElement>(null);
  const her = useRef<HTMLButtonElement>(null);
  const [typed, setTyped] = useState(reducedMotion() ? LINE : '');
  const timers = useRef<number[]>([]);

  const wave = () => {
    if (reducedMotion() || !her.current) return;
    gsap.timeline({ overwrite: 'auto' })
      .to(her.current, { y: -14, duration: 0.2, ease: 'power2.out' }).to(her.current, { y: 0, duration: 0.5, ease: 'bounce.out' })
      .to(her.current, { rotate: 6, duration: 0.18, ease: 'sine.inOut', yoyo: true, repeat: 3 }, 0.1).to(her.current, { rotate: 0, duration: 0.2 });
  };
  const type = () => {
    timers.current.forEach(clearTimeout); timers.current = []; setTyped('');
    [...LINE].forEach((_, i) => timers.current.push(window.setTimeout(() => setTyped(LINE.slice(0, i + 1)), 500 + i * 45)));
  };

  useEffect(() => {
    if (reducedMotion()) return;
    const el = root.current!;
    gsap.set('.foot__her', { yPercent: 70 });
    const st = ScrollTrigger.create({
      trigger: '.foot__scene', start: 'top 75%', once: true,
      onEnter: () => {
        gsap.to('.foot__her', { yPercent: 0, duration: 1.1, ease: 'back.out(1.6)', onComplete: () => { wave(); type(); } });
      },
    });
    const ctx = gsap.context(() => {
      gsap.from('.foot__side > *', { y: 30, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: el, start: 'top 80%', once: true } });
    }, el);
    return () => { st.kill(); ctx.revert(); timers.current.forEach(clearTimeout); };
  }, []);

  const click = (id: string, label: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    if (id === 'about') go({ to: '/about', label }); else go({ id, label });
  };
  return (
    <footer className="foot" id="connect" ref={root} aria-labelledby="end-title">
      <div className="foot__side foot__side--left">
        <h2 className="foot__word" id="end-title">{sectionLabels.connect}</h2>
        <ul className="foot__ways">
          <Way label="Email" value={contact.email} href={v => `mailto:${v}`} />
          <Way label="LinkedIn" value={contact.linkedin} href={v => v} />
        </ul>
      </div>
      <div className="foot__scene">
        <span className="foot__layer" aria-hidden="true" dangerouslySetInnerHTML={{ __html: BACK }} />
        <div className="foot__her" aria-live="polite">
          <span className={`bubble bubble--down${typed ? ' is-on' : ''}`}>{typed}<span className="hero__caret" aria-hidden="true" /></span>
          <button type="button" ref={her} className="foot__herBtn" onClick={() => { wave(); type(); }} aria-label={story.hearts}>
            <img src="/assets/avatar/shailja.webp" alt="" draggable={false} />
          </button>
        </div>
        <span className="foot__layer foot__layer--front" aria-hidden="true" dangerouslySetInnerHTML={{ __html: FRONT }} />
      </div>
      <div className="foot__side foot__side--right">
        <a className="foot__name" href="/" onClick={e => { e.preventDefault(); go({ label: 'shailja sharma' }); }}>{site.first} {site.last}</a>
        <ul className="foot__links">
          {navBar.links.slice(0, 3).map(l => <li key={l.id}><a href={l.id === 'about' ? '/about' : `/#${l.id}`} onClick={click(l.id, l.label)}>{l.label}</a></li>)}
        </ul>
        <p className="foot__rights">© {site.year} {ending.rights}</p>
      </div>
    </footer>
  );
}

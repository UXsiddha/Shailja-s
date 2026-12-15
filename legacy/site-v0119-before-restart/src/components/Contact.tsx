/* Footer: a numbered label, then "Let's / connect!" staggered across the
 * page, a small table of contact rows with Copy / Open actions, and a quiet last
 * line. Rows whose value is still a placeholder show it dashed, with no action.
 * It's night here: the sky darkens to deep navy with stars, and the page ends on a bank of
 * a sea of soft white cloud, blue in its hollows, rising from below (a Commons photo, its sky cut
 * out, graded and credited: scripts/footer-clouds.py), which drifts up a little as it comes into view. */
import { useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { useMotionOff } from '../lib/motion';
import { contact, site, isPlaceholder } from '../content';
import { goTo } from '../lib/motion';
import { Arrow, Line, Ph, SecLabel } from './bits';

function Row({ label, value, kind }: { label: string; value: string; kind: 'email' | 'link' }) {
  const [copied, setCopied] = useState(false);
  const ph = isPlaceholder(value);
  const shown = kind === 'link' ? value.replace(/^https?:\/\/(www\.)?/, '') : value;
  return (
    <div className="crow">
      <dt className="eyebrow">{label}</dt>
      <dd>
        {ph ? <Ph text={value} /> : kind === 'email' ? <a href={`mailto:${value}`}>{shown}</a> : <a href={value} target="_blank" rel="noopener">{shown}</a>}
      </dd>
      <dd className="crow__act">
        {ph ? null : kind === 'email'
          ? <button type="button" className="chip" onClick={() => { navigator.clipboard?.writeText(value).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1600); }); }}>
              <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
            </button>
          : <a className="chip" href={value} target="_blank" rel="noopener">Open <Arrow dir="ne" /><span className="sr-only"> (opens in a new tab)</span></a>}
      </dd>
    </div>
  );
}

export default function Contact() {
  const ref = useRef<HTMLElement>(null);
  const off = useMotionOff();
  useGSAP(() => {
    if (off) return;
    gsap.fromTo(ref.current!.querySelector('.foot__clouds img'), { yPercent: 10 }, {
      yPercent: 0, ease: 'none',   // at rest exactly when the page can't scroll any further
      scrollTrigger: { trigger: ref.current!.querySelector('.foot__clouds'), start: 'top bottom', end: 'max', scrub: true },
    });
  }, { scope: ref, dependencies: [off], revertOnUpdate: true });
  const cl = contact.clouds;
  return (
    <footer className="foot" id="contact" aria-labelledby="contact-title" ref={ref}>
      <div className="foot__sky" aria-hidden="true" />
      <div className="wrap">
        <SecLabel n="03">Contact</SecLabel>
        <h2 className="big foot__title" id="contact-title" data-reveal>
          <Line className="foot__a">{contact.heading[0]}</Line>
          <Line className="foot__b" delay={120}>{contact.heading[1]}</Line>
        </h2>
        <dl className="foot__rows" data-reveal>
          <Row label="Email" value={contact.email} kind="email" />
          <Row label="LinkedIn" value={contact.linkedin} kind="link" />
        </dl>
        <div className="foot__base">
          <Ph className="eyebrow" text={site.location} />
          <a className="eyebrow foot__up" href="#top" onClick={e => goTo(e, '#top')}>Back to top <Arrow dir="up" /></a>
          <span className="eyebrow">© {site.year} {site.first} {site.last}</span>
        </div>
        <p className="foot__credit">Clouds: photo by <a href={cl.page} target="_blank" rel="noopener">{cl.by}</a> (<a href={cl.licenseUrl} target="_blank" rel="noopener">{cl.license}</a>; {cl.changed}).</p>
      </div>
      <div className="foot__clouds" aria-hidden="true">
        <img src={cl.src} srcSet={`${cl.sm} 1280w, ${cl.src} 2560w`} sizes="100vw" alt="" loading="lazy" decoding="async" />
      </div>
    </footer>
  );
}

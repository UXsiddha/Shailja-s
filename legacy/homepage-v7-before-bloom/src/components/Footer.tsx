import { useEffect, useRef, useState } from 'react';
import { person, isPlaceholder } from '../content';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { navigate } from '../lib/router';
import { Spring, prefersReducedMotion } from '../lib/spring';
import MaskText from '../ui/MaskText';
import { sfx } from '../lib/sound';
import { scrollToTop } from '../lib/smooth';
import SunflowerField from './SunflowerField';

/* The playful ending, built 2.5D (DOM/SVG + springs, no second WebGL context):
 *  - a paper plane that follows the pointer and banks into its direction of travel
 *  - "Send a paper plane" throws it off-screen, then opens email
 */

function Plane({ flying, onLanded }: { flying: boolean; onLanded: () => void }) {
  const el = useRef<SVGSVGElement>(null);
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = host.current!, p = el.current!;
    const reduced = prefersReducedMotion();
    const x = new Spring(0, 0.9, 1), y = new Spring(0, 0.9, 1), rot = new Spring(0, 0.5, 1);
    let raf = 0, last = 0, t0 = 0;
    const place = () => {
      const r = h.getBoundingClientRect();
      x.jump(r.width * 0.72); y.jump(r.height * 0.32);
    };
    place();
    const frame = (now: number) => {
      const dt = Math.min(0.064, (now - last) / 1000 || 1 / 60); last = now; t0 += dt;
      x.step(dt); y.step(dt); rot.step(dt);
      // bank toward velocity
      if (!reduced) rot.set(Math.atan2(y.velocity, Math.abs(x.velocity) + 60) * 0.9 * Math.sign(x.velocity || 1));
      const bob = 0; void t0; // no idle loop — the plane only moves when you do
      const flip = x.velocity < -20 ? -1 : 1;
      p.style.transform = `translate3d(${x.value}px, ${y.value + bob}px, 0) rotate(${rot.value}rad) scaleX(${flip})`;
      raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      if (reduced || h.dataset.flying) return;
      if ((e.target as Element | null)?.closest?.('.gpad__desk, .garden')) return;   // the plane keeps clear of the garden and the drawing card
      const r = h.getBoundingClientRect();
      x.set(e.clientX - r.left + 28); y.set(e.clientY - r.top - 24);
    };
    h.addEventListener('pointermove', move);
    const io = new IntersectionObserver(([en]) => {
      cancelAnimationFrame(raf); raf = 0;
      if (en.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(frame); }
    });
    io.observe(h);
    (h as HTMLDivElement & { fly?: () => void }).fly = () => {
      const r = h.getBoundingClientRect();
      x.configure(0.9, 1).set(r.width + 200, 900); y.configure(0.9, 1).set(-220, -500);
      setTimeout(() => { place(); onLanded(); }, reduced ? 50 : 1100);
    };
    return () => { cancelAnimationFrame(raf); io.disconnect(); h.removeEventListener('pointermove', move); };
  }, [onLanded]);
  useEffect(() => {
    const h = host.current as (HTMLDivElement & { fly?: () => void }) | null;
    if (flying && h?.fly) { h.dataset.flying = '1'; h.fly(); } else if (h) delete h.dataset.flying;
  }, [flying]);
  return (
    <div ref={host} className="plane-host" aria-hidden="true">
      <svg ref={el} className="plane" viewBox="0 0 64 40" width="64" height="40">
        <path d="M2 20 62 2 40 38 30 24Z" fill="#F8F6FB" />
        <path d="M30 24 62 2 22 28Z" fill="#D9D4F5" />
        <path d="M30 24 34 34 40 38Z" fill="#B7AEF0" />
      </svg>
    </div>
  );
}

export default function Footer() {
  const [flying, setFlying] = useState(false);
  const [msg, setMsg] = useState('');
  const c = person.contact;
  const emailReady = !isPlaceholder(c.email);
  const liReady = !isPlaceholder(c.linkedin);
  const send = () => { sfx('whoosh'); setFlying(true); setMsg(emailReady ? 'Opening your email…' : 'Email address coming soon — add it in content.ts'); };
  const landed = () => { setFlying(false); if (emailReady) location.href = `mailto:${c.email}`; };
  const toTop = () => { if ((location.pathname.replace(/\/+$/, '') || '/') !== '/') navigate('/'); scrollToTop(); };

  return (
    <>
    {/* the sunflower field: a wide meadow the footer card settles into (decision 0090) */}
    <SunflowerField />
    <footer className="foot" id="contact" data-tod="0.97" aria-labelledby="contact-title" data-chapter="contact">
      <Plane flying={flying} onLanded={landed} />
      <div className="wrap foot__inner">
        {/* Let's connect (the garden was removed in decision 0064; it is in git history / FlowerPad.tsx) */}
        <div className="foot__grid">
        <div className="foot__connect">
        <MaskText as="h2" id="contact-title" className="foot__title" text={c.headline} />
        <p className="foot__support">{c.support}</p>
        <div className="foot__actions">
          <button className="btn btn--dark btn--lg" onClick={send} disabled={flying}>Send a paper plane <ArrowUpRight size={16} /></button>
          <p className="foot__msg mono" role="status">{msg}</p>
        </div>
        <div className="foot__cols">
          <div>
            <p className="mono foot__k">Email</p>
            {emailReady ? <a className="foot__big" href={`mailto:${c.email}`}>{c.email}</a> : <span className="ph">{c.email}</span>}
          </div>
          <div>
            <p className="mono foot__k">LinkedIn</p>
            {liReady ? <a className="foot__big" href={c.linkedin} target="_blank" rel="noopener">LinkedIn ↗</a> : <span className="ph">{c.linkedin}</span>}
          </div>
          <div>
            <p className="mono foot__k">Résumé</p>
            {!isPlaceholder(c.resume) ? <a className="foot__big" href={c.resume} target="_blank" rel="noopener">Résumé ↗</a> : <span className="ph">{c.resume}</span>}
          </div>
          <div>
            <p className="mono foot__k">Based in</p>
            <span className={isPlaceholder(c.location) ? 'ph' : ''}>{c.location}</span>
          </div>
        </div>
        </div>
        </div>
        <div className="foot__base mono">
          <span>© {new Date().getFullYear()} {person.name} · {c.signoff}</span>
          <span>Case study screens © their respective owners · personal details blurred at source</span>
          <button className="foot__top" onClick={toTop}>Back to the top <ArrowUp size={16} /></button>
        </div>
      </div>
      <p className="foot__wordmark" aria-hidden="true" data-sfx="wordmark">Shailja</p>
    </footer>
    </>
  );
}

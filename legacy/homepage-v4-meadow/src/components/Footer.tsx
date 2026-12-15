import { useEffect, useRef, useState } from 'react';
import { person, isPlaceholder } from '../content';
import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { navigate } from '../lib/router';
import { Spring, prefersReducedMotion } from '../lib/spring';
import { Words } from '../ui/Text';
import { sfx } from '../lib/sound';
import Magnetic from '../ui/Magnetic';

/* The closing: the meadow at twilight. The sun has set; a square moon and the block clouds hang over a
 * voxel horizon drawn in SVG (no second WebGL context). The sky settles as the footer arrives.
 *  - a paper plane that follows the pointer and banks into its direction of travel
 *  - "Send a paper plane" (magnetic on fine pointers) throws it off-screen, then opens email
 */

/** the meadow's edge as voxel columns — deterministic, so it never shifts between renders */
function VoxelHorizon() {
  const cols = 96, cells: { x: number; y: number; h: number; c: string }[] = [];
  let a = 7 * 9973 + 17;
  const rnd = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const greens = ['#1D2A12', '#22331A', '#283B1C', '#2F4520'];
  const petals = ['#F08AB0', '#F2C83A', '#F6F0EA', '#F07A30', '#7A86E0'];
  for (let i = 0; i < cols; i++) {
    const h = 3 + Math.round(rnd() * 3 + Math.sin(i / 9) * 1.5);
    cells.push({ x: i, y: 12 - h, h, c: greens[(rnd() * greens.length) | 0] });
    if (rnd() < 0.16) cells.push({ x: i, y: 11 - h, h: 1, c: petals[(rnd() * petals.length) | 0] });
  }
  return (
    <svg className="foot__meadow" viewBox="0 0 96 12" preserveAspectRatio="none" shapeRendering="crispEdges" aria-hidden="true">
      {cells.map((b, i) => <rect key={i} x={b.x} y={b.y} width="1.02" height={b.h} fill={b.c} />)}
    </svg>
  );
}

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
  const toTop = () => { if ((location.pathname.replace(/\/+$/, '') || '/') !== '/') navigate('/'); scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' }); };

  return (
    <footer className="foot" id="contact" aria-labelledby="contact-title" data-chapter="contact">
      <div className="foot__sky" aria-hidden="true">
        <span className="foot__moon" data-sfx-parallax="0.2" />
        <span className="wsky wsky--f1" data-sfx-parallax="0.1"><i /><i /><i /></span>
        <span className="wsky wsky--f2" data-sfx-parallax="0.16"><i /><i /></span>
        <span className="foot__stars" />
        <VoxelHorizon />
      </div>
      <Plane flying={flying} onLanded={landed} />
      <div className="wrap foot__inner">
        <h2 id="contact-title" className="foot__title"><Words text={c.headline} /></h2>
        <p className="foot__support">{c.support}</p>
        <div className="foot__actions">
          <Magnetic><button className="btn btn--dark btn--lg foot__cta" onClick={send} disabled={flying}>Send a paper plane <ArrowUpRight size={16} /></button></Magnetic>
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
        <div className="foot__base mono">
          <span>© {new Date().getFullYear()} {person.name} · {c.signoff}</span>
          <span>Case study screens © their respective owners · personal details blurred at source</span>
          <button className="foot__top" onClick={toTop}>Back to the top <ArrowUp size={16} /></button>
        </div>
      </div>
      <p className="foot__wordmark" aria-hidden="true" data-sfx="wordmark">Shailja</p>
    </footer>
  );
}

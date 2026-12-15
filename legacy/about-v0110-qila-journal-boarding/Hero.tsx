/* The hero, after cloudfolio-template.framer.website: the dusk cloud sea (Sky.tsx)
 * fills the screen, and the copy sits low on the left. A line types itself out above
 * the name (and deletes itself, then the next), and the name is set huge in
 * condensed capitals (Anton), white.
 *
 * Motion is GSAP: the name's letters rise in turn on load (transform + opacity only,
 * no animated blur), letters near the pointer lift a little (quickTo on y), and as the
 * hero scrolls away the copy rises and fades while the camera dives into the clouds.
 * With Motion off the first line is simply there, with no caret and no motion. */
import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { hero, site } from '../content';
import { goTo, useMotionOff } from '../lib/motion';
import { whenBoarded } from '../lib/boarding';
import { Arrow, Ph } from './bits';

/** types each role out, holds it, deletes it, moves on; pauses off screen and in hidden tabs */
function useTypewriter(lines: string[], off: boolean, host: React.RefObject<HTMLElement>) {
  const [text, setText] = useState(off ? lines[0] : '');
  useEffect(() => {
    if (off) { setText(lines[0]); return; }
    let li = 0, ci = 0, del = false, timer = 0, visible = true, ready = false;
    const step = () => {
      clearTimeout(timer);
      if (!ready || !visible || document.hidden) return;
      const line = lines[li];
      let wait: number;
      if (!del) {
        ci++; setText(line.slice(0, ci));
        wait = ci >= line.length ? (del = true, hero.hold) : 42 + Math.random() * 46;
      } else {
        ci--; setText(line.slice(0, ci));
        if (ci <= 0) { del = false; li = (li + 1) % lines.length; wait = 380; } else wait = 22;
      }
      timer = window.setTimeout(step, wait);
    };
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; step(); }, { threshold: 0.1 });
    io.observe(host.current!);
    const onVis = () => step();
    document.addEventListener('visibilitychange', onVis);
    // after the name has started to rise (and after the boarding loader, if it's showing)
    const cancel = whenBoarded(() => { timer = window.setTimeout(() => { ready = true; step(); }, 900); });
    return () => { cancel(); io.disconnect(); clearTimeout(timer); document.removeEventListener('visibilitychange', onVis); };
  }, [off, lines, host]);
  return text;
}

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const off = useMotionOff();
  const touch = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches;
  const typed = useTypewriter(hero.roles, off, ref);
  const words = [site.first, site.last].map(w => w.toUpperCase());

  useGSAP((_, contextSafe) => {
    if (off) return;
    const root = ref.current!;
    const q = gsap.utils.selector(root);

    // 1. entrance: letters rise in turn, then the line and the foot
    // (held until the boarding loader has flown you out through the window)
    const tl = gsap.timeline({ delay: 0.25, paused: true });
    const cancelBoard = whenBoarded(() => tl.play());
    tl.from(q('.hero__name .c'), { autoAlpha: 0, yPercent: 28, duration: 1.3, ease: 'power4.out', stagger: 0.045 })
      .from(q('.hero__type'), { autoAlpha: 0, y: 10, duration: 1, ease: 'power3.out' }, 0.35)
      .from(q('.hero__foot'), { autoAlpha: 0, duration: 1.2 }, 0.9);

    // 2. scroll-away, scrubbed: the copy rises and fades while the sky dives
    gsap.timeline({ scrollTrigger: { trigger: root, start: 'top top', end: 'bottom top', scrub: true } })
      .to(q('.hero__copy'), { yPercent: -45, ease: 'none' }, 0)
      .to(q('.hero__copy'), { autoAlpha: 0, ease: 'power1.in', duration: 0.7 }, 0)
      .to(q('.hero__foot'), { autoAlpha: 0, ease: 'none', duration: 0.25 }, 0);

    // 3. letters near the pointer lift a little (positions measured once, then after scroll/resize)
    if (touch) return cancelBoard;
    const chars = q('.hero__name .c') as HTMLElement[];
    const setters = chars.map(c => gsap.quickTo(c, 'y', { duration: 0.7, ease: 'power3.out' }));
    let centres: { x: number; y: number; h: number }[] = [];
    let stale = true;
    const markStale = () => { stale = true; };
    addEventListener('scroll', markStale, { passive: true }); addEventListener('resize', markStale);
    const onMove = contextSafe!((e: PointerEvent) => {
      if (stale) { centres = chars.map(c => { const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, h: r.height }; }); stale = false; }
      centres.forEach((c, i) => {
        const t = gsap.utils.clamp(0, 1, 1 - Math.hypot(e.clientX - c.x, (e.clientY - c.y) * 0.8) / Math.max(c.h * 1.1, 160));
        setters[i](-c.h * 0.09 * t * t * (3 - 2 * t));
      });
    });
    const onLeave = contextSafe!(() => setters.forEach(set => set(0)));
    root.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', onLeave);
    return () => { cancelBoard(); root.removeEventListener('pointermove', onMove); root.removeEventListener('pointerleave', onLeave); removeEventListener('scroll', markStale); removeEventListener('resize', markStale); };
  }, { scope: ref, dependencies: [off], revertOnUpdate: true });

  let n = 0;
  return (
    <section className={`hero${off ? ' is-still' : ''}`} id="top" ref={ref} aria-labelledby="hero-title">
      <div className="hero__copy">
        <p className="hero__type" aria-hidden="true">
          <span>{typed}</span>{!off && <i className="hero__caret" />}
        </p>
        <h1 className="hero__name" id="hero-title">
          <span className="sr-only">{site.first} {site.last}, {hero.roles[0]}</span>
          <span aria-hidden="true">
            {words.map((w, wi) => (
              <span key={wi} className="hero__word">
                {Array.from(w).map(ch => <span key={n} className="c" style={{ ['--i' as string]: n++ }}>{ch}</span>)}
              </span>
            ))}
          </span>
        </h1>
      </div>
      <div className="hero__foot">
        <Ph className="eyebrow" text={site.location} />
        {off || touch ? <span /> : <p className="hero__hint">{hero.hint}</p>}
        <a className="hero__scroll roll-host" href="#statement" onClick={e => goTo(e, '#statement')}>
          Scroll <Arrow dir="down" />
        </a>
      </div>
    </section>
  );
}

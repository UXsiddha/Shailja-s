/* The hero (0132), after sanskritipamnani.vercel.app (seen on wallofportfolios.in), in light mode: a
 * pixel sky (our own clouds, drifting, and a sun that bobs), "hi, i am" typed in with a caret, her name
 * stamped on as a tilted sticker, the roles under it, and a strip of pixel grass along the bottom that
 * ripples up where the pointer passes. Shailja herself (her picture exactly as shared) peeks up out of
 * the grass on the right with a speech bubble; click her and she hops and says the next line.
 * As you scroll away the clouds drift up slower than the page and the grass sinks.
 * Transforms and opacity only. Reduced motion: all in place, no typing, no drift.
 * Copy: content.ts → home, story. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { home, story } from '../content';
import { gsap, intro, reducedMotion } from '../lib/scroll';
import { CLOUDS, SUN, grassColumns, svg } from '../lib/pixel';

const tagline = home.roles.map(r => r.text).reduce((a, t, i, all) => a + (i === 0 ? '' : i === all.length - 1 ? ' and ' : ', ') + t, '');
const HELLO = 'hi, i am';
const NAME = 'shailja sharma';
const LINES = [...story.hero, ...story.poke];
const CLOUD_AT = [
  { x: 14, y: 15, s: 7 }, { x: 30, y: 25, s: 8 }, { x: 84, y: 30, s: 8 }, { x: 80, y: 13, s: 8 },
];

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const grass = useRef<HTMLDivElement>(null);
  const me = useRef<HTMLButtonElement>(null);
  const [typed, setTyped] = useState(reducedMotion() ? HELLO : '');
  const [stage, setStage] = useState(reducedMotion() ? 3 : 0);   // 0 waiting, 1 typing, 2 name, 3 all
  const [line, setLine] = useState(0);
  const cols = useMemo(() => grassColumns(96), []);

  // the entrance: type "hi, i am", stamp the name, then the rest
  useEffect(() => {
    if (reducedMotion()) return;
    let on = true; const timers: number[] = [];
    intro.then(() => {
      if (!on) return;
      setStage(1);
      [...HELLO].forEach((_, i) => timers.push(window.setTimeout(() => on && setTyped(HELLO.slice(0, i + 1)), 300 + i * 85)));
      timers.push(window.setTimeout(() => on && setStage(2), 300 + HELLO.length * 85 + 250));
      timers.push(window.setTimeout(() => on && setStage(3), 300 + HELLO.length * 85 + 900));
    });
    return () => { on = false; timers.forEach(clearTimeout); };
  }, []);

  // the sky drifts, the grass ripples to the pointer, the scene parts as you scroll away
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.sky__cloud').forEach((c, i) =>
        gsap.to(c, { x: (i % 2 ? -1 : 1) * (40 + i * 18), duration: 9 + i * 3, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
      gsap.to('.sky__sun', { y: -10, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
      const st = { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.sky', { yPercent: 30, ease: 'none', scrollTrigger: st });
      gsap.to('.hero__copy', { yPercent: -40, opacity: 0, ease: 'none', scrollTrigger: { ...st, end: 'bottom 30%' } });
      gsap.to('.grass', { yPercent: 40, ease: 'none', scrollTrigger: st });
    }, root);
    // grass: the columns near the pointer stand up a little
    const blades = [...grass.current!.querySelectorAll<HTMLElement>('.grass__col')];
    const lift = blades.map(() => 0), want = blades.map(() => 0);
    let px = -1e4;
    const move = (e: PointerEvent) => { px = e.clientX; };
    const leave = () => { px = -1e4; };
    const tick = () => {
      const w = innerWidth / blades.length;
      blades.forEach((b, i) => {
        const d = Math.abs((i + 0.5) * w - px) / (w * 5);
        want[i] = d < 1 ? (1 - d * d) * 14 : 0;
        lift[i] += (want[i] - lift[i]) * 0.15;
        if (Math.abs(lift[i]) > 0.05 || want[i]) b.style.transform = `translate3d(0, ${(-lift[i]).toFixed(1)}px, 0)`;
      });
    };
    root.current!.addEventListener('pointermove', move);
    root.current!.addEventListener('pointerleave', leave);
    gsap.ticker.add(tick);
    return () => { ctx.revert(); gsap.ticker.remove(tick); root.current?.removeEventListener('pointermove', move); root.current?.removeEventListener('pointerleave', leave); };
  }, []);

  const poke = () => {
    setLine(l => (l + 1) % LINES.length);
    if (!reducedMotion() && me.current) gsap.timeline({ overwrite: 'auto' }).to(me.current, { y: -26, duration: 0.22, ease: 'power2.out' }).to(me.current, { y: 0, duration: 0.6, ease: 'bounce.out' });
  };

  return (
    <section id="top" ref={root} className={`hero stage-${stage}`} aria-labelledby="hero-title">
      <div className="sky" aria-hidden="true">
        {CLOUD_AT.map((c, i) => (
          <span key={i} className="sky__cloud" style={{ left: `${c.x}%`, top: `${c.y}%`, width: `${CLOUDS[i].w * c.s}px`, height: `${CLOUDS[i].h * c.s}px` }}
            dangerouslySetInnerHTML={{ __html: svg(CLOUDS[i].w, CLOUDS[i].h, CLOUDS[i].body) }} />
        ))}
        <span className="sky__sun" dangerouslySetInnerHTML={{ __html: svg(SUN.w, SUN.h, SUN.body) }} />
      </div>

      <div className="hero__copy">
        <h1 className="hero__title" id="hero-title" tabIndex={-1}>
          <span className="sr-only">{HELLO} {NAME}, {tagline}.</span>
          <span className="hero__hello" aria-hidden="true">{typed}<span className="hero__caret" /></span>
          <span className="hero__sticker" aria-hidden="true">{NAME}</span>
        </h1>
        <p className="hero__tag" aria-hidden="true">{tagline}</p>
      </div>

      <div className="grass" ref={grass} aria-hidden="true">
        {cols.map((c, i) => (
          <span key={i} className="grass__col">
            {c.flower && <i className="grass__flower" style={{ background: c.flower }} />}
            {c.cells.map((f, j) => <i key={j} style={{ background: f }} />)}
          </span>
        ))}
      </div>

      <div className="hero__me">
        <span className="bubble bubble--hero" aria-live="polite">{LINES[line]}</span>
        <button type="button" ref={me} className="hero__meBtn" onClick={poke} aria-label={story.hearts}>
          <img src="/assets/avatar/shailja.webp" alt="" draggable={false} />
        </button>
      </div>
    </section>
  );
}

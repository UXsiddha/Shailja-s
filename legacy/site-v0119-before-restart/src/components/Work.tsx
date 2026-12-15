/* Selected work, after the chapters of grail-app.com.
 *
 *  - The section opens with the giant "Selected work" title pinned over the sky.
 *  - Each project is a chapter: a full-screen tinted panel that sticks to the top of
 *    the screen. The next one slides up over it, starting tilted and a little small and
 *    straightening as it lands, while the one underneath sinks back and dims.
 *  - A chapter has the title set big in condensed capitals, the real screens in the middle and the link
 *    along the bottom.
 *  - Hover on the screens: they tilt towards the pointer, their layers shift at
 *    different depths, a glare and a "View case study" label follow the cursor.
 * GSAP ScrollTrigger scrubs the tilt and the sinking; the stacking itself is CSS sticky,
 * so with Motion off the chapters still stack, just without the tilt. */
import { useRef } from 'react';
import { EASE, gsap, useGSAP } from '../lib/gsap';
import { work, projects, type Project } from '../content';
import { useMotionOff } from '../lib/motion';
import { Arrow, SecLabel, Words } from './bits';

function Visual({ p }: { p: Project }) {
  const v = p.visual;
  if (v.kind === 'image') return <div className="layer layer--img"><img className="card__img" src={v.src} alt="" loading="lazy" decoding="async" /></div>;
  if (v.kind === 'browser') return (
    <div className="scene scene--browser">
      <div className="browser layer layer--back"><div className="browser__bar"><i /><i /><i /></div><img src={v.main} alt="" loading="lazy" decoding="async" /></div>
      {v.side && <div className="sheet layer layer--front"><img src={v.side} alt="" loading="lazy" decoding="async" /></div>}
    </div>
  );
  return (
    <div className="scene scene--phones">
      <div className="phone phone--back layer layer--back"><img src={v.back} alt="" loading="lazy" decoding="async" /></div>
      <div className="phone phone--front layer layer--front"><img src={v.front} alt="" loading="lazy" decoding="async" /></div>
    </div>
  );
}

/** pointer tilt + depth parallax + glare + cursor label, all on transforms (GSAP quickTo).
 *  Card size is measured on enter, not on every move. */
function useTilt(off: boolean) {
  const ref = useRef<HTMLElement>(null);
  useGSAP((_, contextSafe) => {
    const el = ref.current;
    if (!el || off || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    gsap.set(el, { transformPerspective: 1400 });
    const qt = (t: Element | null, p: string, d = 0.7) => (t ? gsap.quickTo(t, p, { duration: d, ease: EASE.soft }) : () => 0);
    const rx = qt(el, 'rotationX'), ry = qt(el, 'rotationY');
    const back = el.querySelectorAll('.layer--back, .layer--img'), front = el.querySelectorAll('.layer--front');
    const bx = [...back].map(n => qt(n, 'x')), by = [...back].map(n => qt(n, 'y'));
    const fx = [...front].map(n => qt(n, 'x')), fy = [...front].map(n => qt(n, 'y'));
    const glare = el.querySelector('.card__glare'), label = el.querySelector('.card__label');
    const gx = qt(glare, 'x', 0.5), gy = qt(glare, 'y', 0.5), lx = qt(label, 'x', 0.35), ly = qt(label, 'y', 0.35);
    let rect = el.getBoundingClientRect(), labelW = 160, labelH = 40;
    const enter = contextSafe!(() => {
      rect = el.getBoundingClientRect();
      if (label) { labelW = (label as HTMLElement).offsetWidth; labelH = (label as HTMLElement).offsetHeight; }
      gsap.to([glare, label], { autoAlpha: 1, scale: 1, duration: 0.4, ease: EASE.soft, overwrite: 'auto' });
    });
    const move = contextSafe!((e: PointerEvent) => {
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      const nx = (x / rect.width) * 2 - 1, ny = (y / rect.height) * 2 - 1;
      rx(ny * -4); ry(nx * 5);
      bx.forEach(f => f(nx * -10)); by.forEach(f => f(ny * -7));
      fx.forEach(f => f(nx * 16)); fy.forEach(f => f(ny * 11));
      gx(x); gy(y);
      // the label rides with the cursor but never leaves the card
      lx(gsap.utils.clamp(12, rect.width - labelW - 12, x + 16)); ly(gsap.utils.clamp(12, rect.height - labelH - 12, y + 16));
    });
    const leave = contextSafe!(() => {
      rx(0); ry(0); [...bx, ...by, ...fx, ...fy].forEach(f => f(0));
      gsap.to([glare, label], { autoAlpha: 0, scale: 0.6, duration: 0.35, ease: EASE.soft, overwrite: 'auto' });
    });
    gsap.set([glare, label], { autoAlpha: 0, scale: 0.6 });
    el.addEventListener('pointerenter', enter);
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointerenter', enter); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, { dependencies: [off], revertOnUpdate: true });
  return ref;
}

function Chapter({ p, off }: { p: Project; off: boolean }) {
  const tilt = useTilt(off);
  const Media = (p.url ? 'a' : 'div') as 'a';
  return (
    <article className={`chap chap--${p.tone}`} aria-labelledby={`p-${p.id}`}>
      <div className="chap__panel">
        <h3 className="chap__title" id={`p-${p.id}`}>
          {p.url ? <a href={p.url} target="_blank" rel="noopener">{p.title}<span className="sr-only"> (opens in a new tab)</span></a> : p.title}
        </h3>
        <div className="chap__stage">
          <Media
            ref={tilt as React.RefObject<HTMLAnchorElement>}
            className={`card__media tone-${p.tone}`}
            {...(p.url ? { href: p.url, target: '_blank', rel: 'noopener', tabIndex: -1, 'aria-hidden': true } : {})}
          >
            <div className="card__frame" role="img" aria-label={p.alt}><Visual p={p} /></div>
            <span className="card__glare" aria-hidden="true" />
            <span className="card__label" aria-hidden="true">{p.url ? <>View case study <Arrow dir="ne" /></> : 'Case study soon'}</span>
          </Media>
        </div>
        <div className="chap__foot">
          {p.url
            ? <a className="chap__cta" href={p.url} target="_blank" rel="noopener">View case study <Arrow dir="ne" /><span className="sr-only"> for {p.title} (opens in a new tab)</span></a>
            : <span className="chap__cta is-soon">Case study soon</span>}
        </div>
        <span className="chap__shade" aria-hidden="true" />
      </div>
    </article>
  );
}

/** each chapter lands tilted and straightens; the one under it sinks back and dims */
function useChapters(off: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (off) return;
    const chaps = gsap.utils.toArray<HTMLElement>('.chap', ref.current);
    chaps.forEach((c, i) => {
      const panel = c.querySelector('.chap__panel');
      // arriving: from a tilt, a little small, straightening as it reaches the top
      gsap.fromTo(panel, { rotation: i % 2 ? -5 : 5, scale: 0.9, transformOrigin: '50% 100%' }, {
        rotation: 0, scale: 1, ease: 'none',
        scrollTrigger: { trigger: c, start: 'top bottom', end: 'top top', scrub: true },
      });
      gsap.from(c.querySelector('.chap__stage'), {
        yPercent: 18, ease: 'none',
        scrollTrigger: { trigger: c, start: 'top bottom', end: 'top top', scrub: true },
      });
      // leaving: the next chapter covers it, so it sinks back and dims
      const next = chaps[i + 1];
      if (!next) return;
      gsap.timeline({ scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true } })
        .to(panel, { scale: 0.9, yPercent: -4, ease: 'none' }, 0)
        .to(c.querySelector('.chap__shade'), { opacity: 0.55, ease: 'none' }, 0);
    });
  }, { scope: ref, dependencies: [off], revertOnUpdate: true });
  return ref;
}

export default function Work() {
  const off = useMotionOff();
  const chapRef = useChapters(off);
  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <header className="work__intro">
        <SecLabel n="01">Work</SecLabel>
        <h2 className="work__giant" id="work-title"><Words text={work.heading} /></h2>
        <p className="work__lede" data-reveal>{work.support}</p>
      </header>
      <div className="work__chapters" ref={chapRef}>
        {projects.map(p => <Chapter key={p.id} p={p} off={off} />)}
      </div>
    </section>
  );
}

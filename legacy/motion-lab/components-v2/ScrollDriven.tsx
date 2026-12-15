import { useLayoutEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../../lib/gsap';
import { useT } from './speed';

/* 03 — Scroll-driven motion, inside its own little scroller so it can be studied without
 * moving the page: masked type, parallax images, layers at different speeds and a
 * section transition — all GSAP ScrollTrigger, scrubbed to the inner scroll position. */

const SHOTS = ['/assets/pre/sc-97.jpg', '/assets/util/card-usage-summary.png', '/assets/pre/sc-104.jpg'];

export default function ScrollDriven({ resetKey }: { resetKey: number }) {
  const scroller = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const { speed } = useT();

  useLayoutEffect(() => {
    const sc = scroller.current; if (!sc) return;
    sc.scrollTop = 0;
    const scrub = 0.4 / speed;
    const mm = gsap.matchMedia(sc);
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const base = { scroller: sc, scrub } as const;
      // progress
      gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { ...base, trigger: sc.firstElementChild as Element, start: 'top top', end: 'bottom bottom' } });
      // 1 · masked lines rise into their masks one after another
      gsap.utils.toArray<HTMLElement>('.sd-line > span', sc).forEach((el, i) => {
        gsap.fromTo(el, { yPercent: 110 }, { yPercent: 0, ease: 'none', scrollTrigger: { ...base, trigger: el.parentElement!, start: `top ${92 - i * 4}%`, end: `top ${62 - i * 4}%` } });
      });
      // 2 · images: the frame scrolls normally, the picture inside moves slower
      gsap.utils.toArray<HTMLElement>('.sd-shot img', sc).forEach(el => {
        gsap.fromTo(el, { yPercent: -12 }, { yPercent: 12, ease: 'none', scrollTrigger: { ...base, trigger: el.parentElement!, start: 'top bottom', end: 'bottom top' } });
      });
      // 3 · three layers, three speeds
      gsap.utils.toArray<HTMLElement>('[data-depth]', sc).forEach(el => {
        const d = parseFloat(el.dataset.depth!);
        gsap.fromTo(el, { y: 120 * d }, { y: -120 * d, ease: 'none', scrollTrigger: { ...base, trigger: el.parentElement!, start: 'top bottom', end: 'bottom top' } });
      });
      // 4 · section transition: the next section's colour wipes up as it arrives
      const next = sc.querySelector<HTMLElement>('.sd-next');
      if (next) gsap.fromTo(next, { clipPath: 'inset(100% 0 0 0 round 24px)' }, { clipPath: 'inset(0% 0 0 0 round 0px)', ease: 'none', scrollTrigger: { ...base, trigger: next, start: 'top bottom', end: 'top 30%' } });
    });
    ScrollTrigger.refresh();
    return () => mm.revert();
  }, [resetKey, speed]);

  return (
    <div className="sd">
      <span className="sd__bar" aria-hidden="true"><span ref={bar} /></span>
      <div ref={scroller} className="sd__scroller" tabIndex={0} aria-label="Scroll inside this preview">
        <div className="sd__content">
          <section className="sd-sec sd-sec--type">
            <p className="sd__k mono">↓ scroll in here</p>
            {['Type that', 'arrives', 'through a mask.'].map(l => <p key={l} className="sd-line"><span>{l}</span></p>)}
          </section>
          <section className="sd-sec sd-sec--shots">
            <p className="sd__k mono">parallax — the picture moves slower than its frame</p>
            {SHOTS.map(s => <figure key={s} className="sd-shot"><img src={s} alt="" loading="lazy" /></figure>)}
          </section>
          <section className="sd-sec sd-sec--depth">
            <p className="sd__k mono">three layers, three speeds</p>
            <span className="sd-layer sd-layer--back" data-depth="0.3" />
            <span className="sd-layer sd-layer--mid" data-depth="0.8" />
            <span className="sd-layer sd-layer--front" data-depth="1.5">fast</span>
          </section>
          <section className="sd-next">
            <p className="sd__k mono">section transition, tied to scroll</p>
            <p className="sd-next__t">Next chapter.</p>
          </section>
        </div>
      </div>
    </div>
  );
}

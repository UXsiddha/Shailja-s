/* A centred statement whose words fill from grey to ink, scrubbed to the scroll
 * (GSAP ScrollTrigger). With Motion off it's simply shown in ink. */
import { useRef } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { statement } from '../content';
import { useMotionOff } from '../lib/motion';

export default function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const off = useMotionOff();
  const words = statement.split(' ');

  // the words fill from grey to ink, scrubbed to the scroll position
  useGSAP(() => {
    const els = ref.current!.querySelectorAll('.st__w');
    if (off) { gsap.set(els, { color: 'var(--ink)' }); return; }
    gsap.fromTo(els, { color: 'rgba(255, 255, 255, 0.24)' }, {
      color: '#F5F7FF', ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: ref.current, start: 'top 80%', end: 'bottom 45%', scrub: true },
    });
  }, { scope: ref, dependencies: [off], revertOnUpdate: true });

  return (
    <section className="st" id="statement" aria-label="Introduction">
      <p className="st__text" ref={ref}>
        {words.map((w, i) => <span key={i} className="st__w">{w} </span>)}
      </p>
    </section>
  );
}

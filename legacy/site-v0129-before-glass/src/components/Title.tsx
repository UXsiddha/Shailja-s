/* A section's title and its small line, after spencergabor.work's: the letters rise and unsquash into
 * place one after another as the title comes into view (transforms only; set in place under reduced
 * motion). */
import { useEffect, useRef } from 'react';
import { gsap, reducedMotion } from '../lib/scroll';

export default function Title({ id, text, sub }: { id: string; text: string; sub?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      const st = { trigger: ref.current, start: 'top 88%', once: true };
      gsap.from('.ttl__c', { yPercent: 70, scaleY: 0.2, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.035, scrollTrigger: st });
      if (sub) gsap.from('.ttl__sub', { y: 10, autoAlpha: 0, duration: 0.8, ease: 'expo.out', delay: 0.35, scrollTrigger: st });
    }, ref);
    return () => ctx.revert();
  }, [sub]);
  return (
    <div className="ttl" ref={ref}>
      <h2 className="ttl__h" id={id} aria-label={text}>
        {text.split(' ').map((w, i) => (
          <span key={i} className="ttl__w" aria-hidden="true">
            {Array.from(w).map((c, j) => <span key={j} className="ttl__c">{c}</span>)}
          </span>
        ))}
      </h2>
      {sub && <p className="ttl__sub">{sub}</p>}
    </div>
  );
}

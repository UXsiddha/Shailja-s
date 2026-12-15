/* A section's title: the letters rise out of a mask one after another as it comes into view
 * (transforms only; in place under reduced motion). */
import { useEffect, useRef } from 'react';
import { gsap, reducedMotion } from '../lib/scroll';

export default function Title({ id, text, className = '' }: { id: string; text: string; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.from('.ttl__c', { yPercent: 110, rotate: 6, duration: 1, ease: 'expo.out', stagger: 0.03, scrollTrigger: { trigger: ref.current, start: 'top 90%', once: true } });
    }, ref);
    return () => ctx.revert();
  }, []);
  return (
    <h2 className={`ttl ${className}`} id={id} ref={ref} aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} className="ttl__w" aria-hidden="true">
          {Array.from(w).map((c, j) => <span key={j} className="ttl__c">{c}</span>)}
        </span>
      ))}
    </h2>
  );
}

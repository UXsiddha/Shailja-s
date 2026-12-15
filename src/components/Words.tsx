/* Text that reveals as you scroll (0130): each word starts faint and comes up to full strength, one
 * after another, scrubbed to the scroll as the paragraph moves up the screen. Opacity only.
 * Reduced motion: plain text. */
import { useEffect, useRef } from 'react';
import { gsap, reducedMotion } from '../lib/scroll';

export default function Words({ text, as: Tag = 'p', className }: { text: string; as?: 'p' | 'h3' | 'span'; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reducedMotion() || !ref.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo('.wd', { opacity: 0.16 }, {
        opacity: 1, ease: 'none', stagger: 0.08,
        scrollTrigger: { trigger: ref.current, start: 'top 95%', end: 'bottom 80%', scrub: 0.5 },
      });
    }, ref);
    return () => ctx.revert();
  }, [text]);
  return (
    <Tag ref={ref as never} className={className}>
      {text.split(' ').map((w, i) => <span key={i} className="wd">{w}{' '}</span>)}
    </Tag>
  );
}

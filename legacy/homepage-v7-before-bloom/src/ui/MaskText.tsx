import { createElement, useLayoutEffect, useRef, useState, type ElementType } from 'react';

/* Masked, line-by-line text reveal (decision 0059, scroll reveals). Words are laid out normally; after layout the
 * component groups them by line (offsetTop) and each line rises from behind its own clipping edge, one line after
 * the next, the first time the text scrolls into view. Not per character. Re-measures on resize (no animation then).
 * Reduced motion: the text is simply there. Screen readers get the plain text (aria-label on the element). */
export default function MaskText({ text, as = 'span', className = '', delay = 0, step = 0.09, id }: {
  text: string; as?: ElementType; className?: string; delay?: number; step?: number; id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const measure = () => {
      const words = [...el.querySelectorAll<HTMLElement>('.mt__m')];
      let line = -1, top = -Infinity;
      words.forEach(w => { if (w.offsetTop > top + 2) { line++; top = w.offsetTop; } w.style.setProperty('--l', String(line)); });
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(el);
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setInView(true); io.disconnect(); } }, { threshold: 0.2, rootMargin: '0px 0px -8% 0px' });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, [text]);
  const words = text.split(' ');
  return createElement(as, { ref, id, className: `mt ${className}${inView ? ' is-in' : ''}`, 'aria-label': text, style: { '--mt-delay': `${delay}s`, '--mt-step': `${step}s` } },
    words.map((w, i) => (
      <span key={i} aria-hidden="true">
        <span className="mt__m"><span className="mt__w">{w}</span></span>{i < words.length - 1 ? ' ' : ''}
      </span>
    )));
}

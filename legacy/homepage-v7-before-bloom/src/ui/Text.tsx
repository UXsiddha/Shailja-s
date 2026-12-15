import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { prefersReducedMotion, Spring } from '../lib/spring';
import { motionTokens } from '../lib/tokens';

/* Staggered word entrance (spring, no bounce). Words stay real text for screen readers. */
export function Words({ text, className = '', delay = 0, stagger = motionTokens.reveal.stagger, inView = true }: { text: string; className?: string; delay?: number; stagger?: number; inView?: boolean }) {
  const words = text.split(' ');
  const anim = inView ? { whileInView: 'show', viewport: { once: true, margin: '0px 0px -12% 0px' } } : { animate: 'show' };
  return (
    <motion.span className={`split ${className}`} initial="hide" {...anim} aria-label={text}
      variants={{ show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="split__w" aria-hidden="true">
            <motion.span className="split__i" variants={{ hide: { y: '105%', opacity: 0 }, show: { y: '0%', opacity: 1, transition: motionTokens.tween.enter } }}>
              {w}
            </motion.span>
          </span>{i < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </motion.span>
  );
}

/* Occasional automatic glitch. Short (≈ 0.4s), random 4–9s apart, never on hover only,
 * never permanent; the readable text is always the real DOM text underneath. */
export function Glitch({ children, className = '' }: { children: string; className?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (prefersReducedMotion()) return;
    let t: number;
    const loop = () => {
      t = window.setTimeout(() => {
        if (document.visibilityState === 'visible') { setOn(true); window.setTimeout(() => setOn(false), 420); }
        loop();
      }, 4000 + Math.random() * 5000);
    };
    t = window.setTimeout(() => { setOn(true); window.setTimeout(() => setOn(false), 420); loop(); }, 2200);
    return () => clearTimeout(t);
  }, []);
  return <span className={`glitch${on ? ' is-on' : ''} ${className}`} data-text={children}>{children}</span>;
}

/* Inline image/icon chip that sits between words in a headline (Kaviyan-style). */
export function Chip({ children, tone = 'ink' }: { children: ReactNode; tone?: 'ink' | 'green' | 'paper' }) {
  return <span className={`chip-inline chip-inline--${tone}`} aria-hidden="true">{children}</span>;
}

/* Custom cursor — only over project previews, where a "View" affordance helps.
 * Position follows the pointer through two critically damped springs (x / y). */
export function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string | null>(null);
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const x = new Spring(0, 0.18, 1), y = new Spring(0, 0.18, 1), s = new Spring(0, 0.25, 1);
    let raf = 0, last = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.064, (now - last) / 1000 || 1 / 60); last = now;
      const m = [x.step(dt), y.step(dt), s.step(dt)].some(Boolean);
      if (el.current) el.current.style.transform = `translate3d(${x.value}px, ${y.value}px, 0) scale(${s.value})`;
      raf = m ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const move = (e: PointerEvent) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor]');
      if (!t) { s.set(0); setLabel(null); kick(); return; }
      if (s.value < 0.05) { x.jump(e.clientX); y.jump(e.clientY); }
      x.set(e.clientX); y.set(e.clientY); s.set(1); setLabel(t.dataset.cursor || 'View'); kick();
    };
    const leave = () => { s.set(0); kick(); };
    addEventListener('pointermove', move); document.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', move); document.removeEventListener('pointerleave', leave); };
  }, []);
  return <div ref={el} className="cursor" aria-hidden="true"><span>{label}</span></div>;
}

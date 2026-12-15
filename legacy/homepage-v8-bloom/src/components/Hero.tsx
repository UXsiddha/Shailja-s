import { useCallback, useEffect, useRef } from 'react';
import { hero } from '../content';
import { accentParts } from '../lib/motion';
import Bloom from './Bloom';
import { goTo } from './Nav';

export default function Hero() {
  const copyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const onFormed = useCallback(() => {
    const d = document.documentElement;
    d.classList.remove('is-forming');
    d.classList.add('is-bloomed');
  }, []);

  // scroll-aware exit: the flower drifts up and softens as the hero leaves (no pinning)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = stageRef.current; if (!el) return;
      const p = Math.min(1, Math.max(0, scrollY / (el.offsetHeight || 1)));
      el.style.setProperty('--hero-p', p.toFixed(3));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => { removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);

  let w = 0;
  return (
    <section className="hero" id="top" aria-labelledby="hero-title" ref={stageRef}>
      <div className="hero__art"><Bloom onFormed={onFormed} copyTopRef={copyRef} /></div>
      <div className="hero__copy" ref={copyRef}>
        <h1 className="hero__title" id="hero-title">
          {hero.lines.map((line, li) => (
            <span className="hero__line" key={li}>
              {accentParts(line).map((part, pi) =>
                part.text.split(/(\s+)/).filter(Boolean).map((word, wi) =>
                  /^\s+$/.test(word) ? ' ' : (
                    <span className="word" key={`${pi}-${wi}`}>
                      <span className={part.accent ? 'word__in accent' : 'word__in'} style={{ ['--w' as string]: w++ }}>{word}</span>
                    </span>
                  )))}
            </span>
          ))}
        </h1>
        <p className="hero__support">{hero.support}</p>
        <div className="hero__ctas">
          <a className="btn btn--solid" href={hero.primary.href} onClick={e => goTo(e, hero.primary.href)}>
            <span>{hero.primary.label}</span>
            <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" /></svg>
          </a>
          <a className="btn btn--ghost" href={hero.secondary.href} onClick={e => goTo(e, hero.secondary.href)}>
            <span>{hero.secondary.label}</span>
          </a>
        </div>
      </div>
      <p className="hero__skip label" aria-hidden="true">Tap anywhere to skip</p>
    </section>
  );
}

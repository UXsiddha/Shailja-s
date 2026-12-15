/* Selected work: an editorial reel. A horizontal, snap-aligned track that scrolls on its own
 * (buttons, arrow keys, swipe or shift-wheel) while the page keeps scrolling naturally.
 * The focused project is full size; neighbours ease down in scale and opacity. */
import { useEffect, useRef, useState } from 'react';
import { work, projects, isPlaceholder } from '../content';
import { accentParts } from '../lib/motion';
import Cover from './Cover';

export function Accent({ text }: { text: string }) {
  return <>{accentParts(text).map((p, i) => p.accent ? <em key={i} className="accent">{p.text}</em> : <span key={i}>{p.text}</span>)}</>;
}

export function Ph({ text, className = '' }: { text: string; className?: string }) {
  return <span className={`${className}${isPlaceholder(text) ? ' ph' : ''}`}>{text}</span>;
}

export default function Work() {
  const track = useRef<HTMLOListElement>(null);
  const [focus, setFocus] = useState(0);

  useEffect(() => {
    const el = track.current!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0, bestD = Infinity;
      Array.from(el.children).forEach((child, i) => {
        const c = child as HTMLElement;
        const center = c.offsetLeft + c.offsetWidth / 2;
        const d = (center - mid) / c.offsetWidth;
        if (Math.abs(d) < bestD) { bestD = Math.abs(d); best = i; }
        const k = Math.min(1, Math.abs(d));
        if (!reduce) c.style.setProperty('--k', k.toFixed(3));
      });
      setFocus(best);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    el.addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    update();
    return () => { el.removeEventListener('scroll', onScroll); removeEventListener('resize', onScroll); };
  }, []);

  const go = (i: number) => {
    const el = track.current!;
    const n = Math.max(0, Math.min(projects.length - 1, i));
    const c = el.children[n] as HTMLElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(focus + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(focus - 1); }
  };

  return (
    <section className="section work" id="work" aria-labelledby="work-title">
      <div className="wrap section__head">
        <p className="label" data-reveal><span className="seed" aria-hidden="true" />{work.label}</p>
        <h2 className="h2" id="work-title" data-reveal><Accent text={work.heading} /></h2>
        <div className="work__bar" data-reveal>
          <p className="lead">{work.support}</p>
          <div className="work__ctrl">
            <span className="work__count label" aria-live="polite">
              <b>{String(focus + 1).padStart(2, '0')}</b> / {String(projects.length).padStart(2, '0')}
            </span>
            <button type="button" className="round" onClick={() => go(focus - 1)} disabled={focus === 0} aria-label="Previous project">
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" /></svg>
            </button>
            <button type="button" className="round" onClick={() => go(focus + 1)} disabled={focus === projects.length - 1} aria-label="Next project">
              <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" /></svg>
            </button>
          </div>
        </div>
      </div>

      <ol className="reel" ref={track} tabIndex={0} onKeyDown={onKey} aria-label="Projects (use arrow keys to browse)" data-reveal>
        {projects.map((p, i) => (
          <li className={`proj${i === focus ? ' is-focus' : ''}`} key={p.id} aria-current={i === focus ? 'true' : undefined}>
            <article aria-labelledby={`proj-${p.id}`}>
              <div className="proj__media" onClick={() => i !== focus && go(i)}>
                <Cover p={p} />
              </div>
              <div className="proj__body">
                <div className="proj__top">
                  <span className="proj__n label">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="proj__title" id={`proj-${p.id}`}>{p.title}</h3>
                </div>
                <p className="proj__desc">{p.description}</p>
                <dl className="proj__meta">
                  <div><dt>Role</dt><dd><Ph text={p.role} /></dd></div>
                  <div><dt>Category</dt><dd><Ph text={p.category} /></dd></div>
                  <div><dt>Year</dt><dd><Ph text={p.year} /></dd></div>
                </dl>
                {p.url ? (
                  <a className="link-arrow" href={p.url} target="_blank" rel="noopener" onFocus={() => i !== focus && go(i)}>
                    Read the case study<span className="sr-only"> on {p.title} (opens in a new tab)</span>
                    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5 11 11 5M6 5h5v5" /></svg>
                  </a>
                ) : (
                  <span className="link-arrow is-soon">Case study soon</span>
                )}
              </div>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}

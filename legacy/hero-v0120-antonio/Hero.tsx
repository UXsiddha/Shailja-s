/* The hero (0120): on a white page, "Hi, I am Shailja Sharma" types itself out in big condensed
 * capitals and sunflowers grow from the letters (lib/garden.ts). Then the second line comes in, in
 * sage, and the two lines of subtext under it. The canvas text is decoration; the real heading is
 * the visually hidden h1. Copy: content.ts → home. */
import { useEffect, useRef, useState } from 'react';
import { home } from '../content';
import { createGarden } from '../lib/garden';

const COLORS = {
  ink: '#124037', stem: '#3F6B34', leaf: '#5C8B3E', vein: '#B9D39A',
  petal: '#F6B81C', petalBack: '#E79A0C', petalLine: '#D98A06',
  disc: '#6B4423', discDark: '#3F2714', seed: '#A8743A',
};
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export default function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const hero = useRef<HTMLElement>(null);
  const [typed, setTyped] = useState(false);

  useEffect(() => {
    let undo: (() => void) | undefined, dead = false;
    const go = () => {
      if (dead) return;
      undo = createGarden(canvas.current!, {
        text: home.hello, colors: COLORS, font: '700 {S}px Antonio, "Arial Narrow", sans-serif', still: reduced(),
        onTyped: () => setTyped(true),
        onLayout: ({ S, bottom }) => {
          hero.current!.style.setProperty('--S', `${S}px`);
          hero.current!.style.setProperty('--below', `${bottom + 0.3 * S}px`);
        },
      });
    };
    // the letters are measured, so wait for the display font
    (document.fonts?.load('700 100px Antonio') ?? Promise.resolve()).then(go, go);
    return () => { dead = true; undo?.(); };
  }, []);

  return (
    <section className={`hero${typed ? ' is-typed' : ''}`} ref={hero} aria-labelledby="hero-title">
      <canvas className="hero__garden" ref={canvas} aria-hidden="true" />
      <h1 className="sr-only" id="hero-title">{home.hello}, {home.tagline.toLowerCase()}.</h1>
      <div className="hero__below">
        <p className="hero__tag" aria-hidden="true">{home.tagline}</p>
        <div className="hero__sub">{home.sub.map(s => <p key={s}>{s}</p>)}</div>
      </div>
    </section>
  );
}

/* The hero (0120, 0121): on a white page, "hi, i am shailja sharma" types itself out as one big
 * Playfair Display line (0121); the roles under it each carry a glitching icon (0122) and sunflowers grow from the letters (lib/garden.ts). Then the second line comes in, in
 * sage, and the two lines of subtext under it. The canvas text is decoration; the real heading is
 * the visually hidden h1. Copy: content.ts → home. */
import { useEffect, useRef, useState } from 'react';
import { home } from '../content';
import { createGarden } from '../lib/garden';
import Glitch from './Glitch';
import HeroStickers from './HeroStickers';
import { createButterflies } from '../lib/butterflies';
import { intro } from '../lib/scroll';

const COLORS = {
  ink: '#124037', stem: '#3F6B34', leaf: '#5C8B3E', vein: '#B9D39A',
  petal: '#F6B81C', petalBack: '#E79A0C', petalLine: '#D98A06',
  disc: '#6B4423', discDark: '#3F2714', seed: '#A8743A',
};
const reduced = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/* "a product designer, vibe coder and a curious thinker" */
const tagline = home.roles.map(r => r.text).reduce((a, t, i, all) => a + (i === 0 ? '' : i === all.length - 1 ? ' and ' : ', ') + t, '');

export default function Hero() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const flies = useRef<HTMLCanvasElement>(null);
  const hero = useRef<HTMLElement>(null);
  const [typed, setTyped] = useState(false);

  useEffect(() => {
    let undo: (() => void) | undefined, dead = false;
    const go = () => {
      if (dead) return;
      undo = createGarden(canvas.current!, {
        text: home.hello, colors: COLORS, font: '600 {S}px "Playfair Display", Georgia, serif', still: reduced(),
        onTyped: () => setTyped(true),
        onLayout: ({ S, bottom }) => {
          hero.current!.style.setProperty('--S', `${S}px`);
          hero.current!.style.setProperty('--below', `${bottom + 0.45 * S}px`);
        },
      });
    };
    // the letters are measured, so wait for the display font, and for the preloader to lift
    Promise.all([document.fonts?.load('600 100px "Playfair Display"').catch(() => {}), intro]).then(go, go);
    return () => { dead = true; undo?.(); };
  }, []);

  // butterflies (0126) once the line has typed and the flowers are out
  useEffect(() => {
    if (!typed || reduced()) return;
    return createButterflies(flies.current!, { count: innerWidth < 700 ? 3 : 4 });
  }, [typed]);

  return (
    <section className={`hero${typed ? ' is-typed' : ''}`} ref={hero} aria-labelledby="hero-title">
      <canvas className="hero__garden" ref={canvas} aria-hidden="true" />
      <canvas className="hero__flies" ref={flies} aria-hidden="true" />
      <h1 className="sr-only" id="hero-title">{home.hello}, {tagline}.</h1>
      <div className="hero__below">
        <p className="hero__tag" aria-hidden="true">
          {home.roles.map((r, i) => (
            <span key={r.text}>
              <span className="hero__role">{r.text}<Glitch icon={r.icon} i={i} />{i < home.roles.length - 2 ? ',' : ''}</span>
              {i < home.roles.length - 2 ? ' ' : i === home.roles.length - 2 ? ' and ' : ''}
            </span>
          ))}
        </p>
      </div>
      <HeroStickers />
    </section>
  );
}

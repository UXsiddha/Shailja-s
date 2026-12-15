/* The site (0129): a minimal story, told by Shailja. A clean white hero, then Work, Experience, About me
 * and Let's connect; behind them a quiet isometric world where she hops from slab to slab to each part
 * as you scroll (World.tsx, lib/world.ts). The work pictures bend with the scroll (lib/bend.ts).
 * All on Lenis smooth scroll. The preloader, liquid glass, drifting wash, butterflies, stickers and
 * the moving face of 0124 to 0128 were taken out; they are in legacy/site-v0128-before-isometric/. */
import { useEffect } from 'react';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Work from './components/Work';
import Experience from './components/Experience';
import About from './components/About';
import Ending from './components/Ending';
import World from './components/World';
import { finishIntro, startSmoothScroll } from './lib/scroll';

export default function App() {
  useEffect(() => { finishIntro(); return startSmoothScroll(); }, []);
  return (
    <>
      <World />
      <Nav />
      <main id="top">
        <Hero />
        <Work />
        <Experience />
        <About />
        <Ending />
      </main>
    </>
  );
}

/* The site, restarted in light mode (0120). After spencergabor.work (0122): the hero, the featured
 * work carousel, a grid of screens from the work, and the contact block, on Lenis smooth scroll.
 * The previous site is in legacy/site-v0119-before-restart/. */
import { useEffect } from 'react';
import Hero from './components/Hero';
import Featured from './components/Featured';
import Screens from './components/Screens';
import Ending from './components/Ending';
import { startSmoothScroll } from './lib/scroll';

export default function App() {
  useEffect(() => startSmoothScroll(), []);
  return (
    <>
      <main id="top">
        <Hero />
        <Featured />
        <Screens />
      </main>
      <Ending />
    </>
  );
}

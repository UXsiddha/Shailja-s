/* The site, restarted in light mode (0120): the hero, the work (after varunkhandelwal.in, 0123) and
 * the contact block (after spencergabor.work, 0122), on Lenis smooth scroll.
 * The previous site is in legacy/site-v0119-before-restart/. */
import { useEffect } from 'react';
import Hero from './components/Hero';
import Work from './components/Work';
import Preloader from './components/Preloader';
import Ending from './components/Ending';
import { startSmoothScroll } from './lib/scroll';

export default function App() {
  useEffect(() => startSmoothScroll(), []);
  return (
    <>
      <Preloader />
      <main id="top">
        <Hero />
        <Work />
      </main>
      <Ending />
    </>
  );
}

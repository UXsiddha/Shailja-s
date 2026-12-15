/* The site, restarted in light mode (0120): the preloader (0124), a glass nav, the hero, then Work
 * (after varunkhandelwal.in, 0123), Experience, About me and Let's connect as frosted-glass panels
 * over a soft drifting wash of sage, leaf and sunflower gold (0124). Since 0127 Shailja's avatar tells
 * the story: big in the hero, then along in the corner (Companion.tsx), where she also opens the chat. All on Lenis smooth scroll. The previous site is in legacy/site-v0119-before-restart/. */
import { useEffect } from 'react';
import Preloader from './components/Preloader';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Work from './components/Work';
import Experience from './components/Experience';
import About from './components/About';
import Ending from './components/Ending';
import Companion from './components/Companion';
import { startSmoothScroll } from './lib/scroll';
import { startLiquid } from './lib/liquid';

export default function App() {
  useEffect(() => startSmoothScroll(), []);
  useEffect(() => startLiquid(), []);
  return (
    <>
      <Preloader />
      <div className="wash" aria-hidden="true"><i /><i /><i /><i /></div>
      <Nav />
      <main id="top">
        <Hero />
        <Work />
        <Experience />
        <About />
      </main>
      <Ending />
      <Companion />
    </>
  );
}

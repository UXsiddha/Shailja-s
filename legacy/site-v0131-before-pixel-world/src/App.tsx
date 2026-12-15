/* The site (0130): glass on light, after bikiron.in. Two pages: home ("/": hero, work, experience, about me,
 * footer) and the About book ("/about", dark, after howtotalktowhitekidsaboutracism.com). Behind home lie
 * soft pools of colour that drift as you scroll (Ambient.tsx) for the glass to frost; the work pictures
 * bend with the scroll (lib/bend.ts); every nav move goes behind the bend sheet (lib/transition.ts).
 * All on Lenis smooth scroll. The isometric world, her bubble and chat of 0129 are in
 * legacy/site-v0129-before-glass/. */
import { useEffect } from 'react';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Work from './components/Work';
import Experience from './components/Experience';
import About from './components/About';
import Ending from './components/Ending';
import Ambient from './components/Ambient';
import AboutBook from './components/AboutBook';
import Preloader from './components/Preloader';
import { startSmoothScroll } from './lib/scroll';
import { usePath } from './lib/route';

export default function App() {
  useEffect(() => startSmoothScroll(), []);
  const path = usePath();
  // arriving with a #section: go there once laid out
  useEffect(() => {
    const id = location.hash.slice(1);
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView(), 120);
  }, []);
  return (
    <>
      <Preloader />
      <Nav />
      {path === '/about' ? (
        <main className="page page--about"><AboutBook /></main>
      ) : (
        <>
          <Ambient />
          <main className="page">
            <Hero />
            <Work />
            <Experience />
            <About />
            <Ending />
          </main>
        </>
      )}
    </>
  );
}

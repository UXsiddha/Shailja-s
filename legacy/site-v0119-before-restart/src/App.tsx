import Nav from './components/Nav';
import Sky from './components/Sky';
import Hero from './components/Hero';
import Statement from './components/Statement';
import Work from './components/Work';
import About from './components/About';
import Experience from './components/Experience';
import Tools from './components/Tools';
import { useEffect } from 'react';
import { usePage } from './lib/route';
import Contact from './components/Contact';
import Boarding from './components/Boarding';
import { testimonials } from './content';
import { useReveal, useSmoothScroll } from './lib/motion';

function Words() {
  // shown only once real quotes are added in content.ts (testimonials.show = true)
  return (
    <section className="words wrap" id="words" aria-labelledby="words-title">
      <h2 className="eyebrow eyebrow--rule" id="words-title" data-reveal>{testimonials.label}</h2>
      {testimonials.items.map((t, i) => (
        <figure key={i} className="word" data-reveal>
          <blockquote>{t.quote}</blockquote>
          <figcaption><b>{t.name}</b> · {t.designation}, {t.organisation}</figcaption>
        </figure>
      ))}
    </section>
  );
}

const TITLES = { home: 'Shailja Sharma — Product Designer', about: 'About — Shailja Sharma' };

export default function App() {
  const page = usePage();
  useReveal(page);
  useSmoothScroll();
  useEffect(() => { document.title = TITLES[page]; }, [page]);
  return (
    <>
      <Sky />
      {page === 'home' && <Boarding />}
      <Nav key={`nav-${page}`} />
      {page === 'about' ? (
        // About is its own page: the walk into Purana Qila, the scrapbook, and the music
        <main id="top" key="page-about">
          <About />
        </main>
      ) : (
        <main key="page-home">
          <Hero />
          <Statement />
          <Work />
          <Experience />
          <Tools />
          {testimonials.show && testimonials.items.length > 0 && <Words />}
        </main>
      )}
      <Contact />
    </>
  );
}

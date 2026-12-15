import { useEffect, useRef } from 'react';
import HeroSection from '../components/hero/HeroSection';
import WorkSection from '../components/WorkSection';
import AboutPreview from '../components/AboutPreview';
import ExperienceSection from '../components/ExperienceSection';
import TestimonialsSection from '../components/TestimonialsSection';
import { chapters } from '../content';
import { store, useStore } from '../lib/store';

/* The homepage (decision 0059): hero → Work → About preview → Experience → Kind words → footer.
 * (How I work / ProcessSection is no longer on the homepage; its copy lives in About's "As a designer".) */
export default function Home() {
  const root = useRef<HTMLElement>(null);
  const ready = useStore(s => s.introDone);
  // "you are here" for the nav: the section under a line 55% down the viewport.
  // Measured live on scroll, so it stays right as images load and the Experience pin resizes the page.
  useEffect(() => {
    let raf = 0;
    const check = () => {
      raf = 0;
      const y = innerHeight * 0.55;
      const hit = chapters.find(c => { const r = document.getElementById(c.id)?.getBoundingClientRect(); return r && r.top <= y && r.bottom > y; });
      store.set({ chapter: hit ? hit.id : '' });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(check); };
    check(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <main ref={root} id="main" className={`home${ready ? ' is-ready' : ''}`}>
      <HeroSection />
      <WorkSection />
      <AboutPreview />
      <ExperienceSection />
      <TestimonialsSection />
    </main>
  );
}

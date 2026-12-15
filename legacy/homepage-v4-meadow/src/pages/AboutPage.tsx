import { useEffect } from 'react';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { goTo } from '../lib/nav';
import { store } from '../lib/store';
import { Desk, TextVersion, useOpenChapter } from '../components/about/Desk';

/* About — Shailja's desk on its own page. The desk itself (components/about/Desk.tsx) is shared
 * with the homepage About section. */
export default function AboutPage() {
  const { journalRef, openChapter } = useOpenChapter();
  useEffect(() => { document.title = 'About — Shailja Sharma'; store.set({ chapter: 'about' }); return () => { document.title = 'Shailja Sharma — Product Designer'; }; }, []);

  return (
    <main className="about-page about-desk" id="main">
      <header className="ad__head wrap">
        <h1 className="ad__title">A little about me</h1>
        <p className="ad__sub">My desk, more or less. Everything on it means something — and the journal tells the rest.</p>
      </header>
      <section className="ad__stage" aria-label="Shailja’s desk">
        <Desk onOpenChapter={openChapter} journalRef={journalRef} />
      </section>
      <div className="wrap ad__after">
        <TextVersion />
        <div className="ad__cta">
          <button className="btn btn--dark btn--lg" onClick={() => goTo('journey')}>Continue to my experience <ArrowRight size={16} /></button>
          <button className="btn btn--lg" onClick={() => goTo('work')}>See the work <ArrowDown size={16} /></button>
        </div>
      </div>
    </main>
  );
}

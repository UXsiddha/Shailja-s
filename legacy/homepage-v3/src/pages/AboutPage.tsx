import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowRight, BookOpen, X } from 'lucide-react';
import { heroObjects, isPlaceholder, journal } from '../content';
import { goTo } from '../lib/nav';
import { store, useStore } from '../lib/store';
import { sfx } from '../lib/sound';
import { prefersReducedMotion } from '../lib/spring';
import Journal, { type JournalHandle } from '../components/about/Journal';
import { PortraitCutout, usePages } from '../components/about/JournalPages';
import '../styles/about.css';

/* About — Shailja's desk. The journal is the focal point; the paper-cut portrait and the hero's
 * objects sit around it. Every object opens a small note, and where it makes sense the note
 * links into the matching journal chapter. Opening the journal steps the desk back.
 * Entrance: paper → portrait → journal → objects one by one → handwritten labels.
 * Idle: one object at a time, now and then; paused off screen and under reduced motion. */

type ObjId = 'rio' | 'tea' | 'lighter' | 'lamp' | 'passport' | 'plane' | 'sign' | 'tools' | 'portrait';
const OBJECTS: { id: Exclude<ObjId, 'portrait'>; img: string; alt: string; from: [number, number, number] }[] = [
  { id: 'passport', img: 'passport', alt: 'Passport and boarding pass', from: [-40, -60, -8] },
  { id: 'plane', img: 'plane', alt: 'A miniature airplane', from: [-90, -30, -10] },
  { id: 'tools', img: 'tools', alt: 'Tool cards: Figma, Framer, Claude, Google AI Studio', from: [60, 40, 6] },
  { id: 'lamp', img: 'lamp', alt: 'A sculptural lamp', from: [0, -90, 0] },
  { id: 'tea', img: 'tea', alt: 'A glass of peach iced tea', from: [70, 30, 8] },
  { id: 'sign', img: 'sign', alt: 'Road sign: GWALIOR 0 KMS', from: [40, 80, -4] },
  { id: 'rio', img: 'rio', alt: 'Rio the Chihuahua', from: [-70, 60, 6] },
  { id: 'lighter', img: 'lighter', alt: 'A vintage lighter', from: [-30, 70, 12] },
];
const ph = (s: string) => (isPlaceholder(s) ? ' ph' : '');

function useIdleDesk(root: React.RefObject<HTMLElement>, enabled: boolean) {
  useEffect(() => {
    const el = root.current; if (!el || !enabled || prefersReducedMotion()) return;
    let t = 0, onScreen = true, last = '';
    const tick = () => {
      if (!onScreen || document.hidden) return;
      const pool = [...el.querySelectorAll<HTMLElement>('[data-obj]')].filter(o => o.dataset.obj !== last && !o.matches(':hover') && !o.classList.contains('is-on'));
      const o = pool[Math.floor(Math.random() * pool.length)];
      if (o) { last = o.dataset.obj!; o.setAttribute('data-idle', ''); window.setTimeout(() => o.removeAttribute('data-idle'), 1800); }
      t = window.setTimeout(tick, 2600 + Math.random() * 3600);
    };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; clearTimeout(t); if (onScreen) t = window.setTimeout(tick, 1500); });
    io.observe(el); t = window.setTimeout(tick, 3800);
    return () => { clearTimeout(t); io.disconnect(); };
  }, [root, enabled]);
}

function Desk({ onOpenChapter, journalRef }: { onOpenChapter: (c: number) => void; journalRef: React.RefObject<JournalHandle> }) {
  const [bookOpen, setBookOpen] = useState(false);
  const ready = useStore(s => s.introDone);
  const stage = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<ObjId | null>(null);
  const [lamp, setLamp] = useState(false);
  const [lit, setLit] = useState(false);
  const [flying, setFlying] = useState(false);
  const [reduced] = useState(prefersReducedMotion);
  useIdleDesk(stage, ready);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') setSel(null); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);

  const pick = (id: ObjId) => {
    sfx('tick');
    if (id === 'lamp') setLamp(v => !v);
    if (id === 'lighter') { setLit(true); window.setTimeout(() => setLit(false), 2400); }
    if (id === 'plane' && !reduced && !flying) { setFlying(true); window.setTimeout(() => setFlying(false), 2600); }
    setSel(s => (s === id && id !== 'lamp' ? null : id));
  };
  const info = sel ? journal.objects[sel] : null;
  const e = (d: number) => ({ duration: 0.9, ease: [0.22, 1, 0.36, 1] as const, delay: d });

  return (
    <div ref={stage} className={`desk${lamp ? ' is-lamp' : ''}${bookOpen ? ' is-reading' : ''}${sel ? ' has-sel' : ''}${ready ? ' is-ready' : ''}`}>
      <motion.span className="desk__paper" aria-hidden="true" initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={e(0)} />
      <span className="desk__dusk" aria-hidden="true" /><span className="desk__glow" aria-hidden="true" />

      {/* the portrait, pasted in */}
      <motion.button type="button" className={`dobj dobj--portrait${sel === 'portrait' ? ' is-on' : ''}`} data-obj="portrait"
        aria-label="Portrait of Shailja. Open a note about it"
        initial={{ opacity: 0, y: 30, rotate: -10 }} animate={ready ? { opacity: 1, y: 0, rotate: -4 } : {}} transition={{ type: 'spring', bounce: 0.25, duration: 1, delay: 0.25 }}
        onClick={() => pick('portrait')}>
        <PortraitCutout />
        <span className="dobj__label hand">that’s me</span>
      </motion.button>

      {/* the journal, in focus */}
      <motion.div className="desk__journal" initial={{ opacity: 0, y: 40, scale: 0.94 }} animate={ready ? { opacity: 1, y: 0, scale: 1 } : {}} transition={e(0.5)}>
        <Journal ref={journalRef} onOpenChange={setBookOpen} />
      </motion.div>

      {OBJECTS.map((o, i) => (
        <motion.button key={o.id} type="button" className={`dobj dobj--${o.id}${sel === o.id ? ' is-on' : ''}${o.id === 'plane' && flying ? ' is-flying' : ''}${o.id === 'lighter' && lit ? ' is-lit' : ''}`}
          data-obj={o.id} aria-label={`${o.alt}. ${journal.objects[o.id].title}`} aria-pressed={o.id === 'lamp' ? lamp : undefined}
          initial={reduced ? { opacity: 0 } : { opacity: 0, x: o.from[0], y: o.from[1], rotate: o.from[2] }}
          animate={ready ? { opacity: 1, x: 0, y: 0, rotate: 0 } : {}}
          transition={{ type: 'spring', duration: 1, bounce: 0.28, delay: 0.85 + i * 0.1, opacity: { duration: 0.35, delay: 0.85 + i * 0.1 } }}
          onClick={() => pick(o.id)}>
          <img src={`/assets/about/${o.id === 'lamp' && lamp ? 'lamp-on' : o.img}.webp`} alt="" draggable={false} />
          {o.id === 'lighter' && <span className="flame" aria-hidden="true" />}
          <span className="dobj__label hand">{journal.objects[o.id].title}</span>
        </motion.button>
      ))}

      <p className="desk__hint mono"><span aria-hidden="true">✦</span> Explore — click anything on the desk</p>

      {/* the note for whatever was picked */}
      <AnimatePresence>
        {info && sel && (
          <motion.aside key={sel} className="dnote" role="dialog" aria-label={info.title}
            initial={{ opacity: 0, y: 16, rotate: -1.5 }} animate={{ opacity: 1, y: 0, rotate: -0.6 }} exit={{ opacity: 0, y: 10, transition: { duration: 0.18 } }}
            transition={{ type: 'spring', duration: 0.45, bounce: 0.2 }}>
            <button type="button" className="dnote__x" onClick={() => setSel(null)} aria-label="Close note"><X size={15} /></button>
            <p className="dnote__t">{info.title}</p>
            <p className="dnote__n hand">{sel === 'lamp' ? (lamp ? 'On. The desk warms up.' : 'Off.') : info.note}</p>
            {info.more && <p className={`dnote__m${ph(info.more)}`}>{info.more}</p>}
            {sel === 'tools' && <ul className="dnote__tools">{heroObjects.tools.list.map(t => <li key={t.id}><b>{t.name}</b> {t.about}</li>)}</ul>}
            {info.chapter >= 0 && (
              <button type="button" className="dnote__go" onClick={() => { setSel(null); onOpenChapter(info.chapter); }}>
                <BookOpen size={15} aria-hidden="true" /> Read chapter {journal.chapters[info.chapter].n} in the journal <ArrowRight size={14} aria-hidden="true" />
              </button>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </div>
  );
}

function TextVersion() {
  const pages = usePages();
  return (
    <details className="jtext">
      <summary>Read the journal as plain text</summary>
      <div className="jtext__body">{pages.map(p => <section key={p.id} aria-label={p.label}>{p.body}</section>)}</div>
    </details>
  );
}

export default function AboutPage() {
  const journalRef = useRef<JournalHandle>(null);
  useEffect(() => { document.title = 'About — Shailja Sharma'; store.set({ chapter: 'about' }); return () => { document.title = 'Shailja Sharma — Product Designer'; }; }, []);
  const openChapter = useCallback((c: number) => {
    journalRef.current?.openAt(c);
    document.querySelector('.desk__journal')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
  }, []);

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

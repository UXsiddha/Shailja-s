import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, BookOpen, X } from 'lucide-react';
import { heroObjects, isPlaceholder, journal } from '../../content';
import { useStore } from '../../lib/store';
import { sfx } from '../../lib/sound';
import { prefersReducedMotion } from '../../lib/spring';
import Journal, { type JournalHandle } from './Journal';
import { PortraitCutout, usePages } from './JournalPages';
import '../../styles/about.css';

/* Shailja's desk — used by the homepage About section and the /about page.
 * The journal is the focal point; the paper-cut portrait and the hero's objects sit around it.
 * Every object opens a small note, and where it makes sense the note links into the matching
 * journal chapter. Opening the journal steps the desk back.
 * Entrance: paper → portrait → journal → objects one by one → handwritten labels. On the homepage
 * it waits until the desk scrolls into view (`inView`), so the layered entrance is actually seen.
 * Idle: one object at a time, now and then; paused off screen and under reduced motion. */

type ObjId = 'rio' | 'tea' | 'lighter' | 'lamp' | 'passport' | 'boarding' | 'plane' | 'sign' | 'tools' | 'portrait';
const OBJECTS: { id: Exclude<ObjId, 'portrait' | 'boarding'>; img: string; alt: string; from: [number, number, number] }[] = [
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

function useIdleDesk(root: RefObject<HTMLElement>, enabled: boolean) {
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

export function Desk({ onOpenChapter, journalRef, inView = true }: { onOpenChapter: (c: number) => void; journalRef: RefObject<JournalHandle>; inView?: boolean }) {
  const [bookOpen, setBookOpen] = useState(false);
  const ready = useStore(s => s.introDone) && inView;
  const stage = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<ObjId | null>(null);
  const [lamp, setLamp] = useState(false);
  const [lit, setLit] = useState(false);
  const [flying, setFlying] = useState(false);
  const [reduced] = useState(prefersReducedMotion);
  useIdleDesk(stage, ready);
  const [tool, setTool] = useState(heroObjects.tools.list[0].id);
  // the button that opened the note gets focus back when it closes (Esc, ×, or picking it again)
  const opener = useRef<HTMLElement | null>(null);
  const closeNote = useCallback(() => { setSel(null); opener.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key === 'Escape') closeNote(); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [closeNote]);
  // ambient loops (loose note, tape) run only while the desk is on screen — a data attribute, no re-render
  useEffect(() => {
    const el = stage.current; if (!el) return;
    const io = new IntersectionObserver(([en]) => { el.dataset.offscreen = en.isIntersecting ? '' : '1'; });
    io.observe(el); return () => io.disconnect();
  }, []);

  const pick = (id: ObjId, ev?: React.MouseEvent<HTMLElement>) => {
    if (ev) opener.current = ev.currentTarget;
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
        onClick={ev => pick('portrait', ev)}>
        <PortraitCutout />
        <span className="dobj__label hand">that’s me</span>
      </motion.button>

      {/* the journal, in focus */}
      <motion.div className="desk__journal" initial={{ opacity: 0, y: 40, scale: 0.94 }} animate={ready ? { opacity: 1, y: 0, scale: 1 } : {}} transition={e(0.5)}>
        <Journal ref={journalRef} onOpenChange={setBookOpen} />
      </motion.div>

      {OBJECTS.map((o, i) => o.id === 'passport' ? (
        /* two paper artefacts in one image: the passport opens to its stamps, the boarding pass has its own memory */
        <motion.div key={o.id} className={`dobj dobj--passport${sel === 'passport' || sel === 'boarding' ? ' is-on' : ''}${sel === 'passport' ? ' is-open' : ''}`} data-obj="passport"
          initial={reduced ? { opacity: 0 } : { opacity: 0, x: o.from[0], y: o.from[1], rotate: o.from[2] }}
          animate={ready ? { opacity: 1, x: 0, y: 0, rotate: 0 } : {}}
          transition={{ type: 'spring', duration: 1, bounce: 0.28, delay: 0.85 + i * 0.1, opacity: { duration: 0.35, delay: 0.85 + i * 0.1 } }}>
          <span className="pp-art">
            <img className="pp-art__shut" src="/assets/about/passport.webp" alt="" draggable={false} />
            <img className="pp-art__open" src="/assets/about/passport-open.webp" alt="" draggable={false} />
          <button type="button" className="dobj__hit dobj__hit--bp" aria-label={`Boarding pass, GWL to anywhere. ${journal.objects.boarding.title}`} aria-expanded={sel === 'boarding'} onClick={ev => pick('boarding', ev)}>
            <span className="dobj__label hand">{journal.objects.boarding.title}</span>
          </button>
          <button type="button" className="dobj__hit dobj__hit--pp" aria-label={sel === 'passport' ? 'Passport, open on its stamps. Close it' : 'Passport. Open it to see the stamps'} aria-expanded={sel === 'passport'} onClick={ev => pick('passport', ev)}>
            <span className="dobj__label hand">{sel === 'passport' ? 'stamps!' : journal.objects.passport.title}</span>
          </button>
          </span>
        </motion.div>
      ) : (
        <motion.button key={o.id} type="button" className={`dobj dobj--${o.id}${sel === o.id ? ' is-on' : ''}${o.id === 'plane' && flying ? ' is-flying' : ''}${o.id === 'lighter' && lit ? ' is-lit' : ''}`}
          data-obj={o.id} aria-label={`${o.alt}. ${journal.objects[o.id].title}`} aria-pressed={o.id === 'lamp' ? lamp : undefined}
          initial={reduced ? { opacity: 0 } : { opacity: 0, x: o.from[0], y: o.from[1], rotate: o.from[2] }}
          animate={ready ? { opacity: 1, x: 0, y: 0, rotate: 0 } : {}}
          transition={{ type: 'spring', duration: 1, bounce: 0.28, delay: 0.85 + i * 0.1, opacity: { duration: 0.35, delay: 0.85 + i * 0.1 } }}
          onClick={ev => pick(o.id, ev)}>
          <img src={`/assets/about/${o.id === 'lamp' && lamp ? 'lamp-on' : o.img}.webp`} alt="" draggable={false} />
          {o.id === 'lighter' && <span className="flame" aria-hidden="true" />}
          <span className="dobj__label hand">{journal.objects[o.id].title}</span>
        </motion.button>
      ))}

      {/* a loose note on the desk: the one instruction, and it stirs now and then */}
      <p className="desk__hint"><span className="desk__hint-in"><span className="hand">psst — explore</span><span className="mono">click anything on the desk</span></span></p>

      {/* the note for whatever was picked */}
      <AnimatePresence>
        {info && sel && (
          <motion.aside key={sel} className="dnote" role="dialog" aria-label={info.title}
            initial={{ opacity: 0, y: 16, rotate: -1.5 }} animate={{ opacity: 1, y: 0, rotate: -0.6 }} exit={{ opacity: 0, y: 10, transition: { duration: 0.18 } }}
            transition={{ type: 'spring', duration: 0.45, bounce: 0.2 }}>
            <button type="button" className="dnote__x" onClick={closeNote} aria-label="Close note"><X size={15} /></button>
            <p className="dnote__t">{info.title}</p>
            <p className="dnote__n hand">{sel === 'lamp' ? (lamp ? 'On. The desk warms up.' : 'Off.') : info.note}</p>
            {info.more && <p className={`dnote__m${ph(info.more)}`}>{info.more}</p>}
            {sel === 'tools' && (() => {
              const t = heroObjects.tools.list.find(x => x.id === tool) ?? heroObjects.tools.list[0];
              const use = journal.toolUse[t.id] ?? '';
              return (
                <div className="dnote__toolbox">
                  <div className="dnote__cards" role="tablist" aria-label="Tool cards">
                    {heroObjects.tools.list.map(x => (
                      <button key={x.id} type="button" role="tab" aria-selected={x.id === t.id} className={x.id === t.id ? 'is-on' : ''} onClick={() => setTool(x.id)}>{x.name}</button>
                    ))}
                  </div>
                  <div className="dnote__card" role="tabpanel" aria-label={t.name}>
                    <b>{t.name}</b>
                    <span>{t.about}</span>
                    {use && <span className={`dnote__use${ph(use)}`}>{use}</span>}
                  </div>
                </div>
              );
            })()}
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

export function TextVersion() {
  const pages = usePages();
  return (
    <details className="jtext">
      <summary>Read the journal as plain text</summary>
      <div className="jtext__body">{pages.map(p => <section key={p.id} aria-label={p.label}>{p.body}</section>)}</div>
    </details>
  );
}

/** Opens the journal at a chapter and brings it into view. */
export function useOpenChapter() {
  const journalRef = useRef<JournalHandle>(null);
  const openChapter = useCallback((c: number) => {
    journalRef.current?.openAt(c);
    document.querySelector('.desk__journal')?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
  }, []);
  return { journalRef, openChapter };
}

import { useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useT } from './speed';

/* 02 — UI transitions inside one small app: directional tabs, a card that becomes its
 * own detail view (shared element), a modal sheet, and a clip-path page reveal.
 * Demo copy only — nothing here is a personal claim. */

const TABS = ['Plans', 'Saved', 'Notes'] as const;
const CARDS: Record<(typeof TABS)[number], { id: string; title: string; meta: string; tone: string }[]> = {
  Plans: [{ id: 'p1', title: 'Weekend in the hills', meta: '2 days · 3 stops', tone: '#E3DEF6' }, { id: 'p2', title: 'Old city walk', meta: '4 hours · 6 stops', tone: '#FCE1CF' }],
  Saved: [{ id: 's1', title: 'Rooftop café', meta: 'saved · 1.2 km', tone: '#DCEBD3' }, { id: 's2', title: 'Night market', meta: 'saved · 3 km', tone: '#D7E6F4' }],
  Notes: [{ id: 'n1', title: 'Pack light', meta: 'note', tone: '#F5E3A0' }, { id: 'n2', title: 'Window seat', meta: 'note', tone: '#E3DEF6' }],
};

export default function Transitions({ resetKey }: { resetKey: number }) {
  return <App key={resetKey} />;
}

function App() {
  const { tw, sp } = useT();
  const [tab, setTab] = useState(0); const [dir, setDir] = useState(1);
  const [open, setOpen] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [page, setPage] = useState<1 | 2>(1);
  const pageBtn = useRef<HTMLButtonElement>(null); const frame = useRef<HTMLDivElement>(null);
  const [origin, setOrigin] = useState('90% 8%');
  const card = open ? Object.values(CARDS).flat().find(c => c.id === open)! : null;
  const go = (i: number) => { if (i === tab) return; setDir(i > tab ? 1 : -1); setTab(i); setOpen(null); };
  const toPage = (p: 1 | 2) => {
    const b = pageBtn.current?.getBoundingClientRect(), f = frame.current?.getBoundingClientRect();
    if (b && f) setOrigin(`${((b.left + b.width / 2 - f.left) / f.width) * 100}% ${((b.top + b.height / 2 - f.top) / f.height) * 100}%`);
    setPage(p);
  };

  return (
    <div ref={frame} className="app">
      <div className="app__top">
        <LayoutGroup id="tabs">
          <div className="app__tabs" role="tablist" aria-label="Sections">
            {TABS.map((t, i) => (
              <button key={t} role="tab" aria-selected={tab === i} className="app__tab" onClick={() => go(i)}>
                {tab === i && <motion.span layoutId="tab-pill" className="app__pill" transition={sp(0.35, 0.18)} />}
                <span>{t}</span>
              </button>
            ))}
          </div>
        </LayoutGroup>
        <button ref={pageBtn} type="button" className="app__go" onClick={() => toPage(2)} aria-label="Open the next page"><ArrowRight size={16} /></button>
      </div>

      <div className="app__body">
        <AnimatePresence mode="popLayout" custom={dir} initial={false}>
          <motion.ul key={tab} className="app__list" custom={dir}
            variants={{ in: (d: number) => ({ x: 48 * d, opacity: 0 }), at: { x: 0, opacity: 1 }, out: (d: number) => ({ x: -48 * d, opacity: 0 }) }}
            initial="in" animate="at" exit="out" transition={tw(0.32)}>
            {CARDS[TABS[tab]].map(c => (
              <li key={c.id}>
                {open === c.id ? <span className="app__card app__card--ghost" aria-hidden="true" /> : <motion.button type="button" layoutId={`card-${c.id}`} className="app__card" onClick={() => setOpen(c.id)} transition={sp(0.45, 0.12)} style={{ background: c.tone }}>
                  <motion.span layoutId={`thumb-${c.id}`} className="app__thumb" transition={sp(0.45, 0.12)} />
                  <motion.span layoutId={`title-${c.id}`} className="app__title" transition={sp(0.45, 0.12)}>{c.title}</motion.span>
                  <span className="app__meta mono">{c.meta}</span>
                </motion.button>}
              </li>
            ))}
          </motion.ul>
        </AnimatePresence>

        <AnimatePresence>
          {card && (
            <motion.div key={card.id} layoutId={`card-${card.id}`} className="app__detail" style={{ background: card.tone }} transition={sp(0.45, 0.12)}>
              <motion.span layoutId={`thumb-${card.id}`} className="app__thumb app__thumb--big" transition={sp(0.45, 0.12)} />
              <motion.h4 layoutId={`title-${card.id}`} className="app__title app__title--big" transition={sp(0.45, 0.12)}>{card.title}</motion.h4>
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0, transition: { ...tw(0.3), delay: 0.15 } }} exit={{ opacity: 0, transition: tw(0.1) }}>
                <p className="app__meta mono">{card.meta}</p>
                <div className="app__row">
                  <button type="button" className="app__btn app__btn--dark" onClick={() => setSheet(true)}>Open sheet</button>
                  <button type="button" className="app__btn" onClick={() => setOpen(null)}>Back</button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {sheet && (
            <>
              <motion.div key="scrim" className="app__scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={tw(0.3)} onClick={() => setSheet(false)} />
              <motion.div key="modal" className="app__modal" role="dialog" aria-label="Sheet" initial={{ opacity: 0, scale: 0.92, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 6 }} transition={tw(0.36)}>
                <p className="app__title">Scale + fade in 360ms</p>
                <p className="app__meta mono">exits faster than it enters</p>
                <button type="button" className="app__x" aria-label="Close sheet" onClick={() => setSheet(false)}><X size={16} /></button>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {page === 2 && (
          <motion.div key="p2" className="app__page" initial={{ clipPath: `circle(0% at ${origin})` }} animate={{ clipPath: `circle(150% at ${origin})` }} exit={{ clipPath: `circle(0% at ${origin})` }} transition={tw(0.7, { ease: [0.65, 0, 0.35, 1] })}>
            <button type="button" className="app__go app__go--back" onClick={() => toPage(1)} aria-label="Back to the first page"><ArrowLeft size={16} /></button>
            <p className="app__big">Page two</p>
            <p className="app__meta mono">revealed from the button you pressed</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

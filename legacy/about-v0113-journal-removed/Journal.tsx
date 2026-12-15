/* The scrapbook in the qila: a travel journal of six spreads, assembled by hand.
 *
 *  Desktop: an open book. Each leaf turns on the spine (rotateY 0 → -180°, its two faces back to
 *  back), shading into the fold as it lifts, casting a shadow on the page beneath. The cover is the
 *  first leaf (the walk in About.tsx swings it open); leaf i's front is spread i-1's right page and
 *  its back is spread i's left page; the base under them all is the last right page.
 *  Phones: one page at a time; each sheet lifts away on its left edge like a notebook page.
 *
 *  Turn with the page corners, the buttons under the book, the arrow keys, or a swipe/drag. Every
 *  keepsake with a story is a button: hover lifts it (and shows its caption); a click opens it larger
 *  with its story, in a dialog. Pages that aren't showing are inert. Motion: transforms and opacity
 *  only; with Motion off, the page changes at once. Copy: content.ts → about.journal. */
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from '../lib/gsap';
import { about, projects } from '../content';
import { lockScroll } from '../lib/motion';
import { navigate } from '../lib/route';
import { Ph } from './bits';

const J = about.journal;
const [C1, C2, C3, C4, C5] = J.chapters as unknown as [any, any, any, any, any];   // eslint-disable-line @typescript-eslint/no-explicit-any
const N = 6;   // spreads

type Memory = { title: string; story: string; more?: string; img?: string; date?: string; link?: { label: string; url: string } };

/* ---------------------------------------------------------------- the keepsakes */
const OpenCtx = createContext<(m: Memory, el: HTMLElement) => void>(() => {});
const RevealCtx = createContext(false);

/** a keepsake on the page: x, y, w in % of the page; r its tilt. With a memory, it's a button */
function K({ x, y, w, r = 0, z = 1, mem, cap, cls = '', label, children }: {
  x: number; y: number; w: number; r?: number; z?: number; mem?: Memory; cap?: string; cls?: string; label?: string; children: React.ReactNode;
}) {
  const open = useContext(OpenCtx);
  const reveal = useContext(RevealCtx);
  const style = { left: `${x}%`, top: `${y}%`, width: `${w}%`, zIndex: z, ['--r' as string]: `${r}deg` } as React.CSSProperties;
  const c = `kp ${cls}${reveal ? ' sb-item' : ''}`;
  const inner = <span className="kp__in">{children}{cap && <span className="kp__cap" aria-hidden="true">{cap}</span>}</span>;
  if (!mem) return <div className={c} style={style}>{inner}</div>;
  return (
    <button type="button" className={`${c} kp--open`} style={style} aria-label={label ?? `${mem.title}: open`} aria-haspopup="dialog"
      onClick={e => open(mem, e.currentTarget)}>{inner}</button>
  );
}

const Tape = ({ v = 'a' }: { v?: 'a' | 'b' | 'c' | 'd' }) => <i className={`tp tp--${v}`} aria-hidden="true" />;

/** an instant photo: the photo (or a marked empty frame), a handwritten caption on the border */
function Pol({ src, ph, caption, date, fit, tapes = 'ab' }: { src?: string; ph?: string; caption?: string; date?: string; fit?: 'contain'; tapes?: string }) {
  return (
    <span className="pol">
      <span className={`pol__ph${src ? '' : ' is-empty'}${fit ? ' is-contain' : ''}`}>
        {src ? <img src={src} alt="" loading="lazy" decoding="async" /> : <Ph text={ph ?? ''} />}
      </span>
      {(caption || date) && <span className="pol__cap">{caption && <span>{caption}</span>}{date && <Ph className="pol__date" text={date} />}</span>}
      {tapes.split('').map(t => <Tape key={t} v={t as 'a'} />)}
    </span>
  );
}

const Sticker = ({ src }: { src: string }) => <img className="stk" src={src} alt="" loading="lazy" decoding="async" />;
const Hand = ({ children, cls = '' }: { children: React.ReactNode; cls?: string }) => <span className={`hand ${cls}`}>{children}</span>;

function Chapter({ n, title }: { n: string; title: string }) {
  return (
    <span className="ch">
      <span className="ch__n">Chapter {n}</span>
      <span className="ch__t">{title}</span>
      <svg className="ch__rule" viewBox="0 0 200 8" preserveAspectRatio="none" aria-hidden="true"><path d="M2 5 C 50 1, 120 8, 198 3" /></svg>
    </span>
  );
}

/** an ink stamp, struck slightly unevenly */
const Ink = ({ top, big, round = true }: { top: string; big: string; round?: boolean }) => (
  <span className={`ink${round ? '' : ' ink--box'}`}><span>{top}</span><b>{big}</b></span>
);

/** a pressed flower: five petals and a stem, flattened and faded */
const Flower = () => (
  <svg className="flw" viewBox="0 0 60 110" aria-hidden="true">
    <path d="M30 52 C 28 70, 33 88, 27 108" fill="none" stroke="#7D8A52" strokeWidth="1.6" />
    <path d="M29 80 C 18 74, 12 78, 8 72 C 16 70, 24 72, 29 80Z M30 92 C 40 86, 47 90, 52 84 C 44 82, 36 85, 30 92Z" fill="#8E9A5E" opacity=".85" />
    {[0, 72, 144, 216, 288].map(a => (
      <ellipse key={a} cx="30" cy="38" rx="7" ry="13" fill="#C98A9B" opacity=".78" transform={`rotate(${a} 30 50) translate(0 -2)`} />
    ))}
    <circle cx="30" cy="50" r="4.5" fill="#D9A441" />
  </svg>
);

/** a boarding pass: GWL → anywhere */
function Pass() {
  const p = J.intro.pass;
  return (
    <span className="pass">
      <span className="pass__main">
        <span className="pass__top"><span>Boarding pass</span><span>Gate · ?</span></span>
        <span className="pass__route"><b>{p.from}</b><svg viewBox="0 0 40 12" aria-hidden="true"><path d="M2 6h30M27 2l6 4-6 4" /></svg><b>{p.to}</b></span>
        <span className="pass__sub"><span>Gwalior</span><span>{p.toLong}</span></span>
        <span className="pass__row"><span>Seat <b>{p.seat}</b></span><span>Class <b>Window</b></span></span>
      </span>
      <span className="pass__stub"><span>{p.from}</span><span>{p.to}</span><i className="pass__bars" /></span>
    </span>
  );
}

/** a folded map: creases, a few roads, a hand-drawn route leaving Gwalior and running off the edge */
function FoldedMap() {
  const m = C2.map;
  return (
    <span className="map">
      <svg viewBox="0 0 300 200" aria-hidden="true">
        <defs><linearGradient id="jfold" x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".09" /><stop offset=".33" stopColor="#000" stopOpacity="0" /><stop offset=".34" stopColor="#fff" stopOpacity=".25" /><stop offset=".35" stopColor="#000" stopOpacity=".08" /><stop offset=".66" stopColor="#000" stopOpacity="0" /><stop offset=".67" stopColor="#fff" stopOpacity=".25" /><stop offset=".68" stopColor="#000" stopOpacity=".08" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient></defs>
        <rect width="300" height="200" fill="#E7DCBF" />
        <path d="M0 140 C 60 120, 90 160, 160 130 S 260 110, 300 125" fill="none" stroke="#9DB7C4" strokeWidth="7" opacity=".7" />
        <path d="M20 0 L 70 200 M 0 60 C 100 70, 180 40, 300 55 M 210 0 L 180 200" fill="none" stroke="#C9B48A" strokeWidth="1.4" />
        <path d="M0 95 H 300 M 120 0 V 200" fill="none" stroke="#D8C9A6" strokeWidth=".8" strokeDasharray="3 3" />
        <path className="map__route" d="M78 150 C 110 120, 120 90, 160 84 S 230 60, 298 22" fill="none" stroke="#B23A48" strokeWidth="2.4" strokeDasharray="6 5" strokeLinecap="round" />
        <circle cx="78" cy="150" r="5" fill="#B23A48" /><circle cx="78" cy="150" r="9" fill="none" stroke="#B23A48" strokeWidth="1.2" />
        <rect width="300" height="200" fill="url(#jfold)" />
        <path d="M0 100 H300" stroke="#000" strokeOpacity=".07" />
      </svg>
      <Hand cls="map__from">{m.from}</Hand>
      <Hand cls="map__to">→ {m.to}</Hand>
    </span>
  );
}

/** a lined sheet torn from a notebook, with a paperclip */
const Note = ({ children, clip = true }: { children: React.ReactNode; clip?: boolean }) => (
  <span className="note">
    {clip && (
      <svg className="clip" viewBox="0 0 24 64" aria-hidden="true">
        <path d="M8 58V14a6 6 0 0 1 12 0v40a9 9 0 0 1-18 0V10" fill="none" stroke="#9AA0A8" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    )}
    {children}
  </span>
);

/* ---------------------------------------------------------------- the pages */
const Pg = ({ id, side, children }: { id: string; side: 'l' | 'r'; children: React.ReactNode }) => (
  <div className={`jp jp--${side}`} data-pg={id}>{children}</div>
);

function L0() {
  const t = J.intro;
  return (
    <Pg id="L0" side="l">
      <K x={7} y={5} w={50}><span className="lbl">{t.label}</span><Hand cls="h1">{t.heading}</Hand></K>
      <K x={6} y={21} w={44} r={-4} z={2} mem={{ ...t.portrait.memory, img: about.portrait || undefined }} cap="open ↗">
        <Pol src={about.portrait} ph="[Your portrait — to supply]" caption={t.portrait.caption} />
      </K>
      <K x={55} y={22} w={39}>
        <span className="intro"><span className="intro__hi">{t.text[0]}</span><span>{t.text[1]}</span></span>
      </K>
      <K x={47} y={61} w={47} r={2.5} z={2}>
        <span className="card">
          <span className="card__t">{t.card.title}</span>
          {t.card.fields.map(f => <span key={f.label} className="card__f"><span className="card__k">{f.label}</span><Ph className="card__v" text={f.value} /></span>)}
        </span>
      </K>
      <K x={9} y={66} w={34} r={-3}><Hand cls="h3">{t.notes[0]}<br />{t.notes[1]} ↗</Hand></K>
      <K x={16} y={78} w={24} r={-12} z={3} cls="sb-seal"><Ink top={t.stamp[0]} big={t.stamp[1]} /></K>
    </Pg>
  );
}
function R0() {
  const t = J.intro;
  return (
    <Pg id="R0" side="r">
      <K x={9} y={5} w={60}><span className="lbl">{t.worldLabel}</span><Hand cls="h1">{t.worldHeading}</Hand></K>
      <K x={6} y={20} w={38} r={-5} z={2} mem={t.rio.memory} cap="open ↗">
        <Pol src="/assets/about/rio.webp" fit="contain" caption={t.rio.caption} tapes="a" />
      </K>
      <K x={44} y={23} w={52} r={4} z={3} mem={t.pass.memory} cap={t.pass.note}><Pass /><Tape v="c" /></K>
      <K x={53} y={45} w={36} r={6} z={2} mem={t.photo.memory} cap="open ↗"><Pol ph={t.photo.ph} date={t.photo.date} tapes="b" /></K>
      <K x={7} y={60} w={48} r={-3} z={3} mem={{ ...t.postcard.memory, more: t.postcard.message }} cap="turn it over ↗">
        <span className="post"><span className="post__l"><Ph text={t.postcard.ph} /></span><span className="post__r"><i className="post__stamp" /><i className="post__lines" /></span></span>
      </K>
      <K x={72} y={70} w={15} r={18} z={1}><Flower /></K>
      <K x={56} y={89} w={40}><Hand cls="h3 turn">{t.turn}</Hand></K>
    </Pg>
  );
}
function L1() {
  return (
    <Pg id="L1" side="l">
      <K x={8} y={6} w={84}><Chapter n={C1.n} title={C1.title} /></K>
      <K x={8} y={33} w={48} r={-3} z={2} mem={C1.sign.memory} cap={C1.sign.caption}><Sticker src="/assets/about/sign.webp" /></K>
      <K x={55} y={42} w={37} r={5} z={3} mem={C1.photoA.memory} cap="open ↗"><Pol ph={C1.photoA.ph} date={C1.photoA.date} /></K>
      <K x={10} y={76} w={40} r={-2}><Hand cls="h2">{C1.sign.caption}</Hand></K>
    </Pg>
  );
}
function R1() {
  return (
    <Pg id="R1" side="r">
      <K x={9} y={7} w={44} r={-4} z={2} mem={C1.photoB.memory} cap="open ↗"><Pol ph={C1.photoB.ph} date={C1.photoB.date} /></K>
      <K x={60} y={12} w={30} r={8}><Hand cls="h3">{C1.margin}</Hand></K>
      <K x={36} y={50} w={56} r={2} z={3}><Note><Ph as="p" className="note__t" text={C1.note} /></Note></K>
      <K x={10} y={64} w={17} r={-14}><Flower /></K>
    </Pg>
  );
}
function L2() {
  return (
    <Pg id="L2" side="l">
      <K x={8} y={6} w={84}><Chapter n={C2.n} title={C2.title} /></K>
      <K x={6} y={29} w={64} r={-2} z={1}><FoldedMap /><Tape v="a" /></K>
      <K x={46} y={50} w={50} r={7} z={3} mem={C2.passport.memory} cap={C2.passport.caption}><Sticker src="/assets/about/passport-open.webp" /></K>
      <K x={6} y={76} w={30} r={-8} z={2}><Sticker src="/assets/about/plane.webp" /></K>
      <K x={14} y={66} w={44}><Hand cls="h3">{C2.map.note} ↓</Hand></K>
      <K x={36} y={88} w={50} r={-1}><Hand cls="h3">{C2.plane}</Hand></K>
    </Pg>
  );
}
function R2() {
  const P2 = C2.places as { src: string; ph: string; stamp: string; date: string; memory: Memory }[];
  const at = [[6, 6, 40, -5], [50, 11, 42, 4], [22, 45, 44, -2]];
  return (
    <Pg id="R2" side="r">
      {P2.map((p, i) => (
        <K key={i} x={at[i][0]} y={at[i][1]} w={at[i][2]} r={at[i][3]} z={2 + i} mem={p.memory} cap="open ↗">
          <Pol src={p.src} ph={p.ph} date={p.date} tapes={i === 1 ? 'b' : 'a'} />
          <span className="pol__ink"><Ink top="visited" big={p.stamp} round={i !== 1} /></span>
        </K>
      ))}
      <K x={8} y={84} w={84} r={-1}><Ph as="p" className="hand h3" text={C2.why} /></K>
    </Pg>
  );
}
function L3() {
  return (
    <Pg id="L3" side="l">
      <K x={8} y={6} w={84}><Chapter n={C3.n} title={C3.title} /></K>
      <K x={6} y={27} w={88} r={-1} z={2}><Note><span className="note__t">{about.bio[0]}</span></Note></K>
      <K x={6} y={66} w={34} r={-4} z={2} cap={C3.toolsTitle}><Sticker src="/assets/about/tools.webp" /></K>
      <K x={46} y={66} w={48} z={2}>
        <span className="stamps">
          {(C3.tools as string[]).map((t, i) => (
            <span key={t} className={`stamp stamp--${i}`} style={{ ['--r' as string]: `${[-5, 3, -2, 6][i]}deg` }}><span className="stamp__in"><span className="stamp__kind">Tool</span><span className="stamp__label">{t}</span></span></span>
          ))}
        </span>
      </K>
      <K x={8} y={90} w={86}><Hand cls="h3">{C3.lately}</Hand></K>
    </Pg>
  );
}
function R3() {
  const img = (p: typeof projects[number]) => p.visual.kind === 'browser' ? p.visual.main : p.visual.kind === 'phones' ? p.visual.back : p.visual.src;
  const at = [[6, 15, 42, -4], [52, 19, 41, 5], [27, 47, 42, -2]];
  return (
    <Pg id="R3" side="r">
      <K x={8} y={5} w={84}><Hand cls="h1">{C3.workTitle}</Hand></K>
      {projects.slice(0, 3).map((p, i) => (
        <K key={p.id} x={at[i][0]} y={at[i][1]} w={at[i][2]} r={at[i][3]} z={2 + i} cap="open ↗"
          mem={{ title: p.title, story: p.description, img: img(p), date: p.meta, link: p.url ? { label: J.caseStudy, url: p.url } : undefined, more: p.url ? undefined : J.soon }}>
          <Pol src={img(p)} caption={p.title} tapes={i === 2 ? 'b' : 'a'} />
        </K>
      ))}
      <K x={8} y={91} w={86}><Hand cls="h3">{C3.field}</Hand></K>
    </Pg>
  );
}
function Lamp() {
  const [on, setOn] = useState(false);
  return (
    <button type="button" className="kp kp--open kp--lamp" style={{ left: '62%', top: '24%', width: '28%', zIndex: 2, ['--r' as string]: '3deg' } as React.CSSProperties}
      aria-pressed={on} aria-label="The lamp: switch it on" onClick={() => setOn(v => !v)}>
      <span className="kp__in"><Sticker src={on ? '/assets/about/lamp-on.webp' : '/assets/about/lamp.webp'} /><span className="kp__cap" aria-hidden="true">{C4.lamp}</span></span>
      {on && <i className="lamp__glow" aria-hidden="true" />}
    </button>
  );
}
function L4() {
  return (
    <Pg id="L4" side="l">
      <K x={8} y={6} w={84}><Chapter n={C4.n} title={C4.title} /></K>
      <K x={9} y={30} w={26} r={-4} z={2} mem={C4.tea.memory} cap={C4.tea.caption}><Sticker src="/assets/about/tea.webp" /></K>
      <K x={41} y={38} w={14} r={9} z={2} mem={C4.lighter.memory} cap={C4.lighter.caption}><Sticker src="/assets/about/lighter.webp" /></K>
      <Lamp />
      <K x={10} y={70} w={44} r={-3} z={3}><span className="sticky"><span className="lbl">{C4.repeat.label}</span><Ph as="p" className="hand h3" text={C4.repeat.text} /></span></K>
      <K x={58} y={76} w={34} r={2}><Hand cls="h3">{C4.tea.caption}</Hand></K>
    </Pg>
  );
}
function R4() {
  return (
    <Pg id="R4" side="r">
      <K x={9} y={7} w={48} r={-3} z={2} mem={C4.moment.memory} cap="open ↗"><Pol ph={C4.moment.ph} date={C4.moment.date} /></K>
      <K x={50} y={48} w={42} r={4} z={3}><span className="sticky sticky--b"><Ph as="p" className="hand h3" text={about.aside} /></span></K>
      <K x={14} y={66} w={20} r={-10}><Flower /></K>
    </Pg>
  );
}
function L5() {
  return (
    <Pg id="L5" side="l">
      <K x={8} y={6} w={84}><Chapter n={C5.n} title={C5.title} /></K>
      <K x={7} y={30} w={86} r={-1} z={2}>
        <span className="idx">
          {(C5.curious as { label: string; text: string }[]).map(c => <span key={c.label} className="idx__r"><span className="card__k">{c.label}</span><Ph className="hand h3" text={c.text} /></span>)}
        </span>
      </K>
      <K x={12} y={78} w={30} r={-10} z={3}><Ink top="certified" big="curious" /></K>
      <K x={48} y={84} w={46}><Hand cls="h2">{C5.motto}</Hand></K>
    </Pg>
  );
}
function R5() {
  return (
    <Pg id="R5" side="r">
      <K x={9} y={7} w={38} r={-4}><span className="pol pol--next"><span className="pol__ph is-empty"><span className="hand h3">{C5.next}</span></span></span></K>
      <K x={52} y={12} w={36} r={5}><span className="pol pol--next"><span className="pol__ph is-empty"><span className="hand h3">…and here</span></span></span></K>
      <K x={9} y={54} w={82}><Ph as="p" className="hand h2" text={C5.closing} /></K>
      <div className="kp kp--env" style={{ left: '30%', top: '74%', width: '44%', zIndex: 3, ['--r' as string]: '-2deg' } as React.CSSProperties}>
        <a className="kp__in env" href="/#contact" onClick={e => { e.preventDefault(); navigate('/', '#contact'); }}>
          <span className="env__flap" aria-hidden="true" /><span className="env__t">{C5.hello} →</span>
        </a>
      </div>
    </Pg>
  );
}
const LEFT = [L0, L1, L2, L3, L4, L5], RIGHT = [R0, R1, R2, R3, R4, R5];

function Cover() {
  return (
    <div className="cover" aria-hidden="true">
      <svg className="cover__emblem" viewBox="-20 -20 40 40">
        <defs><linearGradient id="qgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7E3A1" /><stop offset=".45" stopColor="#B98A35" /><stop offset=".7" stopColor="#EDD082" /><stop offset="1" stopColor="#8A5E1E" /></linearGradient></defs>
        <circle r="17" fill="none" stroke="url(#qgold)" strokeWidth="1.2" />
        <path d="M0,-12 L10.4,6 L-10.4,6 Z M0,12 L10.4,-6 L-10.4,-6 Z" fill="none" stroke="url(#qgold)" strokeWidth="1.4" />
      </svg>
      <span className="cover__name">{J.coverName}</span>
      <span className="cover__title">{J.coverTitle}</span>
      <i className="cover__band" />
    </div>
  );
}

/* ---------------------------------------------------------------- a memory, opened */
function MemoryDialog({ m, onClose }: { m: Memory; onClose: () => void }) {
  const close = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    lockScroll(true);
    // the rest of the page is out of reach while it's open (Tab stays in here)
    const app = document.getElementById('root');
    app?.setAttribute('inert', '');
    close.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); onClose(); } };
    addEventListener('keydown', key);
    return () => { removeEventListener('keydown', key); app?.removeAttribute('inert'); lockScroll(false); };
  }, [onClose]);
  return createPortal(
    <div className="mem" onClick={e => { if (e.target === e.currentTarget) onClose(); }} data-lenis-prevent>
      <div className="mem__box" role="dialog" aria-modal="true" aria-labelledby="mem-title">
        <div className={`mem__pic${m.img ? '' : ' is-empty'}`}>
          {m.img ? <img src={m.img} alt="" /> : <Ph text="[Photo — to supply]" />}
          <Tape v="a" />
        </div>
        <div className="mem__txt">
          {m.date && <Ph className="mem__date" text={m.date} />}
          <h3 className="mem__title" id="mem-title"><Ph text={m.title} /></h3>
          <Ph as="p" className="mem__story" text={m.story} />
          {m.more && <Ph as="p" className="mem__more" text={m.more} />}
          {m.link && <a className="mem__link" href={m.link.url} target="_blank" rel="noreferrer">{m.link.label} ↗</a>}
        </div>
        <button ref={close} type="button" className="mem__x" onClick={onClose}>{J.close}<span aria-hidden="true"> ×</span></button>
      </div>
    </div>,
    document.body,
  );
}

/* ---------------------------------------------------------------- the book */
let resetFn: (() => void) | null = null;
/** back to the first spread at once (when the walk scrolls back before the cover has opened) */
export const resetJournal = () => resetFn?.();

const label = (s: number, page = 0) => s === 0 ? (page === 1 ? J.intro.worldLabel : J.intro.label) : `${J.chapters[s - 1].n} · ${J.chapters[s - 1].title}`;

export default function Journal({ off, wide }: { off: boolean; wide: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);          // desktop: the spread open; phones: the page showing
  const atRef = useRef(0);
  const busy = useRef<gsap.core.Tween | null>(null);
  const [mem, setMem] = useState<{ m: Memory; el: HTMLElement } | null>(null);
  const last = wide ? N - 1 : N * 2 - 1;

  // desktop leaves: z order (unturned on the right, the next on top; turned on the left, the last on top)
  const zOf = (i: number, turned: boolean) => (turned ? 10 + i : N - i);
  const leaf = (i: number) => root.current!.querySelector<HTMLElement>(`[data-leaf="${i}"]`)!;
  const sheet = (i: number) => root.current!.querySelector<HTMLElement>(`[data-sheet="${i}"]`)!;

  const place = useCallback((to: number) => {
    const el = root.current; if (!el) return;
    if (wide) for (let i = 1; i < N; i++) gsap.set(leaf(i), { rotationY: i <= to ? -180 : 0, z: 0, zIndex: zOf(i, i <= to) });
    else for (let i = 0; i < N * 2; i++) gsap.set(sheet(i), { rotationY: i < to ? -100 : 0, autoAlpha: i < to ? 0 : 1, zIndex: 40 - i });
    el.querySelectorAll<HTMLElement>('.leaf__shade').forEach(s => { s.style.opacity = '0'; });
  }, [wide]);   // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => { atRef.current = 0; setAt(0); place(0); }, [wide, place]);
  useEffect(() => {
    resetFn = () => { if (atRef.current === 0) return; busy.current?.kill(); busy.current = null; atRef.current = 0; setAt(0); place(0); };
    return () => { resetFn = null; };
  }, [place]);

  // pages that aren't showing are inert
  useEffect(() => {
    const show = wide ? [`L${at}`, `R${at}`] : [`${at % 2 ? 'R' : 'L'}${at >> 1}`];
    const book = root.current!;
    book.querySelectorAll<HTMLElement>('[data-pg]').forEach(p => {
      const hide = !show.includes(p.dataset.pg!);
      // (focus on a keepsake that's turning away stays in the book, so the arrow keys keep working)
      if (hide && p.contains(document.activeElement)) book.focus({ preventScroll: true });
      p.toggleAttribute('inert', hide);
    });
  }, [at, wide]);

  const turn = useCallback((dir: 1 | -1) => {
    const from = atRef.current, to = from + dir;
    if (to < 0 || to > last || busy.current) return;
    atRef.current = to; setAt(to);
    const cast = root.current!.querySelector<HTMLElement>('.book__cast')!;
    if (off) { place(to); gsap.fromTo(root.current!.querySelector('.book__body'), { autoAlpha: 0.7 }, { autoAlpha: 1, duration: 0.25 }); return; }
    const p = { t: 0 };
    if (wide) {
      const i = dir > 0 ? to : from, el = leaf(i);
      const [fs, bs] = el.querySelectorAll<HTMLElement>('.leaf__shade');
      gsap.set(el, { zIndex: 40 });
      busy.current = gsap.to(p, {
        t: 1, duration: 1.05, ease: 'power2.inOut',
        onUpdate: () => {
          const k = dir > 0 ? p.t : 1 - p.t, s = Math.sin(Math.PI * k);   // k: 0 flat on the right … 1 flat on the left
          // the leaf lifts off the page and bows a little as it turns
          gsap.set(el, { rotationY: -180 * k, z: 26 * s, skewY: (dir > 0 ? -1 : 1) * 2.2 * s });
          fs.style.opacity = String(k < 0.5 ? k * 1.1 : 0.55);
          bs.style.opacity = String(k > 0.5 ? (1 - k) * 1.1 : 0.55);
          cast.style.opacity = String(0.55 * s);
          cast.dataset.side = k < 0.5 ? 'r' : 'l';
        },
        onComplete: () => { gsap.set(el, { zIndex: zOf(i, dir > 0), skewY: 0, z: 0 }); cast.style.opacity = '0'; fs.style.opacity = bs.style.opacity = '0'; busy.current = null; },
      });
    } else {
      const i = dir > 0 ? from : to, el = sheet(i);
      const sh = el.querySelector<HTMLElement>('.leaf__shade')!;
      gsap.set(el, { autoAlpha: 1 });
      busy.current = gsap.to(p, {
        t: 1, duration: 0.75, ease: dir > 0 ? 'power2.in' : 'power2.out',
        onUpdate: () => {
          const k = dir > 0 ? p.t : 1 - p.t;
          gsap.set(el, { rotationY: -100 * k, z: 30 * Math.sin(Math.PI * k), autoAlpha: k > 0.92 ? (1 - k) / 0.08 : 1 });
          sh.style.opacity = String(0.6 * k);
        },
        onComplete: () => { sh.style.opacity = '0'; busy.current = null; },
      });
    }
  }, [wide, off, last, place]);   // eslint-disable-line react-hooks/exhaustive-deps

  // swipe or drag to turn (vertical movement is left to the page's scroll); a swipe isn't a click
  useEffect(() => {
    const el = root.current!.querySelector<HTMLElement>('.book__body')!;
    let x0 = 0, y0 = 0, down = false, swallow = false;
    const pd = (e: PointerEvent) => { down = true; swallow = false; x0 = e.clientX; y0 = e.clientY; };
    const pu = (e: PointerEvent) => {
      if (!down) return; down = false;
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { swallow = true; turn(dx < 0 ? 1 : -1); }
    };
    const click = (e: MouseEvent) => { if (swallow) { e.stopPropagation(); e.preventDefault(); swallow = false; } };
    el.addEventListener('pointerdown', pd); addEventListener('pointerup', pu); el.addEventListener('click', click, true);
    return () => { el.removeEventListener('pointerdown', pd); removeEventListener('pointerup', pu); el.removeEventListener('click', click, true); };
  }, [turn]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); turn(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); turn(-1); }
  };
  const open = useCallback((m: Memory, el: HTMLElement) => setMem({ m, el }), []);
  // (focus goes back to the keepsake once the dialog has gone and the page is no longer inert)
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => { if (mem) opener.current = mem.el; else if (opener.current) { opener.current.focus({ preventScroll: true }); opener.current = null; } }, [mem]);
  const shut = useCallback(() => setMem(null), []);

  const spread = wide ? at : at >> 1;
  return (
    <OpenCtx.Provider value={open}>
      <div className={`book${wide ? '' : ' book--one'}`} ref={root} tabIndex={-1} role="group" aria-roledescription="scrapbook" aria-label={`${J.coverName}: ${J.coverTitle}`} onKeyDown={onKey}>
        <div className="book__body">
          {wide ? (
            <>
              <div className="book__base">{(() => { const R = RIGHT[N - 1]; return <R />; })()}</div>
              {Array.from({ length: N }, (_, i) => {
                const R = i > 0 ? RIGHT[i - 1] : null, L = LEFT[i];
                return (
                  <div key={i} className={`leaf${i === 0 ? ' book__cover' : ''}`} data-leaf={i}>
                    <div className={`leaf__face leaf__front${i === 0 ? ' book__front' : ''}`}>{R ? <RevealCtx.Provider value={i === 1}><R /></RevealCtx.Provider> : <Cover />}<i className="leaf__shade" /></div>
                    <div className="leaf__face leaf__back"><RevealCtx.Provider value={i === 0}><L /></RevealCtx.Provider><i className="leaf__shade" /></div>
                  </div>
                );
              })}
              <i className="book__cast" aria-hidden="true" />
              <button type="button" className="book__corner book__corner--prev" onClick={() => turn(-1)} disabled={at === 0} aria-label={J.prev} />
              <button type="button" className="book__corner book__corner--next" onClick={() => turn(1)} disabled={at === last} aria-label={J.next} />
            </>
          ) : (
            <>
              {Array.from({ length: N * 2 }, (_, i) => {
                const P = i % 2 ? RIGHT[i >> 1] : LEFT[i >> 1];
                return <div key={i} className="jsheet" data-sheet={i}><RevealCtx.Provider value={false}><P /></RevealCtx.Provider><i className="leaf__shade" /></div>;
              })}
              <i className="book__cast" aria-hidden="true" />
              <div className="book__front"><Cover /></div>
            </>
          )}
        </div>
        <div className="book__nav">
          <button type="button" className="book__btn" onClick={() => turn(-1)} disabled={at === 0} aria-label={J.prev}>←</button>
          <p className="book__where" aria-live="polite"><span className="book__ch">{label(spread, wide ? 0 : at % 2)}</span><span className="book__n">{wide ? `${at + 1} / ${N}` : `${at + 1} / ${N * 2}`}</span></p>
          <button type="button" className="book__btn" onClick={() => turn(1)} disabled={at === last} aria-label={J.next}>→</button>
        </div>
        <p className="book__hint">{wide ? J.hint : J.hintTouch}</p>
      </div>
      {mem && <MemoryDialog m={mem.m} onClose={shut} />}
    </OpenCtx.Provider>
  );
}

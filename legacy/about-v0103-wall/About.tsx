/* About (its own page, /about): one walk into Purana Qila, to a wall where a scrapbook opens.
 *
 *  1. The entrance: the Bara Darwaza (a photograph, its sky cut out so the page's live sky shows
 *     above the stone), with "Beyond the pixels." over it. Its doorway is cut out too, and through
 *     it you see the inner wall waiting.
 *  2. Scrolling walks you through the doorway: the gate grows past you and the wall comes near,
 *     until you stand before it: red sandstone, a carved lamp niche, a ledge on two brackets.
 *  3. The scrapbook is set down on the ledge, and its cover swings open. Then its contents are
 *     placed one by one, as you'd stick them in: a taped instant photo, a luggage tag with the
 *     particulars, an entry ticket, a note on torn lined paper (the bio) held by a paperclip,
 *     postage stamps for the tools and projects, and finally an inked seal.
 * At night the stone dims under the moonlit sky. Music: a slow alap in Raag Yaman over a tanpura
 * (src/lib/raga.ts) while you're inside, with a switch. Visitors who open the page directly
 * (no click yet, so the browser won't allow sound) get a threshold: "Enter with music" or
 * "Enter quietly"; coming from the home page's About link, that click already counts.
 *
 * Photographs from Wikimedia Commons, credited on the page. The zooms are aimed at measured
 * points in each photo (content.ts about.photos), and every photo is sized in px so the whole
 * frame exists when it is scaled down. Motion: GSAP ScrollTrigger, scrubbed; transforms and
 * opacity only. Phones: the same pinned stage, then the pages (stacked) scroll up over the wall.
 * Reduced motion: no walk; the gate, then the wall with the book open. The book's text is always
 * in the page for screen readers; only decoration animates. */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { about } from '../content';
import { lockScroll, useMotionOff } from '../lib/motion';
import { arrivedInApp } from '../lib/route';
import { initialWant, initWant, onMusic, setAudible, setup, setWanted, state, unlock } from '../lib/raga';
import { Ph, SecLabel } from './bits';

type PhotoKey = 'gate' | 'wall';
type Spot = { x: number; y: number; rw: number; rh: number; ox: number; oy: number };
const P = about.photos;
const Y_AT = { gate: 0.76, wall: 0.5 };   // where each photo's aim point should sit on screen (height fraction)

/** size and place a photo to cover its box, its aim point as near the middle as the crop allows */
function frame(img: HTMLImageElement, key: PhotoKey): Spot {
  const box = img.parentElement!, bw = box.clientWidth, bh = box.clientHeight;
  const { w, h, door: [fx, fy] } = P[key];
  const s = Math.max(bw / w, bh / h), rw = w * s, rh = h * s;
  const ox = rw > bw + 1 ? Math.min(1, Math.max(0, (bw / 2 - fx * rw) / (bw - rw))) : 0.5;
  const oy = rh > bh + 1 ? Math.min(1, Math.max(0, (bh * Y_AT[key] - fy * rh) / (bh - rh))) : 0.5;
  const left = (bw - rw) * ox, top = (bh - rh) * oy;
  Object.assign(img.style, { width: `${rw}px`, height: `${rh}px`, left: `${left}px`, top: `${top}px` });
  return { x: left + fx * rw, y: top + fy * rh, rw, rh, ox: left, oy: top };
}

function Photo({ k }: { k: PhotoKey }) {
  const p = P[k];
  return (
    <div className={`qp qp--${k}`} aria-hidden="true">
      <div className="qp__in">
        <img src={p.src} srcSet={`${p.sm} 1200w, ${p.src} 2400w`} sizes="100vw" alt="" decoding="async" loading="lazy" data-photo={k} />
      </div>
    </div>
  );
}

/* ----------------------------- the scrapbook ----------------------------- */
const Clip = () => (
  <svg className="sb-clip" viewBox="0 0 24 64" aria-hidden="true">
    <path d="M8 58V14a6 6 0 0 1 12 0v40a9 9 0 0 1-18 0V10" fill="none" stroke="url(#sbsteel)" strokeWidth="2.2" strokeLinecap="round" />
    <defs><linearGradient id="sbsteel" x1="0" x2="1"><stop offset="0" stopColor="#8E949C" /><stop offset=".5" stopColor="#E9EDF1" /><stop offset="1" stopColor="#7C828A" /></linearGradient></defs>
  </svg>
);

function LeftPage() {
  const b = about.book;
  return (
    <div className="pg pg--id">
      <h3 className="pg__hand sb-item">{b.idTitle}</h3>
      <div className="pg__spread">
        <div className="sb-photo sb-item">
          <figure className={`sb-photo__frame${about.portrait ? '' : ' is-empty'}`}>
            {about.portrait ? <img src={about.portrait} alt={about.portraitAlt} loading="lazy" decoding="async" /> : <figcaption className="ph">[Portrait — to supply]</figcaption>}
          </figure>
          <i className="sb-tape sb-tape--a" aria-hidden="true" /><i className="sb-tape sb-tape--b" aria-hidden="true" />
        </div>
        {/* the particulars, typed on a luggage tag */}
        <div className="sb-tag sb-item">
          <svg className="sb-tag__string" viewBox="0 0 120 60" aria-hidden="true"><path d="M8 30 C 40 6, 70 58, 118 22" fill="none" stroke="#B9A27A" strokeWidth="2" /></svg>
          <i className="sb-tag__eye" aria-hidden="true" />
          <ol className="sb-tag__fields">
            {b.fields.map(f => (
              <li key={f.label}><span className="sb-tag__k">{f.label}</span><Ph className="sb-tag__v" text={f.value} /></li>
            ))}
          </ol>
        </div>
      </div>
      <div className="pg__foot">
        <div className="sb-ticket sb-item" aria-hidden="true"><b>{b.ticket[0]}</b><span>{b.ticket[1]}</span><span>{b.ticket[2]}</span></div>
        <p className="pg__issued sb-item">{b.issued}</p>
      </div>
      <div className="sb-seal" aria-hidden="true"><span>{b.seal[0]}</span><b>{b.seal[1]}</b></div>
    </div>
  );
}
function RightPage() {
  const b = about.book;
  return (
    <div className="pg pg--note">
      {/* the bio, on a sheet torn from a notebook, held by a paperclip */}
      <div className="sb-note sb-item">
        <Clip />
        <h3 className="pg__hand">{b.noteTitle}</h3>
        <div className="sb-note__body">{about.bio.map(t => <p key={t.slice(0, 20)}>{t}</p>)}</div>
        <Ph as="p" className="sb-note__aside" text={about.aside} />
      </div>
      <h3 className="pg__hand pg__hand--sm sb-item">{b.stampsTitle}</h3>
      <ul className="pg__stamps">
        {b.stamps.map((s, i) => (
          <li key={s.label} className={`stamp sb-item stamp--${i % 5}${i === 1 || i === 6 ? ' stamp--pm' : ''}`} style={{ ['--r' as string]: `${[-5, 3, -2, 6, 2, -4, 5, -3][i % 8]}deg` }}>
            <span className="stamp__in"><span className="stamp__kind">{s.kind}</span><span className="stamp__label">{s.label}</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
function Book() {
  const b = about.book;
  return (
    <div className="book">
      <div className="book__body">
        <div className="book__right"><RightPage /></div>
        <div className="book__cover">
          <div className="book__front" aria-hidden="true">
            <svg className="book__emblem" viewBox="-20 -20 40 40">
              <defs><linearGradient id="qgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7E3A1" /><stop offset=".45" stopColor="#B98A35" /><stop offset=".7" stopColor="#EDD082" /><stop offset="1" stopColor="#8A5E1E" /></linearGradient></defs>
              <circle r="17" fill="none" stroke="url(#qgold)" strokeWidth="1.2" />
              <path d="M0,-12 L10.4,6 L-10.4,6 Z M0,12 L10.4,-6 L-10.4,-6 Z" fill="none" stroke="url(#qgold)" strokeWidth="1.4" />
            </svg>
            <span className="book__title">{b.coverTitle}</span>
            <span className="book__name">{b.coverName}</span>
            <i className="book__band" />
          </div>
          <div className="book__back"><LeftPage /></div>
        </div>
      </div>
    </div>
  );
}

const WIDE = '(min-width: 861px)';
function useWide() {
  return useSyncExternalStore(cb => { const m = matchMedia(WIDE); m.addEventListener('change', cb); return () => m.removeEventListener('change', cb); }, () => matchMedia(WIDE).matches);
}

/* ----------------------------- the music switch ----------------------------- */
function MusicSwitch({ show }: { show: boolean }) {
  const [s, setS] = useState(state());
  useEffect(() => onMusic(setS), []);
  const on = s !== 'off';
  const label = s === 'blocked' ? about.music.blocked : on ? about.music.on : about.music.off;
  return (
    <button type="button" className={`tune${show ? ' is-in' : ''}${s === 'playing' ? ' is-playing' : ''}`} aria-pressed={on}
      aria-label={`${about.music.label}: ${label}`} tabIndex={show ? 0 : -1}
      onClick={() => (s === 'blocked' ? unlock() : setWanted(!on))}>
      <span className="tune__bars" aria-hidden="true"><i /><i /><i /><i /></span>
      <span>{label}</span>
    </button>
  );
}

function Credits() {
  const c = (k: PhotoKey) => <><a href={P[k].page} target="_blank" rel="noopener">{P[k].by}</a> (<a href={P[k].licenseUrl} target="_blank" rel="noopener">{P[k].license}</a>; {P[k].changed})</>;
  return <p className="qcredit">Photographs from Wikimedia Commons: the gate by {c('gate')}; the wall by {c('wall')}.</p>;
}

/* the threshold: shown to visitors who open /about directly with music wanted (no click yet, so no sound) */
function Threshold({ onDone }: { onDone: () => void }) {
  const btn = useRef<HTMLButtonElement>(null);
  const [leaving, setLeaving] = useState(false);
  useEffect(() => { lockScroll(true); btn.current?.focus(); return () => lockScroll(false); }, []);
  const go = (music: boolean) => {
    if (music) unlock(); else setWanted(false);
    setLeaving(true);
    window.setTimeout(onDone, 700);
  };
  const e = about.enter;
  return (
    <div className={`qenter${leaving ? ' is-leaving' : ''}`} role="dialog" aria-modal="true" aria-labelledby="qenter-title" data-lenis-prevent>
      <div className="qenter__box">
        <p className="qenter__place">{about.place}</p>
        <h2 className="qenter__title" id="qenter-title">{e.title}</h2>
        <p className="qenter__note">{e.note}</p>
        <div className="qenter__acts">
          <button ref={btn} type="button" className="qenter__go" onClick={() => go(true)}>
            <span className="tune__bars" aria-hidden="true"><i /><i /><i /><i /></span>{e.withMusic}
          </button>
          <button type="button" className="qenter__quiet" onClick={() => go(false)}>{e.quiet}</button>
        </div>
      </div>
    </div>
  );
}

export default function About() {
  const off = useMotionOff();
  const [threshold, setThreshold] = useState(() => !arrivedInApp && initialWant());
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const wide = useWide();

  // music: remembered switch; unlocked by the first click or key press anywhere
  useEffect(() => {
    setup(about.music.src);
    initWant(initialWant());
    const first = (e: Event) => {
      if ((e.target as Element | null)?.closest?.('.qenter')) return;   // the threshold's own buttons decide
      unlock(); removeEventListener('pointerdown', first); removeEventListener('keydown', first);
    };
    addEventListener('pointerdown', first); addEventListener('keydown', first);
    return () => { removeEventListener('pointerdown', first); removeEventListener('keydown', first); };
  }, []);
  // audible while the qila is on screen and the tab is visible
  useEffect(() => {
    const el = ref.current!.querySelector('.qila-run')!;
    let vis = false;
    const upd = () => { setAudible(vis && !document.hidden); setInView(vis); };
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; upd(); }, { threshold: 0.15 });
    io.observe(el);
    document.addEventListener('visibilitychange', upd);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', upd); setAudible(false); };
  }, []);

  useGSAP(() => {
    const root = ref.current!;
    const q = gsap.utils.selector(root);
    // frame each photo around its aim point; the book stands on the wall's ledge
    const spots: Partial<Record<PhotoKey, Spot>> = {};
    const place = () => root.querySelectorAll<HTMLImageElement>('img[data-photo]').forEach(el => {
      const k = el.dataset.photo as PhotoKey;
      const d = frame(el, k);
      el.parentElement!.style.transformOrigin = `${d.x}px ${d.y}px`;   // every zoom is aimed there
      if (k === 'wall') {
        const ledge = d.oy + P.wall.ledge * d.rh;
        el.closest('.qgate, .qwall')?.querySelector<HTMLElement>('.qwall__stage')?.style.setProperty('--ledge-y', `${Math.round(ledge)}px`);
      }
      if (el.closest('.qgate')) spots[k] = d;
    });
    place();
    ScrollTrigger.addEventListener('refreshInit', place);
    const cleanup = () => ScrollTrigger.removeEventListener('refreshInit', place);
    if (off) return cleanup;

    const S = (k: PhotoKey) => spots[k] ?? { x: innerWidth / 2, y: innerHeight / 2, rw: innerWidth, rh: innerHeight, ox: 0, oy: 0 };
    // the wall, seen through the doorway, sits where the gate's door is; they meet as you walk
    const gw = (axis: 'x' | 'y') => () => S('wall')[axis] - S('gate')[axis];
    const walk = (tl: gsap.core.Timeline) => tl
      .to(q('.qgate__head, .qgate__foot'), { autoAlpha: 0, yPercent: -30, duration: 0.05, ease: 'power1.in' }, 0)
      .fromTo(q('.qp--gate .qp__in')[0], { scale: 1, x: 0, y: 0 }, { scale: 7, x: gw('x'), y: gw('y'), ease: 'power2.in', duration: 0.34 }, 0)
      .to(q('.qp--gate')[0], { autoAlpha: 0, duration: 0.04, ease: 'power1.in' }, 0.3)
      .fromTo(q('.qp--wall .qp__in')[0], { scale: 0.42, x: () => -gw('x')(), y: () => -gw('y')() }, { scale: 1, x: 0, y: 0, ease: 'power2.in', duration: 0.34 }, 0)
      .fromTo(q('.qp__focus')[0], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.34);

    if (wide) {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: q('.qgate')[0], start: 'top top', end: '+=420%', pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
        defaults: { ease: 'none' },
      });
      walk(tl)
        // the book is set down on the ledge, closed, then its cover swings open
        .fromTo(q('.book')[0], { y: () => innerHeight * 0.7, rotation: 3, xPercent: -25, autoAlpha: 0 }, { y: 0, rotation: 0, autoAlpha: 1, ease: 'power3.out', duration: 0.1 }, 0.4)
        .fromTo(q('.book__cover')[0], { rotationY: 0 }, { rotationY: -180, ease: 'power2.inOut', duration: 0.14 }, 0.53)
        .to(q('.book')[0], { xPercent: 0, ease: 'power2.inOut', duration: 0.14 }, 0.53)
        // then its contents are placed, one by one
        .fromTo([...q('.pg--id .sb-item'), ...q('.pg--note .sb-item')], { autoAlpha: 0, scale: 1.12, y: -14 }, { autoAlpha: 1, scale: 1, y: 0, ease: 'power2.out', duration: 0.035, stagger: 0.016 }, 0.68)
        .fromTo(q('.sb-seal')[0], { scale: 1.8, autoAlpha: 0, rotation: -30 }, { scale: 1, autoAlpha: 1, rotation: -12, ease: 'back.out(2)', duration: 0.035 }, '>-0.01')
        .fromTo(q('.qcredit')[0], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, '<')
        .to({}, { duration: 0.06 });   // hold the open book a moment
    } else {
      // phones: the same pinned stage; after the walk the pages (stacked) scroll up over the wall
      // inside it, so the photo never jumps. The walk takes 0.42 of the timeline over 1.8 screens;
      // the pages' travel is added in the same units, and the pin lasts as long as both.
      const book = q('.book')[0] as HTMLElement;
      const WALK = 0.42, unit = (innerHeight * 1.8) / WALK;                 // px of scroll per timeline unit
      const travel = () => book.offsetHeight + innerHeight * 0.22;
      const tl = gsap.timeline({
        scrollTrigger: { trigger: q('.qgate')[0], start: 'top top', end: () => `+=${innerHeight * 1.8 + travel() + innerHeight * 0.25}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
        defaults: { ease: 'none' },
      });
      walk(tl)
        .set(book, { autoAlpha: 1 }, WALK)
        .fromTo(book, { y: () => innerHeight }, { y: () => innerHeight - travel(), duration: travel() / unit }, WALK)
        .fromTo(q('.book__front')[0], { rotationX: 0, autoAlpha: 1 }, { rotationX: -100, autoAlpha: 0, ease: 'power2.in', duration: (innerHeight * 0.55) / unit }, WALK + (innerHeight * 0.35) / unit)
        .fromTo(q('.qcredit')[0], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, WALK + travel() / unit - 0.02)
        .to({}, { duration: (innerHeight * 0.25) / unit });
    }
    return cleanup;
  }, { scope: ref, dependencies: [off, wide], revertOnUpdate: true });

  return (
    <section className={`about${off ? ' is-still' : ''}`} id="about" aria-labelledby="about-title" ref={ref}>
      <div className="qila-run">
        <div className="qgate">
          <Photo k="wall" />
          <Photo k="gate" />
          <div className="qgate__head wrap">
            <SecLabel n="">{about.label}</SecLabel>
            <h2 className="qgate__title" id="about-title">{about.hello[0]} {about.hello[1]}</h2>
          </div>
          <div className="qgate__foot wrap"><span>{about.place}</span><span>{about.gateHint}</span></div>
          {!off && <><i className="qp__focus" aria-hidden="true" /><div className="qwall__stage"><Book /></div><Credits /></>}
        </div>
        {off && (
          <div className="qwall">
            <div className="qwall__bg"><div className="qwall__pin"><Photo k="wall" /><i className="qp__focus" aria-hidden="true" /></div></div>
            <div className="qwall__stage"><Book /></div>
            <Credits />
          </div>
        )}
      </div>
      <MusicSwitch show={inView && !threshold} />
      {threshold && <Threshold onDone={() => setThreshold(false)} />}
    </section>
  );
}

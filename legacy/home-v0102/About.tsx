/* About: a walk into Purana Qila, Delhi, to a scrapbook opened before the mosque's arch.
 *
 * Photographs (Wikimedia Commons, CC BY-SA 4.0, credited on the page), colour-graded to one
 * late afternoon, with their skies cut out so the page's live sky (dusk clouds; the moon and
 * stars at night) shows above the stone:
 *  1. The Bara Darwaza, the fort's great gate, with "Beyond the pixels." over it. Its doorway
 *     is cut out of the photo, and the Qila-i-Kuhna mosque stands behind it, far off.
 *  2. Scrolling walks you through: the gate grows past you while the mosque, seen through the
 *     real doorway, comes nearer (the two doorways stay lined up as they move).
 *  3. Across the lawn to the mosque's central arch; a close photograph of the arch takes over,
 *     scaled so the two arches coincide at the hand-off.
 *  4. A leather scrapbook settles before the arch and its cover swings open: on the left the
 *     particulars, a taped photo, a ticket stub and an inked seal; on the right a note (the bio)
 *     and postage stamps that press in one by one.
 * At night the stone is dimmed under the moonlit sky. Music: a slow alap in Raag Yaman over a
 * tanpura (src/lib/raga.ts) while you're inside, with a switch.
 *
 * Every photo is framed (object-position) to put its doorway near mid-screen where the crop
 * allows, and the zooms are aimed at the doorway's measured position (content.ts about.photos).
 * Motion: GSAP ScrollTrigger, scrubbed; transforms and opacity only. Phones get a shorter walk,
 * then the pages stack over the arch; reduced motion gets no walk and an open book. The book's
 * text is always in the page for screen readers; only decoration animates. */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { about, experience } from '../content';
import { useMotionOff } from '../lib/motion';
import { initialWant, initWant, onMusic, setAudible, setup, setWanted, state, unlock } from '../lib/raga';
import { Ph, SecLabel } from './bits';

type PhotoKey = 'gate' | 'mosque' | 'iwan';
type Door = { x: number; y: number; rw: number; rh: number };
const P = about.photos;
const Y_AT = 0.76;   // where the doorways sit on screen, as a fraction of its height (when the crop allows)

/** size and place a photo to cover its box, its doorway as near mid-screen as the crop allows; return
 *  where the doorway lands. Sized in px, not object-fit, so the whole photo is there when it's scaled down. */
function frame(img: HTMLImageElement, key: PhotoKey): Door {
  const box = img.parentElement!, bw = box.clientWidth, bh = box.clientHeight;
  const { w, h, door: [fx, fy] } = P[key];
  const s = Math.max(bw / w, bh / h), rw = w * s, rh = h * s;
  const ox = rw > bw + 1 ? Math.min(1, Math.max(0, (bw / 2 - fx * rw) / (bw - rw))) : 0.5;
  const oy = rh > bh + 1 ? Math.min(1, Math.max(0, (bh * Y_AT - fy * rh) / (bh - rh))) : 0.5;
  Object.assign(img.style, { width: `${rw}px`, height: `${rh}px`, left: `${(bw - rw) * ox}px`, top: `${(bh - rh) * oy}px` });
  return { x: (bw - rw) * ox + fx * rw, y: (bh - rh) * oy + fy * rh, rw, rh };
}

function Photo({ k }: { k: PhotoKey }) {
  const p = P[k];
  return (
    <div className={`qp qp--${k}`} aria-hidden="true">
      <div className="qp__in">
        <img src={p.src} srcSet={`${p.sm} 1200w, ${p.src} 2400w`} sizes="100vw" alt="" decoding="async"
          loading="lazy" data-photo={k} />
      </div>
    </div>
  );
}

/* ----------------------------- the scrapbook ----------------------------- */
function IdPage() {
  const b = about.book;
  return (
    <div className="pg pg--id">
      <h3 className="pg__hand">{b.idTitle}</h3>
      <ol className="pg__fields">
        {b.fields.map((f, i) => (
          <li key={f.label}><span className="pg__n">{i + 1}.</span><span className="pg__k">{f.label}</span><Ph className="pg__v" text={f.value} /></li>
        ))}
      </ol>
      <div className="pg__photo">
        <figure className={`pg__frame${about.portrait ? '' : ' is-empty'}`}>
          {about.portrait ? <img src={about.portrait} alt={about.portraitAlt} loading="lazy" decoding="async" /> : <figcaption className="ph">[Portrait — to supply]</figcaption>}
        </figure>
        <i className="pg__tape pg__tape--a" aria-hidden="true" /><i className="pg__tape pg__tape--b" aria-hidden="true" />
      </div>
      <div className="pg__ticket" aria-hidden="true"><b>{b.ticket[0]}</b><span>{b.ticket[1]}</span><span>{b.ticket[2]}</span></div>
      <p className="pg__issued">{b.issued}</p>
      <div className="pg__seal" aria-hidden="true"><span>{b.seal[0]}</span><b>{b.seal[1]}</b></div>
    </div>
  );
}
function NotePage() {
  const b = about.book;
  return (
    <div className="pg pg--note">
      <h3 className="pg__hand">{b.noteTitle}</h3>
      <div className="pg__bio">{about.bio.map(t => <p key={t.slice(0, 20)}>{t}</p>)}</div>
      <Ph as="p" className="pg__aside" text={about.aside} />
      <h3 className="pg__hand pg__hand--sm">{b.stampsTitle}</h3>
      <ul className="pg__stamps">
        {b.stamps.map((s, i) => (
          <li key={s.label} className={`stamp stamp--${i % 5}${i === 1 || i === 6 ? ' stamp--pm' : ''}`} style={{ ['--r' as string]: `${[-4, 3, -2, 5, 2, -5, 4, -3][i % 8]}deg` }}>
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
        <div className="book__right"><NotePage /></div>
        <div className="book__cover">
          <div className="book__front" aria-hidden="true">
            <svg className="book__emblem" viewBox="-20 -20 40 40">
              <defs><linearGradient id="qgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7E3A1" /><stop offset=".45" stopColor="#B98A35" /><stop offset=".7" stopColor="#EDD082" /><stop offset="1" stopColor="#8A5E1E" /></linearGradient></defs>
              <circle r="17" fill="none" stroke="url(#qgold)" strokeWidth="1.2" />
              <path d="M0,-12 L10.4,6 L-10.4,6 Z M0,12 L10.4,-6 L-10.4,-6 Z" fill="none" stroke="url(#qgold)" strokeWidth="1.4" />
            </svg>
            <span className="book__title">{b.coverTitle}</span>
            <span className="book__name">{b.coverName}</span>
          </div>
          <div className="book__back"><IdPage /></div>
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
  return (
    <p className="qcredit">
      Photographs by <a href={P.gate.page} target="_blank" rel="noopener">{P.gate.by}</a>, <a href={P.mosque.page} target="_blank" rel="noopener">{P.mosque.by}</a> and{' '}
      <a href={P.iwan.page} target="_blank" rel="noopener">{P.iwan.by}</a> (Wikimedia Commons), <a href={P.license.url} target="_blank" rel="noopener">{P.license.name}</a>; resized, colour-graded, skies removed.
    </p>
  );
}

export default function About() {
  const off = useMotionOff();
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const wide = useWide();
  const stage = !off;   // with motion, one pinned stage holds the walk and the book; with reduced motion the book follows the gate

  // music: remembered switch; unlocked by the first click or key press anywhere
  useEffect(() => {
    setup(about.music.src);
    initWant(initialWant());
    const first = () => { unlock(); removeEventListener('pointerdown', first); removeEventListener('keydown', first); };
    addEventListener('pointerdown', first); addEventListener('keydown', first);
    return () => { removeEventListener('pointerdown', first); removeEventListener('keydown', first); };
  }, []);
  // audible while the qila (not the experience list) is on screen and the tab is visible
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
    // frame each photo around its doorway, now and on every refresh (resize)
    const doors: Partial<Record<PhotoKey, Door>> = {};
    const place = () => root.querySelectorAll<HTMLImageElement>('img[data-photo]').forEach(el => {
      const k = el.dataset.photo as PhotoKey;
      const d = frame(el, k);
      el.parentElement!.style.transformOrigin = `${d.x}px ${d.y}px`;   // every zoom is aimed at the doorway
      if (el.closest('.qgate')) doors[k] = d;
    });
    place();
    ScrollTrigger.addEventListener('refreshInit', place);
    const cleanup = () => ScrollTrigger.removeEventListener('refreshInit', place);
    if (off) return cleanup;

    const D = (k: PhotoKey) => doors[k] ?? { x: innerWidth / 2, y: innerHeight * Y_AT, rw: innerWidth, rh: innerHeight };
    // the mosque's doorway, seen through the gate's, sits where the gate's door is; they meet as you walk
    const gm = (axis: 'x' | 'y') => () => D('mosque')[axis] - D('gate')[axis];
    // the arch photo starts at the scale where its arch matches the mosque's arch at the hand-off
    const MOSQUE_END = 3.2, HANDOFF = 2.5;
    const k = () => (P.mosque.doorW * D('mosque').rw) / (P.iwan.doorW * D('iwan').rw);

    const walk = (tl: gsap.core.Timeline) => tl
      .to(q('.qgate__head, .qgate__foot'), { autoAlpha: 0, yPercent: -30, duration: 0.05, ease: 'power1.in' }, 0)
      // through the gate: it grows past you, its door drifting to the middle as you line up with the mosque
      .fromTo(q('.qp--gate .qp__in')[0], { scale: 1, x: 0, y: 0 },
        { scale: 7, x: gm('x'), y: gm('y'), ease: 'power2.in', duration: 0.3 }, 0)
      .to(q('.qp--gate')[0], { autoAlpha: 0, duration: 0.04, ease: 'power1.in' }, 0.27)
      .fromTo(q('.qp--mosque .qp__in')[0], { scale: 0.5, x: () => -gm('x')(), y: () => -gm('y')() },
        { scale: 1, x: 0, y: 0, ease: 'power2.in', duration: 0.3 }, 0)
      // across the lawn to the central arch, and the close photograph of it takes over
      .to(q('.qp--mosque .qp__in')[0], { scale: MOSQUE_END, ease: 'power1.in', duration: 0.18 }, 0.34)
      .fromTo(q('.qp--iwan')[0], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.035, ease: 'none' }, 0.48)
      .fromTo(q('.qp--iwan .qp__in')[0], { scale: () => k() * HANDOFF, y: () => D('mosque').y - D('iwan').y },
        { scale: () => k() * MOSQUE_END, y: () => (D('mosque').y - D('iwan').y) * 0.4, ease: 'none', duration: 0.04 }, 0.48)
      .to(q('.qp--iwan .qp__in')[0], { scale: 1, y: 0, ease: 'power2.out', duration: 0.12 }, 0.52);

    if (wide) {
      const tl = gsap.timeline({
        scrollTrigger: { trigger: q('.qgate')[0], start: 'top top', end: '+=480%', pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true },
        defaults: { ease: 'none' },
      });
      walk(tl)
        .fromTo(q('.qp__focus')[0], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.08 }, 0.58)
        .fromTo(q('.book')[0], { yPercent: 115, rotation: 5, xPercent: -25, autoAlpha: 0 }, { yPercent: 0, rotation: -1.2, autoAlpha: 1, ease: 'power2.out', duration: 0.12 }, 0.6)
        .fromTo(q('.book__cover')[0], { rotationY: 0 }, { rotationY: -180, ease: 'power2.inOut', duration: 0.15 }, 0.74)
        .to(q('.book')[0], { xPercent: 0, rotation: 0, ease: 'power2.inOut', duration: 0.15 }, 0.74)
        .fromTo(q('.stamp'), { scale: 1.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, ease: 'back.out(2)', duration: 0.03, stagger: 0.011 }, 0.89)
        .fromTo(q('.pg__seal')[0], { scale: 1.8, autoAlpha: 0, rotation: -30 }, { scale: 1, autoAlpha: 1, rotation: -12, ease: 'back.out(2)', duration: 0.035 }, 0.91)
        .fromTo(q('.qcredit')[0], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, 0.9)
        .to({}, { duration: 0.06 });   // hold the open book a moment
    } else {
      // phones: the same pinned stage; after the walk the pages (stacked) scroll up over the arch inside it,
      // so the photo never jumps. The walk takes 0.64 of the timeline over 2.6 screens; the pages' travel is
      // added in the same units, and the pin lasts as long as both.
      const book = q('.book')[0] as HTMLElement;
      const unit = () => (innerHeight * 2.6) / 0.64;                       // px of scroll per timeline unit
      const travel = () => book.offsetHeight + innerHeight * 0.22;          // from below the screen to its end
      const tl = gsap.timeline({
        scrollTrigger: { trigger: q('.qgate')[0], start: 'top top', end: () => `+=${innerHeight * 2.6 + travel() + innerHeight * 0.25}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
        defaults: { ease: 'none' },
      });
      walk(tl)
        .fromTo(q('.qp__focus')[0], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06 }, 0.6)
        .set(book, { autoAlpha: 1 }, 0.64)
        .fromTo(book, { y: () => innerHeight }, { y: () => innerHeight - travel(), duration: travel() / unit() }, 0.64)
        .fromTo(q('.book__front')[0], { rotationX: 0, autoAlpha: 1 }, { rotationX: -100, autoAlpha: 0, ease: 'power2.in', duration: (innerHeight * 0.55) / unit() }, 0.64 + (innerHeight * 0.35) / unit())
        .fromTo(q('.qcredit')[0], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.03 }, 0.64 + travel() / unit() - 0.02)
        .to({}, { duration: (innerHeight * 0.25) / unit() });
    }
    return cleanup;
  }, { scope: ref, dependencies: [off, wide, stage], revertOnUpdate: true });

  return (
    <section className={`about${off ? ' is-still' : ''}`} id="about" aria-labelledby="about-title" ref={ref}>
      <div className="qila-run">
        <div className="qgate">
          <Photo k="mosque" />
          <Photo k="gate" />
          {!off && <Photo k="iwan" />}
          <div className="qgate__head wrap">
            <SecLabel n="02">{about.label}</SecLabel>
            <h2 className="qgate__title" id="about-title">{about.hello[0]} {about.hello[1]}</h2>
          </div>
          <div className="qgate__foot wrap"><span>{about.place}</span><span>{about.gateHint}</span></div>
          {stage && <><i className="qp__focus" aria-hidden="true" /><div className="qwall__stage"><Book /></div><Credits /></>}
        </div>
        {!stage && (
          <div className="qwall">
            <div className="qwall__bg"><div className="qwall__pin"><Photo k="iwan" /><i className="qp__focus" aria-hidden="true" /></div></div>
            <div className="qwall__stage"><Book /></div>
            <Credits />
          </div>
        )}
      </div>
      <MusicSwitch show={inView} />

      <div className="wrap xp" id="experience" aria-labelledby="xp-title">
        <SecLabel n="03" id="xp-title">{experience.label}</SecLabel>
        <ol className="xp__list">
          {experience.roles.map((r, i) => (
            <li key={i} className="xp__row" data-reveal>
              <Ph className="xp__dates" text={r.dates} />
              <div className="xp__main">
                <Ph className="xp__co" text={r.company} />
                <Ph className="xp__summary" text={r.summary} />
              </div>
              <Ph className="xp__role" text={r.role} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

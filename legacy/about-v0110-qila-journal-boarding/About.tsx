/* About (its own page, /about): out of the clouds, into Purana Qila, down a corridor of arches, to a
 * wall where a scrapbook opens.
 *
 *  1. In the clouds: the page opens on the live cloud sea (Sky.tsx) with "Beyond the pixels." As you
 *     scroll, the Bara Darwaza rises out of it (a photograph, its sky cut out), a bank of cloud
 *     (rendered from the same cloud shader) in front of its base.
 *  2. Through the gate: you fly at the doorway; the gate grows past you. What's beyond shows only
 *     through the doorway (a clip that follows the gate) until you're through.
 *  3. Down the corridor: the passage inside the fort wall, pointed arches receding to a far doorway
 *     (the reference). You walk towards its end; warm light grows there and gives way to:
 *  4. The wall: red sandstone, a carved lamp niche, a ledge on two brackets. The scrapbook is set
 *     down on the ledge and its cover swings open; its contents are placed one by one: a taped
 *     instant photo, a luggage tag with the particulars, an entry ticket, a note on torn lined paper
 *     (the bio) held by a paperclip, postage stamps for the tools and projects, then an inked seal.
 * At night the stone dims under the moonlit sky. Music: a slow alap in Raag Yaman over a tanpura
 * (src/lib/raga.ts) while you're inside, with a switch. Visitors who open the page directly
 * (no click yet, so the browser won't allow sound) get a threshold: "Enter with music" or
 * "Enter quietly"; coming from the home page's About link, that click already counts.
 *
 * Photographs from Wikimedia Commons, credited on the page. The zooms are aimed at measured
 * points in each photo (content.ts about.photos), and every photo is sized in px so the whole
 * frame exists when it is scaled down. Motion: GSAP ScrollTrigger, scrubbed, its timeline in
 * screens of scroll; transforms and opacity only (plus the doorway clip while the gate is near).
 * Phones: the same pinned stage, then the pages (stacked) scroll up over the wall. Reduced motion:
 * no walk; the qila in its clouds, then the wall with the book open. The book's text is always in
 * the page for screen readers; only decoration animates. */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { about } from '../content';
import { lockScroll, useMotionOff } from '../lib/motion';
import { arrivedInApp } from '../lib/route';
import { initialWant, initWant, onMusic, setAudible, setup, setWanted, state, unlock } from '../lib/raga';
import { SecLabel } from './bits';
import Journal, { resetJournal } from './Journal';

type PhotoKey = 'gate' | 'corridor' | 'wall';
type Spot = { x: number; y: number; rw: number; rh: number; ox: number; oy: number };
const P = about.photos;
const Y_AT = { gate: 0.66, corridor: 0.52, wall: 0.5 };   // where each photo's aim point should sit on screen (height fraction)

/** size and place a photo to cover its box, its aim point as near the middle as the crop allows */
/* the fort is never cropped: the whole facade (from its dome, 3% down the photo, to the cloud line,
   75.5% down, where the clouds take over) fits between the heading and the cloud line, centred */
const FORT_TOP = 0.03, CLOUD_LINE = 0.755;
function frameFort(img: HTMLImageElement): Spot {
  const box = img.parentElement!, bw = box.clientWidth, bh = box.clientHeight;
  const { w, h, door: [fx, fy] } = P.gate;
  const wide = bw > 860;
  const cloudY = bh * (wide ? 0.8 : 0.68), topMin = bh * (wide ? 0.25 : 0.3);
  const rh = Math.min((cloudY - topMin) / (CLOUD_LINE - FORT_TOP), (bw * (wide ? 0.94 : 1.04)) / (w / h));
  const rw = rh * (w / h);
  const left = (bw - rw) / 2, top = cloudY - CLOUD_LINE * rh;
  Object.assign(img.style, { width: `${rw}px`, height: `${rh}px`, left: `${left}px`, top: `${top}px` });
  // where the clouds sit, and the fort's edges (for the cloud band and the side clouds)
  const g = img.closest<HTMLElement>('.qgate');
  if (g) {
    g.style.setProperty('--cloud-y', `${Math.round(cloudY)}px`);
    g.style.setProperty('--fort-l', `${Math.round(left)}px`);
    g.style.setProperty('--fort-w', `${Math.round(rw)}px`);
    g.style.setProperty('--fort-h', `${Math.round((CLOUD_LINE - FORT_TOP) * rh)}px`);
  }
  return { x: left + fx * rw, y: top + fy * rh, rw, rh, ox: left, oy: top };
}

function frame(img: HTMLImageElement, key: PhotoKey): Spot {
  if (key === 'gate') return frameFort(img);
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
        <img src={p.src} srcSet={`${p.sm} 1200w, ${p.src} ${p.w}w`} sizes="100vw" alt="" decoding="async" loading="lazy" data-photo={k} />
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
  return <p className="qcredit">Photographs from Wikimedia Commons: the gate by {c('gate')}; the passage by {c('corridor')}; the wall by {c('wall')}.</p>;
}

/** the bank of cloud the qila stands in (day and night renders; the theme picks one) */
function Bank() {
  return (
    <div className="qbank" aria-hidden="true">
      <img className="qbank__day" src={about.cloudbank.day} alt="" decoding="async" />
      <img className="qbank__night" src={about.cloudbank.night} alt="" decoding="async" />
    </div>
  );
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
      if (k === 'corridor') {
        const glow = root.querySelector<HTMLElement>('.qp__glow');
        if (glow) { glow.style.transformOrigin = `${d.x}px ${d.y}px`; glow.style.setProperty('--vx', `${d.x}px`); glow.style.setProperty('--vy', `${d.y}px`); }
      }
      if (k === 'wall') {
        const ledge = d.oy + P.wall.ledge * d.rh;
        el.closest('.qgate, .qwall')?.querySelector<HTMLElement>('.qwall__stage')?.style.setProperty('--ledge-y', `${Math.round(ledge)}px`);
      }
      if (el.closest('.qgate')) spots[k] = d;
    });
    place();
    ScrollTrigger.addEventListener('refreshInit', place);
    const cleanup = () => ScrollTrigger.removeEventListener('refreshInit', place);

    const S = (k: PhotoKey) => spots[k] ?? { x: innerWidth / 2, y: innerHeight / 2, rw: innerWidth, rh: innerHeight, ox: 0, oy: 0 };
    // the corridor, seen through the doorway, sits where the gate's door is; they meet as you walk
    const gc = (axis: 'x' | 'y') => () => S('corridor')[axis] - S('gate')[axis];
    const gateIn = q('.qp--gate .qp__in')[0] as HTMLElement, gateImg = q('.qp--gate img')[0] as HTMLElement;
    const behind = q('.qbehind')[0] as HTMLElement;

    // what's beyond the gate shows only through its doorway, until the gate has passed
    const [bx0, by0, bx1, by1] = P.gate.doorBox;
    let through = false;
    const clip = () => {
      if (through) { behind.style.clipPath = 'none'; return; }
      const g = gateImg.getBoundingClientRect(), b = behind.getBoundingClientRect(), pad = 2;
      const l = g.left + bx0 * g.width - b.left + pad, t = g.top + by0 * g.height - b.top + pad;
      const r = b.width - (g.left + bx1 * g.width - b.left) + pad, bo = b.height - (g.top + by1 * g.height - b.top) + pad;
      behind.style.clipPath = `inset(${t}px ${r}px ${bo}px ${l}px)`;
    };
    // (and while the corridor or the wall fills the screen, the sky behind needn't be drawn)
    const covered = (on: boolean) => document.documentElement.toggleAttribute('data-sky-covered', on);

    if (off) {
      // still: the corridor framed in the doorway
      const still = () => { gsap.set(q('.qp--corridor .qp__in')[0], { scale: 0.42, x: -gc('x')(), y: -gc('y')() }); clip(); };
      still(); addEventListener('resize', still);
      return () => { cleanup(); removeEventListener('resize', still); };
    }

    // the timeline is in screens of scroll: 1 = one screen height
    const RISE = 1, GATE = 1.5, HALL = 1.2, IN = RISE + GATE, AT_WALL = IN + HALL;
    const walk = (tl: gsap.core.Timeline) => tl
      // 1. the qila rises out of the clouds
      .to(q('.qgate__foot'), { autoAlpha: 0, duration: 0.25, ease: 'power1.in' }, 0)
      .fromTo(q('.qrise')[0], { y: () => innerHeight * 0.5 }, { y: 0, ease: 'power1.out', duration: RISE }, 0)
      .to(q('.qgate__head'), { autoAlpha: 0, yPercent: -30, duration: 0.35, ease: 'power1.in' }, RISE * 0.6)
      // 2. through the gate: it grows past you, the corridor comes near, the clouds fall away below
      .fromTo(gateIn, { scale: 1, x: 0, y: 0 }, { scale: 13, x: gc('x'), y: gc('y'), ease: 'power2.in', duration: GATE }, RISE)
      .to(q('.qrise')[0], { y: 0, ease: 'power1.inOut', duration: GATE * 0.5 }, RISE)
      .fromTo(q('.qp--corridor .qp__in')[0], { scale: 0.42, x: () => -gc('x')(), y: () => -gc('y')() }, { scale: 1, x: 0, y: 0, ease: 'power2.in', duration: GATE }, RISE)
      .to(q('.qbank')[0], { y: () => innerHeight * 0.6, scale: 1.3, autoAlpha: 0, ease: 'power3.in', duration: GATE * 0.62 }, RISE + GATE * 0.38)
      .to(q('.qhaze')[0], { autoAlpha: 0, ease: 'power1.in', duration: GATE * 0.5 }, RISE + GATE * 0.3)
      // the side clouds part as you fly between them
      .to(q('.qwisp--l')[0], { xPercent: -70, autoAlpha: 0, ease: 'power2.in', duration: GATE * 0.7 }, RISE + GATE * 0.15)
      .to(q('.qwisp--r')[0], { xPercent: 70, autoAlpha: 0, ease: 'power2.in', duration: GATE * 0.7 }, RISE + GATE * 0.15)
      .to(q('.qp--gate')[0], { autoAlpha: 0, duration: 0.15, ease: 'power1.in' }, IN - 0.2)
      // 3. down the corridor, towards its far doorway; warm light grows there and gives way to the wall
      .to(q('.qp--corridor .qp__in')[0], { scale: 1.5, ease: 'power1.in', duration: HALL }, IN)
      // (the light peaks while the corridor gives way to the wall, so the change happens inside it)
      .fromTo(q('.qp__glow')[0], { autoAlpha: 0, scale: 0.3 }, { autoAlpha: 1, scale: 2.6, ease: 'power2.in', duration: HALL * 0.55 }, IN + HALL * 0.15)
      .fromTo(q('.qp--wall')[0], { autoAlpha: 0 }, { autoAlpha: 1, ease: 'power1.inOut', duration: HALL * 0.12 }, IN + HALL * 0.64)
      .fromTo(q('.qp--wall .qp__in')[0], { scale: 0.86 }, { scale: 1, ease: 'power2.out', duration: HALL * 0.36 }, IN + HALL * 0.64)
      .to(q('.qp__glow')[0], { autoAlpha: 0, ease: 'power1.out', duration: HALL * 0.3 }, IN + HALL * 0.72)
      .fromTo(q('.qp__focus')[0], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, AT_WALL - 0.1);
    // (on the timeline's own updates: scrubbed, it keeps easing after the scroll has stopped)
    const track = (tl: gsap.core.Timeline) => {
      const t = tl.time();
      through = t > IN - 0.08;
      clip();
      covered(t > IN - 0.05 && !!tl.scrollTrigger?.isActive);
      // scrolled back to before the book was open: it closes on its first spread
      if (t < AT_WALL + (wide ? 1.1 : 0.6)) resetJournal();
    };

    let tl: gsap.core.Timeline;
    if (wide) {
      tl = gsap.timeline({
        scrollTrigger: { trigger: q('.qgate')[0], start: 'top top', end: () => `+=${tl.duration() * innerHeight}`, pin: true, scrub: 0.6, anticipatePin: 1, invalidateOnRefresh: true,
          onRefresh: () => track(tl), onLeave: () => covered(false), onLeaveBack: () => covered(false) },
        defaults: { ease: 'none' },
        onUpdate: () => track(tl),
      });
      walk(tl)
        // 4. the book is set down on the ledge, closed, then its cover swings open
        .fromTo(q('.book')[0], { y: () => innerHeight * 0.7, rotation: 3, xPercent: -25, autoAlpha: 0 }, { y: 0, rotation: 0, autoAlpha: 1, ease: 'power3.out', duration: 0.42 }, AT_WALL)
        .fromTo(q('.book__cover')[0], { rotationY: 0 }, { rotationY: -180, ease: 'power2.inOut', duration: 0.6 }, AT_WALL + 0.55)
        .to(q('.book')[0], { xPercent: 0, ease: 'power2.inOut', duration: 0.6 }, AT_WALL + 0.55)
        // then its contents are placed, one by one
        // (only the first spread's: the later pages are already there when you turn to them)
        .fromTo(q('.sb-item:not(.sb-seal)'), { autoAlpha: 0, scale: 1.12, y: -14 }, { autoAlpha: 1, scale: 1, y: 0, ease: 'power2.out', duration: 0.15, stagger: 0.06 }, AT_WALL + 1.2)
        .fromTo(q('.sb-seal')[0], { scale: 1.8, autoAlpha: 0, rotation: -18 }, { scale: 1, autoAlpha: 1, rotation: 0, ease: 'back.out(2)', duration: 0.15 }, '>-0.04')
        .fromTo([q('.qcredit')[0], q('.book__nav')[0], q('.book__hint')[0]], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.17 }, '<')
        .to({}, { duration: 0.9 });   // hold the open book, long enough to turn its pages
    } else {
      // phones: the same pinned stage; the journal rises to the middle of the wall and its cover lifts;
      // then one page at a time (swipe or tap to turn), held long enough to look through it
      const book = q('.book')[0] as HTMLElement;
      tl = gsap.timeline({
        scrollTrigger: { trigger: q('.qgate')[0], start: 'top top', end: () => `+=${tl.duration() * innerHeight}`, pin: true, scrub: 0.6, invalidateOnRefresh: true,
          onRefresh: () => track(tl), onLeave: () => covered(false), onLeaveBack: () => covered(false) },
        defaults: { ease: 'none' },
        onUpdate: () => track(tl),
      });
      walk(tl)
        .set(book, { autoAlpha: 1 }, AT_WALL)
        .fromTo(book, { y: () => innerHeight }, { y: 0, ease: 'power3.out', duration: 0.6 }, AT_WALL)
        .fromTo(q('.book__front')[0], { rotationY: 0, autoAlpha: 1 }, { rotationY: -100, autoAlpha: 0, ease: 'power2.in', duration: 0.45 }, AT_WALL + 0.6)
        .fromTo([q('.qcredit')[0], q('.book__nav')[0], q('.book__hint')[0]], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.12 }, AT_WALL + 1)
        .to({}, { duration: 0.9 });
    }
    clip();
    const done = cleanup;
    return () => { done(); covered(false); };
  }, { scope: ref, dependencies: [off, wide], revertOnUpdate: true });

  return (
    <section className={`about${off ? ' is-still' : ''}`} id="about" aria-labelledby="about-title" ref={ref}>
      <div className="qila-run">
        <div className="qgate">
          <div className="qrise">
            {/* beyond the gate: the corridor, then the wall (clipped to the doorway until you're through) */}
            <div className="qbehind">{!off && <Photo k="wall" />}<Photo k="corridor" />{!off && <i className="qp__glow" aria-hidden="true" />}</div>
            <Photo k="gate" />
          </div>
          <i className="qhaze" aria-hidden="true" />
          <Bank />
          <div className="qwisp qwisp--l" aria-hidden="true" /><div className="qwisp qwisp--r" aria-hidden="true" />
          <div className="qgate__head wrap">
            <SecLabel n="">{about.label}</SecLabel>
            <h2 className="qgate__title" id="about-title">{about.hello[0]} {about.hello[1]}</h2>
          </div>
          <div className="qgate__foot wrap"><span>{about.place}</span><span>{about.gateHint}</span></div>
          {!off && <><i className="qp__focus" aria-hidden="true" /><div className="qwall__stage"><Journal off={off} wide={wide} /></div><Credits /></>}
        </div>
        {off && (
          <div className="qwall">
            <div className="qwall__bg"><div className="qwall__pin"><Photo k="wall" /><i className="qp__focus" aria-hidden="true" /></div></div>
            <div className="qwall__stage"><Journal off={off} wide={wide} /></div>
            <Credits />
          </div>
        )}
      </div>
      <MusicSwitch show={inView && !threshold} />
      {threshold && <Threshold onDone={() => setThreshold(false)} />}
    </section>
  );
}

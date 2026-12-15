/* About: a walk into Purana Qila, Delhi, to a scrapbook on its wall.
 *
 *  1. The gate. The Bara Darwaza stands under the live sky (the cloud journey shows
 *     through above it, at dusk or at night): red sandstone, two great bastions, the
 *     pointed arch of the iwan with its small door, white marble bands and star medallions,
 *     domed chhatris on top. "Beyond the pixels." hangs over it.
 *  2. Scrolling walks you in: the gate grows towards the door, and the dark of the
 *     passage opens out (a circle widening from the doorway) onto the inner wall.
 *  3. The wall: sandstone courses with three arched niches, warm light (lantern-lit at
 *     night). A scrapbook drops into the middle niche, and its cover swings open: on the
 *     left, the particulars, a taped photo and a seal; on the right, a note (the bio) and
 *     a page of collected stamps, which press in one by one.
 *  Music: a slow alap in Raag Yaman over a tanpura (src/lib/raga.ts) fades in while the
 *  qila is on screen, with a switch to turn it off.
 *
 * Motion: GSAP ScrollTrigger, scrubbed, transforms, opacity and clip-path only. With
 * reduced motion there are no pins: the gate is still, and the book is shown open. On
 * phones the gate walk is shorter, and the book's pages stack instead of opening as a
 * spread. The book's text is always in the page for screen readers; only decoration is
 * animated. Until a real photo is supplied, the portrait is an honest dashed frame. */
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';
import { about, experience } from '../content';
import { useMotionOff } from '../lib/motion';
import { initialWant, initWant, onMusic, setAudible, setup, setWanted, state, unlock } from '../lib/raga';
import { Ph, SecLabel } from './bits';

/* ----------------------------- the gate ----------------------------- */
function Gate() {
  const merlons = (x0: number, x1: number, y: number, w = 18, gap = 30) =>
    Array.from({ length: Math.floor((x1 - x0) / gap) + 1 }, (_, i) => <rect key={i} x={x0 + i * gap} y={y} width={w} height={20} />);
  const chhatri = (cx: number, by: number, s: number) => (
    <g transform={`translate(${cx} ${by}) scale(${s})`} className="qg__chhatri">
      <rect x={-46} y={-14} width={92} height={14} className="qg__lit" />
      <rect x={-50} y={-18} width={100} height={6} className="qg__marble" />
      {[-38, -14, 10, 34].map(x => <rect key={x} x={x} y={-58} width={6} height={40} className="qg__lit" />)}
      <rect x={-48} y={-64} width={96} height={8} className="qg__marble" />
      <path d="M-44,-64 C-44,-104 -16,-122 0,-126 C16,-122 44,-104 44,-64 Z" className="qg__lit" />
      <path d="M-44,-64 C-44,-104 -16,-122 0,-126 C16,-122 44,-104 44,-64" className="qg__line" />
      <line x1={0} y1={-126} x2={0} y2={-146} className="qg__line" /><circle cx={0} cy={-148} r={4} className="qg__marble" />
    </g>
  );
  const star = (cx: number, cy: number) => (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r={22} className="qg__deep" /><circle r={22} className="qg__line" />
      <path d="M0,-15 L13,7.5 L-13,7.5 Z M0,15 L13,-7.5 L-13,-7.5 Z" className="qg__marble" />
    </g>
  );
  return (
    <svg className="qg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <pattern id="qg-rubble" width="46" height="26" patternUnits="userSpaceOnUse">
          <path d="M0 13h46M0 26h46M12 0v13M34 13v13" className="qg__joint" />
          <path d="M22 2h9M4 17h7M38 4h5" className="qg__joint" />
        </pattern>
        <radialGradient id="qg-lamp" cx="50%" cy="85%" r="60%">
          <stop offset="0" stopColor="#FFC27A" stopOpacity=".95" /><stop offset=".5" stopColor="#E8762F" stopOpacity=".45" /><stop offset="1" stopColor="#E8762F" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform="translate(800 790) scale(.8) translate(-800 -790)">
      {/* curtain walls running off either side */}
      <path d="M-420,505 H330 V790 H-420 Z M1270,505 H2020 V790 H1270 Z" className="qg__shade" />
      <path d="M-420,505 H330 V790 H-420 Z M1270,505 H2020 V790 H1270 Z" fill="url(#qg-rubble)" />
      <g className="qg__shade">{merlons(-410, 320, 486)}{merlons(1272, 2010, 486)}</g>
      <path d="M-420,560 H330 M1270,560 H2020" className="qg__band" />

      {/* bastions, tapering as they rise */}
      <path d="M300,790 L335,360 L605,360 L620,790 Z M980,790 L995,360 L1265,360 L1300,790 Z" className="qg__lit" />
      <path d="M300,790 L335,360 L605,360 L620,790 Z M980,790 L995,360 L1265,360 L1300,790 Z" fill="url(#qg-rubble)" />
      <path d="M300,790 L335,360 L372,360 L345,790 Z M1255,790 L1228,360 L1265,360 L1300,790 Z" className="qg__shade" />
      <g className="qg__lit">{merlons(335, 590, 340)}{merlons(995, 1250, 340)}</g>
      <path d="M331,420 H608 M318,600 H613 M992,420 H1269 M987,600 H1284" className="qg__band" />
      <g className="qg__deep">
        {[400, 470, 540].map(x => <rect key={x} x={x} y={470} width={8} height={30} rx={4} />)}
        {[1060, 1130, 1200].map(x => <rect key={x} x={x} y={470} width={8} height={30} rx={4} />)}
        {[420, 520].map(x => <rect key={x} x={x} y={660} width={8} height={30} rx={4} />)}
        {[1080, 1180].map(x => <rect key={x} x={x} y={660} width={8} height={30} rx={4} />)}
      </g>

      {/* the gate block */}
      <rect x={600} y={255} width={400} height={535} className="qg__lit" />
      <rect x={600} y={255} width={400} height={535} fill="url(#qg-rubble)" opacity=".55" />
      <g className="qg__lit">{merlons(604, 990, 236, 20, 32)}</g>
      <rect x={616} y={278} width={368} height={512} className="qg__frame" />
      <g className="qg__marble">{Array.from({ length: 11 }, (_, i) => <rect key={i} x={636 + i * 32} y={286} width={12} height={12} transform={`rotate(45 ${642 + i * 32} 292)`} />)}</g>
      {/* the iwan: a tall pointed arch, with a small door at its foot */}
      <path d="M668,790 L668,500 C668,415 740,352 800,324 C860,352 932,415 932,500 L932,790 Z" className="qg__deep" />
      <path d="M668,790 L668,500 C668,415 740,352 800,324 C860,352 932,415 932,500 L932,790" className="qg__arch" />
      <path d="M690,790 L690,505 C690,430 752,374 800,350 C848,374 910,430 910,505 L910,790" className="qg__line" />
      {star(708, 350)}{star(892, 350)}
      {/* jharokha over the door */}
      <path d="M766,520 V470 C766,452 786,440 800,436 C814,440 834,452 834,470 V520 Z" className="qg__shade" />
      <path d="M766,520 V470 C766,452 786,440 800,436 C814,440 834,452 834,470 V520 H758 V528 H842 V520" className="qg__line" />
      <path d="M742,790 L742,648 C742,606 772,580 800,568 C828,580 858,606 858,648 L858,790 Z" className="qg__door" />
      <path d="M742,790 L742,648 C742,606 772,580 800,568 C828,580 858,606 858,648 L858,790" className="qg__arch" />
      <rect x={742} y={570} width={116} height={220} fill="url(#qg-lamp)" className="qg__glow" />

      {chhatri(800, 236, 1)}{chhatri(470, 340, 0.72)}{chhatri(1130, 340, 0.72)}
      </g>

      {/* the ground and the path to the door */}
      <path d="M-40,790 H1640 V900 H-40 Z" className="qg__grass" />
      <path d="M753,790 H847 L1010,900 H590 Z" className="qg__path" />
      <path d="M-40,790 H1640" className="qg__line" opacity=".5" />
      {/* night falls over the stone (the sky itself comes from the page's sky) */}
      <rect x={-40} y={200} width={1680} height={700} className="qg__night" />
      <g transform="translate(800 790) scale(.8) translate(-800 -790)"><rect x={742} y={570} width={116} height={220} fill="url(#qg-lamp)" className="qg__glow qg__glow--top" /></g>
    </svg>
  );
}

/* ----------------------------- the inner wall ----------------------------- */
function Wall() {
  const niche = (x0: number, x1: number, top: number) => {
    const m = (x0 + x1) / 2, w = x1 - x0, spring = top + w * 0.42;
    return `M${x0},900 L${x0},${spring} C${x0},${spring - w * 0.28} ${m - w * 0.28},${top + w * 0.06} ${m},${top} C${m + w * 0.28},${top + w * 0.06} ${x1},${spring - w * 0.28} ${x1},${spring} L${x1},900`;
  };
  return (
    <svg className="qw" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id="qw-ashlar" width="120" height="56" patternUnits="userSpaceOnUse">
          <path d="M0 0.5H120M0 28.5H120M0.5 0V28M60.5 28V56" className="qw__joint" />
        </pattern>
        <radialGradient id="qw-light" cx="50%" cy="46%" r="55%">
          <stop offset="0" stopColor="#FFB677" stopOpacity=".55" /><stop offset="1" stopColor="#FFB677" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="qw-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1C0C07" stopOpacity=".85" /><stop offset=".28" stopColor="#1C0C07" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" className="qw__stone" />
      <rect width="1600" height="900" fill="url(#qw-ashlar)" />
      {[[110, 430, 250], [1170, 1490, 250]].map(([a, b, t], i) => (
        <g key={i}><path d={niche(a, b, t) + ' Z'} className="qw__niche" /><path d={niche(a, b, t)} className="qw__arch" /><path d={niche(a + 22, b - 22, t + 26)} className="qw__line" /></g>
      ))}
      <path d={niche(420, 1180, 70) + ' Z'} className="qw__niche qw__niche--main" />
      <path d={niche(420, 1180, 70)} className="qw__arch" />
      <path d={niche(450, 1150, 104)} className="qw__line" />
      <path d="M0,842 H1600 V900 H0 Z" className="qw__floor" />
      <rect width="1600" height="900" fill="url(#qw-light)" className="qw__warm" />
      <rect width="1600" height="900" className="qw__night" />
      <rect width="1600" height="900" fill="url(#qw-light)" className="qw__lantern" />
      <rect width="1600" height="900" fill="url(#qw-fade)" />
    </svg>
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
          <li key={s.label} className={`stamp stamp--${i % 5}`} style={{ ['--r' as string]: `${[-4, 3, -2, 5, 2, -5, 4, -3][i % 8]}deg` }}>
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
            <span className="book__title">{b.coverTitle}</span>
            <span className="book__name">{b.coverName}</span>
            <span className="book__medal" />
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

export default function About() {
  const off = useMotionOff();
  const ref = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const wide = useWide();
  const stage = wide && !off;   // one pinned stage (desktop, with motion); else the wall follows the gate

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
    const cover = (on: boolean) => document.documentElement.toggleAttribute('data-sky-covered', on);
    // phones (and reduced motion): the wall is its own block after the gate
    const wallTrig = !stage ? ScrollTrigger.create({ trigger: q('.qwall')[0], start: 'top top', end: 'bottom bottom', onToggle: self => cover(self.isActive) }) : null;
    if (off) {
      return () => { wallTrig?.kill(); cover(false); };
    }
    if (wide) {
      // one pinned stage: the gate grows towards the door, the doorway opens onto the wall,
      // the book drops into the niche, its cover swings open, the stamps press in
      const tl = gsap.timeline({
        scrollTrigger: { trigger: q('.qgate')[0], start: 'top top', end: '+=420%', pin: true, scrub: 0.6, anticipatePin: 1,
          onUpdate: self => cover(self.progress > 0.42 && self.progress < 0.995), onLeave: () => cover(false), onLeaveBack: () => cover(false) },
        defaults: { ease: 'none' },
      });
      tl.to(q('.qgate__head, .qgate__foot'), { autoAlpha: 0, yPercent: -30, duration: 0.07, ease: 'power1.in' }, 0)
        .fromTo(q('.qg')[0], { scale: 1 }, { scale: 3.2, ease: 'power2.in', duration: 0.4, transformOrigin: '50% 87.8%' }, 0)
        .fromTo(q('.qgate__reveal')[0], { clipPath: 'circle(0% at 50% 87.8%)' }, { clipPath: 'circle(150% at 50% 87.8%)', ease: 'power2.in', duration: 0.18 }, 0.25)
        .fromTo(q('.qw')[0], { scale: 1.18 }, { scale: 1, duration: 0.3, ease: 'power2.out' }, 0.3)
        .fromTo(q('.book')[0], { yPercent: -130, rotation: -8, xPercent: -25 }, { yPercent: 0, rotation: -1.5, ease: 'power2.out', duration: 0.14 }, 0.44)
        .fromTo(q('.book__cover')[0], { rotationY: 0 }, { rotationY: -180, ease: 'power2.inOut', duration: 0.18 }, 0.6)
        .to(q('.book')[0], { xPercent: 0, rotation: 0, ease: 'power2.inOut', duration: 0.18 }, 0.6)
        .fromTo(q('.stamp'), { scale: 1.5, opacity: 0 }, { scale: 1, opacity: 1, ease: 'back.out(2)', duration: 0.04, stagger: 0.016 }, 0.79)
        .fromTo(q('.pg__seal')[0], { scale: 1.8, opacity: 0, rotation: -30 }, { scale: 1, opacity: 1, rotation: -12, ease: 'back.out(2)', duration: 0.05 }, 0.82)
        .to({}, { duration: 0.08 });   // hold the open book a moment
    } else {
      // phones: a shorter walk in, then the wall scrolls up with the pages stacked on it
      gsap.timeline({ scrollTrigger: { trigger: q('.qgate')[0], start: 'top top', end: '+=120%', pin: true, scrub: 0.6 } })
        .to(q('.qgate__head, .qgate__foot'), { autoAlpha: 0, yPercent: -30, duration: 0.2 }, 0)
        .fromTo(q('.qg')[0], { scale: 1 }, { scale: 3.2, ease: 'power2.in', duration: 1, transformOrigin: '50% 87.8%' }, 0)
        .fromTo(q('.qgate__reveal')[0], { clipPath: 'circle(0% at 50% 87.8%)' }, { clipPath: 'circle(150% at 50% 87.8%)', ease: 'power2.in', duration: 0.45 }, 0.55);
      gsap.fromTo(q('.book__front')[0], { rotationX: 0, opacity: 1 }, { rotationX: -100, opacity: 0, ease: 'power2.in', scrollTrigger: { trigger: q('.book')[0], start: 'top 75%', end: 'top 30%', scrub: 0.6 } });
      gsap.utils.toArray<HTMLElement>(q('.pg')).forEach(p => gsap.from(p, { y: 60, rotation: 3, ease: 'power2.out', scrollTrigger: { trigger: p, start: 'top 95%', end: 'top 55%', scrub: 0.6 } }));
    }
    return () => { wallTrig?.kill(); cover(false); };
  }, { scope: ref, dependencies: [off, wide, stage], revertOnUpdate: true });

  return (
    <section className={`about${off ? ' is-still' : ''}`} id="about" aria-labelledby="about-title" ref={ref}>
      <div className="qila-run">
        <div className="qgate">
          <div className="qgate__head wrap">
            <SecLabel n="02">{about.label}</SecLabel>
            <h2 className="qgate__title" id="about-title">{about.hello[0]} {about.hello[1]}</h2>
          </div>
          <Gate />
          <div className="qgate__foot wrap"><span>{about.place}</span><span>{about.gateHint}</span></div>
          {/* desktop: the wall and the book are inside the pinned gate stage, revealed through the doorway;
              phones: the doorway opens onto the passage's dark, and the wall follows below */}
          <div className="qgate__reveal">
            {stage ? <><Wall /><div className="qwall__stage"><Book /></div></> : <div className="qgate__dark" aria-hidden="true" />}
          </div>
        </div>
        {!stage && (
          <div className="qwall">
            <Wall />
            <div className="qwall__stage"><Book /></div>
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

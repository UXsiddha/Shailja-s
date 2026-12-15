import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight, Palette, Cpu, Music, Camera, Plane, Coffee, Sparkles, type LucideIcon } from 'lucide-react';
import { aboutPage, isPlaceholder } from '../content';
import { Reveal } from '../ui/Chrome';
import { Words } from '../ui/Text';
import { goTo } from '../lib/nav';
import { store } from '../lib/store';
import { sfx } from '../lib/sound';
import { motionTokens } from '../lib/tokens';

/* About page — personal storytelling. A refined scrapbook on an editorial grid:
 * the opening is Shailja's notebook (the same one on the desk), opened. */

const ph = (s: string) => (isPlaceholder(s) ? 'ph' : '');
const icons: Record<string, LucideIcon> = { Design: Palette, Technology: Cpu, Music, Photography: Camera, Travel: Plane, Coffee, 'Art & inspiration': Sparkles };

function PhotoSlot({ src, alt, label }: { src: string; alt: string; label: string }) {
  return src ? <img src={src} alt={alt} loading="lazy" /> : <div className="ph-img" role="img" aria-label={`${alt} (placeholder)`}><span className="ph">{label}</span></div>;
}

/* 01 — the notebook spread */
function Intro() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const yP = useTransform(scrollYProgress, [0, 1], [0, 80]);
  return (
    <section ref={ref} className="ap-intro" aria-labelledby="ap-title">
      <div className="wrap">
        <motion.div className="binder" initial={{ opacity: 0, y: 30, rotate: -0.6 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={motionTokens.tween.enter}>
          <div className="binder__page binder__page--l">
            <p className="eyebrow mono">About · 01</p>
            <h1 id="ap-title" className="ap-title"><Words text={aboutPage.heading} inView={false} delay={0.2} /></h1>
            <p className="ap-intro__text">{aboutPage.intro}</p>
            <p className="hand ap-note">dummy copy — make it yours</p>
          </div>
          <span className="binder__rings" aria-hidden="true">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span>
          <div className="binder__page binder__page--r">
            <motion.figure className="ap-portrait" style={{ y: yP }}>
              <span className="tape" aria-hidden="true" />
              <PhotoSlot src={aboutPage.portrait.src} alt={aboutPage.portrait.alt} label="[portrait — to supply]" />
            </motion.figure>
            <span className={`hand ap-ann ap-ann--1 ${ph(aboutPage.annotations[0])}`}>{aboutPage.annotations[0]}</span>
            <span className={`hand ap-ann ap-ann--2 ${ph(aboutPage.annotations[1])}`}>{aboutPage.annotations[1]}</span>
            <svg className="ap-arrow" viewBox="0 0 120 70" aria-hidden="true"><path d="M8 10C40 8 76 20 98 52" /><path d="M86 52l12 2 2-14" /></svg>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* 02 — things I love: image-led, asymmetric tiles */
function Loves() {
  const L = aboutPage.loves;
  return (
    <section className="ap-loves" aria-labelledby="ap-loves">
      <div className="wrap">
        <header className="ap-head">
          <p className="eyebrow mono">02</p>
          <h2 id="ap-loves" className="display"><Words text={L.heading} /></h2>
          <p className="mono ap-head__note">{L.note}</p>
        </header>
        <ul className="loves">
          {L.items.map((it, i) => {
            const Icon = icons[it.title] ?? Sparkles;
            return (
              <Reveal as="li" key={it.title} delay={(i % 3) * 0.05} className={`love love--${i}`}>
                <figure className={`love__img love__img--${it.tone}`}>
                  {it.image ? <img src={it.image} alt="" loading="lazy" /> : <><Icon className="love__icon" strokeWidth={1.25} aria-hidden="true" /><span className="love__ph mono">image — to supply</span></>}
                </figure>
                <h3 className="love__title">{it.title}</h3>
                <p className={`love__body ${ph(it.body)}`}>{it.body}</p>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* 03 — beyond the pixels: an organic collage on a strict grid */
function Gallery() {
  const G = aboutPage.gallery;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const ys = [useTransform(scrollYProgress, [0, 1], [40, -40]), useTransform(scrollYProgress, [0, 1], [90, -70]), useTransform(scrollYProgress, [0, 1], [20, -100])];
  return (
    <section ref={ref} className="ap-gallery" aria-labelledby="ap-gal">
      <div className="wrap">
        <header className="ap-head ap-head--center">
          <p className="eyebrow mono">03</p>
          <h2 id="ap-gal" className="display"><Words text={G.heading} /></h2>
        </header>
        <div className="collage">
          {G.items.map((g, i) => (
            <motion.figure key={i} className={`snap snap--${i}`} style={{ y: ys[i % 3] }} whileHover={{ rotate: 0, zIndex: 5 }} transition={motionTokens.tween.base}>
              <PhotoSlot src={g.image} alt={g.caption} label="[photo]" />
              <figcaption className={`hand ${ph(g.caption)}`}>{g.caption}</figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 04 — philosophy */
function Philosophy() {
  return (
    <section className="ap-philo" aria-label="Design philosophy">
      <div className="wrap">
        <p className="eyebrow mono">04 · My design philosophy</p>
        <blockquote className="ap-philo__q"><Words text={aboutPage.philosophy} stagger={0.03} /></blockquote>
        <p className="hand ap-note">placeholder statement</p>
      </div>
    </section>
  );
}

/* 05 — small facts: flip a label to read it */
function Facts() {
  const D = aboutPage.details;
  const [open, setOpen] = useState<number[]>([]);
  return (
    <section className="ap-facts" aria-labelledby="ap-facts">
      <div className="wrap">
        <header className="ap-head">
          <p className="eyebrow mono">05</p>
          <h2 id="ap-facts" className="display"><Words text={D.heading} /></h2>
          <p className="hand ap-note">tap a label ↓</p>
        </header>
        <ul className="facts">
          {D.items.map((f, i) => {
            const on = open.includes(i);
            return (
              <li key={f.label} className={`fact fact--${i}`}>
                <button className={`fact__card${on ? ' is-flipped' : ''}`} aria-pressed={on} onClick={() => { sfx('pop'); setOpen(o => (o.includes(i) ? o.filter(x => x !== i) : [...o, i])); }}>
                  <span className="fact__front"><span className="mono">{String(i + 1).padStart(2, '0')}</span>{f.label}</span>
                  <span className="fact__back"><span className={`hand ${ph(f.value)}`}>{f.value}</span></span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* 06 — closing */
function Closing() {
  return (
    <section className="ap-close" aria-label="Closing">
      <div className="wrap">
        <h2 className="ap-close__t"><Words text={aboutPage.closing} /></h2>
        <div className="ap-close__cta">
          <button className="btn btn--dark btn--lg" onClick={() => goTo('journey')}>Continue to my experience <ArrowRight size={16} /></button>
          <button className="btn btn--lg" onClick={() => goTo('work')}>Back to the work</button>
        </div>
      </div>
    </section>
  );
}

export default function AboutPage() {
  useEffect(() => { document.title = 'About — Shailja Sharma'; store.set({ chapter: 'about' }); return () => { document.title = 'Shailja Sharma — Product Designer'; }; }, []);
  return (
    <main className="about-page" id="main">
      <Intro />
      <Loves />
      <Gallery />
      <Philosophy />
      <Facts />
      <Closing />
    </main>
  );
}

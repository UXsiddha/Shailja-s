import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { Project } from '../content';
import { Ph, Reveal } from '../ui/Chrome';
import { Spring, prefersReducedMotion } from '../lib/spring';
import { motionTokens } from '../lib/tokens';

/* Hover depth on a preview: independent X/Y springs (+ a hover spring that slowly
 * scrolls the main screenshot inside its frame). Interruptible, critically damped. */
function useStageMotion<T extends HTMLElement>(scrollDepth: number, scrollResponse: number) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const stage = ref.current;
    if (!stage || prefersReducedMotion() || !matchMedia('(hover: hover)').matches) return;
    const layers = [...stage.querySelectorAll<HTMLElement>('[data-depth]')].map(el => ({ el, d: +(el.dataset.depth || 1) }));
    const scroller = stage.querySelector<HTMLElement>('[data-scroll]');
    const [r, z] = motionTokens.feel.hover;
    const tx = new Spring(0, r, z), ty = new Spring(0, r, z), hov = new Spring(0, 0.4, 1), sc = new Spring(0, scrollResponse, 1);
    let raf = 0, last = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.064, (now - last) / 1000 || 1 / 60); last = now;
      const moving = [tx.step(dt), ty.step(dt), hov.step(dt), sc.step(dt)].some(Boolean);
      layers.forEach(({ el, d }) => { el.style.translate = `${(tx.value * d * 5).toFixed(2)}px ${(-ty.value * d * 5 - hov.value * d * 2).toFixed(2)}px`; /* a few px at most */ });
      if (scroller) scroller.style.transform = `translate3d(0, ${(-sc.value * scrollDepth * 100).toFixed(3)}%, 0)`;
      raf = moving ? requestAnimationFrame(frame) : 0;
    };
    const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
    const enter = () => { hov.set(1); sc.set(1); kick(); };
    const move = (e: PointerEvent) => { const b = stage.getBoundingClientRect(); tx.set((e.clientX - b.left) / b.width - 0.5); ty.set(-((e.clientY - b.top) / b.height - 0.5)); kick(); };
    const leave = () => { tx.set(0); ty.set(0); hov.set(0); sc.set(0); kick(); };
    stage.addEventListener('pointerenter', enter); stage.addEventListener('pointermove', move); stage.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(raf); stage.removeEventListener('pointerenter', enter); stage.removeEventListener('pointermove', move); stage.removeEventListener('pointerleave', leave); };
  }, [scrollDepth, scrollResponse]);
  return ref;
}

/* image reveal: a clip that opens as it enters */
const reveal = {
  initial: { clipPath: 'inset(16% 0% 0% 0% round 20px)', opacity: 0.4 },
  whileInView: { clipPath: 'inset(0% 0% 0% 0% round 20px)', opacity: 1 },
  viewport: { once: true, margin: '0px 0px -10% 0px' },
  transition: { ...motionTokens.tween.enter, duration: 0.9 },
};

export function Tag({ children }: { children: string }) {
  return <span className="tag"><span className="tag__dot" aria-hidden="true" />{children}</span>;
}
function MetaRow({ items }: { items: { label: string; value: string }[] }) {
  return <dl className="metarow">{items.map(m => <div key={m.label}><dt className="mono">{m.label}</dt><Ph as="dd">{m.value}</Ph></div>)}</dl>;
}
function Cta({ p, tone = 'dark' }: { p: Project; tone?: 'dark' | 'light' }) {
  return <a className={`btn ${tone === 'dark' ? 'btn--dark' : 'btn--light'}`} href={p.url} target="_blank" rel="noopener">View case study <ArrowUpRight size={16} /></a>;
}
function Heading({ p }: { p: Project }) {
  return (
    <>
      <Tag>{p.tag}</Tag>
      <h3 id={`${p.id}-title`} className="proj__title"><span className="mono proj__n">{p.index}</span>{p.title}</h3>
      <p className="proj__lede">{p.lede}</p>
      <p className="proj__desc">{p.description}</p>
    </>
  );
}

/* ---------- layout A · gallery: fanned stack + floating real screens ---------- */
function Floater({ src, caption, i, y }: { src: string; caption: string; i: number; y: MotionValue<number> }) {
  return (
    <motion.figure className={`floater floater--${i}`} style={{ y }}>
      <img src={src} alt="" loading="lazy" />
      <figcaption className="floater__cap">{caption}</figcaption>
    </motion.figure>
  );
}
function GalleryShowcase({ p }: { p: Project }) {
  const stage = useStageMotion<HTMLAnchorElement>(0.12, 1.1);
  const box = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: box, offset: ['start end', 'end start'] });
  const ys = [useTransform(scrollYProgress, [0, 1], [80, -80]), useTransform(scrollYProgress, [0, 1], [140, -120]), useTransform(scrollYProgress, [0, 1], [40, -140]), useTransform(scrollYProgress, [0, 1], [110, -60])];
  const [l1, l2] = p.media.layers;
  return (
    <article ref={box} className="proj proj--gallery" id={p.id} aria-labelledby={`${p.id}-title`}>
      <div className="gallery">
        {(p.media.floaters ?? []).slice(0, 4).map((f, i) => <Floater key={f.src} src={f.src} caption={f.caption} i={i} y={ys[i]} />)}
        <a ref={stage} className="stage stage--fan" href={p.url} target="_blank" rel="noopener" data-cursor="Open case study" aria-label={`Open the ${p.title} case study in a new tab`}>
          {l1 && <div className="fan__back fan__back--1" data-depth="0.6" aria-hidden="true"><img src={l1.src} alt="" loading="lazy" /></div>}
          {l2 && <div className="fan__back fan__back--2" data-depth="0.8" aria-hidden="true"><img src={l2.src} alt="" loading="lazy" /></div>}
          <motion.div className="fan__front" data-depth="1.2" {...reveal}>
            <div className="fan__bar"><i /><i /><i /><span>{p.title}</span></div>
            <div className="fan__view"><img data-scroll src={p.media.main.src} alt={p.media.main.alt} loading="lazy" /></div>
          </motion.div>
        </a>
      </div>
      <div className="proj__body proj__body--gallery">
        <Reveal className="proj__head"><Heading p={p} />{p.context && <p className="proj__context">{p.context}</p>}</Reveal>
        <Reveal className="proj__side" delay={0.08}>
          <MetaRow items={p.meta} />
          <Cta p={p} />
        </Reveal>
      </div>
      {p.highlights && (
        <Reveal as="div" className="highlights">
          <ol aria-label="Design decisions">{p.highlights.map(d => <li key={d.code}><span className="mono">{d.code}</span><b>{d.title}</b><span>{d.body}</span></li>)}</ol>
        </Reveal>
      )}
      {p.numbers && (
        <Reveal className="numbers">
          {p.numbers.map(n => <div className="numbers__item" key={n.who}><p className="numbers__fig">{n.figure}<small>{n.unit}</small></p><p><b>{n.who}</b> · {n.text}</p></div>)}
          {p.numbersNote && <p className="numbers__note">{p.numbersNote}</p>}
        </Reveal>
      )}
    </article>
  );
}

/* ---------- layout B · split: charcoal panel, phone cluster ---------- */
function SplitShowcase({ p }: { p: Project }) {
  const stage = useStageMotion<HTMLAnchorElement>(0.62, 2.6);
  const [a, b] = p.media.layers;
  return (
    <article className="proj proj--split" id={p.id} aria-labelledby={`${p.id}-title`}>
      <div className="panel-dark">
        <div className="split__text">
          <Reveal><Heading p={p} /></Reveal>
          {p.chips && <Reveal><ul className="questions" aria-label="What members need to know">{p.chips.map((q, i) => <li key={q}><span className="mono">0{i + 1}</span>{q}</li>)}</ul></Reveal>}
          <Reveal><MetaRow items={p.meta} /></Reveal>
          {p.considerations && <Reveal><p className="split__consider"><span className="mono">Design considerations</span>{p.considerations.join(' · ')}</p></Reveal>}
          {p.impact && <Reveal><p className="split__impact"><b>Impact:</b> {p.impact}</p></Reveal>}
          <Reveal><Cta p={p} tone="light" /></Reveal>
        </div>
        <a ref={stage} className="stage stage--phones" href={p.url} target="_blank" rel="noopener" data-cursor="Open case study" aria-label={`Open the ${p.title} case study in a new tab`}>
          {a && <figure className="phone phone--a" data-depth="1.6"><div className="phone__screen"><img src={a.src} alt={a.alt} loading="lazy" /></div></figure>}
          <figure className="phone phone--main" data-depth="1"><div className="phone__screen"><img data-scroll src={p.media.main.src} alt={p.media.main.alt} loading="lazy" /></div></figure>
          {b && <figure className="phone phone--b" data-depth="2.4"><div className="phone__screen"><img src={b.src} alt={b.alt} loading="lazy" /></div></figure>}
        </a>
      </div>
    </article>
  );
}

export default function ProjectShowcase({ project }: { project: Project }) {
  return project.layout === 'gallery' ? <GalleryShowcase p={project} /> : <SplitShowcase p={project} />;
}

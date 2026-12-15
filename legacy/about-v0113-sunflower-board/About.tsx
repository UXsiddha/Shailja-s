/* About (its own page, /about): you land in a sunflower field.
 *
 * The moment the page opens, the camera settles down among the flowers (Field.tsx), two towers of
 * Purana Qila's gate gather up out of the field in particles on either side, and a board rises out
 * of the middle of the field, the flowers bending away as it comes. On the board: the "about me" in
 * a serif, a few words highlighted, and stickers scattered around it (after lunatemplate's About).
 *
 *  - hover a highlighted word and its sticker lifts and wiggles; hover a sticker and its word lights;
 *  - stickers can be dragged anywhere on the board (pointer and touch; the page still scrolls
 *    everywhere else); they bob gently on their own;
 *  - left alone, the highlight walks through the words every few seconds; any pointer movement
 *    over the board pauses it.
 *
 * Copy: content.ts → about. Motion: one GSAP timeline on arrival; transforms, opacity and clip only.
 * Motion off: the field holds still, the towers and board are simply there, nothing bobs or cycles
 * (dragging still works: it's yours). */
import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import { about, site } from '../content';
import { goTo, useMotionOff } from '../lib/motion';
import { navigate } from '../lib/route';
import { Ph } from './bits';
import Field, { fieldCtl } from './Field';

const S = about.stickers;
const words = about.text.filter((b): b is { w: string; s: string } => typeof b !== 'string');

/* the stickers: where each sits on the board (desktop % of the board), its tilt, and what it is */
const STICKERS: { id: string; x: number; y: number; r: number; mob?: [number, number] | null; body: React.ReactNode }[] = [
  { id: 'photo', x: 2.5, y: 7, r: -7, mob: [4, 2], body: (
    <figure className="stk-photo">
      <span className="stk-photo__pic">{about.portrait ? <img src={about.portrait} alt={about.portraitAlt} draggable={false} /> : <Ph text={S.photo.empty} />}</span>
      <figcaption>{S.photo.caption}</figcaption>
    </figure>) },
  { id: 'note', x: 77, y: 5, r: 5, mob: [60, 3], body: <p className="stk-note">{S.note}</p> },
  { id: 'badge', x: 79, y: 57, r: -4, mob: null, body: (
    <div className="stk-badge"><i className="stk-badge__clip" /><b>{site.first} {site.last}</b><span>{S.badge.role}</span><span>{S.badge.org}</span></div>) },
  { id: 'step', x: 1, y: 63, r: 6, mob: null, body: (
    <div className="stk-step"><span className="stk-step__a">{S.step.a}</span><svg viewBox="0 0 40 12" aria-hidden="true"><path d="M2 6h32M29 2l5 4-5 4" /></svg><span className="stk-step__b">{S.step.b}</span></div>) },
  { id: 'tools', x: 13, y: 80, r: -3, mob: [3, 84], body: (
    <ul className="stk-tools">{S.tools.map(t => <li key={t}>{t}</li>)}</ul>) },
  { id: 'flower', x: 71, y: 77, r: 12, mob: [70, 82], body: (
    <svg className="stk-flower" viewBox="0 0 120 150" aria-hidden="true">
      <path d="M60 70 C 58 100, 64 120, 58 148" className="stk-flower__stem" />
      <path d="M59 112 C 40 100, 28 104, 22 96 C 38 92, 52 98, 59 110" className="stk-flower__leaf" />
      {Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx="60" cy="40" rx="7" ry="20" transform={`rotate(${i * 22.5} 60 62) translate(0 -2)`} className="stk-flower__petal" />)}
      <circle cx="60" cy="62" r="17" className="stk-flower__disc" />
      <circle cx="60" cy="62" r="17" className="stk-flower__seeds" />
    </svg>) },
  { id: 'stamp', x: 80, y: 33, r: -2, mob: null, body: (
    <div className="stk-stamp">
      <svg viewBox="0 0 60 56" aria-hidden="true"><path d="M6 54V26C6 12 30 4 30 4s24 8 24 22v28M16 54V30c0-8 14-14 14-14s14 6 14 14v24M2 54h56" /></svg>
      <span>{S.stamp}</span>
    </div>) },
];

export default function About() {
  const ref = useRef<HTMLElement>(null);
  const off = useMotionOff();
  const [lit, setLit] = useState<string | null>(null);
  const [ready, setReady] = useState(off);
  const touch = typeof matchMedia !== 'undefined' && matchMedia('(hover: none)').matches;
  const pausedUntil = useRef(0);

  // no cloud sky on this page: the WebGL sky stops and a plain sky stands behind the field
  useEffect(() => {
    const el = document.documentElement;
    el.setAttribute('data-sky-covered', ''); el.classList.add('page-field');
    return () => { el.removeAttribute('data-sky-covered'); el.classList.remove('page-field'); };
  }, []);

  // arrival: land in the field, the towers gather, the board rises out of the middle, the stickers land
  useGSAP(() => {
    const q = gsap.utils.selector(ref.current);
    if (off) {
      fieldCtl.land = 1; fieldCtl.rise = [1, 1]; fieldCtl.part.s = 0; fieldCtl.redraw();
      return;
    }
    fieldCtl.land = 0; fieldCtl.rise = [0, 0]; fieldCtl.part = { x: 0, y: -0.55, s: 0 };
    const board = q('.aboard')[0] as HTMLElement;
    const tl = gsap.timeline({ onComplete: () => setReady(true) });
    tl.to(fieldCtl, { land: 1, duration: 2.6, ease: 'power2.out' }, 0)
      .to(fieldCtl.rise, { 0: 1, duration: 2.8, ease: 'power1.inOut' }, 0.25)
      .to(fieldCtl.rise, { 1: 1, duration: 2.8, ease: 'power1.inOut' }, 0.55)
      // the flowers part where the board will come up, then close behind it
      .to(fieldCtl.part, { s: 1, duration: 0.6, ease: 'power2.out' }, 1.5)
      .to(fieldCtl.part, { s: 0, duration: 1.2, ease: 'power2.inOut' }, 3.1)
      // rising out of the field: it moves up while its bottom stays clipped at the same line, so it
      // seems to come up through the flowers
      .fromTo(board, { yPercent: 70, clipPath: 'inset(0% 0% 70% 0%)' }, { yPercent: 0, clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'power3.out' }, 1.7)
      .fromTo(board, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 1.7)
      .fromTo(q('.aboard__in > *'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out' }, 2.5)
      .fromTo(q('.stk__in'), { scale: 0, rotate: -25 }, { scale: 1, rotate: 0, duration: 0.9, stagger: 0.08, ease: 'back.out(2.2)' }, 2.8)
      .fromTo(q('.af__hint, .af__credit'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 3.6);
    // the board keeps clip-path: clear it so stickers can be dragged past its edge
    tl.set(board, { clearProps: 'clipPath' });
  }, { scope: ref, dependencies: [off], revertOnUpdate: true });

  // left alone, the highlight walks through the words
  useEffect(() => {
    if (off || !ready) return;
    let i = 0;
    const id = window.setInterval(() => {
      if (Date.now() < pausedUntil.current) return;
      setLit(words[i % words.length].s); i++;
    }, 2600);
    return () => clearInterval(id);
  }, [off, ready]);
  const pause = () => { pausedUntil.current = Date.now() + 6000; };

  // dragging: each sticker keeps its own offset; the pointer is captured so it can't slip off
  const drag = useRef<{ el: HTMLElement; id: number; x: number; y: number; ox: number; oy: number } | null>(null);
  const onDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    drag.current = { el, id: e.pointerId, x: e.clientX, y: e.clientY, ox: +(el.dataset.dx || 0), oy: +(el.dataset.dy || 0) };
    el.classList.add('is-drag'); pause();
  };
  const onDrag = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    const dx = d.ox + e.clientX - d.x, dy = d.oy + e.clientY - d.y;
    d.el.dataset.dx = String(dx); d.el.dataset.dy = String(dy);
    d.el.style.translate = `${dx}px ${dy}px`;
  };
  const onUp = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    d.el.classList.remove('is-drag'); drag.current = null;
  };
  // keyboard: arrow keys move a focused sticker
  const onKey = (e: React.KeyboardEvent<HTMLElement>) => {
    const m: Record<string, [number, number]> = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] };
    const v = m[e.key]; if (!v) return;
    e.preventDefault();
    const el = e.currentTarget, dx = +(el.dataset.dx || 0) + v[0], dy = +(el.dataset.dy || 0) + v[1];
    el.dataset.dx = String(dx); el.dataset.dy = String(dy); el.style.translate = `${dx}px ${dy}px`;
  };

  const t = about.towers;
  return (
    <section className={`af${off ? ' is-still' : ''}`} id="about" aria-labelledby="about-title" ref={ref}>
      <Field />
      <div className="af__stage">
        <article className="aboard" aria-labelledby="about-title" onPointerMove={() => pause()}>
          <div className="aboard__in">
            <h1 className="aboard__kicker" id="about-title">{about.kicker}</h1>
            <p className="aboard__text">
              {about.text.map((b, i) => typeof b === 'string' ? <span key={i}>{b}</span> : (
                <em key={i} className={`aboard__w${lit === b.s ? ' is-lit' : ''}`} tabIndex={0}
                  onPointerEnter={() => { pause(); setLit(b.s); }} onFocus={() => { pause(); setLit(b.s); }}>{b.w}</em>
              ))}
            </p>
            <div className="aboard__ctas">
              <a className="oval" href="#contact" onClick={e => goTo(e, '#contact')}>{about.ctas.hello}</a>
              <a className="oval oval--quiet" href="/#work" onClick={e => { e.preventDefault(); navigate('/', '#work'); }}>{about.ctas.work}</a>
            </div>
          </div>
          {STICKERS.map((k, i) => (
            <div key={k.id} className={`stk stk--${k.id}${lit === k.id ? ' is-lit' : ''}${k.mob === null ? ' stk--wide' : ''}`}
              style={{ ['--x' as string]: `${k.x}%`, ['--y' as string]: `${k.y}%`, ['--mx' as string]: `${k.mob?.[0] ?? k.x}%`, ['--my' as string]: `${k.mob?.[1] ?? k.y}%`, ['--r' as string]: `${k.r}deg`, ['--i' as string]: i }}
              tabIndex={0} role="img" aria-label={`Sticker: ${k.id === 'photo' ? S.photo.caption : k.id === 'tools' ? S.tools.join(', ') : k.id === 'badge' ? `${S.badge.role}, ${S.badge.org}` : k.id === 'note' ? S.note : k.id === 'step' ? `${S.step.a}, ${S.step.b}` : k.id === 'stamp' ? S.stamp : 'a pressed sunflower'}. Drag to move.`}
              onPointerDown={onDown} onPointerMove={onDrag} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={onKey}
              onPointerEnter={() => { const w = words.find(x => x.s === k.id); if (w) { pause(); setLit(k.id); } }}>
              <div className="stk__in"><div className="stk__bob">{k.body}</div></div>
            </div>
          ))}
        </article>
        {!off && <p className="af__hint">{touch ? about.hintTouch : about.hint}</p>}
        <p className="af__credit">Towers: Purana Qila gate, photo by <a href={t.page} target="_blank" rel="noopener">{t.by}</a> (<a href={t.licenseUrl} target="_blank" rel="noopener">{t.license}</a>; {t.changed}).</p>
      </div>
    </section>
  );
}

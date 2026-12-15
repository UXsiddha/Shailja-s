/* The board on the qila wall (after lunatemplate's About): grid paper, the "about me" in a serif with
 * a few words highlighted, and stickers scattered around it.
 *
 *  - hover (or focus) a highlighted word and its sticker lifts and wiggles; hover a sticker and its
 *    word lights;
 *  - stickers can be dragged anywhere (pointer and touch; the page still scrolls everywhere else) or
 *    moved with the arrow keys; they bob gently on their own;
 *  - left alone, the highlight walks through the words every few seconds while the board is on
 *    screen; any pointer movement over the board pauses it.
 *
 * Its arrival (rising onto the wall, the stickers landing) is part of the walk in About.tsx.
 * Copy: content.ts → about.board. Motion off: nothing bobs or cycles; dragging still works. */
import { useEffect, useRef, useState } from 'react';
import { about, site } from '../content';
import { goTo } from '../lib/motion';
import { navigate } from '../lib/route';
import { Ph } from './bits';

const B = about.board, S = B.stickers;
const words = B.text.filter((b): b is { w: string; s: string } => typeof b !== 'string');
const label: Record<string, string> = {
  photo: S.photo.caption, note: S.note, badge: `${S.badge.role}, ${S.badge.org}`, step: `${S.step.a}, ${S.step.b}`,
  tools: S.tools.join(', '), flower: 'a pressed sunflower', stamp: S.stamp,
};

/* where each sticker sits on the board (% of the board), its tilt, and what it is; wide: left out on phones */
const STICKERS: { id: string; x: number; y: number; r: number; wide?: boolean; body: React.ReactNode }[] = [
  { id: 'photo', x: 2.5, y: 7, r: -7, body: (
    <figure className="stk-photo">
      <span className="stk-photo__pic">{about.portrait ? <img src={about.portrait} alt={about.portraitAlt} draggable={false} /> : <Ph text={S.photo.empty} />}</span>
      <figcaption>{S.photo.caption}</figcaption>
    </figure>) },
  { id: 'note', x: 77, y: 5, r: 5, body: <p className="stk-note">{S.note}</p> },
  { id: 'stamp', x: 80, y: 36, r: -2, wide: true, body: (
    <div className="stk-stamp">
      <svg viewBox="0 0 60 56" aria-hidden="true"><path d="M6 54V26C6 12 30 4 30 4s24 8 24 22v28M16 54V30c0-8 14-14 14-14s14 6 14 14v24M2 54h56" /></svg>
      <span>{S.stamp}</span>
    </div>) },
  { id: 'badge', x: 79, y: 60, r: -4, wide: true, body: (
    <div className="stk-badge"><i className="stk-badge__clip" /><b>{site.first} {site.last}</b><span>{S.badge.role}</span><span>{S.badge.org}</span></div>) },
  { id: 'step', x: 1, y: 63, r: 6, wide: true, body: (
    <div className="stk-step"><span className="stk-step__a">{S.step.a}</span><svg viewBox="0 0 40 12" aria-hidden="true"><path d="M2 6h32M29 2l5 4-5 4" /></svg><span className="stk-step__b">{S.step.b}</span></div>) },
  { id: 'tools', x: 13, y: 80, r: -3, body: <ul className="stk-tools">{S.tools.map(t => <li key={t}>{t}</li>)}</ul> },
  { id: 'flower', x: 70, y: 76, r: 12, body: (
    <svg className="stk-flower" viewBox="0 0 120 150" aria-hidden="true">
      <path d="M60 70 C 58 100, 64 120, 58 148" className="stk-flower__stem" />
      <path d="M59 112 C 40 100, 28 104, 22 96 C 38 92, 52 98, 59 110" className="stk-flower__leaf" />
      {Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx="60" cy="40" rx="7" ry="20" transform={`rotate(${i * 22.5} 60 62) translate(0 -2)`} className="stk-flower__petal" />)}
      <circle cx="60" cy="62" r="17" className="stk-flower__disc" />
      <circle cx="60" cy="62" r="17" className="stk-flower__seeds" />
    </svg>) },
];

export default function Board({ off }: { off: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [lit, setLit] = useState<string | null>(null);
  const pausedUntil = useRef(0);
  const pause = () => { pausedUntil.current = Date.now() + 6000; };

  // left alone (and on screen), the highlight walks through the words
  useEffect(() => {
    if (off) return;
    let seen = false, i = 0;
    const io = new IntersectionObserver(([e]) => { seen = e.intersectionRatio > 0.6; }, { threshold: [0, 0.6, 1] });
    io.observe(ref.current!);
    const id = window.setInterval(() => {
      if (!seen || Date.now() < pausedUntil.current || getComputedStyle(ref.current!).visibility === 'hidden') return;
      setLit(words[i % words.length].s); i++;
    }, 2600);
    return () => { clearInterval(id); io.disconnect(); };
  }, [off]);

  // dragging: each sticker keeps its own offset; the pointer is captured so it can't slip off
  const drag = useRef<{ el: HTMLElement; id: number; x: number; y: number; ox: number; oy: number } | null>(null);
  const place = (el: HTMLElement, dx: number, dy: number) => { el.dataset.dx = String(dx); el.dataset.dy = String(dy); el.style.translate = `${dx}px ${dy}px`; };
  const onDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.button !== 0) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    drag.current = { el, id: e.pointerId, x: e.clientX, y: e.clientY, ox: +(el.dataset.dx || 0), oy: +(el.dataset.dy || 0) };
    el.classList.add('is-drag'); pause();
  };
  const onDrag = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    place(d.el, d.ox + e.clientX - d.x, d.oy + e.clientY - d.y);
  };
  const onUp = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current; if (!d || d.id !== e.pointerId) return;
    d.el.classList.remove('is-drag'); drag.current = null;
  };
  const onKey = (e: React.KeyboardEvent<HTMLElement>) => {
    const v = ({ ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] } as Record<string, number[]>)[e.key];
    if (!v) return;
    e.preventDefault();
    const el = e.currentTarget; place(el, +(el.dataset.dx || 0) + v[0], +(el.dataset.dy || 0) + v[1]);
  };

  return (
    <article className="aboard" aria-label={B.kicker} ref={ref} onPointerMove={pause}>
      <div className="aboard__in">
        <h3 className="aboard__kicker">{B.kicker}</h3>
        <p className="aboard__text">
          {B.text.map((b, i) => typeof b === 'string' ? <span key={i}>{b}</span> : (
            <em key={i} className={`aboard__w${lit === b.s ? ' is-lit' : ''}`} tabIndex={0}
              onPointerEnter={() => { pause(); setLit(b.s); }} onFocus={() => { pause(); setLit(b.s); }}>{b.w}</em>
          ))}
        </p>
        <div className="aboard__ctas">
          <a className="oval" href="#contact" onClick={e => goTo(e, '#contact')}>{B.ctas.hello}</a>
          <a className="oval oval--quiet" href="/#work" onClick={e => { e.preventDefault(); navigate('/', '#work'); }}>{B.ctas.work}</a>
        </div>
      </div>
      {STICKERS.map((k, i) => (
        <div key={k.id} className={`stk stk--${k.id}${lit === k.id ? ' is-lit' : ''}${k.wide ? ' stk--wide' : ''}`}
          style={{ ['--x' as string]: `${k.x}%`, ['--y' as string]: `${k.y}%`, ['--r' as string]: `${k.r}deg`, ['--i' as string]: i }}
          tabIndex={0} role="img" aria-label={`Sticker: ${label[k.id]}. Drag to move.`}
          onPointerDown={onDown} onPointerMove={onDrag} onPointerUp={onUp} onPointerCancel={onUp} onKeyDown={onKey}
          onPointerEnter={() => { if (words.some(w => w.s === k.id)) { pause(); setLit(k.id); } }}>
          <div className="stk__in"><div className="stk__bob">{k.body}</div></div>
        </div>
      ))}
      {!off && <p className="aboard__hint">{B.hint}</p>}
    </article>
  );
}

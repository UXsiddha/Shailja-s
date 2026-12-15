/* The isometric story (0129). Behind the page lies a small line drawn isometric world (lib/world.ts):
 * one slab for each part of the page, joined by stepping stones. Shailja, her illustration exactly as
 * she shared it (nothing redrawn, warped or made 3D), stands behind a little block on the slab of the
 * part you are reading, and as you scroll to the next part she hops along the stones to its slab while
 * the view glides after her. In the hero she is big, on the right; for the rest she stands in the column
 * on the left (bottom right, smaller, on phones) and the sections sit beside her.
 * She tells the story in a speech bubble: a line or two as she reaches each part, each project as it
 * passes the middle of the screen, and a word when you point at a project or the contact links.
 * She is interactive as a whole picture only: she leans a little towards the pointer, breathes, hops when
 * you point at her, settles when she lands (all without ever stretching her picture), and opens a small chat when clicked (the scripted guide; no
 * AI, nothing sent anywhere).
 * Reduced motion: no hops, glides, leaning or breathing; she simply stands at the part you are reading. */
import { useEffect, useRef, useState } from 'react';
import { guide, projects, story } from '../content';
import { gsap, reducedMotion, scrollToId } from '../lib/scroll';
import { her as herRef, onCue } from '../lib/story';
import { STATIONS, HER, HOLE, backSvg, rim, ground } from '../lib/world';

const SRC = '/assets/avatar/shailja.webp';
type Msg = { from: 'bot' | 'me'; text: string; chips?: boolean };
const LINES: Record<string, string[]> = { hero: story.hero, work: story.work, experience: story.experience, about: story.about, connect: story.connect };
const BACK = backSvg();
const FRONT = STATIONS.map((_, i) => `<g class="wld__rim" data-i="${i}" opacity="0">${rim(i)}</g>`).join('');

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smooth = (t: number) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };

function answer(text: string): string {
  const t = ` ${text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ')} `;
  for (const [key, words] of Object.entries(guide.keys)) {
    if (words.some(w => t.includes(` ${w} `) || (w.length > 4 && t.includes(w)))) return key;
  }
  return 'unknown';
}

/* her face, small (the chat's header) */
const Face = ({ size = 30 }: { size?: number }) => (
  <span className="her__face" style={{ width: size, height: size, backgroundImage: `url(${SRC})` }} aria-hidden="true" />
);

/* where she stands on screen and how big the world is drawn: in the hero, and beside the sections */
function frames(W: number, H: number) {
  const wide = W >= 1024;
  if (wide) return {
    wide,
    hero: { x: W * 0.72, y: H * 0.7, z: clamp(H / 760, 0.9, 1.25) },
    side: { x: clamp(W * 0.19, 220, 340), y: H * 0.82, z: clamp(H / 1020, 0.7, 0.92) },
  };
  return {
    wide,
    hero: { x: W * 0.5, y: H * 0.88, z: clamp(Math.min(W / 520, H / 1100), 0.5, 0.8) },
    side: { x: W - 78, y: H - 46, z: 0.4 },
  };
}

export default function World() {
  const back = useRef<HTMLDivElement>(null);
  const front = useRef<HTMLDivElement>(null);
  const fig = useRef<HTMLButtonElement>(null);
  const hop = useRef<HTMLSpanElement>(null);
  const lean = useRef<HTMLSpanElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', text: guide.hello, chips: true }]);
  const [draft, setDraft] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const isOpen = useRef(false);
  isOpen.current = open;

  useEffect(() => {
    const rm = reducedMotion();
    const f = fig.current!, b = bubble.current!, h = hop.current!, l = lean.current!;
    const camB = back.current!, camF = front.current!;
    const rims = [...camF.querySelectorAll<SVGGElement>('.wld__rim')];
    const slabs = [...camB.querySelectorAll<SVGGElement>('.wld__st')];
    herRef.el = f;
    const st = { p: 0 };
    let target = 0, said = -1, card = '', timers: number[] = [], tween: gsap.core.Tween | null = null, hovering = false;

    // ---- her speech: typing dots, then each line; the last line stays up ----
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (ms: number, fn: () => void) => { timers.push(window.setTimeout(fn, ms)); };
    function say(lines: string[], keep = innerWidth >= 1024) {
      clear(); let t = 0;
      lines.forEach(line => {
        if (!rm) later(t, () => { b.classList.add('is-on', 'is-typing'); b.textContent = ''; for (let i = 0; i < 3; i++) b.appendChild(document.createElement('i')); });
        t += rm ? 0 : 420 + Math.min(420, line.length * 7);
        later(t, () => { b.classList.add('is-on'); b.classList.remove('is-typing'); b.textContent = line; });
        t += 1500 + line.length * 42;
      });
      if (!keep) later(t, () => b.classList.remove('is-on'));
    }

    // ---- small whole picture gestures (transforms only) ----
    const leanTo = rm ? () => {} : gsap.quickTo(l, 'rotation', { duration: 0.9, ease: 'power3.out' });
    // her picture is never stretched or squashed: she only moves, turns a little, as a whole
    const settle = () => { if (!rm) gsap.fromTo(h, { y: 10 }, { y: 0, duration: 0.7, ease: 'bounce.out', overwrite: 'auto' }); };
    const jump = (px = 22) => { if (!rm) gsap.timeline({ overwrite: 'auto' }).to(h, { y: -px, duration: 0.22, ease: 'power2.out' }).to(h, { y: 0, duration: 0.5, ease: 'bounce.out' }); };
    const lookAt = (x: number | null) => {
      if (rm) return;
      if (x === null) { leanTo(0); return; }
      const r = f.getBoundingClientRect();
      leanTo(clamp((x - (r.left + r.width / 2)) / innerWidth * 9, -4, 4));
    };

    // ---- which part of the page you are reading: she goes there ----
    const ids = STATIONS.map(s => s.id);
    const current = () => {
      const line = innerHeight * 0.55; let k = 0;
      ids.forEach((id, i) => { const el = document.getElementById(id); if (el && el.getBoundingClientRect().top <= line) k = i; });
      return k;
    };
    const arrive = () => {
      settle();
      if (said !== target) { said = target; card = ''; say(LINES[ids[target]] ?? []); }
    };
    const goTo = (k: number) => {
      if (k === target) return;
      target = k;
      if (rm) { st.p = k; arrive(); return; }
      tween?.kill();
      const d = Math.abs(k - st.p);
      tween = gsap.to(st, { p: k, duration: 0.25 + 0.8 * Math.pow(d, 0.8), ease: 'none', onComplete: arrive });
    };

    // ---- each frame: place the world, her, the blocks in front of her, and her bubble ----
    const place = () => {
      const W = innerWidth, H = innerHeight, F = frames(W, H);
      const p = st.p, i = Math.min(Math.floor(p), STATIONS.length - 1), t = i === STATIONS.length - 1 ? 0 : p - i;
      const a = ground(i), c = ground(Math.min(i + 1, STATIONS.length - 1));
      const g = smooth(t);
      const gx = a[0] + (c[0] - a[0]) * g, gy = a[1] + (c[1] - a[1]) * g;
      const lift = t > 0 ? 170 * (1 - Math.pow(2 * t - 1, 4)) : 0;
      // the view: from the hero's framing to the side's over the first hop
      const k = smooth(Math.min(p, 1));
      const ax = F.hero.x + (F.side.x - F.hero.x) * k, ay = F.hero.y + (F.side.y - F.hero.y) * k, z = F.hero.z + (F.side.z - F.hero.z) * k;
      const cam = `translate3d(${(ax - gx * z).toFixed(2)}px, ${(ay - gy * z).toFixed(2)}px, 0) scale(${z.toFixed(4)})`;
      camB.style.transform = cam; camF.style.transform = cam;
      // her: centred in the opening (her picture's visible middle is a little right of its centre)
      const S = HER.size, L = gx - S * 0.521, T = gy + HER.foot - S - lift;
      f.style.transform = `translate3d(${L.toFixed(2)}px, ${T.toFixed(2)}px, 0)`;
      // the opening she is in (the one she left until halfway, then the one she lands in) hides all of
      // her below its front rim, and the slab around it everything below its middle
      const m = t < 0.5 ? i : i + 1, [hx, hy] = ground(m), { rx, ry } = HOLE;
      const cx = hx - L, cy = hy - T, pts = [`-50% -50%`, `150% -50%`, `150% ${cy.toFixed(1)}px`];
      for (let q = 0; q <= 24; q++) { const th = (q / 24) * Math.PI; pts.push(`${(cx + rx * Math.cos(th)).toFixed(1)}px ${(cy + ry * Math.sin(th)).toFixed(1)}px`); }
      pts.push(`-50% ${cy.toFixed(1)}px`);
      f.style.clipPath = `polygon(${pts.join(',')})`;
      rims.forEach((el, j) => el.setAttribute('opacity', j === m ? '1' : '0'));
      // the slabs you aren't reading fade back
      slabs.forEach((el, j) => el.setAttribute('opacity', (1 - 0.6 * clamp(Math.abs(p - j), 0, 1)).toFixed(3)));
      // her bubble, just above her head: off to the right in the hero, in her own column beside the
      // sections, and to her left on phones
      const r = f.getBoundingClientRect();
      let bx: number, by: number, side: string;
      if (F.wide) { bx = r.left + r.width * (k < 0.5 ? 0.5 : 0.3); by = r.top + r.height * 0.1; side = 'right'; }
      else { bx = clamp(r.left + r.width * 0.55, Math.min(b.offsetWidth + 12, W - 12), W - 12); by = r.top + r.height * 0.06; side = 'up'; }
      b.dataset.side = side;
      b.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0)`;
      b.classList.toggle('is-away', isOpen.current || lift > 40);
    };

    // ---- the work: tell each project as it passes the middle of the screen ----
    const which = () => {
      goTo(current());
      // (on phones she only speaks as she reaches each part, so her bubble covers less of the work)
      if (ids[target] !== 'work' || st.p !== target || hovering || innerWidth < 1024) return;
      const mid = innerHeight * 0.5; let best = '', bd = innerHeight * 0.3;
      document.querySelectorAll<HTMLElement>('[data-card]').forEach(el => {
        const r = el.getBoundingClientRect(), d = Math.abs(r.top + r.height * 0.4 - mid);
        if (d < bd) { bd = d; best = el.dataset.card!; }
      });
      if (best && best !== card) { card = best; say([story.cards[best]]); lookAt(innerWidth); }
    };

    const tick = () => { which(); place(); };
    gsap.ticker.add(tick);

    // ---- pointer: she leans towards it; point at her and she hops ----
    const move = (e: PointerEvent) => { if (e.pointerType === 'mouse' && !hovering) lookAt(e.clientX); };
    addEventListener('pointermove', move, { passive: true });
    let greeted = false;
    const enter = () => { jump(); if (!greeted) { greeted = true; say([story.open]); } };
    f.addEventListener('pointerenter', enter);

    // ---- what the page tells her ----
    const off = onCue(c => {
      if (c.kind === 'card') {
        hovering = true; card = c.id;
        const r = c.el.getBoundingClientRect(); lookAt(r.left + r.width / 2);
        say([story.cards[c.id]]);
      } else if (c.kind === 'love') { hovering = true; jump(30); say([story.hearts]); if (c.el) { const r = c.el.getBoundingClientRect(); lookAt(r.left + r.width / 2); } }
      else if (c.kind === 'say') say([c.text]);
      else { hovering = false; lookAt(null); }
    });

    // ---- hello ----
    const rise = rm ? null : gsap.fromTo(h, { yPercent: 22, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.2, ease: 'expo.out', delay: 0.2 });
    target = current(); st.p = target;
    later(rm ? 0 : 900, () => { said = target; say(LINES[ids[target]] ?? []); });

    return () => {
      clear(); tween?.kill(); rise?.kill(); gsap.ticker.remove(tick); off();
      removeEventListener('pointermove', move); f.removeEventListener('pointerenter', enter);
      herRef.el = null;
    };
  }, []);

  // ---- the chat ----
  useEffect(() => { list.current?.scrollTo({ top: 1e6, behavior: 'smooth' }); }, [msgs, open]);
  useEffect(() => {
    if (!open) return;
    setTimeout(() => input.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); fig.current?.focus(); } };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);
  const go = (key: string, said?: string) => {
    const reply = guide.replies[key] ?? guide.replies.unknown;
    setMsgs(m => [...m, ...(said ? [{ from: 'me' as const, text: said }] : []), { from: 'bot', text: reply, chips: key === 'unknown' || key === 'hello' }]);
    const p = projects.find(q => q.id === key);
    if (p) { setTimeout(() => scrollToId('work'), 500); if (p.url) setTimeout(() => window.open(p.url, '_blank', 'noopener'), 1400); return; }
    if (['work', 'experience', 'about', 'connect'].includes(key)) setTimeout(() => scrollToId(key), 500);
  };
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const t = draft.trim(); if (!t) return;
    setDraft(''); go(answer(t), t);
  };

  return (
    <>
      <div className="wld" aria-hidden="true">
        <div className="wld__cam" ref={back}>
          <svg className="wld__svg" width="1" height="1" dangerouslySetInnerHTML={{ __html: BACK }} />
        </div>
      </div>
      <div className="wld wld--front">
        <div className="wld__cam" ref={front}>
          <button type="button" ref={fig} className="her" style={{ width: HER.size, height: HER.size }}
            onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label={open ? guide.close : guide.open}>
            <span className="her__hop" ref={hop}>
              <span className="her__lean" ref={lean}>
                <span className="her__breathe"><img className="her__img" src={SRC} alt="" draggable={false} /></span>
              </span>
            </span>
          </button>
          <svg className="wld__svg" width="1" height="1" aria-hidden="true" dangerouslySetInnerHTML={{ __html: FRONT }} />
        </div>
      </div>
      <div className="her__bubble" ref={bubble} aria-live="polite" />
      {open && (
        <div className="chat">
          <div className="chat__panel" role="dialog" aria-label={guide.name}>
            <div className="chat__top">
              <Face /><strong>{guide.name}</strong>
              <button type="button" className="chat__x" onClick={() => { setOpen(false); fig.current?.focus(); }} aria-label={guide.close}>×</button>
            </div>
            <div className="chat__list" ref={list} aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={`chat__msg chat__msg--${m.from}`}>
                  <p>{m.text}</p>
                  {m.chips && i === msgs.length - 1 && (
                    <div className="chat__chips">
                      {guide.chips.map(c => <button type="button" key={c.id} className="chip" onClick={() => go(c.id, c.label)}>{c.label}</button>)}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <form className="chat__form" onSubmit={send}>
              <input ref={input} value={draft} onChange={e => setDraft(e.target.value)} placeholder={guide.placeholder} aria-label={guide.placeholder} />
              <button type="submit" aria-label="Send">↑</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

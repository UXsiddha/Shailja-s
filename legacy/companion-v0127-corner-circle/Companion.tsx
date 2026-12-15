/* Shailja's avatar, the storyteller (0127). She stands big in the middle of the hero, and as you
 * scroll she shrinks and flies down into the corner, into a round glass frame, and comes along for the
 * rest of the page. She talks you through it like a chat: speech bubbles with typing dots, a line or two
 * per section as it comes into view (content.ts → story), and she looks at what she's talking about.
 *  - Hover a project and she looks at it, curious, and tells you what it is.
 *  - Hover "Let's connect" or the contact links and she lights up, with hearts.
 *  - In the hero you can play with her (lib/avatar.ts): her eyes follow the cursor, she winks, blushes,
 *    purses her lips depending on where you hover, says "hey!" when poked, stretches when pulled, nods
 *    off if left alone and wakes with a start.
 *  - In the corner, click her to chat: the scripted guide (Sunny's chat until 0126; no AI, nothing sent
 *    anywhere) answers in her voice and glides you to the section.
 * Without WebGL she is her picture, still. Reduced motion: no flight (she is either in the hero or in the
 * corner), no typing dots, no idle play; she stays still. */
import { useEffect, useRef, useState } from 'react';
import { guide, projects, story } from '../content';
import { createAvatar, AVATAR_HEAD, type AvatarEvent, type Mood } from '../lib/avatar';
import { gsap, intro, reducedMotion, scrollToId } from '../lib/scroll';
import { her, onCue } from '../lib/story';

const SRC = '/assets/avatar/shailja.webp';
const [HX, HY] = AVATAR_HEAD;
type Msg = { from: 'bot' | 'me'; text: string; chips?: boolean };
const SECTIONS: { id: string; mood: Mood; lines: string[] }[] = [
  { id: 'work', mood: 'proud', lines: story.work },
  { id: 'experience', mood: 'thinking', lines: story.experience },
  { id: 'about', mood: 'shy', lines: story.about },
  { id: 'connect', mood: 'happy', lines: story.connect },
];
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function answer(text: string): string {
  const t = ` ${text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ')} `;
  for (const [key, words] of Object.entries(guide.keys)) {
    if (words.some(w => t.includes(` ${w} `) || (w.length > 4 && t.includes(w)))) return key;
  }
  return 'unknown';
}

/* her face, small (the chat's header) */
const Face = ({ size = 30 }: { size?: number }) => (
  <span className="cmp__face" style={{ width: size, height: size, backgroundImage: `url(${SRC})` }} aria-hidden="true" />
);

export default function Companion() {
  const fig = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const bubble = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const fx = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', text: guide.hello, chips: true }]);
  const [draft, setDraft] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const rm = reducedMotion();
    const f = fig.current!, b = bubble.current!, d = btn.current!;
    her.el = f;
    let dead = false, timers: number[] = [], docked = 0, Bh = 0, wide = true, D = 90;

    // ---- her speech: typing dots, then the line; one line after another, then the bubble goes ----
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    const later = (ms: number, fn: () => void) => { timers.push(window.setTimeout(fn, ms)); };
    function say(lines: string[], hold = 1) {
      clear(); let t = 0;
      lines.forEach(line => {
        if (!rm) later(t, () => { b.classList.add('is-on', 'is-typing'); b.textContent = ''; for (let i = 0; i < 3; i++) b.appendChild(document.createElement('i')); });
        t += rm ? 0 : 480 + Math.min(500, line.length * 8);
        later(t, () => { b.classList.add('is-on'); b.classList.remove('is-typing'); b.textContent = line; });
        t += (1700 + line.length * 48) * hold;
      });
      later(t, () => b.classList.remove('is-on'));
    }

    // ---- hearts (when she's in love with your choice of link) ----
    let heartTimer = 0;
    const hearts = (on: boolean) => {
      clearInterval(heartTimer);
      if (!on || rm) return;
      const puff = () => {
        const r = f.getBoundingClientRect(), h = document.createElement('i');
        h.className = 'cmp__heart'; h.textContent = '♥';
        h.style.left = `${r.left + (HX + (Math.random() - 0.5) * 0.3) * r.width}px`;
        h.style.top = `${r.top + (HY - 0.1) * r.height}px`;
        h.style.setProperty('--dx', `${(Math.random() - 0.5) * 60}px`);
        h.style.fontSize = `${Math.max(14, r.width * 0.05)}px`;
        fx.current!.appendChild(h); setTimeout(() => h.remove(), 1600);
      };
      puff(); heartTimer = window.setInterval(puff, 260);
    };

    // ---- the avatar ----
    const av = rm ? null : createAvatar(canvas.current!, f, {
      src: SRC,
      onReady: () => f.classList.add('is-gl'),
      onEvent: (e: AvatarEvent) => {
        if (e === 'poke') say([pick(story.poke)]);
        else if (e === 'pull') say([pick(story.pull)]);
        else if (e === 'pulls') say([story.pulls]);
        else if (e === 'sleep') say([story.sleep], 4);
        else if (e === 'wake') say([story.wake]);
      },
    });
    her.avatar = av;
    if (import.meta.env.DEV) (window as unknown as { __her: typeof her }).__her = her;   // for checking her moods in development

    // ---- where she is: big in the hero, then down into the corner as you scroll ----
    const layout = () => {
      const W = innerWidth, H = innerHeight;
      wide = W >= 760;
      const nb = wide ? Math.min(H * 0.8, W * 0.5) : Math.min(W * 1.04, H * 0.52);
      if (nb !== Bh) { Bh = nb; f.style.width = f.style.height = `${Bh}px`; }
      D = wide ? 92 : 68;
      const heroH = (document.querySelector('.hero') as HTMLElement | null)?.offsetHeight || H;
      const p = Math.min(1, Math.max(0, scrollY / (heroH * 0.72)));
      const e = rm ? (p > 0.5 ? 1 : 0) : p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      docked = e; her.docked = e;
      const x0 = W / 2 - 0.52 * Bh, y0 = H - Bh * 0.97;
      const dcx = W - 20 - D / 2, dcy = H - 20 - D / 2, k = D / (0.47 * Bh);
      const s = Math.exp(Math.log(k) * e);
      const hx = x0 + HX * Bh + (dcx - x0 - HX * Bh) * e, hy = y0 + HY * Bh + (dcy - y0 - HY * Bh) * e;
      f.style.transform = `translate(${hx - HX * Bh * s}px, ${hy - HY * Bh * s}px) scale(${s})`;
      const r = (1.05 + (0.235 - 1.05) * smooth(0.2, 1, e)) * Bh;
      f.style.clipPath = `circle(${r}px at ${HX * 100}% ${HY * 100}%)`;
      d.style.width = d.style.height = `${D}px`;
      d.style.opacity = String(smooth(0.7, 1, e));
      d.classList.toggle('is-docked', e > 0.95);
      av?.setInteractive(e < 0.03);
      // the bubble: beside her face in the hero, beside the frame in the corner
      const bw = b.offsetWidth, bh = b.offsetHeight;
      let bx: number, by: number;
      if (e < 0.5) {
        const fr = f.getBoundingClientRect();
        bx = fr.left + (wide ? 0.69 : 0.62) * fr.width; by = fr.top + (wide ? 0.2 : 0.06) * fr.height - bh;
        bx = Math.min(bx, W - bw - 12);
        b.classList.add('is-hero'); b.classList.remove('is-dock');
      } else {
        bx = W - 20 - D - 10 - bw; by = H - 20 - D * 0.6 - bh;
        b.classList.add('is-dock'); b.classList.remove('is-hero');
      }
      b.style.transform = `translate(${Math.max(8, bx)}px, ${Math.max(8, by)}px)`;
      b.classList.toggle('is-away', e > 0.12 && e < 0.9);
    };
    gsap.ticker.add(layout);
    layout();

    // ---- the story: a line or two as each section comes into view ----
    let current = '', lastSaid: Record<string, number> = {};
    let lookTimer = 0;
    // the section she's in: the one across the middle of the screen (the last one, the footer, counts
    // from lower down, since it can't scroll up that far)
    const ids = ['hero', ...SECTIONS.map(s => s.id)];
    const enter = (id: string) => {
      const sec = SECTIONS.find(s => s.id === id);
      if (!sec) { av?.setBase('neutral'); return; }
      av?.setBase(sec.mood);
      if (Date.now() - (lastSaid[id] || 0) < 25000) return;
      lastSaid[id] = Date.now();
      say(sec.lines);
      const panel = document.getElementById(id)?.querySelector('.glass') as HTMLElement | null;
      if (panel && av) {
        av.lookAt(() => { const r = panel.getBoundingClientRect(); return { x: r.left + r.width * 0.4, y: r.top + Math.min(r.height, innerHeight) * 0.3 }; });
        clearTimeout(lookTimer); lookTimer = window.setTimeout(() => av.lookAt(null), 2600);
      }
    };
    let tick = 0;
    const which = () => {
      if (++tick % 8) return;
      const H = innerHeight;
      let found = '';
      ids.forEach((id, i) => {
        const r = document.getElementById(id)?.getBoundingClientRect(); if (!r) return;
        const line = i === ids.length - 1 ? H * 0.8 : H * 0.5;
        if (r.top < line && r.bottom > line) found = id;
      });
      if (found && found !== current) { current = found; enter(found); }
    };
    gsap.ticker.add(which);

    // ---- what the page tells her ----
    const off = onCue(c => {
      if (c.kind === 'card') {
        av?.setMood('curious', 1e7);
        av?.lookAt(() => { const r = c.el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
        const line = story.cards[c.id]; if (line) say([line]);
      } else if (c.kind === 'love') {
        av?.setMood('love', 1e7); hearts(true);
        if (c.el) { const el = c.el; av?.lookAt(() => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }); }
        if (docked > 0.5 || !b.classList.contains('is-on')) say([story.hearts]);
      } else if (c.kind === 'leave') {
        av?.setMood('happy', 700); av?.lookAt(null); hearts(false);
      } else if (c.kind === 'mood') {
        av?.setMood(c.mood, c.ms); if (c.say) say([c.say]);
      }
    });

    // ---- her entrance, once the preloader has gone ----
    intro.then(() => {
      if (dead) return;
      setShown(true);
      if (av) { av.setMood('happy', 2600); setTimeout(() => av.jolt(0.6), 300); }
      later(rm ? 0 : 900, () => { if (docked < 0.5) say(story.hero); });
    });
    const onHover = () => { if (docked > 0.9) { av?.setMood('smile', 1500); if (!b.classList.contains('is-on')) say([story.open]); } };
    d.addEventListener('pointerenter', onHover);

    return () => {
      dead = true; clear(); hearts(false); clearTimeout(lookTimer);
      gsap.ticker.remove(layout); gsap.ticker.remove(which); off(); av?.destroy();
      d.removeEventListener('pointerenter', onHover);
      her.el = null; her.avatar = null;
    };
  }, []);

  // ---- the chat ----
  useEffect(() => { list.current?.scrollTo({ top: 1e6, behavior: 'smooth' }); }, [msgs, open]);
  useEffect(() => {
    if (!open) return;
    setTimeout(() => input.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); btn.current?.focus(); } };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, [open]);
  const go = (key: string, said?: string) => {
    const reply = guide.replies[key] ?? guide.replies.unknown;
    setMsgs(m => [...m, ...(said ? [{ from: 'me' as const, text: said }] : []), { from: 'bot', text: reply, chips: key === 'unknown' || key === 'hello' }]);
    her.avatar?.setMood(key === 'unknown' ? 'thinking' : 'happy', 1400);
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
    <div className={`cmp${shown ? ' is-shown' : ''}${open ? ' is-open' : ''}`}>
      <button type="button" ref={btn} className="cmp__btn glass" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label={open ? guide.close : guide.open} />
      <div className="cmp__fig" ref={fig} aria-hidden="true">
        <div className="cmp__rise">
          <img className="cmp__img" src={SRC} alt="" draggable={false} />
          <canvas className="cmp__gl" ref={canvas} />
        </div>
      </div>
      <div className="cmp__bubble" ref={bubble} aria-live="polite" />
      <div className="cmp__fx" ref={fx} aria-hidden="true" />
      {open && (
        <div className="guide cmp__chat">
          <div className="guide__panel glass" role="dialog" aria-label={guide.name}>
            <div className="guide__top">
              <Face /><strong>{guide.name}</strong>
              <button type="button" className="guide__x" onClick={() => { setOpen(false); btn.current?.focus(); }} aria-label={guide.close}>×</button>
            </div>
            <div className="guide__list" ref={list} aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={`guide__msg guide__msg--${m.from}`}>
                  <p>{m.text}</p>
                  {m.chips && i === msgs.length - 1 && (
                    <div className="guide__chips">
                      {guide.chips.map(c => <button type="button" key={c.id} className="chip glass" onClick={() => go(c.id, c.label)}>{c.label}</button>)}
                    </div>
                  )}
                </div>
              ))}
            </div>
            <form className="guide__form" onSubmit={send}>
              <input ref={input} value={draft} onChange={e => setDraft(e.target.value)} placeholder={guide.placeholder} aria-label={guide.placeholder} />
              <button type="submit" aria-label="Send">↑</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

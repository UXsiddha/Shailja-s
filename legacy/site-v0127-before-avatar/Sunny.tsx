/* Sunny (0124): a tiny guide in the corner, a sunflower with a face that bobs, blinks and turns its
 * petals slowly. Click it and a small frosted-glass chat opens: a hello, quick chips for the sections,
 * and a box to type in. It is scripted, with no AI and nothing sent anywhere: what you type is matched
 * against a few words per section or project (content.ts → guide.keys), Sunny answers with a line
 * built from the site's own copy, and the page glides there. Escape closes it.
 * Reduced motion: Sunny sits still and the chat simply appears. */
import { useEffect, useRef, useState } from 'react';
import { guide, projects } from '../content';
import { intro, scrollToId } from '../lib/scroll';
import { PixelArt, SUNNY_OPEN, SUNNY_PAL, SUNNY_SHUT } from './Pixel';

type Msg = { from: 'bot' | 'me'; text: string; chips?: boolean };

/* Sunny is a pixel sunflower (0126): it bobs a pixel at a time and blinks (two frames) */
export function Mascot({ size = 56 }: { size?: number }) {
  return (
    <span className="sunny" style={{ width: size, height: size }} aria-hidden="true">
      <PixelArt className="sunny__open" rows={SUNNY_OPEN} pal={SUNNY_PAL} />
      <PixelArt className="sunny__shut" rows={SUNNY_SHUT} pal={SUNNY_PAL} />
    </span>
  );
}

function answer(text: string): string {
  const t = ` ${text.toLowerCase().replace(/[^a-z0-9 ]/g, ' ')} `;
  for (const [key, words] of Object.entries(guide.keys)) {
    if (words.some(w => t.includes(` ${w} `) || (w.length > 4 && t.includes(w)))) return key;
  }
  return 'unknown';
}

export default function Sunny() {
  const [shown, setShown] = useState(false);
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: 'bot', text: guide.hello, chips: true }]);
  const [draft, setDraft] = useState('');
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => { intro.then(() => setTimeout(() => setShown(true), 1600)); }, []);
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
    <div className={`guide${shown ? ' is-shown' : ''}${open ? ' is-open' : ''}`}>
      {open && (
        <div className="guide__panel glass" role="dialog" aria-label={guide.name}>
          <div className="guide__top">
            <Mascot size={30} /><strong>{guide.name}</strong>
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
      )}
      <button type="button" ref={btn} className="guide__btn glass" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label={open ? guide.close : guide.open}>
        <Mascot />
      </button>
    </div>
  );
}

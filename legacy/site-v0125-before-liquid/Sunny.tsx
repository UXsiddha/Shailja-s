/* Sunny (0124): a tiny guide in the corner, a sunflower with a face that bobs, blinks and turns its
 * petals slowly. Click it and a small frosted-glass chat opens: a hello, quick chips for the sections,
 * and a box to type in. It is scripted, with no AI and nothing sent anywhere: what you type is matched
 * against a few words per section or project (content.ts → guide.keys), Sunny answers with a line
 * built from the site's own copy, and the page glides there. Escape closes it.
 * Reduced motion: Sunny sits still and the chat simply appears. */
import { useEffect, useRef, useState } from 'react';
import { guide, projects } from '../content';
import { intro, scrollToId } from '../lib/scroll';

type Msg = { from: 'bot' | 'me'; text: string; chips?: boolean };

export function Mascot({ size = 56 }: { size?: number }) {
  const petals = Array.from({ length: 14 }, (_, i) => i * (360 / 14));
  return (
    <svg className="sunny" width={size} height={size} viewBox="-50 -50 100 100" aria-hidden="true">
      <g className="sunny__petals">
        {petals.map(a => <ellipse key={a} cx="0" cy="-31" rx="8.5" ry="16" transform={`rotate(${a})`} fill={a % 51 < 26 ? '#F6B81C' : '#F9C83A'} stroke="#E39A0C" strokeWidth="1.2" />)}
      </g>
      <circle r="24" fill="#6B4423" />
      <circle r="24" fill="url(#sunny-disc)" />
      <defs>
        <radialGradient id="sunny-disc" cx="40%" cy="35%" r="70%"><stop offset="0" stopColor="#8A5A2B" /><stop offset="1" stopColor="#4A2C14" /></radialGradient>
      </defs>
      <g className="sunny__eyes">
        <ellipse cx="-8.5" cy="-3" rx="3.6" ry="4.6" fill="#1B120A" />
        <ellipse cx="8.5" cy="-3" rx="3.6" ry="4.6" fill="#1B120A" />
        <circle cx="-7.2" cy="-4.6" r="1.3" fill="#fff" />
        <circle cx="9.8" cy="-4.6" r="1.3" fill="#fff" />
      </g>
      <ellipse cx="-14" cy="6" rx="4" ry="2.6" fill="#F28C8C" opacity=".75" />
      <ellipse cx="14" cy="6" rx="4" ry="2.6" fill="#F28C8C" opacity=".75" />
      <path d="M-5 6 Q0 11 5 6" fill="none" stroke="#1B120A" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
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

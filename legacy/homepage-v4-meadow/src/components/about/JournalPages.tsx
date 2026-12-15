import { useState, type ReactNode } from 'react';
import { about, experience, heroObjects, isPlaceholder, journal, person, process, projects } from '../../content';

/* The journal's pages, in reading order. Every page is plain semantic HTML, so the same
 * components also render the text-only version of the journal. Copy comes from content.ts;
 * [bracketed] text renders as a visible placeholder. */

const ph = (s: string) => (isPlaceholder(s) ? ' ph' : '');
const T = ({ children, className = '' }: { children: string; className?: string }) => <span className={`${className}${ph(children)}`}>{children}</span>;
const J = journal;

function Head({ n, title }: { n: string; title: string }) {
  return <header className="pg__head"><span className="pg__n mono">Chapter {n}</span><h3 className="pg__t">{title}</h3></header>;
}
/** handwriting that "writes itself" when its page comes into view */
function Hand({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <span className={`pg__hand hand ${className}`}>{children}</span>;
}

/** The portrait: a photo cut out of paper, taped in. Empty until journal.portrait.src is set. */
export function PortraitCutout({ size = 'lg' }: { size?: 'lg' | 'sm' }) {
  const src = J.portrait.src;
  return (
    <figure className={`cutout cutout--${size}`}>
      <span className="cutout__tape cutout__tape--a" aria-hidden="true" />
      <span className="cutout__tape cutout__tape--b" aria-hidden="true" />
      <span className="cutout__paper">
        {src ? <img src={src} alt={J.portrait.alt} /> : (
          <span className="cutout__empty" role="img" aria-label="Portrait placeholder — photo to be added">
            <span className="mono">portrait.png</span>
            <span>Your photo goes here</span>
          </span>
        )}
      </span>
    </figure>
  );
}

export type Page = { id: string; chapter: number; label: string; body: ReactNode };

export function NoteForm() {
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [kept, setKept] = useState(false);
  const keep = (e: React.FormEvent) => {
    e.preventDefault(); if (!msg.trim()) return;
    try {
      const all = JSON.parse(localStorage.getItem('shailja:journal:notes') || '[]');
      localStorage.setItem('shailja:journal:notes', JSON.stringify([...all, { name: name.trim(), msg: msg.trim(), at: Date.now() }]));
    } catch { /* storage blocked: the preview still works */ }
    setKept(true);
  };
  return (
    <div className="note">
      <form className="note__form" onSubmit={keep}>
        <label><span className="mono">Your name</span><input value={name} onChange={e => { setName(e.target.value); setKept(false); }} maxLength={40} placeholder="Who’s writing?" /></label>
        <label><span className="mono">A short message</span><textarea value={msg} onChange={e => { setMsg(e.target.value); setKept(false); }} maxLength={240} rows={3} placeholder="Say hello…" /></label>
        <button type="submit" className="note__btn" disabled={!msg.trim()}>Keep this note</button>
        <p className="note__fine mono" role="status">{kept ? 'Kept in this browser — not sent anywhere.' : J.note.storage}</p>
        {/* the real way to reach her: email, once the address is in content.ts */}
        {isPlaceholder(person.contact.email)
          ? <p className="note__fine mono">Sending by email arrives once the address is added.</p>
          : msg.trim() && <a className="note__mail" href={`mailto:${person.contact.email}?subject=${encodeURIComponent('A note from your journal')}&body=${encodeURIComponent(`${msg.trim()}\n\n— ${name.trim() || 'a visitor'}`)}`}>Send it to Shailja by email instead</a>}
      </form>
      <div className="note__preview" aria-label="Preview">
        <p className="hand note__msg">{msg || 'Your note will appear here, in ink.'}</p>
        <p className="hand note__sig">— {name || 'a visitor'}</p>
      </div>
    </div>
  );
}

export function usePages(onClose?: () => void): Page[] {
  return [
    { id: 'contents', chapter: -1, label: 'Contents', body: (
      <div className="pg pg--contents">
        <p className="pg__k mono">Inside</p>
        <h3 className="pg__t">Shailja’s journal</h3>
        <ol className="toc">{J.chapters.map(c => <li key={c.n}><span className="mono">{c.n}</span>{c.title}</li>)}<li><span className="mono">—</span>Leave a note</li></ol>
        <Hand className="pg__hint">turn the page →</Hand>
      </div>) },
    { id: 'me-1', chapter: 0, label: 'A little about me', body: (
      <div className="pg pg--me1">
        <Head n="01" title="A little about me" />
        <PortraitCutout size="sm" />
        <p className="pg__big">{J.me.hello}</p>
        <Hand className="pg__ann pg__ann--me">that’s me →</Hand>
      </div>) },
    { id: 'me-2', chapter: 0, label: 'A little about me', body: (
      <div className="pg pg--me2">
        <p className={`pg__p${ph(J.me.bio)}`}>{J.me.bio}</p>
        <ul className="pg__facts">{about.facts.map(f => <li key={f}><T>{f}</T></li>)}</ul>
        <p className="pg__aside"><span className="mono">Usually nearby</span> Rio — {heroObjects.rio.note.split('— ')[1]}</p>
        <Hand className={`pg__ann${ph(J.me.annotation)}`}>{J.me.annotation}</Hand>
      </div>) },
    { id: 'think-1', chapter: 1, label: 'How I think', body: (
      <div className="pg pg--think1">
        <Head n="02" title="How I think" />
        <blockquote className="pg__quote">{about.intro}</blockquote>
        <Hand className="pg__ann">clarity first, always</Hand>
      </div>) },
    { id: 'think-2', chapter: 1, label: 'How I think', body: (
      <div className="pg pg--think2">
        <p className="pg__k mono">How I approach a problem</p>
        <ol className="flow">{process.steps.map((s, i) => <li key={s.title}><b>{s.title}</b><span>{s.body}</span>{i < process.steps.length - 1 && <svg className="flow__arrow" viewBox="0 0 40 16" aria-hidden="true"><path d="M2 8c10-6 22-6 34 0M30 3l6 5-6 5" /></svg>}</li>)}</ol>
        <p className="pg__k mono">What I learnt making things</p>
        <ul className="lessons">{about.philosophy.map(l => <li key={l.quote}><span className="hand">“{l.quote}”</span><small className="mono">{l.source}</small></li>)}</ul>
      </div>) },
    { id: 'journey-1', chapter: 2, label: 'My journey', body: (
      <div className="pg pg--journey1">
        <Head n="03" title="My journey" />
        <ol className="tl">
          {experience.stages.map(s => (
            <li key={s.n}><span className="tl__dot" aria-hidden="true" />
              <b><T>{s.title}</T>{s.note && <em className="hand"> {s.note}</em>}</b>
              <span className="tl__meta"><T>{s.role}</T> · <T>{s.dates}</T></span>
              <span className={`tl__body${ph(s.body)}`}>{s.body}</span>
            </li>))}
        </ol>
      </div>) },
    { id: 'journey-2', chapter: 2, label: 'My journey', body: (
      <div className="pg pg--journey2">
        <p className="pg__k mono">Things I’ve designed</p>
        <ul className="ms">{projects.map(p => <li key={p.id}><b>{p.title}</b><span>{p.lede}</span>{p.status && p.status !== 'live' && <em className="mono">{p.status === 'progress' ? 'in progress' : 'coming soon'}</em>}</li>)}</ul>
        <p className="pg__k mono">What I design and build with</p>
        <p className="pg__tools">{about.tools.join(' · ')}</p>
      </div>) },
    { id: 'outside-1', chapter: 3, label: 'Outside the screen', body: (
      <div className="pg pg--out1">
        <Head n="04" title="Outside the screen" />
        <figure className="pg__obj pg__obj--rio"><img src="/assets/about/rio.webp" alt="Rio, an illustrated Chihuahua" /><figcaption className="hand">Rio — {heroObjects.rio.note.split('— ')[1]}</figcaption></figure>
        <figure className="pg__obj pg__obj--tea"><img src="/assets/about/tea.webp" alt="A glass of peach iced tea" /><figcaption className="hand">{heroObjects.tea.note}</figcaption></figure>
        <p className="pg__line"><span className="mono">On repeat</span> <T>{J.outside.music}</T></p>
        <p className="pg__line"><span className="mono">Coffee</span> <T>{J.outside.coffee}</T></p>
      </div>) },
    { id: 'outside-2', chapter: 3, label: 'Outside the screen', body: (
      <div className="pg pg--out2">
        <p className="pg__k mono">GWL → anywhere</p>
        <figure className="pg__obj pg__obj--pp"><img src="/assets/about/passport-open.webp" alt="An open passport with decorative travel stamps (illustration)" /></figure>
        <figure className="pg__obj pg__obj--sign"><img src="/assets/about/sign.webp" alt="Road sign: GWALIOR 0 KMS" /><figcaption className="hand">{heroObjects.sign.note}</figcaption></figure>
        <p className="pg__line"><span className="mono">A place that stayed</span> <T>{J.outside.travel}</T></p>
        <div className="pg__photos">{J.outside.photos.map((p, i) => <span key={i} className="pg__photo"><span className="ph">{p}</span></span>)}</div>
      </div>) },
    { id: 'curious', chapter: 4, label: 'Currently curious about', body: (
      <div className="pg pg--curious">
        <Head n="05" title="Currently curious about" />
        <ul className="toolcards">{heroObjects.tools.list.map(t => <li key={t.id}><b>{t.name}</b><span>{t.about}</span></li>)}</ul>
        <p className="pg__line"><span className="mono">Exploring</span> <T>{J.curious.exploring}</T></p>
        <p className="pg__line"><span className="mono">Learning</span> <T>{J.curious.learning}</T></p>
        <p className="pg__line"><span className="mono">Inspired by</span> <T>{J.curious.inspiring}</T></p>
      </div>) },
    { id: 'note-1', chapter: 5, label: 'Leave a note', body: (
      <div className="pg pg--note1">
        <p className="pg__k mono">Last page</p>
        <h3 className="pg__t">Leave a note</h3>
        <p className="pg__p">Write something in the margins. It stays on your device — there’s no inbox behind this page yet.</p>
        <Hand className="pg__ann">thank you for reading</Hand>
      </div>) },
    { id: 'note-2', chapter: 5, label: 'Leave a note', body: (
      <div className="pg pg--note2">
        <NoteForm />
        {onClose && <button type="button" className="pg__close" onClick={onClose}>Close the journal</button>}
      </div>) },
  ];
}

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { aboutPage } from '../../content';
import { motionTokens } from '../../lib/tokens';
import { sfx } from '../../lib/sound';

/* A postcard visitors can sign. There is no inbox behind it yet, so notes are kept
 * in this browser only — and the card says exactly that, before and after posting. */

type Note = { from: string; message: string; signature: string | null; at: number };
const KEY = 'shailja:about:guestbook';
const load = (): Note[] => { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
const save = (n: Note[]) => { try { localStorage.setItem(KEY, JSON.stringify(n)); return true; } catch { return false; } };

export type GuestCardHandle = { focus: () => void };

function Signature({ onChange, clearKey }: { onChange: (data: string | null) => void; clearKey: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false); const dirty = useRef(false); const last = useRef<[number, number] | null>(null);
  const setup = () => {
    // offset sizes, not getBoundingClientRect: the card is rotated, and the rect of a rotated box is bigger
    const c = ref.current; if (!c) return; const d = Math.min(window.devicePixelRatio || 1, 2);
    c.width = c.offsetWidth * d; c.height = c.offsetHeight * d; const g = c.getContext('2d')!; g.scale(d, d);
    g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 2.2; g.strokeStyle = '#2B2016';
  };
  useEffect(() => { setup(); dirty.current = false; onChange(null); }, [clearKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const pt = (e: React.PointerEvent): [number, number] => [e.nativeEvent.offsetX, e.nativeEvent.offsetY];   // local to the (rotated) canvas
  return (
    <canvas ref={ref} className="gc__sig" aria-label="Signature pad: draw with your mouse, finger or pen (optional)" role="img"
      onPointerDown={e => { (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId); drawing.current = true; last.current = pt(e); }}
      onPointerMove={e => {
        if (!drawing.current || !last.current) return; const g = ref.current!.getContext('2d')!; const p = pt(e);
        g.beginPath(); g.moveTo(...last.current); g.lineTo(...p); g.stroke(); last.current = p; dirty.current = true;
      }}
      onPointerUp={() => { drawing.current = false; last.current = null; if (dirty.current) onChange(ref.current!.toDataURL('image/png')); }}
      onPointerCancel={() => { drawing.current = false; last.current = null; }} />
  );
}

const GuestCard = forwardRef<GuestCardHandle>(function GuestCard(_, handle) {
  const G = aboutPage.guest;
  const [from, setFrom] = useState(''); const [message, setMessage] = useState('');
  const [sig, setSig] = useState<string | null>(null); const [clearKey, setClearKey] = useState(0);
  const [notes, setNotes] = useState<Note[]>(load); const [posted, setPosted] = useState<null | 'kept' | 'memory'>(null);
  const msgRef = useRef<HTMLTextAreaElement>(null);
  useImperativeHandle(handle, () => ({ focus: () => { setPosted(null); requestAnimationFrame(() => msgRef.current?.focus()); } }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault(); if (!message.trim()) { msgRef.current?.focus(); return; }
    const next = [...notes, { from: from.trim() || 'A visitor', message: message.trim(), signature: sig, at: Date.now() }];
    const ok = save(next); setNotes(next); setPosted(ok ? 'kept' : 'memory'); sfx('pop');
    setMessage(''); setFrom(''); setClearKey(k => k + 1);
  };

  return (
    <div className="gc" id="guestbook">
      <div className="gc__post" aria-hidden="true"><span className="mono">GWL</span><svg viewBox="0 0 60 20"><path d="M0 4q7.5-6 15 0t15 0 15 0 15 0M0 10q7.5-6 15 0t15 0 15 0 15 0M0 16q7.5-6 15 0t15 0 15 0 15 0" /></svg></div>
      <p className="gc__k mono">{G.heading}</p>
      <p className="gc__welcome hand">{G.welcome}</p>
      <AnimatePresence mode="wait" initial={false}>
        {posted ? (
          <motion.div key="done" className="gc__done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={motionTokens.tween.base} role="status">
            <p className="gc__done-t">Thanks for the note.</p>
            <p className="gc__done-s">{posted === 'kept' ? 'It’s kept on this device only — it hasn’t been sent to Shailja.' : 'Your browser blocked storage, so it will disappear when you leave. It hasn’t been sent anywhere.'}</p>
            <button type="button" className="gc__link" onClick={() => setPosted(null)}>Write another</button>
          </motion.div>
        ) : (
          <motion.form key="form" className="gc__form" onSubmit={submit} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={motionTokens.tween.base}>
            <label className="gc__field"><span className="mono">Message</span>
              <textarea ref={msgRef} value={message} onChange={e => setMessage(e.target.value)} rows={3} maxLength={400} placeholder="Say hello…" required />
            </label>
            <div className="gc__field">
              <span className="gc__sig-head"><span className="mono">Signature</span>{sig && <button type="button" className="gc__link" onClick={() => setClearKey(k => k + 1)}>Clear</button>}</span>
              <div className="gc__sig-wrap"><Signature onChange={setSig} clearKey={clearKey} />{!sig && <span className="gc__sig-ph hand" aria-hidden="true">sign here</span>}</div>
            </div>
            <div className="gc__row">
              <label className="gc__field gc__field--from"><span className="mono">From</span>
                <input value={from} onChange={e => setFrom(e.target.value)} maxLength={60} placeholder="Your name" autoComplete="name" />
              </label>
              <p className="gc__to"><span className="mono">To</span> Shailja</p>
            </div>
            <button type="submit" className="btn btn--dark gc__send" disabled={!message.trim()}>Post it</button>
            <p className="gc__store mono">{G.storage}</p>
          </motion.form>
        )}
      </AnimatePresence>
      {notes.length > 0 && (
        <details className="gc__mine">
          <summary className="mono">Notes left on this device · {notes.length}</summary>
          <ul>{notes.slice().reverse().map(n => (
            <li key={n.at}><p>{n.message}</p><p className="mono">— {n.from}</p>{n.signature && <img src={n.signature} alt={`Signature of ${n.from}`} />}</li>
          ))}</ul>
        </details>
      )}
    </div>
  );
});

export default GuestCard;

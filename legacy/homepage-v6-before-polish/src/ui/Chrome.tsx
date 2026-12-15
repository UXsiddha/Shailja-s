import { type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { isPlaceholder } from '../content';
import { store, useStore } from '../lib/store';
import { setSound, sfx } from '../lib/sound';

import { motionTokens } from '../lib/tokens';
export const spring = motionTokens.tween.base; // name kept for callers: plain UI uses the shared tween

/** Renders [bracketed] content as a visible placeholder. */
export function Ph({ children, as: Tag = 'span', className = '' }: { children: string; as?: 'span' | 'p' | 'h3' | 'dd' | 'blockquote'; className?: string }) {
  const ph = isPlaceholder(children);
  return <Tag className={`${className}${ph ? ' ph' : ''}`}>{children}</Tag>;
}

/* ------------------------------ toggles ------------------------------ */
export function SoundToggle({ compact = false }: { compact?: boolean }) {
  const on = useStore(s => s.sound);
  return (
    <button className={`pill sound${on ? ' is-on' : ''}`} onClick={() => { setSound(!on); }} aria-pressed={on} aria-label={on ? 'Turn sound off' : 'Turn sound on'}>
      <span className="eq" aria-hidden="true"><i /><i /><i /><i /></span>
      {!compact && <span>{on ? 'Sound on' : 'Sound off'}</span>}
    </button>
  );
}

export function LightToggle({ compact = false }: { compact?: boolean }) {
  const theme = useStore(s => s.theme);
  const night = theme === 'night';
  return (
    <button className="pill light" onClick={() => { sfx('lamp'); store.set({ theme: night ? 'day' : 'night' }); }} aria-pressed={night}
      aria-label={night ? 'Switch to daylight' : 'Switch to evening light'}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        {night
          ? <path d="M11.5 9.8A5 5 0 0 1 6.2 4.5a5 5 0 1 0 5.3 5.3Z" fill="currentColor" />
          : <><circle cx="8" cy="8" r="3" fill="currentColor" />{[0, 45, 90, 135, 180, 225, 270, 315].map(a => <line key={a} x1="8" y1="1.5" x2="8" y2="3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" transform={`rotate(${a} 8 8)`} />)}</>}
      </svg>
      {!compact && <span>{night ? 'Evening' : 'Daylight'}</span>}
    </button>
  );
}


export function Reveal({ children, className = '', delay = 0, as = 'div' }: { children: ReactNode; className?: string; delay?: number; as?: 'div' | 'li' | 'section' | 'header' }) {
  const M = motion[as];
  return (
    <M className={className} initial={{ opacity: 0, y: motionTokens.reveal.y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ ...motionTokens.tween.enter, delay }}>
      {children}
    </M>
  );
}

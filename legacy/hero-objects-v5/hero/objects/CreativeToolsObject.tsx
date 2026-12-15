import { useState } from 'react';
import { heroObjects } from '../../../content';
import { sfx } from '../../../lib/sound';
import { HeroObject } from '../ObjectCanvas';

/* H. Creative tools — a tight stack of thick, app-icon-like tiles that pops out into an arc on hover
 * (tap on touch), every tile naming its tool; click a tile for a line on what it's for.
 * Six tools: Figma, Antigravity, Claude Code, Google AI Studio, v0, Framer. Marks: Framer, Claude and Gemini (for AI Studio) paths from simple-icons
 * (CC0); the Figma mark is its standard five-shape geometry in brand colours. */

const FIGMA = (
  <svg viewBox="0 0 38 57" aria-hidden="true">
    <path d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z" fill="#1ABCFE" />
    <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z" fill="#0ACF83" />
    <path d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19z" fill="#FF7262" />
    <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z" fill="#F24E1E" />
    <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z" fill="#A259FF" />
  </svg>
);
const FRAMER = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z" fill="#fff" /></svg>;
const CLAUDE = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path fill="#D97757" d="m4.7144 15.9555 4.7174-2.6471.079-.2307-.079-.1275h-.2307l-.7893-.0486-2.6956-.0729-2.3375-.0971-2.2646-.1214-.5707-.1215-.5343-.7042.0546-.3522.4797-.3218.686.0608 1.5179.1032 2.2767.1578 1.6514.0972 2.4468.255h.3886l.0546-.1579-.1336-.0971-.1032-.0972L6.973 9.8356l-2.55-1.6879-1.3356-.9714-.7225-.4918-.3643-.4614-.1578-1.0078.6557-.7225.8803.0607.2246.0607.8925.686 1.9064 1.4754 2.4893 1.8336.3643.3035.1457-.1032.0182-.0728-.164-.2733-1.3539-2.4467-1.445-2.4893-.6435-1.032-.17-.6194c-.0607-.255-.1032-.4674-.1032-.7285L6.287.1335 6.6997 0l.9957.1336.419.3642.6192 1.4147 1.0018 2.2282 1.5543 3.0296.4553.8985.2429.8318.091.255h.1579v-.1457l.1275-1.706.2368-2.0947.2307-2.6957.0789-.7589.3764-.9107.7468-.4918.5828.2793.4797.686-.0668.4433-.2853 1.8517-.5586 2.9021-.3643 1.9429h.2125l.2429-.2429.9835-1.3053 1.6514-2.0643.7286-.8196.85-.9046.5464-.4311h1.0321l.759 1.1293-.34 1.1657-1.0625 1.3478-.8804 1.1414-1.2628 1.7-.7893 1.36.0729.1093.1882-.0183 2.8535-.607 1.5421-.2794 1.8396-.3157.8318.3886.091.3946-.3278.8075-1.967.4857-2.3072.4614-3.4364.8136-.0425.0304.0486.0607 1.5482.1457.6618.0364h1.621l3.0175.2247.7892.522.4736.6376-.079.4857-1.2142.6193-1.6393-.3886-3.825-.9107-1.3113-.3279h-.1822v.1093l1.0929 1.0686 2.0035 1.8092 2.5075 2.3314.1275.5768-.3218.4554-.34-.0486-2.2039-1.6575-.85-.7468-1.9246-1.621h-.1275v.17l.4432.6496 2.3436 3.5214.1214 1.0807-.17.3521-.6071.2125-.6679-.1214-1.3721-1.9246L14.38 17.959l-1.1414-1.9428-.1397.079-.674 7.2552-.3156.3703-.7286.2793-.6071-.4614-.3218-.7468.3218-1.4753.3886-1.9246.3157-1.53.2853-1.9004.17-.6314-.0121-.0425-.1397.0182-1.4328 1.9672-2.1796 2.9446-1.7243 1.8456-.4128.164-.7164-.3704.0667-.6618.4008-.5889 2.386-3.0357 1.4389-1.882.929-1.0868-.0062-.1579h-.0546l-6.3385 4.1164-1.1293.1457-.4857-.4554.0608-.7467.2307-.2429 1.9064-1.3114Z" />
  </svg>
);
const GEMINI = (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <defs><linearGradient id="ai-studio-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4F8DF7" /><stop offset=".55" stopColor="#8E75B2" /><stop offset="1" stopColor="#D96570" /></linearGradient></defs>
    <path fill="url(#ai-studio-g)" d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81" />
  </svg>
);

// Antigravity and v0 get a neutral mark + their name rather than a guessed logo.
const ANTIGRAVITY = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 16h-3.2L12 10.4 8.2 19H5z" fill="none" stroke="#3B6CF6" strokeWidth="2" strokeLinejoin="round" /><circle cx="12" cy="20.5" r="1.4" fill="#3B6CF6" /></svg>;
const V0 = <span className="tile__word">v0</span>;

const MARKS: Record<string, { mark: React.ReactNode; tone: string; caption?: string }> = {
  figma: { mark: FIGMA, tone: 'light' },
  antigravity: { mark: ANTIGRAVITY, tone: 'light', caption: 'Antigravity' },
  claudecode: { mark: CLAUDE, tone: 'ink', caption: 'Code' },
  aistudio: { mark: GEMINI, tone: 'light', caption: 'AI Studio' },
  v0: { mark: V0, tone: 'dark' },
  framer: { mark: FRAMER, tone: 'dark' },
};
const TOOLS = heroObjects.tools.list.map(t => ({ ...t, ...MARKS[t.id] }));

export default function CreativeToolsObject() {
  const [fan, setFan] = useState(false);
  const [pick, setPick] = useState<string | null>(null);
  return (
    <HeroObject id="tools" order={8} depth={0.95} drift={[60, 220]} spin={6} from="bottom">
      {/* the click is handled on the container so a tap on the button or on any tile toggles it */}
      <div className={`tools${fan ? ' is-fanned' : ''}`} onClick={() => { setFan(f => !f); setPick(null); sfx('press'); }}>
        <button type="button" className="tools__hit" aria-expanded={fan} aria-label={`${heroObjects.tools.label}: ${TOOLS.map(t => t.name).join(', ')}. ${fan ? 'Stack them' : 'Spread them out'}`} />
        <ul className="tools__stack" aria-hidden={!fan}>
          {TOOLS.map((t, i) => (
            <li key={t.id} className={`tile tile--${t.tone} tile--${t.id}${pick === t.id ? ' is-picked' : ''}`} style={{ '--i': i, '--d': i - (TOOLS.length - 1) / 2 } as React.CSSProperties}>
              {/* once fanned, each card is its own button: what the tool is for */}
              <button type="button" className="tile__btn" tabIndex={fan ? 0 : -1} aria-expanded={pick === t.id}
                aria-label={`${t.name}: ${t.about}`}
                onClick={e => { e.stopPropagation(); setFan(true); setPick(p => (p === t.id ? null : t.id)); sfx('tick'); }} />
              <span className="tile__face">
                <span className="tile__mark">{t.mark}</span>
                {t.caption && <span className="tile__cap mono">{t.caption}</span>}
              </span>
              <span className="tile__name">{t.name}</span>
            </li>
          ))}
        </ul>
        <span className="obj-note obj-note--tools hand" aria-hidden="true">{heroObjects.tools.note}</span>
        <span className="tools__about" role="status">{pick ? <><b>{TOOLS.find(x => x.id === pick)!.name}</b> {TOOLS.find(x => x.id === pick)!.about}</> : ''}</span>
      </div>
    </HeroObject>
  );
}

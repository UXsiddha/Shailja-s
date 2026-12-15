import { useState } from 'react';
import { heroObjects } from '../../../content';
import { sfx } from '../../../lib/sound';
import { HeroObject } from './Inline';
import { CutoutFilter, GrainFilter, useSvgIds } from './shared';

/* Rio — a sitting Chihuahua as a paper cut-out, with a brass RIO tag on the collar. Inline in the hero headline
 * (decision 0059). Hover: a head tilt, ears twitch, a blink, the tail wags, the tag swings. Tap/click: a wiggle and
 * a hello. Now and then, a blink on his own.
 * Set heroObjects.rio.photo to use a real cut-out photo instead of the illustration. */

function RioTag({ ids }: { ids: Record<'brass' | 'brassEdge', string> }) {
  return (
    <g className="rio__tag">
      <circle cx="130" cy="171" r="4.2" fill="none" stroke={`url(#${ids.brassEdge})`} strokeWidth="2.2" />
      <circle cx="130" cy="194" r="19.5" fill={`url(#${ids.brassEdge})`} />
      <circle cx="130" cy="194" r="18" fill={`url(#${ids.brass})`} />
      <circle cx="130" cy="194" r="14.6" fill="none" stroke="#8A6420" strokeOpacity=".45" strokeWidth=".8" />
      <circle cx="130" cy="179.4" r="1.6" fill="#6E4E14" />
      {/* engraved: dark cut + light lip below it */}
      <text x="130" y="200.6" textAnchor="middle" className="rio__tagtext" fill="#FFF3C9" fillOpacity=".55">RIO</text>
      <text x="130" y="199.8" textAnchor="middle" className="rio__tagtext" fill="#4F360B">RIO</text>
      <path d="M117 186a17 17 0 0 1 9-6" stroke="#fff" strokeOpacity=".55" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </g>
  );
}

export function RioIllustration() {
  const ids = useSvgIds('cut', 'grain', 'body', 'head', 'cream', 'leg', 'ear', 'earR', 'eye', 'nose', 'collar', 'brass', 'brassEdge', 'soft', 'dog');
  const fawn = `url(#${ids.body})`;
  return (
    <svg className="rio__svg" viewBox="0 0 260 340" role="img" aria-label="Rio the Chihuahua, wearing a collar with a round brass tag that reads RIO">
      <defs>
        <CutoutFilter id={ids.cut} r={7} />
        <GrainFilter id={ids.grain} freq={1.3} opacity={0.22} />
        <filter id={ids.soft}><feGaussianBlur stdDeviation="3" /></filter>
        <radialGradient id={ids.body} cx="38%" cy="22%" r="85%">
          <stop offset="0" stopColor="#E7B57B" /><stop offset=".55" stopColor="#CF9457" /><stop offset="1" stopColor="#9C6435" />
        </radialGradient>
        <radialGradient id={ids.head} cx="40%" cy="30%" r="75%">
          <stop offset="0" stopColor="#EDC08A" /><stop offset=".6" stopColor="#D39A5D" /><stop offset="1" stopColor="#A86E3C" />
        </radialGradient>
        <linearGradient id={ids.cream} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F2D9B4" /><stop offset="1" stopColor="#FBEEDB" />
        </linearGradient>
        <linearGradient id={ids.leg} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#CF9457" /><stop offset=".55" stopColor="#E4BC8A" /><stop offset="1" stopColor="#F8E9D2" />
        </linearGradient>
        <linearGradient id={ids.ear} x1="1" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#C98274" /><stop offset=".6" stopColor="#EBB2A3" /><stop offset="1" stopColor="#F3CBBE" />
        </linearGradient>
        <linearGradient id={ids.earR} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#C98274" /><stop offset=".6" stopColor="#EBB2A3" /><stop offset="1" stopColor="#F3CBBE" />
        </linearGradient>
        <radialGradient id={ids.eye} cx="45%" cy="40%" r="60%">
          <stop offset="0" stopColor="#2A1810" /><stop offset=".7" stopColor="#140B07" /><stop offset="1" stopColor="#4A2C1A" />
        </radialGradient>
        <radialGradient id={ids.nose} cx="40%" cy="30%" r="70%">
          <stop offset="0" stopColor="#4A3530" /><stop offset="1" stopColor="#1A100D" />
        </radialGradient>
        <linearGradient id={ids.collar} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9EA4F4" /><stop offset="1" stopColor="#5E64D6" />
        </linearGradient>
        <radialGradient id={ids.brass} cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#FCE7A6" /><stop offset=".5" stopColor="#E2B75A" /><stop offset="1" stopColor="#A87A28" />
        </radialGradient>
        <linearGradient id={ids.brassEdge} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F5D98C" /><stop offset="1" stopColor="#7E5A18" />
        </linearGradient>
      </defs>

      <g filter={`url(#${ids.cut})`}>
        <g id={ids.dog}>
          {/* tail, curled behind the right haunch */}
          <path className="rio__tail" d="M194 270c38-4 54-40 36-66-8-11-22-8-18 4 10 18 2 40-22 44z" fill="#B57A43" />
          {/* haunches */}
          <path d="M52 300c-8-50 18-86 58-88h40c40 2 66 38 58 88-2 18-18 26-38 26H90c-20 0-36-8-38-26z" fill={fawn} />
          <path d="M60 296c2-28 16-48 34-58" stroke="#F2D3A8" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M200 296c-2-28-16-48-34-58" stroke="#7E4D27" strokeOpacity=".28" strokeWidth="5" fill="none" strokeLinecap="round" />
          {/* hind feet */}
          <ellipse cx="70" cy="322" rx="25" ry="9.5" fill={`url(#${ids.cream})`} />
          <ellipse cx="190" cy="322" rx="25" ry="9.5" fill={`url(#${ids.cream})`} />
          {/* torso + chest */}
          <path d="M94 150c-12 36-10 86 2 146h68c12-60 14-110 2-146z" fill={fawn} />
          <path d="M112 160c-12 36-8 86 2 140h32c10-54 14-104 2-140-10 8-26 8-36 0z" fill={`url(#${ids.cream})`} />
          <path d="M98 240c4 22 4 40 2 56M162 240c-4 22-4 40-2 56" stroke="#7E4D27" strokeOpacity=".3" strokeWidth="4" fill="none" />
          {/* front legs with cream socks */}
          <path d="M100 232c-2 30 0 62 2 86h22c0-26 0-56 0-82z" fill={`url(#${ids.leg})`} />
          <path d="M160 232c2 30 0 62-2 86h-22c0-26 0-56 0-82z" fill={`url(#${ids.leg})`} />
          <path d="M124 240v76M136 240v76" stroke="#7E4D27" strokeOpacity=".25" strokeWidth="1.5" />
          <ellipse cx="113" cy="321" rx="15.5" ry="8" fill="#FBEFDD" />
          <ellipse cx="147" cy="321" rx="15.5" ry="8" fill="#FBEFDD" />
          <path d="M108 318v6M114 317v7M120 318v6M142 318v6M148 317v7M154 318v6M64 318v6M72 317v7M184 318v6M192 317v7" stroke="#C9A67E" strokeWidth="1" strokeLinecap="round" />
          {/* shadow under the chin */}
          <ellipse cx="130" cy="154" rx="40" ry="12" fill="#6E4321" opacity=".35" filter={`url(#${ids.soft})`} />

          {/* ears */}
          <g className="rio__ear rio__ear--l">
            <path d="M78 92C58 66 40 30 42 6c4-4 10-4 16 0 24 16 46 40 56 64z" fill={fawn} />
            <path d="M80 82C66 60 54 36 52 16c18 12 40 32 52 52z" fill={`url(#${ids.ear})`} />
            <path d="M58 30c8 10 18 22 26 34M54 20c6 6 10 12 14 18" stroke="#FFF2E4" strokeOpacity=".5" strokeWidth="1" fill="none" strokeLinecap="round" />
          </g>
          <g className="rio__ear rio__ear--r">
            <path d="M182 92c20-26 38-62 36-86-4-4-10-4-16 0-24 16-46 40-56 64z" fill={fawn} />
            <path d="M180 82c14-22 26-46 28-66-18 12-40 32-52 52z" fill={`url(#${ids.earR})`} />
            <path d="M202 30c-8 10-18 22-26 34M206 20c-6 6-10 12-14 18" stroke="#FFF2E4" strokeOpacity=".5" strokeWidth="1" fill="none" strokeLinecap="round" />
          </g>

          {/* apple-dome head */}
          <path d="M76 104c-4-38 22-58 54-58s58 20 54 58c-2 26-18 48-54 52-36-4-52-26-54-52z" fill={`url(#${ids.head})`} />
          <path d="M124 52c-4 18-4 34 0 48h12c4-14 4-30 0-48z" fill="#F6DDB8" opacity=".55" filter={`url(#${ids.soft})`} />
          <path d="M92 70c10-10 22-16 34-17M168 70c-10-10-22-16-34-17" stroke="#F8DDB4" strokeOpacity=".45" strokeWidth="2" fill="none" strokeLinecap="round" />
          {/* muzzle + cheeks */}
          <ellipse cx="130" cy="133" rx="31" ry="21" fill={`url(#${ids.cream})`} />
          <ellipse cx="130" cy="120" rx="10" ry="14" fill="#F4DCB6" opacity=".8" />
          {/* eyes */}
          <ellipse cx="103" cy="108" rx="17" ry="16" fill="#8A5530" opacity=".45" />
          <ellipse cx="157" cy="108" rx="17" ry="16" fill="#8A5530" opacity=".45" />
          <g className="rio__eyes">
            <circle cx="103" cy="108" r="13.5" fill={`url(#${ids.eye})`} />
            <circle cx="157" cy="108" r="13.5" fill={`url(#${ids.eye})`} />
            <circle cx="98" cy="102.5" r="4.2" fill="#fff" opacity=".92" />
            <circle cx="152" cy="102.5" r="4.2" fill="#fff" opacity=".92" />
            <circle cx="108" cy="113" r="1.7" fill="#fff" opacity=".55" />
            <circle cx="162" cy="113" r="1.7" fill="#fff" opacity=".55" />
          </g>
          <path d="M89 98c6-6 16-8 24-4M171 98c-6-6-16-8-24-4" stroke="#7A4A26" strokeOpacity=".45" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          {/* nose + mouth */}
          <path d="M120 127c0-6 20-6 20 0s-6 10-10 10-10-4-10-10z" fill={`url(#${ids.nose})`} />
          <ellipse cx="126" cy="125" rx="3.4" ry="1.7" fill="#fff" opacity=".45" />
          <path d="M130 137v5m0 0c-4 4-10 4-13 1m13-1c4 4 10 4 13 1" stroke="#6A4330" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <ellipse cx="130" cy="147.5" rx="4" ry="3" fill="#E58E8E" />
          <g fill="#B98C66" opacity=".7">
            <circle cx="113" cy="133" r=".9" /><circle cx="116" cy="138" r=".9" /><circle cx="111" cy="139" r=".9" />
            <circle cx="147" cy="133" r=".9" /><circle cx="144" cy="138" r=".9" /><circle cx="149" cy="139" r=".9" />
          </g>
          {/* collar */}
          <path d="M92 150c18 14 58 14 76 0l2 10c-20 16-60 16-80 0z" fill={`url(#${ids.collar})`} />
          <path d="M95 156c18 12 52 12 70 0" stroke="#fff" strokeOpacity=".55" strokeWidth="1" strokeDasharray="2.5 2.5" fill="none" />
          <RioTag ids={ids} />
        </g>
        {/* fur grain, clipped to the dog's silhouette */}
        <use href={`#${ids.dog}`} filter={`url(#${ids.grain})`} />
      </g>
    </svg>
  );
}

function RioPhoto({ src }: { src: string }) {
  const ids = useSvgIds('brass', 'brassEdge');
  return (
    <span className="rio__photo">
      <img src={src} alt="Rio the Chihuahua" draggable={false} />
      <svg className="rio__phototag" viewBox="100 150 60 66" aria-hidden="true">
        <defs>
          <radialGradient id={ids.brass} cx="38%" cy="32%" r="75%"><stop offset="0" stopColor="#FCE7A6" /><stop offset=".5" stopColor="#E2B75A" /><stop offset="1" stopColor="#A87A28" /></radialGradient>
          <linearGradient id={ids.brassEdge} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F5D98C" /><stop offset="1" stopColor="#7E5A18" /></linearGradient>
        </defs>
        <path d="M130 150v20" stroke="#8C93F0" strokeWidth="2" />
        <RioTag ids={ids} />
      </svg>
    </span>
  );
}

export default function RioObject() {
  const { photo, hello } = heroObjects.rio;
  const [poked, setPoked] = useState(false);
  return (
    <HeroObject id="rio" order={1} depth={1.15} drift={[260, -80]} spin={8} from="right">
      <button type="button" className={`obj-btn rio${poked ? ' is-poked' : ''}`}
        aria-label="Rio the Chihuahua. Say hello"
        onClick={() => { setPoked(false); requestAnimationFrame(() => setPoked(true)); sfx('pop'); }}
        onAnimationEnd={e => { if (e.animationName === 'rio-wiggle') setTimeout(() => setPoked(false), 2600); }}>
        {photo ? <RioPhoto src={photo} /> : <RioIllustration />}
        <span className="rio__bubble" role="status">{poked ? hello : ''}</span>
      </button>
    </HeroObject>
  );
}

import { useState } from 'react';
import { heroObjects } from '../../../content';
import { sfx } from '../../../lib/sound';
import { HeroObject } from './Inline';
import { GrainFilter, useSvgIds } from './shared';

/* Rio — a sitting Chihuahua as a paper cut-out, with a brass RIO tag on the collar. Inline in the hero headline
 * (decision 0059). Hover: a head tilt, ears twitch, a blink, the tail wags, the tag swings. Tap/click: a wiggle and
 * a hello. Now and then, a blink on his own.
 * Set heroObjects.rio.photo to use a real cut-out photo instead of the illustration (the most authentic option). */

/* 0077: one illustration language for every hero object: flat matte paint, one shadow tone per surface, fine grain,
 * a contact shadow on the baseline. No sticker border, no gradients, no white gloss. */
const C = { fawn: '#C8925E', shade: '#A9733F', light: '#D9AC7D', cream: '#EEDFC8', creamShade: '#DCC7A8', ear: '#DDA594', ink: '#2A1D17', iris: '#4B2F1F' };

function RioTag() {
  return (
    <g className="rio__tag">
      <path d="M130 162v8" stroke="#9A7A3A" strokeWidth="2" />
      <circle cx="130" cy="171.5" r="3.2" fill="none" stroke="#9A7A3A" strokeWidth="1.8" />
      <circle cx="130" cy="190" r="15.5" fill="#B48A3C" />
      <circle cx="130" cy="190" r="13.8" fill="#C9A253" />
      <path d="M130 176.2a13.8 13.8 0 0 1 0 27.6z" fill="#B8913F" />
      {/* stamped, not embossed */}
      <text x="130" y="194.6" textAnchor="middle" className="rio__tagtext" fill="#6E5220">RIO</text>
    </g>
  );
}

export function RioIllustration() {
  const ids = useSvgIds('grain', 'dog');
  return (
    <svg className="rio__svg" viewBox="0 0 260 340" role="img" aria-label="Rio the Chihuahua, sitting, wearing a collar with a round brass tag that reads RIO">
      <defs>
        <GrainFilter id={ids.grain} freq={1.15} opacity={0.2} />
      </defs>
      {/* contact shadow on the baseline */}
      <ellipse cx="132" cy="329" rx="96" ry="6.5" fill="#1E1D2B" opacity=".16" />
      <g id={ids.dog}>
        {/* tail: a thin sickle curling up over the right haunch */}
        <path className="rio__tail" d="M190 292c22-4 36-18 40-38 3-14-1-27-9-31-5-2-8 2-6 6 6 12 4 26-4 36-6 8-15 13-25 15z" fill={C.shade} />
        {/* haunches, seen from the front: rounded, set wide */}
        <path d="M60 322c-8-40 6-76 42-90h56c36 14 50 50 42 90z" fill={C.fawn} />
        <path d="M200 322c6-34-2-64-28-82 10 22 12 52 4 82z" fill={C.shade} opacity=".75" />
        <path d="M60 322c-4-30 2-56 22-74-6 22-6 50 0 74z" fill={C.light} opacity=".55" />
        {/* hind feet */}
        <path d="M58 322c0-8 10-12 22-12s20 4 20 12z" fill={C.cream} />
        <path d="M160 322c0-8 8-12 20-12s22 4 22 12z" fill={C.creamShade} />
        {/* slim torso and chest */}
        <path d="M100 156c-10 36-10 86-4 166h68c6-80 6-130-4-166z" fill={C.fawn} />
        <path d="M150 160c8 40 8 100 4 162h10c6-80 6-130-4-166z" fill={C.shade} opacity=".7" />
        <path d="M114 162c-6 30-6 62 2 92 4 12 24 12 28 0 8-30 8-62 2-92-10 6-22 6-32 0z" fill={C.cream} />
        {/* front legs: fine-boned, cream to the toes */}
        <path d="M108 236c-2 30-2 60-1 84h17c1-26 1-56 0-84z" fill={C.cream} />
        <path d="M152 236c2 30 2 60 1 84h-17c-1-26-1-56 0-84z" fill={C.creamShade} />
        <path d="M104 322c0-6 5-9 12-9s11 3 11 9zM133 322c0-6 5-9 12-9s11 3 11 9z" fill={C.cream} />
        <path d="M111 316v5M116 315v6M121 316v5M140 316v5M145 315v6M150 316v5" stroke={C.creamShade} strokeWidth="1.2" strokeLinecap="round" />

        {/* ears: large, upright, a little outward; the inner ear one flat tone */}
        <g className="rio__ear rio__ear--l">
          <path d="M88 94C72 72 60 42 60 14c2-4 7-5 11-2 24 18 42 44 48 70z" fill={C.fawn} />
          <path d="M92 84C80 66 72 44 70 24c16 14 30 34 38 54z" fill={C.ear} />
          <path d="M70 24c6 22 14 42 24 58l-6 2C78 66 70 44 70 24z" fill={C.shade} opacity=".35" />
        </g>
        <g className="rio__ear rio__ear--r">
          <path d="M172 94c16-22 28-52 28-80-2-4-7-5-11-2-24 18-42 44-48 70z" fill={C.fawn} />
          <path d="M168 84c12-18 20-40 22-60-16 14-30 34-38 54z" fill={C.ear} />
          <path d="M172 94c16-22 28-52 28-80l2 4c0 28-12 56-26 78z" fill={C.shade} opacity=".6" />
        </g>

        {/* head: the chihuahua's apple dome, then a short, tapering muzzle */}
        <path d="M80 106c-2-32 22-54 50-54s52 22 50 54c-1 22-12 38-28 46-7 3-14 4-22 4s-15-1-22-4c-16-8-27-24-28-46z" fill={C.fawn} />
        <path d="M176 96c4 26-6 46-24 56 18-4 30-22 30-44 0-4-2-9-6-12z" fill={C.shade} opacity=".7" />
        <path d="M124 56c-3 14-3 30 0 44h12c3-14 3-30 0-44z" fill={C.light} opacity=".7" />
        <path d="M106 124c4-12 44-12 48 0 4 14-8 30-24 30s-28-16-24-30z" fill={C.cream} />
        <path d="M146 120c8 6 10 20 0 30 4-10 4-20 0-30z" fill={C.creamShade} />
        {/* almond eyes, set wide and a little slanted; a warm iris, no gloss */}
        <path d="M90 103c6-6 20-7 29 1-6 3-20 3-29-1z" fill={C.shade} opacity=".5" />
        <path d="M170 103c-6-6-20-7-29 1 6 3 20 3 29-1z" fill={C.shade} opacity=".5" />
        <g className="rio__eyes">
          <path d="M92 110c4-10 20-12 27-1-5 9-21 10-27 1z" fill={C.iris} />
          <path d="M168 110c-4-10-20-12-27-1 5 9 21 10 27 1z" fill={C.iris} />
          <circle cx="106" cy="108.5" r="5.4" fill={C.ink} />
          <circle cx="154" cy="108.5" r="5.4" fill={C.ink} />
          {/* one small, matte catchlight each: alive, not glossy */}
          <circle cx="103.6" cy="106" r="1.5" fill="#F3E6D6" opacity=".7" />
          <circle cx="151.6" cy="106" r="1.5" fill="#F3E6D6" opacity=".7" />
        </g>
        {/* nose and mouth */}
        <path d="M121 129c0-5 18-5 18 0 0 5-5 8-9 8s-9-3-9-8z" fill={C.ink} />
        <path d="M130 137v4m-7 3c3 3 11 3 14 0" stroke="#6B4B39" strokeWidth="1.3" fill="none" strokeLinecap="round" />
        {/* collar: plain lilac webbing */}
        <path d="M98 150c18 12 46 12 64 0l2 9c-20 14-48 14-68 0z" fill="#7A7DCB" />
        <path d="M150 156c6-2 10-4 14-6l1 7c-4 3-9 5-14 7z" fill="#5F62B3" />
        <RioTag />
      </g>
      {/* grain over the whole dog, clipped to its silhouette */}
      <use href={`#${ids.dog}`} filter={`url(#${ids.grain})`} />
    </svg>
  );
}

function RioPhoto({ src }: { src: string }) {
  return (
    <span className="rio__photo">
      <img src={src} alt="Rio the Chihuahua" draggable={false} />
      <svg className="rio__phototag" viewBox="100 150 60 66" aria-hidden="true">
        <RioTag />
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

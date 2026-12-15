import { useState } from 'react';
import { sfx } from '../lib/sound';

/* Hero travel set — paper-cutout artefacts on the floor to the left of the desk:
 * a boarding pass, and a passport with a second pass tucked into it. The passport
 * lifts on hover; a click swings the cover open on its spine to show a stamp page.
 * Everything printed here is decorative and fictional — no real document data. */

function Stamps() {
  return (
    <svg className="pp__stamps" viewBox="0 0 120 168" aria-hidden="true">
      {/* round arrival stamp */}
      <g className="stamp stamp--1" transform="rotate(-14 38 40)">
        <circle cx="38" cy="40" r="25" />
        <circle cx="38" cy="40" r="20" />
        <text x="38" y="37" textAnchor="middle" className="stamp__big">ARRIVED</text>
        <text x="38" y="47" textAnchor="middle" className="stamp__sm">· 14 · 03 ·</text>
        <path d="M20 40h4M52 40h4" />
      </g>
      {/* rectangular departure stamp */}
      <g className="stamp stamp--2" transform="rotate(9 84 78)">
        <rect x="60" y="64" width="50" height="28" rx="4" />
        <rect x="63" y="67" width="44" height="22" rx="2" />
        <text x="85" y="78" textAnchor="middle" className="stamp__big">DEPARTED</text>
        <text x="85" y="86" textAnchor="middle" className="stamp__sm">GATE 7 · 22:40</text>
      </g>
      {/* destination: mountains + sun */}
      <g className="stamp stamp--3" transform="rotate(-6 34 112)">
        <rect x="12" y="94" width="46" height="36" rx="3" strokeDasharray="2 2" />
        <circle cx="45" cy="105" r="4.5" />
        <path d="M15 127l12-16 7 9 6-7 15 14" />
        <text x="35" y="140" textAnchor="middle" className="stamp__sm">NORTH</text>
      </g>
      {/* destination: sea + sail */}
      <g className="stamp stamp--4" transform="rotate(12 88 132)">
        <ellipse cx="88" cy="130" rx="24" ry="19" />
        <path d="M70 136c4-3 8-3 12 0s8 3 12 0 8-3 12 0" />
        <path d="M86 132v-17l9 13z" />
        <text x="88" y="158" textAnchor="middle" className="stamp__sm">COAST</text>
      </g>
    </svg>
  );
}

export default function TravelSet() {
  const [open, setOpen] = useState(false);
  const toggle = () => { setOpen(o => !o); sfx('tick'); };

  return (
    <div className="travel" aria-label="Travel keepsakes">
      {/* boarding pass lying on the floor, under the passport */}
      <div className="ticket" aria-hidden="true">
        <div className="ticket__paper">
        <div className="ticket__main">
          <p className="ticket__head mono"><span>Boarding pass</span><span>SH 0107</span></p>
          <p className="ticket__route">
            <span><b>DSK</b><small className="mono">the desk</small></span>
            <svg className="ticket__plane" viewBox="0 0 24 24"><path d="M2 13.5l8-1.6L14.5 4h2l-2.2 7.6 4.7-.9 1.8-2.2h1.4l-1 3.5 1 3.5h-1.4L19 13.3l-4.7-.9L16.5 20h-2L10 12.1 2 10.5z" /></svg>
            <span><b>ANY</b><small className="mono">anywhere</small></span>
          </p>
          <p className="ticket__meta mono"><span>Seat <b>7A</b></span><span>Gate <b>B3</b></span><span>Group <b>1</b></span></p>
        </div>
        <div className="ticket__stub">
          <span className="ticket__bars" />
          <span className="mono">7A</span>
        </div>
        </div>
      </div>

      <button
        type="button"
        className={`pp${open ? ' is-open' : ''}`}
        aria-pressed={open}
        aria-label={open ? 'Passport, open on a page of travel stamps. Close it' : 'Passport. Open it to see travel stamps'}
        onClick={toggle}
      >
        {/* second boarding pass tucked under the cover */}
        <span className="pp__slip" aria-hidden="true">
          <span className="mono">BOARDING</span><i />
        </span>
        <span className="pp__book" aria-hidden="true">
          <span className="pp__page"><Stamps /></span>
          <span className="pp__cover">
            <span className="pp__front">
              <span className="pp__country">Republic of Curiosity</span>
              <svg className="pp__crest" viewBox="0 0 40 40">
                <circle cx="20" cy="20" r="13" />
                <ellipse cx="20" cy="20" rx="6" ry="13" />
                <path d="M7 20h26M9 13.5h22M9 26.5h22" />
                <path d="M20 2.5l1.1 2.3 2.5.3-1.8 1.7.5 2.5-2.3-1.2-2.3 1.2.5-2.5-1.8-1.7 2.5-.3z" className="pp__star" />
              </svg>
              <span className="pp__word">Passport</span>
              <span className="pp__sub">Travel document</span>
              <svg className="pp__chip" viewBox="0 0 24 16"><rect x="1" y="1" width="22" height="14" rx="2" /><circle cx="12" cy="8" r="3.2" /><path d="M1 8h7.8M15.2 8H23" /></svg>
            </span>
            <span className="pp__inside">
              <span className="mono">Visas · Notes</span>
              <span className="pp__hand">places that<br />changed how<br />I see things</span>
            </span>
          </span>
        </span>
      </button>
      <span className="travel__hint hand" aria-hidden="true">{open ? 'close it' : 'peek inside'}</span>
    </div>
  );
}

/* =====================================================================
 * Shailja Sharma — portfolio content. Edit this file to update the site.
 *
 *  - Nothing here is invented. Facts come from the previous portfolio's content
 *    and the two live case studies (archived in legacy/).
 *  - Text in [square brackets] is a placeholder. It renders with a dashed style
 *    so it's easy to spot. Replace it and drop the brackets.
 *  - An empty url means "no case study yet": the card says "Case study soon".
 * ===================================================================== */

export const isPlaceholder = (s: string) => /^\[.*\]$/.test(s.trim());

export const site = {
  first: 'Shailja',
  last: 'Sharma',
  role: 'Product Designer',
  /** shown under the hero and in the footer */
  location: '[City]',
  year: 2026,
};

export const hero = {
  /** typed out above the name, one after another, then deleted (the first one shows with Motion off) */
  roles: ['Product designer at Bajaj Finserv Health.', 'Part designer.', 'Part builder.', 'Full-time curious.'],
  /** milliseconds a typed line stays before it is deleted */
  hold: 1900,
  hint: 'Move the pointer to steer through the clouds.',
};

/** the loader: a cabin wall with a plane window; the shade lifts on the clouds and you fly through.
 *  Shown once per visit, on the home page. Any click or key skips it. */
export const boarding = {
  kicker: 'Window seat',
  title: 'Shailja Sharma',
  note: 'Portfolio',
  skip: 'Click anywhere to skip',
};

/** the scroll-filled statement under the hero */
export const statement =
  'Most of my work has been in health insurance and benefits: choosing cover, understanding a plan, using what you’re entitled to. The rules are complicated. The people using them just want to get it right.';

/* ------------------------------ WORK ------------------------------ */
export type Visual =
  | { kind: 'browser'; main: string; side?: string }
  | { kind: 'phones'; front: string; back: string }
  | { kind: 'image'; src: string };

export type Project = {
  id: string;
  title: string;
  role: string;
  /** the short line under the card title */
  meta: string;
  description: string;
  url: string;
  /** backdrop behind the screens */
  tone: 'lilac' | 'apricot' | 'sky';
  visual: Visual;
  alt: string;
};

export const work = {
  heading: 'Selected work',
  support: 'Health insurance and benefits at Bajaj Finserv Health: how employees choose cover, how members use it, and a care tracker for the Wellness Program.',
};

export const projects: Project[] = [
  {
    id: 'pre',
    title: 'Pre-Enrolment Portal',
    role: 'Product designer',
    meta: 'Product design · Health insurance enrolment',
    description: 'A redesign of how employees choose health cover, add family members and navigate the rules behind their benefits.',
    url: 'https://pre-enrolment-case-study.vercel.app/',
    tone: 'lilac',
    visual: { kind: 'browser', main: '/assets/pre/card-sc-96.jpg', side: '/assets/pre/sc-104.jpg' },
    alt: 'Redesigned Base Policy and Add Dependants screens of the Pre-Enrolment Portal.',
  },
  {
    id: 'util',
    title: 'Utilisation',
    role: 'UX / Product designer',
    meta: 'UX / Product design · Mobile app & PWA',
    description: 'My Plans and Usage Summary, redesigned so members can see what their employer’s plan covers, who it covers and what’s left, and book care from the same screen.',
    url: 'https://utilisation-case-study.vercel.app/',
    tone: 'apricot',
    visual: { kind: 'phones', front: '/assets/util/card-usage-summary.png', back: '/assets/util/card-my-plans.jpg' },
    alt: 'Redesigned My Plans and Usage Summary screens on two phones.',
  },
  {
    id: 'diabetes',
    title: 'AI-driven Diabetes Care',
    role: 'Wellness Program',
    meta: 'AI · Wellness Program · Mobile app',
    description: 'A diabetes care tracker in Bajaj Finserv Health’s Wellness Program: an estimated HbA1c level, weekly goals against actual readings, and reminders to log blood glucose.',
    url: '',
    tone: 'sky',
    visual: { kind: 'image', src: '/assets/diabetes/ai-tracker.jpg' },
    alt: 'Diabetes care tracker on a phone: estimated HbA1c level, weekly goals against readings, and reminders.',
  },
];

/* ------------------------------ ABOUT ------------------------------ */
export const about = {
  label: 'About',
  hello: ['Beyond the', 'pixels.'],
  /** put a photo in public/assets/about/ and set its path here; until then a placeholder frame shows */
  portrait: '',
  portraitAlt: 'Shailja Sharma',
  bio: [
    'Most of the work happens before the screens: understanding the rules, the people, and where they get stuck. I talk to the people using it and the teams running it, map every rule and dependency, then show one decision at a time, with its consequence right beside it.',
    'Lately I build as much as I design. I prototype with Claude Code, v0, Antigravity and Google AI Studio, so an idea can be tried, not just drawn.',
  ],
  aside: '[A line about you outside work: what you read, make or collect.]',

  /* the walk-in: the Bara Darwaza of Purana Qila, then the inner wall where the scrapbook opens */
  place: 'Purana Qila, Delhi',
  gateHint: 'Scroll to fly down to the qila',
  /* the band of cloud in front of the qila as it rises (rendered from the site's own cloud shader) */
  cloudbank: { day: '/assets/qila/cloudbank.webp', night: '/assets/qila/cloudbank-night.webp' },
  /* the scrapbook: a travel journal in six spreads (the cover opens on the first). Every line here is
     from copy already on the site; text in [brackets] is yours to fill. A photo slot with src '' shows
     a marked empty frame: put the photo in public/assets/journal/ and set its path.
     A `memory` opens larger when its keepsake is clicked. */
  journal: {
    coverTitle: 'Beyond the pixels',
    coverName: 'Shailja',
    prev: 'Previous page',
    next: 'Next page',
    hint: 'Click a keepsake to open it. Click the page corner to turn.',
    hintTouch: 'Tap a keepsake. Swipe to turn.',
    close: 'Close',
    caseStudy: 'Read the case study',
    soon: 'Case study soon',
    /* the opening spread */
    intro: {
      label: 'Meet Shailja',
      heading: 'A little about me…',
      text: ['Hey, I’m Shailja.', 'I don’t rush clarity. I find the one thing a person needs to know at each step, and quietly move everything else out of the way.'],
      portrait: { caption: 'that’s me', memory: { title: 'That’s me', story: 'The person behind the work.', more: '[A line about this photo — to supply]' } },
      card: { title: 'Traveller’s card', fields: [
        { label: 'Name', value: 'Shailja Sharma' },
        { label: 'Occupation', value: 'Product designer' },
        { label: 'Currently at', value: 'Bajaj Finserv Health' },
        { label: 'Based in', value: '[City]' },
      ] },
      stamp: ['Full-time', 'curious'],
      notes: ['part designer,', 'part builder'],
      worldLabel: 'My little world',
      worldHeading: 'Bits I’ve kept',
      rio: { caption: 'Rio, chief of morale', memory: { title: 'Rio', story: 'Chief of morale.', more: '[A line about Rio — to supply]', img: '/assets/about/rio.webp' } },
      pass: { from: 'GWL', to: 'ANY', toLong: 'Anywhere', seat: '7A', note: 'window seat, please', memory: { title: 'GWL → anywhere', story: 'Window seat, please.', more: '[A trip you remember — to supply]' } },
      photo: { src: '', ph: '[A favourite photo — to supply]', date: '[date]', memory: { title: '[A favourite photo — to supply]', story: '[Where it was taken, and why it stayed with you — to supply]' } },
      postcard: { ph: '[A postcard from a place you love — to supply]', message: '[A short note on the back — to supply]', memory: { title: '[A place you love — to supply]', story: '[Why it’s special — to supply]' } },
      turn: 'turn the page →',
    },
    chapters: [
      {
        n: '01', title: 'Where it all began',
        sign: { caption: 'where it all began', memory: { title: 'Gwalior', story: 'Where it all began.', more: '[What Gwalior means to you — to supply]', img: '/assets/about/sign.webp' } },
        photoA: { src: '', ph: '[A photo from Gwalior — to supply]', date: '[year]', memory: { title: '[A photo from Gwalior — to supply]', story: '[The story behind it — to supply]' } },
        photoB: { src: '', ph: '[A photo from when you were little — to supply]', date: '[year]', memory: { title: '[A childhood photo — to supply]', story: '[A memory that goes with it — to supply]' } },
        note: '[A person, a place or a moment that started it all — to supply]',
        margin: 'GWL, 0 kms',
      },
      {
        n: '02', title: 'Places I’ve been',
        passport: { caption: 'places that changed how I see things', memory: { title: 'Passport', story: 'Places that changed how I see things.', more: '[A travel memory — to supply]', img: '/assets/about/passport-open.webp' } },
        map: { from: 'GWL', to: 'anywhere', note: 'the route so far' },
        plane: 'window seat, please',
        places: [
          { src: '', ph: '[A place — to supply]', stamp: '[Place]', date: '[date]', memory: { title: '[A place — to supply]', story: '[What happened there — to supply]' } },
          { src: '', ph: '[Another place — to supply]', stamp: '[Place]', date: '[date]', memory: { title: '[Another place — to supply]', story: '[What happened there — to supply]' } },
          { src: '', ph: '[A third place — to supply]', stamp: '[Place]', date: '[date]', memory: { title: '[A third place — to supply]', story: '[What happened there — to supply]' } },
        ],
        why: '[Why one of these places is special — to supply]',
      },
      {
        n: '03', title: 'Beyond the pixels',
        lately: 'Lately I build as much as I design.',
        toolsTitle: 'My toolkit',
        tools: ['Claude Code', 'v0', 'Antigravity', 'Google AI Studio'],
        workTitle: 'Things I’ve built',
        field: 'health insurance & benefits, at Bajaj Finserv Health',
      },
      {
        n: '04', title: 'Little things I love',
        tea: { caption: 'peach iced tea, always', memory: { title: 'Peach iced tea', story: 'Peach iced tea, always.', img: '/assets/about/tea.webp' } },
        lighter: { caption: 'for candles, mostly', memory: { title: 'The lighter', story: 'For candles, mostly.', img: '/assets/about/lighter.webp' } },
        lamp: 'click the lamp',
        repeat: { label: 'On repeat', text: '[A song you love — to supply]' },
        moment: { src: '', ph: '[An everyday moment — to supply]', date: '[date]', memory: { title: '[An everyday moment — to supply]', story: '[What it is and why you love it — to supply]' } },
      },
      {
        n: '05', title: 'Still collecting stories',
        curious: [
          { label: 'Exploring', text: '[What you’re exploring right now]' },
          { label: 'Learning', text: '[Something you’re learning]' },
          { label: 'Inspired by', text: '[An idea, person or project that inspires your work]' },
        ],
        motto: 'Full-time curious.',
        next: 'the next one goes here',
        closing: '[A closing message, in your words — to supply]',
        hello: 'Say hello',
      },
    ],
  },
  /* the photographs (Wikimedia Commons: credit them, with their licence and what was changed, wherever
     they're shown). door: the point the walk aims at, as fractions of the photo's width and height. */
  photos: {
    /* the Bara Darwaza from the front, straight on. doorBox: the doorway's cut-out (left, top, right, bottom as fractions): what's beyond shows only there until you're through */
    gate: { src: '/assets/qila/gate.webp', sm: '/assets/qila/gate-sm.webp', w: 2400, h: 1800, door: [0.5016, 0.635], doorBox: [0.4558, 0.5685, 0.5475, 0.70], by: 'Jonathan Freundlich', page: 'https://commons.wikimedia.org/wiki/File:Purana_Qila,_Delhi_-_Entrance_gate.jpg', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', changed: 'resized, colour-graded, sky and doorway cut out' },
    /* the passage inside the fort wall: pointed arches receding to a far doorway. door: the vanishing point */
    corridor: { src: '/assets/qila/corridor.webp', sm: '/assets/qila/corridor-sm.webp', w: 2048, h: 1536, door: [0.515, 0.535], by: 'Varun Shiv Kapur', page: 'https://commons.wikimedia.org/wiki/File:Passageway_and_chambers_inside_fort_wall,_Purana_Qila,_Delhi.jpg', license: 'CC BY 2.0', licenseUrl: 'https://creativecommons.org/licenses/by/2.0/', changed: 'colour-graded, graffiti removed' },
    /* an inner wall of the Qila-i-Kuhna mosque, with a carved lamp niche over a ledge on two brackets.
       door: the niche (what you see through the gate's doorway); ledge: the top of the ledge, where the book stands */
    wall: { src: '/assets/qila/wall.webp', sm: '/assets/qila/wall-sm.webp', w: 2400, h: 1596, door: [0.495, 0.45], ledge: 0.733, by: 'Biswarup Ganguly', page: 'https://commons.wikimedia.org/wiki/File:Lamp_Niche_-_Southern_Inner_Wall_-_Qila-e-Kuhna_Masjid_-_Old_Fort_-_New_Delhi_2014-05-13_2878.JPG', license: 'CC BY 3.0', licenseUrl: 'https://creativecommons.org/licenses/by/3.0/', changed: 'resized, colour-graded' },
  },
  /* music in the qila. With src empty, a slow alap in Raag Yaman over a tanpura is
     synthesised in the browser (src/lib/raga.ts). To use a recording you have the rights
     to, put it in public/assets/about/ and set its path here, e.g. '/assets/about/alap.mp3'. */
  music: {
    src: '',
    on: 'Music on',
    off: 'Music off',
    blocked: 'Tap for music',
    label: 'Music in the qila',
  },
  /* the threshold, for visitors who open /about directly: browsers only allow sound after a click,
     so the first click is the step inside */
  enter: {
    title: 'Step inside the qila',
    note: 'A slow raag plays while you walk in. You can stop it any time.',
    withMusic: 'Enter with music',
    quiet: 'Enter quietly',
  },
};

/* ---------------------------- EXPERIENCE ---------------------------- */
export type Role = { company: string; role: string; dates: string; summary: string };
export const experience = {
  label: 'Experience',
  roles: [
    {
      company: 'Bajaj Finserv Health',
      role: '[Your role]',
      dates: '[20XX — Present]',
      summary: 'Pre-Enrolment Portal, Utilisation, and AI-driven diabetes care for the Wellness Program.',
    },
    { company: '[Company]', role: '[Role]', dates: '[20XX — 20XX]', summary: '[One line on what you worked on.]' },
    { company: '[Company]', role: '[Role]', dates: '[20XX — 20XX]', summary: '[One line on what you worked on.]' },
  ] as Role[],
};

/* --------------------------- TESTIMONIALS --------------------------- */
// Hidden until real quotes exist. Never publish invented endorsements.
export const testimonials = {
  show: false,
  label: 'Kind words',
  items: [] as { quote: string; name: string; designation: string; organisation: string }[],
};

/* ------------------------------ CONTACT ------------------------------ */
export const contact = {
  /* the bank of cloud the page ends on (a photograph from Wikimedia Commons: credit it wherever it's shown) */
  clouds: { src: '/assets/clouds/footer-clouds.webp', sm: '/assets/clouds/footer-clouds-sm.webp', by: 'Alvesgaspar', page: 'https://commons.wikimedia.org/wiki/File:Clouds_May_2014-2a.jpg', license: 'CC BY-SA 3.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/3.0/', changed: 'cropped, colour-graded, sky removed' },
  heading: ['Let’s', 'connect!'],
  email: '[email — to supply]',
  linkedin: '[LinkedIn URL — to supply]',
};

export const nav: { id: string; label: string; page?: string }[] = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About', page: '/about' },   // its own page
  { id: 'experience', label: 'Experience' },
  ...(testimonials.show ? [{ id: 'words', label: 'Words' }] : []),
  { id: 'contact', label: 'Contact' },
];

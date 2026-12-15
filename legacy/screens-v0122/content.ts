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

/* ------------------------------ HOME (0120: light restart) ------------------------------ */
/* the new hero: the first line types itself out and sunflowers grow from its letters; the second line
   and the subtext come in after. The subtext is built only from copy already on the site:
   hero.roles[0] and the statement (health insurance and benefits at Bajaj Finserv Health), and the bio
   ("Lately I build as much as I design ... so an idea can be tried, not just drawn"). */
export const home = {
  hello: 'hi, i am shailja sharma',
  /* the second line, each role with its small glitching icon (components/Glitch.tsx);
     "curious" is from the earlier hero line "Full-time curious." */
  roles: [
    { text: 'a product designer', icon: 'design' },
    { text: 'vibe coder', icon: 'code' },
    { text: 'a curious thinker', icon: 'think' },
  ] as { text: string; icon: 'design' | 'code' | 'think' }[],
  sub: [
    'Most of my work has been in health insurance and benefits at Bajaj Finserv Health.',
    'Lately I build as much as I design, so an idea can be tried, not just drawn.',
  ],
};

/* the sections after the hero (0122), after spencergabor.work's: a curved carousel of the three
   projects, a grid of screens from them, and the contact block. Projects come from `projects` below. */
export const featured = {
  title: 'featured work',
  sub: 'Health insurance and benefits at Bajaj Finserv Health',
  soon: 'Case study soon',
  /* the carousel card for each project (scripts/make-tiles.py) */
  cards: { pre: '/assets/tiles/feature-pre.webp', util: '/assets/tiles/feature-util.webp', diabetes: '/assets/tiles/feature-diabetes.webp' } as Record<string, string>,
  open: 'Open case study',
};
export const screens = {
  title: 'inside the work',
  sub: 'Screens from the three projects. Each one opens its case study.',
  /* made by scripts/make-tiles.py from the case-study screens; screens that show people's names are left out */
  tiles: [
    { src: '/assets/tiles/pre-optional.webp', project: 'pre', alt: 'Optional Policies step of the Pre-Enrolment Portal' },
    { src: '/assets/tiles/util-plans.webp', project: 'util', alt: 'My Plans screen with a blocked-benefits notice' },
    { src: '/assets/tiles/diabetes-tracker.webp', project: 'diabetes', alt: 'Diabetes care tracker on a phone' },
    { src: '/assets/tiles/pre-enrol.webp', project: 'pre', alt: 'Corporate Enrolment Module sign-in' },
    { src: '/assets/tiles/util-copay.webp', project: 'util', alt: 'What is co-pay? explainer sheet' },
    { src: '/assets/tiles/pre-flex.webp', project: 'pre', alt: 'Flex Benefits step with standalone flex options' },
    { src: '/assets/tiles/util-usage.webp', project: 'util', alt: 'Usage Summary of plan benefits' },
    { src: '/assets/tiles/pre-illus.webp', project: 'pre', alt: 'Illustration of a family under an umbrella from the portal' },
    { src: '/assets/tiles/util-consult.webp', project: 'util', alt: 'Choose type of consultation sheet' },
    { src: '/assets/tiles/pre-cover.webp', project: 'pre', alt: 'Top-up cover and Add Dependants form' },
    { src: '/assets/tiles/util-lab.webp', project: 'util', alt: 'Select booking method sheet for a lab test' },
    { src: '/assets/tiles/pre-verify.webp', project: 'pre', alt: 'OTP verification screen' },
    { src: '/assets/tiles/pre-base.webp', project: 'pre', alt: 'Base Policy with sum insured details' },
    { src: '/assets/tiles/util-blocked.webp', project: 'util', alt: 'My Plans when plan benefits are blocked' },
    { src: '/assets/tiles/feature-util.webp', project: 'util', alt: 'My Plans and Usage Summary side by side' },
  ],
};
export const ending = {
  title: 'contact',
  rights: 'All rights reserved',
};

/* ---- everything below is the previous site's copy (0001–0119), kept as the source of facts ---- */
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
  /* the board on the qila wall (after lunatemplate's About): a paragraph with highlighted words, and
     stickers around it. Every line is from copy already on the site; text in [brackets] is yours to fill.
     s: the sticker a highlighted word goes with */
  board: {
    kicker: 'About me',
    text: [
      'Most of the work happens ', { w: 'before the screens', s: 'note' }, ': understanding the rules, ',
      { w: 'the people', s: 'badge' }, ', and where they get stuck. Then I show ',
      { w: 'one decision at a time', s: 'step' }, ', with its consequence right beside it. Lately I ',
      { w: 'build as much as I design', s: 'tools' }, ', so an idea can be ', { w: 'tried, not just drawn', s: 'flower' }, '.',
    ] as (string | { w: string; s: string })[],
    stickers: {
      photo: { caption: 'Shailja', empty: '[Your photo]' },
      note: 'Map every rule and dependency.',
      badge: { role: 'Product designer', org: 'Bajaj Finserv Health' },
      step: { a: '1 decision', b: 'its consequence' },
      tools: ['Claude Code', 'v0', 'Antigravity', 'Google AI Studio'],
      stamp: 'Purana Qila · Delhi',
    },
    ctas: { hello: 'Get in touch', work: 'See the work' },
    hint: 'Drag the stickers around.',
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

/* ------------------------------ TOOL STACK ------------------------------ */
/* the home page's turning drum of tools; icon: a key in src/lib/toolIcons.ts (Simple Icons, CC0), or ''
   for a plain lettered tile (no official mark available, so none is drawn) */
export const tools = {
  label: 'Tool stack',
  items: [
    { name: 'Figma', icon: 'figma' },
    { name: 'Cursor', icon: 'cursor' },
    { name: 'Claude', icon: 'claude' },
    { name: 'Claude Code', icon: 'claude' },
    { name: 'Miro', icon: 'miro' },
    { name: 'Notion', icon: 'notion' },
    { name: 'Framer', icon: 'framer' },
    { name: 'Antigravity', icon: '' },
  ],
};

/* ---------------------------- EXPERIENCE ---------------------------- */
export type Role = { company: string; role: string; dates: string; summary: string };
export const experience = {
  label: 'Experience',
  roles: [
    {
      company: 'Bajaj Finserv Health',
      role: '[Your role]',
      dates: '[20XX to Present]',
      summary: 'Pre-Enrolment Portal, Utilisation, and AI-driven diabetes care for the Wellness Program.',
    },
    { company: '[Company]', role: '[Role]', dates: '[20XX to 20XX]', summary: '[One line on what you worked on.]' },
    { company: '[Company]', role: '[Role]', dates: '[20XX to 20XX]', summary: '[One line on what you worked on.]' },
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
  /* the bank of cloud the page ends on: our own render, from scripts/footer-clouds.py */
  /* the sea of cloud the page ends on: a Wikimedia Commons photo (credit it wherever it's shown), made by scripts/footer-clouds.py */
  clouds: { src: '/assets/clouds/footer-clouds.webp', sm: '/assets/clouds/footer-clouds-sm.webp', by: 'Alpsdake', page: 'https://commons.wikimedia.org/wiki/File:Sea_of_clouds_from_Mount_Fuji.jpg', license: 'CC BY-SA 4.0', licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/', changed: 'cropped, sky removed, colour-graded' },
  heading: ['Let’s', 'connect!'],
  email: '[email to supply]',
  linkedin: '[LinkedIn URL to supply]',
};

export const nav: { id: string; label: string; page?: string }[] = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About', page: '/about' },   // its own page
  { id: 'experience', label: 'Experience' },
  ...(testimonials.show ? [{ id: 'words', label: 'Words' }] : []),
  { id: 'contact', label: 'Contact' },
];

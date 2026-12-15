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
  /* the two lines of monospaced subtext under the tagline were removed in 0124 (owner: "remove any such
     text or typo style"); they're in legacy/hero-v0123-with-subtext/ */
};

/* the work section (0123), after varunkhandelwal.in's: a soft panel of project cards, each with its
   picture, title and a one-line caption; hovering shows the description. Projects come from `projects`
   below; their titles and captions are written here without hyphens or separators. */
/* the preloader (0124): the line under its counter, and the screen shown on the phone sticker */
export const preloader = {
  label: 'loading',
  phoneScreen: '/assets/util/card-usage-summary.png',
};

export const workGrid = {
  title: 'work',
  open: 'View case study',
  soon: 'Case study soon',
  cards: {
    pre: { src: '/assets/work/pre.webp', title: 'Pre Enrolment Portal', caption: 'Product design, health insurance enrolment' },
    util: { src: '/assets/work/util.webp', title: 'Utilisation', caption: 'UX and product design, mobile app and PWA' },
    diabetes: { src: '/assets/work/diabetes.webp', title: 'AI driven Diabetes Care', caption: 'AI, wellness program, mobile app' },
  } as Record<string, { src: string; title: string; caption: string }>,
};
/* the nav (0124): a glass pill at the top */
export const navBar = {
  home: 'shailja sharma',
  links: [
    { id: 'work', label: 'Work' },
    { id: 'experience', label: 'Experience' },
    { id: 'about', label: 'About me' },
    { id: 'connect', label: 'Let’s connect' },
  ],
};

/* Experience (0124): from `experience` below, written without hyphens */
export const experienceGlass = {
  title: 'experience',
  roles: [
    { company: 'Bajaj Finserv Health', role: '[Your role]', dates: '[20XX to Present]', summary: 'Pre Enrolment Portal, Utilisation, and AI driven diabetes care for the Wellness Program.' },
    { company: '[Company]', role: '[Role]', dates: '[20XX to 20XX]', summary: '[One line on what you worked on.]' },
    { company: '[Company]', role: '[Role]', dates: '[20XX to 20XX]', summary: '[One line on what you worked on.]' },
  ],
};

/* About me (0124): from `about` below */
export const aboutGlass = {
  title: 'about me',
  photo: '[Your photo]',
  role: 'Product designer at Bajaj Finserv Health',
  bio: [
    'Most of the work happens before the screens: understanding the rules, the people, and where they get stuck. I talk to the people using it and the teams running it, map every rule and dependency, then show one decision at a time, with its consequence right beside it.',
    'Lately I build as much as I design. I prototype with Claude Code, v0, Antigravity and Google AI Studio, so an idea can be tried, not just drawn.',
  ],
  tools: ['Claude Code', 'v0', 'Antigravity', 'Google AI Studio'],
  aside: '[A line about you outside work: what you read, make or collect.]',
};

/* the guide (0124; Shailja's avatar since 0127, Sunny before): click her when she sits in the corner and
   a small chat opens. Scripted, no AI and nothing sent anywhere: it matches what you type to a section or
   a project. Its lines only use facts already on the site, now in her own voice. */
export const guide = {
  name: 'Shailja',
  open: 'Chat with Shailja',
  close: 'Close the chat',
  hello: 'Hi, I’m Shailja! I can show you round my portfolio. Where to?',
  placeholder: 'Ask about work, projects, contact…',
  chips: [
    { id: 'work', label: 'See the work' },
    { id: 'experience', label: 'Experience' },
    { id: 'about', label: 'About me' },
    { id: 'connect', label: 'Get in touch' },
  ],
  replies: {
    work: 'Three projects from health insurance and benefits at Bajaj Finserv Health. Taking you there!',
    experience: 'Here’s my experience. Bajaj Finserv Health is the latest stop.',
    about: 'Short version: I’m a product designer at Bajaj Finserv Health, and I build as much as I design. Here’s the rest.',
    connect: 'Lovely! Here’s how to say hello.',
    pre: 'The Pre Enrolment Portal: how employees choose health cover and add family members. Opening it below.',
    util: 'Utilisation: My Plans and Usage Summary, so members see what their plan covers. Opening it below.',
    diabetes: 'AI driven Diabetes Care, for the Wellness Program. Its case study is coming soon; here it is in the work.',
    hello: 'Hello! Try “work”, “about” or “contact”.',
    unknown: 'Hmm, I only know my way round this page. Try one of these:',
  } as Record<string, string>,
  /* words that lead to each answer */
  keys: {
    pre: ['pre', 'enrol', 'enrolment', 'portal', 'insurance', 'cover'],
    util: ['utilisation', 'utilization', 'plans', 'usage', 'pwa', 'app'],
    diabetes: ['diabetes', 'ai', 'wellness', 'health tracker', 'glucose'],
    work: ['work', 'project', 'projects', 'case', 'portfolio', 'design'],
    experience: ['experience', 'job', 'jobs', 'career', 'company', 'bajaj', 'resume', 'cv'],
    about: ['about', 'who', 'shailja', 'bio', 'tools', 'background'],
    connect: ['contact', 'connect', 'email', 'mail', 'linkedin', 'hire', 'reach', 'touch'],
    hello: ['hi', 'hello', 'hey', 'hola', 'namaste'],
  } as Record<string, string[]>,
};

/* the story (0127): as you scroll, Shailja's avatar (components/Companion.tsx) talks you through the page
   in speech bubbles, like a chat. Facts only from copy already on the site (home, aboutGlass, guide,
   workGrid); the rest is just her saying hello. Lines show one after another. */
export const story = {
  hero: ['hi, i’m shailja!', 'a product designer at Bajaj Finserv Health. scroll, and i’ll show you round'],
  work: ['this is my work: health insurance and benefits at Bajaj Finserv Health', 'hover a project and i’ll tell you about it'],
  cards: {
    pre: 'the Pre Enrolment Portal: how employees choose health cover and add family members',
    util: 'Utilisation: My Plans and Usage Summary, so members see what their plan covers',
    diabetes: 'AI driven Diabetes Care, for the Wellness Program. its case study is coming soon',
  } as Record<string, string>,
  experience: ['where i’ve worked. Bajaj Finserv Health is the latest stop'],
  about: ['a little about me', 'lately i build as much as i design, so an idea can be tried, not just drawn'],
  connect: ['lovely! here’s how to say hello'],
  hearts: 'oh, hello!',
  /* when you play with her */
  poke: ['hey!', 'that tickles', 'ouch'],
  pull: ['whoa', 'stretchy!'],
  pulls: 'okay, that’s enough stretching',
  sleep: 'zzz',
  wake: 'oh! you’re back',
  open: 'click me to chat',
};

/* 0130: the glass site (after bikiron.in) and the dark About book (after howtotalktowhitekidsaboutracism.com).
   Every line here is copy already on the site (index.html's description, aboutGlass, navBar) or a plain
   control label. */
export const glassHome = {
  intro: 'Product designer making health insurance and benefits simpler to use.',
  role: 'Product designer at Bajaj Finserv Health',
  work: 'Work',
  more: 'About me',
};
export const loader = {
  /* the pictures that flick through the preloader's frame */
  frames: ['/assets/work/pre.webp', '/assets/avatar/shailja.webp', '/assets/work/util.webp', '/assets/work/diabetes.webp'],
  name: 'shailja sharma',
  role: 'Product Designer',
};
/* 0132: the intro under the hero, with highlighted phrases (all from copy already on the site:
   aboutGlass.role, home.roles, index.html's description) */
export const introLine: { t: string; hl?: 'pink' | 'peach' | 'green' | 'blue' }[] = [
  { t: 'I am a ' }, { t: 'product designer', hl: 'pink' }, { t: ' at ' }, { t: 'Bajaj Finserv Health', hl: 'blue' },
  { t: ', a ' }, { t: 'vibe coder', hl: 'green' }, { t: ' and ' }, { t: 'a curious thinker', hl: 'peach' },
  { t: ', making ' }, { t: 'health insurance and benefits', hl: 'green' }, { t: ' simpler to use.' },
];
/* 0135: each project's gallery row in Work (only pictures already shown on the site) */
export const workGallery: Record<string, string[]> = {
  pre: ['/assets/work/pre.webp', '/assets/pre/card-sc-96.jpg', '/assets/pre/sc-104.jpg'],
  util: ['/assets/work/util.webp', '/assets/util/card-usage-summary.png', '/assets/util/card-my-plans.jpg'],
  diabetes: ['/assets/work/diabetes.webp', '/assets/diabetes/ai-tracker.jpg'],
};
export const sectionLabels = { work: 'Selected work', experience: 'experience', about: 'about me', connect: 'let’s connect' };
export const aboutBook = {
  back: 'Back home',
  prev: 'Previous page',
  next: 'Next page',
  /* page labels are read out to screen readers only */
  page: 'Page',
};

export const ending = {
  title: 'let’s connect',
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

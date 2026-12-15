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
/** the About section on the home page: a short summary, and the way into the About page */
export const aboutPeek = {
  label: 'About',
  heading: ['Beyond the', 'pixels.'],
  summary: 'Hey, I’m Shailja. I don’t rush clarity: I find the one thing a person needs to know at each step, and quietly move everything else out of the way. Most of my work has been in health insurance and benefits at Bajaj Finserv Health, and lately I build as much as I design.',
  more: 'View more',
};

/** the About page: from the clouds down into a field of sunflowers (drawn in particles) */
export const about = {
  label: 'About',
  hello: ['Beyond the', 'pixels.'],
  drop: 'Scroll down into the field',
  hint: 'Move your pointer through the sunflowers.',
  hintTouch: 'Drag through the sunflowers.',
  intro: {
    hi: 'Hey, I’m Shailja.',
    lines: ['I don’t rush clarity.', 'I find the one thing a person needs to know at each step, and quietly move everything else out of the way.'],
  },
  cards: [
    { title: 'What I work on', text: 'Most of my work has been in health insurance and benefits at Bajaj Finserv Health: choosing cover, understanding a plan, using what you’re entitled to. The rules are complicated. The people using them just want to get it right.' },
    { title: 'How I work', text: 'Most of the work happens before the screens: understanding the rules, the people, and where they get stuck. I talk to the people using it and the teams running it, map every rule and dependency, then show one decision at a time, with its consequence right beside it.' },
    { title: 'Lately', text: 'I build as much as I design. I prototype with Claude Code, v0, Antigravity and Google AI Studio, so an idea can be tried, not just drawn.', tags: ['Claude Code', 'v0', 'Antigravity', 'Google AI Studio'] },
  ],
  little: {
    title: 'Little things',
    items: [
      { k: 'Where it all began', v: 'Gwalior' },
      { k: 'Chief of morale', v: 'Rio' },
      { k: 'Always', v: 'Peach iced tea' },
      { k: 'On a plane', v: 'Window seat, please' },
    ],
  },
  aside: '[A line about you outside work: what you read, make or collect.]',
  ctas: { work: 'See my work', hello: 'Say hello' },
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

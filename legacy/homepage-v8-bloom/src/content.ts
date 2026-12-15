/* =====================================================================
 * IN FULL BLOOM — all site content. Edit this file to update the portfolio.
 *
 *  - Nothing here is invented. Facts come from the previous portfolio's content
 *    file and the two live case studies (archived in legacy/homepage-v7-before-bloom).
 *  - Text in [square brackets] is a placeholder. It renders with a dashed
 *    "placeholder" style so it's easy to spot. Replace it and drop the brackets.
 *  - An empty url means "no case study yet": the card shows "Case study soon"
 *    instead of a link.
 * ===================================================================== */

export const isPlaceholder = (s: string) => /^\[.*\]$/.test(s.trim());

export const site = {
  /** the wordmark in the navigation (from the brief) */
  wordmark: 'Siddha',
  /** used for the copyright line and page metadata */
  name: 'Shailja Sharma',
  role: 'Product Designer',
};

export const hero = {
  /** each line is one row of the headline; words wrapped in *asterisks* take the accent colour */
  lines: ['Part designer.', 'Part *builder.*', 'Full-time *curious.*'],
  support: 'I design thoughtful digital experiences, turn complex problems into simpler products, and enjoy making cool stuff with cool people.',
  primary: { label: 'Explore my work', href: '#work' },
  secondary: { label: 'Get to know me', href: '#about' },
};

export const nav = [
  { id: 'work', label: 'Work' },
  { id: 'experience', label: 'Experience' },
  { id: 'about', label: 'About' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'contact', label: 'Contact' },
];

/* ------------------------------ WORK ------------------------------ */
export type Cover =
  /** real screenshots from a live case study */
  | { kind: 'browser'; main: string; side?: string; alt: string }
  | { kind: 'phones'; front: string; back: string; alt: string }
  /** art-directed cover with abstract interface blocks — replace with real screens when available */
  | { kind: 'chat' | 'store' | 'emr'; alt: string };

export type Project = {
  id: string;
  title: string;
  description: string;
  role: string;
  category: string;
  year: string;
  url: string;
  /** the project's own colour world (used by its cover) */
  tone: 'sky' | 'sage' | 'clay' | 'lilac' | 'apricot';
  cover: Cover;
};

export const work = {
  label: 'Selected work',
  heading: 'The things *I build.*',
  support: 'A few problems I’ve had the pleasure of making simpler.',
};

export const projects: Project[] = [
  {
    id: 'workperks',
    title: 'WorkPerks Chatbot',
    description: 'A conversational experience designed to simplify employee benefits discovery.',
    role: '[Role]',
    category: '[Category]',
    year: '[Year]',
    url: '',
    tone: 'sky',
    cover: { kind: 'chat', alt: 'Illustrative cover: a phone showing a conversation interface.' },
  },
  {
    id: 'wellness',
    title: 'Wellness Store',
    description: 'A digital wellness ecosystem focused on employee health and engagement.',
    role: '[Role]',
    category: '[Category]',
    year: '[Year]',
    url: '',
    tone: 'sage',
    cover: { kind: 'store', alt: 'Illustrative cover: a tablet and phone showing a storefront layout.' },
  },
  {
    id: 'emr',
    title: 'Generative EMR',
    description: 'AI-powered healthcare documentation and clinical workflow experience.',
    role: '[Role]',
    category: '[Category]',
    year: '[Year]',
    url: '',
    tone: 'clay',
    cover: { kind: 'emr', alt: 'Illustrative cover: a laptop showing a documentation workspace.' },
  },
  {
    id: 'pre',
    title: 'Pre-Enrolment Portal',
    description: 'A redesign of how employees choose health cover, add family members and navigate the rules behind their benefits.',
    role: 'Product designer',
    category: 'Health insurance · Enrolment',
    year: '[Year]',
    url: 'https://pre-enrolment-case-study.vercel.app/',
    tone: 'lilac',
    cover: { kind: 'browser', main: '/assets/pre/card-sc-96.jpg', side: '/assets/pre/sc-104.jpg', alt: 'Redesigned Base Policy and Add Dependants screens of the Pre-Enrolment Portal.' },
  },
  {
    id: 'util',
    title: 'Utilisation',
    description: 'A redesign of My Plans and Usage Summary, so members can see what their employer’s plan covers, who it covers and what’s left, and book care from the same screen.',
    role: 'UX / Product Designer',
    category: 'Health benefits · Mobile app & PWA',
    year: '[Year]',
    url: 'https://utilisation-case-study.vercel.app/',
    tone: 'apricot',
    cover: { kind: 'phones', front: '/assets/util/card-usage-summary.png', back: '/assets/util/card-my-plans.jpg', alt: 'Redesigned My Plans and Usage Summary screens on two phones.' },
  },
];

/* ---------------------------- EXPERIENCE ---------------------------- */
export type Role = { company: string; role: string; dates: string; summary: string; contributions: string[] };
export const experience = {
  label: 'Experience',
  heading: 'The *journey.*',
  support: 'Product design across healthcare, insurance and the systems behind them.',
  roles: [
    {
      company: 'Bajaj Finserv Health',
      role: '[Your role]',
      dates: '[20XX — Present]',
      summary: 'Designing health insurance and benefits products: choosing cover, understanding a plan, and using what you’re entitled to.',
      // from the live case studies and the previous portfolio
      contributions: [
        'Redesigned the Pre-Enrolment Portal: how employees choose health cover, add family members and navigate the rules behind their benefits.',
        'Redesigned My Plans and Usage Summary for the mobile app and PWA, so members can see what’s covered, who’s covered and what’s left.',
        'Designed an AI-driven diabetes care tracker for the Wellness Program.',
      ],
    },
    { company: '[Company]', role: '[Role]', dates: '[20XX — 20XX]', summary: '[One line on what you worked on.]', contributions: [] },
    { company: '[Company]', role: '[Role]', dates: '[20XX — 20XX]', summary: '[One line on what you worked on.]', contributions: [] },
  ] as Role[],
};

/* ------------------------------ ABOUT ------------------------------ */
export const about = {
  label: 'About',
  heading: 'Beyond the *pixels.*',
  intro: 'I don’t rush clarity. I find the one thing a person needs to know at each step, and quietly move everything else out of the way.',
  bio: '[Two or three conversational lines in your own words — where you’re based, how you came to design, what makes you curious.]',
  approach: {
    title: 'How I design',
    lede: 'Most of the work happens before the screens: understanding the rules, the people, and where they get stuck.',
    steps: [
      { title: 'Listen', body: 'Talk to the people using it and the teams running it. Find where decisions stall.' },
      { title: 'Untangle', body: 'Map every rule and dependency, so nothing surprises anyone later.' },
      { title: 'Design', body: 'Show one decision at a time, with its consequence right beside it.' },
      { title: 'Test', body: 'Put it in front of real users, watch, and simplify again.' },
    ],
  },
  building: {
    title: 'Building & experimenting',
    body: 'Lately I build as much as I design. I prototype with Claude Code, v0, Antigravity and Google AI Studio, so an idea can be tried, not just drawn.',
    tools: ['Figma', 'Framer', 'Claude Code', 'v0', 'Antigravity', 'Google AI Studio'],
  },
  interests: [
    { id: 'photography', title: 'Photography', note: '[What you love to photograph]' },
    { id: 'music', title: 'Music', note: '[On repeat — a song or artist]' },
    { id: 'coffee', title: 'Coffee', note: '[Your coffee order]' },
  ],
  /** personal artefacts (from the previous portfolio, with their original captions) */
  artefacts: [
    { src: '/assets/about/rio.webp', alt: 'Rio the Chihuahua, illustrated', caption: 'Rio — chief of morale' },
    { src: '/assets/about/passport-open.webp', alt: 'An open passport with travel stamps and a boarding pass', caption: 'GWL → anywhere' },
    { src: '/assets/about/tea.webp', alt: 'A glass of peach iced tea', caption: 'peach iced tea, always' },
  ],
  /** personal photographs: put files in public/assets/about/ and set src (shown only once supplied) */
  photos: [
    { src: '', caption: '[A photo you took]' },
    { src: '', caption: '[A photo of you]' },
  ],
};

/* --------------------------- TESTIMONIALS --------------------------- */
// PLACEHOLDERS ONLY — never publish invented endorsements.
export type Testimonial = { quote: string; name: string; designation: string; organisation: string; portrait: string };
export const testimonials = {
  label: 'Testimonials',
  heading: 'Words from *people.*',
  items: [
    { quote: '[Testimonial — to supply]', name: '[Name]', designation: '[Designation]', organisation: '[Organisation]', portrait: '' },
    { quote: '[Testimonial — to supply]', name: '[Name]', designation: '[Designation]', organisation: '[Organisation]', portrait: '' },
    { quote: '[Testimonial — to supply]', name: '[Name]', designation: '[Designation]', organisation: '[Organisation]', portrait: '' },
  ] as Testimonial[],
};

/* ------------------------------ CONTACT ------------------------------ */
export const contact = {
  heading: 'Have something *growing* in mind?',
  support: 'Let’s make something meaningful together.',
  email: '[email — to supply]',
  linkedin: '[LinkedIn URL — to supply]',
};

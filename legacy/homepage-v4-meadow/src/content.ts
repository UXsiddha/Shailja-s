/* =====================================================================
 * ALL SITE CONTENT — edit this file to update the portfolio.
 *
 *  - Project facts come only from the two live case studies.
 *  - Text in [square brackets] is a placeholder: it renders with a dashed
 *    "placeholder" style so it's easy to spot. Replace it and drop the brackets.
 *  - "Dummy copy" (supplied in the brief, editable) is marked with a comment.
 *  - To add a project / experience stage / testimonial, add an object to the
 *    relevant array — the sections render whatever is here.
 * ===================================================================== */

export const isPlaceholder = (s: string) => /^\[.*\]$/.test(s.trim());

export const person = {
  name: 'Shailja Sharma',
  firstName: 'Shailja',
  role: 'Product Designer',
  /** Shown in the nav only when real (leave '' to hide). */
  availability: '',
  hero: {
    greeting: 'Hey, I’m',
    name: ['Shailja', 'Sharma.'],
    line: 'Product Designer & Creative Thinker.',
    support: 'Designing thoughtful experiences, exploring new ideas and making things happen.',
    // the typographic statement (rendered in capitals by CSS, so screen readers read it normally)
    opening: { hello: 'Hello, I’m', name: 'Shailja.' },
    story: { a: 'I turn', b: ['Complex', 'problems'], c: 'into', d: 'thoughtful', e: 'digital experiences.' },
    closing: 'I’m a product designer & creative thinker.',
  },
  contact: {
    // from the existing portfolio (shailja-sharma-portfolio.vercel.app)
    headline: 'Let’s connect.',
    support: 'Open to product design roles and conversations about making complicated things simple.',
    resume: '[Résumé URL — to supply]',
    signoff: 'Pixels of purpose',
    email: '[email — to supply]',
    linkedin: '[LinkedIn URL — to supply]',
    socials: [
      { label: '[Social]', url: '' },
      { label: '[Social]', url: '' },
    ],
    location: '[City, Country — to supply]',
  },
};

/* --------------------------- HERO OBJECTS ---------------------------
 * The things on the hero "table". Copy for labels and hand-written notes.
 * Rio: drop a transparent cut-out photo (PNG/WebP, ~900px tall, dog facing
 * the viewer) at public/assets/hero/rio.webp and set `photo` to swap the
 * illustrated cut-out for the real Rio. The RIO tag is drawn on top either way. */
export const heroObjects = {
  rio: { photo: '', label: 'Rio', note: 'Rio — chief of morale', hello: 'Hi, I’m Rio. Chief of morale.' },
  tea: { label: 'Peach iced tea', note: 'peach iced tea, always' },
  lighter: { label: 'Lighter', note: 'for candles, mostly' },
  lamp: { label: 'Lamp' },
  flight: { label: 'Paper plane trip', note: 'window seat, please', tag: { from: 'GWL', to: 'ANY' } },
  passport: { label: 'Passport' },
  sign: { text: ['GWALIOR', '0 KMS'] as const, note: 'where it all began' },
  tools: {
    label: 'Tools I make things with', note: 'my toolkit',
    // what each tool is for — plain descriptions of the tools, not claims. Replace with how you use them.
    list: [
      { id: 'figma', name: 'Figma', about: 'Interface design and prototyping' },
      { id: 'antigravity', name: 'Antigravity', about: 'Google’s agent-first coding environment' },
      { id: 'claudecode', name: 'Claude Code', about: 'Anthropic’s agentic coding tool' },
      { id: 'aistudio', name: 'Google AI Studio', about: 'Prototyping with Gemini models' },
      { id: 'v0', name: 'v0', about: 'Vercel’s AI generator for UI and apps' },
      { id: 'framer', name: 'Framer', about: 'Interactive sites and motion prototypes' },
    ],
  },
};

/* ------------------------------ WORK ------------------------------ */
export type Meta = { label: string; value: string };
export type Img = { src: string; alt: string };
export type Project = {
  id: string;
  index: string;
  /** Visual layout of the showcase. Add a project with either layout. */
  layout: 'gallery' | 'split' | 'shot' | 'sketch';
  /** live = has a case study (url); progress / soon = card shown without a link. */
  status?: 'live' | 'progress' | 'soon';
  /** Pastel surface of the project's card on the homepage. */
  tone: 'lav' | 'peach' | 'green' | 'blue';
  url: string;
  tag: string;
  /** the short context line on the homepage card (organisation · area) */
  cardLabel?: string;
  title: string;
  lede: string;
  description: string;
  context?: string;
  meta: Meta[];
  highlights?: { code: string; title: string; body: string }[];
  chips?: string[];
  considerations?: string[];
  numbers?: { figure: string; unit: string; who: string; text: string }[];
  numbersNote?: string;
  impact?: string;
  media: { main: Img; layers: Img[]; floaters?: { src: string; caption: string }[]; card?: { main?: string; layers?: string[] } };
};

/** The images a homepage card shows: lighter crops where one exists. */
export const cardImages = (p: Project) => ({
  main: p.media.card?.main ?? p.media.main.src,
  layers: p.media.card?.layers ?? p.media.layers.map(l => l.src),
});

export const projects: Project[] = [
  {
    id: 'pre',
    index: '01',
    layout: 'gallery',
    tone: 'lav',
    url: 'https://pre-enrolment-case-study.vercel.app/',
    tag: 'Health insurance · Enrolment',
    cardLabel: 'Bajaj Finserv Health · Enrolment',
    title: 'Pre-Enrolment Portal',
    lede: 'Making employee pre-enrolment easier to navigate.',
    description: 'A redesign of how employees choose health cover, add family members and navigate the rules behind their benefits.',
    context: 'Employees found it hard to choose health cover for their family because the rules and costs behind each option were unclear. The redesign shows the rules and the cost of each choice at the moment it’s made.',
    meta: [
      { label: 'Role', value: 'Product designer' },
      { label: 'Team', value: '2 PMs, engineering' },
      { label: 'Client', value: 'Bajaj Finserv Health · Vidal Health TPA' },
      { label: 'Platform', value: '[Platform]' },
      { label: 'Duration', value: '[Duration]' },
    ],
    highlights: [
      { code: 'D1', title: 'Rules first', body: 'The lock-in rule is confirmed on its own, before any cover is chosen.' },
      { code: 'D2', title: 'Cost beside cover', body: 'Sum insured, top-up and premium share one panel with the total.' },
      { code: 'D3', title: 'Family limits', body: 'One dependants list offers only the relations the policy covers, with a live count.' },
      { code: 'D4', title: 'Configuration', body: 'One flow for every company; each company’s rules are settings, stated on screen.' },
    ],
    numbers: [
      { figure: '82.9', unit: '%', who: 'Zepto', text: '5,179 of 6,247 employees submitted their choices' },
      { figure: '88.9', unit: '%', who: 'Everest Group', text: '544 of 612 employees submitted their choices' },
    ],
    numbersNote: 'Enrolment reports from 2 of 72 client companies, dated 30 Sep 2026, read separately. Observed with no pre-redesign baseline, so they aren’t a measure of the redesign’s impact.',
    media: {
      main: { src: '/assets/pre/sc-104.jpg', alt: 'Redesigned welcome page: details from HR, the policy dates and the parents’ lock-in, confirmed before any cover.' },
      layers: [
        { src: '/assets/pre/sc-96.jpg', alt: 'Redesigned Base Policy: sum insured, the top-up and its premium beside the cover.' },
        { src: '/assets/pre/fg16-members.jpg', alt: 'Redesigned Add Dependants: eligible relations offered, Members: 2 of 3 added.' },
      ],
      card: { layers: ['/assets/pre/card-sc-96.jpg', '/assets/pre/fg16-members.jpg'] },
      // captions are the case study's own screen names
      floaters: [
        { src: '/assets/pre/sc-118.jpg', caption: 'Email or phone' },
        { src: '/assets/pre/sc-98.jpg', caption: 'Optional policies' },
        { src: '/assets/pre/sc-127.jpg', caption: 'Sum insured details' },
        { src: '/assets/pre/sc-125.jpg', caption: 'Choose how to pay' },
      ],
    },
  },
  {
    id: 'util',
    index: '02',
    layout: 'split',
    tone: 'peach',
    url: 'https://utilisation-case-study.vercel.app/',
    tag: 'Bajaj Finserv Health · Health benefits',
    cardLabel: 'Bajaj Finserv Health · Mobile app & PWA',
    title: 'Utilisation',
    lede: 'Helping employees find and use their health benefits.',
    description: 'A redesign of My Plans and Usage Summary, so members can see what their employer’s plan covers, who it covers and what’s left, and book care from the same screen.',
    meta: [
      { label: 'Role', value: 'UX / Product Designer' },
      { label: 'Platform', value: 'Mobile app and PWA' },
      { label: 'Scope', value: 'My Plans, Usage Summary, policy states' },
      { label: 'Duration', value: '[Duration]' },
    ],
    chips: ['What’s included', 'Who’s covered', 'What’s left', 'How to use it'],
    considerations: ['Plan discovery', 'Benefit categorisation', 'Member eligibility', 'Benefit balances and limits', 'Policy states', 'Contextual service journeys'],
    impact: 'Not measured yet. The case study lists what would show it: benefit-to-booking conversion, eligibility-related errors and benefit support requests.',
    media: {
      main: { src: '/assets/util/new-my-plans.png', alt: 'Redesigned My Plans: plan card, quick actions, plan members and benefit categories.' },
      layers: [
        { src: '/assets/util/new-usage-summary.png', alt: 'Redesigned Usage Summary: master wallet and each benefit’s balance against its limit.' },
        { src: '/assets/util/new-sheet-consult.png', alt: 'Choose type of consultation sheet over My Plans.' },
      ],
      card: { main: '/assets/util/card-my-plans.jpg', layers: ['/assets/util/card-usage-summary.png', '/assets/util/new-sheet-consult.png'] },
    },
  },
  /* 03 and 04 — carried over from the existing portfolio (shailja-sharma-portfolio.vercel.app),
   * copy verbatim. No case-study links yet, so their cards aren't clickable. */
  {
    id: 'diabetes',
    index: '03',
    layout: 'shot',
    tone: 'blue',
    status: 'progress',
    url: '',
    tag: 'AI · Wellness · Mobile app',
    cardLabel: 'Bajaj Finserv Health · Wellness',
    title: 'AI-driven Diabetes Care',
    lede: 'A diabetes care tracker in Bajaj Finserv Health’s Wellness Program.',
    description: 'A diabetes care tracker in Bajaj Finserv Health’s Wellness Program: an estimated HbA1c level, weekly goals against actual readings, and reminders to log blood glucose.',
    meta: [{ label: 'Client', value: 'Bajaj Finserv Health · Wellness Program' }],
    media: { main: { src: '/assets/diabetes/ai-tracker.jpg', alt: 'Diabetes care tracker: estimated HbA1c level, weekly goals against readings, reminders.' }, layers: [] },
  },
  {
    id: 'claims',
    index: '04',
    layout: 'sketch',
    tone: 'green',
    status: 'soon',
    url: '',
    tag: 'Insurance · Mobile app',
    cardLabel: 'Insurance · Mobile app',
    title: 'Claim Reimbursement',
    lede: 'Making health insurance claims trackable, from upload to payout.',
    description: 'Making health insurance claims trackable, from upload to payout.',
    meta: [],
    media: { main: { src: '', alt: '' }, layers: [] },
  },
];

/* More projects — EDITABLE PLACEHOLDERS, hidden until there's real content.
 * Set `show: true` (and fill category/role/year/url/image) to list one. */
export type MoreProject = { id: string; show: boolean; title: string; summary: string; category: string; role: string; year: string; url: string; image: string };
export const moreProjects: MoreProject[] = [
  { id: 'emr', show: false, title: 'Generative EMR', summary: 'AI-powered healthcare documentation and clinical workflow experience.', category: '[Category]', role: '[Role]', year: '[Year]', url: '', image: '' },
  { id: 'wellness', show: false, title: 'Wellness Platform', summary: 'A digital wellness ecosystem focused on employee health and engagement.', category: '[Category]', role: '[Role]', year: '[Year]', url: '', image: '' },
  { id: 'perks', show: false, title: 'WorkPerks', summary: 'A conversational experience designed to simplify employee benefits discovery.', category: '[Category]', role: '[Role]', year: '[Year]', url: '', image: '' },
  { id: 'hospital', show: false, title: 'Hospital Intelligence', summary: 'A platform for hospital analysis, operational insights and cost intelligence.', category: '[Category]', role: '[Role]', year: '[Year]', url: '', image: '' },
];

/* ------------------------- ABOUT (homepage) ------------------------- */
export const about = {
  heading: 'The person behind the work',
  // Statement, facts and tool stack from the existing portfolio.
  intro: 'I don’t rush clarity. I find the one thing a person needs to know at each step, and quietly move everything else out of the way.',
  bio: '[Two or three lines about you: where you’re based, how you came to design, what you care about outside work.]',
  facts: ['Senior UX / Product Designer', 'Enterprise & insurance', 'AI-powered healthcare', '[City]'],
  tools: ['Figma', 'FigJam', 'Framer', 'ProtoPie', 'Miro', 'Notion', 'Jira', 'Maze', 'Claude', 'Antigravity'],
  portrait: { src: '', alt: 'Portrait of Shailja Sharma', note: '[portrait — to supply]' },
  photos: [
    { src: '', caption: '[photo — to supply]' },
    { src: '', caption: '[photo — to supply]' },
  ],
  // Verbatim from the "What I learnt" chapters of the two case studies.
  philosophy: [
    { quote: 'A rule belongs at the decision it governs.', source: 'Pre-Enrolment Portal' },
    { quote: 'Show detail when it’s needed.', source: 'Utilisation' },
    { quote: 'Show limits before they’re hit.', source: 'Pre-Enrolment Portal' },
    { quote: 'Design one structure for many plans.', source: 'Utilisation' },
  ],
  interests: ['[Interest]', '[Interest]', '[Interest]'],
  inspirations: ['[Inspiration]', '[Inspiration]', '[Inspiration]'],
  funFacts: ['[Fun fact]', '[Fun fact]', '[Fun fact]'],
};

/* ---------------------------- ABOUT PAGE ---------------------------- */
// Everything here is DUMMY content from the brief or a placeholder.
export const aboutPage = {
  heading: 'A little about me.',
  intro: 'Hey, I’m Shailja. A product designer, curious thinker and someone who enjoys exploring the intersection of design, technology and everyday experiences.',
  portrait: { src: '', alt: 'Portrait of Shailja Sharma' },
  annotations: ['[a note about this photo]', '[where it was taken]'],
  loves: {
    heading: 'Things I love',
    note: 'Categories suggested in the brief — replace with the real ones.',
    items: [
      { title: 'Design', body: '[Why it matters to you — to supply]', image: '', tone: 'lav' },
      { title: 'Technology', body: '[Why it matters to you — to supply]', image: '', tone: 'char' },
      { title: 'Music', body: '[Why it matters to you — to supply]', image: '', tone: 'peri' },
      { title: 'Photography', body: '[Why it matters to you — to supply]', image: '', tone: 'warm' },
      { title: 'Travel', body: '[Why it matters to you — to supply]', image: '', tone: 'lilac' },
      { title: 'Coffee', body: '[Why it matters to you — to supply]', image: '', tone: 'warm' },
      { title: 'Art & inspiration', body: '[Why it matters to you — to supply]', image: '', tone: 'lav' },
    ],
  },
  gallery: {
    heading: 'Beyond the pixels',
    items: [
      { caption: '[Travel memory]', image: '' },
      { caption: '[Creative experiment]', image: '' },
      { caption: '[Everyday moment]', image: '' },
      { caption: '[Favourite object]', image: '' },
      { caption: '[Personal inspiration]', image: '' },
      { caption: '[Personal photograph]', image: '' },
    ],
  },
  philosophy: 'I believe good design is not just about how things look. It’s about how naturally they fit into people’s lives.',
  details: {
    heading: 'Small facts',
    items: [
      { label: 'Based in', value: '[City]' },
      { label: 'Currently', value: '[What you’re working on]' },
      { label: 'Coffee order', value: '[Your order]' },
      { label: 'On repeat', value: '[A song]' },
      { label: 'Reading', value: '[A book]' },
      { label: 'Secret skill', value: '[Something unexpected]' },
    ],
  },
  closing: 'Still curious. Still learning. Always making.',
};

/* ------------------------------ JOURNAL (About page) ------------------------------
 * The About page is a desk: a journal in the middle, a paper-cut portrait, and the hero's objects.
 * Verified copy is reused from elsewhere in this file (about, process, experience, projects,
 * heroObjects). Everything personal that isn't known yet is a [bracketed] placeholder.
 * PORTRAIT: drop a cut-out photo (transparent PNG/WebP, ~1200px tall) at the path below. */
export const journal = {
  portrait: { src: '', alt: 'Shailja Sharma', file: '/assets/about/portrait.png' },
  invite: 'There’s more to the story. Open my journal.',
  chapters: [
    { n: '01', title: 'A little about me' },
    { n: '02', title: 'How I think' },
    { n: '03', title: 'My journey' },
    { n: '04', title: 'Outside the screen' },
    { n: '05', title: 'Currently curious about' },
  ],
  me: {
    hello: 'Hey, I’m Shailja.',
    bio: '[Two or three conversational lines about you — where you grew up, how you found design, what you care about.]',
    annotation: '[a note in your own handwriting]',
  },
  outside: {
    music: '[On repeat — a song or artist]',
    coffee: '[Your coffee order]',
    travel: '[A place that stayed with you]',
    photos: ['[photo — to supply]', '[photo — to supply]'],
  },
  curious: {
    exploring: '[What you’re exploring right now]',
    learning: '[Something you’re learning]',
    inspiring: '[An idea, person or project that inspires your work]',
  },
  /* What each object on the desk says when clicked. `chapter` links it into the journal. */
  objects: {
    rio: { title: 'Rio', note: 'Chief of morale.', more: '[A line about Rio — to supply]', chapter: 3 },
    tea: { title: 'Peach iced tea', note: 'Peach iced tea, always.', more: '', chapter: 3 },
    lighter: { title: 'The lighter', note: 'For candles, mostly.', more: '', chapter: -1 },
    lamp: { title: 'The lamp', note: 'Click to switch it on.', more: '', chapter: -1 },
    passport: { title: 'Passport', note: 'Places that changed how I see things.', more: 'The stamps are illustrations — no real document details.', chapter: 3 },
    boarding: { title: 'Boarding pass', note: 'GWL → anywhere.', more: '[A travel memory — to supply]', chapter: 3 },
    plane: { title: 'The little plane', note: 'GWL → anywhere. Window seat, please.', more: '', chapter: 3 },
    sign: { title: 'GWALIOR 0 KMS', note: 'Where it all began.', more: '[What Gwalior means to you — to supply]', chapter: 3 },
    tools: { title: 'My toolkit', note: 'The tools I reach for most. Pick one.', more: '', chapter: 4 },
    portrait: { title: 'That’s me', note: 'The person behind the work.', more: '', chapter: 0 },
  } as Record<string, { title: string; note: string; more: string; chapter: number }>,
  /* How each tool card on the desk is used in your workflow — shown when a visitor picks that card.
   * The plain description of each tool is heroObjects.tools.list[].about. */
  toolUse: {
    figma: '[How you use Figma — to supply]',
    framer: '[How you use Framer — to supply]',
    claudecode: '[How you use Claude Code — to supply]',
    aistudio: '[How you use Google AI Studio — to supply]',
    antigravity: '[How you use Antigravity — to supply]',
    v0: '[How you use v0 — to supply]',
  } as Record<string, string>,
  note: { storage: 'Kept in this browser only — it isn’t sent to Shailja.' },
};

/* ---------------------------- EXPERIENCE ---------------------------- */
// TEMPORARY PLACEHOLDER stages supplied with the brief — not verified career history.
export type Stage = { n: string; title: string; body: string; note: string; org: string; role: string; dates: string; achievements: string[] };
export const experience = {
  // From the existing portfolio. Only the Bajaj Finserv Health entry is known; the rest are placeholders.
  heading: 'Where I’ve been designing.',
  support: 'Product design across healthcare, insurance and the systems behind them.',
  note: 'Roles and dates to be added.',
  stages: [
    { n: '01', title: 'Bajaj Finserv Health', body: 'Pre-Enrolment Portal for employee health insurance, and AI-driven diabetes care.', note: 'now', org: '', role: '[Your role]', dates: '[20XX to Present]', achievements: [] },
    { n: '02', title: '[Company]', body: '[One line on what you worked on.]', note: '', org: '', role: '[Role]', dates: '[20XX to 20XX]', achievements: [] },
    { n: '03', title: '[Company]', body: '[One line on what you worked on.]', note: '', org: '', role: '[Role]', dates: '[20XX to 20XX]', achievements: [] },
  ] as Stage[],
};

/* ---------------------------- HOW I WORK ---------------------------- */
// From the existing portfolio, verbatim.
export const process = {
  heading: ['Simple,', 'not simplistic.'],
  support: 'Most of the work happens before the screens: understanding the rules, the people, and where they get stuck.',
  steps: [
    { title: 'Listen', body: 'Talk to the people using it and the teams running it. Find where decisions stall.' },
    { title: 'Untangle', body: 'Map every rule and dependency, so nothing surprises anyone later.' },
    { title: 'Design', body: 'Show one decision at a time, with its consequence right beside it.' },
    { title: 'Test', body: 'Put it in front of real users, watch, and simplify again.' },
  ],
};

/* --------------------------- TESTIMONIALS --------------------------- */
// PLACEHOLDERS ONLY — never publish invented endorsements.
export type Testimonial = { quote: string; name: string; designation: string; company: string; relationship: string; photo: string };
export const testimonials = {
  heading: 'Kind words from people I’ve worked with.',
  support: 'A few thoughts from the people I’ve had the chance to learn, collaborate and build with.',
  note: 'Placeholders — real testimonials to be added.',
  // photo: a cut-out or square headshot (e.g. /assets/people/name.jpg); `relationship` shows as a small line
  items: [
    { quote: '[Testimonial — to supply]', name: '[Name]', designation: '[Designation]', company: '[Company]', relationship: '[Worked together on …]', photo: '' },
    { quote: '[Testimonial — to supply]', name: '[Name]', designation: '[Designation]', company: '[Company]', relationship: '[Relationship]', photo: '' },
    { quote: '[Testimonial — to supply]', name: '[Name]', designation: '[Designation]', company: '[Company]', relationship: '[Relationship]', photo: '' },
  ] as Testimonial[],
};

/* ------------------------------ NAV ------------------------------ */
export const navLinks = [
  { id: 'work', label: 'Work' },
  { id: 'about', label: 'About' },
  { id: 'journey', label: 'Experience' },
  { id: 'words', label: 'Testimonials' },
] as const;
/** sections tracked for the nav's "you are here" state */
export const chapters = [{ id: 'hello', label: 'Home' }, ...navLinks, { id: 'contact', label: 'Contact' }] as const;

import { asset } from '@/lib/base';

/** Case study content. Only statements supported by the CV or a repository. Omit a field rather than guess. */
export type Shot = { src: string; alt: string; w: number; h: number; caption: string };
export type Block = { title: string; body: string };
export type Project = {
  slug: string; no: string; name: string; short: string; category: string; tech: string[];
  tone: 'hook' | 'medi' | 'attend' | 'industry';
  intro: string; context: string; responsibilities: string[];
  decisions?: Block[]; architecture: { note: string; nodes: [string, string][] };
  features: string[]; tradeoffs?: Block[]; outcomes: string[]; lessons?: string[];
  links: { label: string; href: string }[]; shots: Shot[];
};

export const projects: Project[] = [
  {
    slug: 'hook-menclub', no: '01', name: 'Hook Menclub', tone: 'hook',
    short: 'A barber shop you can walk into before you arrive.',
    category: 'Creative development · Full-stack · 3D web',
    tech: ['React 19', 'TypeScript', 'Three.js', 'React Three Fiber', 'Vite', 'Supabase'],
    intro: 'Website and booking system for a men’s barber shop in Bang Khae, Bangkok: a scroll-driven 3D walkthrough of the shop, a price menu, chair booking and a staff dashboard.',
    context: 'A neighbourhood shop needs two things from a website: to show what walking in feels like, and to let someone take a chair without a phone call. It serves Thai speakers first, with English one tap away.',
    responsibilities: ['Built the scroll-driven 3D walkthrough with React Three Fiber', 'Built the bilingual Thai and English interface', 'Built chair booking and the staff dashboard behind a swappable storage layer'],
    decisions: [
      { title: 'Scroll is the only clock', body: 'Scroll position becomes a single progress value that drives camera, door, lighting and overlays. Nothing inside the render loop triggers a React render.' },
      { title: 'A fallback, not a blank page', body: 'Without WebGL, with reduced motion, or after a 3D error, visitors get a still hero and the same booking flow.' },
      { title: 'The chair is the resource', body: 'Availability is computed per station, so “by barber”, “by chair” and “any available” share one conflict check.' },
      { title: 'Storage behind an interface', body: 'The demo runs on browser storage with no backend; the same interface switches to Supabase.' },
    ],
    architecture: { note: 'Feature folders depend on services, services on shared code — never the other way round.', nodes: [
      ['Features', 'website · booking · experience · admin'], ['Services', 'storage interface · reminder rules'], ['Backends', 'localStorage · Supabase'], ['Shared', 'i18n · Bangkok time · availability'],
    ] },
    features: ['Scroll-driven 3D walkthrough of the shop', 'Thai and English interface', 'Chair booking with calendar file', 'Service selection with price menu', 'Staff dashboard with day schedule and CSV export', 'Swappable storage layer'],
    tradeoffs: [
      { title: 'Demo storage versus a real backend', body: 'The Supabase schema and functions are written but, as the repository states, not yet connected or run against a production database.' },
      { title: 'A demo PIN is not security', body: 'The demo staff PIN ships inside the page. The connected version is designed to use staff accounts instead.' },
    ],
    outcomes: ['Built for a Bangkok barber shop', 'Live demonstration publicly deployed', 'Source code public on GitHub'],
    links: [{ label: 'Open the live site', href: 'https://hook-menclub.vercel.app/' }, { label: 'View the repository', href: 'https://github.com/BUNNYBISANDA/HOOKSsalon' }],
    shots: [
      { src: asset('/images/hook/exterior.webp'), w: 1600, h: 1000, alt: '3D rendering of the Hook Menclub storefront at dusk with a lit sign', caption: 'The street, at dusk' },
      { src: asset('/images/hook/door.webp'), w: 1600, h: 1000, alt: 'Closer view of the shop door and neon lettering in Thai and English', caption: 'At the door' },
      { src: asset('/images/hook/enter.webp'), w: 1600, h: 1000, alt: 'The shop door swung open onto the interior', caption: 'The door opens' },
      { src: asset('/images/hook/interior.webp'), w: 1600, h: 1000, alt: '3D interior with barber chairs, mirrors and pendant lamps', caption: 'Inside' },
      { src: asset('/images/hook/chair.webp'), w: 1600, h: 1000, alt: 'A barber chair under a pendant lamp with the words Take a seat', caption: 'Take a seat' },
    ],
  },
  {
    slug: 'medi-notes', no: '02', name: 'MEDI Notes', tone: 'medi',
    short: 'Medical revision, organised the way you are examined.',
    category: 'Education technology · Knowledge systems',
    tech: ['Next.js', 'TypeScript', 'Supabase', 'PostgreSQL', 'Python'],
    intro: 'A study and revision platform for MBBS finals: notes, concept maps and past papers, browsed as a hierarchy and searched as one body of text.',
    context: 'Revision material arrives as folders of documents and images. Finding one fact means remembering where it was filed — or what somebody happened to call it.',
    responsibilities: ['Built the Next.js and Supabase platform with category browsing, concept maps, past papers and editor roles', 'Designed the database schema and its search indexes', 'Wrote the Python ingestion pipeline for source images'],
    decisions: [
      { title: 'A tag is not a place', body: 'Categories form a self-nesting tree for where something lives; tags describe it. The schema keeps the two apart.' },
      { title: 'Search by nickname', body: 'Notes carry aliases, so a sign or an eponym finds the condition it belongs to.' },
      { title: 'Permissions in the database', body: 'Reader and editor roles are enforced by PostgreSQL row-level security, not only by the interface.' },
      { title: 'Deduplicate by content', body: 'Media is identified by SHA-256 checksum, so the same image imported twice is stored once.' },
    ],
    architecture: { note: 'Source material is processed once; the application reads a clean, indexed model.', nodes: [
      ['Ingestion', 'Python · crop · checksum'], ['PostgreSQL', '11 tables · GIN + trigram'], ['Supabase', 'auth · row-level security'], ['Next.js', 'browse · map · recall'],
    ] },
    features: ['Hierarchical category browsing', 'Concept maps linked to notes', 'Full-text and trigram search', 'Past papers', 'Editor roles with row-level security', 'Automated media ingestion', 'Recall mode that hides answers for self-testing'],
    outcomes: ['In use', '63 notes and 28 concept maps imported', '267 media files imported', '11-table database schema'],
    links: [],
    shots: [
      { src: asset('/images/medi/map.webp'), w: 1075, h: 800, alt: 'A note card beside a colour-coded mind map for abdominal pain', caption: 'Card and concept map, side by side' },
      { src: asset('/images/medi/home.webp'), w: 1075, h: 360, alt: 'Home screen asking What do you want to revise, with department list', caption: 'One question to start' },
      { src: asset('/images/medi/phone.webp'), w: 390, h: 844, alt: 'Phone view of the Achalasia card with a drawn barium swallow diagram', caption: 'On a phone, found by nickname' },
    ],
  },
  {
    slug: 'attendx', no: '03', name: 'AttendX', tone: 'attend',
    short: 'Attendance that checks the code and the face.',
    category: 'Final Year Project · Attendance management',
    tech: ['QR check-in', 'Facial verification', 'Role-based access', 'Analytics'],
    intro: 'A session-based attendance system combining QR check-in with facial verification. Final Year Project at Siam University, graded A.',
    context: 'A QR code proves someone had the code. Pairing it with facial verification asks a second question: is this the right person?',
    responsibilities: ['Built session-based attendance capture combining QR check-in with facial verification', 'Built role-based permissions, attendance correction workflows and analytics reporting'],
    architecture: { note: 'A conceptual flow of the delivered features. The repository is private, so implementation details are not published here.', nodes: [
      ['Session', 'opened by staff'], ['QR check-in', 'something presented'], ['Face check', 'someone verified'], ['Record', 'correct · report'],
    ] },
    features: ['Session-based QR attendance', 'Facial verification', 'Role-based permissions', 'Attendance correction workflows', 'Analytics reporting'],
    outcomes: ['Completed and delivered', 'Final Year Project: Grade A'],
    links: [],
    shots: [],
  },
  {
    slug: 'industrial-digitalization', no: '04', name: 'Industrial Digitalization', tone: 'industry',
    short: 'Factory-floor questions, answered on one screen.',
    category: 'Professional experience · Manufacturing intelligence',
    tech: ['React', 'TypeScript', 'PostgreSQL', 'REST', 'Django REST Framework', 'Python', 'Express', 'MongoDB'],
    intro: 'Four pieces of software built as a Data Analyst Intern in the Digital Excellence Department at NanYang Textile Group, Bangkok, May to September 2026.',
    context: 'A garment manufacturer runs on questions that change by the hour: how efficient is each line, what is stopped, who is where, what did an improvement actually change, and what are customers saying.',
    responsibilities: [
      'Built the CEODA manufacturing analytics application in React and TypeScript on a PostgreSQL and REST API backend',
      'Developed ManLoad Daily, a workforce allocation tool',
      'Engineered the O2 Kaizen platform on Django REST Framework and React',
      'Built a customer review intelligence service in Python, Express, MongoDB and React',
    ],
    decisions: [
      { title: 'CEODA', body: 'One operational view of hourly efficiency, downtime and manpower.' },
      { title: 'ManLoad Daily', body: 'Spreadsheet-style drag-and-paste entry, operator transfer handling, line and date filters and automated net operator totals.' },
      { title: 'O2 Kaizen', body: 'Tracks improvement work: SMV against AMV comparison, ECRS records, video comparison and management reporting.' },
      { title: 'Customer Review Intelligence', body: 'Turns 5,347 reviews and 1,109 images into classified complaint themes and trend reporting.' },
    ],
    architecture: { note: 'The general shape shared by the applications; internal details are deliberately withheld.', nodes: [
      ['Records', 'production · reviews'], ['Services', 'REST · Django · Express'], ['Stores', 'PostgreSQL · MongoDB'], ['Views', 'React dashboards'],
    ] },
    features: ['Hourly efficiency, downtime and manpower view', 'Spreadsheet-style workforce entry', 'SMV and AMV comparison with ECRS records', 'Video comparison and reporting', 'Complaint classification and trend reports'],
    outcomes: ['Four applications built during the internship', '5,347 reviews and 1,109 images processed'],
    links: [],
    shots: [],
  },
];

export const otherProjects = [
  { name: 'ChainOS', what: 'Supply chain management', tech: 'NestJS · Next.js · Prisma · PostgreSQL', href: 'https://github.com/BUNNYBISANDA/ChainOS', live: undefined as string | undefined },
  { name: 'DrawBuilder', what: 'Live tournament draws', tech: 'React · Vite · Supabase Realtime', href: 'https://github.com/BUNNYBISANDA/DrawBuilder', live: 'https://draw-builder.vercel.app' },
  { name: 'BarberOps', what: 'Payment integration', tech: 'Next.js · Prisma · Stripe', href: 'https://github.com/BUNNYBISANDA/BarberOps', live: undefined },
];

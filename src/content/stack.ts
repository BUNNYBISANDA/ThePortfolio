/** Technology → projects mapping. Each entry was checked against the repository or the CV. */
export type Tech = { name: string; used: string[] };
export type Layer = { id: string; label: string; items: Tech[] };

const HOOK = 'Hook Menclub', MEDI = 'MEDI Notes', CEODA = 'CEODA', KAIZEN = 'O2 Kaizen',
  REVIEW = 'Review Intelligence', ATTEND = 'AttendX', CHAIN = 'ChainOS', DRAW = 'DrawBuilder', BARBER = 'BarberOps';

export const stack: Layer[] = [
  { id: 'fe', label: 'Frontend', items: [
    { name: 'React', used: [HOOK, MEDI, CEODA, KAIZEN, REVIEW, DRAW] },
    { name: 'Next.js', used: [MEDI, CHAIN, BARBER] },
    { name: 'TypeScript', used: [HOOK, MEDI, CEODA, CHAIN, BARBER] },
    { name: 'JavaScript', used: [DRAW] },
    { name: 'Vite', used: [HOOK, DRAW] },
    { name: 'Tailwind CSS', used: [CHAIN, BARBER] },
    { name: 'Three.js', used: [HOOK] },
  ] },
  { id: 'be', label: 'Backend', items: [
    { name: 'Node.js', used: [REVIEW, CHAIN, BARBER] },
    { name: 'Express', used: [REVIEW] },
    { name: 'NestJS', used: [CHAIN] },
    { name: 'Django REST Framework', used: [KAIZEN] },
    { name: 'Python', used: [MEDI, REVIEW] },
  ] },
  { id: 'db', label: 'Database', items: [
    { name: 'PostgreSQL', used: [CEODA, MEDI, CHAIN, BARBER] },
    { name: 'Supabase', used: [MEDI, HOOK, DRAW] },
    { name: 'Prisma', used: [CHAIN, BARBER] },
    { name: 'MongoDB', used: [REVIEW] },
    { name: 'SQL', used: [MEDI] },
  ] },
  { id: 'eng', label: 'Engineering', items: [
    { name: 'Git', used: [HOOK, MEDI, CHAIN, DRAW, BARBER] },
    { name: 'Docker', used: [] },
    { name: 'GitHub Actions / CI', used: [CHAIN] },
    { name: 'JWT authentication', used: [CHAIN] },
    { name: 'Role-based access control', used: [ATTEND, MEDI, CHAIN] },
  ] },
];

export type Flow = {
  id: string; action: string; project: string; note: string;
  stages: { name: string; tech: string; detail: string }[];
};

export const flows: Flow[] = [
  { id: 'search', action: 'Search a medical note', project: MEDI,
    note: 'Traced from the MEDI Notes design. Nothing is sent anywhere — this is a demonstration.',
    stages: [
      { name: 'Interface', tech: 'Next.js · React', detail: 'A student types “bird beak” into a single search field.' },
      { name: 'API', tech: 'Supabase client', detail: 'The query goes to Supabase as the signed-in reader or editor.' },
      { name: 'Business logic', tech: 'Row-level security', detail: 'Policies decide which rows this role may read. Aliases let a nickname find the formal term.' },
      { name: 'Database', tech: 'PostgreSQL', detail: 'GIN full-text and trigram indexes search the notes, tolerating partial spellings.' },
      { name: 'Response', tech: 'Ranked match', detail: 'The Achalasia card opens, with the matching alias highlighted.' },
    ] },
  { id: 'book', action: 'Book a barber’s chair', project: HOOK,
    note: 'The public demo stores bookings in the browser. The Supabase backend is prepared but not yet connected.',
    stages: [
      { name: 'Interface', tech: 'React 19', detail: 'Service, barber or chair, day and time — in Thai or English.' },
      { name: 'API', tech: 'Storage interface', detail: 'One interface, two backends: browser storage today, Supabase when connected.' },
      { name: 'Business logic', tech: 'Availability rules', detail: 'The chair must be free for the whole service, and the service must end by 19:30, Bangkok time.' },
      { name: 'Database', tech: 'localStorage / Postgres', detail: 'The write re-checks overlap. The Postgres schema states the same rule as an exclusion constraint.' },
      { name: 'Response', tech: 'Confirmation', detail: 'A booking code, a message preview and a calendar file.' },
    ] },
  { id: 'po', action: 'Create a purchase order', project: CHAIN,
    note: 'Based on the public ChainOS repository and its architecture notes.',
    stages: [
      { name: 'Interface', tech: 'Next.js server actions', detail: 'No client-side API calls: the form submits to the server.' },
      { name: 'API', tech: 'NestJS module', detail: 'A JWT-authenticated request reaches the module that owns purchasing.' },
      { name: 'Business logic', tech: 'Domain events', detail: 'Modules talk only through an event bus — never by importing each other’s services.' },
      { name: 'Database', tech: 'PostgreSQL · Prisma', detail: 'Tenant-scoped queries, enforced again by row-level security.' },
      { name: 'Response', tech: 'Next step', detail: 'The order moves on to approval, then inbound shipment and receiving.' },
    ] },
];

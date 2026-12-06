export type Post = {
  id: string;
  title: string;
  body: string;
  sector: string;
  category: string;
  author: string;
  /** Human readable age, e.g. "8 min ago". */
  created: string;
  /** Age in minutes at load time; used for sorting. */
  ageMin: number;
  votes: number;
  comments: number;
  imageUrl?: string | null;
  demo?: boolean;
};

export type View = 'home' | 'ask' | 'civic' | 'sectors' | 'events' | 'market' | 'saved' | 'unfiltered';
export type FeedTab = 'foryou' | 'latest' | 'trending' | 'nearby';

export type CivicIssue = {
  id: string;
  postId: string | null;
  type: string;
  status: string;
  sector: string;
  title: string;
  body: string;
  reference: string | null;
  created: string;
  ageMin: number;
  demo?: boolean;
};

export type CommentRow = { id: string; author: string; body: string; created: string };

/* ---------- Categories ---------- */

export type CategoryFilter = { id: string; label: string; emoji: string; match: string[] };

export const CATEGORY_FILTERS: CategoryFilter[] = [
  { id: 'all', label: 'All', emoji: '✨', match: [] },
  { id: 'news', label: 'Local News', emoji: '📰', match: ['Local News'] },
  { id: 'questions', label: 'Questions', emoji: '🙋', match: ['Questions'] },
  { id: 'food', label: 'Food & Cafés', emoji: '🍜', match: ['Food & Cafés', 'Food & Places'] },
  { id: 'traffic', label: 'Traffic', emoji: '🚦', match: ['Traffic'] },
  { id: 'civic', label: 'Civic Issues', emoji: '🚧', match: ['Civic Issues', 'Utilities'] },
  { id: 'events', label: 'Events', emoji: '🎉', match: ['Events'] },
  { id: 'housing', label: 'Housing', emoji: '🏠', match: ['Housing'] },
  { id: 'market', label: 'Marketplace', emoji: '🛍️', match: ['Marketplace'] },
  { id: 'memes', label: 'Memes & Rants', emoji: '😅', match: ['Memes & Rants'] },
];

/** Categories a person can pick while writing a post (stored as the `category` text column). */
export const COMPOSER_CATEGORIES: { value: string; label: string; emoji: string; prompt: string }[] = [
  { value: 'Local News', label: 'Update', emoji: '📰', prompt: 'What’s happening near you?' },
  { value: 'Questions', label: 'Question', emoji: '🙋', prompt: 'What do you want to ask Noida?' },
  { value: 'Food & Cafés', label: 'Food & cafés', emoji: '🍜', prompt: 'Which place should everyone know about?' },
  { value: 'Traffic', label: 'Traffic', emoji: '🚦', prompt: 'Where is the road blocked or moving?' },
  { value: 'Civic Issues', label: 'Civic issue', emoji: '🚧', prompt: 'What needs fixing in your area?' },
  { value: 'Events', label: 'Event', emoji: '🎉', prompt: 'What’s happening and when?' },
  { value: 'Housing', label: 'Housing', emoji: '🏠', prompt: 'What are you looking for or offering?' },
  { value: 'Marketplace', label: 'Marketplace', emoji: '🛍️', prompt: 'What are you selling, hiring for or offering?' },
  { value: 'Memes & Rants', label: 'Meme or rant', emoji: '😅', prompt: 'Say it. Noida will understand.' },
  { value: 'Lost & Found', label: 'Lost & found', emoji: '🔎', prompt: 'What was lost or found, and where?' },
];

export function categoryMeta(category: string) {
  const f = CATEGORY_FILTERS.find((c) => c.match.includes(category));
  if (f) return { id: f.id, emoji: f.emoji, label: category === 'Utilities' ? 'Civic Issues' : category === 'Food & Places' ? 'Food & Cafés' : category };
  if (category === 'Lost & Found') return { id: 'lost', emoji: '🔎', label: category };
  return { id: 'news', emoji: '📰', label: category };
}

export function matchesCategory(post: Post, filterId: string) {
  if (filterId === 'all') return true;
  const f = CATEGORY_FILTERS.find((c) => c.id === filterId);
  return !!f && f.match.includes(post.category);
}

/* ---------- Sectors ---------- */

export type SectorInfo = { name: string; short: string; vibe: string };

export const SECTORS: SectorInfo[] = [
  { name: 'Sector 12', short: '12', vibe: 'Stadium area, mixed neighbourhood' },
  { name: 'Sector 18', short: '18', vibe: 'Shopping, food and metro buzz' },
  { name: 'Sector 50', short: '50', vibe: 'Residential, parks and RWAs' },
  { name: 'Sector 62', short: '62', vibe: 'Offices, institutes and commuters' },
  { name: 'Sector 75', short: '75', vibe: 'Expressway-side societies' },
  { name: 'Sector 76', short: '76', vibe: 'Expressway-side societies' },
  { name: 'Sector 137', short: '137', vibe: 'High-rise societies near the metro' },
  { name: 'Sector 150', short: '150', vibe: 'Greener, newer Noida' },
  { name: 'Greater Noida', short: 'GN', vibe: 'Wide roads and growing communities' },
  { name: 'Greater Noida West', short: 'GNW', vibe: 'Big societies, big conversations' },
  { name: 'Noida Extension', short: 'NE', vibe: 'Fast-growing residential belt' },
  { name: 'Noida Expressway', short: 'EXP', vibe: 'The city’s main commuter artery' },
];

export const POPULAR_SECTORS = ['Sector 18', 'Sector 50', 'Sector 62', 'Sector 75', 'Sector 76', 'Sector 137', 'Greater Noida West'];

export const ALL_NOIDA = 'All Noida';

/* ---------- Civic ---------- */

export const CIVIC_TYPES = ['Roads and potholes', 'Garbage', 'Electricity', 'Water supply', 'Streetlights', 'Drainage', 'Public infrastructure'];

export const CIVIC_STEPS = [
  { key: 'reported', label: 'Reported' },
  { key: 'community_confirmed', label: 'Community confirmed' },
  { key: 'submitted_to_authority', label: 'Submitted to authority' },
  { key: 'resolved', label: 'Resolved' },
];

export function civicStepIndex(status: string) {
  switch (status) {
    case 'community_confirmed': return 1;
    case 'submitted_to_authority':
    case 'in_progress': return 2;
    case 'resolved':
    case 'closed': return 3;
    default: return 0;
  }
}

export function civicStatusLabel(status: string) {
  switch (status) {
    case 'in_progress': return 'In progress';
    case 'closed': return 'Closed';
    default: return CIVIC_STEPS[civicStepIndex(status)].label;
  }
}

/* ---------- Time ---------- */

export function minutesSince(iso: string) {
  const t = new Date(iso).getTime();
  return Number.isFinite(t) ? Math.max(0, Math.round((Date.now() - t) / 60000)) : 0;
}

export function timeAgo(min: number) {
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.round(h / 24);
  return d === 1 ? 'yesterday' : `${d} days ago`;
}

/* ---------- Preview content (clearly sample data) ---------- */

export const demoPosts: Post[] = [
  { id: 'demo-1', title: 'Anyone else stuck near Sector 62 because of traffic?', body: 'Crawling since the Sector 62 crossing towards the Expressway for 25 minutes now. Accident or just the usual office-time jam? Thinking of cutting through Sector 63 — is that any better?', sector: 'Sector 62', category: 'Traffic', author: 'aditi_s62', created: '8 min ago', ageMin: 8, votes: 94, comments: 31, demo: true },
  { id: 'demo-2', title: 'Suggest some good momos around Sector 18.', body: 'Not the overpriced mall ones please. Proper spicy momos with that red chutney, under ₹200 for two. Atta Market side would be perfect.', sector: 'Sector 18', category: 'Food & Cafés', author: 'momo_mafia', created: '24 min ago', ageMin: 24, votes: 128, comments: 46, demo: true },
  { id: 'demo-3', title: 'Power cut again in Sector 137?', body: 'Third time this week after 9 PM. Is it just our society or the whole block? Kisi ne complaint daali kya, aur kahan?', sector: 'Sector 137', category: 'Civic Issues', author: 'rahul.sector137', created: '41 min ago', ageMin: 41, votes: 77, comments: 29, demo: true },
  { id: 'demo-4', title: 'Looking for a flatmate near Noida Electronic City Metro', body: '2BHK, semi-furnished, ₹9,500 each plus maintenance. Working professional preferred, no smoking. About 8 minutes’ walk from the metro.', sector: 'Sector 62', category: 'Housing', author: 'vikas_moves', created: '1 hr ago', ageMin: 62, votes: 36, comments: 14, demo: true },
  { id: 'demo-5', title: 'Best affordable cafés to study in Noida?', body: 'Need Wi-Fi, plug points and no “order something every 30 minutes” pressure. I’ll be there 3–4 hours for exam prep. Sector 18, 62 or 75 all work.', sector: 'Sector 75', category: 'Questions', author: 'examgrind_ankit', created: '1 hr ago', ageMin: 100, votes: 58, comments: 37, demo: true },
  { id: 'demo-6', title: 'Why is there so much garbage near our sector park?', body: 'The pile near the Sector 50 park gate has been there for over a week and kids walk past it every evening. Who do we raise this with — the authority helpline or the RWA?', sector: 'Sector 50', category: 'Civic Issues', author: 'sec50_rwa_watch', created: '2 hr ago', ageMin: 125, votes: 112, comments: 40, demo: true },
  { id: 'demo-7', title: 'Anyone going to DLF Mall this weekend?', body: 'Planning a small board-game meetup on Saturday evening. Nothing fancy, just snacks and games. Drop a comment if you’re in and we’ll sort a table.', sector: 'Sector 18', category: 'Events', author: 'boardgames_noida', created: '3 hr ago', ageMin: 190, votes: 41, comments: 22, demo: true },
  { id: 'demo-8', title: 'Auto drivers when you say “meter se chalo” 😭', body: '“Meter kharab hai bhaiya, 150 de dena.” Every. Single. Time. Is there any app that actually works for autos in Noida?', sector: 'Sector 76', category: 'Memes & Rants', author: 'anonymous_neighbor', created: '4 hr ago', ageMin: 250, votes: 203, comments: 58, demo: true },
  { id: 'demo-9', title: 'Selling: 6-seater dining table, 1.5 years old', body: 'Sheesham wood with minor scratches. We’re moving out, so it needs to go by next week. ₹12,000, slightly negotiable. Pickup only from Sector 137.', sector: 'Sector 137', category: 'Marketplace', author: 'priya_k', created: '5 hr ago', ageMin: 310, votes: 12, comments: 9, demo: true },
  { id: 'demo-10', title: 'Any real update on the metro extension to Greater Noida West?', body: 'I keep seeing WhatsApp forwards about the Aqua Line extension. Is there an official update, or is it just rumour again?', sector: 'Greater Noida West', category: 'Local News', author: 'meera_gnw', created: '6 hr ago', ageMin: 370, votes: 88, comments: 52, demo: true },
  { id: 'demo-11', title: 'Good CBSE schools near Sector 76?', body: 'Shifting next session, child is going into Class 4. Looking for honest feedback on teaching, bus service and fees from parents who’ve been through it.', sector: 'Sector 76', category: 'Questions', author: 'nidhi_parent', created: '7 hr ago', ageMin: 430, votes: 33, comments: 0, demo: true },
  { id: 'demo-12', title: 'Sector 62 lunch break: 40 minutes finding parking, 10 minutes eating', body: 'Someone please build a multi-level parking near the IT offices. Until then, I’m eating at my desk and crying a little.', sector: 'Sector 62', category: 'Memes & Rants', author: 'cubicle_chronicles', created: '9 hr ago', ageMin: 540, votes: 147, comments: 24, demo: true },
];

export const demoCivic: CivicIssue[] = [
  { id: 'demo-c1', postId: 'demo-6', type: 'Garbage', status: 'reported', sector: 'Sector 50', title: 'Garbage pile at the park gate', body: 'Uncollected for over a week, right next to the children’s play area.', reference: null, created: '2 hr ago', ageMin: 125, demo: true },
  { id: 'demo-c2', postId: null, type: 'Streetlights', status: 'community_confirmed', sector: 'Sector 76', title: 'Streetlights out on the service road', body: 'Four lights dark between the society gate and the main road. Several neighbours have confirmed.', reference: null, created: 'yesterday', ageMin: 1500, demo: true },
  { id: 'demo-c3', postId: null, type: 'Drainage', status: 'submitted_to_authority', sector: 'Sector 137', title: 'Waterlogging near the metro approach', body: 'Water collects after even light rain and blocks the footpath.', reference: 'SAMPLE-0042', created: '3 days ago', ageMin: 4300, demo: true },
  { id: 'demo-c4', postId: null, type: 'Roads and potholes', status: 'resolved', sector: 'Sector 18', title: 'Pothole outside the market entrance', body: 'Patched and levelled. Thanks to everyone who confirmed it.', reference: null, created: '1 week ago', ageMin: 10000, demo: true },
];

export type DemoEvent = { id: string; title: string; when: string; day: string; sector: string; host: string };
export const demoEvents: DemoEvent[] = [
  { id: 'demo-e1', title: 'Board-game evening at the mall', when: '6:30 PM', day: 'Sat', sector: 'Sector 18', host: 'boardgames_noida' },
  { id: 'demo-e2', title: 'Sunday park clean-up (bring gloves)', when: '7:00 AM', day: 'Sun', sector: 'Sector 50', host: 'green_noida' },
  { id: 'demo-e3', title: 'Open-mic and chai night', when: '7:00 PM', day: 'Fri', sector: 'Sector 62', host: 'mic_check_noida' },
  { id: 'demo-e4', title: 'Beginner-friendly morning run', when: '6:00 AM', day: 'Sun', sector: 'Sector 137', host: 'run_noida_run' },
];

export type Listing = { id: string; kind: string; title: string; price: string; sector: string; created: string; emoji: string };
export const demoListings: Listing[] = [
  { id: 'demo-l1', kind: 'Flats & rentals', title: '2BHK semi-furnished, society with gym', price: '₹24,000 / month', sector: 'Sector 137', created: '2 hr ago', emoji: '🏢' },
  { id: 'demo-l2', kind: 'Flatmates', title: 'Room in 3BHK, near Electronic City Metro', price: '₹9,500 / month', sector: 'Sector 62', created: '1 hr ago', emoji: '🔑' },
  { id: 'demo-l3', kind: 'Furniture', title: 'Six-seater dining table, sheesham wood', price: '₹12,000', sector: 'Sector 137', created: '5 hr ago', emoji: '🪑' },
  { id: 'demo-l4', kind: 'Used products', title: '43-inch smart TV, two years old', price: '₹14,000', sector: 'Sector 75', created: 'yesterday', emoji: '📺' },
  { id: 'demo-l5', kind: 'Jobs', title: 'Weekend barista wanted, café near the metro', price: '₹600 / day', sector: 'Sector 18', created: 'yesterday', emoji: '☕' },
  { id: 'demo-l6', kind: 'Services', title: 'Maths tutor for Class 9–10, home visits', price: '₹3,000 / month', sector: 'Sector 50', created: '2 days ago', emoji: '📐' },
];

export const MARKET_KINDS = ['All', 'Flats & rentals', 'Flatmates', 'Furniture', 'Used products', 'Jobs', 'Services'];

/** Keyword hints used to sort live Marketplace/Housing posts into kinds (posts have no kind field yet). */
export const MARKET_KEYWORDS: Record<string, string[]> = {
  'Flats & rentals': ['flat', 'bhk', 'rent', 'lease', 'apartment', 'pg '],
  Flatmates: ['flatmate', 'roommate', 'room '],
  Furniture: ['sofa', 'table', 'chair', 'bed', 'wardrobe', 'furniture', 'mattress'],
  'Used products': ['selling', 'sale', 'used', 'second-hand', 'second hand'],
  Jobs: ['hiring', 'job', 'vacancy', 'wanted', 'internship'],
  Services: ['service', 'tutor', 'repair', 'cleaning', 'plumber', 'electrician', 'classes'],
};

export const ASK_TOPICS = [
  { label: 'Restaurants', emoji: '🍽️', prompt: 'Where can I find good ' },
  { label: 'Transport', emoji: '🚇', prompt: 'What’s the best way to get from ' },
  { label: 'Renting', emoji: '🔑', prompt: 'Any advice on renting in ' },
  { label: 'Schools', emoji: '🎒', prompt: 'Which schools near ' },
  { label: 'Local services', emoji: '🔧', prompt: 'Can anyone recommend a reliable ' },
  { label: 'Shopping', emoji: '🛒', prompt: 'Where do I buy ' },
  { label: 'Everyday problems', emoji: '🤔', prompt: 'How do I deal with ' },
];

// Signals. The newest one (first in the list) appears on the landing page.
// The image is turned into the drag-to-turn dot sculpture automatically.
export type Signal = {
  id: string; // '001'
  title: string;
  place: string;
  date: string; // DD.MM.YY
  thought: string;
  kind: string;
  image: string;
  ink: 'mono' | 'signal' | 'photo';
  inkColor?: string; // used when ink = 'signal'
  link?: { label: string; href: string };
  density?: number; // dots across; higher shows finer detail
};

export const signals: Signal[] = [
  {
    id: '005',
    title: 'Antigravity',
    place: 'Gemini × Berkeley',
    date: '04.12.26',
    thought: "Google brought Gemini to Berkeley. I went home and got a little carried away with Antigravity: a map of everything around Gemini for Haas students, and a walkable 3D twin of Google's Gradient Canopy. (Pictured: my model of The Orb by Marc Fornes / THEVERYMANY.)",
    kind: 'Session / Build',
    link: { label: 'Walk through Gradient Canopy', href: 'https://charchikasinha.github.io/google-beyond/' },
    image: '/signals/005.jpg',
    ink: 'mono',
    density: 130,
  },
  {
    id: '004',
    title: 'Storyverse',
    place: 'Fig AI Design Makeathon',
    date: '12.11.26',
    thought: "Created the characters before directing a single frame. Made for Pika's Storyverse track, with their new video generation models.",
    kind: 'Makeathon / Film',
    image: '/signals/004.jpg',
    ink: 'photo',
    density: 140,
  },
  {
    id: '003',
    title: 'Gishbeu',
    place: 'Berkeley Haas',
    date: '29.10.26',
    thought: 'A mezcal whose agave takes over a decade to grow, and a toast that thanks everyone who got you here: Gishbeu. Roza Marchenko and Marco de Molina shared both at Haas. In the middle of a fast MBA, slowing down to say thank you felt really good.',
    kind: 'Talk / Tasting',
    image: '/signals/003.jpg',
    ink: 'photo',
    density: 150,
  },
  {
    id: '002',
    title: 'Bix',
    place: 'Jackson Square, San Francisco',
    date: '21.10.26',
    thought: 'First jazz encounter in the Bay. French food, live jazz and a speakeasy: everything I love in an evening, full of surprises.',
    kind: 'Place / Evening',
    image: '/signals/002.jpg',
    ink: 'mono',
  },
  {
    id: '001',
    title: 'SF Tech Week',
    place: 'San Francisco',
    date: '05.10.26',
    thought: 'Built my first unethical product at SF Tech Week. On purpose.',
    link: { label: 'See Baby Perfect', href: '/projects/baby-perfect' },
    kind: 'Place / Event',
    image: '/signals/001.jpg', // stand-in still life (rendered); replace with a real photo
    ink: 'mono',
  },
];

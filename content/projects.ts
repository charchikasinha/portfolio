// Projects. Order here = order on the site.
// A project with `page` gets its own page; without it, the row shows a status instead of a link.

export type Section =
  | { kind: 'text'; heading: string; body: string[] }
  | { kind: 'steps'; heading: string; steps: { title: string; text: string }[] }
  | { kind: 'artifacts'; heading: string; items: { label: string; placeholder?: string; diagram?: 'takes-tree'; image?: string }[] }
  | { kind: 'gallery'; heading: string; aspect?: string; items: { src: string; caption: string; alt: string; video?: boolean; poster?: string }[] }
  | { kind: 'youtube'; heading: string; id: string; start?: number; end?: number; caption: string }
  | { kind: 'part'; id: string; n: string; heading: string; image?: { src: string; alt: string }; link?: { label: string; href: string } };

export type Project = {
  slug: string;
  creative?: boolean; // lives under /creative, not in the Projects list
  title: string;
  meta: [string, string]; // two short metadata lines
  year: string;
  status?: string; // e.g. '1st · Money Access', '3rd prize'
  prize?: boolean; // renders status in pink prize block
  page?: {
    summary: string;
    facts: { label: string; value: string; href?: string }[];
    hero:
      | { kind: 'video'; caption: string; src?: string; poster?: string }
      | { kind: 'image'; src: string; alt: string }
      | { kind: 'split'; preview?: string; items: { src: string; alt: string; label: string; href: string }[] };
    sections: Section[];
  };
};

export const projects: Project[] = [
  {
    slug: 'credit-cat',
    title: 'Credit Cat',
    meta: ['Fintech / Product', 'Positioning · Buildathon'],
    year: '2026',
    status: '1st · Money Access',
    prize: true,
    page: {
      summary: 'A free 90-day plan that helps international students build US credit from zero — without selling them a card or asking for their bank login.',
      facts: [
        { label: 'Context', value: 'Ship It, Sell It Buildathon, UC Berkeley Haas, Nov 2026' },
        { label: 'Result', value: 'Best Money Access Launch · 1st in track · 3rd-highest positioning' },
        { label: 'Role', value: 'Product & build (Team Haa$$ie)' },
        { label: 'Built with', value: 'Lovable · Claude' },
        { label: 'Live demo', value: 'credit-compass-haas.lovable.app ↗', href: 'https://credit-compass-haas.lovable.app' },
      ],
      hero: { kind: 'image', src: '/projects/credit-cat/home.png', alt: 'Credit Cat homepage showing the 90-day plan preview and neutral positioning' },
      sections: [
        {
          kind: 'text',
          heading: 'Why I made it',
          body: [
            'When I moved to the US, a Sephora cashier offered me a store credit card. I thought it was a membership card and almost said yes, until my husband stepped in. Most international students don’t have someone decoding US money lingo for them. A friend lost her SSN to a fake landlord in her first month, and was later blindsided by an initial score dip. Twenty minutes before kickoff, I pivoted to Money Access.',
          ],
        },
        {
          kind: 'steps',
          heading: 'How it works',
          steps: [
            { title: 'Four-question quiz + spending chips.', text: 'Captures SSN status, time in the US, existing bank, and real spending habits in under two minutes, with zero login.' },
            { title: 'First-card match & next step.', text: 'Recommends a starting card type with a one-line rationale, an on-demand examples modal, and a “Why might my score dip?” explainer.' },
            { title: 'Phased 90-day checklist & scam alerts.', text: 'Breaks habits into Week 1 through Month 6, pairs them with concrete first-month scam warnings (fake landlords, Zelle deposits), and lists free credit-freeze steps.' },
            { title: 'My Cards & progress tracker.', text: 'Logging a new card recalculates your 30% utilization cap automatically, while /progress plots score check-ins against a custom goal.' },
          ],
        },
        {
          kind: 'steps',
          heading: 'What I did',
          steps: [
            { title: 'Scoped and built in three hours.', text: 'Orchestrated Lovable with Claude to ship and test both desktop and mobile flows end-to-end, deliberately skipping bank logins and Plaid integrations.' },
            { title: 'Rebuilt the hero around trust.', text: 'Caught that our v1 hero (three tilted credit cards) made us look like a card issuer. Replaced it with a plan preview, a custom Maneki-neko mascot, and “Free. We’re not a bank, and we don’t sell cards.”' },
            { title: 'Shaped positioning and GTM.', text: 'Cut onboarding from six questions to four, folded the long page into tabbed cards, and anchored distribution around trusted university channels (finance faculty, FinTech Club, Berkeley International Office).' },
          ],
        },
        {
          kind: 'gallery',
          heading: 'Inside the tool',
          items: [
            { src: '/projects/credit-cat/plan.png', alt: 'Personalized 90-day plan dashboard', caption: 'The plan dashboard: first-card match, next step, and four collapsible tabs.' },
            { src: '/projects/credit-cat/scams.png', alt: 'Scam alerts tab with credit-freeze recovery steps', caption: 'Scam alerts: first-month warnings with direct Equifax, Experian, and TransUnion freeze steps.' },
            { src: '/projects/credit-cat/progress.png', alt: 'Credit score progress tracker with sample trajectory', caption: 'Progress tracker: score check-ins plotted against a custom goal.' },
          ],
        },
        {
          kind: 'steps',
          heading: 'What I learned',
          steps: [
            { title: 'Solve one problem and close every loose end.', text: 'Leaving out bank logins wasn’t a shortcut — in three hours, integrations would have created security and trust problems we couldn’t responsibly solve.' },
            { title: 'The best positioning comes from the room.', text: 'During our pitch, we asked a room of international students if anyone had ever sat down to explain US credit to them. Not a single hand went up. That silence earned us the 3rd-highest positioning score of the night.' },
            { title: 'Protect the live demo.', text: 'Ten minutes before judging, I tested a dark-mode hero, realized it broke our charcoal illustrations, and reverted cleanly. A stable live link beats last-minute polish.' },
          ],
        },
      ],
    },
  },
  {
    slug: 'gemini-berkeley',
    title: 'Gemini × Berkeley',
    meta: ['AI / Product', 'Side build · Antigravity'],
    year: '2026',
    page: {
      summary: 'Two things I built with Google Antigravity after Google brought Gemini to Berkeley: a map of everything around Gemini for students, and a walkable 3D twin of Google’s Gradient Canopy visitor center.',
      facts: [
        { label: 'Context', value: 'Gemini × Berkeley session, UC Berkeley Haas, Dec 2026' },
        { label: 'Role', value: 'Product & build (solo)' },
        { label: 'Built with', value: 'Google Antigravity' },
        { label: 'Time', value: 'About a day, on and off' },
        { label: '3D twin', value: 'Experience it ↗', href: 'https://charchikasinha.github.io/google-beyond/' },
        { label: 'Product map', value: 'Draft v0.5, link coming once it’s been checked' },
      ],
      hero: {
        kind: 'split',
        preview: '/projects/gemini-berkeley/canopy-hero.jpg',
        items: [
          { src: '/projects/gemini-berkeley/map.jpg', alt: 'The Gemini Ecosystem Canvas: tools grouped into neighbourhoods and joined to Gemini by strings', label: '01 Gemini Map', href: '#part-01' },
          { src: '/projects/gemini-berkeley/canopy-hero.jpg', alt: 'Aerial view of the 3D Gradient Canopy twin: the scalloped solar roof, the plaza and The Orb', label: '02 Gradient Canopy', href: '#part-02' },
        ],
      },
      sections: [
        {
          kind: 'text',
          heading: 'Why I made it',
          body: [
            'At the session it was clear that most students hear “Gemini” and think of the chat box. Canvas, Gemini Notebook, Gemini in Workspace and the developer tools all live in different places, so people don’t even know what exists, let alone when to use it. I suggested a product map to the Google team in the room. Then I went home and built one, and got a little carried away with a second build.',
          ],
        },
        { kind: 'part', id: 'part-01', n: '01', heading: 'The Gemini Map', image: { src: '/projects/gemini-berkeley/map.jpg', alt: 'The full Gemini Ecosystem Canvas' } },
        {
          kind: 'steps',
          heading: 'What’s in it',
          steps: [
            { title: 'Tools grouped by where they live.', text: 'Modes inside the Gemini app, standalone apps like Gemini Notebook, Gemini built into Workspace, Chrome and Search, a creative studio, and the tools for building and coding.' },
            { title: 'Strings, not lists.', text: 'Every tool hangs off Gemini by a string, and dotted strings show how tools hand work to each other. Drag a card and the strings stretch with it.' },
            { title: 'Student workflows.', text: 'Pick Midterm Cram, Research Paper, CS / Hackathon and more, and a numbered path lights up across the tools you would actually use, step by step.' },
            { title: 'Which account?', text: 'A small corner that decodes the biggest campus confusion: the @berkeley.edu account versus a personal student plan.' },
            { title: 'Google Polish Notes.', text: 'A toggle that flags the details I wasn’t sure about, so the Google team can confirm them before the map goes to students.' },
          ],
        },
        {
          kind: 'text',
          heading: 'How it took shape',
          body: [
            'The first version was a list. I pushed for something visual instead: a canvas you can scroll and explore, with every part joined by strings, because that is how the tools actually connect.',
            'It’s a draft for now. I’ve shared it with the Google team for a quick accuracy check before it goes out to Haas students.',
          ],
        },
        {
          kind: 'gallery',
          heading: 'A student workflow',
          items: [
            { src: '/projects/gemini-berkeley/workflow.jpg', alt: 'The Midterm Cram workflow lit up as a numbered path across three tools', caption: 'Midterm Cram: a numbered path from Gemini Notebook to Guided Learning to Gemini Live.' },
          ],
        },
        { kind: 'part', id: 'part-02', n: '02', heading: 'The Gradient Canopy Twin', image: { src: '/projects/gemini-berkeley/canopy-hero.jpg', alt: 'Aerial view of the 3D Gradient Canopy twin' }, link: { label: 'Experience it', href: 'https://charchikasinha.github.io/google-beyond/' } },
        {
          kind: 'steps',
          heading: 'What’s in it',
          steps: [
            { title: 'The solar canopy.', text: 'Gradient Canopy’s scalloped “dragonscale” roof, with its clerestory windows.' },
            { title: 'Inside and around.', text: 'The walk-in Google Store, Café @ Mountain View, The Huddle and the plaza.' },
            { title: 'Public art you can inspect.', text: 'Click a sculpture to see it on its own and turn it around.' },
            { title: 'Three ways to explore.', text: 'Walk it, fly over it as a drone, or take the guided tour, right in the browser.' },
          ],
        },
        {
          kind: 'text',
          heading: 'Making it real',
          body: [
            'I collected the reference photos myself. And since I’ve been to the visitor center, I knew what needed to change to match the real place, so I kept giving feedback and adding interactive pieces until it felt right.',
          ],
        },
        {
          kind: 'gallery',
          heading: 'Up close',
          items: [
            { src: '/projects/gemini-berkeley/orb.jpg', alt: 'A white 3D model of the sculpture The Orb', caption: 'My model of The Orb by Marc Fornes / THEVERYMANY, one of the art pieces you can inspect.' },
          ],
        },
        {
          kind: 'steps',
          heading: 'How I worked',
          steps: [
            { title: 'About a day, on and off.', text: 'Both builds came together in Google Antigravity.' },
            { title: 'Directed the AI, then switched it up.', text: 'Started with Antigravity’s agent swarm, then switched models as the builds grew, and kept steering with feedback.' },
          ],
        },
        {
          kind: 'steps',
          heading: 'What I learned',
          steps: [
            { title: 'Powerful, but not on autopilot.', text: 'Antigravity is clearly very powerful. Even with so much open data out there, from photos to map views, the builds still needed someone to step in and steer.' },
            { title: 'It fixed what I thought I had to live with.', text: 'The 3D twin used to be slow, and I assumed that came with something this big. I just asked it to make it faster, and it optimised wherever it needed to without losing any quality. That was new for me.' },
            { title: 'That’s where I add value.', text: 'Knowing the real place, choosing what mattered for students and spotting what was off: that is the part I brought as a PM and creator, and it was the exciting part.' },
          ],
        },
      ],
    },
  },
  {
    slug: 'living-storyboard',
    title: 'Living Storyboard',
    meta: ['AI / Product', 'Real-time video'],
    year: '2026',
    status: '3rd prize',
    prize: true,
    page: {
      summary: 'Previz you can direct — steer a live video model mid-shot, keep the takes that work, leave with a storyboard.',
      facts: [
        { label: 'Context', value: 'Visko Orbis Online Challenge, Sep 2026' },
        { label: 'Result', value: '3rd prize' },
        { label: 'Role', value: 'Concept, product design, build' },
        { label: 'Built with', value: 'Claude · Orbis via Reactor SDK · Gemini · Next.js · Pen.dev' },
        { label: 'Code', value: 'GitHub ↗', href: 'https://github.com/charchikasinha/living-storyboard' },
      ],
      hero: { kind: 'video', src: '/projects/living-storyboard/demo.mp4', poster: '/projects/living-storyboard/demo-poster.jpg', caption: 'Directing a shot live, then redirecting a new take from mid-shot.' },
      sections: [
        {
          kind: 'text',
          heading: 'Why I made it',
          body: [
            'A director has to get a whole film out of their head and into everyone else’s — producers, actors, the camera team. The usual tool for that is a storyboard, drawn by hand, shot by shot, and it doesn’t move. Living Storyboard lets a director see the shot instead: describe it, watch it play, and steer it until it matches what they imagined.',
          ],
        },
        {
          kind: 'steps',
          heading: 'How it works',
          steps: [
            { title: 'Prep.', text: 'A co-writer turns a one-line brief into shot-by-shot prompts you can fire in order.' },
            { title: 'Direct live.', text: 'Type or speak a direction while the shot plays; it changes in about two seconds without restarting.' },
            { title: 'Keep every take.', text: 'Everything is recorded. Rewind to any moment and branch a new take from there — T1 → T2 → T3, like version control for a scene.' },
            { title: 'Build the board.', text: 'When a moment looks right, capture a still. Starred stills become a storyboard you can reorder, caption and share.' },
          ],
        },
        {
          kind: 'steps',
          heading: 'What I did',
          steps: [
            { title: 'Product & direction.', text: 'Framed the problem (previz is either static or slow), defined the director’s workflow from prep to shoot to board, and decided what to build.' },
            { title: 'Design.', text: 'Explored layouts and redesign ideas in Pen.dev, then chose and refined a paper-and-ink “poster” look in Claude so it feels like a tool on set, not a website.' },
            { title: 'Build & ship.', text: 'Built it with Claude as my engineering partner: tested live with Orbis, iterated on every screen, and shipped the repo, README and demo for the Visko Orbis challenge.' },
          ],
        },
        {
          kind: 'gallery',
          heading: 'Inside the tool',
          items: [
            { src: '/projects/living-storyboard/1-shelf.jpg', alt: 'The productions shelf', caption: 'The home shelf: every production, with the last one ready to resume.' },
            { src: '/projects/living-storyboard/2-studio.jpg', alt: 'The studio with a shot on stage', caption: 'The studio: prep on the left, the live shot in the middle, direction and camera controls on the right.' },
            { src: '/projects/living-storyboard/3-tape-and-takes.jpg', alt: 'The tape and branched takes', caption: 'Every run is recorded to tape. Take 2 branched from Take 1 at 00:36.' },
            { src: '/projects/living-storyboard/4-storyboard.jpg', alt: 'The storyboard sheet', caption: 'Eight panels from two shots. Captions fill in from the direction at that moment.' },
            { src: '/projects/living-storyboard/5-present.jpg', alt: 'Present mode', caption: 'Present mode: the hand-off to cast and crew, shot by shot.' },
          ],
        },
        {
          kind: 'steps',
          heading: 'What I learned',
          steps: [
            { title: 'On usability.', text: 'The hardest part wasn’t the AI, it was restraint. Every control I added made the tool feel less like a camera on set. The breakthroughs were subtractions: cutting sliders, merging modes, and one rule (“if you can type in it, it looks typeable”) that made the whole interface click.' },
            { title: 'On real-time models.', text: 'A real-time model only moves forward, but directors live in rewind. The most valuable feature wasn’t generating video. It was letting a director go back to any moment and branch a new take from there.' },
            { title: 'On directors.', text: 'Directors don’t think in prompts, they think in takes: “again, slower,” “from there, have him turn.” Designing for that, instead of for the model, changed almost every decision.' },
          ],
        },
      ],
    },
  },
  {
    slug: 'baby-perfect',
    title: 'Baby Perfect',
    meta: ['AI / Rapid prototype', 'Satire · SF Tech Week'],
    year: '2026',
    status: '2nd place',
    prize: true,
    page: {
      summary: 'Due diligence for baby names: run any name through a market-style forecast, pay to unlock more bad news, and never find one good enough.',
      facts: [
        { label: 'Context', value: 'Shark Tank: Most Unethical Hackathon, SF Tech Week, Oct 2026' },
        { label: 'Result', value: '2nd place' },
        { label: 'Role', value: 'Concept, product design, build' },
        { label: 'Built with', value: 'Lovable · Claude · React · Tailwind' },
        { label: 'Live demo', value: 'name-futures.lovable.app ↗', href: 'https://name-futures.lovable.app' },
      ],
      hero: { kind: 'video', src: '/projects/baby-perfect/demo.mp4', poster: '/projects/baby-perfect/demo-poster.jpg', caption: 'Shortlisting names, running the forecast, and comparing the least bad option.' },
      sections: [
        {
          kind: 'text',
          heading: 'Why I made it',
          body: [
            'Naming a baby is one of the first big decisions new parents make, and the internet is happy to turn it into a source of anxiety.',
            'The hackathon asked for the most unethical startup we could pitch for a $10M seed. Baby Perfect treats a name like a stock: type it in, get an analyst rating, and pay to find out what else is wrong with it.',
          ],
        },
        {
          kind: 'steps',
          heading: 'How it works',
          steps: [
            { title: 'Shortlist.', text: 'Add up to three names and where the baby will grow up.' },
            { title: 'Run the forecast.', text: 'A loading screen “consults LinkedIn, polls the school board and asks past mayors” before the verdict arrives.' },
            { title: 'Read the prospectus.', text: 'Every name gets a NameScore, a grade and an analyst rating somewhere between “Sell” and “Junk Bond.” Cards cover career, school, lifespan, happiness, love and the odds of becoming president.' },
            { title: 'Pay for more bad news.', text: 'The free tier shows the score and the school report. Each paid tier unlocks more of the forecast, and the love forecast sits behind the top one. Premium puts the shortlist on a scale and crowns the least bad name.' },
          ],
        },
        {
          kind: 'text',
          heading: 'The unethical part',
          body: [
            'The joke is the business model. Every name fails, so parents keep trying new ones. Every upgrade buys more reasons to worry. The thing parents care about most, whether their child will find love, costs the most to see. It’s an ordinary freemium funnel aimed at the most anxious customer there is: a new parent.',
            'We drew one line. Scores come from a hash of the name, never from its perceived ethnicity, gender or origin. The product is unethical in what it sells, not in who it judges.',
          ],
        },
        {
          kind: 'steps',
          heading: 'What I did',
          steps: [
            { title: 'Product & concept.', text: 'Framed the brief as a parenting product with a fintech skin. Defined the two-screen flow and the seven forecast cards, and designed the three-tier paywall around what parents would pay most to know.' },
            { title: 'Design.', text: 'Built the look from a moodboard: blush, cobalt and coral, heavy rounded type with brush-script accents, and hand-drawn jungle animals. It looks like a sweet baby brand, which makes the verdicts land harder.' },
            { title: 'Build & ship.', text: 'Built it in Lovable with Claude as my engineering partner during the three-hour event. The same name always gets the same verdict, so the live demo held no surprises. A tier switch let us flip plans mid-pitch, and a public link went to the judges.' },
          ],
        },
        {
          kind: 'gallery',
          heading: 'Inside the product',
          items: [
            { src: '/projects/baby-perfect/home.jpg', alt: 'Baby Perfect home page', caption: 'The home page: a sweet baby brand on the outside.' },
            { src: '/projects/baby-perfect/forecast.jpg', alt: 'Forecast cards: industry outlook, school and happiness', caption: 'The prospectus: industry outlook, school report and a happiness gauge stuck on “Permanent Monday.” All data simulated.' },
          ],
        },
        {
          kind: 'steps',
          heading: 'What I learned',
          steps: [
            { title: 'On satire.', text: 'The idea only worked once we stopped hedging. The first build let some names score well. Making every name fail turned a gimmick into a point about products that sell anxiety.' },
            { title: 'On paywalls.', text: 'The pricing tiers were the easiest part to design, which was the uncomfortable lesson. Locking the love forecast behind the top tier is the same call real freemium products make: put the thing people care about most behind the highest price.' },
            { title: 'On building with AI.', text: 'With Lovable and Claude, building was the fast part. The scarce skill was the spec: what to ask for, what to cut, and what had to work live on stage.' },
          ],
        },
      ],
    },
  },
  {
    slug: 'blue-jay',
    title: 'Blue Jay Eindhoven',
    meta: ['AI / Hardware', 'Edge AI · Team lead'],
    year: '2018–19',
    page: {
      summary: 'An autonomous drone that goes where rescuers can’t, spots people in distress and calls for help — with the AI running on the drone itself.',
      facts: [
        { label: 'Context', value: 'Blue Jay Eindhoven, deep-tech drone venture' },
        { label: 'Role', value: 'Founder & lead of AI sub-team (7 engineers)' },
        { label: 'Built with', value: 'Python · TensorFlow · Computer vision · NLP · NVIDIA Jetson Nano' },
        { label: 'Partners', value: 'SAS · Philips' },
        { label: 'Talk', value: 'Eindhoven Innovation Café · Mar 2019 ↗', href: 'https://ehvinnovationcafe.org/2019/03/21/eic-21-mar-2019/' },
        { label: 'Press', value: 'Cursor, TU/e · June 2019 ↗', href: 'https://www.cursor.tue.nl/en/news/2019/juni/week-4/blue-jay-introduces-autonomous-drone-in-football-stadium' },
      ],
      hero: { kind: 'image', src: '/projects/blue-jay/psv-team.jpg', alt: 'The Blue Jay team with the drones on the pitch at PSV Stadium' },
      sections: [
        {
          kind: 'text',
          heading: 'Why it mattered',
          body: ['In search and rescue, some areas are too dangerous to send people into first. A drone can go ahead — but only if it can recognise who needs help on its own, without relying on a connection back to base.'],
        },
        {
          kind: 'steps',
          heading: 'How it works',
          steps: [
            { title: 'Fly in.', text: 'The drone navigates autonomously into areas rescuers can’t safely reach.' },
            { title: 'Detect distress.', text: 'An on-board vision model looks for people sitting or lying down, or showing signs of pain.' },
            { title: 'Report back.', text: 'When it finds someone, it sends a notification to the rescue team.' },
            { title: 'Talk to it.', text: 'It was designed as a friendly, interactive drone rather than a scary one. We explored NLP so people could talk to it and ask it things, like the weather.' },
            { title: 'Think on the edge.', text: 'The model runs on the drone itself, so it keeps working without a connection.' },
          ],
        },
        {
          kind: 'gallery',
          heading: 'The drone',
          aspect: '3 / 2',
          items: [
            { src: '/projects/blue-jay/main-drone.jpg', alt: 'The Blue Jay detection drone on display at an event stand', caption: 'The detection drone we built for the AI, with the Jetson on board.' },
            { src: '/projects/blue-jay/explaining.jpg', alt: 'Explaining the main Blue Jay drone to a guest at an event', caption: 'Walking a guest through our main drone.' },
          ],
        },
        {
          kind: 'steps',
          heading: 'What I did',
          steps: [
            { title: 'Built the AI team.', text: 'Started Blue Jay Eindhoven’s first AI sub-team and grew it to seven engineers.' },
            { title: 'Data & models.', text: 'We collected and hand-labelled our own training data and built the detection models in Python and TensorFlow, working with SAS and Philips on models and data.' },
            { title: 'Roadmap & feasibility.', text: 'Owned the AI backlog and sat with the other leads — hardware, software, human–technology interaction — to decide what the drone could realistically do.' },
            { title: 'Telling the story.', text: 'Presented the drone and gave talks at Dutch Design Week, the SAS Analytics Forum and Brainport events, explaining computer vision and edge AI to technical and non-technical audiences.' },
          ],
        },
        {
          kind: 'gallery',
          heading: 'From the project',
          aspect: '4 / 5',
          items: [
            { src: '/projects/blue-jay/psv-flight.mp4', poster: '/projects/blue-jay/psv-flight-poster.jpg', video: true, alt: 'Blue Jay drones flying inside PSV Stadium', caption: 'Demo day: the drones flying inside PSV Stadium.' },
            { src: '/projects/blue-jay/ai-on-edge-stand.jpg', alt: 'Blue Jay stand with the AI on Edge search-and-rescue poster', caption: '“AI on Edge”: presenting the search-and-rescue use case.' },
            { src: '/projects/blue-jay/lab.jpg', alt: 'Working at a computer with teammates in the Blue Jay lab', caption: 'In the lab with the team.' },
            { src: '/projects/blue-jay/showcase.jpg', alt: 'Showcasing the Blue Jay drone at an event stand', caption: 'Showing the drone to visitors.' },
          ],
        },
        {
          kind: 'youtube',
          heading: 'SAS Analytics Forum 2019',
          id: 'MTrIkXwpLXA',
          start: 56,
          end: 68,
          caption: 'From SAS Nederland’s video report of the SAS Analytics Forum 2019 — I appear from 0:56.',
        },
        {
          kind: 'text',
          heading: 'What happened next',
          body: ['We demoed the drone live at PSV Stadium for the city of Eindhoven, university leaders and guests from partners like Philips, SAS, IBM and Fourtress. That’s where crowd management came up as a possible next use case.'],
        },
        {
          kind: 'steps',
          heading: 'What I learned',
          steps: [
            { title: 'On edge AI.', text: 'This was my first real work in AI, and running it on the device itself was still new territory. We ran several feasibility checks as a team on which hardware to use and how it would fit. With the time we had, we couldn’t integrate everything into the main drone, so we mounted the Jetson on a separate drone just for detection. The lesson: hardware decides what the AI can do.' },
            { title: 'On data.', text: 'Off-the-shelf datasets didn’t show people in distress from above. Collecting and labelling our own data was slow, unglamorous, and the reason it worked.' },
            { title: 'On the full process.', text: 'I guided the ML process end to end, from collecting data to launch, and taught it to the team as we went. This is where I found out I love working with AI.' },
            { title: 'On leading.', text: 'Starting a team from zero meant deciding what not to build. Sitting with the other leads taught me that feasibility is a team conversation, not a solo call.' },
          ],
        },
      ],
    },
  },
  {
    slug: 'welkom-online',
    creative: true,
    title: 'Welkom Online',
    meta: ['Campaign', 'Co-director'],
    year: '2023',
    page: {
      summary: 'A Vodafone × Ziggo campaign film I co-directed to help older adults in the Netherlands get online — told through the family around them.',
      facts: [
        { label: 'Client', value: 'Vodafone × Ziggo · Welkom Online' },
        { label: 'Programme', value: '+PlusOne Amsterdam, selected 1 of 25' },
        { label: 'Role', value: 'Co-director' },
        { label: 'Film', value: '“Grandpa’s Tall Tales” · shot July 2023' },
        { label: 'Aired', value: 'Dutch TV & station screens' },
      ],
      hero: { kind: 'video', src: '/creative/welkom-online/screening.mp4', poster: '/creative/welkom-online/screening-poster.jpg', caption: '“Grandpa’s Tall Tales” being presented, filmed from the audience.' },
      sections: [
        {
          kind: 'text',
          heading: 'The brief',
          body: [
            'Welkom Online is Ziggo’s programme for people who have rarely or never been online. The brief: a campaign for the family, friends and caregivers of people over 65 — that still speaks to the older adults themselves.',
            'The goal was to help them move everyday things like entertainment, staying in touch and daily tasks online, with confidence, by showing that the internet is a safe place that can make everyday life better.',
          ],
        },
        {
          kind: 'text',
          heading: 'The insight',
          body: ['Older adults raised their children with their own view of the world. Now the tables have turned, and their children and grandchildren are the ones explaining how things work. That is hard, and the film starts from there.'],
        },
        {
          kind: 'steps',
          heading: 'What I did',
          steps: [
            { title: 'Wrote the script.', text: 'Developed the story and script together with the copywriter.' },
            { title: 'Planned the shoot.', text: 'Turned the script into a shot plan and storyboard the whole crew could work from.' },
            { title: 'Brought the teams together.', text: 'Coordinated production, casting, locations and art department to get the right people, places and set — defending our creative choices along the way — and led the pre-production meeting.' },
            { title: 'Scouted locations.', text: 'Walked each location to check that our frames would work there before the shoot.' },
            { title: 'Directed the shoot.', text: 'Co-directed on set: performances, framing and keeping the day on schedule.' },
            { title: 'Shaped the edit.', text: 'Assisted in post-production through to the final film.' },
          ],
        },
        {
          kind: 'gallery',
          heading: 'On set',
          aspect: '4 / 5',
          items: [
            { src: '/creative/welkom-online/monitor-clip.mp4', poster: '/creative/welkom-online/monitor-clip-poster.jpg', video: true, alt: 'Slating a take of Grandpa’s Tall Tales, seen on the monitor', caption: 'Slating a take, seen from video village.' },
            { src: '/creative/welkom-online/monitor-portrait.jpg', alt: 'Watching a take on the monitor with my co-director', caption: 'Watching a take with my co-director.' },
            { src: '/creative/welkom-online/on-comms.jpg', alt: 'On comms beside the monitor during the shoot', caption: 'On comms at the monitor between takes.' },
            { src: '/creative/welkom-online/clapper.jpg', alt: 'Clapperboard for PlusPlusOne × VodafoneZiggo, Grandpa’s Tall Tales', caption: 'The slate, July 2023.' },
          ],
        },
        {
          kind: 'steps',
          heading: 'What I learned',
          steps: [
            { title: 'On a new medium.', text: 'This was my first time directing. I had always made things with paint or pixels; this time I was creating through story and collaboration.' },
            { title: 'On trust.', text: 'The film and its actors were Dutch-speaking. I had to trust my co-director to carry every emotion into the language, learn the cultural nuances as we went, and still trust my own judgement on the vision.' },
            { title: 'On scale.', text: 'Every decision shaped not just an image, but something seen by thousands of people across the Netherlands.' },
          ],
        },
      ],
    },
  },
];

export const productProjects = projects.filter(p => !p.creative);
export const creativeProjects = projects.filter(p => p.creative);

/** The small image shown when hovering a project in a list. */
export function previewOf(p: Project): string | undefined {
  const h = p.page?.hero;
  if (!h) return undefined;
  if (h.kind === 'image') return h.src;
  if (h.kind === 'video') return h.poster;
  return h.preview ?? h.items[0]?.src;
}

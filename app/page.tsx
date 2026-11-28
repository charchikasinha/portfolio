import Link from 'next/link';
import HomeCover from '@/components/HomeCover';
import NavLinks from '@/components/NavLinks';
import ProjectRows from '@/components/ProjectRows';
import Footer from '@/components/Footer';
import { signals } from '@/content/signals';
import { productProjects as projects } from '@/content/projects';
import { site } from '@/content/site';

export default function Home() {
  const currentSignal = signals[0];
  const previews: Record<string, string> = {};
  for (const p of projects) {
    const h = p.page?.hero;
    if (h?.kind === 'image') previews[p.slug] = h.src;
    else if (h?.kind === 'video' && h.poster) previews[p.slug] = h.poster;
  }

  return (
    <div className="home-wrap">
      <HomeCover signal={currentSignal} location={site.location} />

      <div id="home-work" className="home-sheet">
        <header className="sticky-nav mono">
          <div className="wrap sticky-nav-in">
            <Link href="/" className="mark" style={{ letterSpacing: 0, textTransform: 'none' }}>
              {site.name}
            </Link>
            <NavLinks />
          </div>
        </header>

        <div className="wrap">
          {/* 01 · Projects */}
          <section className="home-sec">
            <div className="home-sec-head">
              <div>
                <div className="mono muted">01 · Selected work</div>
                <h2>Projects</h2>
              </div>
              <div className="home-sec-right mono">
                <span className="muted">Updated {site.updated}</span>
                <Link className="u" href="/projects">All projects →</Link>
              </div>
            </div>
            <ProjectRows projects={projects} previews={previews} />
            <div className="proj-side-link mono">
              <span className="muted">Also</span>
              <a className="u" href="#home-play">Visual &amp; editorial play ↓</a>
            </div>
          </section>

          {/* 02 · Signals (Neon Green) */}
          <section className="home-sec">
            <div className="home-sec-head">
              <div>
                <div className="mono" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="live-block">LIVE</span>
                  <span className="muted">02 · /signals</span>
                </div>
                <h2>Signals</h2>
              </div>
              <div className="home-sec-right mono">
                <span className="muted">3D dot reliefs</span>
                <Link className="u" href="/signals">All signals →</Link>
              </div>
            </div>
            <div className="sig-grid">
              {signals.map((s, idx) => (
                <Link
                  key={s.id}
                  href={`/signals/${s.id}`}
                  className={`sig-card${idx === 0 ? ' current' : ''}`}
                >
                  <div className="sig-card-top mono">
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                      <span className={`dot${idx === 0 ? ' pulse' : ''}`} />
                      {s.id}
                    </span>
                    <span className="muted">{s.date}</span>
                  </div>
                  <div className="sig-card-title">{s.title}</div>
                  <div className="sig-card-meta mono muted">{s.place}</div>
                </Link>
              ))}
            </div>
          </section>

          {/* 03 · Creative / Play (Editorial Pink) */}
          <section id="home-play" className="home-sec home-play">
            <div>
              <div className="mono" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span className="play-block">PLAY</span>
                <span className="muted">03 · Creative practice</span>
              </div>
              <h2>Visual &amp; editorial play</h2>
              <p className="home-play-sub">
                Cassets (Mars 2150 covers) · Vodafone × Ziggo &ldquo;Welkom Online&rdquo; · Treesistance
              </p>
            </div>
            <div className="home-play-links mono">
              <Link className="play-btn" href="/creative/cassets">Cassets ↗</Link>
              <Link className="play-btn" href="/creative/welkom-online">Welkom Online ↗</Link>
              <Link className="u" href="/career#creative">More →</Link>
            </div>
          </section>
        </div>

        <Footer />
      </div>
    </div>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { signals } from '@/content/signals';

export const metadata: Metadata = {
  title: 'Signals',
  description: 'Interactive 3D dot-relief notes and moments from San Francisco and Berkeley.',
};

const inkName = { mono: 'Mono', signal: 'Signal ink', photo: 'Photo colour' } as const;

export default function SignalsIndexPage() {
  return (
    <>
      <Header />
      <main id="main" className="wrap">
        <div className="phead" style={{ marginBottom: 36 }}>
          <h1>Signals</h1>
          <div className="side mono">
            <span className="live-block">LIVE</span>
            <span className="muted">{String(signals.length).padStart(2, '0')} dot-relief entries</span>
          </div>
        </div>

        <div className="sig-grid">
          {signals.map((s, idx) => {
            const isCurrent = idx === 0;
            return (
              <Link
                key={s.id}
                href={`/signals/${s.id}`}
                className={`sig-card${isCurrent ? ' current' : ''}`}
              >
                <div className="sig-card-top mono">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                    <span className={`dot${isCurrent ? ' pulse' : ''}`} />
                    {s.id}
                  </span>
                  <span className="muted">{s.date}</span>
                </div>
                <div className="sig-card-title">{s.title}</div>
                <div className="sig-card-meta mono muted">{s.place}</div>
                <p className="sig-card-thought">{s.thought}</p>
                <div className="sig-card-foot mono">
                  <span className="muted">{s.kind}</span>
                  <span>View relief →</span>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="archive" style={{ marginTop: 48 }}>
          <div className="mono" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
            <span>All entries</span>
            <span className="muted">{signals.length} entries</span>
          </div>
          {signals.map(x => (
            <Link className="arow" href={`/signals/${x.id}`} key={x.id}>
              <span className="mono">{x.id}</span>
              <span className="t">{x.title}</span>
              <span className="mono muted">
                <span className="swatch" style={{ background: x.ink === 'signal' ? x.inkColor ?? '#9E3B26' : '#141413' }} />
                {inkName[x.ink]}
              </span>
              <span className="mono muted">{x.date}</span>
            </Link>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}

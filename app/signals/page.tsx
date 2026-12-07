import type { Metadata } from 'next';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { signals } from '@/content/signals';
import SignalsGallery from '@/components/SignalsGallery';

export const metadata: Metadata = {
  title: 'Signals',
  description: 'Interactive 3D dot-relief notes and moments from San Francisco and Berkeley.',
};

export default function SignalsIndexPage() {
  return (
    <>
      <Header />
      <main id="main" className="wrap">
        <div className="phead" style={{ marginBottom: 36 }}>
          <h1>Signals</h1>
          <div className="side mono">
            <span className="live-block">LIVE</span>
            <span className="muted">{String(signals.length).padStart(2, '0')} dot-relief entries · click one to open</span>
          </div>
        </div>

        <SignalsGallery />
      </main>
      <Footer />
    </>
  );
}

'use client';
import { useEffect, useRef } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import DotArt from '@/components/DotArt';
import type { Signal } from '@/content/signals';

export default function HomeCover({ signal, location }: { signal: Signal; location: string }) {
  const coverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = coverRef.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = window.innerHeight || 800;
        const p = Math.min(1, Math.max(0, window.scrollY / (h * 0.85)));
        el.style.opacity = String(1 - p * 0.72);
        el.style.transform = `scale(${(1 - p * 0.03).toFixed(4)})`;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const scrollToWork = () => {
    const target = document.getElementById('home-work');
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div ref={coverRef} className="landing">
      <Header showTagline />
      <main id="main">
        <DotArt
          src={signal.image}
          ink={signal.ink}
          inkColor={signal.inkColor}
          density={signal.density}
          label={`Current signal: ${signal.title}, as a field of dots you can drag to turn.`}
        />
      </main>
      <div className="landfoot mono">
        <Link className="sig-left" href={`/signals/${signal.id}`}>
          <span className="dot" />
          <span>Current Signal / {signal.id} — {signal.title} →</span>
        </Link>

        <button
          type="button"
          className="scroll-cue"
          onClick={scrollToWork}
          aria-label="Scroll to selected work"
        >
          <span className="muted">Selected work</span>
          <span className="scroll-arrow" aria-hidden="true">↓</span>
        </button>

        <span className="end muted">{location} · Drag to turn</span>
      </div>
    </div>
  );
}

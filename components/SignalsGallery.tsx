'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import DotArt from '@/components/DotArt';
import { signals } from '@/content/signals';

const inkName = { mono: 'Mono', signal: 'Signal ink', photo: 'Photo colour' } as const;

// Signals as a grid of small dot reliefs. Clicking one opens it in the centre
// (live, drag to turn) with its details, while the grid blurs behind it.
// Each open signal has its own link: /signals#005.
const line = [...signals].reverse(); // oldest → newest, left to right
const newestId = signals[0]?.id;

export default function SignalsGallery() {
  const [openId, setOpenId] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const idx = openId ? line.findIndex(s => s.id === openId) : -1;
  const s = idx >= 0 ? line[idx] : null;

  // Open from the address (#005) on load, and follow the back button.
  useEffect(() => {
    const sync = () => {
      const h = window.location.hash.replace('#', '');
      setOpenId(signals.some(x => x.id === h) ? h : null);
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  // Start at the newest end of the line.
  useEffect(() => {
    const el = stripRef.current;
    const last = el?.querySelector<HTMLElement>('.sig-icon:last-of-type');
    if (el && last) el.scrollLeft = Math.min(last.offsetLeft, el.scrollWidth - el.clientWidth);
  }, []);
  const nudge = (d: number) => stripRef.current?.scrollBy({ left: d * 480, behavior: 'smooth' });

  const open = (id: string) => { window.location.hash = id; };
  const close = useCallback(() => {
    history.replaceState(null, '', window.location.pathname);
    setOpenId(null);
  }, []);
  const step = useCallback((d: number) => {
    if (idx < 0) return;
    const next = line[(idx + d + line.length) % line.length];
    history.replaceState(null, '', `#${next.id}`);
    setOpenId(next.id);
  }, [idx]);

  useEffect(() => {
    if (!s) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') step(1);
      else if (e.key === 'ArrowLeft') step(-1);
    };
    window.addEventListener('keydown', key);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', key); };
  }, [s, close, step]);

  return (
    <>
      <div className={`sig-line-wrap${s ? ' is-blurred' : ''}`} aria-hidden={s ? true : undefined}>
        <div className="sig-line-nav mono">
          <button type="button" onClick={() => nudge(-1)} aria-label="Scroll to older signals">← Older</button>
          <button type="button" onClick={() => nudge(1)} aria-label="Scroll to newer signals">Newer →</button>
        </div>
        <div className="sig-line" ref={stripRef}>
          {line.map(x => {
            const cur = x.id === newestId;
            return (
              <button key={x.id} type="button" className={`sig-icon${cur ? ' current' : ''}`} onClick={() => open(x.id)} aria-label={`Open signal ${x.id}: ${x.title}`}>
                <DotArt className="sig-icon-canvas" src={x.image} ink={x.ink} inkColor={x.inkColor} density={Math.min(x.density ?? 92, 80)} label={`Signal ${x.id}: ${x.title}`} />
                <span className="sig-tick"><span className={`dot${cur ? ' pulse' : ''}`} /></span>
                <span className="sig-icon-meta mono"><span>{x.id}</span><span className="muted">{x.date}</span></span>
                <span className="sig-icon-title">{x.title}</span>
              </button>
            );
          })}
          <div className="sig-next mono muted" aria-hidden="true"><span className="sig-tick" /><span className="sig-next-label">Next signal soon</span></div>
        </div>
      </div>

      {s && (
        <div className="sig-overlay" role="dialog" aria-modal="true" aria-label={`Signal ${s.id}: ${s.title}`} onClick={e => { if (e.target === e.currentTarget) close(); }}>
          <div className="sig-panel">
            <button ref={closeRef} type="button" className="sig-close mono" onClick={close} aria-label="Close">Close ×</button>
            <div className="sigpage sig-panel-body">
              <DotArt key={s.id} src={s.image} ink={s.ink} inkColor={s.inkColor} density={s.density} label={`Signal ${s.id}: ${s.title}, as a field of dots you can drag to turn.`} />
              <div>
                <div className="mono" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span className="dot" />{s.id === newestId ? 'Current Signal' : 'Signal'} / {s.id}
                </div>
                <h2 className="sig-panel-title">{s.title}</h2>
                <div className="mono muted">{s.place} — {s.date}</div>
                <p className="thought">{s.thought}</p>
                {s.link && (s.link.href.startsWith('http')
                  ? <a className="mono play-btn sig-link" href={s.link.href} target="_blank" rel="noopener noreferrer">{s.link.label} ↗</a>
                  : <Link className="mono play-btn sig-link" href={s.link.href}>{s.link.label} →</Link>)}
                <div className="kv mono">
                  <span className="muted">Kind</span><span>{s.kind}</span>
                  <span className="muted">Ink</span><span><span className="swatch" style={{ background: s.ink === 'signal' ? s.inkColor ?? '#9E3B26' : '#141413' }} />{inkName[s.ink]}</span>
                  <span className="muted">Render</span><span>Dot relief, drag to turn</span>
                </div>
                <div className="sig-steps mono">
                  <button type="button" onClick={() => step(-1)}>← Older</button>
                  <span className="muted">{idx + 1} / {line.length}</span>
                  <button type="button" onClick={() => step(1)}>Newer →</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

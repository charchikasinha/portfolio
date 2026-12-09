'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

const STORAGE_KEY = 'charchika-bloom-charm-pos';
const RETURN_KEY = 'charchika-bloom-return';

export default function FloatingFlower() {
  const pathname = usePathname();
  const router = useRouter();
  const btnRef = useRef<HTMLButtonElement>(null);

  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const driftRaf = useRef<number>(0);

  const dragState = useRef({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
    lastClientX: 0,
    lastClientY: 0,
    velX: 0,
    velY: 0,
    curX: 0,
    curY: 0,
    pointerId: -1,
  });

  const clampToViewport = (x: number, y: number) => {
    const size = window.innerWidth <= 820 ? 44 : 54;
    const pad = 12;
    return {
      x: Math.max(pad, Math.min(window.innerWidth - size - pad, x)),
      y: Math.max(pad, Math.min(window.innerHeight - size - pad, y)),
    };
  };

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed?.x === 'number' && typeof parsed?.y === 'number') {
          setPos(clampToViewport(parsed.x, parsed.y));
        }
      }
    } catch {
      // ignore storage errors
    }

    const onResize = () => {
      setPos((prev) => (prev ? clampToViewport(prev.x, prev.y) : null));
    };
    window.addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(driftRaf.current);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  if (pathname?.startsWith('/bloom')) return null;

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = btnRef.current;
    if (!el) return;
    cancelAnimationFrame(driftRaf.current);
    const rect = el.getBoundingClientRect();
    dragState.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
      lastClientX: e.clientX,
      lastClientY: e.clientY,
      velX: 0,
      velY: 0,
      curX: rect.left,
      curY: rect.top,
      pointerId: e.pointerId,
    };
    el.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragState.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) > 6) {
      d.moved = true;
      setDragging(true);
    }
    if (d.moved) {
      // Smoothly track drag direction for a calm float-away release
      const stepX = e.clientX - d.lastClientX;
      const stepY = e.clientY - d.lastClientY;
      d.velX = d.velX * 0.65 + stepX * 0.35;
      d.velY = d.velY * 0.65 + stepY * 0.35;
      d.lastClientX = e.clientX;
      d.lastClientY = e.clientY;

      const clamped = clampToViewport(d.origX + dx, d.origY + dy);
      d.curX = clamped.x;
      d.curY = clamped.y;
      setPos(clamped);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = dragState.current;
    if (!d.active) return;
    d.active = false;
    setDragging(false);

    if (btnRef.current?.hasPointerCapture(e.pointerId)) {
      btnRef.current.releasePointerCapture(e.pointerId);
    }

    if (d.moved) {
      // Gentle buoyant float-away in the release direction at the same calm floating pace
      let dirX = d.velX;
      let dirY = d.velY;
      let mag = Math.hypot(dirX, dirY);
      if (mag < 0.25) {
        // Fallback to overall drag vector if released very slowly
        dirX = d.lastClientX - d.startX;
        dirY = d.lastClientY - d.startY;
        mag = Math.hypot(dirX, dirY);
      }

      const pace = mag > 0.01 ? Math.min(1.55, Math.max(0.75, mag * 0.16)) : 0;
      let vx = mag > 0.01 ? (dirX / mag) * pace : 0;
      let vy = mag > 0.01 ? (dirY / mag) * pace : 0;
      let x = d.curX;
      let y = d.curY;

      const stepDrift = () => {
        vx *= 0.968;
        vy *= 0.968;
        const next = clampToViewport(x + vx, y + vy);
        x = next.x;
        y = next.y;
        setPos({ x, y });

        if (Math.hypot(vx, vy) > 0.05) {
          driftRaf.current = requestAnimationFrame(stepDrift);
        } else {
          try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ x, y }));
          } catch {
            // ignore
          }
        }
      };

      driftRaf.current = requestAnimationFrame(stepDrift);
    } else {
      try {
        sessionStorage.setItem(RETURN_KEY, pathname || '/');
      } catch {
        // ignore
      }
      router.push('/bloom');
    }
  };

  const style: React.CSSProperties = pos
    ? { left: pos.x, top: pos.y, right: 'auto', bottom: 'auto' }
    : {};

  return (
    <button
      ref={btnRef}
      type="button"
      className={`bloom-charm${dragging ? ' dragging' : ''}`}
      style={style}
      aria-label="Open Bloom experiment (drag to move)"
      title="Drag to move, click to play"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/bloom-charm.png" alt="" draggable={false} />
    </button>
  );
}

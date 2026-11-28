'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { notesLive } from '@/content/notes';

const NAV = [
  ['/projects', 'Projects'],
  ['/signals', 'Signals'],
  ['/career', 'Career'],
  ['/about', 'About'],
] as const;
const LINKS = notesLive ? [NAV[0], NAV[1], NAV[2], ['/notes', 'Notes'] as const, NAV[3]] : NAV;

export default function NavLinks() {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Main">
      {LINKS.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          className={href === '/about' ? 'nav-about' : undefined}
          aria-current={path.startsWith(href) ? 'page' : undefined}
        >
          {href === '/signals' && <span className="dot nav-dot" aria-hidden="true" />}
          {label}
        </Link>
      ))}
    </nav>
  );
}

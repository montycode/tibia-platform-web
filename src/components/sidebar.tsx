'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn, clearTokens } from '@/lib/utils';

interface SidebarProps {
  guildId: string;
}

const links = (guildId: string) => [
  { href: '/dashboard', label: 'Overview' },
  { href: `/guilds/${guildId}/respawns`, label: 'Respawns' },
  { href: `/guilds/${guildId}/respawns/history`, label: 'History' },
  { href: `/guilds/${guildId}/characters`, label: 'Characters' },
  { href: `/guilds/${guildId}/members`, label: 'Members' },
  { href: `/guilds/${guildId}/settings`, label: 'Settings' },
];

export function Sidebar({ guildId }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="w-56 border-r border-[var(--border)] min-h-screen p-4 flex flex-col">
      <div className="mb-8">
        <h1 className="text-lg font-semibold">Tibia Platform</h1>
        <p className="text-xs text-[var(--muted)]">Guild Dashboard</p>
      </div>

      <nav className="flex-1 space-y-1">
        {links(guildId).map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={cn(
              'block px-3 py-2 rounded-md text-sm transition-colors',
              pathname === link.href
                ? 'bg-[var(--primary)] text-white'
                : 'text-[var(--muted)] hover:text-white hover:bg-[var(--card)]',
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <button
        onClick={() => {
          clearTokens();
          window.location.href = '/login';
        }}
        className="text-sm text-[var(--muted)] hover:text-white text-left px-3 py-2"
      >
        Logout
      </button>
    </aside>
  );
}

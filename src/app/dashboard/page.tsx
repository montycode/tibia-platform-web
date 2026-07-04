'use client';

import { useQuery } from '@tanstack/react-query';
import { Sidebar } from '@/components/sidebar';
import { Card } from '@/components/ui';
import { createWebApiClient, getStoredToken } from '@/lib/utils';
import { useGuildEvents } from '@/hooks/use-guild-events';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { RespawnListItem } from '@tibia-platform/shared';

export default function DashboardPage() {
  const router = useRouter();
  const [guildId, setGuildId] = useState<string | null>(null);
  const api = createWebApiClient();

  useEffect(() => {
    if (!getStoredToken()) {
      router.replace('/login');
      return;
    }
    const stored = localStorage.getItem('selectedGuildId');
    if (stored) setGuildId(stored);
  }, [router]);

  useGuildEvents(guildId ?? '');

  const { data: respawns = [] } = useQuery<RespawnListItem[]>({
    queryKey: ['respawns', guildId],
    enabled: !!guildId,
    queryFn: async () => {
      const res = await api.fetch(`/guilds/${guildId}/respawns`);
      if (!res.ok) throw new Error('Failed to fetch');
      return res.json();
    },
  });

  const active = respawns.filter((r) => r.status === 'RESERVED' || r.status === 'OCCUPIED');

  if (!guildId) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card>
          <p className="text-[var(--muted)] mb-4">
            Enter your platform guild ID to continue (from /respawn setup):
          </p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const id = new FormData(e.currentTarget).get('guildId') as string;
              localStorage.setItem('selectedGuildId', id);
              setGuildId(id);
            }}
            className="flex gap-2"
          >
            <input
              name="guildId"
              className="flex-1 bg-[var(--background)] border border-[var(--border)] rounded px-3 py-2 text-sm"
              placeholder="Guild UUID"
              required
            />
            <button type="submit" className="bg-[var(--primary)] px-4 py-2 rounded text-sm">
              Continue
            </button>
          </form>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex">
      <Sidebar guildId={guildId} />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6">Overview</h1>
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card>
            <p className="text-[var(--muted)] text-sm">Total Respawns</p>
            <p className="text-3xl font-bold">{respawns.length}</p>
          </Card>
          <Card>
            <p className="text-[var(--muted)] text-sm">Active Reservations</p>
            <p className="text-3xl font-bold">{active.length}</p>
          </Card>
          <Card>
            <p className="text-[var(--muted)] text-sm">Free Respawns</p>
            <p className="text-3xl font-bold">
              {respawns.filter((r) => r.status === 'FREE').length}
            </p>
          </Card>
        </div>

        <Card>
          <h2 className="font-semibold mb-4">Active Reservations</h2>
          {active.length === 0 ? (
            <p className="text-[var(--muted)] text-sm">No active reservations</p>
          ) : (
            <ul className="space-y-2">
              {active.map((r) => (
                <li key={r.id} className="flex justify-between text-sm">
                  <span>{r.name}</span>
                  <span className="text-[var(--muted)]">
                    {r.reservedBy} ({r.remainingMinutes} min)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </main>
    </div>
  );
}

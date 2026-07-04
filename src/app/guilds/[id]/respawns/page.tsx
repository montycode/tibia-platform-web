'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, Button, StatusBadge } from '@/components/ui';
import { createWebApiClient, getStoredToken } from '@/lib/utils';
import { useGuildEvents } from '@/hooks/use-guild-events';
import type { RespawnListItem } from '@tibia-platform/shared';

export default function RespawnsPage({ params }: { params: Promise<{ id: string }> }) {
  const [guildId, setGuildId] = useState('');
  const router = useRouter();
  const queryClient = useQueryClient();
  const api = createWebApiClient();

  useEffect(() => {
    if (!getStoredToken()) router.replace('/login');
    params.then((p) => setGuildId(p.id));
  }, [params, router]);

  useGuildEvents(guildId);

  const { data: respawns = [], isLoading } = useQuery<RespawnListItem[]>({
    queryKey: ['respawns', guildId],
    enabled: !!guildId,
    queryFn: async () => {
      const res = await api.fetch(`/guilds/${guildId}/respawns`);
      return res.json();
    },
  });

  const [showForm, setShowForm] = useState(false);

  const createMutation = useMutation({
    mutationFn: async (data: {
      name: string;
      city: string;
      recommendedLevel: number;
    }) => {
      const res = await api.fetch(`/guilds/${guildId}/respawns`, {
        method: 'POST',
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error('Failed to create');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['respawns', guildId] });
      setShowForm(false);
    },
  });

  if (!guildId) return null;

  return (
    <div className="flex">
      <Sidebar guildId={guildId} />
      <main className="flex-1 p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Respawns</h1>
          <Button onClick={() => setShowForm(!showForm)}>Add Respawn</Button>
        </div>

        {showForm && (
          <Card className="mb-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                createMutation.mutate({
                  name: fd.get('name') as string,
                  city: fd.get('city') as string,
                  recommendedLevel: Number(fd.get('level')),
                });
              }}
              className="grid grid-cols-3 gap-4"
            >
              <input name="name" placeholder="Name" required className="input-field" />
              <input name="city" placeholder="City" required className="input-field" />
              <input
                name="level"
                type="number"
                placeholder="Level"
                defaultValue={100}
                className="input-field"
              />
              <Button type="submit" className="col-span-3">
                Create
              </Button>
            </form>
          </Card>
        )}

        <Card>
          {isLoading ? (
            <p className="text-[var(--muted)]">Loading...</p>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="text-[var(--muted)] border-b border-[var(--border)]">
                  <th className="text-left py-2">Name</th>
                  <th className="text-left py-2">City</th>
                  <th className="text-left py-2">Level</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-left py-2">Reserved By</th>
                </tr>
              </thead>
              <tbody>
                {respawns.map((r) => (
                  <tr key={r.id} className="border-b border-[var(--border)]">
                    <td className="py-3">{r.name}</td>
                    <td className="py-3 text-[var(--muted)]">{r.city}</td>
                    <td className="py-3">{r.recommendedLevel}</td>
                    <td className="py-3">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="py-3 text-[var(--muted)]">
                      {r.reservedBy ?? '—'}
                      {r.remainingMinutes !== undefined && ` (${r.remainingMinutes}m)`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Card>
      </main>
    </div>
  );
}

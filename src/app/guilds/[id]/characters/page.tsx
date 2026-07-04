'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, Button } from '@/components/ui';
import { createWebApiClient, getStoredToken } from '@/lib/utils';
import type { Character } from '@tibia-platform/shared';

export default function CharactersPage({ params }: { params: Promise<{ id: string }> }) {
  const [guildId, setGuildId] = useState('');
  const router = useRouter();
  const queryClient = useQueryClient();
  const api = createWebApiClient();

  useEffect(() => {
    if (!getStoredToken()) router.replace('/login');
    params.then((p) => setGuildId(p.id));
  }, [params, router]);

  const { data: characters = [] } = useQuery<Character[]>({
    queryKey: ['characters', guildId],
    enabled: !!guildId,
    queryFn: async () => {
      const res = await api.fetch(`/guilds/${guildId}/characters`);
      return res.json();
    },
  });

  const linkMutation = useMutation({
    mutationFn: async (name: string) => {
      const res = await api.fetch(`/guilds/${guildId}/characters`, {
        method: 'POST',
        body: JSON.stringify({ name, isMain: false }),
      });
      if (!res.ok) throw new Error('Failed');
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['characters', guildId] }),
  });

  if (!guildId) return null;

  return (
    <div className="flex">
      <Sidebar guildId={guildId} />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6">Characters</h1>
        <Card className="mb-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              linkMutation.mutate(new FormData(e.currentTarget).get('name') as string);
              e.currentTarget.reset();
            }}
            className="flex gap-2"
          >
            <input
              name="name"
              placeholder="Character name"
              className="flex-1 bg-[var(--background)] border border-[var(--border)] rounded px-3 py-2 text-sm"
              required
            />
            <Button type="submit">Link Character</Button>
          </form>
        </Card>
        <Card>
          <ul className="space-y-3">
            {characters.map((c) => (
              <li key={c.id} className="flex justify-between text-sm">
                <span>
                  {c.name} {c.isMain && '⭐'}
                </span>
                <span className="text-[var(--muted)]">
                  Lv {c.level} — {c.vocation}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </main>
    </div>
  );
}

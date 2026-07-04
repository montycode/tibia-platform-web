'use client';

import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card } from '@/components/ui';
import { createWebApiClient, getStoredToken } from '@/lib/utils';
import type { GuildMember } from '@tibia-platform/shared';

export default function MembersPage({ params }: { params: Promise<{ id: string }> }) {
  const [guildId, setGuildId] = useState('');
  const router = useRouter();
  const api = createWebApiClient();

  useEffect(() => {
    if (!getStoredToken()) router.replace('/login');
    params.then((p) => setGuildId(p.id));
  }, [params, router]);

  const { data: members = [] } = useQuery<GuildMember[]>({
    queryKey: ['members', guildId],
    enabled: !!guildId,
    queryFn: async () => {
      const res = await api.fetch(`/guilds/${guildId}/members`);
      return res.json();
    },
  });

  if (!guildId) return null;

  return (
    <div className="flex">
      <Sidebar guildId={guildId} />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6">Members</h1>
        <Card>
          <ul className="space-y-3">
            {members.map((m) => (
              <li key={m.id} className="flex justify-between text-sm">
                <span>{m.user?.username ?? m.userId}</span>
                <span className="text-[var(--muted)]">{m.role}</span>
              </li>
            ))}
          </ul>
        </Card>
      </main>
    </div>
  );
}

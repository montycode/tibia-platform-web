'use client';

import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card } from '@/components/ui';
import { createWebApiClient, getStoredToken } from '@/lib/utils';
import type { PaginatedResponse, RespawnReservationHistory } from '@tibia-platform/shared';

export default function HistoryPage({ params }: { params: Promise<{ id: string }> }) {
  const [guildId, setGuildId] = useState('');
  const router = useRouter();
  const api = createWebApiClient();

  useEffect(() => {
    if (!getStoredToken()) router.replace('/login');
    params.then((p) => setGuildId(p.id));
  }, [params, router]);

  const { data } = useQuery<PaginatedResponse<RespawnReservationHistory>>({
    queryKey: ['history', guildId],
    enabled: !!guildId,
    queryFn: async () => {
      const res = await api.fetch(`/guilds/${guildId}/respawns/history`);
      return res.json();
    },
  });

  if (!guildId) return null;

  return (
    <div className="flex">
      <Sidebar guildId={guildId} />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6">Reservation History</h1>
        <Card>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[var(--muted)] border-b border-[var(--border)]">
                <th className="text-left py-2">Released</th>
                <th className="text-left py-2">Duration</th>
                <th className="text-left py-2">Reason</th>
              </tr>
            </thead>
            <tbody>
              {data?.data.map((h) => (
                <tr key={h.id} className="border-b border-[var(--border)]">
                  <td className="py-3">{new Date(h.releasedAt).toLocaleString()}</td>
                  <td className="py-3">{h.durationMinutes} min</td>
                  <td className="py-3 text-[var(--muted)]">{h.releaseReason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </main>
    </div>
  );
}

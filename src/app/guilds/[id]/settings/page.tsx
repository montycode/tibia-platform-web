'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/sidebar';
import { Card, Button } from '@/components/ui';
import { createWebApiClient, getStoredToken } from '@/lib/utils';
import type { GuildSettings } from '@tibia-platform/shared';

export default function SettingsPage({ params }: { params: Promise<{ id: string }> }) {
  const [guildId, setGuildId] = useState('');
  const router = useRouter();
  const queryClient = useQueryClient();
  const api = createWebApiClient();

  useEffect(() => {
    if (!getStoredToken()) router.replace('/login');
    params.then((p) => setGuildId(p.id));
  }, [params, router]);

  const { data: settings } = useQuery<GuildSettings>({
    queryKey: ['settings', guildId],
    enabled: !!guildId,
    queryFn: async () => {
      const res = await api.fetch(`/guilds/${guildId}/settings`);
      return res.json();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: Partial<GuildSettings>) => {
      const res = await api.fetch(`/guilds/${guildId}/settings`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      });
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['settings', guildId] }),
  });

  if (!guildId || !settings) return null;

  return (
    <div className="flex">
      <Sidebar guildId={guildId} />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold mb-6">Settings</h1>
        <Card>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              updateMutation.mutate({
                worldName: fd.get('worldName') as string,
                defaultReservationMinutes: Number(fd.get('defaultMinutes')),
                autoApproveExtensions: fd.get('autoApprove') === 'on',
                timezone: fd.get('timezone') as string,
              });
            }}
            className="space-y-4 max-w-md"
          >
            <div>
              <label className="text-sm text-[var(--muted)]">World Name</label>
              <input
                name="worldName"
                defaultValue={settings.worldName}
                className="w-full mt-1 bg-[var(--background)] border border-[var(--border)] rounded px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-sm text-[var(--muted)]">Default Reservation (minutes)</label>
              <input
                name="defaultMinutes"
                type="number"
                defaultValue={settings.defaultReservationMinutes}
                className="w-full mt-1 bg-[var(--background)] border border-[var(--border)] rounded px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-sm text-[var(--muted)]">Timezone</label>
              <input
                name="timezone"
                defaultValue={settings.timezone}
                className="w-full mt-1 bg-[var(--background)] border border-[var(--border)] rounded px-3 py-2 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                name="autoApprove"
                type="checkbox"
                defaultChecked={settings.autoApproveExtensions}
              />
              Auto-approve extensions
            </label>
            <Button type="submit">Save Settings</Button>
          </form>
        </Card>
      </main>
    </div>
  );
}

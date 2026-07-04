'use client';

import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { useQueryClient } from '@tanstack/react-query';
import { WS_EVENTS, type WsEvent } from '@tibia-platform/shared';
import { API_URL } from '@/lib/utils';

const REFRESH_EVENTS: WsEvent[] = [
  WS_EVENTS.RESPAWN_UPDATED,
  WS_EVENTS.RESERVATION_CREATED,
  WS_EVENTS.RESERVATION_EXPIRED,
  WS_EVENTS.RESERVATION_RELEASED,
];

export function useGuildEvents(guildId: string): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!guildId) return;

    const socket: Socket = io(API_URL, { query: { guildId } });

    const invalidate = (): void => {
      queryClient.invalidateQueries({ queryKey: ['respawns', guildId] });
      queryClient.invalidateQueries({ queryKey: ['history', guildId] });
    };

    for (const event of REFRESH_EVENTS) {
      socket.on(event, invalidate);
    }

    return () => {
      socket.disconnect();
    };
  }, [guildId, queryClient]);
}

# Tibia Platform Web Dashboard

Next.js dashboard for managing Tibia guilds on Discord.

## Setup

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000

## Pages

- `/login` — Discord OAuth
- `/dashboard` — Overview
- `/guilds/[id]/respawns` — Respawn management
- `/guilds/[id]/respawns/history` — Reservation history
- `/guilds/[id]/characters` — Character linking
- `/guilds/[id]/members` — Member roles
- `/guilds/[id]/settings` — Guild configuration

## Stack

Next.js 15, TanStack Query, TailwindCSS, WebSocket real-time updates.

# Quest Tracker & Quest Knowledge Platform

A full-stack Next.js, TypeScript, Tailwind CSS, Prisma, and PostgreSQL application for tracking personal quest progress across RPG/MMORPG games.

## Features

- Registration, login, logout, password reset UI, and profile page
- Protected admin dashboard for demo content management
- Admin CRUD for games, NPCs, and quests
- Quest duplication into editable drafts
- JSON demo content import from `/admin/import`
- Game browser
- Quest database with lore, objectives, rewards, prerequisites, quest chains, giver NPCs, and finisher NPCs
- Per-user quest status tracking
- Manual required/done progress tracking with percentage, bars, and remaining amount
- Completed and active quest history
- Global search across quests, NPCs, games, and maps
- Quest filters for game, level, status, and prerequisite state
- Normalized Prisma schema with foreign keys
- Seed-sized default demo data: 3 games, 20 generated NPCs, and 50 generated quests, plus hand-authored examples

## Run Locally

```bash
npm install
cp .env.example .env
docker compose up -d
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

The current UI runs from bundled starter data and browser local storage so it is immediately testable. The Prisma schema and seed are included for the production database layer.

## Admin Demo

Login with:

```text
admin@example.com
```

Any password is accepted by the local demo UI. Emails containing `admin` receive the `ADMIN` role; other emails receive the `USER` role.

Admin routes:

- `/admin` dashboard totals and quick actions
- `/admin/games` create, edit, delete, and search games
- `/admin/npcs` create, edit, delete, and search NPCs
- `/admin/quests` create, edit, delete, and duplicate quests
- `/admin/import` upload JSON demo content

Admin-created content is saved in browser local storage and appears immediately in the game browser, quest browser, global search, quest detail pages, and quest history flows.

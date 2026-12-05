# Strong TV Guide

Production-ready, white-label TV schedule platform for **Strong** (`STRONG HD 1` through `STRONG HD 44`).

> **Schedule information ONLY** — Strong TV Guide provides program schedules, live progress indicators, reminders, favorites, ICS feeds, and embeddable schedule widgets. It contains **zero** video streaming, media players, playback links, or stream URLs.

---

## Core Highlights

- **44 Ordered Channels (`STRONG HD 1` .. `STRONG HD 44`)**: Unassigned category initially; the Super Admin assigns categories (`Sports`, `Movies`, `Series`, `Kids`) from the Admin Dashboard.
- **Arabic RTL Primary + English LTR Secondary**: Complete `i18n` dictionary (`lib/i18n.ts`), Cairo + Inter typography, 12-hour `tabular-nums` time formatting (`9:00 م` / `9:00 PM`), and normalized Arabic search (hamza/alef, ta-marbuta, ya, diacritics).
- **24-Hour EPG Grid Home**: Sticky channel column, sticky time axis, live red now-line (`#E50914`), auto-scroll to current time, channel number jump (`1–44`), 7-day picker, category chips, and program detail bottom sheet.
- **Host & Super Admin Suite (`/admin`)**:
  - Role-scoped permissions enforced in UI and PostgreSQL Row-Level Security (`supabase/migrations/0001_strong_schema_and_rls.sql`).
  - **Day Timeline**: Add/edit/delete programs, draft vs. published status, auto-suggested start times, overlap & gap detection with one-tap fix, copy day, shift all, and 20-step undo/redo.
  - **Quick Add**: Paste multi-line schedules (`21:00 Egypt vs Morocco`, `21:00-23:00 Movie`, `٩:٣٠ م سهرة`) with live preview.
  - **On-Now Control**: One-tap *Set Live Now*, *Delay Rest of Day*, *Extend Current*, *End Now*, and *Free-Text Override*.
  - **Super Admin Tools**: Host management (2–6 configurable max hosts, channel assignment), White-Label Branding (`<Logo />` component + CSS custom properties), Announcements, Audit Log, JSON/CSV Import-Export, Privacy-Friendly Analytics, and Public Read-Only API + Embed Widget.
- **PWA & Offline Ready**: Web App Manifest (`public/manifest.webmanifest`), Service Worker (`public/sw.js`) with network-first API caching and offline shell fallback.

---

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Production typecheck + Next.js build |
| `npm start` | Start production server |
| `npm test` | Run Vitest unit & domain constraint test suite |
| `npm run lint` | Run Next.js ESLint |
| `npm run db:seed` | Seed 4 categories + 44 channels into Supabase |

---

## Environment Variables & Supabase Setup

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Used only by `scripts/seed.mjs` |
| `NEXT_PUBLIC_DEFAULT_TIMEZONE` | Public | Default display timezone (`Africa/Cairo`) |

1. Run `supabase/migrations/0001_strong_schema_and_rls.sql` in the Supabase SQL Editor. This creates all tables, indexes, helper functions (`is_super_admin()`, `can_manage_channel(int)`), Row-Level Security policies, the 4 categories, and all 44 channels (`STRONG HD 1`..`44`).
2. Optionally run `npm run db:seed` with `SUPABASE_SERVICE_ROLE_KEY` set to upsert categories and channels idempotently.
3. **Zero-Config Local Demo Mode**: When Supabase environment variables are omitted, the app runs seamlessly in local demo mode backed by `localStorage` (`strong:*` keys) pre-populated with all 44 channels and sample schedules.

### Local Demo Accounts (`/admin/login`)

- **Super Admin (all 44 channels + branding/hosts/audit)**: `admin@strong.tv` (any password ≥ 4 chars, e.g. `strong123`)
- **Host 1 (channels 1, 2, 3 only)**: `host1@strong.tv` / `strong123`
- **Host 2 (channels 4, 5 only)**: `host2@strong.tv` / `strong123`
- **Host 3 (unassigned — read-only in admin)**: `host3@strong.tv` / `strong123`

---

## White-Label & Branding

- **Logo**: Place `/public/brand/logo.png` or `/public/brand/logo.svg` (or set `logo_url` in `/admin/branding`). Until provided, `<Logo />` (`components/Logo.tsx`) renders the `STRONG` geometric wordmark in brand red.
- **Design Tokens**: All light & dark surface, brand, category, and semantic tokens live in `app/globals.css` and `tailwind.config.js` mapped from the Stitch design specification. Changing `--brand-red` re-themes primary accents across the entire app.

---

## Public Read-Only API & Feeds

- `GET /api/channels` — All 44 channels
- `GET /api/now` — Current & next program per channel
- `GET /api/schedule?channel=1&date=2026-12-05` — Filtered day schedule
- `GET /api/ics?channel=1` — iCalendar (`.ics`) subscription feed
- `/embed` — Lightweight iframe-ready *On Now* widget

---

## Architectural Decisions

1. **UTC Storage, Cairo Display**: All program timestamps are stored as ISO-8601 UTC (`timestamptz` in Postgres) and formatted in `Africa/Cairo` (`UTC+2` / DST-aware via `Intl.DateTimeFormat`) using 12-hour `tabular-nums`.
2. **Channel Identity**: Channel names `STRONG HD 1`..`STRONG HD 44` are rendered `dir="ltr"` in both RTL and LTR layouts so numbers and Latin characters never invert in Arabic mode.
3. **Database-Level Security**: RLS policies in `0001_strong_schema_and_rls.sql` enforce viewer read-only access, host write access strictly on `assigned_channels`, and Super Admin governance independently of client UI checks.

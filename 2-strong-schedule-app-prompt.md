# Build prompt: "Strong Schedule" — TV channel program-schedule platform (Web first, then Android APK)

You are a senior full-stack engineer and product designer. Build a production-quality, sellable, white-label-ready **channel schedule platform** for a TV/IPTV network called **"Strong"** (exactly **44 channels**: football/sports, movies, series, kids, documentaries, etc.).

**IMPORTANT SCOPE:** This product shows **schedule information only** (what airs, when, on which channel). It does **NOT** stream, embed, play or link to any video. No player, no stream URLs, no piracy features. Keep it that way.

Work step by step. First output a short plan, then build phase by phase, run it, test it, and fix errors before moving on. Ask nothing unless blocked; make sensible decisions and document them in the README.


## 0. Core concept: a real TV guide (EPG)

The whole product must feel like a **professional TV program guide (EPG)**, like the guide screen on a satellite/cable box or apps such as TV Time or Sky Guide. This is the main design idea, not a side view:

- **The EPG grid is the default viewer home:** channels as rows (logo + number fixed on the left/right for RTL), time as the horizontal axis, program blocks sized by duration, a vertical red **"now" line**, auto-scroll to the current time, sticky time header, tap a block for details.
- Blocks show title and time; live ones glow with a LIVE badge and a progress fill; finished ones are dimmed; blocks too narrow truncate gracefully.
- Fast jump: "Now", "Tonight", day picker, category filter chips, channel number jump (type "12" to scroll to channel 12 (STRONG HD 12)), and a compact "list mode" for small phones.
- Admin side uses the same grid in **edit mode**: tap an empty slot to add, drag block edges to change start/end, drag a block to move it, with snapping to 5 minutes and live overlap warnings.
- Use virtualization so 44 channels x 24 hours stays smooth on cheap phones.


## Fixed channel list (use exactly these names)

The network has **44 channels**, named exactly: `STRONG HD 1`, `STRONG HD 2`, `STRONG HD 3`, ... up to `STRONG HD 44` (capital letters, one space before HD). Channel number N maps to "STRONG HD N". Seed all 44 in the database with these exact names (name_en = "STRONG HD N"; name_ar may be the same text) and keep them in this order everywhere (EPG rows, admin grid, search, API). Do not rename them or invent other channel names. Categories are unassigned at first; the owner will set them in the admin panel, and a channel's current content (football, movies, etc.) comes only from the schedule entered by the hosts.


## 0b. Visual design: follow the Stitch design EXACTLY

The owner generated the design in Google Stitch. It is the **visual source of truth** and must be reproduced faithfully (colors, typography, spacing, radii, layout, glow on LIVE items, bottom navigation, RTL). The owner hands you these files together with this prompt; **open and study every file before writing UI code**:

- `DESIGN.md` (design system, reproduced in Appendix A below; the Appendix wins if they differ, except where the overrides below apply).
- The HTML screens: On Now (Arabic RTL, dark and light), EPG Guide (Arabic and English, dark and light), Program Details, and the Brand / App Icon / Palette card. Treat each HTML file as a pixel reference: extract its layout, Tailwind classes and structure and rebuild it as real reusable React components (do not paste static HTML).
- If an HTML screen is missing for a screen listed in this prompt (admin screens, search, favorites, settings, channel page), design it in the **same system** using the tokens and components below.

**Overrides where the mockups differ from the product spec (these win):**
1. The network has **44 channels**, named exactly **STRONG HD 1 to STRONG HD 44**, not 40 and not the Arabic sample names (like "ستروج سبورت 1") shown in the mockups and in the brand card. Replace all mock channel names and the "40 قناة" text with live data (count comes from the database).
2. Never render play buttons, play icons or "watch now" labels (also in DESIGN.md). Schedule info only.
3. Implement tokens as CSS variables / Tailwind theme (light and dark), in a single theme file, so the owner or a buyer can re-brand by changing `brand-red` and the palette.
4. There is **no "News" category** anywhere (removed by the owner): only Sports, Movies, Series and Kids (plus owner-defined extras later). Ignore any "News" chip, color or channel in the mockups. Category colors (sports, movies, series, kids) come from the tokens. Categories are assigned per channel by the owner in the admin panel.
5. Admin screens, quick-add, and "set live now" are not in the mockups: build them in the same design language.


### Logo (reserved)

The owner supplies the **Strong logo image** separately (file `logo.png`/`logo.svg`, to be placed in `/public/brand/`). Reserve it in: splash screen, app bar/header, login, favicon and PWA/APK icons (generate all sizes), share cards, and the white-label settings (replaceable from admin). Until the file is provided, use a clean text wordmark "STRONG" in brand red as a placeholder behind a single `<Logo />` component so swapping is one file change. Logo path: {{LOGO_FILE}}.

### Appendix A: DESIGN.md (design tokens, 44-channel corrected)

name: "Strong TV Guide"
description: "Modern, bold, broadcast-grade Electronic Program Guide (EPG) design system for Strong TV Network — Arabic RTL first with English LTR support, dark theme by default with a crisp light variant."
---

### Overview

**Strong** is a fast, high-contrast TV Program Guide (EPG) for a 44-channel broadcast network spanning sports, movies, series, and kids. The interface is designed for instant scannability: viewers glance at what is on now, scrub horizontally across a time-synced schedule grid, and set reminders or favorites without clutter.

- **Style:** Modern, bold, premium broadcast UI. Deep obsidian-navy surfaces in dark mode by default, with a crisp slate-white light theme variant.
- **Directionality:** Arabic (`dir="rtl"`) is the primary layout, mirrored cleanly across headers, timelines, and navigation. English (`dir="ltr"`) is supported as a secondary variant.
- **Strict Product Boundary:** Strong is a program guide only — **there is no video player and no streaming**. Never render play buttons, play icons, or video player thumbnails.

### Colors

The palette anchors on **Strong Broadcast Red** (`#E50914`) for primary brand actions and live urgency, paired with deep slate-navy dark surfaces (`#031427` to `#26364A`) and clean ice-slate light surfaces (`#F8F9FF` to `#FFFFFF`). Category chips (`sports`, `movies`, `series`, `kids`) and status roles (`live`, `success`, `warning`, `error`) are semantic and contrast-verified across both modes.

```yaml
colors:
  brand-red: "#E50914"
  light:
    primary: "#B8000B"
    on-primary: "#FFFFFF"
    primary-container: "#E50914"
    on-primary-container: "#FFF7F6"
    secondary: "#545F73"
    on-secondary: "#FFFFFF"
    secondary-container: "#D5E0F8"
    on-secondary-container: "#586377"
    tertiary: "#7F4F00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#A06500"
    on-tertiary-container: "#FFF7F1"
    error: "#B91A24"
    on-error: "#FFFFFF"
    error-container: "#FFDAD7"
    on-error-container: "#930013"
    background: "#F8F9FF"
    on-background: "#0B1C30"
    surface: "#F8F9FF"
    surface-dim: "#CBDBF5"
    surface-bright: "#F8F9FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#EFF4FF"
    surface-container: "#E5EEFF"
    surface-container-high: "#DCE9FF"
    surface-container-highest: "#D3E4FE"
    on-surface: "#0B1C30"
    surface-variant: "#D3E4FE"
    on-surface-variant: "#38485D"
    outline: "#68788F"
    outline-variant: "#B7C8E1"
    inverse-surface: "#213145"
    inverse-on-surface: "#EAF1FF"
    inverse-primary: "#FFB4AA"
    sports: "#006E2D"
    on-sports: "#FFFFFF"
    sports-container: "#7FFC97"
    on-sports-container: "#002109"
    movies: "#861FDD"
    on-movies: "#FFFFFF"
    movies-container: "#F0DBFF"
    on-movies-container: "#2C0051"
    series: "#0053DB"
    on-series: "#FFFFFF"
    series-container: "#DBE1FF"
    on-series-container: "#00174B"
    kids: "#855300"
    on-kids: "#FFFFFF"
    kids-container: "#FFDDB8"
    on-kids-container: "#2A1700"
    success: "#006E2F"
    on-success: "#FFFFFF"
    success-container: "#6BFF8F"
    on-success-container: "#002109"
    warning: "#855300"
    on-warning: "#FFFFFF"
    warning-container: "#FFDDB8"
    on-warning-container: "#2A1700"
    live: "#BE0036"
    on-live: "#FFFFFF"
    live-container: "#FFDADA"
    on-live-container: "#40000C"
  dark:
    primary: "#FFB4AA"
    on-primary: "#690003"
    primary-container: "#E50914"
    on-primary-container: "#FFF7F6"
    secondary: "#BCC7DE"
    on-secondary: "#263143"
    secondary-container: "#3E495D"
    on-secondary-container: "#AEB9D0"
    tertiary: "#FFB95F"
    on-tertiary: "#472A00"
    tertiary-container: "#A06500"
    on-tertiary-container: "#FFF7F1"
    error: "#FFB3AD"
    on-error: "#68000A"
    error-container: "#930013"
    on-error-container: "#FFDAD7"
    background: "#031427"
    on-background: "#D3E4FE"
    surface: "#031427"
    surface-dim: "#031427"
    surface-bright: "#2A3A4F"
    surface-container-lowest: "#000F21"
    surface-container-low: "#0B1C30"
    surface-container: "#102034"
    surface-container-high: "#1B2B3F"
    surface-container-highest: "#26364A"
    on-surface: "#D3E4FE"
    surface-variant: "#38485D"
    on-surface-variant: "#B7C8E1"
    outline: "#8292AA"
    outline-variant: "#38485D"
    inverse-surface: "#D3E4FE"
    inverse-on-surface: "#213145"
    inverse-primary: "#C0000C"
    sports: "#62DF7D"
    on-sports: "#003914"
    sports-container: "#005320"
    on-sports-container: "#7FFC97"
    movies: "#DDB8FF"
    on-movies: "#490080"
    movies-container: "#6800B4"
    on-movies-container: "#F0DBFF"
    series: "#B4C5FF"
    on-series: "#002A78"
    series-container: "#003EA8"
    on-series-container: "#DBE1FF"
    kids: "#FFB95F"
    on-kids: "#472A00"
    kids-container: "#653E00"
    on-kids-container: "#FFDDB8"
    success: "#4AE176"
    on-success: "#003915"
    success-container: "#005321"
    on-success-container: "#6BFF8F"
    warning: "#FFB95F"
    on-warning: "#472A00"
    warning-container: "#653E00"
    on-warning-container: "#FFDDB8"
    live: "#FFB3B5"
    on-live: "#680019"
    live-container: "#920027"
    on-live-container: "#FFDADA"
```

### Typography

**Cairo** is the primary typeface for Arabic headlines, channel names, and body copy, paired with **Inter** for English LTR screens and numeric time readouts. All timestamps, channel numbers, and durations use `tabular-nums` so EPG columns and schedules align vertically.

```yaml
typography:
  display-lg:
    fontFamily: "Cairo"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Cairo"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Cairo"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Cairo"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0px
  caption-sm:
    fontFamily: "Cairo"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0px
  en-display-lg:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -0.5px
  en-title-lg:
    fontFamily: "Inter"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.25px
  en-body-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0px
  en-caption-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.1px
```

### Layout & Spacing

Mobile-first 390px viewport with a persistent 5-tab bottom navigation bar (`الدليل`, `الآن`, `المفضلة`, `بحث`, `الإعدادات`), scaling cleanly to responsive desktop layouts. All interactive controls (buttons, chips, channel rows, bottom nav tabs) enforce a minimum `44px` touch target.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

### Elevation & Depth

Hierarchy is built with **tonal surface steps** (`surface` → `surface-container-low` → `surface-container` → `surface-container-high`) and crisp 1px `outline-variant` hairlines rather than heavy drop shadows. **LIVE** program blocks and the vertical **"now" line** receive a subtle crimson glow (`shadow-[0_0_16px_rgba(229,9,20,0.28)]`) so active broadcasts stand out immediately. Finished programs are dimmed (`opacity-60`) to recede visually.

### Shapes

Generous, modern `12px` to `16px` rounded corners on all cards, EPG program blocks, channel logo badges, and bottom sheets, paired with pill-shaped (`9999px`) category filter chips and LIVE badges.

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

### Motion & Micro-interaction

Fast, responsive transitions that feel like a native broadcast remote. State changes settle in `120ms`, while bottom sheets enter with a smooth deceleration curve.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

### Voice & Content Strategy

- **Language:** Arabic RTL is primary; English LTR is provided for key screens.
- **Channel names (overrides the mockups):** always the English text "STRONG HD 1" to "STRONG HD 44", the same in Arabic and English UI. Ignore the Arabic sample channel names in the mockups.
- Real program and match titles, 12-hour tabular times ("9:00 م", "10:30 م").
- **Action Labels:** Clear verbs ("ذكّرني", "أضف للمفضلة", "مشاركة"), never "تشغيل" or "شاهد الآن" (no streaming/playback).

---

## 1. Goal and users

Two audiences:

1. **Admins / Hosts (2 to 6 people, configurable).** They log in and enter, edit and manage what airs on every channel, in time order, and mark what is on **right now**.
2. **Viewers / Users (unlimited, no account required).** A separate public section where they only **view**: what is on now across all channels, the full day schedule per channel, upcoming programs, search and favorites. They can never edit anything.

The app must feel fast, clean, modern, and be usable one-handed on a phone. Most users are Arabic speakers, so **Arabic (RTL) is the default language, with English as a switch**. All UI text must come from translation files (i18n), easy to add more languages.

---

## 2. Tech stack (use this unless a clearly better option exists, and say why)

- **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS. Make it a **PWA** (installable, offline cache of last-loaded schedule, service worker, manifest, icons).
- **Backend/DB:** Supabase (Postgres + Auth + Realtime + Row Level Security). Provide SQL migrations and seed data. As an alternative, document a fallback with SQLite/Prisma for self-hosting.
- **Realtime:** when an admin changes "on now" or edits a program, all open viewer screens update live within seconds (Supabase Realtime), no refresh needed.
- **Hosting:** Vercel (web) + GitHub. Include `.env.example`, deployment steps.
- **APK later:** Phase 2 wraps the same web app with **Capacitor** (preferred) to produce an Android APK/AAB, with push notifications. Structure the code now so this conversion is trivial (no web-only hacks, responsive, safe-area aware, relative asset paths). Include a GitHub Actions workflow that builds the APK. Provide exact commands.

---

## 3. Roles and permissions

- **Super Admin (owner, the person who sells/runs the network):** manage hosts (create, disable, reset password, set which channels each host may edit), branding, settings, view audit log, export/import data.
- **Host (2 to 6, limit configurable in settings):** can add/edit/delete programs and set "on now" **only on channels assigned to them** (or all channels if the owner allows). Cannot manage other hosts.
- **Viewer:** public, read-only, optional lightweight profile stored on device (favorites, language, theme, reminders). No sign-up required.

Enforce permissions in the **database (RLS policies)**, not just the UI. Write tests for the policies.

---

## 4. Data model (design properly, with indexes)

- `channels`: id, number (1 to 44), name_ar, name_en, logo_url, category_id, color, sort_order, is_active, description.
- `categories`: id, name_ar, name_en, icon, sort_order (Football/Sports, Movies, Series, Kids, Documentary, Music, General...).
- `programs`: id, channel_id, title_ar, title_en, description, type (match, movie, series episode, show...), start_at (timestamptz), end_at (timestamptz), poster_url, tags, is_live, is_repeat, rating/age label, extra json (for a match: home team, away team, competition, round, commentator, stadium; for a movie: year, genre, language).
- `now_override`: channel_id, program_id or free text, set_by, set_at. Lets a host force "on now" when reality differs from the plan (match runs late, etc.).
- `hosts` (profiles): user_id, name, role, assigned_channels[], is_active.
- `audit_log`: who, what, when, before/after (so the owner can see every change).
- `announcements`: banner messages shown to viewers (e.g., "Final tonight at 9 on channel 3").
- `favorites`/`reminders`: stored on device by default; optional synced version if the viewer logs in.
- `settings`: network name, logo, colors, default language, timezone, max hosts, contact links, ads/sponsor slots.

Timezone: store UTC, display in the network timezone (default **Africa/Cairo**), with an option to show the viewer's local time. Handle programs crossing midnight and DST correctly.

---

## 5. Admin (Host) features

1. **Fast login** (email + password, optional magic link), session persistence, logout everywhere.
2. **Channel grid dashboard:** all 44 channels as cards showing channel number, logo, what is on now, what is next, and a status dot (scheduled / live / gap / ends soon). Search and filter by category.
3. **Day timeline editor per channel:** a vertical, time-ordered list for the selected date. Add a program with: title (AR/EN), start time, end time (or duration), type, description, poster, tags. **Auto-sort by time, auto-suggest the start time as the end of the previous program.** Detect and warn about **overlaps and gaps**; one tap to fix.
4. **Quick-add mode** built for speed: a single text box where the host can paste lines like `21:00 Egypt vs Morocco` or `21:00-23:00 Movie name` and the app parses multiple lines into programs (with a preview before saving). This is the key productivity feature: hosts will enter 44 channels daily.
5. **Bulk tools:** copy a day to another day, copy a channel's schedule to other channels, duplicate weekly pattern, shift all times by +/- N minutes, delete a range, undo/redo (at least the last 20 actions).
6. **Templates and recurring programs:** daily/weekly repeating shows (e.g., a daily show at 8 pm) generated automatically, with the ability to override a single day.
7. **"On now" control:** a big one-tap button per channel: "Set as live now", "Delay by N minutes" (pushes the rest of the day), "End now", "Extend". This updates all viewers instantly.
8. **CSV/Excel import and export** (template download), and import from pasted text. JSON backup/restore.
9. **Draft vs Publish:** hosts can prepare tomorrow's schedule as draft and publish it with one button (or schedule publishing). Viewers only see published data.
10. **Announcements** and **push notifications** to viewers (important matches), with scheduling.
11. **Activity log and conflict handling:** if two hosts edit the same channel/program, show who edited last and avoid silent overwrite (optimistic locking with a clear message).
12. Works well on phone and desktop; keyboard shortcuts on desktop.

---

## 6. Viewer (public) features

1. **Home: EPG guide (section 0) with a toggle to "On Now" cards**: — grid/list of all channels with the current program, progress bar, and "next up". Updates live.
2. **Full schedule view:** pick a channel, see the day in time order; swipe or tap to change day (today, tomorrow, next 7 days).
3. **Category tabs:** All, Football/Sports, Movies, Series, Kids... plus a **"Matches today"** shortcut with competition and kickoff time.
4. **Smart search:** by program, team, channel, genre, with Arabic text normalization (ignore diacritics, alef/hamza/ya variants).
5. **Favorites:** star channels and programs; a "My channels" tab.
6. **Reminders:** "Remind me" on a program, with local/push notification X minutes before it starts (works in the APK; in the web PWA when supported).
7. **EPG grid view (see section 0):** the main TV-guide screen, with the "now" line, as the default home.
8. **Announcement banner**, share button (share a program as a clean link or image card with channel + time), dark/light theme, font size option, Arabic/English toggle.
9. **Offline:** show last cached schedule with a "last updated" label when there is no internet.
10. **No streaming, no play buttons, no video of any kind.**

---

## 7. Improvements to include because this will be sold (white-label and business ready)

- **White-label branding in settings:** network name, logo, primary/secondary colors, splash screen, app name, so a buyer can re-skin without code changes. Multi-tenant ready: add a `tenant_id` pattern (or document how to add it) so one deployment can host several networks later.
- **Subscription/licensing hook:** a simple license-key or tenant-active flag the owner can switch off if a customer stops paying.
- **Sponsor/ad slots:** configurable banner positions with image + link + schedule, with impression and click counts (basic analytics).
- **Analytics dashboard (owner only):** most viewed channels/programs, peak hours, daily active viewers, reminder counts, favorites count. Privacy friendly, no personal data.
- **Role-based onboarding for hosts:** short in-app guide, sample data, "demo mode" with fake data so the buyer can try it immediately.
- **Data quality tools:** gap/overlap report, "channels with no schedule for tomorrow" alert on the owner's dashboard.
- **Public read-only API + JSON/ICS export:** `GET /api/channels`, `/api/now`, `/api/schedule?channel=&date=`, with caching and rate limiting; ICS calendar feed for a channel or for favorites.
- **Embeddable widget:** a snippet the owner can paste in another website to show "On now".
- **SEO and social:** server-rendered pages for channels and programs, Open Graph cards, sitemap (web version).
- **Security:** RLS everywhere, input validation (zod), rate limiting on login, strong password rules, optional 2FA for admins, CSRF/XSS safe, no secrets in client, audit log, backups documented.
- **Performance:** target Lighthouse 90+; query only what the screen needs; paginate; cache "now" data for a few seconds at the edge; handle 5,000+ concurrent viewers.
- **Accessibility:** proper contrast, large touch targets, screen-reader labels, full RTL support.
- **Error and empty states** everywhere, loading skeletons, friendly Arabic messages.

---

## 8. UI / UX direction

- Modern, bold, EPG/TV-guide feel (section 0): dark theme by default with a strong accent color (default a vivid red/orange "Strong" feel, configurable), light theme available.
- Large channel logos, clear typography (Arabic: Cairo or Tajawal; English: Inter), smooth micro-animations, live pulse indicator for "LIVE".
- Mobile-first, bottom navigation for viewers (Now, Schedule, Favorites, Search, Settings); admin area has its own layout with a sidebar on desktop.
- Make the admin flow of "enter a whole day for one channel" achievable in **under 2 minutes** (this is the main selling point).

---

## 9. Project structure and quality

- Clean folder structure, TypeScript strict, ESLint + Prettier, reusable components, no giant files.
- Seed script: the 44 real channels STRONG HD 1 to STRONG HD 44 (categories set later by the owner) and a full day of sample programs, 1 super admin and 3 hosts (demo credentials in the README only for local use).
- Tests: unit tests for time/overlap/gap logic and the quick-add parser (including Arabic digits and `am/pm` or 24h formats); RLS policy tests; a few end-to-end tests for the host flow and the viewer flow (Playwright).
- Write a clear **README** (setup, env vars, deploy to Vercel, Supabase setup, how to add a host, how to rebrand) and a short **Admin user guide** in Arabic and English.

---

## 10. Phased delivery (do them in order, confirm each runs before the next)

**Phase 1 — Web MVP:** auth and roles, channels and categories, program CRUD with time ordering and overlap detection, "on now" logic and override, viewer Home/Schedule/Search, Arabic RTL + English, seed data, deploy-ready.
**Phase 2 — Productivity and polish:** quick-add parser, bulk tools, templates/recurring, draft/publish, EPG grid, favorites, reminders, announcements, realtime, PWA/offline.
**Phase 3 — Sellable layer:** white-label settings, analytics, sponsor slots, public API/ICS/widget, audit log, license flag, demo mode, docs.
**Phase 4 — APK:** Capacitor Android project, app icon/splash from branding, push notifications (FCM), local reminders, back-button handling, safe areas, release signing steps, GitHub Actions build for a signed APK/AAB, and a Play Store checklist.

At the end of each phase: list what was built, how to run it, what to test, and known limitations.

---

## 11. Hard rules

- Schedule information only. No streaming, no stream links, no video player.
- Viewers can never write data. Hosts can only touch what they are assigned. Enforce in the database.
- Arabic RTL must look perfect, not just flipped.
- Keep all secrets in environment variables. Never hard-code keys.
- If something in this brief is ambiguous, choose the simplest option that keeps the app sellable, and note the decision in the README.

Start now with the plan and Phase 1.

The visual design is the Stitch design in section 0b and Appendix A.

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


---
# APPENDIX B: STITCH SCREENS (visual source of truth)


## Appendix B: Stitch screen "On Now, Light, Arabic RTL" (file-612fb1e2.html)

Reference HTML. Rebuild as components. Overrides in section 0b apply (44 channels, STRONG HD N names, no News).

```html
<!DOCTYPE html><html lang="ar" dir="rtl"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>On Now — Light (Arabic RTL)</title>
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <script id="tailwind-config">/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'brand-red': '#E50914',
        'light-primary': '#B8000B',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#E50914',
        'light-on-primary-container': '#FFF7F6',
        'light-secondary': '#545F73',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#D5E0F8',
        'light-on-secondary-container': '#586377',
        'light-tertiary': '#7F4F00',
        'light-on-tertiary': '#FFFFFF',
        'light-tertiary-container': '#A06500',
        'light-on-tertiary-container': '#FFF7F1',
        'light-error': '#B91A24',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD7',
        'light-on-error-container': '#930013',
        'light-background': '#F8F9FF',
        'light-on-background': '#0B1C30',
        'light-surface': '#F8F9FF',
        'light-surface-dim': '#CBDBF5',
        'light-surface-bright': '#F8F9FF',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#EFF4FF',
        'light-surface-container': '#E5EEFF',
        'light-surface-container-high': '#DCE9FF',
        'light-surface-container-highest': '#D3E4FE',
        'light-on-surface': '#0B1C30',
        'light-surface-variant': '#D3E4FE',
        'light-on-surface-variant': '#38485D',
        'light-outline': '#68788F',
        'light-outline-variant': '#B7C8E1',
        'light-inverse-surface': '#213145',
        'light-inverse-on-surface': '#EAF1FF',
        'light-inverse-primary': '#FFB4AA',
        'light-sports': '#006E2D',
        'light-on-sports': '#FFFFFF',
        'light-sports-container': '#7FFC97',
        'light-on-sports-container': '#002109',
        'light-movies': '#861FDD',
        'light-on-movies': '#FFFFFF',
        'light-movies-container': '#F0DBFF',
        'light-on-movies-container': '#2C0051',
        'light-series': '#0053DB',
        'light-on-series': '#FFFFFF',
        'light-series-container': '#DBE1FF',
        'light-on-series-container': '#00174B',
        'light-kids': '#855300',
        'light-on-kids': '#FFFFFF',
        'light-kids-container': '#FFDDB8',
        'light-on-kids-container': '#2A1700',
        'light-news': '#006591',
        'light-on-news': '#FFFFFF',
        'light-news-container': '#C9E6FF',
        'light-on-news-container': '#001E2F',
        'light-success': '#006E2F',
        'light-on-success': '#FFFFFF',
        'light-success-container': '#6BFF8F',
        'light-on-success-container': '#002109',
        'light-warning': '#855300',
        'light-on-warning': '#FFFFFF',
        'light-warning-container': '#FFDDB8',
        'light-on-warning-container': '#2A1700',
        'light-live': '#BE0036',
        'light-on-live': '#FFFFFF',
        'light-live-container': '#FFDADA',
        'light-on-live-container': '#40000C',
        'dark-primary': '#FFB4AA',
        'dark-on-primary': '#690003',
        'dark-primary-container': '#E50914',
        'dark-on-primary-container': '#FFF7F6',
        'dark-secondary': '#BCC7DE',
        'dark-on-secondary': '#263143',
        'dark-secondary-container': '#3E495D',
        'dark-on-secondary-container': '#AEB9D0',
        'dark-tertiary': '#FFB95F',
        'dark-on-tertiary': '#472A00',
        'dark-tertiary-container': '#A06500',
        'dark-on-tertiary-container': '#FFF7F1',
        'dark-error': '#FFB3AD',
        'dark-on-error': '#68000A',
        'dark-error-container': '#930013',
        'dark-on-error-container': '#FFDAD7',
        'dark-background': '#031427',
        'dark-on-background': '#D3E4FE',
        'dark-surface': '#031427',
        'dark-surface-dim': '#031427',
        'dark-surface-bright': '#2A3A4F',
        'dark-surface-container-lowest': '#000F21',
        'dark-surface-container-low': '#0B1C30',
        'dark-surface-container': '#102034',
        'dark-surface-container-high': '#1B2B3F',
        'dark-surface-container-highest': '#26364A',
        'dark-on-surface': '#D3E4FE',
        'dark-surface-variant': '#38485D',
        'dark-on-surface-variant': '#B7C8E1',
        'dark-outline': '#8292AA',
        'dark-outline-variant': '#38485D',
        'dark-inverse-surface': '#D3E4FE',
        'dark-inverse-on-surface': '#213145',
        'dark-inverse-primary': '#C0000C',
        'dark-sports': '#62DF7D',
        'dark-on-sports': '#003914',
        'dark-sports-container': '#005320',
        'dark-on-sports-container': '#7FFC97',
        'dark-movies': '#DDB8FF',
        'dark-on-movies': '#490080',
        'dark-movies-container': '#6800B4',
        'dark-on-movies-container': '#F0DBFF',
        'dark-series': '#B4C5FF',
        'dark-on-series': '#002A78',
        'dark-series-container': '#003EA8',
        'dark-on-series-container': '#DBE1FF',
        'dark-kids': '#FFB95F',
        'dark-on-kids': '#472A00',
        'dark-kids-container': '#653E00',
        'dark-on-kids-container': '#FFDDB8',
        'dark-news': '#89CEFF',
        'dark-on-news': '#00344D',
        'dark-news-container': '#004C6E',
        'dark-on-news-container': '#C9E6FF',
        'dark-success': '#4AE176',
        'dark-on-success': '#003915',
        'dark-success-container': '#005321',
        'dark-on-success-container': '#6BFF8F',
        'dark-warning': '#FFB95F',
        'dark-on-warning': '#472A00',
        'dark-warning-container': '#653E00',
        'dark-on-warning-container': '#FFDDB8',
        'dark-live': '#FFB3B5',
        'dark-on-live': '#680019',
        'dark-live-container': '#920027',
        'dark-on-live-container': '#FFDADA',
      },
      borderRadius: {
        'sm': '8px',
        'DEFAULT': '12px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '12px',
        'gutter-lg': '16px',
        'gutter-xl': '24px',
        'section': '32px',
        'page-margin': '16px',
      },
      fontFamily: {
        'display': ['"Cairo"', 'sans-serif'],
        'title': ['"Cairo"', 'sans-serif'],
        'body': ['"Cairo"', 'sans-serif'],
        'label': ['"Cairo"', 'sans-serif'],
        'caption': ['"Cairo"', 'sans-serif'],
        'en': ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '800' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '700' }],
        'body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '700' }],
        'caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '600' }],
        'en-display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '800' }],
        'en-title-lg': ['20px', { lineHeight: '28px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'en-body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'en-caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '600' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '240ms',
        'surface-exit': '160ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
</script>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&amp;family=Inter:wght@500;600;700;800&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=block" rel="stylesheet">
  <style>.material-symbols-outlined { display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle; }</style>
</head>
<body class="bg-light-background text-light-on-background font-body">
  <div class="min-h-[884px] flex flex-col pb-24" data-stitch-vh="min-h-[884px]===min-h-screen">
    <!-- Top App Bar -->
    <header class="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-4 py-3 flex items-center justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-md bg-brand-red flex items-center justify-center shrink-0">
          <svg width="20" height="20" viewBox="0 0 44 44" fill="none" aria-hidden="true">
            <rect x="6" y="10" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
            <rect x="6" y="19.5" width="22" height="5" rx="2.5" fill="#FFFFFF"></rect>
            <rect x="6" y="29" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
          </svg>
        </div>
        <div>
          <h1 class="font-title text-title-lg text-light-on-surface leading-tight" data-design-text-token="title-lg">يُعرض الآن</h1>
        </div>
      </div>
      <span class="px-3 py-1 rounded-full bg-light-live-container text-light-on-live-container font-caption text-caption-sm inline-flex items-center gap-1.5">
        <span class="w-2 h-2 rounded-full bg-brand-red" aria-hidden="true"></span>
        <span class="tabular-nums" data-design-text-token="caption-sm">9:35 م • 40 قناة</span>
      </span>
    </header>

    <!-- Channel Cards List -->
    <main class="flex-1 p-4 flex flex-col gap-3">
      <!-- Card 1: Strong Sport 1 -->
      <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="rounded-lg bg-light-surface-container-lowest border border-brand-red/50 p-4 flex flex-col gap-3 shadow-[0_0_14px_rgba(229,9,20,0.12)]">
        <header class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-md bg-light-sports-container text-light-on-sports-container font-en font-bold text-title-lg tabular-nums flex items-center justify-center">01</div>
            <div>
              <h2 data-design-text-token="label-lg" class="font-label text-label-lg text-light-on-surface">ستروج سبورت 1</h2>
              <p data-design-text-token="caption-sm" class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums">9:00 م - 11:00 م</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-light-live-container text-light-on-live-container font-caption text-caption-sm inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-brand-red" aria-hidden="true"></span>
            <span data-design-text-token="caption-sm">مباشر</span>
          </span>
        </header>
        <div>
          <p data-design-text-token="title-lg" class="font-title text-title-lg text-light-on-surface">الأهلي ضد الزمالك</p>
          <div class="w-full h-1.5 rounded-full bg-light-surface-container mt-2 overflow-hidden">
            <div class="h-full w-3/5 rounded-full bg-brand-red"></div>
          </div>
        </div>
        <div class="pt-2 border-t border-light-outline-variant flex items-center justify-between">
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-light-on-surface-variant">التالي: الاستوديو التحليلي</span>
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums">11:00 م</span>
        </div>
      </article>

      <!-- Card 2: Strong Sport 2 -->
      <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3">
        <header class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-md bg-light-sports-container text-light-on-sports-container font-en font-bold text-title-lg tabular-nums flex items-center justify-center">02</div>
            <div>
              <h2 data-design-text-token="label-lg" class="font-label text-label-lg text-light-on-surface">ستروج سبورت 2</h2>
              <p data-design-text-token="caption-sm" class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums">9:15 م - 11:15 م</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-light-live-container text-light-on-live-container font-caption text-caption-sm inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-brand-red" aria-hidden="true"></span>
            <span data-design-text-token="caption-sm">مباشر</span>
          </span>
        </header>
        <div>
          <p data-design-text-token="title-lg" class="font-title text-title-lg text-light-on-surface">دوري أبطال أوروبا: ريال مدريد ضد سيتي</p>
          <div class="w-full h-1.5 rounded-full bg-light-surface-container mt-2 overflow-hidden">
            <div class="h-full w-1/3 rounded-full bg-brand-red"></div>
          </div>
        </div>
        <div class="pt-2 border-t border-light-outline-variant flex items-center justify-between">
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-light-on-surface-variant">التالي: ملخص الأهداف</span>
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums">11:15 م</span>
        </div>
      </article>

      <!-- Card 3: Strong Movies -->
      <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3">
        <header class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-md bg-light-movies-container text-light-on-movies-container font-en font-bold text-title-lg tabular-nums flex items-center justify-center">03</div>
            <div>
              <h2 data-design-text-token="label-lg" class="font-label text-label-lg text-light-on-surface">ستروج أفلام</h2>
              <p data-design-text-token="caption-sm" class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums">9:00 م - 11:00 م</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-light-movies-container text-light-on-movies-container font-caption text-caption-sm" data-design-text-token="caption-sm">أفلام</span>
        </header>
        <div>
          <p data-design-text-token="title-lg" class="font-title text-title-lg text-light-on-surface">ليلة في القاهرة</p>
          <div class="w-full h-1.5 rounded-full bg-light-surface-container mt-2 overflow-hidden">
            <div class="h-full w-1/2 rounded-full bg-light-movies"></div>
          </div>
        </div>
        <div class="pt-2 border-t border-light-outline-variant flex items-center justify-between">
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-light-on-surface-variant">التالي: الطريق إلى الشمال</span>
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums">11:00 م</span>
        </div>
      </article>

      <!-- Card 4: Strong News -->
      <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 flex flex-col gap-3">
        <header class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-md bg-light-news-container text-light-on-news-container font-en font-bold text-title-lg tabular-nums flex items-center justify-center">08</div>
            <div>
              <h2 data-design-text-token="label-lg" class="font-label text-label-lg text-light-on-surface">ستروج الإخبارية</h2>
              <p data-design-text-token="caption-sm" class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums">9:30 م - 10:00 م</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-light-live-container text-light-on-live-container font-caption text-caption-sm inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-brand-red" aria-hidden="true"></span>
            <span data-design-text-token="caption-sm">مباشر</span>
          </span>
        </header>
        <div>
          <p data-design-text-token="title-lg" class="font-title text-title-lg text-light-on-surface">نشرة أخبار التاسعة والنصف</p>
          <div class="w-full h-1.5 rounded-full bg-light-surface-container mt-2 overflow-hidden">
            <div class="h-full w-1/4 rounded-full bg-brand-red"></div>
          </div>
        </div>
        <div class="pt-2 border-t border-light-outline-variant flex items-center justify-between">
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-light-on-surface-variant">التالي: حصاد اليوم الاقتصادي</span>
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums">10:00 م</span>
        </div>
      </article>
    </main>

    <!-- Bottom Navigation -->
    <nav aria-label="التنقل الرئيسي" class="fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-2 py-1.5 grid grid-cols-5 items-center">
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">calendar_view_day</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">الدليل</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-primary">
        <span class="material-symbols-outlined text-[22px]" style="font-variation-settings: &#39;FILL&#39; 1;" aria-hidden="true">sensors</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">الآن</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">favorite</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">المفضلة</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">search</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">بحث</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">settings</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">الإعدادات</span>
      </button>
    </nav>
  </div>


</body></html>
```


## Appendix B: Stitch screen "EPG Guide, Dark, English LTR" (file-8562fd92.html)

Reference HTML. Rebuild as components. Overrides in section 0b apply (44 channels, STRONG HD N names, no News).

```html
<!DOCTYPE html><html lang="en" dir="ltr" class="dark"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>EPG Guide — Dark (English LTR)</title>
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <script id="tailwind-config">/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'brand-red': '#E50914',
        'light-primary': '#B8000B',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#E50914',
        'light-on-primary-container': '#FFF7F6',
        'light-secondary': '#545F73',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#D5E0F8',
        'light-on-secondary-container': '#586377',
        'light-tertiary': '#7F4F00',
        'light-on-tertiary': '#FFFFFF',
        'light-tertiary-container': '#A06500',
        'light-on-tertiary-container': '#FFF7F1',
        'light-error': '#B91A24',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD7',
        'light-on-error-container': '#930013',
        'light-background': '#F8F9FF',
        'light-on-background': '#0B1C30',
        'light-surface': '#F8F9FF',
        'light-surface-dim': '#CBDBF5',
        'light-surface-bright': '#F8F9FF',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#EFF4FF',
        'light-surface-container': '#E5EEFF',
        'light-surface-container-high': '#DCE9FF',
        'light-surface-container-highest': '#D3E4FE',
        'light-on-surface': '#0B1C30',
        'light-surface-variant': '#D3E4FE',
        'light-on-surface-variant': '#38485D',
        'light-outline': '#68788F',
        'light-outline-variant': '#B7C8E1',
        'light-inverse-surface': '#213145',
        'light-inverse-on-surface': '#EAF1FF',
        'light-inverse-primary': '#FFB4AA',
        'light-sports': '#006E2D',
        'light-on-sports': '#FFFFFF',
        'light-sports-container': '#7FFC97',
        'light-on-sports-container': '#002109',
        'light-movies': '#861FDD',
        'light-on-movies': '#FFFFFF',
        'light-movies-container': '#F0DBFF',
        'light-on-movies-container': '#2C0051',
        'light-series': '#0053DB',
        'light-on-series': '#FFFFFF',
        'light-series-container': '#DBE1FF',
        'light-on-series-container': '#00174B',
        'light-kids': '#855300',
        'light-on-kids': '#FFFFFF',
        'light-kids-container': '#FFDDB8',
        'light-on-kids-container': '#2A1700',
        'light-news': '#006591',
        'light-on-news': '#FFFFFF',
        'light-news-container': '#C9E6FF',
        'light-on-news-container': '#001E2F',
        'light-success': '#006E2F',
        'light-on-success': '#FFFFFF',
        'light-success-container': '#6BFF8F',
        'light-on-success-container': '#002109',
        'light-warning': '#855300',
        'light-on-warning': '#FFFFFF',
        'light-warning-container': '#FFDDB8',
        'light-on-warning-container': '#2A1700',
        'light-live': '#BE0036',
        'light-on-live': '#FFFFFF',
        'light-live-container': '#FFDADA',
        'light-on-live-container': '#40000C',
        'dark-primary': '#FFB4AA',
        'dark-on-primary': '#690003',
        'dark-primary-container': '#E50914',
        'dark-on-primary-container': '#FFF7F6',
        'dark-secondary': '#BCC7DE',
        'dark-on-secondary': '#263143',
        'dark-secondary-container': '#3E495D',
        'dark-on-secondary-container': '#AEB9D0',
        'dark-tertiary': '#FFB95F',
        'dark-on-tertiary': '#472A00',
        'dark-tertiary-container': '#A06500',
        'dark-on-tertiary-container': '#FFF7F1',
        'dark-error': '#FFB3AD',
        'dark-on-error': '#68000A',
        'dark-error-container': '#930013',
        'dark-on-error-container': '#FFDAD7',
        'dark-background': '#031427',
        'dark-on-background': '#D3E4FE',
        'dark-surface': '#031427',
        'dark-surface-dim': '#031427',
        'dark-surface-bright': '#2A3A4F',
        'dark-surface-container-lowest': '#000F21',
        'dark-surface-container-low': '#0B1C30',
        'dark-surface-container': '#102034',
        'dark-surface-container-high': '#1B2B3F',
        'dark-surface-container-highest': '#26364A',
        'dark-on-surface': '#D3E4FE',
        'dark-surface-variant': '#38485D',
        'dark-on-surface-variant': '#B7C8E1',
        'dark-outline': '#8292AA',
        'dark-outline-variant': '#38485D',
        'dark-inverse-surface': '#D3E4FE',
        'dark-inverse-on-surface': '#213145',
        'dark-inverse-primary': '#C0000C',
        'dark-sports': '#62DF7D',
        'dark-on-sports': '#003914',
        'dark-sports-container': '#005320',
        'dark-on-sports-container': '#7FFC97',
        'dark-movies': '#DDB8FF',
        'dark-on-movies': '#490080',
        'dark-movies-container': '#6800B4',
        'dark-on-movies-container': '#F0DBFF',
        'dark-series': '#B4C5FF',
        'dark-on-series': '#002A78',
        'dark-series-container': '#003EA8',
        'dark-on-series-container': '#DBE1FF',
        'dark-kids': '#FFB95F',
        'dark-on-kids': '#472A00',
        'dark-kids-container': '#653E00',
        'dark-on-kids-container': '#FFDDB8',
        'dark-news': '#89CEFF',
        'dark-on-news': '#00344D',
        'dark-news-container': '#004C6E',
        'dark-on-news-container': '#C9E6FF',
        'dark-success': '#4AE176',
        'dark-on-success': '#003915',
        'dark-success-container': '#005321',
        'dark-on-success-container': '#6BFF8F',
        'dark-warning': '#FFB95F',
        'dark-on-warning': '#472A00',
        'dark-warning-container': '#653E00',
        'dark-on-warning-container': '#FFDDB8',
        'dark-live': '#FFB3B5',
        'dark-on-live': '#680019',
        'dark-live-container': '#920027',
        'dark-on-live-container': '#FFDADA',
      },
      borderRadius: {
        'sm': '8px',
        'DEFAULT': '12px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '12px',
        'gutter-lg': '16px',
        'gutter-xl': '24px',
        'section': '32px',
        'page-margin': '16px',
      },
      fontFamily: {
        'display': ['"Cairo"', 'sans-serif'],
        'title': ['"Cairo"', 'sans-serif'],
        'body': ['"Cairo"', 'sans-serif'],
        'label': ['"Cairo"', 'sans-serif'],
        'caption': ['"Cairo"', 'sans-serif'],
        'en': ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '800' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '700' }],
        'body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '700' }],
        'caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '600' }],
        'en-display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '800' }],
        'en-title-lg': ['20px', { lineHeight: '28px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'en-body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'en-caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '600' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '240ms',
        'surface-exit': '160ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
</script>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&amp;family=Inter:wght@500;600;700;800&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=block" rel="stylesheet">
  <style>.material-symbols-outlined { display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle; }</style>
</head>
<body class="bg-dark-background text-dark-on-background font-en">
  <div class="min-h-[884px] flex flex-col pb-24" data-stitch-vh="min-h-[884px]===min-h-screen">
    <!-- Top App Bar -->
    <header class="sticky top-0 z-30 bg-dark-surface border-b border-dark-outline-variant px-4 pt-3 pb-3 flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-md bg-brand-red flex items-center justify-center shrink-0">
            <svg width="20" height="20" viewBox="0 0 44 44" fill="none" aria-hidden="true">
              <rect x="6" y="10" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
              <rect x="6" y="19.5" width="22" height="5" rx="2.5" fill="#FFFFFF"></rect>
              <rect x="6" y="29" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
            </svg>
          </div>
          <h1 class="font-en text-en-title-lg text-dark-on-surface leading-tight min-w-0 truncate" data-design-text-token="en-title-lg">TV Guide</h1>
        </div>
        <!-- Day Picker -->
        <div class="flex items-center gap-1 bg-dark-surface-container rounded-full p-1 border border-dark-outline-variant">
          <button type="button" class="min-h-[36px] px-3 rounded-full bg-dark-primary-container text-dark-on-primary-container font-en text-en-caption-sm" data-design-text-token="en-caption-sm">Today</button>
          <button type="button" class="min-h-[36px] px-3 rounded-full text-dark-on-surface-variant font-en text-en-caption-sm" data-design-text-token="en-caption-sm">Tomorrow</button>
          <button type="button" class="min-h-[36px] px-3 rounded-full text-dark-on-surface-variant font-en text-en-caption-sm" data-design-text-token="en-caption-sm">Sat</button>
        </div>
      </div>

      <!-- Announcement Banner -->
      <div role="region" aria-label="Announcement" data-component-id="banner-info" data-component-type="banner" data-component-variant="info" class="w-full rounded-lg bg-dark-live-container text-dark-on-live-container border border-brand-red/30 px-3.5 py-2.5 flex items-center gap-2.5">
        <span class="material-symbols-outlined text-[20px] text-brand-red shrink-0" aria-hidden="true">campaign</span>
        <p data-design-text-token="en-caption-sm" class="font-en text-en-caption-sm">Final Match tonight at 9:00 PM on Channel 03</p>
      </div>

      <!-- Category Filter Chips -->
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        <button type="button" class="min-h-[44px] px-4 rounded-full bg-dark-primary-container text-dark-on-primary-container font-en text-en-caption-sm shrink-0 inline-flex items-center" data-design-text-token="en-caption-sm">All</button>
        <button type="button" class="min-h-[44px] px-4 rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-en text-en-caption-sm shrink-0 inline-flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-dark-sports" aria-hidden="true"></span>
          <span data-design-text-token="en-caption-sm">Sports</span>
        </button>
        <button type="button" class="min-h-[44px] px-4 rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-en text-en-caption-sm shrink-0 inline-flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-dark-movies" aria-hidden="true"></span>
          <span data-design-text-token="en-caption-sm">Movies</span>
        </button>
        <button type="button" class="min-h-[44px] px-4 rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-en text-en-caption-sm shrink-0 inline-flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-dark-series" aria-hidden="true"></span>
          <span data-design-text-token="en-caption-sm">Series</span>
        </button>
        <button type="button" class="min-h-[44px] px-4 rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-en text-en-caption-sm shrink-0 inline-flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-dark-kids" aria-hidden="true"></span>
          <span data-design-text-token="en-caption-sm">Kids</span>
        </button>
      </div>
    </header>

    <!-- EPG Timeline Grid -->
    <main class="flex-1 flex flex-col relative overflow-hidden">
      <!-- Sticky Time Axis -->
      <div class="grid grid-cols-[88px_1fr] bg-dark-surface-container-low border-b border-dark-outline-variant sticky top-0 z-20">
        <div class="px-3 py-2.5 flex items-center justify-center border-r border-dark-outline-variant">
          <span class="font-en text-en-caption-sm text-dark-on-surface-variant" data-design-text-token="en-caption-sm">Channel</span>
        </div>
        <div class="grid grid-cols-3 items-center px-3 py-2.5">
          <span class="font-en text-en-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="en-caption-sm">8:00 PM</span>
          <span class="font-en text-en-caption-sm text-dark-primary tabular-nums text-center" data-design-text-token="en-caption-sm">NOW 9:35 PM</span>
          <span class="font-en text-en-caption-sm text-dark-on-surface-variant tabular-nums text-end" data-design-text-token="en-caption-sm">11:00 PM</span>
        </div>
      </div>

      <!-- Vertical Now Line -->
      <div class="absolute top-10 bottom-0 left-[58%] w-0.5 bg-brand-red z-10 shadow-[0_0_12px_rgba(229,9,20,0.85)] pointer-events-none">
        <div class="w-2.5 h-2.5 rounded-full bg-brand-red -translate-x-[4px] -translate-y-1"></div>
      </div>

      <!-- Channel Rows -->
      <div class="flex flex-col divide-y divide-dark-outline-variant">
        <!-- Row 1 -->
        <div class="grid grid-cols-[88px_1fr] min-h-[84px]">
          <div class="bg-dark-surface-container-low border-r border-dark-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center">
            <div class="w-10 h-10 rounded-md bg-dark-sports-container text-dark-on-sports-container font-en font-bold text-label-lg tabular-nums flex items-center justify-center">01</div>
            <span class="font-en text-en-caption-sm text-dark-on-surface leading-tight" data-design-text-token="en-caption-sm">Strong Sport 1</span>
          </div>
          <div class="p-2 flex items-stretch gap-2 overflow-hidden">
            <div class="w-24 shrink-0 rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant/40 p-2.5 flex flex-col justify-between">
              <p class="font-en text-en-caption-sm text-dark-on-surface-variant truncate" data-design-text-token="en-caption-sm">Highlights</p>
              <span class="font-en text-en-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="en-caption-sm">8:00 PM</span>
            </div>
            <div class="flex-1 rounded-md bg-dark-surface-container-high border border-brand-red/60 p-2.5 flex flex-col justify-between shadow-[0_0_16px_rgba(229,9,20,0.22)] relative overflow-hidden">
              <div class="flex items-center justify-between gap-2">
                <p class="font-en font-bold text-en-caption-sm text-dark-on-surface truncate" data-design-text-token="en-caption-sm">Al Ahly vs Zamalek</p>
                <span class="px-2 py-0.5 rounded-full bg-dark-live-container text-dark-on-live-container font-en text-en-caption-sm shrink-0">LIVE</span>
              </div>
              <span class="font-en text-en-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="en-caption-sm">9:00 PM - 11:00 PM</span>
              <div class="absolute bottom-0 inset-x-0 h-1 bg-dark-surface-container-highest">
                <div class="h-full w-3/5 bg-brand-red"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Row 2 -->
        <div class="grid grid-cols-[88px_1fr] min-h-[84px]">
          <div class="bg-dark-surface-container-low border-r border-dark-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center">
            <div class="w-10 h-10 rounded-md bg-dark-sports-container text-dark-on-sports-container font-en font-bold text-label-lg tabular-nums flex items-center justify-center">02</div>
            <span class="font-en text-en-caption-sm text-dark-on-surface leading-tight" data-design-text-token="en-caption-sm">Strong Sport 2</span>
          </div>
          <div class="p-2 flex items-stretch gap-2 overflow-hidden">
            <div class="w-24 shrink-0 rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant/40 p-2.5 flex flex-col justify-between">
              <p class="font-en text-en-caption-sm text-dark-on-surface-variant truncate" data-design-text-token="en-caption-sm">Sports Desk</p>
              <span class="font-en text-en-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="en-caption-sm">8:00 PM</span>
            </div>
            <div class="flex-1 rounded-md bg-dark-surface-container-high border border-brand-red/60 p-2.5 flex flex-col justify-between shadow-[0_0_16px_rgba(229,9,20,0.18)] relative overflow-hidden">
              <div class="flex items-center justify-between gap-2">
                <p class="font-en font-bold text-en-caption-sm text-dark-on-surface truncate" data-design-text-token="en-caption-sm">UEFA Champions League</p>
                <span class="px-2 py-0.5 rounded-full bg-dark-live-container text-dark-on-live-container font-en text-en-caption-sm shrink-0">LIVE</span>
              </div>
              <span class="font-en text-en-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="en-caption-sm">9:15 PM - 11:15 PM</span>
              <div class="absolute bottom-0 inset-x-0 h-1 bg-dark-surface-container-highest">
                <div class="h-full w-1/3 bg-brand-red"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Row 3 -->
        <div class="grid grid-cols-[88px_1fr] min-h-[84px]">
          <div class="bg-dark-surface-container-low border-r border-dark-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center">
            <div class="w-10 h-10 rounded-md bg-dark-movies-container text-dark-on-movies-container font-en font-bold text-label-lg tabular-nums flex items-center justify-center">03</div>
            <span class="font-en text-en-caption-sm text-dark-on-surface leading-tight" data-design-text-token="en-caption-sm">Strong Movies</span>
          </div>
          <div class="p-2 flex items-stretch gap-2 overflow-hidden">
            <div class="w-24 shrink-0 rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant/40 p-2.5 flex flex-col justify-between">
              <p class="font-en text-en-caption-sm text-dark-on-surface-variant truncate" data-design-text-token="en-caption-sm">Midnight Run</p>
              <span class="font-en text-en-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="en-caption-sm">7:30 PM</span>
            </div>
            <div class="flex-1 rounded-md bg-dark-surface-container-high border border-dark-outline-variant p-2.5 flex flex-col justify-between relative overflow-hidden">
              <div class="flex items-center justify-between gap-2">
                <p class="font-en font-bold text-en-caption-sm text-dark-on-surface truncate" data-design-text-token="en-caption-sm">Night in Cairo</p>
                <span class="font-en text-en-caption-sm text-dark-movies shrink-0" data-design-text-token="en-caption-sm">Movies</span>
              </div>
              <span class="font-en text-en-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="en-caption-sm">9:00 PM - 11:00 PM</span>
              <div class="absolute bottom-0 inset-x-0 h-1 bg-dark-surface-container-highest">
                <div class="h-full w-1/2 bg-dark-movies"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Bottom Navigation -->
    <nav aria-label="Main navigation" class="fixed bottom-0 inset-x-0 z-30 bg-dark-surface-container-low border-t border-dark-outline-variant px-2 py-1.5 grid grid-cols-5 items-center">
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-primary">
        <span class="material-symbols-outlined text-[22px]" style="font-variation-settings: &#39;FILL&#39; 1;" aria-hidden="true">calendar_view_day</span>
        <span class="font-en text-en-caption-sm" data-design-text-token="en-caption-sm">Guide</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">sensors</span>
        <span class="font-en text-en-caption-sm" data-design-text-token="en-caption-sm">Now</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">favorite</span>
        <span class="font-en text-en-caption-sm" data-design-text-token="en-caption-sm">Favorites</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">search</span>
        <span class="font-en text-en-caption-sm" data-design-text-token="en-caption-sm">Search</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">settings</span>
        <span class="font-en text-en-caption-sm" data-design-text-token="en-caption-sm">Settings</span>
      </button>
    </nav>
  </div>


</body></html>
```


## Appendix B: Stitch screen "Program Details, Light, Arabic RTL" (file-e59fd373.html)

Reference HTML. Rebuild as components. Overrides in section 0b apply (44 channels, STRONG HD N names, no News).

```html
<!DOCTYPE html><html lang="ar" dir="rtl"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Program Details — Light (Arabic RTL)</title>
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <script id="tailwind-config">/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'brand-red': '#E50914',
        'light-primary': '#B8000B',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#E50914',
        'light-on-primary-container': '#FFF7F6',
        'light-secondary': '#545F73',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#D5E0F8',
        'light-on-secondary-container': '#586377',
        'light-tertiary': '#7F4F00',
        'light-on-tertiary': '#FFFFFF',
        'light-tertiary-container': '#A06500',
        'light-on-tertiary-container': '#FFF7F1',
        'light-error': '#B91A24',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD7',
        'light-on-error-container': '#930013',
        'light-background': '#F8F9FF',
        'light-on-background': '#0B1C30',
        'light-surface': '#F8F9FF',
        'light-surface-dim': '#CBDBF5',
        'light-surface-bright': '#F8F9FF',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#EFF4FF',
        'light-surface-container': '#E5EEFF',
        'light-surface-container-high': '#DCE9FF',
        'light-surface-container-highest': '#D3E4FE',
        'light-on-surface': '#0B1C30',
        'light-surface-variant': '#D3E4FE',
        'light-on-surface-variant': '#38485D',
        'light-outline': '#68788F',
        'light-outline-variant': '#B7C8E1',
        'light-inverse-surface': '#213145',
        'light-inverse-on-surface': '#EAF1FF',
        'light-inverse-primary': '#FFB4AA',
        'light-sports': '#006E2D',
        'light-on-sports': '#FFFFFF',
        'light-sports-container': '#7FFC97',
        'light-on-sports-container': '#002109',
        'light-movies': '#861FDD',
        'light-on-movies': '#FFFFFF',
        'light-movies-container': '#F0DBFF',
        'light-on-movies-container': '#2C0051',
        'light-series': '#0053DB',
        'light-on-series': '#FFFFFF',
        'light-series-container': '#DBE1FF',
        'light-on-series-container': '#00174B',
        'light-kids': '#855300',
        'light-on-kids': '#FFFFFF',
        'light-kids-container': '#FFDDB8',
        'light-on-kids-container': '#2A1700',
        'light-news': '#006591',
        'light-on-news': '#FFFFFF',
        'light-news-container': '#C9E6FF',
        'light-on-news-container': '#001E2F',
        'light-success': '#006E2F',
        'light-on-success': '#FFFFFF',
        'light-success-container': '#6BFF8F',
        'light-on-success-container': '#002109',
        'light-warning': '#855300',
        'light-on-warning': '#FFFFFF',
        'light-warning-container': '#FFDDB8',
        'light-on-warning-container': '#2A1700',
        'light-live': '#BE0036',
        'light-on-live': '#FFFFFF',
        'light-live-container': '#FFDADA',
        'light-on-live-container': '#40000C',
        'dark-primary': '#FFB4AA',
        'dark-on-primary': '#690003',
        'dark-primary-container': '#E50914',
        'dark-on-primary-container': '#FFF7F6',
        'dark-secondary': '#BCC7DE',
        'dark-on-secondary': '#263143',
        'dark-secondary-container': '#3E495D',
        'dark-on-secondary-container': '#AEB9D0',
        'dark-tertiary': '#FFB95F',
        'dark-on-tertiary': '#472A00',
        'dark-tertiary-container': '#A06500',
        'dark-on-tertiary-container': '#FFF7F1',
        'dark-error': '#FFB3AD',
        'dark-on-error': '#68000A',
        'dark-error-container': '#930013',
        'dark-on-error-container': '#FFDAD7',
        'dark-background': '#031427',
        'dark-on-background': '#D3E4FE',
        'dark-surface': '#031427',
        'dark-surface-dim': '#031427',
        'dark-surface-bright': '#2A3A4F',
        'dark-surface-container-lowest': '#000F21',
        'dark-surface-container-low': '#0B1C30',
        'dark-surface-container': '#102034',
        'dark-surface-container-high': '#1B2B3F',
        'dark-surface-container-highest': '#26364A',
        'dark-on-surface': '#D3E4FE',
        'dark-surface-variant': '#38485D',
        'dark-on-surface-variant': '#B7C8E1',
        'dark-outline': '#8292AA',
        'dark-outline-variant': '#38485D',
        'dark-inverse-surface': '#D3E4FE',
        'dark-inverse-on-surface': '#213145',
        'dark-inverse-primary': '#C0000C',
        'dark-sports': '#62DF7D',
        'dark-on-sports': '#003914',
        'dark-sports-container': '#005320',
        'dark-on-sports-container': '#7FFC97',
        'dark-movies': '#DDB8FF',
        'dark-on-movies': '#490080',
        'dark-movies-container': '#6800B4',
        'dark-on-movies-container': '#F0DBFF',
        'dark-series': '#B4C5FF',
        'dark-on-series': '#002A78',
        'dark-series-container': '#003EA8',
        'dark-on-series-container': '#DBE1FF',
        'dark-kids': '#FFB95F',
        'dark-on-kids': '#472A00',
        'dark-kids-container': '#653E00',
        'dark-on-kids-container': '#FFDDB8',
        'dark-news': '#89CEFF',
        'dark-on-news': '#00344D',
        'dark-news-container': '#004C6E',
        'dark-on-news-container': '#C9E6FF',
        'dark-success': '#4AE176',
        'dark-on-success': '#003915',
        'dark-success-container': '#005321',
        'dark-on-success-container': '#6BFF8F',
        'dark-warning': '#FFB95F',
        'dark-on-warning': '#472A00',
        'dark-warning-container': '#653E00',
        'dark-on-warning-container': '#FFDDB8',
        'dark-live': '#FFB3B5',
        'dark-on-live': '#680019',
        'dark-live-container': '#920027',
        'dark-on-live-container': '#FFDADA',
      },
      borderRadius: {
        'sm': '8px',
        'DEFAULT': '12px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '12px',
        'gutter-lg': '16px',
        'gutter-xl': '24px',
        'section': '32px',
        'page-margin': '16px',
      },
      fontFamily: {
        'display': ['"Cairo"', 'sans-serif'],
        'title': ['"Cairo"', 'sans-serif'],
        'body': ['"Cairo"', 'sans-serif'],
        'label': ['"Cairo"', 'sans-serif'],
        'caption': ['"Cairo"', 'sans-serif'],
        'en': ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '800' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '700' }],
        'body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '700' }],
        'caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '600' }],
        'en-display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '800' }],
        'en-title-lg': ['20px', { lineHeight: '28px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'en-body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'en-caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '600' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '240ms',
        'surface-exit': '160ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
</script>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&amp;family=Inter:wght@500;600;700;800&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=block" rel="stylesheet">
  <style>.material-symbols-outlined { display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle; }</style>
</head>
<body class="bg-light-background text-light-on-background font-body">
  <div class="min-h-[884px] flex flex-col justify-end relative bg-light-surface-dim" data-stitch-vh="min-h-[884px]===min-h-screen">
    <!-- Dimmed EPG Backdrop -->
    <div class="absolute inset-0 p-4 opacity-35 pointer-events-none flex flex-col gap-3">
      <div class="h-12 rounded-md bg-light-surface-container-lowest"></div>
      <div class="h-20 rounded-md bg-light-surface-container-lowest"></div>
      <div class="h-20 rounded-md bg-light-surface-container-lowest"></div>
    </div>

    <!-- Bottom Sheet -->
    <section aria-label="تفاصيل البرنامج" class="relative z-20 rounded-t-xl bg-light-surface-container-lowest border-t border-light-outline-variant p-5 pb-8 flex flex-col gap-5 shadow-[0_-12px_32px_rgba(11,28,48,0.14)]">
      <!-- Drag Handle -->
      <div class="w-12 h-1.5 rounded-full bg-light-outline-variant mx-auto"></div>

      <!-- Channel & Close Header -->
      <header class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-md bg-light-sports-container text-light-on-sports-container font-en font-bold text-title-lg tabular-nums flex items-center justify-center">01</div>
          <div>
            <span class="font-label text-label-lg text-light-on-surface block" data-design-text-token="label-lg">ستروج سبورت 1</span>
            <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums" data-design-text-token="caption-sm">القناة رقم 01</span>
          </div>
        </div>
        <button data-component-id="button-icon" data-component-type="button" data-component-variant="icon" type="button" aria-label="إغلاق" class="min-w-[44px] min-h-[44px] rounded-full bg-light-surface-container text-light-on-surface inline-flex items-center justify-center">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
        </button>
      </header>

      <!-- Title & LIVE Status -->
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-1 rounded-full bg-light-live-container text-light-on-live-container font-caption text-caption-sm inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-brand-red" aria-hidden="true"></span>
            <span data-design-text-token="caption-sm">يُعرض الآن</span>
          </span>
          <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums" data-design-text-token="caption-sm">9:00 م - 11:00 م (ساعتان)</span>
        </div>
        <h1 class="font-display text-display-lg text-light-on-surface text-balance" data-design-text-token="display-lg">الأهلي ضد الزمالك</h1>
      </div>

      <!-- Progress Bar -->
      <div class="flex flex-col gap-1.5">
        <div class="w-full h-2 rounded-full bg-light-surface-container overflow-hidden">
          <div class="h-full w-3/5 rounded-full bg-brand-red"></div>
        </div>
        <div class="flex items-center justify-between font-caption text-caption-sm text-light-on-surface-variant tabular-nums">
          <span data-design-text-token="caption-sm">مضى 35 دقيقة</span>
          <span data-design-text-token="caption-sm">متبقي 85 دقيقة</span>
        </div>
      </div>

      <!-- Description -->
      <p class="font-body text-body-md text-light-on-surface-variant text-pretty" data-design-text-token="body-md">
        قمة الدوري المصري الممتاز في مواجهة حاسمة على صدارة الترتيب، مع تغطية تحليلية شاملة قبل وبعد صافرة النهاية.
      </p>

      <!-- Tags -->
      <div class="flex flex-wrap items-center gap-2">
        <span class="px-3.5 py-1.5 rounded-full bg-light-sports-container text-light-on-sports-container font-caption text-caption-sm" data-design-text-token="caption-sm">رياضة</span>
        <span class="px-3.5 py-1.5 rounded-full bg-light-surface-container text-light-on-surface font-caption text-caption-sm" data-design-text-token="caption-sm">كرة قدم</span>
        <span class="px-3.5 py-1.5 rounded-full bg-light-surface-container text-light-on-surface font-caption text-caption-sm" data-design-text-token="caption-sm">HD</span>
      </div>

      <!-- Actions (NO Play Button) -->
      <footer class="grid grid-cols-3 gap-2.5 pt-2 border-t border-light-outline-variant">
        <button data-component-id="button-with-icon" data-component-type="button" data-component-variant="with-icon" type="button" class="min-h-[48px] px-3 rounded-md bg-light-primary text-light-on-primary font-label text-label-lg inline-flex items-center justify-center gap-1.5">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">notifications_active</span>
          <span data-design-text-token="label-lg">ذكّرني</span>
        </button>
        <button data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary" type="button" class="min-h-[48px] px-3 rounded-md bg-light-surface-container text-light-on-surface border border-light-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-1.5">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">favorite</span>
          <span data-design-text-token="label-lg">المفضلة</span>
        </button>
        <button data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary" type="button" class="min-h-[48px] px-3 rounded-md bg-light-surface-container text-light-on-surface border border-light-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-1.5">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">share</span>
          <span data-design-text-token="label-lg">مشاركة</span>
        </button>
      </footer>
    </section>
  </div>


</body></html>
```


## Appendix B: Stitch screen "Brand, App Icon and Palette card" (file-53293842.html)

Reference HTML. Rebuild as components. Overrides in section 0b apply (44 channels, STRONG HD N names, no News).

```html
<!DOCTYPE html><html lang="ar" dir="rtl" class="dark"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Strong — Brand, App Icon &amp; Palette Card</title>
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <script id="tailwind-config">/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'brand-red': '#E50914',
        'light-primary': '#B8000B',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#E50914',
        'light-on-primary-container': '#FFF7F6',
        'light-secondary': '#545F73',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#D5E0F8',
        'light-on-secondary-container': '#586377',
        'light-tertiary': '#7F4F00',
        'light-on-tertiary': '#FFFFFF',
        'light-tertiary-container': '#A06500',
        'light-on-tertiary-container': '#FFF7F1',
        'light-error': '#B91A24',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD7',
        'light-on-error-container': '#930013',
        'light-background': '#F8F9FF',
        'light-on-background': '#0B1C30',
        'light-surface': '#F8F9FF',
        'light-surface-dim': '#CBDBF5',
        'light-surface-bright': '#F8F9FF',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#EFF4FF',
        'light-surface-container': '#E5EEFF',
        'light-surface-container-high': '#DCE9FF',
        'light-surface-container-highest': '#D3E4FE',
        'light-on-surface': '#0B1C30',
        'light-surface-variant': '#D3E4FE',
        'light-on-surface-variant': '#38485D',
        'light-outline': '#68788F',
        'light-outline-variant': '#B7C8E1',
        'light-inverse-surface': '#213145',
        'light-inverse-on-surface': '#EAF1FF',
        'light-inverse-primary': '#FFB4AA',
        'light-sports': '#006E2D',
        'light-on-sports': '#FFFFFF',
        'light-sports-container': '#7FFC97',
        'light-on-sports-container': '#002109',
        'light-movies': '#861FDD',
        'light-on-movies': '#FFFFFF',
        'light-movies-container': '#F0DBFF',
        'light-on-movies-container': '#2C0051',
        'light-series': '#0053DB',
        'light-on-series': '#FFFFFF',
        'light-series-container': '#DBE1FF',
        'light-on-series-container': '#00174B',
        'light-kids': '#855300',
        'light-on-kids': '#FFFFFF',
        'light-kids-container': '#FFDDB8',
        'light-on-kids-container': '#2A1700',
        'light-news': '#006591',
        'light-on-news': '#FFFFFF',
        'light-news-container': '#C9E6FF',
        'light-on-news-container': '#001E2F',
        'light-success': '#006E2F',
        'light-on-success': '#FFFFFF',
        'light-success-container': '#6BFF8F',
        'light-on-success-container': '#002109',
        'light-warning': '#855300',
        'light-on-warning': '#FFFFFF',
        'light-warning-container': '#FFDDB8',
        'light-on-warning-container': '#2A1700',
        'light-live': '#BE0036',
        'light-on-live': '#FFFFFF',
        'light-live-container': '#FFDADA',
        'light-on-live-container': '#40000C',
        'dark-primary': '#FFB4AA',
        'dark-on-primary': '#690003',
        'dark-primary-container': '#E50914',
        'dark-on-primary-container': '#FFF7F6',
        'dark-secondary': '#BCC7DE',
        'dark-on-secondary': '#263143',
        'dark-secondary-container': '#3E495D',
        'dark-on-secondary-container': '#AEB9D0',
        'dark-tertiary': '#FFB95F',
        'dark-on-tertiary': '#472A00',
        'dark-tertiary-container': '#A06500',
        'dark-on-tertiary-container': '#FFF7F1',
        'dark-error': '#FFB3AD',
        'dark-on-error': '#68000A',
        'dark-error-container': '#930013',
        'dark-on-error-container': '#FFDAD7',
        'dark-background': '#031427',
        'dark-on-background': '#D3E4FE',
        'dark-surface': '#031427',
        'dark-surface-dim': '#031427',
        'dark-surface-bright': '#2A3A4F',
        'dark-surface-container-lowest': '#000F21',
        'dark-surface-container-low': '#0B1C30',
        'dark-surface-container': '#102034',
        'dark-surface-container-high': '#1B2B3F',
        'dark-surface-container-highest': '#26364A',
        'dark-on-surface': '#D3E4FE',
        'dark-surface-variant': '#38485D',
        'dark-on-surface-variant': '#B7C8E1',
        'dark-outline': '#8292AA',
        'dark-outline-variant': '#38485D',
        'dark-inverse-surface': '#D3E4FE',
        'dark-inverse-on-surface': '#213145',
        'dark-inverse-primary': '#C0000C',
        'dark-sports': '#62DF7D',
        'dark-on-sports': '#003914',
        'dark-sports-container': '#005320',
        'dark-on-sports-container': '#7FFC97',
        'dark-movies': '#DDB8FF',
        'dark-on-movies': '#490080',
        'dark-movies-container': '#6800B4',
        'dark-on-movies-container': '#F0DBFF',
        'dark-series': '#B4C5FF',
        'dark-on-series': '#002A78',
        'dark-series-container': '#003EA8',
        'dark-on-series-container': '#DBE1FF',
        'dark-kids': '#FFB95F',
        'dark-on-kids': '#472A00',
        'dark-kids-container': '#653E00',
        'dark-on-kids-container': '#FFDDB8',
        'dark-news': '#89CEFF',
        'dark-on-news': '#00344D',
        'dark-news-container': '#004C6E',
        'dark-on-news-container': '#C9E6FF',
        'dark-success': '#4AE176',
        'dark-on-success': '#003915',
        'dark-success-container': '#005321',
        'dark-on-success-container': '#6BFF8F',
        'dark-warning': '#FFB95F',
        'dark-on-warning': '#472A00',
        'dark-warning-container': '#653E00',
        'dark-on-warning-container': '#FFDDB8',
        'dark-live': '#FFB3B5',
        'dark-on-live': '#680019',
        'dark-live-container': '#920027',
        'dark-on-live-container': '#FFDADA',
      },
      borderRadius: {
        'sm': '8px',
        'DEFAULT': '12px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '12px',
        'gutter-lg': '16px',
        'gutter-xl': '24px',
        'section': '32px',
        'page-margin': '16px',
      },
      fontFamily: {
        'display': ['"Cairo"', 'sans-serif'],
        'title': ['"Cairo"', 'sans-serif'],
        'body': ['"Cairo"', 'sans-serif'],
        'label': ['"Cairo"', 'sans-serif'],
        'caption': ['"Cairo"', 'sans-serif'],
        'en': ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '800' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '700' }],
        'body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '700' }],
        'caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '600' }],
        'en-display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '800' }],
        'en-title-lg': ['20px', { lineHeight: '28px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'en-body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'en-caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '600' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '240ms',
        'surface-exit': '160ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
</script>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&amp;family=Inter:wght@500;600;700;800&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=block" rel="stylesheet">
  <style>.material-symbols-outlined { display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle; }</style>
</head>
<body class="bg-dark-surface text-dark-on-surface font-body p-8">
  <div class="max-w-4xl mx-auto flex flex-col gap-6">
    <!-- Header: App Icon + Wordmark -->
    <section class="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-wrap items-center justify-between gap-6">
      <div class="flex items-center gap-5">
        <!-- App Icon -->
        <div class="w-20 h-20 rounded-xl bg-brand-red flex items-center justify-center shadow-[0_0_24px_rgba(229,9,20,0.45)] shrink-0">
          <svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-label="Strong App Icon">
            <rect x="6" y="10" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
            <rect x="6" y="19.5" width="22" height="5" rx="2.5" fill="#FFFFFF"></rect>
            <rect x="6" y="29" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
            <circle cx="35" cy="22" r="3" fill="#FFDAD5"></circle>
          </svg>
        </div>
        <!-- Wordmark Placeholder -->
        <div class="flex flex-col gap-1">
          <div class="flex items-center gap-3">
            <span class="font-display text-display-lg text-dark-on-surface tracking-tight" data-design-text-token="display-lg">ستروج</span>
            <span class="font-en font-extrabold text-title-lg tracking-wider text-brand-red" data-design-text-token="en-title-lg">STRONG</span>
          </div>
          <p class="font-caption text-caption-sm text-dark-on-surface-variant" data-design-text-token="caption-sm">أيقونة التطبيق والشعار النصي — دليل البرامج التلفزيوني (EPG)</p>
        </div>
      </div>
      <div class="px-3.5 py-2 rounded-full bg-dark-surface-container-high border border-dark-outline-variant flex items-center gap-2">
        <span class="material-symbols-outlined text-[18px] text-dark-primary" aria-hidden="true">tv_guide</span>
        <span class="font-caption text-caption-sm text-dark-on-surface" data-design-text-token="caption-sm">40 قناة • بدون بث فيديو</span>
      </div>
    </section>

    <!-- Color Palette Card -->
    <section class="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-6 flex flex-col gap-5">
      <div class="flex items-center justify-between">
        <h2 class="font-title text-title-lg text-dark-on-surface" data-design-text-token="title-lg">بطاقة الألوان (Color Tokens)</h2>
        <span class="font-en text-en-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="en-caption-sm">WCAG AA Verified</span>
      </div>

      <!-- Brand & Surface Tokens -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="rounded-md bg-dark-surface-container p-3 border border-dark-outline-variant flex flex-col gap-2">
          <div class="h-10 rounded-sm bg-brand-red"></div>
          <span class="font-en text-en-caption-sm text-dark-on-surface" data-design-text-token="en-caption-sm">Primary / Brand</span>
          <span class="font-en text-en-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="en-caption-sm">#E50914</span>
        </div>
        <div class="rounded-md bg-dark-surface-container p-3 border border-dark-outline-variant flex flex-col gap-2">
          <div class="h-10 rounded-sm bg-dark-live-container border border-brand-red/40"></div>
          <span class="font-en text-en-caption-sm text-dark-on-surface" data-design-text-token="en-caption-sm">LIVE Accent</span>
          <span class="font-en text-en-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="en-caption-sm">#920027 / #FF2D55</span>
        </div>
        <div class="rounded-md bg-dark-surface-container p-3 border border-dark-outline-variant flex flex-col gap-2">
          <div class="h-10 rounded-sm bg-dark-background border border-dark-outline-variant"></div>
          <span class="font-en text-en-caption-sm text-dark-on-surface" data-design-text-token="en-caption-sm">BG / Surface Dark</span>
          <span class="font-en text-en-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="en-caption-sm">#031427 / #102034</span>
        </div>
        <div class="rounded-md bg-dark-surface-container p-3 border border-dark-outline-variant flex flex-col gap-2">
          <div class="h-10 rounded-sm bg-light-surface border border-light-outline-variant"></div>
          <span class="font-en text-en-caption-sm text-dark-on-surface" data-design-text-token="en-caption-sm">BG / Surface Light</span>
          <span class="font-en text-en-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="en-caption-sm">#F8F9FF / #FFFFFF</span>
        </div>
      </div>

      <!-- Category Chip Colors -->
      <div class="flex flex-col gap-2.5 pt-2 border-t border-dark-outline-variant">
        <span class="font-label text-label-lg text-dark-on-surface-variant" data-design-text-token="label-lg">ألوان تصنيفات القنوات (Category Chips)</span>
        <div class="flex flex-wrap gap-2.5">
          <span class="px-3.5 py-1.5 rounded-full bg-dark-sports-container text-dark-on-sports-container font-label text-label-lg inline-flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-dark-sports"></span>
            <span data-design-text-token="label-lg">رياضة (Sports)</span>
          </span>
          <span class="px-3.5 py-1.5 rounded-full bg-dark-movies-container text-dark-on-movies-container font-label text-label-lg inline-flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-dark-movies"></span>
            <span data-design-text-token="label-lg">أفلام (Movies)</span>
          </span>
          <span class="px-3.5 py-1.5 rounded-full bg-dark-series-container text-dark-on-series-container font-label text-label-lg inline-flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-dark-series"></span>
            <span data-design-text-token="label-lg">مسلسلات (Series)</span>
          </span>
          <span class="px-3.5 py-1.5 rounded-full bg-dark-kids-container text-dark-on-kids-container font-label text-label-lg inline-flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-dark-kids"></span>
            <span data-design-text-token="label-lg">أطفال (Kids)</span>
          </span>
          <span class="px-3.5 py-1.5 rounded-full bg-dark-news-container text-dark-on-news-container font-label text-label-lg inline-flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-dark-news"></span>
            <span data-design-text-token="label-lg">أخبار (News)</span>
          </span>
        </div>
      </div>
    </section>
  </div>


</body></html>
```


## Appendix B: Stitch screen "EPG Guide — Dark (Arabic RTL)" (file-9110b72f.html)

Reference HTML. Rebuild as components. Overrides in section 0b apply (44 channels, STRONG HD N names, no News).

```html
<!DOCTYPE html><html lang="ar" dir="rtl" class="dark"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>EPG Guide — Dark (Arabic RTL)</title>
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <script id="tailwind-config">/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'brand-red': '#E50914',
        'light-primary': '#B8000B',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#E50914',
        'light-on-primary-container': '#FFF7F6',
        'light-secondary': '#545F73',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#D5E0F8',
        'light-on-secondary-container': '#586377',
        'light-tertiary': '#7F4F00',
        'light-on-tertiary': '#FFFFFF',
        'light-tertiary-container': '#A06500',
        'light-on-tertiary-container': '#FFF7F1',
        'light-error': '#B91A24',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD7',
        'light-on-error-container': '#930013',
        'light-background': '#F8F9FF',
        'light-on-background': '#0B1C30',
        'light-surface': '#F8F9FF',
        'light-surface-dim': '#CBDBF5',
        'light-surface-bright': '#F8F9FF',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#EFF4FF',
        'light-surface-container': '#E5EEFF',
        'light-surface-container-high': '#DCE9FF',
        'light-surface-container-highest': '#D3E4FE',
        'light-on-surface': '#0B1C30',
        'light-surface-variant': '#D3E4FE',
        'light-on-surface-variant': '#38485D',
        'light-outline': '#68788F',
        'light-outline-variant': '#B7C8E1',
        'light-inverse-surface': '#213145',
        'light-inverse-on-surface': '#EAF1FF',
        'light-inverse-primary': '#FFB4AA',
        'light-sports': '#006E2D',
        'light-on-sports': '#FFFFFF',
        'light-sports-container': '#7FFC97',
        'light-on-sports-container': '#002109',
        'light-movies': '#861FDD',
        'light-on-movies': '#FFFFFF',
        'light-movies-container': '#F0DBFF',
        'light-on-movies-container': '#2C0051',
        'light-series': '#0053DB',
        'light-on-series': '#FFFFFF',
        'light-series-container': '#DBE1FF',
        'light-on-series-container': '#00174B',
        'light-kids': '#855300',
        'light-on-kids': '#FFFFFF',
        'light-kids-container': '#FFDDB8',
        'light-on-kids-container': '#2A1700',
        'light-news': '#006591',
        'light-on-news': '#FFFFFF',
        'light-news-container': '#C9E6FF',
        'light-on-news-container': '#001E2F',
        'light-success': '#006E2F',
        'light-on-success': '#FFFFFF',
        'light-success-container': '#6BFF8F',
        'light-on-success-container': '#002109',
        'light-warning': '#855300',
        'light-on-warning': '#FFFFFF',
        'light-warning-container': '#FFDDB8',
        'light-on-warning-container': '#2A1700',
        'light-live': '#BE0036',
        'light-on-live': '#FFFFFF',
        'light-live-container': '#FFDADA',
        'light-on-live-container': '#40000C',
        'dark-primary': '#FFB4AA',
        'dark-on-primary': '#690003',
        'dark-primary-container': '#E50914',
        'dark-on-primary-container': '#FFF7F6',
        'dark-secondary': '#BCC7DE',
        'dark-on-secondary': '#263143',
        'dark-secondary-container': '#3E495D',
        'dark-on-secondary-container': '#AEB9D0',
        'dark-tertiary': '#FFB95F',
        'dark-on-tertiary': '#472A00',
        'dark-tertiary-container': '#A06500',
        'dark-on-tertiary-container': '#FFF7F1',
        'dark-error': '#FFB3AD',
        'dark-on-error': '#68000A',
        'dark-error-container': '#930013',
        'dark-on-error-container': '#FFDAD7',
        'dark-background': '#031427',
        'dark-on-background': '#D3E4FE',
        'dark-surface': '#031427',
        'dark-surface-dim': '#031427',
        'dark-surface-bright': '#2A3A4F',
        'dark-surface-container-lowest': '#000F21',
        'dark-surface-container-low': '#0B1C30',
        'dark-surface-container': '#102034',
        'dark-surface-container-high': '#1B2B3F',
        'dark-surface-container-highest': '#26364A',
        'dark-on-surface': '#D3E4FE',
        'dark-surface-variant': '#38485D',
        'dark-on-surface-variant': '#B7C8E1',
        'dark-outline': '#8292AA',
        'dark-outline-variant': '#38485D',
        'dark-inverse-surface': '#D3E4FE',
        'dark-inverse-on-surface': '#213145',
        'dark-inverse-primary': '#C0000C',
        'dark-sports': '#62DF7D',
        'dark-on-sports': '#003914',
        'dark-sports-container': '#005320',
        'dark-on-sports-container': '#7FFC97',
        'dark-movies': '#DDB8FF',
        'dark-on-movies': '#490080',
        'dark-movies-container': '#6800B4',
        'dark-on-movies-container': '#F0DBFF',
        'dark-series': '#B4C5FF',
        'dark-on-series': '#002A78',
        'dark-series-container': '#003EA8',
        'dark-on-series-container': '#DBE1FF',
        'dark-kids': '#FFB95F',
        'dark-on-kids': '#472A00',
        'dark-kids-container': '#653E00',
        'dark-on-kids-container': '#FFDDB8',
        'dark-news': '#89CEFF',
        'dark-on-news': '#00344D',
        'dark-news-container': '#004C6E',
        'dark-on-news-container': '#C9E6FF',
        'dark-success': '#4AE176',
        'dark-on-success': '#003915',
        'dark-success-container': '#005321',
        'dark-on-success-container': '#6BFF8F',
        'dark-warning': '#FFB95F',
        'dark-on-warning': '#472A00',
        'dark-warning-container': '#653E00',
        'dark-on-warning-container': '#FFDDB8',
        'dark-live': '#FFB3B5',
        'dark-on-live': '#680019',
        'dark-live-container': '#920027',
        'dark-on-live-container': '#FFDADA',
      },
      borderRadius: {
        'sm': '8px',
        'DEFAULT': '12px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '12px',
        'gutter-lg': '16px',
        'gutter-xl': '24px',
        'section': '32px',
        'page-margin': '16px',
      },
      fontFamily: {
        'display': ['"Cairo"', 'sans-serif'],
        'title': ['"Cairo"', 'sans-serif'],
        'body': ['"Cairo"', 'sans-serif'],
        'label': ['"Cairo"', 'sans-serif'],
        'caption': ['"Cairo"', 'sans-serif'],
        'en': ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '800' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '700' }],
        'body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '700' }],
        'caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '600' }],
        'en-display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '800' }],
        'en-title-lg': ['20px', { lineHeight: '28px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'en-body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'en-caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '600' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '240ms',
        'surface-exit': '160ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
</script>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&amp;family=Inter:wght@500;600;700;800&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=block" rel="stylesheet">
  <style>.material-symbols-outlined { display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle; }</style>
</head>
<body class="bg-dark-background text-dark-on-background font-body">
  <div class="min-h-[884px] flex flex-col pb-24" data-stitch-vh="min-h-[884px]===min-h-screen">
    <!-- Top App Bar -->
    <header class="sticky top-0 z-30 bg-dark-surface border-b border-dark-outline-variant px-4 pt-3 pb-3 flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-md bg-brand-red flex items-center justify-center shrink-0">
            <svg width="20" height="20" viewBox="0 0 44 44" fill="none" aria-hidden="true">
              <rect x="6" y="10" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
              <rect x="6" y="19.5" width="22" height="5" rx="2.5" fill="#FFFFFF"></rect>
              <rect x="6" y="29" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
            </svg>
          </div>
          <div>
            <h1 class="font-title text-title-lg text-dark-on-surface leading-tight" data-design-text-token="title-lg">دليل البرامج</h1>
          </div>
        </div>
        <!-- Day Picker -->
        <div class="flex items-center gap-1.5 bg-dark-surface-container rounded-full p-1 border border-dark-outline-variant">
          <button type="button" class="min-h-[36px] px-3 rounded-full bg-dark-primary-container text-dark-on-primary-container font-caption text-caption-sm" data-design-text-token="caption-sm">اليوم</button>
          <button type="button" class="min-h-[36px] px-3 rounded-full text-dark-on-surface-variant font-caption text-caption-sm" data-design-text-token="caption-sm">غداً</button>
          <button type="button" class="min-h-[36px] px-3 rounded-full text-dark-on-surface-variant font-caption text-caption-sm" data-design-text-token="caption-sm">السبت</button>
        </div>
      </div>

      <!-- Announcement Banner -->
      <!-- COMPONENT: banner-info -->
      <div role="region" aria-label="إعلان مهم" data-component-id="banner-info" data-component-type="banner" data-component-variant="info" class="w-full rounded-lg bg-dark-live-container text-dark-on-live-container border border-brand-red/30 px-3.5 py-2.5 flex items-center gap-2.5">
        <span class="material-symbols-outlined text-[20px] text-brand-red shrink-0" aria-hidden="true">campaign</span>
        <p data-design-text-token="caption-sm" class="font-caption text-caption-sm">المباراة النهائية الليلة الساعة 9:00 م على القناة 3</p>
      </div>

      <!-- Category Filter Chips -->
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        <button data-component-id="chip-action" data-component-type="chip" data-component-variant="filter" aria-pressed="true" type="button" class="min-h-[44px] px-4 rounded-full bg-dark-primary-container text-dark-on-primary-container font-label text-label-lg shrink-0 inline-flex items-center">
          <span data-design-text-token="label-lg">الكل</span>
        </button>
        <button data-component-id="chip-sports" data-component-type="chip" data-component-variant="filter" aria-pressed="false" type="button" class="min-h-[44px] px-4 rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-label text-label-lg shrink-0 inline-flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-dark-sports" aria-hidden="true"></span>
          <span data-design-text-token="label-lg">رياضة</span>
        </button>
        <button data-component-id="chip-movies" data-component-type="chip" data-component-variant="filter" aria-pressed="false" type="button" class="min-h-[44px] px-4 rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-label text-label-lg shrink-0 inline-flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-dark-movies" aria-hidden="true"></span>
          <span data-design-text-token="label-lg">أفلام</span>
        </button>
        <button data-component-id="chip-series" data-component-type="chip" data-component-variant="filter" aria-pressed="false" type="button" class="min-h-[44px] px-4 rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-label text-label-lg shrink-0 inline-flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-dark-series" aria-hidden="true"></span>
          <span data-design-text-token="label-lg">مسلسلات</span>
        </button>
        <button data-component-id="chip-kids" data-component-type="chip" data-component-variant="filter" aria-pressed="false" type="button" class="min-h-[44px] px-4 rounded-full bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-label text-label-lg shrink-0 inline-flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-dark-kids" aria-hidden="true"></span>
          <span data-design-text-token="label-lg">أطفال</span>
        </button>
      </div>
    </header>

    <!-- EPG Timeline Grid -->
    <main class="flex-1 flex flex-col relative overflow-hidden">
      <!-- Sticky Time Axis -->
      <div class="grid grid-cols-[88px_1fr] bg-dark-surface-container-low border-b border-dark-outline-variant sticky top-0 z-20">
        <div class="px-3 py-2.5 flex items-center justify-center border-l border-dark-outline-variant">
          <span class="font-caption text-caption-sm text-dark-on-surface-variant" data-design-text-token="caption-sm">القناة</span>
        </div>
        <div class="grid grid-cols-3 items-center px-3 py-2.5 relative">
          <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="caption-sm">8:00 م</span>
          <span class="font-caption text-caption-sm text-dark-primary tabular-nums text-center" data-design-text-token="caption-sm">الآن 9:35 م</span>
          <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums text-end" data-design-text-token="caption-sm">11:00 م</span>
        </div>
      </div>

      <!-- Vertical Now Line -->
      <div class="absolute top-10 bottom-0 left-[42%] w-0.5 bg-brand-red z-10 shadow-[0_0_12px_rgba(229,9,20,0.85)] pointer-events-none">
        <div class="w-2.5 h-2.5 rounded-full bg-brand-red -translate-x-[4px] -translate-y-1"></div>
      </div>

      <!-- Channel Rows -->
      <div class="flex flex-col divide-y divide-dark-outline-variant">
        <!-- Row 1: Strong Sport 1 (LIVE) -->
        <div class="grid grid-cols-[88px_1fr] min-h-[84px]">
          <div class="bg-dark-surface-container-low border-l border-dark-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center">
            <div class="w-10 h-10 rounded-md bg-dark-sports-container text-dark-on-sports-container font-en font-bold text-label-lg tabular-nums flex items-center justify-center">01</div>
            <span class="font-caption text-caption-sm text-dark-on-surface leading-tight" data-design-text-token="caption-sm">ستروج سبورت 1</span>
          </div>
          <div class="p-2 flex items-stretch gap-2 overflow-hidden">
            <!-- Finished (Dimmed) -->
            <div class="w-24 shrink-0 rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant/40 p-2.5 flex flex-col justify-between">
              <p class="font-caption text-caption-sm text-dark-on-surface-variant truncate" data-design-text-token="caption-sm">ملخص الجولة</p>
              <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="caption-sm">8:00 م</span>
            </div>
            <!-- LIVE Program -->
            <div class="flex-1 rounded-md bg-dark-surface-container-high border border-brand-red/60 p-2.5 flex flex-col justify-between shadow-[0_0_16px_rgba(229,9,20,0.22)] relative overflow-hidden">
              <div class="flex items-center justify-between gap-2">
                <p class="font-label text-label-lg text-dark-on-surface truncate" data-design-text-token="label-lg">الأهلي ضد الزمالك</p>
                <span class="px-2 py-0.5 rounded-full bg-dark-live-container text-dark-on-live-container font-caption text-caption-sm shrink-0 inline-flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-brand-red"></span>
                  <span data-design-text-token="caption-sm">مباشر</span>
                </span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="caption-sm">9:00 م - 11:00 م</span>
                <span class="font-caption text-caption-sm text-dark-sports" data-design-text-token="caption-sm">رياضة</span>
              </div>
              <div class="absolute bottom-0 inset-x-0 h-1 bg-dark-surface-container-highest">
                <div class="h-full w-3/5 bg-brand-red"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Row 2: Strong Sport 2 -->
        <div class="grid grid-cols-[88px_1fr] min-h-[84px]">
          <div class="bg-dark-surface-container-low border-l border-dark-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center">
            <div class="w-10 h-10 rounded-md bg-dark-sports-container text-dark-on-sports-container font-en font-bold text-label-lg tabular-nums flex items-center justify-center">02</div>
            <span class="font-caption text-caption-sm text-dark-on-surface leading-tight" data-design-text-token="caption-sm">ستروج سبورت 2</span>
          </div>
          <div class="p-2 flex items-stretch gap-2 overflow-hidden">
            <div class="w-24 shrink-0 rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant/40 p-2.5 flex flex-col justify-between">
              <p class="font-caption text-caption-sm text-dark-on-surface-variant truncate" data-design-text-token="caption-sm">أخبار الملاعب</p>
              <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="caption-sm">8:00 م</span>
            </div>
            <div class="flex-1 rounded-md bg-dark-surface-container-high border border-brand-red/60 p-2.5 flex flex-col justify-between shadow-[0_0_16px_rgba(229,9,20,0.18)] relative overflow-hidden">
              <div class="flex items-center justify-between gap-2">
                <p class="font-label text-label-lg text-dark-on-surface truncate" data-design-text-token="label-lg">دوري أبطال أوروبا</p>
                <span class="px-2 py-0.5 rounded-full bg-dark-live-container text-dark-on-live-container font-caption text-caption-sm shrink-0">مباشر</span>
              </div>
              <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="caption-sm">9:15 م - 11:15 م</span>
              <div class="absolute bottom-0 inset-x-0 h-1 bg-dark-surface-container-highest">
                <div class="h-full w-1/3 bg-brand-red"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Row 3: Strong Movies -->
        <div class="grid grid-cols-[88px_1fr] min-h-[84px]">
          <div class="bg-dark-surface-container-low border-l border-dark-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center">
            <div class="w-10 h-10 rounded-md bg-dark-movies-container text-dark-on-movies-container font-en font-bold text-label-lg tabular-nums flex items-center justify-center">03</div>
            <span class="font-caption text-caption-sm text-dark-on-surface leading-tight" data-design-text-token="caption-sm">ستروج أفلام</span>
          </div>
          <div class="p-2 flex items-stretch gap-2 overflow-hidden">
            <div class="w-24 shrink-0 rounded-md bg-dark-surface-container-lowest border border-dark-outline-variant/40 p-2.5 flex flex-col justify-between">
              <p class="font-caption text-caption-sm text-dark-on-surface-variant truncate" data-design-text-token="caption-sm">مطاردة منتصف الليل</p>
              <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="caption-sm">7:30 م</span>
            </div>
            <div class="flex-1 rounded-md bg-dark-surface-container-high border border-dark-outline-variant p-2.5 flex flex-col justify-between relative overflow-hidden">
              <div class="flex items-center justify-between gap-2">
                <p class="font-label text-label-lg text-dark-on-surface truncate" data-design-text-token="label-lg">ليلة في القاهرة</p>
                <span class="font-caption text-caption-sm text-dark-movies shrink-0" data-design-text-token="caption-sm">أفلام</span>
              </div>
              <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="caption-sm">9:00 م - 11:00 م</span>
              <div class="absolute bottom-0 inset-x-0 h-1 bg-dark-surface-container-highest">
                <div class="h-full w-1/2 bg-dark-movies"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Row 4: Strong Drama -->
        <div class="grid grid-cols-[88px_1fr] min-h-[84px]">
          <div class="bg-dark-surface-container-low border-l border-dark-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center">
            <div class="w-10 h-10 rounded-md bg-dark-series-container text-dark-on-series-container font-en font-bold text-label-lg tabular-nums flex items-center justify-center">04</div>
            <span class="font-caption text-caption-sm text-dark-on-surface leading-tight" data-design-text-token="caption-sm">ستروج دراما</span>
          </div>
          <div class="p-2 flex items-stretch gap-2 overflow-hidden">
            <div class="flex-1 rounded-md bg-dark-surface-container-high border border-dark-outline-variant p-2.5 flex flex-col justify-between">
              <div class="flex items-center justify-between gap-2">
                <p class="font-label text-label-lg text-dark-on-surface truncate" data-design-text-token="label-lg">حكاية شارع — ح١٤</p>
                <span class="font-caption text-caption-sm text-dark-series shrink-0" data-design-text-token="caption-sm">مسلسلات</span>
              </div>
              <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="caption-sm">9:00 م - 10:00 م</span>
            </div>
            <div class="w-28 shrink-0 rounded-md bg-dark-surface-container border border-dark-outline-variant p-2.5 flex flex-col justify-between">
              <p class="font-caption text-caption-sm text-dark-on-surface truncate" data-design-text-token="caption-sm">بيت العائلة</p>
              <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="caption-sm">10:00 م</span>
            </div>
          </div>
        </div>

        <!-- Row 5: Strong Kids -->
        <div class="grid grid-cols-[88px_1fr] min-h-[84px]">
          <div class="bg-dark-surface-container-low border-l border-dark-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center">
            <div class="w-10 h-10 rounded-md bg-dark-kids-container text-dark-on-kids-container font-en font-bold text-label-lg tabular-nums flex items-center justify-center">05</div>
            <span class="font-caption text-caption-sm text-dark-on-surface leading-tight" data-design-text-token="caption-sm">ستروج كيدز</span>
          </div>
          <div class="p-2 flex items-stretch gap-2 overflow-hidden">
            <div class="flex-1 rounded-md bg-dark-surface-container-high border border-dark-outline-variant p-2.5 flex flex-col justify-between">
              <div class="flex items-center justify-between gap-2">
                <p class="font-label text-label-lg text-dark-on-surface truncate" data-design-text-token="label-lg">مغامرات سيف</p>
                <span class="font-caption text-caption-sm text-dark-kids shrink-0" data-design-text-token="caption-sm">أطفال</span>
              </div>
              <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="caption-sm">9:00 م - 10:00 م</span>
            </div>
            <div class="w-28 shrink-0 rounded-md bg-dark-surface-container border border-dark-outline-variant p-2.5 flex flex-col justify-between">
              <p class="font-caption text-caption-sm text-dark-on-surface truncate" data-design-text-token="caption-sm">جزيرة الألوان</p>
              <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="caption-sm">10:00 م</span>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Bottom Navigation -->
    <nav aria-label="التنقل الرئيسي" class="fixed bottom-0 inset-x-0 z-30 bg-dark-surface-container-low border-t border-dark-outline-variant px-2 py-1.5 grid grid-cols-5 items-center">
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-primary">
        <span class="material-symbols-outlined text-[22px]" style="font-variation-settings: &#39;FILL&#39; 1;" aria-hidden="true">calendar_view_day</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">الدليل</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">sensors</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">الآن</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">favorite</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">المفضلة</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">search</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">بحث</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">settings</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">الإعدادات</span>
      </button>
    </nav>
  </div>


</body></html>
```


## Appendix B: Stitch screen "EPG Guide — Light (Arabic RTL)" (file-67a9767c.html)

Reference HTML. Rebuild as components. Overrides in section 0b apply (44 channels, STRONG HD N names, no News).

```html
<!DOCTYPE html><html lang="ar" dir="rtl"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>EPG Guide — Light (Arabic RTL)</title>
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <script id="tailwind-config">/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'brand-red': '#E50914',
        'light-primary': '#B8000B',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#E50914',
        'light-on-primary-container': '#FFF7F6',
        'light-secondary': '#545F73',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#D5E0F8',
        'light-on-secondary-container': '#586377',
        'light-tertiary': '#7F4F00',
        'light-on-tertiary': '#FFFFFF',
        'light-tertiary-container': '#A06500',
        'light-on-tertiary-container': '#FFF7F1',
        'light-error': '#B91A24',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD7',
        'light-on-error-container': '#930013',
        'light-background': '#F8F9FF',
        'light-on-background': '#0B1C30',
        'light-surface': '#F8F9FF',
        'light-surface-dim': '#CBDBF5',
        'light-surface-bright': '#F8F9FF',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#EFF4FF',
        'light-surface-container': '#E5EEFF',
        'light-surface-container-high': '#DCE9FF',
        'light-surface-container-highest': '#D3E4FE',
        'light-on-surface': '#0B1C30',
        'light-surface-variant': '#D3E4FE',
        'light-on-surface-variant': '#38485D',
        'light-outline': '#68788F',
        'light-outline-variant': '#B7C8E1',
        'light-inverse-surface': '#213145',
        'light-inverse-on-surface': '#EAF1FF',
        'light-inverse-primary': '#FFB4AA',
        'light-sports': '#006E2D',
        'light-on-sports': '#FFFFFF',
        'light-sports-container': '#7FFC97',
        'light-on-sports-container': '#002109',
        'light-movies': '#861FDD',
        'light-on-movies': '#FFFFFF',
        'light-movies-container': '#F0DBFF',
        'light-on-movies-container': '#2C0051',
        'light-series': '#0053DB',
        'light-on-series': '#FFFFFF',
        'light-series-container': '#DBE1FF',
        'light-on-series-container': '#00174B',
        'light-kids': '#855300',
        'light-on-kids': '#FFFFFF',
        'light-kids-container': '#FFDDB8',
        'light-on-kids-container': '#2A1700',
        'light-news': '#006591',
        'light-on-news': '#FFFFFF',
        'light-news-container': '#C9E6FF',
        'light-on-news-container': '#001E2F',
        'light-success': '#006E2F',
        'light-on-success': '#FFFFFF',
        'light-success-container': '#6BFF8F',
        'light-on-success-container': '#002109',
        'light-warning': '#855300',
        'light-on-warning': '#FFFFFF',
        'light-warning-container': '#FFDDB8',
        'light-on-warning-container': '#2A1700',
        'light-live': '#BE0036',
        'light-on-live': '#FFFFFF',
        'light-live-container': '#FFDADA',
        'light-on-live-container': '#40000C',
        'dark-primary': '#FFB4AA',
        'dark-on-primary': '#690003',
        'dark-primary-container': '#E50914',
        'dark-on-primary-container': '#FFF7F6',
        'dark-secondary': '#BCC7DE',
        'dark-on-secondary': '#263143',
        'dark-secondary-container': '#3E495D',
        'dark-on-secondary-container': '#AEB9D0',
        'dark-tertiary': '#FFB95F',
        'dark-on-tertiary': '#472A00',
        'dark-tertiary-container': '#A06500',
        'dark-on-tertiary-container': '#FFF7F1',
        'dark-error': '#FFB3AD',
        'dark-on-error': '#68000A',
        'dark-error-container': '#930013',
        'dark-on-error-container': '#FFDAD7',
        'dark-background': '#031427',
        'dark-on-background': '#D3E4FE',
        'dark-surface': '#031427',
        'dark-surface-dim': '#031427',
        'dark-surface-bright': '#2A3A4F',
        'dark-surface-container-lowest': '#000F21',
        'dark-surface-container-low': '#0B1C30',
        'dark-surface-container': '#102034',
        'dark-surface-container-high': '#1B2B3F',
        'dark-surface-container-highest': '#26364A',
        'dark-on-surface': '#D3E4FE',
        'dark-surface-variant': '#38485D',
        'dark-on-surface-variant': '#B7C8E1',
        'dark-outline': '#8292AA',
        'dark-outline-variant': '#38485D',
        'dark-inverse-surface': '#D3E4FE',
        'dark-inverse-on-surface': '#213145',
        'dark-inverse-primary': '#C0000C',
        'dark-sports': '#62DF7D',
        'dark-on-sports': '#003914',
        'dark-sports-container': '#005320',
        'dark-on-sports-container': '#7FFC97',
        'dark-movies': '#DDB8FF',
        'dark-on-movies': '#490080',
        'dark-movies-container': '#6800B4',
        'dark-on-movies-container': '#F0DBFF',
        'dark-series': '#B4C5FF',
        'dark-on-series': '#002A78',
        'dark-series-container': '#003EA8',
        'dark-on-series-container': '#DBE1FF',
        'dark-kids': '#FFB95F',
        'dark-on-kids': '#472A00',
        'dark-kids-container': '#653E00',
        'dark-on-kids-container': '#FFDDB8',
        'dark-news': '#89CEFF',
        'dark-on-news': '#00344D',
        'dark-news-container': '#004C6E',
        'dark-on-news-container': '#C9E6FF',
        'dark-success': '#4AE176',
        'dark-on-success': '#003915',
        'dark-success-container': '#005321',
        'dark-on-success-container': '#6BFF8F',
        'dark-warning': '#FFB95F',
        'dark-on-warning': '#472A00',
        'dark-warning-container': '#653E00',
        'dark-on-warning-container': '#FFDDB8',
        'dark-live': '#FFB3B5',
        'dark-on-live': '#680019',
        'dark-live-container': '#920027',
        'dark-on-live-container': '#FFDADA',
      },
      borderRadius: {
        'sm': '8px',
        'DEFAULT': '12px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '12px',
        'gutter-lg': '16px',
        'gutter-xl': '24px',
        'section': '32px',
        'page-margin': '16px',
      },
      fontFamily: {
        'display': ['"Cairo"', 'sans-serif'],
        'title': ['"Cairo"', 'sans-serif'],
        'body': ['"Cairo"', 'sans-serif'],
        'label': ['"Cairo"', 'sans-serif'],
        'caption': ['"Cairo"', 'sans-serif'],
        'en': ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '800' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '700' }],
        'body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '700' }],
        'caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '600' }],
        'en-display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '800' }],
        'en-title-lg': ['20px', { lineHeight: '28px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'en-body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'en-caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '600' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '240ms',
        'surface-exit': '160ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
</script>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&amp;family=Inter:wght@500;600;700;800&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=block" rel="stylesheet">
  <style>.material-symbols-outlined { display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle; }</style>
</head>
<body class="bg-light-background text-light-on-background font-body">
  <div class="min-h-[884px] flex flex-col pb-24" data-stitch-vh="min-h-[884px]===min-h-screen">
    <!-- Top App Bar -->
    <header class="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-4 pt-3 pb-3 flex flex-col gap-3">
      <div class="flex items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-md bg-brand-red flex items-center justify-center shrink-0">
            <svg width="20" height="20" viewBox="0 0 44 44" fill="none" aria-hidden="true">
              <rect x="6" y="10" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
              <rect x="6" y="19.5" width="22" height="5" rx="2.5" fill="#FFFFFF"></rect>
              <rect x="6" y="29" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
            </svg>
          </div>
          <div>
            <h1 class="font-title text-title-lg text-light-on-surface leading-tight" data-design-text-token="title-lg">دليل البرامج</h1>
          </div>
        </div>
        <!-- Day Picker -->
        <div class="flex items-center gap-1.5 bg-light-surface-container rounded-full p-1 border border-light-outline-variant">
          <button type="button" class="min-h-[36px] px-3 rounded-full bg-light-primary-container text-light-on-primary-container font-caption text-caption-sm" data-design-text-token="caption-sm">اليوم</button>
          <button type="button" class="min-h-[36px] px-3 rounded-full text-light-on-surface-variant font-caption text-caption-sm" data-design-text-token="caption-sm">غداً</button>
          <button type="button" class="min-h-[36px] px-3 rounded-full text-light-on-surface-variant font-caption text-caption-sm" data-design-text-token="caption-sm">السبت</button>
        </div>
      </div>

      <!-- Announcement Banner -->
      <!-- COMPONENT: banner-info -->
      <div role="region" aria-label="إعلان مهم" data-component-id="banner-info" data-component-type="banner" data-component-variant="info" class="w-full rounded-lg bg-light-live-container text-light-on-live-container border border-brand-red/30 px-3.5 py-2.5 flex items-center gap-2.5">
        <span class="material-symbols-outlined text-[20px] text-brand-red shrink-0" aria-hidden="true">campaign</span>
        <p data-design-text-token="caption-sm" class="font-caption text-caption-sm">المباراة النهائية الليلة الساعة 9:00 م على القناة 3</p>
      </div>

      <!-- Category Filter Chips -->
      <div class="flex items-center gap-2 overflow-x-auto pb-1">
        <button data-component-id="chip-action" data-component-type="chip" data-component-variant="filter" aria-pressed="true" type="button" class="min-h-[44px] px-4 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg shrink-0 inline-flex items-center">
          <span data-design-text-token="label-lg">الكل</span>
        </button>
        <button data-component-id="chip-sports" data-component-type="chip" data-component-variant="filter" aria-pressed="false" type="button" class="min-h-[44px] px-4 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg shrink-0 inline-flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-light-sports" aria-hidden="true"></span>
          <span data-design-text-token="label-lg">رياضة</span>
        </button>
        <button data-component-id="chip-movies" data-component-type="chip" data-component-variant="filter" aria-pressed="false" type="button" class="min-h-[44px] px-4 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg shrink-0 inline-flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-light-movies" aria-hidden="true"></span>
          <span data-design-text-token="label-lg">أفلام</span>
        </button>
        <button data-component-id="chip-series" data-component-type="chip" data-component-variant="filter" aria-pressed="false" type="button" class="min-h-[44px] px-4 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg shrink-0 inline-flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-light-series" aria-hidden="true"></span>
          <span data-design-text-token="label-lg">مسلسلات</span>
        </button>
        <button data-component-id="chip-kids" data-component-type="chip" data-component-variant="filter" aria-pressed="false" type="button" class="min-h-[44px] px-4 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-label text-label-lg shrink-0 inline-flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full bg-light-kids" aria-hidden="true"></span>
          <span data-design-text-token="label-lg">أطفال</span>
        </button>
      </div>
    </header>

    <!-- EPG Timeline Grid -->
    <main class="flex-1 flex flex-col relative overflow-hidden">
      <!-- Sticky Time Axis -->
      <div class="grid grid-cols-[88px_1fr] bg-light-surface-container-low border-b border-light-outline-variant sticky top-0 z-20">
        <div class="px-3 py-2.5 flex items-center justify-center border-l border-light-outline-variant">
          <span class="font-caption text-caption-sm text-light-on-surface-variant" data-design-text-token="caption-sm">القناة</span>
        </div>
        <div class="grid grid-cols-3 items-center px-3 py-2.5 relative">
          <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums" data-design-text-token="caption-sm">8:00 م</span>
          <span class="font-caption text-caption-sm text-light-primary tabular-nums text-center" data-design-text-token="caption-sm">الآن 9:35 م</span>
          <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums text-end" data-design-text-token="caption-sm">11:00 م</span>
        </div>
      </div>

      <!-- Vertical Now Line -->
      <div class="absolute top-10 bottom-0 left-[42%] w-0.5 bg-brand-red z-10 shadow-[0_0_12px_rgba(229,9,20,0.45)] pointer-events-none">
        <div class="w-2.5 h-2.5 rounded-full bg-brand-red -translate-x-[4px] -translate-y-1"></div>
      </div>

      <!-- Channel Rows -->
      <div class="flex flex-col divide-y divide-light-outline-variant">
        <!-- Row 1: Strong Sport 1 (LIVE) -->
        <div class="grid grid-cols-[88px_1fr] min-h-[84px]">
          <div class="bg-light-surface-container-low border-l border-light-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center">
            <div class="w-10 h-10 rounded-md bg-light-sports-container text-light-on-sports-container font-en font-bold text-label-lg tabular-nums flex items-center justify-center">01</div>
            <span class="font-caption text-caption-sm text-light-on-surface leading-tight" data-design-text-token="caption-sm">ستروج سبورت 1</span>
          </div>
          <div class="p-2 flex items-stretch gap-2 overflow-hidden">
            <div class="w-24 shrink-0 rounded-md bg-light-surface-container-high border border-light-outline-variant/60 p-2.5 flex flex-col justify-between">
              <p class="font-caption text-caption-sm text-light-on-surface-variant truncate" data-design-text-token="caption-sm">ملخص الجولة</p>
              <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums" data-design-text-token="caption-sm">8:00 م</span>
            </div>
            <div class="flex-1 rounded-md bg-light-surface-container-lowest border border-brand-red/60 p-2.5 flex flex-col justify-between shadow-[0_0_14px_rgba(229,9,20,0.14)] relative overflow-hidden">
              <div class="flex items-center justify-between gap-2">
                <p class="font-label text-label-lg text-light-on-surface truncate" data-design-text-token="label-lg">الأهلي ضد الزمالك</p>
                <span class="px-2 py-0.5 rounded-full bg-light-live-container text-light-on-live-container font-caption text-caption-sm shrink-0 inline-flex items-center gap-1">
                  <span class="w-1.5 h-1.5 rounded-full bg-brand-red"></span>
                  <span data-design-text-token="caption-sm">مباشر</span>
                </span>
              </div>
              <div class="flex items-center justify-between gap-2">
                <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums" data-design-text-token="caption-sm">9:00 م - 11:00 م</span>
                <span class="font-caption text-caption-sm text-light-sports" data-design-text-token="caption-sm">رياضة</span>
              </div>
              <div class="absolute bottom-0 inset-x-0 h-1 bg-light-surface-container">
                <div class="h-full w-3/5 bg-brand-red"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Row 2: Strong Sport 2 -->
        <div class="grid grid-cols-[88px_1fr] min-h-[84px]">
          <div class="bg-light-surface-container-low border-l border-light-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center">
            <div class="w-10 h-10 rounded-md bg-light-sports-container text-light-on-sports-container font-en font-bold text-label-lg tabular-nums flex items-center justify-center">02</div>
            <span class="font-caption text-caption-sm text-light-on-surface leading-tight" data-design-text-token="caption-sm">ستروج سبورت 2</span>
          </div>
          <div class="p-2 flex items-stretch gap-2 overflow-hidden">
            <div class="w-24 shrink-0 rounded-md bg-light-surface-container-high border border-light-outline-variant/60 p-2.5 flex flex-col justify-between">
              <p class="font-caption text-caption-sm text-light-on-surface-variant truncate" data-design-text-token="caption-sm">أخبار الملاعب</p>
              <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums" data-design-text-token="caption-sm">8:00 م</span>
            </div>
            <div class="flex-1 rounded-md bg-light-surface-container-lowest border border-brand-red/60 p-2.5 flex flex-col justify-between shadow-[0_0_14px_rgba(229,9,20,0.12)] relative overflow-hidden">
              <div class="flex items-center justify-between gap-2">
                <p class="font-label text-label-lg text-light-on-surface truncate" data-design-text-token="label-lg">دوري أبطال أوروبا</p>
                <span class="px-2 py-0.5 rounded-full bg-light-live-container text-light-on-live-container font-caption text-caption-sm shrink-0">مباشر</span>
              </div>
              <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums" data-design-text-token="caption-sm">9:15 م - 11:15 م</span>
              <div class="absolute bottom-0 inset-x-0 h-1 bg-light-surface-container">
                <div class="h-full w-1/3 bg-brand-red"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Row 3: Strong Movies -->
        <div class="grid grid-cols-[88px_1fr] min-h-[84px]">
          <div class="bg-light-surface-container-low border-l border-light-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center">
            <div class="w-10 h-10 rounded-md bg-light-movies-container text-light-on-movies-container font-en font-bold text-label-lg tabular-nums flex items-center justify-center">03</div>
            <span class="font-caption text-caption-sm text-light-on-surface leading-tight" data-design-text-token="caption-sm">ستروج أفلام</span>
          </div>
          <div class="p-2 flex items-stretch gap-2 overflow-hidden">
            <div class="w-24 shrink-0 rounded-md bg-light-surface-container-high border border-light-outline-variant/60 p-2.5 flex flex-col justify-between">
              <p class="font-caption text-caption-sm text-light-on-surface-variant truncate" data-design-text-token="caption-sm">مطاردة منتصف الليل</p>
              <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums" data-design-text-token="caption-sm">7:30 م</span>
            </div>
            <div class="flex-1 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-2.5 flex flex-col justify-between relative overflow-hidden">
              <div class="flex items-center justify-between gap-2">
                <p class="font-label text-label-lg text-light-on-surface truncate" data-design-text-token="label-lg">ليلة في القاهرة</p>
                <span class="font-caption text-caption-sm text-light-movies shrink-0" data-design-text-token="caption-sm">أفلام</span>
              </div>
              <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums" data-design-text-token="caption-sm">9:00 م - 11:00 م</span>
              <div class="absolute bottom-0 inset-x-0 h-1 bg-light-surface-container">
                <div class="h-full w-1/2 bg-light-movies"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Row 4: Strong Drama -->
        <div class="grid grid-cols-[88px_1fr] min-h-[84px]">
          <div class="bg-light-surface-container-low border-l border-light-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center">
            <div class="w-10 h-10 rounded-md bg-light-series-container text-light-on-series-container font-en font-bold text-label-lg tabular-nums flex items-center justify-center">04</div>
            <span class="font-caption text-caption-sm text-light-on-surface leading-tight" data-design-text-token="caption-sm">ستروج دراما</span>
          </div>
          <div class="p-2 flex items-stretch gap-2 overflow-hidden">
            <div class="flex-1 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-2.5 flex flex-col justify-between">
              <div class="flex items-center justify-between gap-2">
                <p class="font-label text-label-lg text-light-on-surface truncate" data-design-text-token="label-lg">حكاية شارع — ح١٤</p>
                <span class="font-caption text-caption-sm text-light-series shrink-0" data-design-text-token="caption-sm">مسلسلات</span>
              </div>
              <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums" data-design-text-token="caption-sm">9:00 م - 10:00 م</span>
            </div>
            <div class="w-28 shrink-0 rounded-md bg-light-surface-container border border-light-outline-variant p-2.5 flex flex-col justify-between">
              <p class="font-caption text-caption-sm text-light-on-surface truncate" data-design-text-token="caption-sm">بيت العائلة</p>
              <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums" data-design-text-token="caption-sm">10:00 م</span>
            </div>
          </div>
        </div>

        <!-- Row 5: Strong Kids -->
        <div class="grid grid-cols-[88px_1fr] min-h-[84px]">
          <div class="bg-light-surface-container-low border-l border-light-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center">
            <div class="w-10 h-10 rounded-md bg-light-kids-container text-light-on-kids-container font-en font-bold text-label-lg tabular-nums flex items-center justify-center">05</div>
            <span class="font-caption text-caption-sm text-light-on-surface leading-tight" data-design-text-token="caption-sm">ستروج كيدز</span>
          </div>
          <div class="p-2 flex items-stretch gap-2 overflow-hidden">
            <div class="flex-1 rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-2.5 flex flex-col justify-between">
              <div class="flex items-center justify-between gap-2">
                <p class="font-label text-label-lg text-light-on-surface truncate" data-design-text-token="label-lg">مغامرات سيف</p>
                <span class="font-caption text-caption-sm text-light-kids shrink-0" data-design-text-token="caption-sm">أطفال</span>
              </div>
              <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums" data-design-text-token="caption-sm">9:00 م - 10:00 م</span>
            </div>
            <div class="w-28 shrink-0 rounded-md bg-light-surface-container border border-light-outline-variant p-2.5 flex flex-col justify-between">
              <p class="font-caption text-caption-sm text-light-on-surface truncate" data-design-text-token="caption-sm">جزيرة الألوان</p>
              <span class="font-caption text-caption-sm text-light-on-surface-variant tabular-nums" data-design-text-token="caption-sm">10:00 م</span>
            </div>
          </div>
        </div>
      </div>
    </main>

    <!-- Bottom Navigation -->
    <nav aria-label="التنقل الرئيسي" class="fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-2 py-1.5 grid grid-cols-5 items-center">
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-primary">
        <span class="material-symbols-outlined text-[22px]" style="font-variation-settings: &#39;FILL&#39; 1;" aria-hidden="true">calendar_view_day</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">الدليل</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">sensors</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">الآن</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">favorite</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">المفضلة</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">search</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">بحث</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-light-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">settings</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">الإعدادات</span>
      </button>
    </nav>
  </div>


</body></html>
```


## Appendix B: Stitch screen "Program Details — Dark (Arabic RTL)" (file-b13793bc.html)

Reference HTML. Rebuild as components. Overrides in section 0b apply (44 channels, STRONG HD N names, no News).

```html
<!DOCTYPE html><html lang="ar" dir="rtl" class="dark"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Program Details — Dark (Arabic RTL)</title>
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <script id="tailwind-config">/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'brand-red': '#E50914',
        'light-primary': '#B8000B',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#E50914',
        'light-on-primary-container': '#FFF7F6',
        'light-secondary': '#545F73',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#D5E0F8',
        'light-on-secondary-container': '#586377',
        'light-tertiary': '#7F4F00',
        'light-on-tertiary': '#FFFFFF',
        'light-tertiary-container': '#A06500',
        'light-on-tertiary-container': '#FFF7F1',
        'light-error': '#B91A24',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD7',
        'light-on-error-container': '#930013',
        'light-background': '#F8F9FF',
        'light-on-background': '#0B1C30',
        'light-surface': '#F8F9FF',
        'light-surface-dim': '#CBDBF5',
        'light-surface-bright': '#F8F9FF',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#EFF4FF',
        'light-surface-container': '#E5EEFF',
        'light-surface-container-high': '#DCE9FF',
        'light-surface-container-highest': '#D3E4FE',
        'light-on-surface': '#0B1C30',
        'light-surface-variant': '#D3E4FE',
        'light-on-surface-variant': '#38485D',
        'light-outline': '#68788F',
        'light-outline-variant': '#B7C8E1',
        'light-inverse-surface': '#213145',
        'light-inverse-on-surface': '#EAF1FF',
        'light-inverse-primary': '#FFB4AA',
        'light-sports': '#006E2D',
        'light-on-sports': '#FFFFFF',
        'light-sports-container': '#7FFC97',
        'light-on-sports-container': '#002109',
        'light-movies': '#861FDD',
        'light-on-movies': '#FFFFFF',
        'light-movies-container': '#F0DBFF',
        'light-on-movies-container': '#2C0051',
        'light-series': '#0053DB',
        'light-on-series': '#FFFFFF',
        'light-series-container': '#DBE1FF',
        'light-on-series-container': '#00174B',
        'light-kids': '#855300',
        'light-on-kids': '#FFFFFF',
        'light-kids-container': '#FFDDB8',
        'light-on-kids-container': '#2A1700',
        'light-news': '#006591',
        'light-on-news': '#FFFFFF',
        'light-news-container': '#C9E6FF',
        'light-on-news-container': '#001E2F',
        'light-success': '#006E2F',
        'light-on-success': '#FFFFFF',
        'light-success-container': '#6BFF8F',
        'light-on-success-container': '#002109',
        'light-warning': '#855300',
        'light-on-warning': '#FFFFFF',
        'light-warning-container': '#FFDDB8',
        'light-on-warning-container': '#2A1700',
        'light-live': '#BE0036',
        'light-on-live': '#FFFFFF',
        'light-live-container': '#FFDADA',
        'light-on-live-container': '#40000C',
        'dark-primary': '#FFB4AA',
        'dark-on-primary': '#690003',
        'dark-primary-container': '#E50914',
        'dark-on-primary-container': '#FFF7F6',
        'dark-secondary': '#BCC7DE',
        'dark-on-secondary': '#263143',
        'dark-secondary-container': '#3E495D',
        'dark-on-secondary-container': '#AEB9D0',
        'dark-tertiary': '#FFB95F',
        'dark-on-tertiary': '#472A00',
        'dark-tertiary-container': '#A06500',
        'dark-on-tertiary-container': '#FFF7F1',
        'dark-error': '#FFB3AD',
        'dark-on-error': '#68000A',
        'dark-error-container': '#930013',
        'dark-on-error-container': '#FFDAD7',
        'dark-background': '#031427',
        'dark-on-background': '#D3E4FE',
        'dark-surface': '#031427',
        'dark-surface-dim': '#031427',
        'dark-surface-bright': '#2A3A4F',
        'dark-surface-container-lowest': '#000F21',
        'dark-surface-container-low': '#0B1C30',
        'dark-surface-container': '#102034',
        'dark-surface-container-high': '#1B2B3F',
        'dark-surface-container-highest': '#26364A',
        'dark-on-surface': '#D3E4FE',
        'dark-surface-variant': '#38485D',
        'dark-on-surface-variant': '#B7C8E1',
        'dark-outline': '#8292AA',
        'dark-outline-variant': '#38485D',
        'dark-inverse-surface': '#D3E4FE',
        'dark-inverse-on-surface': '#213145',
        'dark-inverse-primary': '#C0000C',
        'dark-sports': '#62DF7D',
        'dark-on-sports': '#003914',
        'dark-sports-container': '#005320',
        'dark-on-sports-container': '#7FFC97',
        'dark-movies': '#DDB8FF',
        'dark-on-movies': '#490080',
        'dark-movies-container': '#6800B4',
        'dark-on-movies-container': '#F0DBFF',
        'dark-series': '#B4C5FF',
        'dark-on-series': '#002A78',
        'dark-series-container': '#003EA8',
        'dark-on-series-container': '#DBE1FF',
        'dark-kids': '#FFB95F',
        'dark-on-kids': '#472A00',
        'dark-kids-container': '#653E00',
        'dark-on-kids-container': '#FFDDB8',
        'dark-news': '#89CEFF',
        'dark-on-news': '#00344D',
        'dark-news-container': '#004C6E',
        'dark-on-news-container': '#C9E6FF',
        'dark-success': '#4AE176',
        'dark-on-success': '#003915',
        'dark-success-container': '#005321',
        'dark-on-success-container': '#6BFF8F',
        'dark-warning': '#FFB95F',
        'dark-on-warning': '#472A00',
        'dark-warning-container': '#653E00',
        'dark-on-warning-container': '#FFDDB8',
        'dark-live': '#FFB3B5',
        'dark-on-live': '#680019',
        'dark-live-container': '#920027',
        'dark-on-live-container': '#FFDADA',
      },
      borderRadius: {
        'sm': '8px',
        'DEFAULT': '12px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '12px',
        'gutter-lg': '16px',
        'gutter-xl': '24px',
        'section': '32px',
        'page-margin': '16px',
      },
      fontFamily: {
        'display': ['"Cairo"', 'sans-serif'],
        'title': ['"Cairo"', 'sans-serif'],
        'body': ['"Cairo"', 'sans-serif'],
        'label': ['"Cairo"', 'sans-serif'],
        'caption': ['"Cairo"', 'sans-serif'],
        'en': ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '800' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '700' }],
        'body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '700' }],
        'caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '600' }],
        'en-display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '800' }],
        'en-title-lg': ['20px', { lineHeight: '28px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'en-body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'en-caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '600' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '240ms',
        'surface-exit': '160ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
</script>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&amp;family=Inter:wght@500;600;700;800&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=block" rel="stylesheet">
  <style>.material-symbols-outlined { display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle; }</style>
</head>
<body class="bg-dark-background text-dark-on-background font-body">
  <div class="min-h-[884px] flex flex-col justify-end relative bg-dark-surface-container-lowest" data-stitch-vh="min-h-[884px]===min-h-screen">
    <!-- Dimmed EPG Backdrop -->
    <div class="absolute inset-0 p-4 opacity-30 pointer-events-none flex flex-col gap-3">
      <div class="h-12 rounded-md bg-dark-surface-container"></div>
      <div class="h-20 rounded-md bg-dark-surface-container"></div>
      <div class="h-20 rounded-md bg-dark-surface-container"></div>
    </div>

    <!-- Bottom Sheet -->
    <section aria-label="تفاصيل البرنامج" class="relative z-20 rounded-t-xl bg-dark-surface-container-low border-t border-dark-outline-variant p-5 pb-8 flex flex-col gap-5 shadow-[0_-12px_40px_rgba(0,0,0,0.6)]">
      <!-- Drag Handle -->
      <div class="w-12 h-1.5 rounded-full bg-dark-outline-variant mx-auto"></div>

      <!-- Channel & Close Header -->
      <header class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-11 h-11 rounded-md bg-dark-sports-container text-dark-on-sports-container font-en font-bold text-title-lg tabular-nums flex items-center justify-center">01</div>
          <div>
            <span class="font-label text-label-lg text-dark-on-surface block" data-design-text-token="label-lg">ستروج سبورت 1</span>
            <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="caption-sm">القناة رقم 01</span>
          </div>
        </div>
        <button data-component-id="button-icon" data-component-type="button" data-component-variant="icon" type="button" aria-label="إغلاق" class="min-w-[44px] min-h-[44px] rounded-full bg-dark-surface-container-high text-dark-on-surface inline-flex items-center justify-center">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
        </button>
      </header>

      <!-- Title & LIVE Status -->
      <div class="flex flex-col gap-2">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-1 rounded-full bg-dark-live-container text-dark-on-live-container font-caption text-caption-sm inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-brand-red" aria-hidden="true"></span>
            <span data-design-text-token="caption-sm">يُعرض الآن</span>
          </span>
          <span class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums" data-design-text-token="caption-sm">9:00 م - 11:00 م (ساعتان)</span>
        </div>
        <h1 class="font-display text-display-lg text-dark-on-surface text-balance" data-design-text-token="display-lg">الأهلي ضد الزمالك</h1>
      </div>

      <!-- Progress Bar -->
      <div class="flex flex-col gap-1.5">
        <div class="w-full h-2 rounded-full bg-dark-surface-container-highest overflow-hidden">
          <div class="h-full w-3/5 rounded-full bg-brand-red"></div>
        </div>
        <div class="flex items-center justify-between font-caption text-caption-sm text-dark-on-surface-variant tabular-nums">
          <span data-design-text-token="caption-sm">مضى 35 دقيقة</span>
          <span data-design-text-token="caption-sm">متبقي 85 دقيقة</span>
        </div>
      </div>

      <!-- Description -->
      <p class="font-body text-body-md text-dark-on-surface-variant text-pretty" data-design-text-token="body-md">
        قمة الدوري المصري الممتاز في مواجهة حاسمة على صدارة الترتيب، مع تغطية تحليلية شاملة قبل وبعد صافرة النهاية.
      </p>

      <!-- Tags -->
      <div class="flex flex-wrap items-center gap-2">
        <span class="px-3.5 py-1.5 rounded-full bg-dark-sports-container text-dark-on-sports-container font-caption text-caption-sm" data-design-text-token="caption-sm">رياضة</span>
        <span class="px-3.5 py-1.5 rounded-full bg-dark-surface-container-high text-dark-on-surface font-caption text-caption-sm" data-design-text-token="caption-sm">كرة قدم</span>
        <span class="px-3.5 py-1.5 rounded-full bg-dark-surface-container-high text-dark-on-surface font-caption text-caption-sm" data-design-text-token="caption-sm">HD</span>
      </div>

      <!-- Actions (NO Play Button) -->
      <footer class="grid grid-cols-3 gap-2.5 pt-2 border-t border-dark-outline-variant">
        <button data-component-id="button-with-icon" data-component-type="button" data-component-variant="with-icon" type="button" class="min-h-[48px] px-3 rounded-md bg-dark-primary-container text-dark-on-primary-container font-label text-label-lg inline-flex items-center justify-center gap-1.5">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">notifications_active</span>
          <span data-design-text-token="label-lg">ذكّرني</span>
        </button>
        <button data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary" type="button" class="min-h-[48px] px-3 rounded-md bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-1.5">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">favorite</span>
          <span data-design-text-token="label-lg">المفضلة</span>
        </button>
        <button data-component-id="button-secondary" data-component-type="button" data-component-variant="secondary" type="button" class="min-h-[48px] px-3 rounded-md bg-dark-surface-container-high text-dark-on-surface border border-dark-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-1.5">
          <span class="material-symbols-outlined text-[20px]" aria-hidden="true">share</span>
          <span data-design-text-token="label-lg">مشاركة</span>
        </button>
      </footer>
    </section>
  </div>


</body></html>
```


## Appendix B: Stitch screen "On Now — Dark (Arabic RTL)" (file-9756185d.html)

Reference HTML. Rebuild as components. Overrides in section 0b apply (44 channels, STRONG HD N names, no News).

```html
<!DOCTYPE html><html lang="ar" dir="rtl" class="dark"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>On Now — Dark (Arabic RTL)</title>
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <script id="tailwind-config">/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'brand-red': '#E50914',
        'light-primary': '#B8000B',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#E50914',
        'light-on-primary-container': '#FFF7F6',
        'light-secondary': '#545F73',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#D5E0F8',
        'light-on-secondary-container': '#586377',
        'light-tertiary': '#7F4F00',
        'light-on-tertiary': '#FFFFFF',
        'light-tertiary-container': '#A06500',
        'light-on-tertiary-container': '#FFF7F1',
        'light-error': '#B91A24',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD7',
        'light-on-error-container': '#930013',
        'light-background': '#F8F9FF',
        'light-on-background': '#0B1C30',
        'light-surface': '#F8F9FF',
        'light-surface-dim': '#CBDBF5',
        'light-surface-bright': '#F8F9FF',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#EFF4FF',
        'light-surface-container': '#E5EEFF',
        'light-surface-container-high': '#DCE9FF',
        'light-surface-container-highest': '#D3E4FE',
        'light-on-surface': '#0B1C30',
        'light-surface-variant': '#D3E4FE',
        'light-on-surface-variant': '#38485D',
        'light-outline': '#68788F',
        'light-outline-variant': '#B7C8E1',
        'light-inverse-surface': '#213145',
        'light-inverse-on-surface': '#EAF1FF',
        'light-inverse-primary': '#FFB4AA',
        'light-sports': '#006E2D',
        'light-on-sports': '#FFFFFF',
        'light-sports-container': '#7FFC97',
        'light-on-sports-container': '#002109',
        'light-movies': '#861FDD',
        'light-on-movies': '#FFFFFF',
        'light-movies-container': '#F0DBFF',
        'light-on-movies-container': '#2C0051',
        'light-series': '#0053DB',
        'light-on-series': '#FFFFFF',
        'light-series-container': '#DBE1FF',
        'light-on-series-container': '#00174B',
        'light-kids': '#855300',
        'light-on-kids': '#FFFFFF',
        'light-kids-container': '#FFDDB8',
        'light-on-kids-container': '#2A1700',
        'light-news': '#006591',
        'light-on-news': '#FFFFFF',
        'light-news-container': '#C9E6FF',
        'light-on-news-container': '#001E2F',
        'light-success': '#006E2F',
        'light-on-success': '#FFFFFF',
        'light-success-container': '#6BFF8F',
        'light-on-success-container': '#002109',
        'light-warning': '#855300',
        'light-on-warning': '#FFFFFF',
        'light-warning-container': '#FFDDB8',
        'light-on-warning-container': '#2A1700',
        'light-live': '#BE0036',
        'light-on-live': '#FFFFFF',
        'light-live-container': '#FFDADA',
        'light-on-live-container': '#40000C',
        'dark-primary': '#FFB4AA',
        'dark-on-primary': '#690003',
        'dark-primary-container': '#E50914',
        'dark-on-primary-container': '#FFF7F6',
        'dark-secondary': '#BCC7DE',
        'dark-on-secondary': '#263143',
        'dark-secondary-container': '#3E495D',
        'dark-on-secondary-container': '#AEB9D0',
        'dark-tertiary': '#FFB95F',
        'dark-on-tertiary': '#472A00',
        'dark-tertiary-container': '#A06500',
        'dark-on-tertiary-container': '#FFF7F1',
        'dark-error': '#FFB3AD',
        'dark-on-error': '#68000A',
        'dark-error-container': '#930013',
        'dark-on-error-container': '#FFDAD7',
        'dark-background': '#031427',
        'dark-on-background': '#D3E4FE',
        'dark-surface': '#031427',
        'dark-surface-dim': '#031427',
        'dark-surface-bright': '#2A3A4F',
        'dark-surface-container-lowest': '#000F21',
        'dark-surface-container-low': '#0B1C30',
        'dark-surface-container': '#102034',
        'dark-surface-container-high': '#1B2B3F',
        'dark-surface-container-highest': '#26364A',
        'dark-on-surface': '#D3E4FE',
        'dark-surface-variant': '#38485D',
        'dark-on-surface-variant': '#B7C8E1',
        'dark-outline': '#8292AA',
        'dark-outline-variant': '#38485D',
        'dark-inverse-surface': '#D3E4FE',
        'dark-inverse-on-surface': '#213145',
        'dark-inverse-primary': '#C0000C',
        'dark-sports': '#62DF7D',
        'dark-on-sports': '#003914',
        'dark-sports-container': '#005320',
        'dark-on-sports-container': '#7FFC97',
        'dark-movies': '#DDB8FF',
        'dark-on-movies': '#490080',
        'dark-movies-container': '#6800B4',
        'dark-on-movies-container': '#F0DBFF',
        'dark-series': '#B4C5FF',
        'dark-on-series': '#002A78',
        'dark-series-container': '#003EA8',
        'dark-on-series-container': '#DBE1FF',
        'dark-kids': '#FFB95F',
        'dark-on-kids': '#472A00',
        'dark-kids-container': '#653E00',
        'dark-on-kids-container': '#FFDDB8',
        'dark-news': '#89CEFF',
        'dark-on-news': '#00344D',
        'dark-news-container': '#004C6E',
        'dark-on-news-container': '#C9E6FF',
        'dark-success': '#4AE176',
        'dark-on-success': '#003915',
        'dark-success-container': '#005321',
        'dark-on-success-container': '#6BFF8F',
        'dark-warning': '#FFB95F',
        'dark-on-warning': '#472A00',
        'dark-warning-container': '#653E00',
        'dark-on-warning-container': '#FFDDB8',
        'dark-live': '#FFB3B5',
        'dark-on-live': '#680019',
        'dark-live-container': '#920027',
        'dark-on-live-container': '#FFDADA',
      },
      borderRadius: {
        'sm': '8px',
        'DEFAULT': '12px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '12px',
        'gutter-lg': '16px',
        'gutter-xl': '24px',
        'section': '32px',
        'page-margin': '16px',
      },
      fontFamily: {
        'display': ['"Cairo"', 'sans-serif'],
        'title': ['"Cairo"', 'sans-serif'],
        'body': ['"Cairo"', 'sans-serif'],
        'label': ['"Cairo"', 'sans-serif'],
        'caption': ['"Cairo"', 'sans-serif'],
        'en': ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '800' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '700' }],
        'body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '700' }],
        'caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '600' }],
        'en-display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '800' }],
        'en-title-lg': ['20px', { lineHeight: '28px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'en-body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'en-caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '600' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '240ms',
        'surface-exit': '160ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
</script>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&amp;family=Inter:wght@500;600;700;800&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=block" rel="stylesheet">
  <style>.material-symbols-outlined { display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle; }</style>
</head>
<body class="bg-dark-background text-dark-on-background font-body">
  <div class="min-h-[884px] flex flex-col pb-24" data-stitch-vh="min-h-[884px]===min-h-screen">
    <!-- Top App Bar -->
    <header class="sticky top-0 z-30 bg-dark-surface border-b border-dark-outline-variant px-4 py-3 flex items-center justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <div class="w-9 h-9 rounded-md bg-brand-red flex items-center justify-center shrink-0">
          <svg width="20" height="20" viewBox="0 0 44 44" fill="none" aria-hidden="true">
            <rect x="6" y="10" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
            <rect x="6" y="19.5" width="22" height="5" rx="2.5" fill="#FFFFFF"></rect>
            <rect x="6" y="29" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
          </svg>
        </div>
        <div>
          <h1 class="font-title text-title-lg text-dark-on-surface leading-tight" data-design-text-token="title-lg">يُعرض الآن</h1>
        </div>
      </div>
      <span class="px-3 py-1 rounded-full bg-dark-live-container text-dark-on-live-container font-caption text-caption-sm inline-flex items-center gap-1.5">
        <span class="w-2 h-2 rounded-full bg-brand-red" aria-hidden="true"></span>
        <span class="tabular-nums" data-design-text-token="caption-sm">9:35 م • 40 قناة</span>
      </span>
    </header>

    <!-- Channel Cards List -->
    <main class="flex-1 p-4 flex flex-col gap-3">
      <!-- Card 1: Strong Sport 1 -->
      <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="rounded-lg bg-dark-surface-container-low border border-brand-red/50 p-4 flex flex-col gap-3 shadow-[0_0_16px_rgba(229,9,20,0.18)]">
        <header class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-md bg-dark-sports-container text-dark-on-sports-container font-en font-bold text-title-lg tabular-nums flex items-center justify-center">01</div>
            <div>
              <h2 data-design-text-token="label-lg" class="font-label text-label-lg text-dark-on-surface">ستروج سبورت 1</h2>
              <p data-design-text-token="caption-sm" class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums">9:00 م - 11:00 م</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-dark-live-container text-dark-on-live-container font-caption text-caption-sm inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-brand-red" aria-hidden="true"></span>
            <span data-design-text-token="caption-sm">مباشر</span>
          </span>
        </header>
        <div>
          <p data-design-text-token="title-lg" class="font-title text-title-lg text-dark-on-surface">الأهلي ضد الزمالك</p>
          <div class="w-full h-1.5 rounded-full bg-dark-surface-container-highest mt-2 overflow-hidden">
            <div class="h-full w-3/5 rounded-full bg-brand-red"></div>
          </div>
        </div>
        <div class="pt-2 border-t border-dark-outline-variant flex items-center justify-between">
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-dark-on-surface-variant">التالي: الاستوديو التحليلي</span>
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums">11:00 م</span>
        </div>
      </article>

      <!-- Card 2: Strong Sport 2 -->
      <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-4 flex flex-col gap-3">
        <header class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-md bg-dark-sports-container text-dark-on-sports-container font-en font-bold text-title-lg tabular-nums flex items-center justify-center">02</div>
            <div>
              <h2 data-design-text-token="label-lg" class="font-label text-label-lg text-dark-on-surface">ستروج سبورت 2</h2>
              <p data-design-text-token="caption-sm" class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums">9:15 م - 11:15 م</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-dark-live-container text-dark-on-live-container font-caption text-caption-sm inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-brand-red" aria-hidden="true"></span>
            <span data-design-text-token="caption-sm">مباشر</span>
          </span>
        </header>
        <div>
          <p data-design-text-token="title-lg" class="font-title text-title-lg text-dark-on-surface">دوري أبطال أوروبا: ريال مدريد ضد سيتي</p>
          <div class="w-full h-1.5 rounded-full bg-dark-surface-container-highest mt-2 overflow-hidden">
            <div class="h-full w-1/3 rounded-full bg-brand-red"></div>
          </div>
        </div>
        <div class="pt-2 border-t border-dark-outline-variant flex items-center justify-between">
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-dark-on-surface-variant">التالي: ملخص الأهداف</span>
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums">11:15 م</span>
        </div>
      </article>

      <!-- Card 3: Strong Movies -->
      <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-4 flex flex-col gap-3">
        <header class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-md bg-dark-movies-container text-dark-on-movies-container font-en font-bold text-title-lg tabular-nums flex items-center justify-center">03</div>
            <div>
              <h2 data-design-text-token="label-lg" class="font-label text-label-lg text-dark-on-surface">ستروج أفلام</h2>
              <p data-design-text-token="caption-sm" class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums">9:00 م - 11:00 م</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-dark-movies-container text-dark-on-movies-container font-caption text-caption-sm" data-design-text-token="caption-sm">أفلام</span>
        </header>
        <div>
          <p data-design-text-token="title-lg" class="font-title text-title-lg text-dark-on-surface">ليلة في القاهرة</p>
          <div class="w-full h-1.5 rounded-full bg-dark-surface-container-highest mt-2 overflow-hidden">
            <div class="h-full w-1/2 rounded-full bg-dark-movies"></div>
          </div>
        </div>
        <div class="pt-2 border-t border-dark-outline-variant flex items-center justify-between">
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-dark-on-surface-variant">التالي: الطريق إلى الشمال</span>
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums">11:00 م</span>
        </div>
      </article>

      <!-- Card 4: Strong News -->
      <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" class="rounded-lg bg-dark-surface-container-low border border-dark-outline-variant p-4 flex flex-col gap-3">
        <header class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <div class="w-11 h-11 rounded-md bg-dark-news-container text-dark-on-news-container font-en font-bold text-title-lg tabular-nums flex items-center justify-center">08</div>
            <div>
              <h2 data-design-text-token="label-lg" class="font-label text-label-lg text-dark-on-surface">ستروج الإخبارية</h2>
              <p data-design-text-token="caption-sm" class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums">9:30 م - 10:00 م</p>
            </div>
          </div>
          <span class="px-2.5 py-1 rounded-full bg-dark-live-container text-dark-on-live-container font-caption text-caption-sm inline-flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full bg-brand-red" aria-hidden="true"></span>
            <span data-design-text-token="caption-sm">مباشر</span>
          </span>
        </header>
        <div>
          <p data-design-text-token="title-lg" class="font-title text-title-lg text-dark-on-surface">نشرة أخبار التاسعة والنصف</p>
          <div class="w-full h-1.5 rounded-full bg-dark-surface-container-highest mt-2 overflow-hidden">
            <div class="h-full w-1/4 rounded-full bg-brand-red"></div>
          </div>
        </div>
        <div class="pt-2 border-t border-dark-outline-variant flex items-center justify-between">
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-dark-on-surface-variant">التالي: حصاد اليوم الاقتصادي</span>
          <span data-design-text-token="caption-sm" class="font-caption text-caption-sm text-dark-on-surface-variant tabular-nums">10:00 م</span>
        </div>
      </article>
    </main>

    <!-- Bottom Navigation -->
    <nav aria-label="التنقل الرئيسي" class="fixed bottom-0 inset-x-0 z-30 bg-dark-surface-container-low border-t border-dark-outline-variant px-2 py-1.5 grid grid-cols-5 items-center">
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">calendar_view_day</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">الدليل</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-primary">
        <span class="material-symbols-outlined text-[22px]" style="font-variation-settings: &#39;FILL&#39; 1;" aria-hidden="true">sensors</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">الآن</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">favorite</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">المفضلة</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">search</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">بحث</span>
      </button>
      <button type="button" class="min-h-[48px] flex flex-col items-center justify-center gap-0.5 text-dark-on-surface-variant">
        <span class="material-symbols-outlined text-[22px]" aria-hidden="true">settings</span>
        <span class="font-caption text-caption-sm" data-design-text-token="caption-sm">الإعدادات</span>
      </button>
    </nav>
  </div>


</body></html>
```


## Appendix B: Stitch screen "Splash Screen — Strong TV Guide" (file-9264243f.html)

Reference HTML. Rebuild as components. Overrides in section 0b apply (44 channels, STRONG HD N names, no News).

```html
<!DOCTYPE html><html lang="ar" dir="rtl" class="dark"><head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Splash Screen — Strong TV Guide</title>
  <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
  <script id="tailwind-config">/** @type {import('tailwindcss').Config} */
globalThis.tailwind = globalThis.tailwind || {};
globalThis.tailwind.config = {
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        'brand-red': '#E50914',
        'light-primary': '#B8000B',
        'light-on-primary': '#FFFFFF',
        'light-primary-container': '#E50914',
        'light-on-primary-container': '#FFF7F6',
        'light-secondary': '#545F73',
        'light-on-secondary': '#FFFFFF',
        'light-secondary-container': '#D5E0F8',
        'light-on-secondary-container': '#586377',
        'light-tertiary': '#7F4F00',
        'light-on-tertiary': '#FFFFFF',
        'light-tertiary-container': '#A06500',
        'light-on-tertiary-container': '#FFF7F1',
        'light-error': '#B91A24',
        'light-on-error': '#FFFFFF',
        'light-error-container': '#FFDAD7',
        'light-on-error-container': '#930013',
        'light-background': '#F8F9FF',
        'light-on-background': '#0B1C30',
        'light-surface': '#F8F9FF',
        'light-surface-dim': '#CBDBF5',
        'light-surface-bright': '#F8F9FF',
        'light-surface-container-lowest': '#FFFFFF',
        'light-surface-container-low': '#EFF4FF',
        'light-surface-container': '#E5EEFF',
        'light-surface-container-high': '#DCE9FF',
        'light-surface-container-highest': '#D3E4FE',
        'light-on-surface': '#0B1C30',
        'light-surface-variant': '#D3E4FE',
        'light-on-surface-variant': '#38485D',
        'light-outline': '#68788F',
        'light-outline-variant': '#B7C8E1',
        'light-inverse-surface': '#213145',
        'light-inverse-on-surface': '#EAF1FF',
        'light-inverse-primary': '#FFB4AA',
        'light-sports': '#006E2D',
        'light-on-sports': '#FFFFFF',
        'light-sports-container': '#7FFC97',
        'light-on-sports-container': '#002109',
        'light-movies': '#861FDD',
        'light-on-movies': '#FFFFFF',
        'light-movies-container': '#F0DBFF',
        'light-on-movies-container': '#2C0051',
        'light-series': '#0053DB',
        'light-on-series': '#FFFFFF',
        'light-series-container': '#DBE1FF',
        'light-on-series-container': '#00174B',
        'light-kids': '#855300',
        'light-on-kids': '#FFFFFF',
        'light-kids-container': '#FFDDB8',
        'light-on-kids-container': '#2A1700',
        'light-news': '#006591',
        'light-on-news': '#FFFFFF',
        'light-news-container': '#C9E6FF',
        'light-on-news-container': '#001E2F',
        'light-success': '#006E2F',
        'light-on-success': '#FFFFFF',
        'light-success-container': '#6BFF8F',
        'light-on-success-container': '#002109',
        'light-warning': '#855300',
        'light-on-warning': '#FFFFFF',
        'light-warning-container': '#FFDDB8',
        'light-on-warning-container': '#2A1700',
        'light-live': '#BE0036',
        'light-on-live': '#FFFFFF',
        'light-live-container': '#FFDADA',
        'light-on-live-container': '#40000C',
        'dark-primary': '#FFB4AA',
        'dark-on-primary': '#690003',
        'dark-primary-container': '#E50914',
        'dark-on-primary-container': '#FFF7F6',
        'dark-secondary': '#BCC7DE',
        'dark-on-secondary': '#263143',
        'dark-secondary-container': '#3E495D',
        'dark-on-secondary-container': '#AEB9D0',
        'dark-tertiary': '#FFB95F',
        'dark-on-tertiary': '#472A00',
        'dark-tertiary-container': '#A06500',
        'dark-on-tertiary-container': '#FFF7F1',
        'dark-error': '#FFB3AD',
        'dark-on-error': '#68000A',
        'dark-error-container': '#930013',
        'dark-on-error-container': '#FFDAD7',
        'dark-background': '#031427',
        'dark-on-background': '#D3E4FE',
        'dark-surface': '#031427',
        'dark-surface-dim': '#031427',
        'dark-surface-bright': '#2A3A4F',
        'dark-surface-container-lowest': '#000F21',
        'dark-surface-container-low': '#0B1C30',
        'dark-surface-container': '#102034',
        'dark-surface-container-high': '#1B2B3F',
        'dark-surface-container-highest': '#26364A',
        'dark-on-surface': '#D3E4FE',
        'dark-surface-variant': '#38485D',
        'dark-on-surface-variant': '#B7C8E1',
        'dark-outline': '#8292AA',
        'dark-outline-variant': '#38485D',
        'dark-inverse-surface': '#D3E4FE',
        'dark-inverse-on-surface': '#213145',
        'dark-inverse-primary': '#C0000C',
        'dark-sports': '#62DF7D',
        'dark-on-sports': '#003914',
        'dark-sports-container': '#005320',
        'dark-on-sports-container': '#7FFC97',
        'dark-movies': '#DDB8FF',
        'dark-on-movies': '#490080',
        'dark-movies-container': '#6800B4',
        'dark-on-movies-container': '#F0DBFF',
        'dark-series': '#B4C5FF',
        'dark-on-series': '#002A78',
        'dark-series-container': '#003EA8',
        'dark-on-series-container': '#DBE1FF',
        'dark-kids': '#FFB95F',
        'dark-on-kids': '#472A00',
        'dark-kids-container': '#653E00',
        'dark-on-kids-container': '#FFDDB8',
        'dark-news': '#89CEFF',
        'dark-on-news': '#00344D',
        'dark-news-container': '#004C6E',
        'dark-on-news-container': '#C9E6FF',
        'dark-success': '#4AE176',
        'dark-on-success': '#003915',
        'dark-success-container': '#005321',
        'dark-on-success-container': '#6BFF8F',
        'dark-warning': '#FFB95F',
        'dark-on-warning': '#472A00',
        'dark-warning-container': '#653E00',
        'dark-on-warning-container': '#FFDDB8',
        'dark-live': '#FFB3B5',
        'dark-on-live': '#680019',
        'dark-live-container': '#920027',
        'dark-on-live-container': '#FFDADA',
      },
      borderRadius: {
        'sm': '8px',
        'DEFAULT': '12px',
        'md': '12px',
        'lg': '16px',
        'xl': '24px',
        'full': '9999px',
      },
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '12px',
        'gutter-lg': '16px',
        'gutter-xl': '24px',
        'section': '32px',
        'page-margin': '16px',
      },
      fontFamily: {
        'display': ['"Cairo"', 'sans-serif'],
        'title': ['"Cairo"', 'sans-serif'],
        'body': ['"Cairo"', 'sans-serif'],
        'label': ['"Cairo"', 'sans-serif'],
        'caption': ['"Cairo"', 'sans-serif'],
        'en': ['"Inter"', 'sans-serif'],
      },
      fontSize: {
        'display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.25px', fontWeight: '800' }],
        'title-lg': ['20px', { lineHeight: '28px', letterSpacing: '0px', fontWeight: '700' }],
        'body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'label-lg': ['14px', { lineHeight: '20px', letterSpacing: '0px', fontWeight: '700' }],
        'caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0px', fontWeight: '600' }],
        'en-display-lg': ['28px', { lineHeight: '36px', letterSpacing: '-0.5px', fontWeight: '800' }],
        'en-title-lg': ['20px', { lineHeight: '28px', letterSpacing: '-0.25px', fontWeight: '700' }],
        'en-body-md': ['16px', { lineHeight: '24px', letterSpacing: '0px', fontWeight: '500' }],
        'en-caption-sm': ['12px', { lineHeight: '16px', letterSpacing: '0.1px', fontWeight: '600' }],
      },
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '240ms',
        'surface-exit': '160ms',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
        'surface-exit': '0ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
        'surface-exit': 'cubic-bezier(0.3, 0, 1, 1)',
      },
    },
  },
};
if (typeof module !== 'undefined') module.exports = globalThis.tailwind.config;
</script>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&amp;family=Inter:wght@500;600;700;800&amp;display=swap" rel="stylesheet">
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=block" rel="stylesheet">
  <style>.material-symbols-outlined { display: inline-block; width: 1em; height: 1em; line-height: 1 !important; box-sizing: content-box; overflow: hidden; white-space: nowrap; direction: ltr; vertical-align: middle; }</style>
</head>
<body class="bg-dark-background text-dark-on-background font-body">
  <main class="min-h-[884px] flex flex-col items-center justify-between px-6 py-12 relative overflow-hidden" data-stitch-vh="min-h-[884px]===min-h-screen">
    <div class="w-full flex justify-center">
      <span class="px-3 py-1 rounded-full bg-dark-surface-container border border-dark-outline-variant font-caption text-caption-sm text-dark-on-surface-variant" data-design-text-token="caption-sm">شبكة ستروج التلفزيونية</span>
    </div>

    <!-- Center Brand Mark -->
    <div class="flex flex-col items-center gap-5 text-center">
      <div class="w-24 h-24 rounded-xl bg-brand-red flex items-center justify-center shadow-[0_0_40px_rgba(229,9,20,0.45)]">
        <svg width="52" height="52" viewBox="0 0 44 44" fill="none" aria-label="أيقونة تطبيق ستروج">
          <rect x="6" y="10" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
          <rect x="6" y="19.5" width="22" height="5" rx="2.5" fill="#FFFFFF"></rect>
          <rect x="6" y="29" width="32" height="5" rx="2.5" fill="#FFFFFF"></rect>
          <circle cx="35" cy="22" r="3" fill="#FFDAD5"></circle>
        </svg>
      </div>
      <div class="flex flex-col items-center gap-1">
        <h1 class="font-display text-display-lg text-dark-on-surface" data-design-text-token="display-lg">ستروج</h1>
        <span class="font-en font-extrabold text-en-title-lg tracking-widest text-brand-red" data-design-text-token="en-title-lg">STRONG TV GUIDE</span>
      </div>
      <p class="font-body text-body-md text-dark-on-surface-variant max-w-xs text-pretty" data-design-text-token="body-md">
        دليلك السريع لمواعيد البرامج والمباريات على 40 قناة
      </p>
    </div>

    <!-- Bottom Loader -->
    <div class="w-full max-w-[200px] flex flex-col items-center gap-3">
      <div class="w-full h-1.5 rounded-full bg-dark-surface-container-high overflow-hidden">
        <div class="h-full w-2/3 rounded-full bg-brand-red"></div>
      </div>
      <span class="font-caption text-caption-sm text-dark-on-surface-variant" data-design-text-token="caption-sm">جارٍ تحديث جدول البث...</span>
    </div>
  </main>


</body></html>
```

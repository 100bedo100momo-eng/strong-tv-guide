---
name: "Strong TV Guide"
description: "Modern, bold, broadcast-grade Electronic Program Guide (EPG) design system for Strong TV Network — Arabic RTL first with English LTR support, dark theme by default with a crisp light variant."
---

## Overview

**Strong** is a fast, high-contrast TV Program Guide (EPG) for a 40-channel broadcast network spanning sports, movies, series, kids, and news. The interface is designed for instant scannability: viewers glance at what is on now, scrub horizontally across a time-synced schedule grid, and set reminders or favorites without clutter.

- **Style:** Modern, bold, premium broadcast UI. Deep obsidian-navy surfaces in dark mode by default, with a crisp slate-white light theme variant.
- **Directionality:** Arabic (`dir="rtl"`) is the primary layout, mirrored cleanly across headers, timelines, and navigation. English (`dir="ltr"`) is supported as a secondary variant.
- **Strict Product Boundary:** Strong is a program guide only — **there is no video player and no streaming**. Never render play buttons, play icons, or video player thumbnails.

## Colors

The palette anchors on **Strong Broadcast Red** (`#E50914`) for primary brand actions and live urgency, paired with deep slate-navy dark surfaces (`#031427` to `#26364A`) and clean ice-slate light surfaces (`#F8F9FF` to `#FFFFFF`). Category chips (`sports`, `movies`, `series`, `kids`, `news`) and status roles (`live`, `success`, `warning`, `error`) are semantic and contrast-verified across both modes.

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
    news: "#006591"
    on-news: "#FFFFFF"
    news-container: "#C9E6FF"
    on-news-container: "#001E2F"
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
    news: "#89CEFF"
    on-news: "#00344D"
    news-container: "#004C6E"
    on-news-container: "#C9E6FF"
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

## Typography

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

## Layout & Spacing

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

## Elevation & Depth

Hierarchy is built with **tonal surface steps** (`surface` → `surface-container-low` → `surface-container` → `surface-container-high`) and crisp 1px `outline-variant` hairlines rather than heavy drop shadows. **LIVE** program blocks and the vertical **"now" line** receive a subtle crimson glow (`shadow-[0_0_16px_rgba(229,9,20,0.28)]`) so active broadcasts stand out immediately. Finished programs are dimmed (`opacity-60`) to recede visually.

## Shapes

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

## Motion & Micro-interaction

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

## Voice & Content Strategy

- **Language:** Arabic RTL is primary; English LTR is provided for key screens.
- **Authentic Domain Copy:** Real Arabic channel names ("ستروج سبورت 1", "ستروج أفلام", "ستروج دراما", "ستروج كيدز", "ستروج الإخبارية"), real match and show titles ("الأهلي ضد الزمالك", "دوري أبطال أوروبا: ريال مدريد ضد مانشستر سيتي", "ليلة في القاهرة"), and 12-hour/tabular times ("9:00 م", "10:30 م").
- **Action Labels:** Clear verbs ("ذكّرني", "أضف للمفضلة", "مشاركة") — never "تشغيل" or "شاهد الآن" (no streaming/playback).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Banner** → `@components/banner.html` — `banner-info`, `banner-with-action`, `banner-dismissible`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`

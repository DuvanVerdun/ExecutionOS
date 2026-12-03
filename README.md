# ExecutionOS

A deep work consistency tracker for web and Android: **Plan → Focus → Review → Dashboard → Repeat.**

I built it to solve my own problem, following plans I had already made. I designed, built, tested, and deployed it alone, end to end.

**[Web app](https://executionos-mvp.netlify.app/)** · **[Android app (APK)](https://drive.google.com/file/d/1rgllTbfCE0WINdLTngh_g_x61Eg2Elqc/view?usp=sharing)** · Source: [`mobile/`](mobile/)

<img src="docs/images/dashboard.png" alt="ExecutionOS dashboard on desktop" width="100%">

<img src="docs/images/mobile.webp" alt="ExecutionOS plan, focus timer and consistency calendar on Android" width="720">

## What it does

- A focus timer based on timestamps, so it stays correct when the tab sleeps or the app closes.
- Session reviews, trends, streaks, and a consistency calendar.
- Co-DeepWork Rooms to work with others through a link, and following friends to see their streaks.
- Web (desktop and phone layout) and Android, in Spanish and English.

## Stack

| | |
|---|---|
| Web | React, TypeScript (strict), Vite |
| Android | React Native, Expo, TypeScript (strict) |
| Backend | Flask, SQLAlchemy 2.0, Turso / SQLite |
| Deploy | Netlify, Render, EAS Build |

## Quality

- Backend: pytest and strict pyright.
- Web: Vitest, strict TypeScript, ESLint.
- GitHub Actions runs all of it on every push.
- The Android app has strict TypeScript and ESLint, but no tests yet, and CI does not run it.

## How I work

I use AI (Claude Code) as leverage, not as a replacement for judgment. The rules it follows are in [`AGENTS.md`](AGENTS.md), and I own the product and shipping decisions.

## Docs

[Product](docs/product.md) · [Architecture](docs/architecture.md) · [Engineering standards](docs/engineering-standards.md) · [Changelog](docs/changelog.md)

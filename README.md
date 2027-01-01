# ExecutionOS

A deep work consistency tracker for web and Android: **Plan → Focus → Review → Dashboard → Repeat.**

I built it to solve my own problem, following plans I had already made. I designed, built, tested, and deployed it alone, end to end.

**[Web app](https://executionos-mvp.netlify.app/)** · **[Android app (APK)](https://drive.google.com/file/d/1_kLY7h9Yw1InjCmEK2LFVnrLV0qNXU31/view?usp=sharing)** · Source: [`mobile/`](mobile/)

<img src="docs/images/mobile.webp" alt="ExecutionOS plan, focus timer, review and consistency calendar on Android" width="100%">

<img src="docs/images/dashboard.png" alt="ExecutionOS dashboard on desktop" width="100%">

## What it does

- A focus timer based on timestamps, so it stays correct when the tab sleeps or the app closes.
- Session reviews, trends, streaks, and a consistency calendar.
- Web (desktop and phone layout) and Android, in Spanish and English.

## Stack

| | |
|---|---|
| Web | React, TypeScript (strict), Vite |
| Android | React Native, Expo, TypeScript (strict) |
| Data and accounts | Firestore with security rules, Firebase Authentication |
| Deploy | Netlify, Firebase, EAS Build |

## Quality

- Web: strict TypeScript, ESLint and Vitest.
- Android: strict TypeScript, ESLint and Jest.
- GitHub Actions runs them on every push.

## How I work

I use AI (Claude Code) as leverage, not as a replacement for judgment. The rules it follows are in [`AGENTS.md`](AGENTS.md), and I own the product and shipping decisions.

## Docs

[Product](docs/product.md) · [Architecture](docs/architecture.md) · [Engineering standards](docs/engineering-standards.md) · [Decisions](docs/decisions.md) · [Changelog](docs/changelog.md)

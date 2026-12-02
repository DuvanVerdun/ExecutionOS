# ExecutionOS — Current Roadmap

## Current State

**v0.7 (Profile & Friends) is shipped and live in production.**

- It shipped Nov 19, 2026, see `docs/changelog.md`.
- Technical design is in `docs/architecture.md`, and behavior in `docs/product.md`.

## v0.8 — Mobile

While a version is in progress, its plans live in this file. At ship, each one moves
to the doc that owns it.

**Goal:** use ExecutionOS well on a phone.

**1. Responsive web**

- All pages work well on phones.

**2. Android app (React Native)**

- Register, sign in, sign out
- Plan, Focus, Review
- Dashboard and streak
- Rooms, check-ins and the room session
- Profile, following and settings
- Phone alert at target time, even when locked
- Same account and backend as the web
- Spanish and English
- Shared by direct install

**Not in v0.8**

- iPhone app
- App stores
- Offline mode
- Old leftovers

## Leftovers

- **Landing and Auth** do not mention profiles or friends yet.
- **Register** checks the password rules only on the page, not on the server.

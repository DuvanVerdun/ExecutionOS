# ExecutionOS — Current Roadmap

## Current State

**v0.8 (Mobile) is shipped.**

- It shipped Dec 1, 2026, see `docs/changelog.md`.
- Technical design is in `docs/architecture.md`, and behavior in `docs/product.md`.

## In Progress: v0.8.1

- **Edit the mission on Review**, on the web and Android, in personal and room sessions. The mission is edited in place, and the times never change.

While a version is in progress, its plans live in this file. At ship, each one moves
to the doc that owns it.

## Leftovers

- **Landing and Auth** do not mention profiles or friends yet.
- **Register** checks the password rules only on the page, not on the server.
- **iPhone app and app stores:** the Android app is installed from an APK.
- **Offline mode:** both apps only queue finished sessions.
- **Mobile checks:** the mobile app has no tests, and GitHub Actions does not run its typecheck and lint.
- **A sleeping phone ends a room session** after 3 minutes without a heartbeat. Keeping it alive needs a foreground service.
- **Room links** open the app only when the user picks it. Verified links need `assetlinks.json` on the web host.

# ExecutionOS — Current Roadmap

## Current State

**v0.9 is shipped** (Dec 31, 2026). The web app is in production on Firebase.

- What it delivered is in `docs/changelog.md`, the design in `docs/architecture.md`, and behavior in `docs/product.md`.

## In Progress

**v0.10.0: UI redesign, first iteration.** On the `v0.10.0` branch, not merged yet. The phone layout of the web app and the Android app:

- The bottom navigation is a floating pill with icons only, and Settings is its third button.
- Settings is a screen with the language, the password and the logout. It replaces the header menu.
- The header is flat and full width, with the same blur as the navigation.

The desktop layout does not change.

## Leftovers

- **iPhone app and app stores:** the Android app is installed from an APK.
- **Offline mode:** both apps only queue finished sessions, and opening them needs a connection.
- **README screenshots** show the old header.

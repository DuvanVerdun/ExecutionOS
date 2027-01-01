# ExecutionOS — Current Roadmap

## Current State

**v0.10.1 is shipped** (Jan 1, 2027). The web app is in production on Firebase.

- What it delivered is in `docs/changelog.md`, the design in `docs/architecture.md`, and behavior in `docs/product.md`.

## In Progress

**Refactor, not started.** The code is compared to `architecture.md` and `engineering-standards.md`, and brought up to
them without changing behavior. Its version number is not chosen.

Found so far:

- `shared/` imports from features (`Header`, `SessionCard`, `EditMissionModal`, `header-navigation`), against the
  layer rule.
- The Login and Register screens import `app/startup`, also against it.
- `style.css` is one file of about 3,700 lines.
- In the Android app, `components/` imports from features too (`AppHeader`, `MissionCard`).

## Leftovers

- **iPhone app and app stores:** the Android app is installed from an APK.
- **Offline mode:** both apps only queue finished sessions. Missing on Android: queue at once when offline instead of
  after 20 seconds, send on reconnect, and say what is offline or waiting. The web app also needs its page kept offline.
- **README:** its screenshots show the old header, and its APK link is the v0.9 build.
- **Android APK:** the newest build is v0.10.0. The next one includes the average time per day.

# ExecutionOS — Current Roadmap

## Current State

**v0.9.0 is built on the branch `v0.9.0` and waits for the owner's test.** It is not merged into `main`.

- It moves accounts and data to Firebase and removes the Landing, Rooms, Profile, following, Feedback and usernames.
- v0.8.1 is the version in production, without its server: the old web app cannot sign in since Render was turned off.
- What it delivered is in `docs/changelog.md`, the design in `docs/architecture.md`, and behavior in `docs/product.md`.

## Before shipping

- Test the web app and the Android app (Expo Go).
- Merge into `main`, which deploys the web app. Then build the APK and update its link in `README.md`.
- Before merging, check that no session was recorded after the backup of Dec 31, 2026.

## Leftovers

- **AccPal** no longer receives work time. It needs a way to read it from Firebase.
- **Android app:** it has no tests. A phone with the old APK stops working.
- **iPhone app and app stores:** the Android app is installed from an APK.
- **Offline mode:** both apps only queue finished sessions, and opening them needs a connection.
- **README screenshots** show the old header.

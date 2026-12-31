# ExecutionOS — Current Roadmap

## Current State

**v0.9.1 is built on the branch `v0.9.1` and waits for the owner's test.** It is not merged into `main`.

- v0.9.0 (tag `v0.9.0`) passed the owner's test on web and Expo Go. v0.9.1 upgrades it to Firebase 13 and Node 24.

- It moves accounts and data to Firebase and removes the Landing, Rooms, Profile, following, Feedback and usernames.
- v0.8.1 is the version in production, without its server: the old web app cannot sign in since Render was turned off.
- What it delivered is in `docs/changelog.md`, the design in `docs/architecture.md`, and behavior in `docs/product.md`.

## Before shipping

- Test the web app and the Android app (Expo Go).
- Check that Netlify builds with Node 24.
- Merge into `main`, which deploys the web app. Then build the APK and update its link in `README.md`.

## Leftovers

- **AccPal** no longer receives work time. It needs a way to read it from Firebase.
- **Android app:** it has no tests. A phone with the old APK stops working.
- **iPhone app and app stores:** the Android app is installed from an APK.
- **Offline mode:** both apps only queue finished sessions, and opening them needs a connection.
- **README screenshots** show the old header.

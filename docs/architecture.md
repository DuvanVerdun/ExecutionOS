# ExecutionOS — Architecture

## Purpose

This document records stable technical architecture and implementation patterns.

Its purpose is to preserve consistency without repeatedly reopening decisions
that have already been made.

Architecture may change when a concrete product or engineering reason justifies
it.

## System Architecture

### Frontend

- React and TypeScript (strict), built with Vite.
- One global stylesheet, `style.css`.
- Hosted on Netlify.
- Build: `npm run build`, output `frontend/dist`.
- See Frontend Structure below.

The web app and the Android app do the work: interaction, timer, local resilience, reading and writing sessions, and
deriving every number from them. There is no server of our own.

### Firebase

- **Authentication:** email and password.
- **Firestore:** the database, the authoritative store of execution history.
- **Security rules** (`firebase/firestore.rules`): ownership and the shape of every write. They are the only thing that
  protects the data, so a change to what is stored changes them and their test.
- Project `executionos-f62a4`, region `southamerica-east1`, on the free plan.

### Repository

Single repository with explicit boundaries:

- `/frontend`
- `/mobile`
- `/firebase`
- `/docs`

Do not move responsibilities between layers without a concrete reason.

## Frontend Structure

`frontend/index.html` has one `<div id="root">` and loads `src/main.tsx`, which imports `style.css`.
All code lives in `frontend/src/`, one folder per feature.

```
src/
  main.tsx       connects the screen-change steps, sets the page language, starts React, then starts the app
  App.tsx        shows the screen that is active, and the parts above every screen
  config.ts      timing constants and the mobile media query
  firebase.ts    starts Firebase with the public identifiers of the project
  app/           startup.ts (restore sign-in, first screen), hooks.ts (steps around screen changes), favicon.ts, LoadingScreen
  lib/           pure helpers (durations, dates, validation, timing, errors, arrays, css, favicon, viewport), store.ts, dom.ts
  hooks/         shared React hooks
  i18n/          en.ts, es.ts, i18n.ts (see Frontend Texts)
  types/         shared types
  shared/        navigation (which screen shows), last-screen, floating message, modals, Header, Screen, ProgressRing,
                 SessionCard, LanguageToggle
  auth/          state, api, identity, logout, sign-out-watch, AuthShell, Register and Login screens
  session/       state, ui-state, records (live copy of the sessions), api (writes), timer, storage (active session +
                 offline queue), sync, plan, focus, review, MissionCard, Plan, Focus and Review screens
  dashboard/     api, stats (derives the numbers), dashboard (state and loading flows), chart-math, TrendChart,
                 SessionHistory, DashboardScreen
  streak/        api, calculate (derives the streak), streak (state and loading flows), StreakPopup, celebration,
                 pledges, StreakScreen
  settings/      SettingsMenu (desktop), SettingsScreen (phones), PasswordModal, password
```

- **Arrows go down.** `main` → `app` → features → `shared` → `lib` and `config`.
- **Logic and screens are separate.** A feature's logic (`dashboard.ts`, `streak.ts`, ...) is plain
  TypeScript with no React. Its components (`*.tsx`) only draw what the logic holds.
- **State outside React.** State that must survive a screen change, or that async flows read after
  an `await`, lives in a small store (`lib/store.ts`). Components read it with `useStore`.
  State that belongs to one visit of a screen (form errors, open menus) is `useState`.
- **Same file names in each feature.** `api.ts` holds the calls to Firebase and `state.ts` the stores.
- **Only the active screen is rendered.** `Screen` gives it its layout. Stylesheet rules use ids and
  classes, so components keep them. Some ids are built from the screen name (`plan-streak-btn`), so search for the
  suffix before removing a rule.
- **Hooks instead of upward imports.** `navigateTo` runs steps that features add with
  `addBeforeSwitchHook` (registered in `app/hooks.ts`).
- **Effects are for the outside world** (listeners, observers, timers) and always clean up.
  Everything else happens in event handlers.
- **Strict TypeScript.** No `any`. `as` only where database documents and browser storage enter
  (`session/records.ts`, `session/storage.ts`). Lint: `npm run lint` (typescript-eslint strict and the React hooks rules).

## Screens and Navigation

- Screens: `loading`, `register`, `login`, `plan`, `focus`, `review`, `streak`, `dashboard`, `settings` (phones only).
  There is no URL router. `screenStore` holds the screen, and `navigateTo` only follows the transitions
  that `shared/navigation.ts` allows.
- **Startup** (`app/startup.ts`): waits for Firebase to restore the sign-in. Not signed in goes to `login`. Signed in
  restores the running session, or returns to the last screen.
- Logout goes to `login`. So does a sign-in that Firebase ends by itself (`auth/sign-out-watch.ts`).
- The last screen is saved in `sessionStorage` (`shared/last-screen.ts`) and forgotten at logout.
- Reaching `login`, `register`, or `loading` clears the Dashboard data and stops listening to the sessions
  (`app/hooks.ts`).

## Streak Screen

- After a session is saved in Firestore, `loadStreakCelebration` reads the calendar of today. It is
  the first session of the day when today is a `work` day with exactly one session, and the streak grew from
  `current_streak - 1` to `current_streak`. A session queued offline skips the check.
- `review` → `streak` → `dashboard`. The Dashboard loads while the screen plays, and
  the saved message shows when the user leaves it.
- `pickPledge` picks the button text at random when the screen opens. Each pledge may have `fromStreak`, the first
  streak day it fits.
- The number rolls place by place from the right (`placesOf`). The timeline is CSS delays, and reduced motion skips it.

## Tab Icon

`lib/favicon.ts` draws the progress ring as an SVG data address, and `app/favicon.ts` follows the session stores and
changes the SVG link. The percentage comes from the session's timestamps, so a throttled tab shows the real progress at
its next tick. `public/favicon.svg` is the idle ring, and `favicon.png` is the fallback for browsers that cannot draw SVG.

## Frontend Tests

- `npm test` from `frontend/` runs Vitest once (`npm run test:watch` re-runs on save). The
  environment is jsdom, with Testing Library for components.
- A test sits next to the file it tests (`timer.ts` and `timer.test.ts`). Test files are also
  covered by `npm run typecheck` and `npm run lint`.
- Shared test setup is in `src/test/`. Before every test it puts every store back to its first
  state and clears `localStorage`. It sets the language to English, so texts in tests stay in English, and it stubs what jsdom lacks
  (`navigator.locks`, `IntersectionObserver`, `matchMedia`). `firebase.ts` fakes Firebase, so no test reaches the project.
- Dates run in the fixed timezone `America/Argentina/Buenos_Aires` (set in `vite.config.ts`).
  Timer tests use fake timers and a fake clock.
- Tests aim at behavior where a failure would hurt: formatting and validation, the timer, the
  saved session and offline queue, the streak and Dashboard numbers, the finish flow, and the focus-time
  box. Layout and most display-only components are not tested.
- GitHub Actions runs them in the `frontend` job (`.github/workflows/tests.yml`).

## Frontend Texts (i18n)

- Every text the user sees goes through `t('feature.name')`. No screen holds its own text.
  Our own small module, no library (`src/i18n/`).
- `en.ts` holds the English texts and decides which keys exist. Keys are grouped by feature.
  `es.ts` holds the Spanish texts, written with "tú". It has a text for every key (`es.test.ts` checks it, and
  that both have the same `{slots}`). A text missing there would fall back to English.
- Keys are typed. A wrong key fails `npm run typecheck`. A text with a `{slot}` needs its
  value: `t('review.target', { time })`.
- Components call `useT()`, so they redraw when the language changes. Plain code (logic
  files) imports `t`.
- **The language.** Spanish is the default. `setLanguage` saves it in `localStorage` (`executionOS_language`)
  and sets `<html lang>`. Settings and the Login and Register screens have the language choice (`shared/LanguageToggle.tsx`
  on the desktop menu, Login and Register).
- Plurals use two keys (`…One`, `…Other`) and the code picks one.
- **Dates and units.** `lib/dates.ts` formats dates with `Intl` and `getLocale()` (`es` or `en-US`).
  `lib/durations.ts` takes the units `min` and `seg` from keys (`common.minutesShort`, `common.secondsLong`).
- Not through `t()`: developer messages (`console.error`, thrown errors). They stay English.
- Store values that a screen turns into text (`pauseLabel`, `finishLabel`) stay as typed
  values. The screen calls `t()`.

## Data Model Principle

The database stores facts, not conclusions.

Store source information such as:

- Mission.
- Planned time.
- Actual time.
- Date/time.
- User ownership.

Prefer deriving values such as:

- Completion percentage.
- Completion status.
- Aggregated statistics.
- Dashboard metrics.

Do not create competing stored sources of truth for values that can reliably be
derived from source data.

## Data Model

```
users/{userId}                      email, username (only the imported accounts have this document)
users/{userId}/sessions/{id}        date (timestamp), mission, targetTimeSeconds, actualTimeSeconds
```

- A session belongs to the user in its path. The id is the `submissionId` the app created when the session finished, so
  saving it again writes the same document. Sessions imported without one are `legacy-<old id>`.
- A mission is 1 to 200 characters (the apps allow 50). The target is above 0, and the time worked is 0 or more.
- Imported users keep their old id as their Firebase id. `username` is kept for later and nothing reads it.

### Rules

A user reads and deletes their own sessions, creates them with exactly the four fields, and can change only the mission.
Times and dates never change. Nothing else is allowed: no one lists users or writes a user document.

`firebase/test-rules.mjs` checks this against the real project with two temporary accounts that it removes:
`npm test -- <service account key>` in `firebase/`. Deploy with `npm run deploy`. There is no emulator.

### Reading and writing

- **One live listener** per signed-in user (`session/records.ts`) holds every session. The first read waits for the
  server, at most 20 seconds, and after it only changes are read. The cache is in memory, so opening the app needs a
  connection.
- **Every number is derived on the device** from that list: the streak (`streak/calculate.ts`) and the Dashboard
  (`dashboard/stats.ts`), in the device's time zone. The History is paged 20 at a time from the same list.
- **Writes wait for the server** (`session/api.ts`) and fail after 20 seconds.

## Authentication

Firebase Authentication with email and password. The SDK keeps and renews the tokens: in the browser's storage on the
web, and in AsyncStorage on Android. We store no token ourselves.

- **Password policy:** 12 or more characters with upper and lower case, a number, and a symbol. Firebase enforces it, and
  the forms check it first. It is set in the project, not in the repository.
- **Password change** asks for the current password. Firebase ends the other devices' sign-in when their token expires,
  within an hour.
- **Login errors** do not say whether the account exists. Register does say that an email is already in use.
- **Imported accounts** kept their passwords: the import passed the old scrypt hashes to Firebase.

## Secrets

The identifiers in `firebase.ts` are public. A service account key skips the security rules: it stays outside the
repository, which is public, and so does every data backup.

## Type Boundaries

Both apps use strict TypeScript (`npm run typecheck`).

Use `as` only at genuine boundaries such as:

- Database documents and stored JSON.
- Weak third-party type information.
- Runtime-validated values static analysis cannot infer.

Do not use `as` to hide unclear application logic.

## Frontend State

Application state should have a clear source of truth.

Do not use rendered DOM state as application state when the value belongs to the
application's data model.

Keep persistent application state and temporary presentation state conceptually
separate.

Prefer data-driven rendering.

## Timer

Timer correctness is timestamp-based.

Elapsed time is derived from:

- Real timestamps.
- Accumulated paused time.
- Current session state.

A timer may update the display but must never determine elapsed-time
correctness. The Focus timer wakes up when the shown second changes
(`millisecondsUntilNextSecond` in `lib/timing.ts`), not on a fixed interval, so the
number is never late. A hidden tab catches up when it becomes visible.

## Active Session Persistence

An active work session can survive accidental reloads or tab closure.

Persist enough state to reconstruct the logical session accurately.

Reloading the page must not automatically create a new logical session.

## Offline Session Saves

Failed session saves may be queued locally and retried.

The queue is a resilience mechanism, not a second database.

Firestore remains authoritative.

## Streak

`calculateStreakStates` (`streak/calculate.ts`) walks the days from the first day worked to today. A day with work is
`work`. After work, a day without work is `rest` while the week (Monday to Sunday) has used fewer than two rest days,
then `missed`, which resets the streak. Today without work is `today`. The Dashboard summary has the days worked: the
distinct local days with a session in the period.

## Together

Together, a private app by the same owner, reads when finished sessions ended and how long they were.
`firebase/together-key.mjs` gives a person a key to a read-only account, and the security rules let that account read that
person's sessions and nothing else. Running it again replaces the key.

## Dynamic DOM

For dynamically generated elements, prefer event delegation when it creates a
simpler and more stable event model.

Attach listeners to stable parents and resolve intended actions through the event
target.

## UI Structure

HTML should reflect semantic responsibility.

CSS class names should describe stable intent rather than incidental layout
mechanisms.

Use a shared visual system for typography, spacing, borders, radii, semantic
colors, and interactions.

## Responsive Layout

Do not design around one exact viewport. The 1440×1024 Figma canvas is a prototyping tool, not a build limit.

Use fluid sizing where appropriate and verify the intended desktop range.

Values should come from design intent rather than browser zoom, monitor size, or
development-environment accidents.

### Phones

- There is one mobile layout, for windows up to 950 px wide. `MOBILE_MEDIA_QUERY` in `config.ts` and the
  `@media (max-width: 950px)` blocks under "Mobile Styles" at the end of `style.css` say the same number.
  `useIsMobile` reads it in React.
- The header is flat and full width. Its navigation moves to a floating pill at the bottom, with icons instead of
  text, and Settings is its third button and a screen.
- Desktop must stay as it is. A change for phones goes inside those blocks.

## Blur and Menus

- What floats over the page lets it show through, blurred by 10 px. The phone header, navigation and button back to the
  top use `--color-glass-bar` (35% color). Menus, the calendar, summary cards, modals and messages use `--color-glass`
  (80%). The desktop header keeps its own.
- A blurred element is the shape it draws: never blur a full-width wrapper around a smaller bar.
- Menus and summary cards take 0.15 s to appear and to leave. `useLeaving` keeps a closed one on screen while it leaves,
  and `PANEL_ANIMATION_MS` is the same time as in `style.css`.
- On Android, `BlurBackground` draws the same with `expo-blur`, and `AnimatedPanel` the same movement. A blur shows the
  content of a `BlurTargetView` and must not be inside it: `ScreenFrame` gives the screen, and the calendar gives its
  days to the summary of a day. Android 11 and older show the color without the blur.

## Mobile App

The Android app (`mobile/`) is the same product on a phone: the same account, the same data, and every screen of
the web app. iPhone and the app stores are not part of it.

- Expo SDK 58 and React Native, in strict TypeScript. Expo Router: each file in `src/app/` is a screen.
- A direct-install APK, built by EAS Build: `npm run build:android` (the `preview` profile of `eas.json`).
- Firebase JavaScript SDK, the same version as the web, so it runs in Expo Go.
- Checks: `npm run typecheck`, `npm run lint` and `npm test` from `mobile/`, also run by GitHub Actions.
- Tests run on Jest with `jest-expo`. Logic tests sit next to their code, and screen tests in `mobile/test/screens/`, because
  every file in `src/app/` is a screen. `mobile/test/firebase.ts` fakes Firebase, so no test reaches the project.
  The typed routes come from `.expo/types`, which `npx expo start` writes.

### Structure

```
src/
  app/           the screens. (auth)/ has login and register. (tabs)/ has plan, dashboard and settings.
                 focus, review and streak sit above the tabs
  components/    shared pieces
  hooks/ i18n/ lib/ types/   like the web
  auth/ session/ dashboard/ streak/ settings/   one folder per feature, like the web
  firebase.ts config.ts confirm.ts message.ts theme.ts
```

- **The web is the reference.** The logic of each feature is a copy of the web's, with the same file names. It is
  plain TypeScript, and state lives in the same small store (`lib/store.ts`). Only what a phone changes is different.
- **Navigation** is Expo Router. The tabs sit under a stack. The library's tab bar is hidden: `ScreenFrame` draws the
  header and `NavigationBar` over each tab's content, so both can blur it. Signed-in screens and signed-out screens are
  separate groups (`Stack.Protected`), so a lost sign-in leaves the signed-in screens at once. On Focus, Review and the
  streak screen, the Android back button does nothing, so work is never left running behind another screen.
- **Saved work** is in AsyncStorage: the sign-in, the active session, the offline queue and the language. A session
  that was running comes back paused after the app closes.
- **Timer.** Timestamp-based like the web, and it catches up when the app comes back. A local notification
  (`expo-notifications`) sets the alert at the target time, even when the phone is locked.
- **Texts.** A copy of the web's keys in `src/i18n/`. `useT()` returns one function for each
  language, so the React Compiler sees a change of language. The engine has no `Intl.RelativeTimeFormat`.
- **Icon and splash** are the teal ring of the web's tab icon, and the wordmark under it on the splash.

## Architecture Rule

Prefer the simplest architecture that correctly solves the current problem while
remaining understandable enough to change later.

Complexity must earn its place.
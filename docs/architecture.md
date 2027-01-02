# ExecutionOS — Architecture

## Purpose

This document records stable technical architecture and implementation patterns.

It says how the code is built today and the rules it follows. The reasons behind the big choices are in
`decisions.md`. Where the code does not follow a rule yet, `current-roadmap.md` lists it.

## System Architecture

### Frontend

- React and TypeScript (strict), built with Vite.
- Global stylesheets in `src/styles/`, one per area. See Styles below.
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

`frontend/index.html` has one `<div id="root">` and loads `src/main.tsx`, which imports `styles/index.css`.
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
  shared/        navigation (which screen shows), last-screen, floating message, modals, Screen, ProgressRing,
                 LanguageToggle
  header/        Header, and moving between its screens
  auth/          state, api, identity, logout, sign-out-watch, progress, layout, AuthShell, Register and Login screens
  session/       state, ui-state, records (live copy of the sessions), api (writes), timer, storage (active session +
                 offline queue), sync, plan, focus, review, MissionCard, TimePicker, CategoryPicker, Plan screen,
                 SessionScreen (Focus and Review), SessionRing, start-transition (Plan to Focus), transition
  dashboard/     api, stats (derives the numbers), dashboard (state and loading flows), chart-math, TrendChart,
                 SummaryCards, SessionHistory, SessionCard, EditMissionModal, DashboardScreen
  streak/        api, calculate (derives the streak), streak (state and loading flows), StreakPopup, celebration,
                 pledges, StreakScreen and its Flame and StreakWeek, FlameIcon
  settings/      SettingsMenu (desktop), SettingsScreen (phones), PasswordModal, password
```

- **Arrows go down.** `main` → `app` → features → `shared` → the base: `lib`, `hooks`, `i18n`, `types` and `config`.
  A layer imports from the ones below it, never from above, and features may use each other. The lint enforces it
  (`eslint.config.js`). A screen that needs the app layer gets it as a prop, as Login and Register get `onSignedIn`.
- **Logic and screens are separate.** A feature's logic (`dashboard.ts`, `streak.ts`, ...) is plain
  TypeScript with no React. Its components (`*.tsx`) only draw what the logic holds.
- **State outside React.** State that must survive a screen change, or that async flows read after
  an `await`, lives in a small store (`lib/store.ts`). Components read it with `useStore`.
  State that belongs to one visit of a screen (form errors, open menus) is `useState`.
- **Same file names across features.** `api.ts` holds a feature's calls to Firebase, and `state.ts` its stores when
  they are apart from its logic. `session/records.ts` is the one live read of the sessions.
- **Only the active screen is rendered.** `Screen` gives it its layout. Stylesheet rules use ids and
  classes, so components keep them. Some ids are built from the screen name (`plan-streak-btn`), so search for the
  suffix before removing a rule.
- **Hooks instead of upward imports.** `navigateTo` runs steps that features add with
  `addBeforeSwitchHook` (registered in `app/hooks.ts`).
- **Effects are for the outside world** (listeners, observers, timers) and always clean up.
  Everything else happens in event handlers.
- **Strict TypeScript.** No `any`. `as` only where database documents and browser storage enter
  (`session/records.ts`, `session/storage.ts`). Lint: `npm run lint` (typescript-eslint strict and the React hooks rules).

## Styles

`styles/index.css` imports the files in order, and the order decides which rule wins a tie: `base`, then one file per
area, then `mobile`, which holds the phone layout.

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

## From Plan to Focus

- Plan leaves the page when Focus comes. So `rememberPlan` measures Plan and copies it right before the session starts, and
  `playStart` (`start-transition.ts`) moves the copy and the parts over the real Focus. Focus shows when they arrive.
- When Focus opens in another way, such as after a reload, or with reduced motion on the web, nothing moves.
- On phones Plan fills what the keyboard leaves visible (`useVisibleArea`), so the card stands on the keyboard.
- On Android, `places.ts` measures both screens, `start-flight.ts` says where each text goes, and `StartTransition` draws the
  movement over Focus. The route has `from=plan` while it plays, and then the stack does not animate the screen. If the phone
  does not measure the texts in time, Focus shows without the movement.
- The sizes, delays and curves are the same in both apps, so change them in both.

## Focus and Review

- `focus` and `review` are two screens of `screenStore`, but `SessionScreen` draws both as two layers, `FocusLayer` and
  `ReviewLayer`. Only the layer that shows can be used. The other one is `inert`, with its own layout.
- Both layers have the ring, the mission, the target and the time. When the screen changes, `transition.ts` measures each
  one in both layers and moves it from one place to the other. `styles/session.css` moves what only one layer has.
  With reduced motion nothing moves.
- `reviewDesign` of the active session says how its Review looks: `ring` or `sheet`. `takeNextReviewDesign` gives a new
  session the design that the last one did not have. The last design is saved on the device, and the session keeps its
  own in the saved work.
- On Android, `app/session.tsx` is one route for both, and its `phase` parameter opens it on Review. `SharedPart` moves
  what both layers have, `Entering` what only one has, and `motion.ts` has the curves. The sizes, delays and curves are
  those of the web, so change them in both.

## Streak Screen

- After a session is saved in Firestore, `loadStreakCelebration` reads the calendar of today. It is
  the first session of the day when today is a `work` day with exactly one session, and the streak grew from
  `current_streak - 1` to `current_streak`. A session queued offline skips the check. `week` of the streak data has the
  state of each day of this week, for the row of days.
- `review` → `streak` → `dashboard`. The Dashboard loads while the screen plays, and
  the saved message shows when the user leaves it.
- `pickPledge` picks the button text at random when the screen opens. Each pledge may have `fromStreak`, the first
  streak day it fits.
- The number rolls place by place from the right (`placesOf`). The timeline is CSS delays, and reduced motion skips it.
- The flame is an SVG (`Flame`, and `FlameIcon` in the header). On the web the stylesheet moves its shapes with the CSS
  `d` property. On Android `Animated` does, with the same shapes. A change to a shape goes to both.
- On desktop the flame stands beside the rest, drawn for 1440 by 800. On phones the screen is one column, drawn for 390
  by 844. `--streak-size-unit` scales both to the window. The Android app draws the phone column with the same sizes and
  scales it whole, so change the sizes in both.

## Login and Register

- `AuthShell` on the web and `AuthScreen` on Android draw the header, the flame and the title around a form. The flame is
  the one of the streak screen. `auth/progress.ts` says how much of the form is filled in, which is the size of the flame.
- On phones, `auth/layout.ts` chooses the layout from the height the keyboard leaves and the measured height of the form:
  the flame above the title, beside it, or beside it without the header. It is the same file in both apps. Its heights are
  drawn by `styles/mobile.css` and by the styles of `AuthScreen`, so change them together.
- On the web the keyboard covers the page without resizing it. `useAuthLayout` follows `visualViewport`, and the page is fixed
  to that visible part. On Android `KeyboardAvoidingView` leaves that height.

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

## Data Model

The database stores facts: the mission, the category, the target, the time worked, the date and the owner. Completion, totals,
averages and streaks are derived from them, never stored.

```
users/{userId}                      email, username (only the imported accounts have this document)
users/{userId}/sessions/{id}        date (timestamp), mission, targetTimeSeconds, actualTimeSeconds,
                                    category (optional)
```

- A session belongs to the user in its path. The id is the `submissionId` the app created when the session finished, so
  saving it again writes the same document. Sessions imported without one are `legacy-<old id>`.
- A mission is 1 to 200 characters (the apps allow 50). The target is above 0, and the time worked is 0 or more.
- The category is `shallow` or `deep`. Sessions from before version 0.14, and from older installed apps, do not have the
  field.
- Imported users keep their old id as their Firebase id. `username` is kept for later and nothing reads it.

### Rules

A user reads and deletes their own sessions, creates them with exactly the fields above, and can change only the mission.
Times, dates and categories never change. Nothing else is allowed: no one lists users or writes a user document.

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

## Timer

Timer correctness is timestamp-based. Elapsed time comes from real timestamps, the paused time and the state of the
session. A tick only updates what is shown. The Focus timer wakes up when the shown second changes
(`millisecondsUntilNextSecond` in `lib/timing.ts`), not on a fixed interval, so the
number is never late. A hidden tab catches up when it becomes visible.

## Saved Work

- The running session is saved locally and survives a reload or a closed tab. Restoring it never starts a second one.
- A finished session that fails to save waits in a local queue and is sent again. The queue is a safety net, not a
  second database: Firestore is authoritative.

## Streak

`calculateStreakStates` (`streak/calculate.ts`) walks the days from the first day worked to today. A day with work is
`work`. After work, a day without work is `rest` while the week (Monday to Sunday) has used fewer than two rest days,
then `missed`, which resets the streak. Today without work is `today`. The Dashboard summary has the days worked: the
distinct local days with a session in the period.

## Together

Together, a private app by the same owner, reads when finished sessions ended and how long they were.
`firebase/together-key.mjs` gives a person a key to a read-only account, and the security rules let that account read that
person's sessions and nothing else. Running it again replaces the key.

## Layout

Layout is fluid: design for a range of windows, not for one. The 1440×1024 canvas is for prototypes.

### Phones

- There is one mobile layout, for windows up to 950 px wide. `MOBILE_MEDIA_QUERY` in `config.ts` and the
  `@media (max-width: 950px)` blocks of `styles/mobile.css` say the same number.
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
  and `PANEL_ANIMATION_MS` is the same time as in the stylesheets.
- On Android, `BlurBackground` draws the same with `expo-blur`, except that the header and the navigation are a little
  stronger, with a blur of 15 and 40% color. `AnimatedPanel` draws the same movement. A blur shows the
  content of a `BlurTargetView` and must not be inside it: `ScreenFrame` gives the screen, and the calendar gives its
  days to the summary of a day. Android 11 and older show the color without the blur.
- On Android, the menu of a session is not a `Modal`. It is part of the list, so it scrolls with its session and goes
  under the navigation. It is inside what the blur shows, so its color is solid. The day and the row that hold it get a
  `zIndex`, or the ones after them would cover it.
- On Android, place what opens in a `Modal` by its distance from the frame of `ScreenFrame`, never by `measureInWindow`
  alone: that measure includes the status bar in the installed app, but not in Expo Go.

## Mobile App

The Android app (`mobile/`) is the same product on a phone: the same account, the same data, and every screen of
the web app. iPhone and the app stores are not part of it.

- Expo SDK 58 and React Native, in strict TypeScript. Expo Router: each file in `src/app/` is a screen.
- A direct-install APK, built by EAS Build: `npm run build:android` (the `preview` profile of `eas.json`).
- Firebase JavaScript SDK, the same version as the web, so it runs in Expo Go.
- GitHub Actions runs the typecheck, the lint and the tests of `mobile/`.
- Tests run on Jest with `jest-expo`. Logic tests sit next to their code, and screen tests in `mobile/test/screens/`, because
  every file in `src/app/` is a screen. `mobile/test/firebase.ts` fakes Firebase, so no test reaches the project.
  The typed routes come from `.expo/types`, which `npx expo start` writes.

### Structure

```
src/
  app/           the screens. (auth)/ has login and register. (tabs)/ has plan, dashboard and settings.
                 session (Focus and Review) and streak sit above the tabs
  components/    shared pieces
  header/        AppHeader, NavigationBar, and the frame that puts them around a tab
  hooks/ i18n/ lib/ types/   like the web
  auth/ session/ dashboard/ streak/ settings/   one folder per feature, like the web
                 the layers are those of the web, with components/ in the place of shared/
  firebase.ts config.ts confirm.ts message.ts theme.ts
```

- **The web is the reference.** The logic of each feature is a copy of the web's, with the same file names. It is
  plain TypeScript, and state lives in the same small store (`lib/store.ts`). Only what a phone changes is different.
  A change to shared logic goes to both apps, with its tests.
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


# ExecutionOS — Changelog

Each version has one entry. Versions are named as `AGENTS.md` says.

## v0.15.0 — Plan Becomes Focus (Jan 2, 2027)

- The Plan card looks like the box of a chat. On phones it stands at the bottom, and follows the keyboard.
- The time is one tap: 1h, 1h 30m, 2h or 3h, or any other typed as HH:MM. It starts on 1h. On the web the digits now come
  in from the right, like in the Android app.
- The category is one button that changes between Deep and Shallow.
- Start Work turns Plan into Focus: the card becomes the ring, the mission and the time fly to their places, and the
  button splits into Pause and Stop. Deep work leaves with three red pulses, and shallow work with one.
- Enter starts the session.
- Focus and Review write a target of whole hours as "1h".

## v0.14.2 — Session Menu Under the Navigation (Jan 2, 2027)

- On phones, there is always space after the last session, so its menu opens above the navigation.
- In the Android app, the menu of a session scrolls with it and goes under the navigation, like on the web.
- On phones, the button back to the top hides while the menu of a session is open.
- On the web, the options of that menu use the font of the app.

## v0.14.1 — Clearer Session Details (Jan 1, 2027)

- The category of a session is a pill, and the time worked and the target are beside it, like "1h 14m / 1h 30m".
- The summary of a day has no dots. Its numbers are bright and what they count is gray.
- On desktop, the streak in the header has the same space on both sides, and above and below.

## v0.14.0 — Shallow or Deep (Jan 1, 2027)

- Plan asks for the category of the session: Shallow or Deep. Deep comes selected.
- The Dashboard shows the category of each session before its times. Sessions from before this version have none.

## v0.13.1 — Auth and Session Card Fixes (Jan 1, 2027)

- When the flame is beside the title on Login and Register, the title is aligned to the right.
- The field names of Login and Register are normal placeholders. They leave when there is text, and no longer move up.
- In the Android app, the sessions of a day have the same space above and below.

## v0.13.0 — Review Moves Out of Focus (Jan 1, 2027)

- Review has two new designs, and sessions take turns between them. In one, the ring of Focus shrinks and keeps the time
  inside. In the other, a sheet comes over the timer, and the ring gets bold.
- Focus turns into Review, and back, with an animation that carries the ring, the mission, the target and the time. On
  desktop and on phones, in the web and the Android app.
- When the target was reached, waves and sparks leave the ring, and the sheet design draws a check inside it.

## v0.12.0 — Flame on Login and Register (Jan 1, 2027)

- Login and Register have a new design, with the teal flame. It grows as the form is filled in and hops while it is sent. On desktop it stands beside the form.
- On phones, the flame is above the form. When the keyboard leaves little height, it moves to the left of the title. The button
  stays above the keyboard, unless the height is too short for the form, and then the page scrolls.
- Register checks each password requirement while you type.

## v0.11.4 — No Navigation Over the Keyboard (Jan 1, 2027)

- On Android, the bottom navigation hides while the keyboard is open, so it no longer covers the button of the Plan screen.

## v0.11.3 — Streak Screen on Desktop (Jan 1, 2027)

- On desktop, the streak screen has its own layout: a big flame on the left, and the number, the week and the button
  beside it.
- On phones, the web and the Android app draw the streak screen with the same sizes.

## v0.11.2 — Menus Under Their Buttons (Jan 1, 2027)

- On Android, the menus of the Dashboard open right under their button in the installed app and in Expo Go. Since v0.10.3
  they covered it in Expo Go.

## v0.11.1 — Gray Before Teal (Jan 1, 2027)

- On the streak screen, the circle of today is gray before it turns teal. Before, it was missing until it turned teal.

## v0.11 — Teal Flame (Jan 1, 2027)

- The streak screen has a new design: a teal flame that moves and grows with the streak, the number under it, the days of
  this week, and a teal button.
- The streak in the header has the same flame instead of an emoji.

## v0.10.3 — Card Borders (Jan 1, 2027)

- The Plan card and the cards of the Dashboard have the same border as the streak calendar.
- On Android, menus open right under their button instead of too far below it.
- On Android, the header and the navigation have a little more blur and color.

## v0.10.2 — Cleanup (Jan 1, 2027)

- No change in how the apps behave. Dead code and the shapes left from the old backend are gone, shared code no longer
  depends on features, the stylesheet is split by area, and the lint keeps the layers.

## v0.10.1 — Average Time per Day (Jan 1, 2027)

- The Dashboard shows the average time per day instead of per session. Days without work count, so it shows consistency.

## v0.10 — Phone Redesign (Jan 1, 2027)

- On phones, the bottom navigation is a floating pill with icons only, and Settings is its third button and its own screen.
- The phone header is flat and full width.
- Menus, the calendar and its day summary let the page show through, blurred, and animate as they open and close.
- The password window and the time question look tidier on phones.

## v0.9 — Firebase (Dec 31, 2026)

- Accounts and data moved to Firebase, with the existing users, passwords and sessions.
- The Landing, Rooms, Profile, following, Feedback and usernames are gone. Login and Register ask for email and password.
- A settings icon in the header opens a menu with language, password and logout.
- The mobile app's typecheck and lint run in GitHub Actions.

## v0.8 — Mobile (Dec 1, 2026)

- The web app works on phones: one layout up to 950 px wide, with the navigation at the bottom. Desktop stays the same.
- An Android app, installed from an APK, with the same account and backend. It has every screen of the web app except the Landing.
- Plan, Focus, Review, Dashboard, streak and calendar, in Spanish and English.
- Rooms, room sessions with check-ins, Profile, following, search, and Settings.
- A phone alert at the target time and at each check-in, even when the phone is locked.
- Room links open the app, and a link can be pasted in Join.
- The icon and the splash are the teal ring.

## v0.7 — Profile & Friends (Nov 19, 2026)

- A Profile screen with your streak, a 6-month heatmap, and the stats of the last 30 days.
- Follow people to see their profile. A private account needs your approval.
- A list of the people you follow, with a ring while they work, and their mission when you hover.
- Search users by username.
- Block users, and unblock them.
- Settings: username (once every 30 days), password, privacy, blocked users, language, feedback, and logout. They replace the account menu.

## v0.6.2 — Polish Details (Nov 15, 2026)

- A streak screen after the first session of the day, with the number rolling up beside the flame and a pledge for tomorrow (also after a room session).
- The tab icon is a progress ring that follows your session.
- Room Review has the layout of the Room screen, with the room stats and ranking in place at once.
- The Dashboard shows Days Worked instead of Avg. Completion, and short averages in seconds.
- Redesigned confirm and form modals, and Send Feedback opens as a modal.
- The check-in sound repeats every 10 seconds while it waits for an answer.

## v0.6.1 — Rebuild, Spanish & Landing (Nov 13, 2026)

- Landing page for visitors, and a picture beside Login and Register (with an invite card for room links).
- Spanish (the default) and English, with a language menu in the user menu.
- One shared header, and a reload returns to the last screen.
- Edit the mission of a saved session, and rename a room (owner only).
- Streak calendar: today in gray, total days worked, and a summary when hovering a day.
- Room session time counted on the device and checked by the server.
- One modal replaces the browser popups, and the Dashboard refreshes in place after a delete.
- Rewritten in strict TypeScript and React, with tests on both sides.
- Backend split by feature, generic 500 errors, and a safer register.
- Fixes: check-in sound, header shifting with the scrollbar, ring direction, button hover, loading wordmark.

## v0.6 — Co-DeepWork Rooms (Oct 24, 2026)

- Rooms: create, join with a link, leave, and owner-only delete, with link copy and refresh.
- Rooms screen with room cards and a live "working now" count.
- Room screen: four summary cards, mission card, ranking with member state rings, and a paginated room history.
- Option to hide your missions in a room.
- Room sessions held by the server: Start, Pause, Resume, Stop, Continue, and Finish.
- Hourly check-in popup with sound, and automatic saving when a session ends on its own, with a message when you return.
- Session recovery after a reload or a closed tab.
- Fast, optimistic session controls that retry and roll back on failure.
- Rooms and Room screens open instantly from cached data and refresh in the background.
- Floating messages for session results and errors.

## v0.5 — Visual Dashboard, Streaks, and UI Redesign (Oct 7, 2026)

- Dashboard periods: Week, Month, Year, and All Time (previous/next navigation
  for Week, Month, and Year).
- Trend chart with Time, Completion, and Sessions metrics.
- Responsive summary cards: focused time, sessions, average completion, and
  average session time.
- Paginated session history grouped by day, with daily summaries.
- Streak system and consistency calendar showing work and rest days (two rest
  days per week), available on Plan and Dashboard.
- Complete UI redesign: soft header, semantic colors, and redesigned Plan,
  Focus, Review, and auth screens.
- Header navigation switches between Plan and Dashboard.
- Send Feedback moved to the user menu.
- Loading, empty, and error states with retry.

## v0.4 — Polished UI & UX (Sep 13, 2026)

- Completely redesigned user interface.
- Progress ring around the focus timer.
- Defined CTA and reward colors.
- Sticky target time input, visible password toggle, local time, and ordered
  sessions.

## v0.3 — Account System, Session Deletion & Core UI (Aug 25, 2026)

- Account system: JWT authentication (access token plus httpOnly refresh cookie), live on Render and Turso.
- User menu with username and logout.
- Delete past sessions from the dashboard, with confirmation.
- Consistent minimal styling for loading, register, and login screens.
- Fixed dashboard data parsing and rendering bugs from the move to the real database schema.
- Local HTTPS setup for testing the full auth flow against a local backend.

## v0.2 — Backend, Memory, Dashboard & Robustness (Jul 2, 2026)

- Every finished session is saved to a JSON file.
- Dashboard with weekly stats and a scrollable session list.
- Interrupted sessions are restored after a page reload.
- Timer stays accurate when the tab is in the background.

## v0.1 — MVP Demo (Jun 12, 2026)

- Plan screen: mission, target time, and start.
- Focus screen: live timer, pause/resume, and stop.
- Review screen: target vs actual time, completion, status, and continue/finish.

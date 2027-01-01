# ExecutionOS — Decisions

Choices that would be easy to undo by accident, and why we made them. Newest first.

Add an entry when a choice rules out other ways of doing something. Do not rewrite an old entry: add one that replaces
it. How things work today is in `product.md` and `architecture.md`.

## 2027-01-01 — A decisions log replaces the design principles

The design principles repeated `product.md` and did not settle real choices. Their few own ideas moved to
`product.md`, and decisions are written down here.

## 2027-01-01 — The Dashboard averages time per day, over every day so far

It replaces the average time per session. The Dashboard is there to show consistency, so days without work lower the
number. Days before the first session do not count.

## 2026-12-31 — Firebase replaces our own backend

Flask and Turso are gone, and the apps talk to Firebase Authentication and Firestore. Render cost money, and the data
is simple enough for Firestore. Security rules now do what the server did.

## 2026-12-31 — Rooms, Profile, Landing and usernames are removed

The product is about tracking deep work and rewarding consistency. Less code, and the effort goes to that.

## 2026-12-31 — We maintain an Android app instead of a backend

With no server to look after, the testing and quality effort goes to the Android app.

## From the start — Saved times never change

Only the mission of a saved session can be edited. A history that can be rewritten stops proving anything.

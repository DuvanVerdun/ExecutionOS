# ExecutionOS — Decisions

Choices that would be easy to undo by accident, and why we made them. Newest first.

Add an entry when a choice rules out other ways of doing something. Do not rewrite an old entry: add one that replaces
it. How things work today is in `product.md` and `architecture.md`.

## 2027-01-02 — Plan is a composer, and it becomes Focus

The old card looked weird and its Shallow and Deep picker was too big. Plan exists to start a session, so it has to call
for that, and on phones it has to feel like a phone app. Of three designs (a ring, a composer and a ruler) the composer
won, because it looks like a chat. The preset times are 1h, 1h 30m, 2h and 3h. Starting is not a change of screen: Plan
turns into Focus, like Focus turns into Review.

## 2027-01-02 — The menu of a session is a layer under the navigation

It could cover the navigation in the Android app, and on the web the navigation covered its options. The menu now scrolls
with its session in both, and the history always keeps space at its end, so the menu of the last session fits.

## 2027-01-01 — Only the category of a session is a pill

Category, time and target were hard to tell apart as one line with dots. A pill for each was the other option, but three
in every row would crowd the list. The times are one unit beside the pill, with the time worked brighter.

## 2027-01-01 — Commit messages say what changed, and tags hold the version

They follow `feat(frontend): ...`. For a while the commits of a version were only its number, but tagging and describing a
change are different things. The commits already on `main` stay as they are.

## 2027-01-01 — Sessions saved before categories stay without one

Every new session is Shallow or Deep. The older ones are not filled in with a guess: they have no category and show none.

## 2027-01-01 — The README shows four phone screens above the web dashboard

Plan, Focus, Review and the calendar, in one image without the bars of the phone. They follow the product loop. The phone
Dashboard is left out because the web one below shows the same. The screenshots stay in Spanish, as they were taken.

## 2027-01-01 — Development happens on Windows, not in WSL

The project moved to a fresh clone on Windows, so the checks run there too. Node is installed directly, without nvm.

## 2027-01-01 — The field names of Login and Register are normal placeholders

They leave when there is text. They do not move to the top border, because the background of the field is not the
background of the screen, and the name would look weird there. Screen readers still hear the name.

## 2027-01-01 — Sessions take turns between two Review designs

Both the ring and the sheet over the timer were liked, so both stay. They change with each session instead of with the
hour of the day, which was the other option. A session keeps its design until it is finished, also when it goes back to
Focus. In the sheet design, the ring gets twice as thick on Review, and the check is as thick as the ring.

## 2027-01-01 — Login and Register have the flame

It was chosen over two other designs: the Focus ring around the form, and a calendar beside it. With a tall keyboard the
flame goes to the left and the title to its right, so that nothing breaks. The flame is no longer only the sign of the streak.

## 2027-01-01 — Phone designs look the same on the web and in the Android app

They are one product on a phone. A change to a phone screen goes to both. The stronger header and navigation of the Android app stay as
the one exception.

## 2027-01-01 — The streak flame is our own teal drawing, without a face

It replaces the emoji on the streak screen and in the header, and the button of that screen is teal too. It was chosen
over three other designs: a ring of the week, a tower of days and a pulse line. Do not bring back an emoji, the red
flame or a face.

## 2027-01-01 — On Android, the navigation hides while the keyboard is open

It sat right above the keyboard and covered the button that starts the work.

## 2027-01-01 — On Android, the header and the navigation are stronger than on the web

They have 5 points more blur and color. The web keeps its own, on desktop and on phones, because only the Android app
was asked to change. Do not match them again.

## 2027-01-01 — The code is held to written standards, and the lint enforces what it can

The goal is code as clean as possible. A rule learned while cleaning goes into `engineering-standards.md`, so later
changes follow it.

## 2027-01-01 — Every change goes through a branch and a pull request

Small ones too. `main` is what is live, and it requires the checks before anything lands on it.

## 2027-01-01 — A change is finished when it is on `main`

Try it, pass the checks, merge and delete the branch, without asking for each step, unless told otherwise. The Android
APK is built only when asked.

## 2027-01-01 — Versions are MAJOR.MINOR.PATCH

A small change takes the last number even when it is not a fix.

## 2027-01-01 — A decisions log replaces the design principles

The design principles repeated `product.md` and did not settle real choices. Their few own ideas moved to
`product.md`, and decisions are written down here.

## 2027-01-01 — The Dashboard averages time per day, over every day so far

It replaces the average time per session. The Dashboard is there to show consistency, so days without work lower the
number. Days before the first session do not count.

## 2027-01-01 — On phones, Settings is a screen and the navigation floats

The navigation is a pill with icons only, the header is flat, and what floats over the page is blurred. Desktop does not
change.

## 2026-12-31 — Firebase replaces our own backend

Flask and Turso are gone, and the apps talk to Firebase Authentication and Firestore. Render cost money, and the data
is simple enough for Firestore. Security rules now do what the server did.

## 2026-12-31 — Rooms, Profile, Landing and usernames are removed

The product is about tracking deep work and rewarding consistency. Less code, and the effort goes to that.

## 2026-12-31 — We maintain an Android app instead of a backend

With no server to look after, the testing and quality effort goes to the Android app.

## 2026-12-31 — Together reads finished sessions, and nothing else

The other app only needs when a session ended and how long it was. It gets a read-only key for one person's sessions.

## From the start — Saved times never change

Only the mission of a saved session can be edited. A history that can be rewritten stops proving anything.

# ExecutionOS — Product

## What ExecutionOS Is

ExecutionOS is a system for helping people execute consistently toward meaningful goals.

It turns intentional work into a visible feedback loop:

Plan → Focus → Review → Dashboard → Repeat

The product is not primarily a task manager, timer, analytics dashboard, or productivity tracker.

Those are components of a larger system whose purpose is to help someone repeatedly do the work they intended to do and see that execution clearly over time.

## The Problem

People often know what they want to work toward but struggle to execute consistently.

Common failure modes include:

- Planning without following through.
- Working without clear intention.
- Losing awareness of previous effort.
- Depending on motivation instead of feedback.
- Being unable to see whether consistency is actually improving.

Most productivity tools make it easy to record tasks or time.

ExecutionOS should make execution itself visible.

## Product Promise

ExecutionOS makes consistency visual and rewarding.

A user should be able to answer:

- What did I intend to do?
- Did I actually do it?
- How consistently have I been executing?
- Am I improving over time?
- What should I do next?

The system should make progress understandable without encouraging dishonest or meaningless metrics.

## Core Loop

### 1. Plan

Define the meaningful work to execute.

Planning should create enough clarity to begin without becoming an activity that replaces execution.

Plan asks for the mission, the time and the category in one card. The time is one of four buttons (1h, 1h 30m, 2h, 3h) or
any other typed as HH:MM. Only the mission has to be filled in: the time starts on 1h.

### 2. Focus

Execute the planned work with minimal distraction.

The timer supports execution, but elapsed time is not the product by itself.

### 3. Review

Record what actually happened.

The system should distinguish intention from reality instead of rewriting history to make performance look better.

### 4. Dashboard

Transform execution history into useful visual feedback.

The dashboard should make patterns, consistency, progress, and previous work easy to understand.

Raw statistics are useful only when they help the user interpret behavior.

### 5. Repeat

Use the feedback from previous execution to continue working intentionally.

Each cycle should make the next cycle clearer.

## Primary User

ExecutionOS is for someone who:

- Has meaningful goals or projects.
- Values focused work.
- Wants to become more consistent.
- Wants evidence of execution rather than motivational claims.
- Benefits from seeing progress accumulate over time.

The product should remain useful to a serious individual user before expanding toward broader use cases.

## User Outcome

ExecutionOS succeeds when the user becomes better at consistently executing meaningful work.

The desired outcome is not simply:

- More sessions.
- More tracked hours.
- Longer streaks.
- More dashboard activity.

Those metrics are useful only when they represent genuine execution.

The product should reinforce behavior rather than encourage gaming the measurement system.

## Product Principles

### Execution over planning

Planning exists to enable action.

Do not let preparation become a substitute for doing the work.

### Feedback over motivation

The system should provide evidence of behavior.

Users should not need artificial encouragement when clear progress can provide meaningful feedback.

### Visibility over raw data

Numbers alone are not enough.

Important patterns should be understandable visually and over time.

### Honest records over convenient records

Historical execution should represent what actually happened.

Features that make the product more convenient should not weaken the meaning of the data.

### Simplicity over feature accumulation

Every feature should justify how it strengthens the core loop.

Do not expand ExecutionOS into a general productivity suite without a clear reason.

### Behavior before polish

The underlying product behavior must work correctly before visual refinement becomes the priority.

Polish should improve comprehension, continuity, trust, or motivation rather than exist only as decoration.

### The whole journey

Every screen has its loading, empty and error states. Every action shows what happened and leaves a way back.

Keep the friction that protects the user, such as confirming before something is lost.

## Product Boundaries

ExecutionOS is centered on personal execution. Every session belongs to the user's personal history, dashboard, and streak.

It is not trying to become:

- A general-purpose project management platform.
- A team collaboration suite.
- A calendar replacement.
- A complete task-management system.
- A social network.
- A gamification system detached from real execution.

These boundaries may change if real user evidence creates a reason to change them.

## Platform

The web app works on desktop and on phones. Design canvas: 1440×1024, for Figma prototypes. Up to 950 px wide it has a
phone layout, with a floating navigation bar at the bottom: Plan, Dashboard and Settings. See `docs/architecture.md`.

The Android app has everything the web app has. It uses the same account, and it is installed from an
APK file, not from a store. There is no iPhone app.

Languages: Spanish (the default) and English, chosen in Settings or on Login and Register.

## Glossary

- **Session:** one timed run on a mission.
- **Mission:** what you plan to work on.
- **Category:** the kind of work of a session, Shallow or Deep. It is chosen on Plan, where Deep comes selected, and does
  not change after the session is saved. Sessions from before version 0.14 have none.
- **Target time:** the time you set as your goal for the session.
- **Actual time:** time the timer really ran. Paused time never counts.
- **Streak:** the days worked in a row. Rest days do not break it.
- **Rest day:** a day without work that the week allows. A week has two.
- **Missed day:** the third day without work in a week. It restarts the streak.

## Entry and Settings

- Signed out, the app opens Login, with a link to Register. Both ask for email and password only.
- A password has 12 or more characters with upper and lower case, a number, and a symbol. Register checks each one while you type.
- The teal flame stands on both screens. It grows as the form is filled in and hops while it is sent.
- Settings has the language, change password, and logout. On desktop it is a menu that the gear in the header opens. On
  phones and in the Android app it is a screen, opened from the bottom navigation.
- Changing the password asks for the current one, and signs you out of your other devices within an hour.

## Android App

- The same account and data as the web. Sign in on either one.
- At the target time of a running session, the phone shows an alert, even when it is locked.
- A session that was running when the app closed comes back paused.

## Streak and Calendar

- A day with a session counts as worked. The streak is the days worked in a row.
- A week (Monday to Sunday) has two rest days that do not accumulate. The third day without work is a missed day and restarts the streak.
- Today without work is gray: it is still open.
- The calendar also shows the total days worked, the rest days left this week, and the sessions and time of a day when you hover or tap it.
- The Dashboard stats for a period are time focused, sessions, days worked (days with at least one session), and average time per day.
- The average time per day counts every day of the period so far, worked or not, starting at your first session ever.
- The first session of the day opens a streak screen before the Dashboard. The streak number rolls up under a teal flame, which grows with the streak until day 10. Below are the days of this week, and the button gives a pledge to come back tomorrow. On desktop the flame is beside all that. A session saved only on this browser skips it.

## Editing and Navigation

- The mission of a saved session can be edited from the Dashboard. Times never change.
- On desktop, one header on Plan and Dashboard holds the navigation, the streak, and the settings. On phones, the header
  holds the streak, and the navigation is at the bottom.
- A reload returns to the last Plan, Dashboard or Settings screen, until the tab closes.
- Confirmations use one modal, not the browser's popup. Forms (edit mission, change password) open as centered modals, and clicking outside closes them.
- The tab icon is a ring: whole teal when no session runs, and the progress of the session while one does, with a pause mark when it is paused.

## Product Decision Test

Before adding or changing something, ask:

1. What user problem does this solve?
2. What behavior should improve?
3. Which part of the core loop does it strengthen?
4. What evidence suggests the problem is real?
5. Does the solution introduce unnecessary complexity?
6. Could it weaken the integrity of execution data?
7. How will we know whether the change worked?

If those questions cannot be answered clearly, the feature probably needs more understanding before implementation.

## Success

ExecutionOS is successful when users can look at the product and clearly understand their execution history, feel the accumulated effect of consistency, and use that feedback to continue doing meaningful work.

The ultimate product is not the dashboard or the timer.

It is the repeated behavior the system helps create.

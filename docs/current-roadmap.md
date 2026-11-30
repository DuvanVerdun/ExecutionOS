# ExecutionOS — Current Roadmap

## Current State

**v0.7 (Profile & Friends) is shipped and live in production.**

- It shipped Nov 19, 2026, see `docs/changelog.md`.
- Technical design is in `docs/architecture.md`, and behavior in `docs/product.md`.

## AccPal Integration

A backend change outside the version plan, **not live until it is deployed and the keys
are set**. AccPal, a private accountability app by the same owner, reads the finished
work time of its users. ExecutionOS stays the source of truth.

### Contract

`GET /api/integrations/work-sessions` with the header `X-Integration-Key`.

```json
{
  "success": true,
  "username": "ana",
  "sessions": [
    { "date": "2026-10-27T12:00:00.000", "actual_time_seconds": 3600 }
  ]
}
```

- The whole history in one answer, oldest first. No missions, targets, or ids.
- `date` is when the session ended, in UTC with no `Z`. AccPal converts it to local time.
- Sessions with no time worked are left out. A running session does not count.
  Overdue room sessions are finalized first.
- A wrong or missing key answers `401` "Invalid integration key". An unexpected failure
  answers a generic `500`. Every answer has `Cache-Control: no-store`.

### Keys

- Set on the server in `INTEGRATION_KEYS`, written as `user_id:key,user_id:key`. They
  use user ids because a username can change.
- A key under 32 characters or a malformed entry is ignored. With the variable unset,
  nobody gets in.
- A key grants only this read of that user. It is not a sign-in, it does not depend on
  the password, and it works until it is removed.
- No new table, migration, screen, CORS change, rate limit, or pagination.

### Setup

1. Deploy the backend.
2. Look up each user id: `SELECT id, username FROM users WHERE username IN (...);`
3. Create one key per user: `python -c "import secrets; print('xos_' + secrets.token_urlsafe(32))"`
4. Set `INTEGRATION_KEYS` on Render and redeploy.
5. Each user pastes their key into AccPal.

## Next

**v0.8 — Mobile Version** is next.

While a version is in progress, its plans live in this file. At ship, each one moves
to the doc that owns it.

### Left over from v0.7

- **Landing and Auth** do not mention profiles or friends yet.
- **Hide your mission** from the people who follow you, as in rooms.
- **Spanish and English copy** of the Profile and Settings is not reviewed.
- **Streaks of other people** use your time zone, so they can differ from theirs.
- **The list of people you follow** reads all their sessions. Make it lighter when it grows.
- **Register** checks the password rules only on the page, not on the server.

### Left over from v0.6.2

- **Landing feedback.** The effects when sections come into view, the glow of the last
  card, and other window sizes.
- **Generic invite card.** Showing the room's name needs an endpoint that answers
  without a sign-in.
- **Static creator card on the Landing.** Showing the creator's real session is a later idea.
- **Backend messages are not translated.**
- **Lift on main buttons on hover.**

### Deferred or parked

- **Forgot password with an email code.** Needs an email service and a domain. It
  also completes the fix so that Register does not reveal whether an account exists.
- **Room "working now" instead of average time on the summary card:** wait for real
  user feedback.
- **Ask AI to analyze the UI** and **ask AI what changes it would make to the
  product:** parked indefinitely.

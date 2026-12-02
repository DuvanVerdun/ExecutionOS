from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC, datetime, timedelta
from typing import Any, cast

import pytest
from flask import Flask
from flask.wrappers import Response
from helpers import (
    Account,
    body,
    call,
    create_room,
    list_sessions,
    make_account,
    seed_session,
    start_room_session,
)
from sqlalchemy import select
from sqlalchemy.orm import Session as OrmSession

from executionos.extensions import db
from executionos.models import ActiveRoomSession

WORK_URL = "/api/integrations/work-sessions"
ANA_KEY = "a" * 40
BEA_KEY = "b" * 40


@dataclass(frozen=True)
class People:
    app: Flask
    ana: Account
    bea: Account


@pytest.fixture
def people(app: Flask) -> People:
    """Two users, each with a key set on the server."""
    ana = make_account(app, "ana")
    bea = make_account(app, "bea")
    app.config["INTEGRATION_KEYS"] = f"{ana.user_id}:{ANA_KEY}, {bea.user_id}:{BEA_KEY}"
    return People(app, ana, bea)


def read_work(app: Flask, key: str | None) -> Response:
    """Ask for the work sessions the way another server does: no sign-in, only the key."""
    headers = {} if key is None else {"X-Integration-Key": key}
    return app.test_client().get(WORK_URL, headers=headers)  # type: ignore[reportUnknownMemberType]


def work_sessions(app: Flask, key: str = ANA_KEY) -> list[dict[str, Any]]:
    return cast(list[dict[str, Any]], body(read_work(app, key))["sessions"])


def test_the_key_returns_only_the_end_and_length_of_its_users_sessions(people: People):
    ana, bea = people.ana, people.bea
    seed_session(ana.user_id, datetime(2026, 10, 28, 2, 30, 15, 250000, tzinfo=UTC), 1200, mission="private")
    seed_session(ana.user_id, datetime(2026, 10, 27, 12, 0, tzinfo=UTC), 3600)
    seed_session(ana.user_id, datetime(2026, 10, 29, 9, 0, tzinfo=UTC), 0)
    seed_session(bea.user_id, datetime(2026, 10, 27, 12, 0, tzinfo=UTC), 99)

    result = read_work(people.app, ANA_KEY)

    assert result.status_code == 200
    assert result.headers["Cache-Control"] == "no-store"
    assert body(result) == {
        "success": True,
        "username": "ana",
        "sessions": [
            {"date": "2026-10-27T12:00:00.000", "actual_time_seconds": 3600},
            {"date": "2026-10-28T02:30:15.250", "actual_time_seconds": 1200},
        ],
    }


def test_each_key_reads_only_its_own_user(people: People):
    seed_session(people.bea.user_id, datetime(2026, 10, 27, 12, 0, tzinfo=UTC), 99)

    result = body(read_work(people.app, BEA_KEY))

    assert result["username"] == "bea"
    assert [session["actual_time_seconds"] for session in result["sessions"]] == [99]
    assert work_sessions(people.app, ANA_KEY) == []


def test_the_whole_history_comes_in_one_answer(people: People):
    start = datetime(2025, 1, 1, 12, 0, tzinfo=UTC)
    for index in range(45):
        seed_session(people.ana.user_id, start + timedelta(days=index * 10), 60)

    assert len(work_sessions(people.app)) == 45


def test_a_deleted_session_disappears(people: People):
    seed_session(people.ana.user_id, datetime(2026, 10, 27, 12, 0, tzinfo=UTC), 3600)
    session_id = list_sessions(people.ana)[0]["id"]

    call(people.ana, "DELETE", f"/api/delete-session/{session_id}")

    assert work_sessions(people.app) == []


def test_an_overdue_room_session_is_saved_before_answering(people: People):
    start_room_session(people.ana, create_room(people.ana)["id"])
    paused_at = datetime.now(UTC) - timedelta(hours=2)
    running = db.session.execute(select(ActiveRoomSession)).scalar_one()
    running.started_at = paused_at - timedelta(minutes=10)
    running.paused_at = paused_at
    running.last_interaction_at = paused_at
    running.last_interaction_actual_seconds = 600
    running.last_heartbeat_at = paused_at
    db.session.commit()

    sessions = work_sessions(people.app)

    assert [session["actual_time_seconds"] for session in sessions] == [600]


def test_a_running_session_does_not_count(people: People):
    start_room_session(people.ana, create_room(people.ana)["id"])

    assert work_sessions(people.app) == []


@pytest.mark.parametrize("key", [None, "", "wrong", "a" * 39, "a" * 41, "c" * 40, "a" * 5000])
def test_a_missing_or_wrong_key_reads_nothing(people: People, key: str | None):
    result = read_work(people.app, key)

    assert result.status_code == 401
    assert body(result) == {"success": False, "error": "Invalid integration key"}


@pytest.mark.parametrize("configured, key", [
    (None, ""),
    ("", ""),
    ("1:short", "short"),
    (ANA_KEY, ANA_KEY),
    (f":{ANA_KEY}", ANA_KEY),
    (f"ana:{ANA_KEY}", ANA_KEY),
    ("1:", ""),
])
def test_a_missing_or_malformed_setting_lets_nobody_in(app: Flask, configured: str | None, key: str):
    make_account(app, "ana")
    if configured is not None:
        app.config["INTEGRATION_KEYS"] = configured

    assert read_work(app, key).status_code == 401


def test_a_key_set_for_a_user_who_does_not_exist_is_refused(app: Flask):
    app.config["INTEGRATION_KEYS"] = f"999:{ANA_KEY}"

    assert read_work(app, ANA_KEY).status_code == 401


def test_an_access_token_is_not_a_key(people: People):
    assert read_work(people.app, people.ana.token).status_code == 401


def test_a_key_is_not_a_sign_in(people: People):
    result = people.app.test_client().get(  # type: ignore[reportUnknownMemberType]
        "/api/account", headers={"Authorization": f"Bearer {ANA_KEY}"}
    )

    assert result.status_code in (401, 422)


def test_an_unexpected_failure_stays_generic(people: People, monkeypatch: pytest.MonkeyPatch):
    def explode(*args: Any, **kwargs: Any) -> None:
        raise RuntimeError("SECRET-INTERNAL-DETAIL")

    monkeypatch.setattr(OrmSession, "execute", explode)

    result = read_work(people.app, ANA_KEY)

    assert result.status_code == 500
    assert "SECRET" not in result.get_data(as_text=True)  # type: ignore[reportUnknownMemberType]

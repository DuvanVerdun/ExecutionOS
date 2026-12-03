from __future__ import annotations

from datetime import UTC, datetime, timedelta
from typing import Any

import pytest
from flask import Flask
from flask.testing import FlaskClient
from flask.wrappers import Response
from helpers import USER, body, call, list_sessions, login, make_account, make_test_app, refresh, session_payload

from executionos.account.service import generate_temporary_password

ADMIN_KEY = "k" * 40


def admin_add(client: FlaskClient[Response], payload: dict[str, Any], key: str | None = ADMIN_KEY) -> Response:
    headers = {} if key is None else {"X-Admin-Key": key}
    return client.post("/api/admin/sessions", json=payload, headers=headers)  # type: ignore[reportUnknownMemberType]


def admin_reset(client: FlaskClient[Response], payload: dict[str, Any], key: str | None = ADMIN_KEY) -> Response:
    headers = {} if key is None else {"X-Admin-Key": key}
    return client.post("/api/admin/reset-password", json=payload, headers=headers)  # type: ignore[reportUnknownMemberType]


@pytest.fixture
def admin_app(app: Flask) -> Flask:
    app.config["ADMIN_API_KEY"] = ADMIN_KEY
    return app


def test_the_admin_key_adds_a_session_to_the_users_history(admin_app: Flask):
    ana = make_account(admin_app, "ana")

    result = admin_add(admin_app.test_client(), {"username": " Ana ", **session_payload()})

    assert result.status_code == 201
    assert result.headers["Cache-Control"] == "no-store"
    assert [s["mission"] for s in list_sessions(ana)] == ["write tests"]


def test_a_repeated_submission_is_stored_once(admin_app: Flask):
    ana = make_account(admin_app, "ana")
    payload = {"username": "ana", **session_payload(submissionId="0b5d7a8e-6f4c-4d55-9d0a-2f3d6c1b7a10")}

    first = admin_add(admin_app.test_client(), payload)
    second = admin_add(admin_app.test_client(), payload)

    assert (first.status_code, second.status_code) == (201, 200)
    assert len(list_sessions(ana)) == 1


@pytest.mark.parametrize("key", [None, "", "wrong", "k" * 39, "k" * 41])
def test_a_missing_or_wrong_key_looks_like_a_route_that_does_not_exist(admin_app: Flask, key: str | None):
    ana = make_account(admin_app, "ana")

    result = admin_add(admin_app.test_client(), {"username": "ana", **session_payload()}, key)

    assert result.status_code == 404
    assert list_sessions(ana) == []


@pytest.mark.parametrize("configured", [None, "", "short-key"])
def test_the_route_is_off_without_a_long_enough_configured_key(configured: str | None):
    app = make_test_app()
    if configured is not None:
        app.config["ADMIN_API_KEY"] = configured

    result = admin_add(app.test_client(), {"username": "ana", **session_payload()}, configured or "")

    assert result.status_code == 404


def test_a_user_access_token_is_not_enough(admin_app: Flask):
    ana = make_account(admin_app, "ana")

    result = admin_app.test_client().post(  # type: ignore[reportUnknownMemberType]
        "/api/admin/sessions",
        json={"username": "ana", **session_payload()},
        headers={"Authorization": f"Bearer {ana.token}"},
    )

    assert result.status_code == 404


def test_an_unknown_user_is_not_found(admin_app: Flask):
    result = admin_add(admin_app.test_client(), {"username": "nobody", **session_payload()})

    assert result.status_code == 404
    assert body(result)["success"] is False


FUTURE = (datetime.now(UTC) + timedelta(days=1)).isoformat()


@pytest.mark.parametrize("overrides", [
    pytest.param({"date": FUTURE}, id="future date"),
    pytest.param({"actualTimeSeconds": -1}, id="negative time"),
    pytest.param({"mission": " "}, id="blank mission"),
    pytest.param({"username": None}, id="no username"),
])
def test_invalid_data_is_rejected_and_not_saved(admin_app: Flask, overrides: dict[str, Any]):
    ana = make_account(admin_app, "ana")

    result = admin_add(admin_app.test_client(), {"username": "ana", **session_payload(), **overrides})

    assert result.status_code == 400
    assert list_sessions(ana) == []


def test_a_big_body_is_refused(admin_app: Flask):
    ana = make_account(admin_app, "ana")

    result = admin_add(admin_app.test_client(), {"username": "ana", **session_payload(), "junk": "x" * 5000})

    assert result.status_code == 413
    assert list_sessions(ana) == []


def test_a_reset_gives_a_temporary_password_that_replaces_the_old_one(admin_app: Flask):
    make_account(admin_app, "ana")

    result = admin_reset(admin_app.test_client(), {"username": " Ana "})

    temporary_password = body(result)["temporary_password"]
    assert (result.status_code, result.headers["Cache-Control"]) == (200, "no-store")
    assert login(admin_app.test_client(), "ana", USER["password"]).status_code == 401
    assert login(admin_app.test_client(), "ana", temporary_password).status_code == 200


def test_every_reset_gives_a_different_password(admin_app: Flask):
    make_account(admin_app, "ana")

    passwords = {body(admin_reset(admin_app.test_client(), {"username": "ana"}))["temporary_password"] for _ in range(3)}

    assert len(passwords) == 3


def test_a_reset_signs_the_user_out_everywhere(admin_app: Flask):
    ana = make_account(admin_app, "ana")
    other_device = admin_app.test_client()
    login(other_device, "ana", USER["password"])

    admin_reset(admin_app.test_client(), {"username": "ana"})

    assert refresh(ana.client).status_code == 403
    assert refresh(other_device).status_code == 403


def test_generated_passwords_follow_the_password_rules(admin_app: Flask):
    ana = make_account(admin_app, "ana")
    current = USER["password"]

    for _ in range(25):
        generated = generate_temporary_password()
        change = call(ana, "PATCH", "/api/account/password", {"currentPassword": current, "newPassword": generated})
        assert change.status_code == 200
        current = generated


@pytest.mark.parametrize("key", [None, "", "wrong", "k" * 39, "k" * 41])
def test_a_reset_without_the_key_looks_like_a_route_that_does_not_exist(admin_app: Flask, key: str | None):
    make_account(admin_app, "ana")

    result = admin_reset(admin_app.test_client(), {"username": "ana"}, key)

    assert result.status_code == 404
    assert login(admin_app.test_client(), "ana", USER["password"]).status_code == 200


def test_a_reset_is_off_without_a_configured_key():
    app = make_test_app()

    assert admin_reset(app.test_client(), {"username": "ana"}, "").status_code == 404


def test_a_user_access_token_cannot_reset_a_password(admin_app: Flask):
    ana = make_account(admin_app, "ana")

    result = admin_app.test_client().post(  # type: ignore[reportUnknownMemberType]
        "/api/admin/reset-password",
        json={"username": "ana"},
        headers={"Authorization": f"Bearer {ana.token}"},
    )

    assert result.status_code == 404
    assert login(admin_app.test_client(), "ana", USER["password"]).status_code == 200


def test_resetting_an_unknown_user_is_not_found(admin_app: Flask):
    assert admin_reset(admin_app.test_client(), {"username": "nobody"}).status_code == 404


@pytest.mark.parametrize("payload", [{}, {"username": None}, {"username": " "}, {"username": "x" * 51}])
def test_a_reset_without_a_valid_username_is_rejected(admin_app: Flask, payload: dict[str, Any]):
    assert admin_reset(admin_app.test_client(), payload).status_code == 400


def test_a_reset_with_a_big_body_is_refused(admin_app: Flask):
    make_account(admin_app, "ana")

    result = admin_reset(admin_app.test_client(), {"username": "ana", "junk": "x" * 5000})

    assert result.status_code == 413
    assert login(admin_app.test_client(), "ana", USER["password"]).status_code == 200

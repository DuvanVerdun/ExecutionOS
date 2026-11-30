"""Letting another app of the owner read a user's work time, with a key set on the server."""
import hashlib
import hmac
from typing import Any

from flask import Blueprint, current_app, jsonify, request  # type: ignore[attr-defined]
from sqlalchemy import select
from werkzeug.wrappers import Response

from executionos.errors import error_response, server_error
from executionos.extensions import db
from executionos.models import Session, User
from executionos.rooms.session_service import finalize_overdue_for_users, finalize_quietly
from executionos.timeutils import utc_iso

integrations_bp = Blueprint("integrations", __name__)

INTEGRATION_KEY_HEADER = "X-Integration-Key"
INTEGRATION_KEY_MIN_LENGTH = 32


def _digest(value: str) -> bytes:
    return hashlib.sha256(value.encode()).digest()


def _configured_keys() -> list[tuple[int, str]]:
    """The (user id, key) pairs of INTEGRATION_KEYS, written as `1:key,7:key`.

    An entry without a numeric user id or with a short key is ignored, so it can never match.
    """
    raw_keys = current_app.config.get("INTEGRATION_KEYS")
    if not isinstance(raw_keys, str):
        return []

    pairs: list[tuple[int, str]] = []

    for entry in raw_keys.split(","):
        raw_user_id, _, raw_key = entry.partition(":")
        user_id, key = raw_user_id.strip(), raw_key.strip()

        if user_id.isdecimal() and len(key) >= INTEGRATION_KEY_MIN_LENGTH:
            pairs.append((int(user_id), key))

    return pairs


def _find_user_id_by_key(given_key: str) -> int | None:
    """The user this key was set for, or None. Every configured key is compared in constant time."""
    given = _digest(given_key)
    found: int | None = None

    for user_id, key in _configured_keys():
        if hmac.compare_digest(given, _digest(key)):
            found = user_id

    return found


def _list_work_sessions(user_id: int) -> list[dict[str, Any]]:
    """Every saved session with time worked, oldest first, with only when it ended and how long it was."""
    rows = db.session.execute(
        select(Session.date, Session.actual_time_seconds)
        .where(Session.user_id == user_id, Session.actual_time_seconds > 0)
        .order_by(Session.date.asc(), Session.id.asc())
    ).tuples().all()

    return [
        {"date": utc_iso(ended_at), "actual_time_seconds": actual_seconds}
        for ended_at, actual_seconds in rows
    ]


@integrations_bp.after_request  # type: ignore[reportUnknownMemberType, reportUntypedFunctionDecorator]
def forbid_caching(response: Response) -> Response:
    """Work history is private: no browser or proxy stores it."""
    response.headers["Cache-Control"] = "no-store"
    return response


@integrations_bp.route("/api/integrations/work-sessions", methods=["GET"])
def get_work_sessions() -> tuple[Any, int]:
    """Tell the holder of a key when its user's sessions ended and how long each one was.

    Another server calls this, so it takes a key instead of a sign-in.
    """
    try:
        user_id = _find_user_id_by_key(request.headers.get(INTEGRATION_KEY_HEADER, ""))
        if user_id is None:
            return error_response("Invalid integration key", 401)

        username = db.session.execute(select(User.username).where(User.id == user_id)).scalar_one_or_none()
        if username is None:
            return error_response("Invalid integration key", 401)

        finalize_quietly(lambda: finalize_overdue_for_users([user_id]))

        return jsonify({  # type: ignore
            "success": True,
            "username": username,
            "sessions": _list_work_sessions(user_id),
        }), 200
    except Exception:
        return server_error("Could not load work sessions")

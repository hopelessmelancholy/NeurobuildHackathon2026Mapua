"""Read-only, bounded client for the local ActivityWatch REST API.

The client talks only to the fixed loopback endpoint (``127.0.0.1:5600`` by
default), follows no redirects, uses no proxy, performs no writes, and caps
response bodies. It returns the latest recorded window *app* and AFK status;
window titles, history, timestamps, and durations never leave this module.
"""

from __future__ import annotations

import http.client
import json
import os
from typing import Any, Mapping, Optional

DEFAULT_AW_HOST = "127.0.0.1"
DEFAULT_AW_PORT = 5600
DEFAULT_TIMEOUT = 1.0
MAX_BODY = 1024 * 1024

WINDOW_PREFIX = "aw-watcher-window_"
AFK_PREFIX = "aw-watcher-afk_"

_ENV_FLAG = "NEUROPET_ACTIVITYWATCH"


class AwError(Exception):
    """A safe, non-sensitive ActivityWatch read failure."""


def enabled(environ: Optional[Mapping[str, str]] = None) -> bool:
    """ActivityWatch display is opt-in; only the literal ``1`` enables it."""
    source = os.environ if environ is None else environ
    return source.get(_ENV_FLAG) == "1"


def snapshot(
    environ: Optional[Mapping[str, str]] = None,
    *,
    port: int = DEFAULT_AW_PORT,
    timeout: float = DEFAULT_TIMEOUT,
) -> dict:
    """Return the public status document consumed by the frontend."""
    if not enabled(environ):
        return {"state": "disabled"}
    try:
        current = fetch_current(port=port, timeout=timeout, environ=environ)
    except (AwError, OSError, ValueError, http.client.HTTPException):
        return {"state": "unavailable"}
    return {"state": "ok", "app": current["app"], "afk": current["afk"]}


def fetch_current(
    *,
    port: int = DEFAULT_AW_PORT,
    timeout: float = DEFAULT_TIMEOUT,
    environ: Optional[Mapping[str, str]] = None,
) -> dict:
    """Read the latest window and AFK events from the paired buckets.

    Returns only ``{"app": str, "afk": "afk" | "not-afk"}``.
    """
    buckets = _get_json("/api/0/buckets/", port=port, timeout=timeout)
    if not isinstance(buckets, dict):
        raise AwError("bucket list is not an object")

    window_id, afk_id = select_bucket_pair(buckets, local_hostname(environ))

    window_event = _latest_event(window_id, port=port, timeout=timeout)
    data = window_event.get("data")
    if not isinstance(data, dict):
        raise AwError("window event missing data")
    app = data.get("app")
    if not isinstance(app, str) or not app:
        raise AwError("window event missing data.app")

    afk_event = _latest_event(afk_id, port=port, timeout=timeout)
    afk_data = afk_event.get("data")
    status = afk_data.get("status") if isinstance(afk_data, dict) else None
    if status not in ("afk", "not-afk"):
        raise AwError("unknown or missing AFK status")

    return {"app": app, "afk": status}


def select_bucket_pair(
    buckets: Mapping[str, Any], local_host: Optional[str] = None
) -> tuple[str, str]:
    """Pair ``aw-watcher-window_*`` and ``aw-watcher-afk_*`` buckets by suffix.

    Mirrors the Rust client: exactly one pair is used; multiple pairs are only
    accepted when the local hostname identifies exactly one of them.
    """
    windows: dict[str, str] = {}
    afks: dict[str, str] = {}
    for key in buckets:
        if key.startswith(WINDOW_PREFIX):
            suffix = key[len(WINDOW_PREFIX) :]
            if suffix:
                windows[suffix] = key
        elif key.startswith(AFK_PREFIX):
            suffix = key[len(AFK_PREFIX) :]
            if suffix:
                afks[suffix] = key

    suffixes = sorted(suffix for suffix in windows if suffix in afks)
    if not suffixes:
        raise _no_pair_error(windows, afks)
    if len(suffixes) == 1:
        suffix = suffixes[0]
        return windows[suffix], afks[suffix]

    if local_host:
        matching = [
            suffix for suffix in suffixes if suffix.casefold() == local_host.casefold()
        ]
        if len(matching) == 1:
            suffix = matching[0]
            return windows[suffix], afks[suffix]

    raise AwError(
        "multiple complete window/AFK bucket pairs ("
        + ", ".join(suffixes)
        + "); cannot identify the local host, refusing to guess"
    )


def local_hostname(environ: Optional[Mapping[str, str]] = None) -> Optional[str]:
    source = os.environ if environ is None else environ
    for key in ("COMPUTERNAME", "HOSTNAME"):
        value = (source.get(key) or "").strip()
        if value:
            return value
    return None


def _no_pair_error(windows: Mapping[str, str], afks: Mapping[str, str]) -> AwError:
    if not windows and not afks:
        return AwError("no aw-watcher-window_* or aw-watcher-afk_* buckets")
    if not afks:
        return AwError(
            f"no aw-watcher-afk_* bucket for {len(windows)} window bucket(s)"
        )
    if not windows:
        return AwError(f"no aw-watcher-window_* bucket for {len(afks)} AFK bucket(s)")
    return AwError(
        "no matching window/AFK bucket suffix (window suffixes: "
        + ", ".join(sorted(windows))
        + ")"
    )


def _get_json(path: str, *, port: int, timeout: float) -> Any:
    """One fixed-path, redirect-free, proxy-free, body-capped GET."""
    connection = http.client.HTTPConnection(DEFAULT_AW_HOST, port, timeout=timeout)
    try:
        connection.request(
            "GET",
            path,
            headers={"Accept": "application/json", "Connection": "close"},
        )
        response = connection.getresponse()
        if not 200 <= response.status < 300:
            raise AwError(f"GET {path}: HTTP {response.status}")

        body = response.read(MAX_BODY + 1)
        if len(body) > MAX_BODY:
            raise AwError(f"read {path}: response exceeds {MAX_BODY} bytes")
        return json.loads(body)
    finally:
        connection.close()


def _latest_event(bucket: str, *, port: int, timeout: float) -> Mapping[str, Any]:
    path = f"/api/0/buckets/{_encode_path_segment(bucket)}/events?limit=1"
    value = _get_json(path, port=port, timeout=timeout)
    if not isinstance(value, list):
        raise AwError(f"events for {bucket} is not an array")
    if not value:
        raise AwError(f"bucket {bucket} has no events")
    event = value[0]
    if not isinstance(event, dict):
        raise AwError(f"event for {bucket} is not an object")
    return event


def _encode_path_segment(value: str) -> str:
    safe = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~"
    return "".join(
        chr(byte) if byte in safe else f"%{byte:02X}" for byte in value.encode("utf-8")
    )

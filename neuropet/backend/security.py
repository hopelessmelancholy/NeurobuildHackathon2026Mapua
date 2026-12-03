"""Narrow browser-access checks for the local privacy endpoints.

These helpers only answer "is this request from the expected local UI?".
They do not read secrets and never broaden the CORS configuration.
"""

from __future__ import annotations

from typing import Optional
from urllib.parse import urlsplit

# Native backend URLs the bundled UI is allowed to talk to.
ALLOWED_HOSTS = frozenset({"localhost:8000", "127.0.0.1:8000"})
ALLOWED_ORIGINS = frozenset(
    {"http://localhost:5173", "http://127.0.0.1:5173"}
)
LOOPBACK_CLIENTS = frozenset({"127.0.0.1", "::1", "::ffff:127.0.0.1"})

NO_STORE_HEADERS = {"Cache-Control": "no-store"}

# Image/stream requests from the UI are same-site or carry the UI Referer.
_SAME_SITE_FETCH_VALUES = frozenset({"same-origin", "same-site"})


def expected_host(host: Optional[str]) -> bool:
    return bool(host) and host.strip().lower() in ALLOWED_HOSTS


def expected_origin(origin: Optional[str]) -> bool:
    return bool(origin) and origin.strip().lower() in ALLOWED_ORIGINS


def loopback_client(client: Optional[str]) -> bool:
    return bool(client) and client.strip().lower() in LOOPBACK_CLIENTS


def activitywatch_access_allowed(
    host: Optional[str], origin: Optional[str], client: Optional[str]
) -> bool:
    """Enabled ActivityWatch reads are native-only and loopback-only."""
    return expected_host(host) and expected_origin(origin) and loopback_client(client)


def websocket_access_allowed(host: Optional[str], origin: Optional[str]) -> bool:
    """WebSocket handshakes must come from the local UI origin and Host."""
    return expected_host(host) and expected_origin(origin)


def preview_access_allowed(
    host: Optional[str],
    origin: Optional[str],
    referer: Optional[str],
    sec_fetch_site: Optional[str],
) -> bool:
    """Protect the MJPEG stream while keeping browser previews working.

    ``<img>`` requests normally omit ``Origin``, so fall back to the UI
    Referer or a same-origin/same-site ``Sec-Fetch-Site`` hint. Requests with
    neither signal (for example non-browser clients) fail closed.
    """
    if not expected_host(host):
        return False
    if origin:
        return expected_origin(origin)
    if expected_origin(_origin_of(referer)):
        return True
    site = (sec_fetch_site or "").strip().lower()
    return site in _SAME_SITE_FETCH_VALUES


def _origin_of(referer: Optional[str]) -> Optional[str]:
    if not referer:
        return None
    try:
        parts = urlsplit(referer.strip())
    except ValueError:
        return None
    if not parts.scheme or not parts.netloc:
        return None
    return f"{parts.scheme}://{parts.netloc}"

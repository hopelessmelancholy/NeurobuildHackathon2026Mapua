"""ActivityWatch client tests using a mocked loopback HTTP server."""

from __future__ import annotations

import json
import socket
import threading
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from backend import activitywatch

BUCKETS_PATH = "/api/0/buckets/"
WINDOW_EVENT_PATH = "/api/0/buckets/aw-watcher-window_pc/events?limit=1"
AFK_EVENT_PATH = "/api/0/buckets/aw-watcher-afk_pc/events?limit=1"


class _Fixture:
    def __init__(self, routes):
        self.routes = routes
        self.requests = []
        fixture = self

        class Handler(BaseHTTPRequestHandler):
            def do_GET(self):
                fixture.requests.append(self.path)
                status, body, headers = fixture.routes.get(
                    self.path, (404, b'{"error":"not found"}', {})
                )
                self.send_response(status)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(body)))
                for key, value in headers.items():
                    self.send_header(key, value)
                self.end_headers()
                self.wfile.write(body)

            def log_message(self, *_args):
                pass

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.port = self.server.server_address[1]
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def close(self):
        self.server.shutdown()
        self.server.server_close()
        self.thread.join(timeout=2)


def _body(value):
    return json.dumps(value).encode("utf-8")


def happy_routes(app="discord", afk="not-afk"):
    return {
        BUCKETS_PATH: (
            200,
            _body(
                {
                    "aw-watcher-window_pc": {"type": "currentwindow"},
                    "aw-watcher-afk_pc": {"type": "afkstatus"},
                }
            ),
            {},
        ),
        WINDOW_EVENT_PATH: (
            200,
            _body(
                [
                    {
                        "timestamp": "2026-12-02T22:00:00Z",
                        "duration": 3.5,
                        "data": {"app": app, "title": "private title"},
                    }
                ]
            ),
            {},
        ),
        AFK_EVENT_PATH: (
            200,
            _body(
                [
                    {
                        "timestamp": "2026-12-02T22:00:00Z",
                        "duration": 3.5,
                        "data": {"status": afk},
                    }
                ]
            ),
            {},
        ),
    }


ENV = {"NEUROPET_ACTIVITYWATCH": "1", "COMPUTERNAME": "PC"}


class SnapshotTests(unittest.TestCase):
    def test_disabled_does_not_contact_activitywatch(self):
        # Port 1 is deliberately unusable; disabled must not open a connection.
        result = activitywatch.snapshot({}, port=1)
        self.assertEqual(result, {"state": "disabled"})

    def test_ok_returns_only_app_and_afk(self):
        fixture = _Fixture(happy_routes())
        try:
            result = activitywatch.snapshot(ENV, port=fixture.port)
        finally:
            fixture.close()

        self.assertEqual(
            result, {"state": "ok", "app": "discord", "afk": "not-afk"}
        )
        self.assertNotIn("title", json.dumps(result))
        self.assertEqual(
            fixture.requests,
            [BUCKETS_PATH, WINDOW_EVENT_PATH, AFK_EVENT_PATH],
        )

    def test_afk_status_is_passed_through(self):
        fixture = _Fixture(happy_routes(afk="afk"))
        try:
            result = activitywatch.snapshot(ENV, port=fixture.port)
        finally:
            fixture.close()
        self.assertEqual(result["afk"], "afk")

    def test_unknown_afk_status_is_unavailable(self):
        fixture = _Fixture(happy_routes(afk="meeting"))
        try:
            result = activitywatch.snapshot(ENV, port=fixture.port)
        finally:
            fixture.close()
        self.assertEqual(result, {"state": "unavailable"})

    def test_missing_afk_bucket_is_unavailable(self):
        routes = {
            BUCKETS_PATH: (
                200,
                _body({"aw-watcher-window_pc": {}}),
                {},
            )
        }
        fixture = _Fixture(routes)
        try:
            result = activitywatch.snapshot(ENV, port=fixture.port)
        finally:
            fixture.close()
        self.assertEqual(result, {"state": "unavailable"})

    def test_empty_events_are_unavailable(self):
        routes = happy_routes()
        routes[AFK_EVENT_PATH] = (200, b"[]", {})
        fixture = _Fixture(routes)
        try:
            result = activitywatch.snapshot(ENV, port=fixture.port)
        finally:
            fixture.close()
        self.assertEqual(result, {"state": "unavailable"})

    def test_missing_app_is_unavailable(self):
        routes = happy_routes()
        routes[WINDOW_EVENT_PATH] = (200, _body([{"data": {}}]), {})
        fixture = _Fixture(routes)
        try:
            result = activitywatch.snapshot(ENV, port=fixture.port)
        finally:
            fixture.close()
        self.assertEqual(result, {"state": "unavailable"})

    def test_redirect_is_not_followed(self):
        routes = {
            BUCKETS_PATH: (
                302,
                b"{}",
                {"Location": "http://127.0.0.1:5600/api/0/buckets/"},
            )
        }
        fixture = _Fixture(routes)
        try:
            result = activitywatch.snapshot(ENV, port=fixture.port)
        finally:
            fixture.close()
        self.assertEqual(result, {"state": "unavailable"})
        self.assertEqual(fixture.requests, [BUCKETS_PATH])

    def test_oversized_body_is_rejected(self):
        routes = {BUCKETS_PATH: (200, b"x" * (activitywatch.MAX_BODY + 1), {})}
        fixture = _Fixture(routes)
        try:
            result = activitywatch.snapshot(ENV, port=fixture.port)
        finally:
            fixture.close()
        self.assertEqual(result, {"state": "unavailable"})

    def test_non_json_is_unavailable(self):
        fixture = _Fixture({BUCKETS_PATH: (200, b"not json", {})})
        try:
            result = activitywatch.snapshot(ENV, port=fixture.port)
        finally:
            fixture.close()
        self.assertEqual(result, {"state": "unavailable"})

    def test_connection_refused_is_unavailable(self):
        sock = socket.socket()
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
        sock.close()
        self.assertEqual(
            activitywatch.snapshot(ENV, port=port), {"state": "unavailable"}
        )


class BucketSelectionTests(unittest.TestCase):
    def test_single_pair(self):
        buckets = {
            "aw-watcher-window_pc": {},
            "aw-watcher-afk_pc": {},
            "aw-watcher-window_unmatched": {},
        }
        self.assertEqual(
            activitywatch.select_bucket_pair(buckets, None),
            ("aw-watcher-window_pc", "aw-watcher-afk_pc"),
        )

    def test_ambiguous_pairs_require_local_host(self):
        buckets = {
            "aw-watcher-window_pc": {},
            "aw-watcher-afk_pc": {},
            "aw-watcher-window_laptop": {},
            "aw-watcher-afk_laptop": {},
        }
        self.assertEqual(
            activitywatch.select_bucket_pair(buckets, "LAPTOP"),
            ("aw-watcher-window_laptop", "aw-watcher-afk_laptop"),
        )
        with self.assertRaises(activitywatch.AwError):
            activitywatch.select_bucket_pair(buckets, "desktop")

    def test_missing_window_bucket_is_an_error(self):
        with self.assertRaises(activitywatch.AwError):
            activitywatch.select_bucket_pair({"aw-watcher-afk_pc": {}}, "pc")

    def test_no_buckets_is_an_error(self):
        with self.assertRaises(activitywatch.AwError):
            activitywatch.select_bucket_pair({}, "pc")


if __name__ == "__main__":
    unittest.main()

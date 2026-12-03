"""Boundary tests for local UI access checks."""

from __future__ import annotations

import unittest

from backend import security

GOOD_HOST = "127.0.0.1:8000"
GOOD_ORIGIN = "http://localhost:5173"
GOOD_REFERER = "http://localhost:5173/"
LOOPBACK = "127.0.0.1"


class HostOriginTests(unittest.TestCase):
    def test_expected_hosts(self):
        for host in ("localhost:8000", "127.0.0.1:8000", "LOCALHOST:8000"):
            self.assertTrue(security.expected_host(host), host)
        for host in (
            None,
            "",
            "localhost",
            "localhost:8001",
            "evil.example:8000",
            "127.0.0.1:8000.evil.example",
        ):
            self.assertFalse(security.expected_host(host), host)

    def test_expected_origins(self):
        for origin in (
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "HTTP://LOCALHOST:5173",
        ):
            self.assertTrue(security.expected_origin(origin), origin)
        for origin in (
            None,
            "",
            "https://localhost:5173",
            "http://localhost:5174",
            "http://evil.example:5173",
            "http://localhost:5173.evil.example",
        ):
            self.assertFalse(security.expected_origin(origin), origin)

    def test_loopback_clients(self):
        for client in ("127.0.0.1", "::1", "::ffff:127.0.0.1"):
            self.assertTrue(security.loopback_client(client), client)
        for client in (None, "", "172.17.0.1", "192.168.1.5", "::ffff:172.17.0.1"):
            self.assertFalse(security.loopback_client(client), client)


class ActivityWatchAccessTests(unittest.TestCase):
    def test_native_loopback_browser_is_allowed(self):
        self.assertTrue(
            security.activitywatch_access_allowed(GOOD_HOST, GOOD_ORIGIN, LOOPBACK)
        )

    def test_docker_bridge_client_is_denied(self):
        self.assertFalse(
            security.activitywatch_access_allowed(GOOD_HOST, GOOD_ORIGIN, "172.17.0.1")
        )

    def test_missing_or_wrong_origin_is_denied(self):
        self.assertFalse(
            security.activitywatch_access_allowed(GOOD_HOST, None, LOOPBACK)
        )
        self.assertFalse(
            security.activitywatch_access_allowed(
                GOOD_HOST, "http://evil.example:5173", LOOPBACK
            )
        )

    def test_wrong_host_is_denied(self):
        self.assertFalse(
            security.activitywatch_access_allowed(
                "localhost:8001", GOOD_ORIGIN, LOOPBACK
            )
        )


class WebSocketAccessTests(unittest.TestCase):
    def test_local_ui_can_connect(self):
        for host in ("localhost:8000", "127.0.0.1:8000"):
            for origin in ("http://localhost:5173", "http://127.0.0.1:5173"):
                self.assertTrue(security.websocket_access_allowed(host, origin))

    def test_foreign_origin_cannot_connect(self):
        self.assertFalse(
            security.websocket_access_allowed(GOOD_HOST, "http://evil.example")
        )
        self.assertFalse(security.websocket_access_allowed(GOOD_HOST, None))


class PreviewAccessTests(unittest.TestCase):
    def test_origin_header_is_authoritative(self):
        self.assertTrue(
            security.preview_access_allowed(GOOD_HOST, GOOD_ORIGIN, None, None)
        )
        self.assertFalse(
            security.preview_access_allowed(
                GOOD_HOST, "http://evil.example", GOOD_REFERER, "same-site"
            )
        )

    def test_image_referer_preserves_preview(self):
        self.assertTrue(
            security.preview_access_allowed(GOOD_HOST, None, GOOD_REFERER, "cross-site")
        )
        self.assertTrue(
            security.preview_access_allowed(
                GOOD_HOST, None, "http://127.0.0.1:5173/app?x=1", None
            )
        )
        self.assertFalse(
            security.preview_access_allowed(
                GOOD_HOST, None, "http://evil.example/", None
            )
        )
        self.assertFalse(
            security.preview_access_allowed(
                GOOD_HOST, None, "http://[::1/", "cross-site"
            )
        )

    def test_same_site_fetch_metadata_preserves_preview(self):
        self.assertTrue(
            security.preview_access_allowed(GOOD_HOST, None, None, "same-origin")
        )
        self.assertTrue(
            security.preview_access_allowed(GOOD_HOST, None, None, "same-site")
        )

    def test_missing_browser_signals_fail_closed(self):
        self.assertFalse(
            security.preview_access_allowed(GOOD_HOST, None, None, None)
        )
        self.assertFalse(
            security.preview_access_allowed(GOOD_HOST, None, None, "cross-site")
        )

    def test_wrong_host_fails_closed(self):
        self.assertFalse(
            security.preview_access_allowed(
                "evil.example:8000", None, GOOD_REFERER, "same-site"
            )
        )

    def test_responses_are_no_store(self):
        self.assertEqual(
            security.NO_STORE_HEADERS.get("Cache-Control"), "no-store"
        )


if __name__ == "__main__":
    unittest.main()

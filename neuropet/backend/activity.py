"""
Privacy-First Global Windows Activity Tracker (Zero Camera Required!)
Uses built-in Windows user32 APIs via ctypes (no extra pip dependencies):
- Active window title & Work vs. Distraction app classification
- Alt-Tab / rapid window-switching burst detection (30s rolling window)
- Global keyboard/mouse idle seconds across ALL Windows apps
- Global cursor fidget speed -> Digital Restlessness Score (0..100) for No-Camera Mode!
"""

import ctypes
import math
import sys
import time
from collections import deque

IS_WINDOWS = sys.platform == "win32"

if IS_WINDOWS:
    import ctypes.wintypes as wt

    user32 = ctypes.windll.user32
    kernel32 = ctypes.windll.kernel32

    class LASTINPUTINFO(ctypes.Structure):
        _fields_ = [
            ("cbSize", wt.UINT),
            ("dwTime", wt.DWORD),
        ]

    class POINT(ctypes.Structure):
        _fields_ = [
            ("x", wt.LONG),
            ("y", wt.LONG),
        ]
else:
    user32 = None
    kernel32 = None


DEFAULT_DISTRACTION_KEYWORDS = (
    "youtube",
    "tiktok",
    "facebook",
    "instagram",
    "twitter",
    "x.com",
    "reddit",
    "netflix",
    "twitch",
    "spotify",
    "discord",
    "messenger",
    "steam",
    "valorant",
    "roblox",
    "minecraft",
    "shopee",
    "lazada",
    "9gag",
    "pinterest",
)

DEFAULT_WORK_KEYWORDS = (
    "visual studio code",
    "vs code",
    "word",
    "excel",
    "powerpoint",
    "google docs",
    "google slides",
    "google sheets",
    "notion",
    "obsidian",
    "overleaf",
    "canva",
    "figma",
    "github",
    "stack overflow",
    "mapua",
    "blackboard",
    "canvas",
    "coursera",
    "terminal",
    "powershell",
    "cmd",
    "pycharm",
    "neuropet",
    "pdf",
)


def get_foreground_window_title() -> str:
    if not IS_WINDOWS or user32 is None:
        return "Container Mode (Host OS Hook Disabled)"
    try:
        hwnd = user32.GetForegroundWindow()
        if not hwnd:
            return ""
        length = user32.GetWindowTextLengthW(hwnd)
        if length <= 0:
            return ""
        buf = ctypes.create_unicode_buffer(length + 1)
        user32.GetWindowTextW(hwnd, buf, length + 1)
        return buf.value.strip()
    except Exception:
        return ""


def get_global_idle_seconds() -> float:
    if not IS_WINDOWS or user32 is None or kernel32 is None:
        return 0.0
    try:
        lii = LASTINPUTINFO()
        lii.cbSize = ctypes.sizeof(LASTINPUTINFO)
        if user32.GetLastInputInfo(ctypes.byref(lii)):
            tick_now = kernel32.GetTickCount()
            # Handle 32-bit unsigned wraparound cleanly
            elapsed_ms = (tick_now - lii.dwTime) & 0xFFFFFFFF
            return round(elapsed_ms / 1000.0, 2)
    except Exception:
        pass
    return 0.0


def get_cursor_pos():
    if not IS_WINDOWS or user32 is None:
        return 0, 0
    try:
        pt = POINT()
        if user32.GetCursorPos(ctypes.byref(pt)):
            return int(pt.x), int(pt.y)
    except Exception:
        pass
    return 0, 0


class ActivityTracker:
    def __init__(self):
        self.last_window = ""
        self.switch_times = deque()  # timestamps of window switches (alt-tabs)
        self.prev_cursor = None  # (t, x, y)
        self.cursor_speeds = deque()  # (t, px_per_sec)
        self.digital_restlessness = 0.0
        self.sparkline = deque([0] * 90, maxlen=90)
        self.last_spark_t = 0.0
        self.distraction_seconds = 0.0
        self.last_poll_t = time.perf_counter()

    def classify_window(self, title: str) -> str:
        low = (title or "").lower()
        if not low:
            return "neutral"
        for kw in DEFAULT_DISTRACTION_KEYWORDS:
            if kw in low:
                return "distraction"
        for kw in DEFAULT_WORK_KEYWORDS:
            if kw in low:
                return "work"
        return "neutral"

    def short_app_label(self, title: str) -> str:
        if not title:
            return "Desktop"
        # Trim long browser/window titles cleanly for compact UI display
        if len(title) > 38:
            return title[:35] + "..."
        return title

    def poll(self) -> dict:
        now = time.perf_counter()
        dt = min(0.5, max(0.01, now - self.last_poll_t))
        self.last_poll_t = now

        title = get_foreground_window_title()
        category = self.classify_window(title)
        idle_secs = get_global_idle_seconds()

        # Detect Alt-Tab / app switching
        if title and self.last_window and title != self.last_window:
            self.switch_times.append(now)
        if title:
            self.last_window = title

        # Keep rolling 30-second window of app switches
        cutoff_30 = now - 30.0
        while self.switch_times and self.switch_times[0] < cutoff_30:
            self.switch_times.popleft()
        alt_tabs_30s = len(self.switch_times)

        # Track time spent continuously in a distraction app
        if category == "distraction":
            self.distraction_seconds += dt
        else:
            self.distraction_seconds = max(0.0, self.distraction_seconds - dt * 2.5)

        # Global cursor fidgeting speed (pixels/sec over rolling 5s window)
        cx, cy = get_cursor_pos()
        if self.prev_cursor is not None:
            pt, px, py = self.prev_cursor
            cdt = max(0.02, now - pt)
            speed = math.hypot(cx - px, cy - py) / cdt
            self.cursor_speeds.append((now, speed))
            cutoff_5 = now - 5.0
            while self.cursor_speeds and self.cursor_speeds[0][0] < cutoff_5:
                self.cursor_speeds.popleft()
        self.prev_cursor = (now, cx, cy)

        avg_cursor_speed = (
            sum(s for _, s in self.cursor_speeds) / len(self.cursor_speeds)
            if self.cursor_speeds
            else 0.0
        )

        # Combine Alt-Tab burstiness + erratic cursor fidgeting into Digital Restlessness (0..100)
        # Normal slow mouse movement is < 400 px/s; frantic cursor jiggling is 1200+ px/s
        # Normal switching is 0-2 in 30s; rapid impulsive alt-tabbing is 5+ in 30s
        tab_score = min(75.0, max(0.0, (alt_tabs_30s - 2) * 18.0))
        cursor_score = min(65.0, max(0.0, (avg_cursor_speed - 550.0) / 18.0))
        target_digital = min(100.0, tab_score + cursor_score)
        self.digital_restlessness = 0.2 * target_digital + 0.8 * self.digital_restlessness

        if now - self.last_spark_t >= 0.33:
            self.last_spark_t = now
            self.sparkline.append(int(round(self.digital_restlessness)))

        return {
            "activeWindow": self.short_app_label(title),
            "fullWindowTitle": title,
            "appCategory": category,  # "work" | "distraction" | "neutral"
            "altTabs30s": alt_tabs_30s,
            "globalIdleSeconds": idle_secs,
            "inputActive": idle_secs < 3.0,
            "distractionAppSeconds": round(self.distraction_seconds, 1),
            "digitalRestlessness": int(round(self.digital_restlessness)),
            "digitalSparkline": list(self.sparkline),
        }

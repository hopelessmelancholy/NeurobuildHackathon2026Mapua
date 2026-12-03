"""
NeuroPet Dual-Mode Local Backend (FastAPI + WebSocket + MJPEG)
Supports BOTH:
1. Full Mode (Camera + Global Activity):
   - MobileOne-S0 Gaze (L2CS-Net ONNX) for true 3D Eye+Face Gaze
   - RetinaFace 5-Keypoint Tracking for QbTest-Style Motor Restlessness + Active Break Verification
   - Windows Global Activity Tracker (Active App, Alt-Tab Bursts, Global Typing/Mouse Idle)
2. Privacy / No-Camera Mode (Activity Only — Webcam 100% OFF!):
   - Never opens the webcam!
   - Tracks Active Window (Work vs. Distraction apps), Alt-Tab bursts, Global Idle, and
     Cursor Fidget Digital Restlessness to support both Attention & Hyperactivity privately.
"""

import asyncio
import math
import threading
import time
from collections import deque
from typing import Optional

import cv2
import numpy as np
from fastapi import FastAPI, Query, Request, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from uniface.constants import GazeWeights
from uniface.detection import RetinaFace
from uniface.gaze import MobileGaze

from backend import activitywatch, security
from backend.activity import ActivityTracker

app = FastAPI(title="NeuroPet Privacy-First Hybrid Engine")
app.add_middleware(
    CORSMiddleware,
    allow_origins=sorted(security.ALLOWED_ORIGINS),
    allow_methods=["GET"],
    allow_headers=[],
)


class HybridEngine:
    def __init__(self):
        print("[HybridEngine] Loading RetinaFace + MobileOne-S0 Gaze ONNX...")
        self.detector = RetinaFace(confidence_threshold=0.5)
        self.gaze = MobileGaze(model_name=GazeWeights.MOBILEONE_S0)
        self.activity = ActivityTracker()
        print("[HybridEngine] Models & Windows Activity Tracker ready!")

        self.lock = threading.Lock()
        self.camera_clients = 0
        self.running = False
        self.thread: Optional[threading.Thread] = None

        self.draw_overlay = True
        self.break_active = False
        self.break_progress = 0.0

        # Snappy bbox + 3-frame median spike rejection + responsive EMA
        self.smooth_bbox: Optional[np.ndarray] = None
        self.yaw_hist = deque(maxlen=3)
        self.pitch_hist = deque(maxlen=3)
        self.smooth_yaw: Optional[float] = None
        self.smooth_pitch: Optional[float] = None

        # QbTest-style rolling head-motion restlessness state
        self.prev_anchor = None
        self.motion_window = deque()
        self.restlessness = 0.0
        self.sparkline = deque([0] * 90, maxlen=90)
        self.last_spark_t = 0.0

        self.latest_jpeg: Optional[bytes] = None
        self.latest_camera_telemetry = {
            "faceDetected": False,
            "gazeYawDeg": 0.0,
            "gazePitchDeg": 0.0,
            "cameraRestlessness": 0,
            "breakProgress": 0,
            "cameraSparkline": [0] * 90,
            "fps": 0.0,
        }

    def acquire_camera(self):
        with self.lock:
            self.camera_clients += 1
            if not self.running:
                self.running = True
                self.thread = threading.Thread(target=self._capture_loop, daemon=True)
                self.thread.start()

    def release_camera(self):
        with self.lock:
            self.camera_clients = max(0, self.camera_clients - 1)
            if self.camera_clients == 0:
                self.running = False

    def start_break(self):
        with self.lock:
            self.break_active = True
            self.break_progress = 0.0

    def stop_break(self):
        with self.lock:
            self.break_active = False
            self.break_progress = 0.0

    def _tight_crop(self, frame, bbox):
        h, w = frame.shape[:2]
        x1 = max(0, int(bbox[0]))
        y1 = max(0, int(bbox[1]))
        x2 = min(w, int(bbox[2]))
        y2 = min(h, int(bbox[3]))
        return frame[y1:y2, x1:x2], (x1, y1, x2, y2)

    def _draw_clean_overlay(self, frame, bbox, landmarks, pitch_rad, yaw_rad):
        x1, y1, x2, y2 = map(int, bbox[:4])
        cv2.rectangle(frame, (x1, y1), (x2, y2), (248, 189, 56), 1, cv2.LINE_AA)

        if landmarks is not None and len(landmarks) >= 3:
            eye_mid_x = int((landmarks[0][0] + landmarks[1][0]) / 2)
            eye_mid_y = int((landmarks[0][1] + landmarks[1][1]) / 2)
            nose_x, nose_y = int(landmarks[2][0]), int(landmarks[2][1])
            cv2.circle(frame, (int(landmarks[0][0]), int(landmarks[0][1])), 4, (153, 211, 52), -1)
            cv2.circle(frame, (int(landmarks[1][0]), int(landmarks[1][1])), 4, (153, 211, 52), -1)
            cv2.circle(frame, (nose_x, nose_y), 4, (250, 139, 167), -1)
        else:
            eye_mid_x = (x1 + x2) // 2
            eye_mid_y = (y1 + y2) // 2

        length = max(60, int((x2 - x1) * 0.9))
        dx = int(-length * math.sin(yaw_rad) * math.cos(pitch_rad))
        dy = int(-length * math.sin(pitch_rad))

        cv2.arrowedLine(
            frame,
            (eye_mid_x, eye_mid_y),
            (eye_mid_x + dx, eye_mid_y + dy),
            (153, 211, 52),
            3,
            cv2.LINE_AA,
            tipLength=0.25,
        )
        label = f"Gaze Y:{math.degrees(yaw_rad):+.0f} P:{math.degrees(pitch_rad):+.0f}"
        cv2.putText(
            frame,
            label,
            (x1, max(20, y1 - 8)),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.55,
            (248, 250, 252),
            2,
            cv2.LINE_AA,
        )

    def _capture_loop(self):
        cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
        if not cap.isOpened():
            cap = cv2.VideoCapture(0)
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, 640)
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, 360)

        fps_smooth = 0.0
        last_t = time.perf_counter()

        try:
            while self.running:
                ok, raw = cap.read()
                if not ok:
                    time.sleep(0.03)
                    continue

                now = time.perf_counter()
                dt = max(0.005, now - last_t)
                last_t = now
                fps_smooth = 0.15 * (1.0 / dt) + 0.85 * fps_smooth

                frame = cv2.flip(raw, 1)
                faces = self.detector.detect(frame)

                if not faces:
                    self.prev_anchor = None
                    self.smooth_bbox = None
                    self.yaw_hist.clear()
                    self.pitch_hist.clear()
                    self.smooth_yaw = None
                    self.smooth_pitch = None
                    if now - self.last_spark_t >= 0.33:
                        self.last_spark_t = now
                        self.sparkline.append(int(round(self.restlessness)))
                    cam_data = {
                        "faceDetected": False,
                        "gazeYawDeg": 0.0,
                        "gazePitchDeg": 0.0,
                        "cameraRestlessness": int(round(self.restlessness)),
                        "breakProgress": int(round(self.break_progress)),
                        "cameraSparkline": list(self.sparkline),
                        "fps": round(fps_smooth, 1),
                    }
                else:
                    face = max(faces, key=lambda f: (f.bbox[2] - f.bbox[0]) * (f.bbox[3] - f.bbox[1]))

                    raw_bbox = np.array(face.bbox[:4], dtype=np.float32)
                    if self.smooth_bbox is None:
                        self.smooth_bbox = raw_bbox
                    else:
                        delta = float(np.max(np.abs(raw_bbox - self.smooth_bbox)))
                        alpha_box = 0.80 if delta > 20.0 else 0.45
                        self.smooth_bbox = alpha_box * raw_bbox + (1.0 - alpha_box) * self.smooth_bbox

                    crop, _ = self._tight_crop(frame, self.smooth_bbox)
                    if crop.size > 0:
                        res = self.gaze.estimate(crop)
                        self.yaw_hist.append(float(res.yaw))
                        self.pitch_hist.append(float(res.pitch))
                        med_yaw = float(np.median(self.yaw_hist))
                        med_pitch = float(np.median(self.pitch_hist))

                        if self.smooth_yaw is None:
                            self.smooth_yaw = med_yaw
                            self.smooth_pitch = med_pitch
                        else:
                            jump = math.hypot(med_yaw - self.smooth_yaw, med_pitch - self.smooth_pitch)
                            alpha_gaze = 0.68 if jump > 0.16 else 0.36
                            self.smooth_yaw = alpha_gaze * med_yaw + (1.0 - alpha_gaze) * self.smooth_yaw
                            self.smooth_pitch = alpha_gaze * med_pitch + (1.0 - alpha_gaze) * self.smooth_pitch

                        pitch_rad = self.smooth_pitch
                        yaw_rad = self.smooth_yaw
                    else:
                        pitch_rad, yaw_rad = 0.0, 0.0

                    lms = getattr(face, "landmarks", None)
                    if lms is not None and len(lms) >= 3:
                        eye_dist = max(12.0, math.hypot(lms[1][0] - lms[0][0], lms[1][1] - lms[0][1]))
                        ax, ay = float(lms[2][0]), float(lms[2][1])
                    else:
                        eye_dist = max(40.0, float(face.bbox[2] - face.bbox[0]) * 0.4)
                        ax = float((face.bbox[0] + face.bbox[2]) / 2.0)
                        ay = float((face.bbox[1] + face.bbox[3]) / 2.0)

                    if self.prev_anchor is not None:
                        p_t, px, py = self.prev_anchor
                        p_dt = max(0.015, now - p_t)
                        norm_speed = math.hypot(ax - px, ay - py) / eye_dist / p_dt
                        motion_val = norm_speed * 26.0
                        self.motion_window.append((now, motion_val))
                        cutoff = now - 5.0
                        while self.motion_window and self.motion_window[0][0] < cutoff:
                            self.motion_window.popleft()
                        avg_motion = sum(v for _, v in self.motion_window) / max(1, len(self.motion_window))
                        target_r = min(100.0, max(0.0, (avg_motion - 3.0) * 2.1))
                        self.restlessness = 0.14 * target_r + 0.86 * self.restlessness

                        if self.break_active and motion_val > 14.0:
                            self.break_progress = min(100.0, self.break_progress + p_dt * 20.0)

                    self.prev_anchor = (now, ax, ay)

                    if now - self.last_spark_t >= 0.33:
                        self.last_spark_t = now
                        self.sparkline.append(int(round(self.restlessness)))

                    if self.draw_overlay:
                        self._draw_clean_overlay(frame, self.smooth_bbox, lms, pitch_rad, yaw_rad)

                    cam_data = {
                        "faceDetected": True,
                        "gazeYawDeg": round(math.degrees(yaw_rad), 2),
                        "gazePitchDeg": round(math.degrees(pitch_rad), 2),
                        "cameraRestlessness": int(round(self.restlessness)),
                        "breakProgress": int(round(self.break_progress)),
                        "cameraSparkline": list(self.sparkline),
                        "fps": round(fps_smooth, 1),
                    }

                ok_jpg, buf = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 75])
                with self.lock:
                    self.latest_camera_telemetry = cam_data
                    if ok_jpg:
                        self.latest_jpeg = buf.tobytes()
        finally:
            cap.release()
            with self.lock:
                self.latest_jpeg = None
                self.prev_anchor = None
            print("[HybridEngine] Webcam released cleanly.")


engine = HybridEngine()


@app.get("/health")
def health():
    return {"status": "ok", "cameraActive": engine.running}


@app.get("/activitywatch")
def activitywatch_status(request: Request):
    """Read-only ActivityWatch cross-check; opt-in, loopback, no-store."""
    if not activitywatch.enabled():
        return JSONResponse(
            {"state": "disabled"}, headers=security.NO_STORE_HEADERS
        )

    client = request.client.host if request.client else None
    if not security.activitywatch_access_allowed(
        request.headers.get("host"), request.headers.get("origin"), client
    ):
        return JSONResponse(
            {"state": "unavailable"},
            status_code=403,
            headers=security.NO_STORE_HEADERS,
        )

    return JSONResponse(activitywatch.snapshot(), headers=security.NO_STORE_HEADERS)


@app.get("/video")
async def video_feed(request: Request):
    if not security.preview_access_allowed(
        request.headers.get("host"),
        request.headers.get("origin"),
        request.headers.get("referer"),
        request.headers.get("sec-fetch-site"),
    ):
        return JSONResponse(
            {"detail": "Forbidden"},
            status_code=403,
            headers=security.NO_STORE_HEADERS,
        )

    async def frame_generator():
        while engine.running:
            with engine.lock:
                jpg = engine.latest_jpeg
            if jpg is not None:
                yield (
                    b"--frame\r\n"
                    b"Content-Type: image/jpeg\r\n\r\n" + jpg + b"\r\n"
                )
            await asyncio.sleep(0.04)

    return StreamingResponse(
        frame_generator(),
        media_type="multipart/x-mixed-replace; boundary=frame",
        headers=security.NO_STORE_HEADERS,
    )


@app.websocket("/ws")
async def ws_endpoint(ws: WebSocket, camera: bool = Query(default=False)):
    # Reject cross-origin/rebinding handshakes before the camera can start.
    if not security.websocket_access_allowed(
        ws.headers.get("host"), ws.headers.get("origin")
    ):
        await ws.close(code=1008)
        return

    await ws.accept()
    if camera:
        engine.acquire_camera()
    try:
        async def reader():
            while True:
                msg = await ws.receive_json()
                cmd = msg.get("cmd")
                if cmd == "start_break":
                    engine.start_break()
                elif cmd == "stop_break":
                    engine.stop_break()
                elif cmd == "toggle_overlay":
                    engine.draw_overlay = bool(msg.get("value", True))

        read_task = asyncio.create_task(reader())
        try:
            while True:
                act = engine.activity.poll()
                if camera:
                    with engine.lock:
                        cam = dict(engine.latest_camera_telemetry)
                    # Fuse Camera motor restlessness + Digital alt-tab/cursor restlessness!
                    combined_restless = max(cam["cameraRestlessness"], act["digitalRestlessness"])
                    payload = {
                        "mode": "camera_and_activity",
                        "cameraEnabled": True,
                        "faceDetected": cam["faceDetected"],
                        "gazeYawDeg": cam["gazeYawDeg"],
                        "gazePitchDeg": cam["gazePitchDeg"],
                        "restlessness": combined_restless,
                        "breakProgress": cam["breakProgress"],
                        "sparkline": cam["cameraSparkline"],
                        "fps": cam["fps"],
                        **act,
                    }
                else:
                    # Privacy / No-Camera Mode: webcam NEVER turned on!
                    payload = {
                        "mode": "privacy_activity_only",
                        "cameraEnabled": False,
                        "faceDetected": True,
                        "gazeYawDeg": 0.0,
                        "gazePitchDeg": 0.0,
                        "restlessness": act["digitalRestlessness"],
                        "breakProgress": 0,
                        "sparkline": act["digitalSparkline"],
                        "fps": 0.0,
                        **act,
                    }
                await ws.send_json(payload)
                await asyncio.sleep(0.06)
        finally:
            read_task.cancel()
    except WebSocketDisconnect:
        pass
    finally:
        if camera:
            engine.release_camera()

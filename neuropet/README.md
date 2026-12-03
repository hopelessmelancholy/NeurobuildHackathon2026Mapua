# NeuroPet — Dual-Prong ADHD Attention & Hyperactivity Prototype

Privacy-first, on-device ADHD companion targeting both prongs:
1. **Attention Deficiency:** 5-point monitor-edge calibrated gaze tracking (`MobileOne-S0 Gaze` ONNX + Browser `MediaPipe FaceLandmarker` fallback) + Virtual Pet gentle nudges + global active-app distraction detection.
2. **Hyperactivity / Impulsivity:** QbTest-style distance-normalized head-motion restlessness (`RetinaFace`) + digital Alt-Tab / cursor-fidget restlessness → closed-loop **Active Movement Micro-Break** + **Paced Breathing Cool-Down** + positive-reinforcement XP.
3. **Privacy-First No-Camera Mode:** Users can opt out of the webcam completely (`Privacy: No Camera`) and still track active work vs. distraction apps, Alt-Tab bursts, and digital restlessness locally.

---

## Quick Start with Docker

```bash
docker compose up --build
```
- Frontend UI: `http://localhost:5173`
- Backend API/WS: `http://localhost:8000`

> **Note on Windows / macOS Docker Desktop:** Docker Desktop cannot directly pass through host webcams or Windows `user32` active-window hooks into Linux containers. In Docker on Windows/macOS, select **`Browser Only: MediaPipe`** in the top-bar dropdown (runs 100% locally in Chrome/Edge!). On Linux, uncomment `devices: ["/dev/video0:/dev/video0"]` in `docker-compose.yml`. For full **MobileOne-S0 Gaze + Windows Active-App/Alt-Tab Tracking**, run the Python backend natively (below).

---

## Native Windows Quick Start (Full Camera + Active App + Alt-Tab Tracking)

### 1. Frontend (Terminal 1)
```powershell
npm install
npm run dev
```

### 2. Backend (Terminal 2 — Python 3.12)
```powershell
py -3.12 -m pip install -r backend/requirements.txt
py -3.12 -m uvicorn backend.server:app --host 127.0.0.1 --port 8000 --reload
```

Open `http://localhost:5173` and choose between:
- **`Full: Camera + Activity`** (`MobileOne-S0 Gaze` + `RetinaFace` + Windows Active App/Alt-Tab)
- **`Privacy: No Camera (Activity Only)`** (Webcam 100% off; Active App + Alt-Tab + Digital Restlessness)
- **`Browser Only: MediaPipe`** (100% browser-local fallback, no Python required)

### Optional: show ActivityWatch status in NeuroPet

Start ActivityWatch on the same Windows PC using the [repo setup guide](../README.md#windows-demo-activitywatch-setup). Before starting the Python backend command above, run this in **Terminal 2**:

```powershell
$env:NEUROPET_ACTIVITYWATCH = '1'
```

Open `http://localhost:5173`, select **Privacy: No Camera (Activity Only)**, and start a session. The ActivityWatch panel shows the latest recorded app and idle status, not window titles. Switch apps, wait for ActivityWatch to register the change, then return to NeuroPet to check the readout. This is a separate status display; the native Windows tracker still supplies Alt-Tab and cursor signals.

The display is off by default and is intended for the native loopback setup above, not Docker. To turn it off, remove the variable (`Remove-Item Env:NEUROPET_ACTIVITYWATCH`) and restart the backend.

## Automated Tests
```powershell
node test/gaze.test.mjs
```

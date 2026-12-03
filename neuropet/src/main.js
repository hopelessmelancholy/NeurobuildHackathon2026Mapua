import { AttentionEngine } from "./gazeModel.js";
import { NeuroTracker } from "./tracker.js";
import { renderPetSVG, drawSparkline, drawGazeMap } from "./pet.js";

// DOM references
const appEl = document.getElementById("app");
const liveDot = document.getElementById("live-dot");
const privacyChip = document.getElementById("privacy-chip");
const videoEl = document.getElementById("webcam");
const overlayCanvas = document.getElementById("overlay-canvas");
const hybridFeed = document.getElementById("hybrid-feed");
const privacyShield = document.getElementById("privacy-shield");
const videoPlaceholder = document.getElementById("video-placeholder");
const sparklineCanvas = document.getElementById("sparkline-canvas");
const gazeMapCanvas = document.getElementById("gaze-map-canvas");
const gazeMapBlock = document.getElementById("gaze-map-block");
const cameraToggles = document.getElementById("camera-toggles");
const sparkTitle = document.getElementById("spark-title");

const engineSelect = document.getElementById("engine-select");
const btnStartCam = document.getElementById("btn-start-cam");
const btnCalibrate = document.getElementById("btn-calibrate");
const btnCompact = document.getElementById("btn-compact");
const btnActiveBreak = document.getElementById("btn-active-break");
const btnBreathing = document.getElementById("btn-breathing");
const btnSnooze = document.getElementById("btn-snooze");
const btnCancelCal = document.getElementById("btn-cancel-cal");

// Clear Live Status Banner
const statusBanner = document.getElementById("status-banner");
const bannerText = document.getElementById("banner-text");
const xpValue = document.getElementById("xp-value");

// Pet & Breathing Stage
const petContainer = document.getElementById("pet-container");
const petMessage = document.getElementById("pet-message");
const breathingStage = document.getElementById("breathing-stage");
const breathingOrb = document.getElementById("breathing-orb");
const breathingPhase = document.getElementById("breathing-phase");
const breathingCountdown = document.getElementById("breathing-countdown");
const breathingCycle = document.getElementById("breathing-cycle");

// Contextual Task Card
const taskCard = document.getElementById("task-card");
const taskTitle = document.getElementById("task-title");
const taskPct = document.getElementById("task-pct");
const taskDesc = document.getElementById("task-desc");
const progressTrack = document.getElementById("progress-track");
const progressFill = document.getElementById("progress-fill");
const taskActions = document.getElementById("task-actions");

// Activity Strip Readouts
const actWindow = document.getElementById("act-window");
const actCategory = document.getElementById("act-category");
const actAltTabs = document.getElementById("act-alttabs");
const actIdle = document.getElementById("act-idle");

// ActivityWatch cross-check readout
const awReadout = document.getElementById("aw-readout");
const awApp = document.getElementById("aw-app");
const awStatus = document.getElementById("aw-status");

// Monitor Readouts
const calibrationPill = document.getElementById("calibration-pill");
const statAttention = document.getElementById("stat-attention");
const statAway = document.getElementById("stat-away");
const statRestless = document.getElementById("stat-restless");
const restlessLabel = document.getElementById("restless-label");
const metricPose = document.getElementById("metric-pose");
const metricGaze = document.getElementById("metric-gaze");
const metricInput = document.getElementById("metric-input");

const toggleMesh = document.getElementById("toggle-mesh");
const toggleGlasses = document.getElementById("toggle-glasses");
const sliderAway = document.getElementById("slider-away");
const sliderHyper = document.getElementById("slider-hyper");
const valAwayThresh = document.getElementById("val-away-thresh");
const valHyperThresh = document.getElementById("val-hyper-thresh");

const calOverlay = document.getElementById("calibration-overlay");
const calDot = document.getElementById("cal-dot");
const calInstruction = document.getElementById("calibration-instruction");

// Core Engines
const tracker = new NeuroTracker();
const calibrator = new AttentionEngine();

// App State
const state = {
  engineMode: "hybrid", // "hybrid" (Camera+Activity) | "privacy" (No-Camera Activity Only) | "mediapipe" (Browser Only)
  ws: null,
  running: false,
  stream: null,
  petState: "idle",
  awaySeconds: 0,
  awayThreshold: 4.0,
  hyperThreshold: 65,
  highRestlessSeconds: 0,
  lastFrameTime: 0,
  lastInputTime: 0,
  snoozeUntil: 0,
  nudgeCooldownUntil: 0,
  xp: 0,
  xpAccumulator: 0,
  mode: "normal", // "normal" | "active_break" | "breathing" | "celebrate"
  breakStart: 0,
  breathingStart: 0,
  celebrateUntil: 0,
  rafId: null,
  bgTimerId: null,
  browserTabSwitches: [],
  awTimerId: null,
  awInFlight: false,
  awRequestId: 0,
  awAbortController: null,
};

// Local browser input fallback (used in MediaPipe Browser-Only mode)
const markInputActive = () => {
  state.lastInputTime = performance.now();
};
window.addEventListener("keydown", markInputActive, { passive: true });
window.addEventListener("mousemove", markInputActive, { passive: true });
window.addEventListener("mousedown", markInputActive, { passive: true });

function sendBackendCmd(payload) {
  if (state.ws && state.ws.readyState === WebSocket.OPEN) {
    state.ws.send(JSON.stringify(payload));
  }
}

toggleMesh.addEventListener("change", () => {
  sendBackendCmd({ cmd: "toggle_overlay", value: toggleMesh.checked });
});

toggleGlasses.addEventListener("change", () => {
  tracker.headPoseOnlyMode = toggleGlasses.checked;
});

sliderAway.addEventListener("input", () => {
  state.awayThreshold = parseFloat(sliderAway.value);
  valAwayThresh.textContent = `${state.awayThreshold.toFixed(1)}s`;
});

sliderHyper.addEventListener("input", () => {
  state.hyperThreshold = parseInt(sliderHyper.value, 10);
  valHyperThresh.textContent = `${state.hyperThreshold}`;
});

function updateModeChrome() {
  const mode = engineSelect.value;
  const isPrivacy = mode === "privacy";
  cameraToggles.classList.toggle("hidden", isPrivacy);
  gazeMapBlock.classList.toggle("hidden", isPrivacy);
  btnCalibrate.classList.toggle("hidden", isPrivacy);
  privacyChip.textContent = isPrivacy ? "Camera OFF · Activity Only" : "100% Local · On-Device";
  sparkTitle.textContent = isPrivacy
    ? "Digital Restlessness (Alt-Tabs + Cursor)"
    : "Motor + Digital Activity (30s)";
}

engineSelect.addEventListener("change", async () => {
  const wasRunning = state.running;
  if (wasRunning) stopSession();
  state.engineMode = engineSelect.value;
  calibrator.isCalibrated = false;
  calibrator.neutral = { yaw: 0, pitch: 0, eyeX: 0, eyeY: 0 };
  calibrationPill.textContent =
    state.engineMode === "privacy" ? "No-Camera Mode" : "Default Bounds";
  calibrationPill.className = state.engineMode === "privacy" ? "chip ok" : "chip";
  updateModeChrome();

  if (wasRunning) {
    await new Promise((r) => setTimeout(r, 450));
    toggleSession();
  }
});

// UI Helpers
function setBanner(variant, text) {
  statusBanner.className = `status-banner banner-${variant}`;
  bannerText.textContent = text;
}

function setPetState(nextState, msgHtml) {
  if (state.petState !== nextState) {
    state.petState = nextState;
    petContainer.className = `pet-container state-${nextState}`;
    petContainer.innerHTML = renderPetSVG(nextState);
  }
  if (msgHtml !== undefined) {
    petMessage.innerHTML = msgHtml;
  }
}

function showTask({ title, desc, showProgress = false, pctText = "", actions = [] }) {
  taskTitle.textContent = title;
  taskDesc.textContent = desc;
  taskPct.textContent = pctText;
  progressTrack.classList.toggle("hidden", !showProgress);

  taskActions.innerHTML = "";
  actions.forEach(({ label, cls, onClick }) => {
    const b = document.createElement("button");
    b.className = `btn btn-sm ${cls}`;
    b.textContent = label;
    b.addEventListener("click", onClick);
    taskActions.appendChild(b);
  });

  taskCard.classList.remove("hidden");
}

function hideTask() {
  taskCard.classList.add("hidden");
}

// --- CLOSED-LOOP INTERVENTIONS ---
function startActiveBreak() {
  state.mode = "active_break";
  state.highRestlessSeconds = 0;
  state.breakStart = performance.now();
  tracker.startActiveBreakVerification();
  sendBackendCmd({ cmd: "start_break" });

  breathingStage.classList.add("hidden");
  petContainer.classList.remove("hidden");

  setBanner("reset", "ACTIVE MOVEMENT BREAK");
  const isPrivacy = state.engineMode === "privacy";
  setPetState(
    "active_break",
    isPrivacy
      ? "Rapid app-switching / restlessness detected! Take a quick <strong>15s stretch break</strong>."
      : "Let's channel that restless energy! Slowly tilt your head or roll your shoulders."
  );

  showTask({
    title: isPrivacy ? "15-Second Stretch Reset" : "Move With Your Pet",
    desc: isPrivacy
      ? "Stand up, roll your shoulders, and shake out restless energy (no camera required)."
      : "Live motion tracking verifies your gentle stretch until the bar hits 100%.",
    showProgress: true,
    pctText: "0%",
    actions: [
      { label: "Next: Breathing", cls: "btn-secondary", onClick: () => startBreathingCooldown() },
      { label: "Back to Focus", cls: "btn-ghost", onClick: () => exitIntervention() },
    ],
  });
}

function startBreathingCooldown() {
  state.mode = "breathing";
  state.breathingStart = performance.now();
  tracker.stopActiveBreakVerification();
  sendBackendCmd({ cmd: "stop_break" });

  petContainer.classList.add("hidden");
  breathingStage.classList.remove("hidden");

  setBanner("breathing", "PACED BREATHING");
  petMessage.innerHTML = "Follow the glowing circle — <strong>4s Inhale, 4s Exhale</strong>.";

  showTask({
    title: "Calm Cool-Down (3 Breaths)",
    desc: "Breathe with the expanding ring and watch your restlessness settle.",
    showProgress: true,
    pctText: "0%",
    actions: [
      { label: "Done", cls: "btn-secondary", onClick: () => completeResetCelebration() },
    ],
  });
}

function completeResetCelebration() {
  state.mode = "celebrate";
  state.celebrateUntil = performance.now() + 3000;
  state.xp += 25;
  xpValue.textContent = String(state.xp);
  tracker.stopActiveBreakVerification();
  sendBackendCmd({ cmd: "stop_break" });

  breathingStage.classList.add("hidden");
  petContainer.classList.remove("hidden");

  setBanner("focused", "RESET COMPLETE · +25 XP");
  setPetState("celebrate", "Nice reset! Returning to live focus tracking in a moment...");
  hideTask();
}

function exitIntervention() {
  state.mode = "normal";
  state.awaySeconds = 0;
  state.highRestlessSeconds = 0;
  state.nudgeCooldownUntil = performance.now() + 4000;
  tracker.stopActiveBreakVerification();
  sendBackendCmd({ cmd: "stop_break" });

  breathingStage.classList.add("hidden");
  petContainer.classList.remove("hidden");
  hideTask();

  if (state.running) {
    setBanner("focused", state.engineMode === "privacy" ? "FOCUSED · PRIVACY MODE" : "FOCUSED · ON SCREEN");
    setPetState("focused", "Back in flow — quietly watching over your session.");
  } else {
    setBanner("idle", "READY TO START");
    setPetState("idle", "Click <strong>Start Session</strong> whenever you're ready.");
  }
}

function activateSnooze(seconds = 60) {
  state.snoozeUntil = performance.now() + seconds * 1000;
  state.awaySeconds = 0;
  exitIntervention();
  setBanner("focused", "TAKING NOTES (SNOOZED)");
  setPetState("focused", `Got it — focus alerts paused for <strong>${seconds}s</strong>.`);
}

// 5-Point Monitor-Edge Calibration Flow (Center -> Left -> Right -> Top -> Bottom)
function startCalibration() {
  if (!state.running || state.engineMode === "privacy") return;
  exitIntervention();
  const firstPt = calibrator.startCalibration(state.engineMode === "hybrid" ? "hybrid" : "mediapipe");
  calOverlay.classList.remove("hidden");
  calDot.style.left = firstPt.left;
  calDot.style.top = firstPt.top;
  calInstruction.textContent = `Step 1/5 (${firstPt.label}): Look naturally at the glowing dot.`;
}

function cancelCalibration() {
  calibrator.cancelCalibration();
  calOverlay.classList.add("hidden");
}

// --- ActivityWatch cross-check (native backend modes only; read-only, all local) ---
const AW_BASE = "http://127.0.0.1:8000";
const AW_POLL_MS = 5000;
const AW_FETCH_TIMEOUT_MS = 4000;

function hideActivityWatch() {
  awReadout.classList.add("hidden");
  awApp.textContent = "—";
  awStatus.textContent = "—";
  awStatus.className = "chip";
}

function startActivityWatchPoll() {
  stopActivityWatchPoll();
  pollActivityWatch();
  state.awTimerId = setInterval(pollActivityWatch, AW_POLL_MS);
}

function stopActivityWatchPoll() {
  if (state.awTimerId !== null) {
    clearInterval(state.awTimerId);
    state.awTimerId = null;
  }
  // Invalidate any in-flight response so a late result can't paint stale UI,
  // and hard-abort the request itself so old/new fetches never overlap.
  state.awRequestId += 1;
  if (state.awAbortController) {
    state.awAbortController.abort();
    state.awAbortController = null;
  }
  state.awInFlight = false;
  hideActivityWatch();
}

async function pollActivityWatch() {
  if (!state.running || (state.engineMode !== "hybrid" && state.engineMode !== "privacy")) return;
  if (state.awInFlight) return; // never overlap fetches
  state.awInFlight = true;
  const requestId = ++state.awRequestId;

  const controller = new AbortController();
  state.awAbortController = controller;
  const timeout = setTimeout(() => controller.abort(), AW_FETCH_TIMEOUT_MS);
  try {
    const res = await fetch(`${AW_BASE}/activitywatch`, { signal: controller.signal });
    if (requestId !== state.awRequestId) return; // stale result, a newer poll took over
    if (!res.ok) {
      hideActivityWatch(); // route missing / error: clear any prior okay result
      return;
    }
    const data = await res.json();
    if (requestId !== state.awRequestId) return;

    if (data.state === "ok" && typeof data.app === "string") {
      const afk = data.afk;
      awReadout.classList.remove("hidden");
      awApp.textContent = data.app; // textContent only — never innerHTML with backend data
      if (afk === "afk" || afk === "not-afk") {
        const away = afk === "afk";
        awStatus.textContent = away ? "Last recorded: Away" : "Last recorded: Active";
        awStatus.className = away ? "chip warn" : "chip ok";
      } else {
        // afk outside allowlist: never render as Active — neutral chip instead
        awStatus.textContent = "Last recorded: —";
        awStatus.className = "chip";
      }
    } else if (data.state === "unavailable") {
      // Neutral, non-intrusive: watcher reachable but no app data right now
      awReadout.classList.remove("hidden");
      awApp.textContent = "—";
      awStatus.textContent = "No Data";
      awStatus.className = "chip";
    } else {
      // "disabled" or unrecognized state: hide and clear any prior okay result
      hideActivityWatch();
    }
  } catch {
    // Offline / aborted by timeout / non-JSON: hide & clear prior result (only if still the current request)
    if (requestId === state.awRequestId) hideActivityWatch();
  } finally {
    clearTimeout(timeout);
    if (requestId === state.awRequestId) {
      state.awInFlight = false;
      if (state.awAbortController === controller) state.awAbortController = null;
    }
  }
}

// Session Start / Stop (Supports Full Camera+Activity, Privacy No-Camera, and Browser MediaPipe)
async function toggleSession() {
  if (state.running) {
    stopSession();
    return;
  }

  state.engineMode = engineSelect.value;
  updateModeChrome();
  btnStartCam.disabled = true;
  btnStartCam.textContent = "Starting...";
  setBanner("drifting", "STARTING SESSION...");

  if (state.engineMode === "hybrid" || state.engineMode === "privacy") {
    const useCamera = state.engineMode === "hybrid";
    try {
      const ws = new WebSocket(`ws://127.0.0.1:8000/ws?camera=${useCamera}`);
      await new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error("Backend timeout")), 4000);
        ws.onopen = () => {
          clearTimeout(timer);
          resolve();
        };
        ws.onerror = () => {
          clearTimeout(timer);
          reject(new Error("Local backend not running on port 8000"));
        };
      });

      state.ws = ws;
      state.running = true;
      state.mode = "normal";
      state.awaySeconds = 0;
      state.highRestlessSeconds = 0;
      state.lastFrameTime = performance.now();

      videoEl.classList.add("hidden");
      overlayCanvas.classList.add("hidden");
      videoPlaceholder.classList.add("hidden");

      if (useCamera) {
        privacyShield.classList.add("hidden");
        hybridFeed.src = `http://127.0.0.1:8000/video?t=${Date.now()}`;
        hybridFeed.classList.remove("hidden");
        btnCalibrate.disabled = false;
        sendBackendCmd({ cmd: "toggle_overlay", value: toggleMesh.checked });
        setBanner("focused", "FULL MODE · CAMERA + ACTIVITY");
        setPetState(
          "focused",
          "<strong>MobileOne-S0 Gaze + Global Activity</strong> live! Click <strong>Calibrate Edges (5s)</strong> to match your monitor."
        );
      } else {
        hybridFeed.src = "";
        hybridFeed.classList.add("hidden");
        privacyShield.classList.remove("hidden");
        btnCalibrate.disabled = true;
        calibrationPill.textContent = "No-Camera Privacy";
        calibrationPill.className = "chip ok";
        setBanner("focused", "PRIVACY MODE · CAMERA OFF");
        setPetState(
          "focused",
          "<strong>No-Camera Mode</strong> active! Tracking Active Apps, Alt-Tabs & Cursor Restlessness privately."
        );
      }

      liveDot.classList.add("active");
      btnStartCam.textContent = "Stop Session";
      btnStartCam.disabled = false;
      startActivityWatchPoll();

      ws.onmessage = (evt) => {
        if (!state.running) return;
        const now = performance.now();
        const dt = Math.min(0.25, Math.max(0.01, (now - state.lastFrameTime) / 1000));
        state.lastFrameTime = now;
        try {
          const msg = JSON.parse(evt.data);
          updateUIAndLogic(
            {
              source: useCamera ? "hybrid" : "privacy",
              cameraEnabled: Boolean(msg.cameraEnabled),
              faceDetected: Boolean(msg.faceDetected),
              yaw: msg.gazeYawDeg || 0,
              pitch: msg.gazePitchDeg || 0,
              restlessness: msg.restlessness || 0,
              breakProgress: msg.breakProgress || 0,
              sparkline: msg.sparkline || tracker.sparkline,
              activity: {
                activeWindow: msg.activeWindow || "Desktop",
                appCategory: msg.appCategory || "neutral",
                altTabs30s: msg.altTabs30s || 0,
                globalIdleSeconds: msg.globalIdleSeconds || 0,
                inputActive: Boolean(msg.inputActive),
                distractionAppSeconds: msg.distractionAppSeconds || 0,
              },
            },
            dt,
            now
          );
        } catch (err) {
          console.warn("WS parse error:", err);
        }
      };

      ws.onclose = () => {
        if (state.running && (state.engineMode === "hybrid" || state.engineMode === "privacy")) {
          stopSession();
          setPetState(
            "nudge",
            "Local Python server disconnected. Start <code>uvicorn backend.server:app</code> or switch to <strong>Browser Only: MediaPipe</strong>."
          );
        }
      };
      return;
    } catch (err) {
      console.warn("Backend offline:", err);
      setBanner("away", "BACKEND OFFLINE");
      btnStartCam.textContent = "Start Session";
      btnStartCam.disabled = false;
      setPetState(
        "nudge",
        `Start Python server (<code>py -3.12 -m uvicorn backend.server:app --port 8000</code>) or switch to <strong>Browser Only: MediaPipe</strong>.`
      );
      return;
    }
  }

  // Fallback: Browser-Only MediaPipe FaceLandmarker
  try {
    await tracker.init();
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 360, facingMode: "user" },
      audio: false,
    });
    state.stream = stream;
    videoEl.srcObject = stream;
    await videoEl.play();

    videoEl.classList.remove("hidden");
    overlayCanvas.classList.remove("hidden");
    hybridFeed.classList.add("hidden");
    hybridFeed.src = "";
    privacyShield.classList.add("hidden");
    videoPlaceholder.classList.add("hidden");

    state.running = true;
    state.mode = "normal";
    state.awaySeconds = 0;
    state.highRestlessSeconds = 0;
    liveDot.classList.add("active");
    btnStartCam.textContent = "Stop Session";
    btnStartCam.disabled = false;
    btnCalibrate.disabled = false;

    setBanner("focused", "FOCUSED · ON SCREEN");
    setPetState(
      "focused",
      "Browser MediaPipe live! Click <strong>Calibrate Edges (5s)</strong> to tune for your screen."
    );
    startTrackingLoop();
  } catch (err) {
    console.error(err);
    setBanner("away", "CAMERA ERROR");
    btnStartCam.textContent = "Start Session";
    btnStartCam.disabled = false;
    setPetState("nudge", `Could not start camera: <strong>${err.message}</strong>`);
  }
}

function stopSession() {
  state.running = false;
  stopTrackingLoop();
  stopActivityWatchPoll();
  if (state.ws) {
    try { state.ws.close(); } catch {}
    state.ws = null;
  }
  hybridFeed.src = "";
  hybridFeed.classList.add("hidden");
  privacyShield.classList.add("hidden");
  videoEl.classList.remove("hidden");
  overlayCanvas.classList.remove("hidden");
  if (state.stream) {
    state.stream.getTracks().forEach((t) => t.stop());
    state.stream = null;
  }
  videoEl.srcObject = null;
  liveDot.classList.remove("active");
  videoPlaceholder.classList.remove("hidden");
  btnStartCam.textContent = "Start Session";
  btnCalibrate.disabled = true;
  statAttention.textContent = "—";
  statAway.textContent = "0.0s";
  statRestless.textContent = "0 / 100";
  actWindow.textContent = "—";
  actCategory.textContent = "Idle";
  actCategory.className = "chip";
  actAltTabs.textContent = "0";
  actIdle.textContent = "0s";
  exitIntervention();
}

// Browser MediaPipe resilient loop
function tickFrame(now) {
  if (!state.running) return;
  try {
    const dt = Math.min(0.25, Math.max(0.01, (now - state.lastFrameTime) / 1000));
    state.lastFrameTime = now;
    if (videoEl.paused && state.stream) videoEl.play().catch(() => {});

    const data = tracker.processFrame(
      videoEl,
      overlayCanvas,
      toggleMesh.checked && !document.hidden,
      now
    );
    if (data) {
      const idleSec = (now - state.lastInputTime) / 1000;
      // Count browser tab switches in last 30s
      const cutoff = now - 30000;
      while (state.browserTabSwitches.length && state.browserTabSwitches[0] < cutoff) {
        state.browserTabSwitches.shift();
      }
      updateUIAndLogic(
        {
          ...data,
          source: "mediapipe",
          cameraEnabled: true,
          activity: {
            activeWindow: document.hidden ? "Another Window / Tab" : "NeuroPet (Browser)",
            appCategory: "neutral",
            altTabs30s: state.browserTabSwitches.length,
            globalIdleSeconds: Math.min(999, Math.max(0, idleSec)),
            inputActive: idleSec < 3.0,
            distractionAppSeconds: 0,
          },
        },
        dt,
        now
      );
    }
  } catch (err) {
    console.warn("Frame recovered:", err);
  }
}

function rafLoop(now) {
  if (!state.running || document.hidden) {
    state.rafId = null;
    return;
  }
  tickFrame(now);
  state.rafId = requestAnimationFrame(rafLoop);
}

function startTrackingLoop() {
  stopTrackingLoop();
  state.lastFrameTime = performance.now();
  if (!document.hidden) state.rafId = requestAnimationFrame(rafLoop);
  state.bgTimerId = setInterval(() => {
    if (!state.running) return;
    if (document.hidden) tickFrame(performance.now());
    else if (state.rafId === null) state.rafId = requestAnimationFrame(rafLoop);
  }, 250);
}

function stopTrackingLoop() {
  if (state.rafId !== null) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }
  if (state.bgTimerId !== null) {
    clearInterval(state.bgTimerId);
    state.bgTimerId = null;
  }
}

document.addEventListener("visibilitychange", () => {
  if (!state.running) return;
  if (document.hidden) {
    state.browserTabSwitches.push(performance.now());
  }
  if (state.engineMode === "mediapipe") {
    state.lastFrameTime = performance.now();
    if (!document.hidden) {
      if (videoEl.paused && state.stream) videoEl.play().catch(() => {});
      if (state.rafId === null) state.rafId = requestAnimationFrame(rafLoop);
    }
  }
});

// Core Unified Update Logic (Handles Full Mode, No-Camera Privacy Mode, AND Browser MediaPipe!)
function updateUIAndLogic(data, dt, now) {
  const act = data.activity || {
    activeWindow: "—",
    appCategory: "neutral",
    altTabs30s: 0,
    globalIdleSeconds: 0,
    inputActive: false,
    distractionAppSeconds: 0,
  };

  // 0. Always update Global Activity Strip
  actWindow.textContent = act.activeWindow;
  actAltTabs.textContent = String(act.altTabs30s);
  actIdle.textContent = `${Math.round(act.globalIdleSeconds)}s`;
  if (act.appCategory === "distraction") {
    actCategory.textContent = "Distraction";
    actCategory.className = "chip warn";
  } else if (act.appCategory === "work") {
    actCategory.textContent = "Study / Work";
    actCategory.className = "chip ok";
  } else {
    actCategory.textContent = "Neutral";
    actCategory.className = "chip";
  }

  // Combined eye signals for Browser MediaPipe
  const combinedEyeX =
    data.source === "mediapipe" && data.faceDetected
      ? (data.blendEyeX || 0) * 0.55 + (data.irisRelX || 0) * 2.4
      : 0;
  const combinedEyeY =
    data.source === "mediapipe" && data.faceDetected
      ? (data.blendEyeY || 0) * 0.65 + (data.irisRelY || 0) * 2.2
      : 0;

  // 1. 5-Point Edge Calibration (when active in Camera modes)
  if (calibrator.active && data.cameraEnabled && data.faceDetected) {
    const res = calibrator.recordCalibrationFrame(
      data.yaw,
      data.pitch,
      combinedEyeX,
      combinedEyeY,
      now
    );
    if (res.done) {
      calOverlay.classList.add("hidden");
      calibrationPill.textContent = "Edges Calibrated";
      calibrationPill.className = "chip ok";
      setBanner("focused", "CALIBRATED · ON SCREEN");
      setPetState("focused", "All 4 monitor edges calibrated! Enjoy personalized tracking.");
    } else if (res.point) {
      calDot.style.left = res.point.left;
      calDot.style.top = res.point.top;
      calInstruction.textContent = `Step ${res.stepNumber}/${res.totalSteps} (${res.point.label}): Look naturally at the glowing dot.`;
    }
    return;
  }

  // 2. Always update Live Attention, Gaze Box, and Restlessness Indicators
  const inDistractionApp = act.appCategory === "distraction";
  const isPrivacyMode = !data.cameraEnabled;

  let pred = { sx: 0.5, sy: 0.5, relYaw: 0, relPitch: 0, onScreen: true };
  if (!isPrivacyMode) {
    if (data.faceDetected) {
      pred =
        data.source === "hybrid"
          ? calibrator.evaluateNeuralGaze(data.yaw, data.pitch)
          : calibrator.evaluate(
              data.yaw,
              data.pitch,
              combinedEyeX,
              combinedEyeY,
              tracker.headPoseOnlyMode
            );
    } else {
      pred.onScreen = false;
    }
    drawGazeMap(gazeMapCanvas, pred.sx, pred.sy, pred.onScreen && !inDistractionApp);
  }

  metricPose.textContent = isPrivacyMode
    ? "Camera Off"
    : `${pred.relYaw.toFixed(0)}° / ${pred.relPitch.toFixed(0)}°`;
  metricGaze.textContent = isPrivacyMode ? "Activity Only" : `${pred.sx.toFixed(2)}, ${pred.sy.toFixed(2)}`;
  metricInput.textContent = act.inputActive ? "Active" : `Idle (${Math.round(act.globalIdleSeconds)}s)`;

  // Determine live focused state across Camera + Activity!
  // Distracting app ALWAYS counts as distracted (even if looking at screen!).
  // In Privacy (No-Camera) mode: distracted if in a Distraction app OR globally idle > 45s.
  // In Camera mode: distracted if in Distraction app OR (off-screen AND not actively typing in a work app).
  let isFocusedNow = true;
  let distractionReason = "";

  if (inDistractionApp) {
    isFocusedNow = false;
    distractionReason = `Distraction app (${act.activeWindow})`;
  } else if (isPrivacyMode) {
    if (act.globalIdleSeconds > 45) {
      isFocusedNow = false;
      distractionReason = "Away / Idle (>45s)";
    }
  } else {
    if (!data.faceDetected) {
      isFocusedNow = false;
      distractionReason = "No face detected";
    } else if (!pred.onScreen && !act.inputActive) {
      isFocusedNow = false;
      distractionReason = "Looking away from screen";
    }
  }

  if (inDistractionApp) {
    statAttention.textContent = "Distracted App";
    statAttention.style.color = "var(--danger)";
  } else if (isPrivacyMode) {
    statAttention.textContent = isFocusedNow ? "On Task" : "Idle / Away";
    statAttention.style.color = isFocusedNow ? "var(--ok)" : "var(--warn)";
  } else if (!data.faceDetected) {
    statAttention.textContent = "No Face";
    statAttention.style.color = "var(--danger)";
  } else if (pred.onScreen) {
    statAttention.textContent = "On Screen";
    statAttention.style.color = "var(--ok)";
  } else if (act.inputActive) {
    statAttention.textContent = "Working";
    statAttention.style.color = "var(--primary)";
  } else {
    statAttention.textContent = "Looking Away";
    statAttention.style.color = "var(--warn)";
  }

  // Restlessness & Sparkline (Camera Motor + Digital Alt-Tab/Cursor)
  statRestless.textContent = `${data.restlessness} / 100`;
  if (data.restlessness >= state.hyperThreshold) {
    statRestless.style.color = "var(--danger)";
    restlessLabel.textContent = "High";
    restlessLabel.style.color = "var(--danger)";
  } else if (data.restlessness >= state.hyperThreshold * 0.65) {
    statRestless.style.color = "var(--warn)";
    restlessLabel.textContent = "Elevated";
    restlessLabel.style.color = "var(--warn)";
  } else {
    statRestless.style.color = "var(--ok)";
    restlessLabel.textContent = "Calm";
    restlessLabel.style.color = "var(--ok)";
  }
  drawSparkline(sparklineCanvas, data.sparkline || tracker.sparkline, state.hyperThreshold);

  // 3. Active Interventions
  if (state.mode === "active_break") {
    // In No-Camera mode, use a clean 15s stretch countdown; in Camera mode, verify live movement!
    const pct = isPrivacyMode
      ? Math.min(100, Math.round(((now - state.breakStart) / 15000) * 100))
      : data.breakProgress;
    progressFill.style.width = `${pct}%`;
    taskPct.textContent = `${pct}%`;
    if (pct >= 100) startBreathingCooldown();
    return;
  }

  if (state.mode === "breathing") {
    const elapsed = (now - state.breathingStart) / 1000;
    const totalBreathSecs = 24;
    const pct = Math.min(100, Math.round((elapsed / totalBreathSecs) * 100));
    const cycleNum = Math.min(3, Math.floor(elapsed / 8) + 1);
    const cyclePos = elapsed % 8;
    const inhaling = cyclePos < 4;
    const secsLeft = inhaling ? Math.ceil(4 - cyclePos) : Math.ceil(8 - cyclePos);

    breathingPhase.textContent = inhaling ? "Inhale" : "Exhale";
    breathingCountdown.textContent = `${secsLeft}s`;
    breathingCycle.textContent = `Breath ${cycleNum} of 3`;

    const scale = inhaling
      ? 0.62 + (cyclePos / 4) * 0.6
      : 1.22 - ((cyclePos - 4) / 4) * 0.6;
    breathingOrb.style.transform = `scale(${scale.toFixed(3)})`;

    progressFill.style.width = `${pct}%`;
    taskPct.textContent = `${pct}%`;

    if (elapsed >= totalBreathSecs) completeResetCelebration();
    return;
  }

  if (state.mode === "celebrate") {
    if (now >= state.celebrateUntil) exitIntervention();
    return;
  }

  // 4. Normal Monitoring Mode
  const snoozed = now < state.snoozeUntil;

  if (isFocusedNow || snoozed) {
    state.awaySeconds = Math.max(0, state.awaySeconds - dt * 3.0);
    if (state.awaySeconds === 0) {
      if (state.petState !== "focused") {
        hideTask();
        setPetState("focused", "Nice focus! Earning Focus XP.");
      }
      setBanner(
        "focused",
        snoozed
          ? "TAKING NOTES (SNOOZED)"
          : isPrivacyMode
          ? "FOCUSED · PRIVACY MODE"
          : "FOCUSED · ON SCREEN"
      );
    }
    if (isFocusedNow) {
      state.xpAccumulator += dt;
      if (state.xpAccumulator >= 5) {
        state.xpAccumulator -= 5;
        state.xp += 1;
        xpValue.textContent = String(state.xp);
      }
    }
  } else {
    state.awaySeconds += dt;
    if (state.awaySeconds >= state.awayThreshold) {
      setBanner(
        "away",
        inDistractionApp
          ? `DISTRACTION APP · ${state.awaySeconds.toFixed(1)}s`
          : `DISTRACTED · ${state.awaySeconds.toFixed(1)}s`
      );
      if (now >= state.nudgeCooldownUntil && state.petState !== "nudge") {
        state.nudgeCooldownUntil = now + 8000;
        setPetState(
          "nudge",
          inDistractionApp
            ? `Noticed you switched to <strong>${act.activeWindow}</strong>. Ready to hop back to work?`
            : `Hey! ${distractionReason}. Ready to jump back in?`
        );
        showTask({
          title: inDistractionApp ? "App-Switch Check-In" : "Gentle Focus Nudge",
          desc: inDistractionApp
            ? "Taking a planned break or researching? Tap Taking Notes to pause nudges for 60s."
            : "Reading paper notes? Tap Taking Notes so I stay quiet.",
          showProgress: false,
          actions: [
            { label: "I'm Back", cls: "btn-primary", onClick: () => exitIntervention() },
            { label: "Taking Notes (60s)", cls: "btn-secondary", onClick: () => activateSnooze(60) },
          ],
        });
      }
    } else if (state.awaySeconds >= state.awayThreshold * 0.4) {
      setBanner("drifting", `DRIFTING · ${state.awaySeconds.toFixed(1)}s`);
      if (state.petState === "focused") {
        setPetState("drifting", `${distractionReason}... staying quiet for a moment.`);
      }
    }
  }
  statAway.textContent = `${state.awaySeconds.toFixed(1)}s`;

  // Prong 2: Auto-trigger Active Break on sustained high restlessness (4s) — works in BOTH Camera & Privacy modes!
  if (data.restlessness >= state.hyperThreshold && !snoozed) {
    state.highRestlessSeconds += dt;
    if (state.highRestlessSeconds >= 4.0) startActiveBreak();
  } else {
    state.highRestlessSeconds = Math.max(0, state.highRestlessSeconds - dt);
  }
}

// Button Bindings
btnStartCam.addEventListener("click", toggleSession);
btnCalibrate.addEventListener("click", startCalibration);
btnCancelCal.addEventListener("click", cancelCalibration);
btnActiveBreak.addEventListener("click", startActiveBreak);
btnBreathing.addEventListener("click", startBreathingCooldown);
btnSnooze.addEventListener("click", () => activateSnooze(60));
btnCompact.addEventListener("click", () => {
  const compact = appEl.classList.toggle("compact-mode");
  btnCompact.textContent = compact ? "Full View" : "Pet Only";
});

// Initial Render
updateModeChrome();
petContainer.innerHTML = renderPetSVG("idle");
drawSparkline(sparklineCanvas, tracker.sparkline, state.hyperThreshold);

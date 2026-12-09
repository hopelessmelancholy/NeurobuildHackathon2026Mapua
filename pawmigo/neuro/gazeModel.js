// Copied unchanged from the team repo (neuropet/src/gazeModel.js).
/**
 * Universal Attention & Gaze Engine with 5-Point Monitor-Edge Calibration
 *
 * Calibrates Center + Left + Right + Top + Bottom edges of the user's actual monitor (~5.5s)
 * to learn exact asymmetric degree limits for ANY screen size or webcam placement.
 * Works cleanly for both Hybrid MobileOne-S0 Neural Gaze and Browser MediaPipe Fallback.
 */

export class Kalman1D {
  constructor(processNoise = 0.06, measurementNoise = 0.05) {
    this.q = processNoise;
    this.r = measurementNoise;
    this.x = 0.5;
    this.p = 1.0;
    this.initialized = false;
  }

  reset(val = 0.5) {
    this.x = val;
    this.p = 1.0;
    this.initialized = false;
  }

  update(measurement) {
    if (!this.initialized) {
      this.x = measurement;
      this.p = 0.25;
      this.initialized = true;
      return this.x;
    }
    this.p += this.q;
    const k = this.p / (this.p + this.r);
    this.x += k * (measurement - this.x);
    this.p *= 1 - k;
    return this.x;
  }
}

export class AttentionEngine {
  constructor() {
    this.isCalibrated = false;
    // Neutral center baseline
    this.neutral = { yaw: 0, pitch: 0, eyeX: 0, eyeY: 0 };

    // Asymmetric per-edge screen limits (in degrees from center) — updated automatically by 5-Point Edge Calibration!
    this.neuralLimits = { left: 14, right: 14, up: 9, down: 24 };
    this.mpLimits = { left: 22, right: 22, up: 11, down: 18 };

    // Snappy low-latency 2D Kalman filters for Browser MediaPipe
    this.kalmanX = new Kalman1D(0.06, 0.05);
    this.kalmanY = new Kalman1D(0.06, 0.05);

    // 5-Point Monitor-Edge Calibration (Center + 4 Screen Edges)
    this.points = [
      { key: "center", label: "Center of Screen", left: "50%", top: "50%" },
      { key: "left", label: "Left Edge", left: "4%", top: "50%" },
      { key: "right", label: "Right Edge", left: "96%", top: "50%" },
      { key: "top", label: "Top Edge", left: "50%", top: "5%" },
      { key: "bottom", label: "Bottom Edge", left: "50%", top: "95%" },
    ];
    this.active = false;
    this.calMode = "hybrid"; // "hybrid" | "mediapipe"
    this.stepIndex = 0;
    this.stepStart = 0;
    this.stepDurationMs = 1150;
    this.warmupMs = 300;
    this.stepSamples = [];
    this.recorded = {};
  }

  startCalibration(mode = "hybrid") {
    this.active = true;
    this.calMode = mode;
    this.stepIndex = 0;
    this.stepStart = performance.now();
    this.stepSamples = [];
    this.recorded = {};
    return this.points[0];
  }

  cancelCalibration() {
    this.active = false;
    this.stepSamples = [];
  }

  recordCalibrationFrame(yaw, pitch, eyeX = 0, eyeY = 0, now = performance.now()) {
    if (!this.active) return { done: false };
    const elapsed = now - this.stepStart;

    if (elapsed >= this.warmupMs) {
      this.stepSamples.push({ yaw, pitch, eyeX, eyeY });
    }

    if (elapsed >= this.stepDurationMs) {
      const pt = this.points[this.stepIndex];
      if (this.stepSamples.length > 0) {
        const n = this.stepSamples.length;
        this.recorded[pt.key] = {
          yaw: this.stepSamples.reduce((s, p) => s + p.yaw, 0) / n,
          pitch: this.stepSamples.reduce((s, p) => s + p.pitch, 0) / n,
          eyeX: this.stepSamples.reduce((s, p) => s + p.eyeX, 0) / n,
          eyeY: this.stepSamples.reduce((s, p) => s + p.eyeY, 0) / n,
        };
      }
      this.stepSamples = [];
      this.stepIndex += 1;
      this.stepStart = now;

      if (this.stepIndex >= this.points.length) {
        this._finalizeEdges();
        this.active = false;
        return {
          done: true,
          neutral: this.neutral,
          limits: this.calMode === "hybrid" ? this.neuralLimits : this.mpLimits,
        };
      }
    }

    return {
      done: false,
      point: this.points[this.stepIndex],
      stepNumber: this.stepIndex + 1,
      totalSteps: this.points.length,
      progress: Math.min(1, elapsed / this.stepDurationMs),
    };
  }

  _finalizeEdges() {
    const c = this.recorded.center;
    if (!c) return;
    this.neutral = { ...c };

    const pad = 1.18; // +18% comfortable bezel cushion so reading near the edge stays ON SCREEN
    const leftDelta = this.recorded.left ? Math.abs(this.recorded.left.yaw - c.yaw) : 12;
    const rightDelta = this.recorded.right ? Math.abs(this.recorded.right.yaw - c.yaw) : 12;
    const topDelta = this.recorded.top ? Math.abs(this.recorded.top.pitch - c.pitch) : 8;
    const bottomDelta = this.recorded.bottom ? Math.abs(this.recorded.bottom.pitch - c.pitch) : 14;

    if (this.calMode === "hybrid") {
      this.neuralLimits = {
        left: Math.max(8, Math.min(30, leftDelta * pad)),
        right: Math.max(8, Math.min(30, rightDelta * pad)),
        up: Math.max(6, Math.min(22, topDelta * pad)),
        down: Math.max(10, Math.min(32, bottomDelta * pad)),
      };
    } else {
      this.mpLimits = {
        left: Math.max(12, Math.min(34, leftDelta * pad + 4)),
        right: Math.max(12, Math.min(34, rightDelta * pad + 4)),
        up: Math.max(8, Math.min(24, topDelta * pad + 2)),
        down: Math.max(12, Math.min(30, bottomDelta * pad + 3)),
      };
    }

    this.isCalibrated = true;
    this.kalmanX.reset(0.5);
    this.kalmanY.reset(0.5);
  }

  /**
   * Browser MediaPipe evaluator (3D head pose + bone-anchored iris/blendshapes)
   */
  evaluate(yaw, pitch, eyeX = 0, eyeY = 0, headPoseOnly = false) {
    const relYaw = yaw - this.neutral.yaw;
    const relPitch = pitch - this.neutral.pitch;
    const relEyeX = headPoseOnly ? 0 : eyeX - this.neutral.eyeX;
    const relEyeY = headPoseOnly ? 0 : eyeY - this.neutral.eyeY;

    const yawLimit = relYaw >= 0 ? this.mpLimits.left : this.mpLimits.right;
    const pitchLimit = relPitch >= 0 ? this.mpLimits.down : this.mpLimits.up;

    const rawSx = 0.5 - (relYaw / yawLimit) * 0.5 - relEyeX * 0.85;
    const eyeYWeight = relEyeY < 0 ? 0.68 : 0.52;
    const rawSy = 0.5 + (relPitch / pitchLimit) * 0.5 + relEyeY * eyeYWeight;

    const sx = this.kalmanX.update(rawSx);
    const sy = this.kalmanY.update(rawSy);

    const onScreen = sx >= 0.0 && sx <= 1.0 && sy >= 0.0 && sy <= 1.0;
    return { sx, sy, relYaw, relPitch, onScreen };
  }

  /**
   * Hybrid MobileOne-S0 Neural Gaze evaluator using the 5-point calibrated monitor edges!
   * - gazeYawDeg > 0 => looking LEFT (sx -> 0); gazeYawDeg < 0 => looking RIGHT (sx -> 1)
   * - gazePitchDeg > 0 => looking UP (sy -> 0); gazePitchDeg < 0 => looking DOWN (sy -> 1)
   */
  evaluateNeuralGaze(gazeYawDeg, gazePitchDeg) {
    const relYaw = gazeYawDeg - this.neutral.yaw;
    const relPitch = gazePitchDeg - this.neutral.pitch;

    const yawLimit = relYaw >= 0 ? this.neuralLimits.left : this.neuralLimits.right;
    const pitchLimit = relPitch >= 0 ? this.neuralLimits.up : this.neuralLimits.down;

    const sx = 0.5 - (relYaw / yawLimit) * 0.5;
    const sy = 0.5 - (relPitch / pitchLimit) * 0.5;

    const onScreen = sx >= 0.0 && sx <= 1.0 && sy >= 0.0 && sy <= 1.0;
    return { sx, sy, relYaw, relPitch, onScreen };
  }
}

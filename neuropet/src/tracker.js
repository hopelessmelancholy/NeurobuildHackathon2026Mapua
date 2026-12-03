import { FaceLandmarker, FilesetResolver } from "@mediapipe/tasks-vision";

// Key MediaPipe 478-landmark indices
const LEFT_IRIS_CENTER = 468;
const RIGHT_IRIS_CENTER = 473;
const LEFT_EYE_TOP = 159;
const LEFT_EYE_BOTTOM = 145;
const LEFT_EYE_INNER = 133;
const LEFT_EYE_OUTER = 33;
const RIGHT_EYE_TOP = 386;
const RIGHT_EYE_BOTTOM = 374;
const RIGHT_EYE_INNER = 362;
const RIGHT_EYE_OUTER = 263;
const NOSE_TIP = 1;
const FOREHEAD_TOP = 10;
const CHIN_BOTTOM = 152;
const LEFT_CHEEK = 234;
const RIGHT_CHEEK = 454;

/**
 * Computes distance- and position-invariant Head Yaw/Pitch/Roll directly from 3D face landmarks.
 * Unlike camera-origin projections, ratios of relative face vectors stay ~0° when looking straight
 * regardless of sitting close, far, or shifting in the chair.
 */
function landmarksToHeadPose(landmarks, aspectRatio = 360 / 640) {
  const lCheek = landmarks[LEFT_CHEEK];
  const rCheek = landmarks[RIGHT_CHEEK];
  const forehead = landmarks[FOREHEAD_TOP];
  const chin = landmarks[CHIN_BOTTOM];

  if (!lCheek || !rCheek || !forehead || !chin) {
    return { yaw: 0, pitch: 0, roll: 0 };
  }

  const radToDeg = 180 / Math.PI;
  // Horizontal vector across face (x and z are both width-normalized)
  const vx = rCheek.x - lCheek.x;
  const vy_roll = (rCheek.y - lCheek.y) * aspectRatio;
  const vz_yaw = rCheek.z - lCheek.z;

  // Vertical vector down face: scale y by (height / width) to match MediaPipe's width-normalized z!
  const hy = (chin.y - forehead.y) * aspectRatio;
  const hz_pitch = chin.z - forehead.z;

  // Turn to user's left => rCheek moves back (+z) => yaw > 0
  const yaw = Math.atan2(vz_yaw, Math.max(0.01, vx)) * radToDeg;
  // Tilt chin down => chin moves back (+z) => pitch > 0
  const pitch = Math.atan2(hz_pitch, Math.max(0.01, hy)) * radToDeg;
  const roll = Math.atan2(vy_roll, Math.max(0.01, vx)) * radToDeg;

  return { yaw, pitch, roll };
}
const FACE_OVAL_INDICES = [
  10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
  397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136,
  172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109, 10,
];

/**
 * Extracts Euler angles (degrees) from MediaPipe's 4x4 column-major facialTransformationMatrix.
 */
function matrixToEulerDegrees(m) {
  // Column-major 4x4: [m0 m4 m8 m12; m1 m5 m9 m13; m2 m6 m10 m14; ...]
  const r00 = m[0];
  const r10 = m[1];
  const r20 = m[2];
  const r21 = m[6];
  const r22 = m[10];

  const sy = Math.sqrt(r00 * r00 + r10 * r10);
  const singular = sy < 1e-6;

  let pitch, yaw, roll;
  if (!singular) {
    pitch = Math.atan2(r21, r22);
    yaw = Math.atan2(-r20, sy);
    roll = Math.atan2(r10, r00);
  } else {
    pitch = Math.atan2(-m[9], m[5]);
    yaw = Math.atan2(-r20, sy);
    roll = 0;
  }

  const radToDeg = 180 / Math.PI;
  return {
    yaw: yaw * radToDeg,
    pitch: pitch * radToDeg,
    roll: roll * radToDeg,
  };
}

export class NeuroTracker {
  constructor() {
    this.landmarker = null;
    this.ready = false;
    this.lastTimestampMs = 0;
    this.lastVideoTime = -1;
    this.lastResult = null;
    this.headPoseOnlyMode = false; // Inclusive mode for glasses / glare / narrow eye aperture

    // EMA-smoothed gaze signals
    this.smoothGazeX = 0;
    this.smoothGazeY = 0;
    this.smoothAlpha = 0.32;
    this.blinkStartMs = null;

    // Rolling head motion history (QbTest-style restlessness index)
    this.prevHead = null;
    this.motionWindow = []; // { t, speed }
    this.restlessness = 0;
    this.sparkline = new Array(90).fill(0);
    this.lastSparkSample = 0;

    // Active Movement Micro-Break verification (counts intentional gentle head/shoulder motion)
    this.breakActive = false;
    this.breakProgress = 0; // 0..100
  }

  async init() {
    if (this.ready) return;

    // Prefer local offline WASM & model (zero Wi-Fi dependency during demo!), fallback to CDN
    let vision;
    try {
      vision = await FilesetResolver.forVisionTasks("/wasm");
    } catch {
      vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21/wasm"
      );
    }

    const localModelOk = await fetch("/models/face_landmarker.task", { method: "HEAD" })
      .then((r) => r.ok)
      .catch(() => false);

    const modelAssetPath = localModelOk
      ? "/models/face_landmarker.task"
      : "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

    const commonOptions = {
      runningMode: "VIDEO",
      numFaces: 1,
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: true,
    };

    try {
      this.landmarker = await FaceLandmarker.createFromOptions(vision, {
        ...commonOptions,
        baseOptions: { modelAssetPath, delegate: "GPU" },
      });
    } catch {
      this.landmarker = await FaceLandmarker.createFromOptions(vision, {
        ...commonOptions,
        baseOptions: { modelAssetPath, delegate: "CPU" },
      });
    }

    this.ready = true;
  }

  startActiveBreakVerification() {
    this.breakActive = true;
    this.breakProgress = 0;
  }

  stopActiveBreakVerification() {
    this.breakActive = false;
    this.breakProgress = 0;
  }

  /**
   * Process one video frame & optionally draw landmark overlay.
   */
  processFrame(videoEl, canvasEl, drawOverlay = true, nowMs = performance.now()) {
    if (
      !this.ready ||
      !this.landmarker ||
      videoEl.readyState < 2 ||
      videoEl.videoWidth === 0 ||
      videoEl.videoHeight === 0
    ) {
      return this.lastResult;
    }

    // Skip if browser hasn't decoded a new video frame yet (prevents MediaPipe timestamp/frame errors)
    if (videoEl.currentTime === this.lastVideoTime && this.lastResult) {
      return this.lastResult;
    }
    this.lastVideoTime = videoEl.currentTime;

    // MediaPipe VIDEO mode strictly requires monotonically increasing integer timestamps
    const ts = Math.max(Math.floor(nowMs), this.lastTimestampMs + 1);
    this.lastTimestampMs = ts;

    let result;
    try {
      result = this.landmarker.detectForVideo(videoEl, ts);
    } catch (err) {
      console.warn("MediaPipe skipped transient frame:", err);
      return this.lastResult;
    }

    const ctx = canvasEl.getContext("2d");

    if (canvasEl.width !== videoEl.videoWidth || canvasEl.height !== videoEl.videoHeight) {
      canvasEl.width = videoEl.videoWidth || 640;
      canvasEl.height = videoEl.videoHeight || 360;
    }
    ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);

    const landmarks = result.faceLandmarks?.[0];
    if (!landmarks) {
      this.prevHead = null;
      this.pushSparkline(this.restlessness, nowMs);
      const noFace = {
        faceDetected: false,
        yaw: 0,
        pitch: 0,
        roll: 0,
        gazeX: this.smoothGazeX,
        gazeY: this.smoothGazeY,
        isBlinking: false,
        restlessness: Math.round(this.restlessness),
        breakProgress: Math.round(this.breakProgress),
      };
      this.lastResult = noFace;
      return noFace;
    }

    // 1. Distance-invariant 3D Head Pose directly from 3D face landmarks (aspect-ratio corrected!)
    const aspectRatio = canvasEl.height / Math.max(1, canvasEl.width);
    const pose = landmarksToHeadPose(landmarks, aspectRatio);

    // 2. Bone-anchored Iris features (divided by RIGID eye-corner width, NEVER fragile eyelid height!)
    //    plus MediaPipe eye-look blendshapes. All features are distance- & position-invariant O(1) units.
    const shapes = {};
    const categories = result.faceBlendshapes?.[0]?.categories || [];
    for (const c of categories) {
      shapes[c.categoryName] = c.score;
    }

    const blinkScore = ((shapes.eyeBlinkLeft || 0) + (shapes.eyeBlinkRight || 0)) / 2;
    const eyesClosed = blinkScore > 0.72;
    if (eyesClosed) {
      if (this.blinkStartMs === null) this.blinkStartMs = nowMs;
    } else {
      this.blinkStartMs = null;
    }
    const isShortBlink = eyesClosed && nowMs - this.blinkStartMs < 400;

    const blendEyeX =
      ((shapes.eyeLookOutLeft || 0) + (shapes.eyeLookInRight || 0)) / 2 -
      ((shapes.eyeLookInLeft || 0) + (shapes.eyeLookOutRight || 0)) / 2;
    const eyeDown = ((shapes.eyeLookDownLeft || 0) + (shapes.eyeLookDownRight || 0)) / 2;
    const eyeUp = ((shapes.eyeLookUpLeft || 0) + (shapes.eyeLookUpRight || 0)) / 2;
    // MediaPipe's eyeLookUp blendshape is ~2.4x weaker in amplitude than eyeLookDown — amplify to match symmetrically!
    const blendEyeY = eyeDown - eyeUp * 2.4;

    const leftIris = landmarks[LEFT_IRIS_CENTER];
    const rightIris = landmarks[RIGHT_IRIS_CENTER];
    const lOut = landmarks[LEFT_EYE_OUTER];
    const lIn = landmarks[LEFT_EYE_INNER];
    const rOut = landmarks[RIGHT_EYE_OUTER];
    const rIn = landmarks[RIGHT_EYE_INNER];

    let irisRelX = 0;
    let irisRelY = 0;
    if (leftIris && rightIris && lOut && lIn && rOut && rIn) {
      const lW = Math.max(0.008, Math.hypot(lIn.x - lOut.x, lIn.y - lOut.y));
      const rW = Math.max(0.008, Math.hypot(rOut.x - rIn.x, rOut.y - rIn.y));
      const lCx = (lOut.x + lIn.x) / 2;
      const lCy = (lOut.y + lIn.y) / 2;
      const rCx = (rOut.x + rIn.x) / 2;
      const rCy = (rOut.y + rIn.y) / 2;

      irisRelX = (((leftIris.x - lCx) / lW) + ((rightIris.x - rCx) / rW)) / 2;
      irisRelY = (((leftIris.y - lCy) / lW) + ((rightIris.y - rCy) / rW)) / 2;
    }

    // Distance- & chair-position-invariant 7-feature vector (all scaled to ~O(1))
    const features = [
      pose.yaw / 30,
      pose.pitch / 25,
      pose.roll / 30,
      this.headPoseOnlyMode ? 0 : irisRelX * 4.0,
      this.headPoseOnlyMode ? 0 : irisRelY * 4.0,
      this.headPoseOnlyMode ? 0 : blendEyeX,
      this.headPoseOnlyMode ? 0 : blendEyeY,
    ];

    // 3. QbTest-Style Scale-Normalized Head Restlessness (5-second rolling RMS velocity)
    const nose = landmarks[NOSE_TIP];
    const leftEye = landmarks[LEFT_EYE_OUTER];
    const rightEye = landmarks[RIGHT_EYE_OUTER];
    const interOcular = Math.max(
      0.04,
      Math.hypot(leftEye.x - rightEye.x, leftEye.y - rightEye.y)
    );

    if (this.prevHead) {
      const dt = Math.max(0.016, (nowMs - this.prevHead.t) / 1000);
      // Translation speed normalized by face size (distance-invariant)
      const transSpeed =
        Math.hypot(nose.x - this.prevHead.x, nose.y - this.prevHead.y) / interOcular / dt;
      // Angular jitter speed (yaw/pitch/roll degrees per second)
      const rotSpeed =
        (Math.abs(pose.yaw - this.prevHead.yaw) +
          Math.abs(pose.pitch - this.prevHead.pitch) +
          Math.abs(pose.roll - this.prevHead.roll)) /
        dt;

      const combinedMotion = transSpeed * 18 + rotSpeed * 0.65;
      this.motionWindow.push({ t: nowMs, speed: combinedMotion });

      // Keep last 5 seconds
      const cutoff = nowMs - 5000;
      while (this.motionWindow.length > 0 && this.motionWindow[0].t < cutoff) {
        this.motionWindow.shift();
      }

      const avgMotion =
        this.motionWindow.reduce((sum, item) => sum + item.speed, 0) /
        Math.max(1, this.motionWindow.length);

      // Map smoothly to 0..100
      const targetRestless = Math.min(100, Math.max(0, (avgMotion - 4) * 1.45));
      this.restlessness = 0.12 * targetRestless + 0.88 * this.restlessness;

      // Active Break live movement verification: reward deliberate gentle stretches/tilts!
      if (this.breakActive && combinedMotion > 18) {
        this.breakProgress = Math.min(100, this.breakProgress + dt * 18);
      }
    }

    this.prevHead = {
      t: nowMs,
      x: nose.x,
      y: nose.y,
      yaw: pose.yaw,
      pitch: pose.pitch,
      roll: pose.roll,
    };

    this.pushSparkline(this.restlessness, nowMs);

    // 4. Draw Clean Visual Overlay (Face contour + glowing iris trackers)
    if (drawOverlay) {
      this.drawLandmarks(ctx, landmarks, canvasEl.width, canvasEl.height);
    }

    const output = {
      faceDetected: true,
      yaw: pose.yaw,
      pitch: pose.pitch,
      roll: pose.roll,
      blendEyeX,
      blendEyeY,
      irisRelX,
      irisRelY,
      features,
      interOcular,
      noseX: nose.x,
      noseY: nose.y,
      isBlinking: isShortBlink,
      restlessness: Math.round(this.restlessness),
      breakProgress: Math.round(this.breakProgress),
    };
    this.lastResult = output;
    return output;
  }

  pushSparkline(val, nowMs) {
    if (nowMs - this.lastSparkSample >= 330) {
      this.lastSparkSample = nowMs;
      this.sparkline.shift();
      this.sparkline.push(Math.round(val));
    }
  }

  drawLandmarks(ctx, landmarks, w, h) {
    // Subtle face oval
    ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    FACE_OVAL_INDICES.forEach((idx, i) => {
      const pt = landmarks[idx];
      if (!pt) return;
      if (i === 0) ctx.moveTo(pt.x * w, pt.y * h);
      else ctx.lineTo(pt.x * w, pt.y * h);
    });
    ctx.stroke();

    // Glowing Iris Trackers
    [LEFT_IRIS_CENTER, RIGHT_IRIS_CENTER].forEach((idx) => {
      const iris = landmarks[idx];
      if (!iris) return;
      ctx.beginPath();
      ctx.arc(iris.x * w, iris.y * h, 5, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(52, 211, 153, 0.9)";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    // Nose anchor dot (head-motion tracking anchor)
    const nose = landmarks[NOSE_TIP];
    if (nose) {
      ctx.beginPath();
      ctx.arc(nose.x * w, nose.y * h, 4, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(167, 139, 250, 0.95)";
      ctx.fill();
    }
  }
}

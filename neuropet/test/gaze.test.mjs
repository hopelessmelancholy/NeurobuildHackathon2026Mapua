import assert from "node:assert/strict";
import { AttentionEngine, Kalman1D } from "../src/gazeModel.js";

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`PASS: ${name}`);
}

function runCalibratedEngine(neutralYaw = 2, neutralPitch = 5, neutralEyeX = 0, neutralEyeY = 0) {
  const eng = new AttentionEngine();
  eng.neutral = { yaw: neutralYaw, pitch: neutralPitch, eyeX: neutralEyeX, eyeY: neutralEyeY };
  eng.isCalibrated = true;
  return eng;
}

// 1. Center stays ON SCREEN
test("1. Looking straight at calibrated center stays ON SCREEN", () => {
  const eng = runCalibratedEngine(3, 8, 0, 0);
  const res = eng.evaluate(3, 8, 0, 0, false);
  assert.equal(res.onScreen, true);
  assert.ok(Math.abs(res.sx - 0.5) < 0.05);
  assert.ok(Math.abs(res.sy - 0.5) < 0.05);
});

// 2. Chin tilted UP (-9°) while eyes compensate DOWN (+0.5) reading screen -> ON SCREEN
test("2. Chin tilted UP (-9°) + eyes looking DOWN at screen stays ON SCREEN", () => {
  const eng = runCalibratedEngine(0, 5, 0, 0);
  let res;
  for (let i = 0; i < 6; i++) res = eng.evaluate(0, -4, 0, 0.5, false);
  assert.equal(res.onScreen, true, `Expected ON SCREEN, got sy=${res.sy.toFixed(2)}`);
});

// 3. Chin tilted DOWN (+12°) while eyes compensate UP (-0.45) reading screen -> ON SCREEN
test("3. Chin tilted DOWN (+12°) + eyes looking UP at screen stays ON SCREEN", () => {
  const eng = runCalibratedEngine(0, 5, 0, 0);
  let res;
  for (let i = 0; i < 6; i++) res = eng.evaluate(0, 17, 0, -0.45, false);
  assert.equal(res.onScreen, true, `Expected ON SCREEN, got sy=${res.sy.toFixed(2)}`);
});

// 4. Looking UP above screen with realistic subtle upward tilt (-8°) + weak raw eyeLookUp (0.18 -> amplified -0.43)
test("4. Subtle upward look above top bezel (-8° pitch + eyeLookUp) reliably flags LOOKING AWAY", () => {
  const eng = runCalibratedEngine(0, 5, 0, 0);
  // Raw eyeLookUp=0.18 amplified x2.4 = -0.43, combined with irisRelY=-0.08 -> combinedEyeY ~ -0.45
  let res;
  for (let i = 0; i < 4; i++) res = eng.evaluate(0, -3, 0, -0.45, false);
  assert.equal(res.onScreen, false, `Upward look above screen must flag LOOKING AWAY (sy=${res.sy.toFixed(2)})`);
  assert.ok(res.sy < 0.0, `Dot should exit TOP edge (sy=${res.sy.toFixed(2)})`);
});

// 5. Looking straight UP with EYES ONLY (head level, strong upward eye look) -> flags LOOKING AWAY
test("5. Looking hard UP with eyes only (head level) exits top edge -> LOOKING AWAY", () => {
  const eng = runCalibratedEngine(0, 5, 0, 0);
  // Hard upward eye look: eyeUp=0.30 * 2.4 = 0.72 -> combinedEyeY ≈ -0.82
  let res;
  for (let i = 0; i < 4; i++) res = eng.evaluate(0, 5, 0, -0.82, false);
  assert.equal(res.onScreen, false, `Hard upward eyes-only look must flag LOOKING AWAY (sy=${res.sy.toFixed(2)})`);
});

// 6. Looking DOWN below screen (phone/lap) -> flags LOOKING AWAY
test("6. Looking clearly DOWN below screen detects LOOKING AWAY", () => {
  const eng = runCalibratedEngine(0, 5, 0, 0);
  let res;
  for (let i = 0; i < 4; i++) res = eng.evaluate(0, 21, 0, 0.45, false);
  assert.equal(res.onScreen, false, `Expected LOOKING AWAY, got sy=${res.sy.toFixed(2)}`);
  assert.ok(res.sy > 1.0);
});

// 7. Turning head left/right -> flags LOOKING AWAY
test("7. Turning head away left/right (±25° yaw) reliably detects LOOKING AWAY", () => {
  const eng = runCalibratedEngine(0, 5, 0, 0);
  let resL, resR;
  for (let i = 0; i < 4; i++) resL = eng.evaluate(25, 5, 0, 0, false);
  assert.equal(resL.onScreen, false);

  eng.kalmanX.reset(0.5);
  for (let i = 0; i < 4; i++) resR = eng.evaluate(-25, 5, 0, 0, false);
  assert.equal(resR.onScreen, false);
});

// 8. Responsive eye-only horizontal glance moves dot AND catches hard side look-away
test("8. Eye-only horizontal glance visibly moves dot and catches hard side look-away", () => {
  const eng = runCalibratedEngine(0, 5, 0, 0);
  let mid;
  for (let i = 0; i < 5; i++) mid = eng.evaluate(0, 5, -0.3, 0, false);
  assert.equal(mid.onScreen, true);
  assert.ok(mid.sx > 0.68);

  let far;
  for (let i = 0; i < 5; i++) far = eng.evaluate(0, 5, 0.7, 0, false);
  assert.equal(far.onScreen, false);
});

// 9. Low-Latency Step Response: Looking away registers within <= 3 frames (~100ms, ZERO sluggish lag!)
test("9. Low-latency response: sudden look-away triggers within 3 frames", () => {
  const eng = runCalibratedEngine(0, 5, 0, 0);
  eng.evaluate(0, 5, 0, 0, false);
  let res;
  for (let i = 0; i < 3; i++) res = eng.evaluate(0, -10, 0, -0.4, false);
  assert.equal(res.onScreen, false, `Should react within 3 frames, got sy=${res.sy.toFixed(2)}`);
});

// 10. Glasses / Head Mode ignores noisy glare eye signals completely
test("10. Glasses / Head Mode ignores noisy glare eye signals", () => {
  const eng = runCalibratedEngine(0, 5, 0, 0);
  let res;
  for (let i = 0; i < 5; i++) res = eng.evaluate(4, 5, 0.95, 0.95, true);
  assert.equal(res.onScreen, true);
});

// 11. 5-Point Monitor-Edge Calibration learns asymmetric monitor limits automatically!
test("11. 5-Point Edge Calibration adapts to custom asymmetric monitor edges", () => {
  const eng = new AttentionEngine();
  eng.startCalibration("hybrid");
  // Simulate a wide monitor where center=(2,-4), left=(+18,-4), right=(-16,-4), top=(2,+6), bottom=(2,-18)
  const fakePoints = [
    [2, -4],   // center
    [18, -4],  // left edge (+16 deg delta -> padded ~18.9 deg)
    [-16, -4], // right edge (-18 deg delta -> padded ~21.2 deg)
    [2, 6],    // top edge (+10 deg delta -> padded ~11.8 deg)
    [2, -18],  // bottom edge (-14 deg delta -> padded ~16.5 deg)
  ];
  let t = 0;
  for (let p = 0; p < 5; p++) {
    eng.stepStart = t;
    for (let f = 0; f < 10; f++) {
      eng.recordCalibrationFrame(fakePoints[p][0], fakePoints[p][1], 0, 0, t + 400 + f * 70);
    }
    eng.recordCalibrationFrame(fakePoints[p][0], fakePoints[p][1], 0, 0, t + 1200);
    t += 1200;
  }

  assert.equal(eng.isCalibrated, true);
  // Looking right AT the calibrated bottom edge (-18°) stays ON SCREEN (thanks to +18% margin)
  assert.equal(eng.evaluateNeuralGaze(2, -18).onScreen, true);
  // Looking clearly PAST the calibrated left edge (+25°) -> LOOKING AWAY
  assert.equal(eng.evaluateNeuralGaze(25, -4).onScreen, false);
  // Looking clearly PAST the calibrated top edge (+12°) -> LOOKING AWAY
  assert.equal(eng.evaluateNeuralGaze(2, 12).onScreen, false);
  // Looking clearly PAST the calibrated bottom edge (-25°) -> LOOKING AWAY
  assert.equal(eng.evaluateNeuralGaze(2, -25).onScreen, false);
});

// 12. Kalman1D cuts high-frequency noise without lag
test("12. Kalman1D smooths jitter while snapping quickly", () => {
  const kf = new Kalman1D(0.06, 0.05);
  let v = 0.5;
  for (let i = 0; i < 3; i++) v = kf.update(1.3);
  assert.ok(v > 1.15, `Expected snappy convergence > 1.15 in 3 frames, got ${v.toFixed(2)}`);
});

console.log(`\nALL ${passed} VIGOROUS TESTS PASSED!`);

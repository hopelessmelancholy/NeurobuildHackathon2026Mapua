/**
 * Expressive SVG Virtual Pet & Sparkline Renderer
 * States: "idle" | "focused" | "drifting" | "nudge" | "active_break" | "breathing" | "celebrate"
 */
export function renderPetSVG(state = "idle") {
  const palettes = {
    idle: { body: "#38bdf8", cheek: "#7dd3fc", glow: "#0ea5e9" },
    focused: { body: "#34d399", cheek: "#6ee7b7", glow: "#10b981" },
    drifting: { body: "#fbbf24", cheek: "#fde68a", glow: "#f59e0b" },
    nudge: { body: "#fb923c", cheek: "#fed7aa", glow: "#f97316" },
    active_break: { body: "#a78bfa", cheek: "#ddd6fe", glow: "#8b5cf6" },
    breathing: { body: "#38bdf8", cheek: "#bae6fd", glow: "#0284c7" },
    celebrate: { body: "#34d399", cheek: "#fde047", glow: "#10b981" },
  };
  const p = palettes[state] || palettes.idle;

  let eyes = `
    <circle cx="58" cy="76" r="7" fill="#0f172a" />
    <circle cx="102" cy="76" r="7" fill="#0f172a" />
    <circle cx="60" cy="73" r="2.4" fill="#ffffff" />
    <circle cx="104" cy="73" r="2.4" fill="#ffffff" />
  `;

  let mouth = `<path d="M 70 94 Q 80 102 90 94" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none" />`;

  if (state === "drifting") {
    eyes = `
      <circle cx="63" cy="74" r="7" fill="#0f172a" />
      <circle cx="107" cy="74" r="7" fill="#0f172a" />
      <circle cx="65" cy="72" r="2.2" fill="#ffffff" />
      <circle cx="109" cy="72" r="2.2" fill="#ffffff" />
    `;
    mouth = `<circle cx="80" cy="96" r="4.5" fill="#0f172a" />`;
  } else if (state === "nudge") {
    eyes = `
      <circle cx="58" cy="75" r="8" fill="#0f172a" />
      <circle cx="102" cy="75" r="8" fill="#0f172a" />
      <circle cx="61" cy="72" r="2.8" fill="#ffffff" />
      <circle cx="105" cy="72" r="2.8" fill="#ffffff" />
    `;
    mouth = `<path d="M 72 96 Q 80 91 88 96" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none" />`;
  } else if (state === "breathing") {
    eyes = `
      <path d="M 50 78 Q 58 70 66 78" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none" />
      <path d="M 94 78 Q 102 70 110 78" stroke="#0f172a" stroke-width="4" stroke-linecap="round" fill="none" />
    `;
    mouth = `<path d="M 73 95 Q 80 100 87 95" stroke="#0f172a" stroke-width="3.5" stroke-linecap="round" fill="none" />`;
  } else if (state === "celebrate" || state === "active_break") {
    eyes = `
      <path d="M 50 76 Q 58 66 66 76" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round" fill="none" />
      <path d="M 94 76 Q 102 66 110 76" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round" fill="none" />
    `;
    mouth = `<path d="M 67 92 Q 80 108 93 92 Z" fill="#0f172a" />`;
  }

  return `
    <svg viewBox="0 0 160 160" width="150" height="150" aria-label="NeuroPet companion">
      <defs>
        <filter id="petGlow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="8" flood-color="${p.glow}" flood-opacity="0.4" />
        </filter>
      </defs>
      <!-- Little Ears -->
      <ellipse cx="44" cy="44" rx="14" ry="22" transform="rotate(-22 44 44)" fill="${p.body}" />
      <ellipse cx="116" cy="44" rx="14" ry="22" transform="rotate(22 116 44)" fill="${p.body}" />
      <!-- Round Friendly Body -->
      <rect x="26" y="36" width="108" height="96" rx="48" fill="${p.body}" filter="url(#petGlow)" />
      <!-- Cheeks -->
      <circle cx="44" cy="88" r="7" fill="${p.cheek}" opacity="0.7" />
      <circle cx="116" cy="88" r="7" fill="${p.cheek}" opacity="0.7" />
      <!-- Face -->
      ${eyes}
      ${mouth}
      <!-- Little Antenna Spark -->
      <line x1="80" y1="36" x2="80" y2="20" stroke="${p.cheek}" stroke-width="4" stroke-linecap="round" />
      <circle cx="80" cy="16" r="6" fill="#ffffff" />
    </svg>
  `;
}

export function drawSparkline(canvas, data, threshold = 65) {
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Threshold dashed line
  const threshY = h - (threshold / 100) * (h - 10) - 5;
  ctx.strokeStyle = "rgba(251, 191, 36, 0.45)";
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, threshY);
  ctx.lineTo(w, threshY);
  ctx.stroke();
  ctx.setLineDash([]);

  if (!data || data.length < 2) return;

  // Sparkline path
  const stepX = w / (data.length - 1);
  ctx.beginPath();
  data.forEach((val, idx) => {
    const x = idx * stepX;
    const y = h - (val / 100) * (h - 10) - 5;
    if (idx === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });

  const latest = data[data.length - 1];
  ctx.strokeStyle =
    latest >= threshold ? "#f87171" : latest >= threshold * 0.65 ? "#fbbf24" : "#34d399";
  ctx.lineWidth = 2.2;
  ctx.stroke();
}

/**
 * Draws a clean mini screen-box showing the normalized [0..1] screen rectangle
 * and the user's Ridge-predicted live gaze dot in real time.
 */
export function drawGazeMap(canvas, sx, sy, onScreen) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  // Inner rectangle represents the actual monitor [0..1] x [0..1]
  const padX = w * 0.18;
  const padY = h * 0.18;
  const boxW = w - padX * 2;
  const boxH = h - padY * 2;

  ctx.strokeStyle = onScreen ? "rgba(52, 211, 153, 0.8)" : "rgba(248, 113, 113, 0.75)";
  ctx.fillStyle = onScreen ? "rgba(52, 211, 153, 0.08)" : "rgba(248, 113, 113, 0.08)";
  ctx.lineWidth = 1.5;
  ctx.fillRect(padX, padY, boxW, boxH);
  ctx.strokeRect(padX, padY, boxW, boxH);

  // Center crosshair
  ctx.strokeStyle = "rgba(148, 163, 184, 0.28)";
  ctx.beginPath();
  ctx.moveTo(w / 2 - 4, h / 2);
  ctx.lineTo(w / 2 + 4, h / 2);
  ctx.moveTo(w / 2, h / 2 - 4);
  ctx.lineTo(w / 2, h / 2 + 4);
  ctx.stroke();

  // Map sx, sy ([0..1] inside box, outside goes into margin)
  const dotX = Math.max(5, Math.min(w - 5, padX + sx * boxW));
  const dotY = Math.max(5, Math.min(h - 5, padY + sy * boxH));

  ctx.beginPath();
  ctx.arc(dotX, dotY, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = onScreen ? "#34d399" : "#f87171";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

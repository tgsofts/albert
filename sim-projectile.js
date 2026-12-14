const SimProjectile = (() => {
  const state = { v0: 25, angle: 45, g: 9.8, t: 0, running: false, trail: [] };

  function getControls(t) {
    return [
      { key: "v0", label: t.v0, min: 5, max: 50, step: 1, unit: "m/s", val: state.v0 },
      { key: "angle", label: t.angle, min: 5, max: 85, step: 1, unit: "°", val: state.angle },
      { key: "g", label: t.gravity, min: 1.6, max: 20, step: 0.1, unit: "m/s²", val: state.g }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
    reset(false);
  }

  function reset(playSound = true) {
    state.t = 0;
    state.running = false;
    state.trail = [];
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    const rad = (state.angle * Math.PI) / 180;
    const totalT = (2 * state.v0 * Math.sin(rad)) / state.g;
    if (state.t >= totalT) {
      state.t = 0;
      state.trail = [];
    }
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function getMetrics(t) {
    const rad = (state.angle * Math.PI) / 180;
    const vy0 = state.v0 * Math.sin(rad);
    const vx0 = state.v0 * Math.cos(rad);
    const totalT = (2 * vy0) / state.g;
    const maxH = (vy0 * vy0) / (2 * state.g);
    const range = vx0 * totalT;

    return [
      { label: t.maxHeight, value: `${maxH.toFixed(1)} m` },
      { label: t.range, value: `${range.toFixed(1)} m` },
      { label: t.flightTime, value: `${totalT.toFixed(2)} s` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    const rad = (state.angle * Math.PI) / 180;
    const totalT = (2 * state.v0 * Math.sin(rad)) / state.g;

    state.t += dt;
    if (state.t >= totalT) {
      state.t = totalT;
      state.running = false;
      SoundFX.thud();
      return true; // הסתיים
    }
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const padX = 50, padY = 45;
    const groundY = h - padY;

    // רשת רקע עדינה
    ctx.strokeStyle = "#edf0f7";
    ctx.lineWidth = 1;
    for (let x = padX; x < w; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, groundY); ctx.stroke();
    }
    for (let y = groundY; y > 0; y -= 40) {
      ctx.beginPath(); ctx.moveTo(padX, y); ctx.lineTo(w, y); ctx.stroke();
    }

    // קרקע
    ctx.fillStyle = "#e6f7ef";
    ctx.fillRect(0, groundY, w, padY);
    ctx.strokeStyle = "#00ca72";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(w, groundY); ctx.stroke();

    const rad = (state.angle * Math.PI) / 180;
    const vx = state.v0 * Math.cos(rad);
    const vy0 = state.v0 * Math.sin(rad);
    const totalT = (2 * vy0) / state.g;
    const maxRange = Math.max(vx * totalT, 40);
    const maxH = Math.max((vy0 * vy0) / (2 * state.g), 20);

    const scale = Math.min((w - padX * 2) / maxRange, (groundY - 40) / maxH);

    // קו מסלול מקווקו מלא (תחזית)
    ctx.strokeStyle = "#b8d4f8";
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const ti = (totalT * i) / 60;
      const px = padX + vx * ti * scale;
      const py = groundY - (vy0 * ti - 0.5 * state.g * ti * ti) * scale;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // מיקום נוכחי של הכדור
    const curX = vx * state.t;
    const curY = Math.max(0, vy0 * state.t - 0.5 * state.g * state.t * state.t);
    const cx = padX + curX * scale;
    const cy = groundY - curY * scale;

    // כדור
    ctx.fillStyle = "#0073ea";
    ctx.beginPath();
    ctx.arc(cx, cy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // חצי מהירות (Vx ו-Vy)
    const curVy = vy0 - state.g * state.t;
    drawArrow(ctx, cx, cy, cx + vx * 1.4, cy, "#00ca72", "Vx");
    drawArrow(ctx, cx, cy, cx, cy - curVy * 1.4, "#ff5ac4", "Vy");
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, label) {
    if (Math.hypot(x2 - x1, y2 - y1) < 4) return;
    const angle = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 8 * Math.cos(angle - 0.4), y2 - 8 * Math.sin(angle - 0.4));
    ctx.lineTo(x2 - 8 * Math.cos(angle + 0.4), y2 - 8 * Math.sin(angle + 0.4));
    ctx.closePath(); ctx.fill();

    ctx.font = "bold 12px sans-serif";
    ctx.fillText(label, x2 + 6, y2 - 4);
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();


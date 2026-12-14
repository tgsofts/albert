const SimCollisions = (() => {
  const state = {
    mode: "elastic", // elastic | inelastic
    m1: 4, v1: 6,
    m2: 3, v2: -3,
    x1: 220, x2: 580,
    curV1: 6, curV2: -3,
    running: false, collided: false
  };

  function getControls(t) {
    return [
      {
        key: "mode", label: t.collType, type: "toggle", val: state.mode,
        options: [
          { value: "elastic", label: t.elastic },
          { value: "inelastic", label: t.inelastic }
        ]
      },
      { key: "m1", label: t.mass1, min: 1, max: 10, step: 1, unit: "kg", val: state.m1 },
      { key: "v1", label: t.vel1, min: -10, max: 12, step: 1, unit: "m/s", val: state.v1 },
      { key: "m2", label: t.mass2, min: 1, max: 10, step: 1, unit: "kg", val: state.m2 },
      { key: "v2", label: t.vel2, min: -12, max: 10, step: 1, unit: "m/s", val: state.v2 }
    ];
  }

  function setParam(key, val) {
    state[key] = key === "mode" ? val : parseFloat(val);
    reset(false);
  }

  function reset(playSound = true) {
    state.x1 = 220;
    state.x2 = 580;
    state.curV1 = state.v1;
    state.curV2 = state.v2;
    state.running = false;
    state.collided = false;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    if (state.x1 < 40 || state.x2 > 760) reset(false);
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function getPostVelocities() {
    const { m1, v1, m2, v2, mode } = state;
    if (mode === "inelastic") {
      const vf = (m1 * v1 + m2 * v2) / (m1 + m2);
      return { v1f: vf, v2f: vf };
    }
    const v1f = ((m1 - m2) * v1 + 2 * m2 * v2) / (m1 + m2);
    const v2f = ((m2 - m1) * v2 + 2 * m1 * v1) / (m1 + m2);
    return { v1f, v2f };
  }

  function getMetrics(t) {
    const pTotal = state.m1 * state.v1 + state.m2 * state.v2;
    const ekBefore = 0.5 * state.m1 * state.v1 ** 2 + 0.5 * state.m2 * state.v2 ** 2;
    const { v1f, v2f } = getPostVelocities();
    const ekAfter = 0.5 * state.m1 * v1f ** 2 + 0.5 * state.m2 * v2f ** 2;

    return [
      { label: t.totalMomentum, value: `${pTotal.toFixed(1)} kg·m/s` },
      { label: t.ekBefore, value: `${ekBefore.toFixed(1)} J` },
      { label: t.ekAfter, value: `${ekAfter.toFixed(1)} J` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    const scale = 32;
    state.x1 += state.curV1 * dt * scale;
    state.x2 += state.curV2 * dt * scale;

    const r1 = 22 + state.m1 * 2.2;
    const r2 = 22 + state.m2 * 2.2;

    // בדיקת התנגשות
    if (!state.collided && state.x1 + r1 >= state.x2 - r2 && state.curV1 > state.curV2) {
      state.collided = true;
      const { v1f, v2f } = getPostVelocities();
      state.curV1 = v1f;
      state.curV2 = v2f;
      const overlap = (state.x1 + r1) - (state.x2 - r2);
      state.x1 -= overlap / 2;
      state.x2 += overlap / 2;
      SoundFX.pop(state.mode === "elastic" ? 820 : 320);
    }

    // עצירה בקצוות המסילה
    if (state.x1 - r1 <= 20 || state.x2 + r2 >= 780) {
      state.running = false;
      SoundFX.thud();
      return true;
    }
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const trackY = h * 0.65;

    // מסילה
    ctx.fillStyle = "#eef2f8";
    ctx.fillRect(20, trackY, w - 40, 14);
    ctx.strokeStyle = "#cfd4e2";
    ctx.lineWidth = 2;
    ctx.strokeRect(20, trackY, w - 40, 14);

    // ציור עגלה 1 (כחול) ועגלה 2 (כתום)
    drawCart(ctx, state.x1, trackY, state.m1, state.curV1, "#0073ea", "m₁");
    drawCart(ctx, state.x2, trackY, state.m2, state.curV2, "#ff642e", "m₂");
  }

  function drawCart(ctx, x, trackY, m, v, color, label) {
    const halfW = 22 + m * 2.2;
    const boxH = 38 + m * 2;
    const y = trackY - boxH - 8;

    // גלגלים
    ctx.fillStyle = "#323338";
    ctx.beginPath();
    ctx.arc(x - halfW * 0.55, trackY - 5, 6, 0, Math.PI * 2);
    ctx.arc(x + halfW * 0.55, trackY - 5, 6, 0, Math.PI * 2);
    ctx.fill();

    // גוף העגלה
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x - halfW, y, halfW * 2, boxH, 8);
    ctx.fill();

    ctx.fillStyle = "#fff";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${label} (${m}kg)`, x, y + boxH / 2 + 5);

    // חץ מהירות מעל העגלה
    if (Math.abs(v) > 0.1) {
      const arrowY = y - 16;
      const len = v * 9;
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, arrowY);
      ctx.lineTo(x + len, arrowY);
      ctx.stroke();

      const dir = v > 0 ? 1 : -1;
      ctx.beginPath();
      ctx.moveTo(x + len, arrowY);
      ctx.lineTo(x + len - dir * 8, arrowY - 5);
      ctx.lineTo(x + len - dir * 8, arrowY + 5);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();

      ctx.font = "bold 12px sans-serif";
      ctx.fillText(`${v.toFixed(1)} m/s`, x + len / 2, arrowY - 8);
    }
    ctx.textAlign = "start";
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();

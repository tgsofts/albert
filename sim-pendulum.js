const SimPendulum = (() => {
  const state = {
    L: 2.0,       // אורך החוט (m)
    theta0: 30,   // זווית התחלתית (מעלות)
    g: 9.8,       // כבידה (m/s²)
    theta: (30 * Math.PI) / 180,
    omega: 0,     // מהירות זוויתית (rad/s)
    running: false,
    lastSign: 1
  };

  function getControls(t) {
    return [
      { key: "L", label: t.pendLength, min: 0.5, max: 4.0, step: 0.1, unit: "m", val: state.L },
      { key: "theta0", label: t.pendAngle, min: 5, max: 75, step: 1, unit: "°", val: state.theta0 },
      { key: "g", label: t.gravity, min: 1.6, max: 20, step: 0.1, unit: "m/s²", val: state.g }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
    reset(false);
  }

  function reset(playSound = true) {
    state.theta = (state.theta0 * Math.PI) / 180;
    state.omega = 0;
    state.running = false;
    state.lastSign = Math.sign(state.theta) || 1;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function getMetrics(t) {
    const T = 2 * Math.PI * Math.sqrt(state.L / state.g);
    const freq = 1 / T;
    const rad0 = (state.theta0 * Math.PI) / 180;
    const vMax = Math.sqrt(2 * state.g * state.L * (1 - Math.cos(rad0)));

    return [
      { label: t.period, value: `${T.toFixed(2)} s` },
      { label: t.frequency, value: `${freq.toFixed(2)} Hz` },
      { label: t.maxVel, value: `${vMax.toFixed(2)} m/s` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;

    // אינטגרציה בצעדי משנה לדיוק פיזיקלי גבוה
    const steps = 8;
    const subDt = dt / steps;
    for (let i = 0; i < steps; i++) {
      const alpha = -(state.g / state.L) * Math.sin(state.theta);
      state.omega += alpha * subDt;
      state.theta += state.omega * subDt;
    }

    // קליק מטרונום בחציית נקודת שיווי המשקל (האנך)
    const curSign = Math.sign(state.theta);
    if (curSign !== 0 && curSign !== state.lastSign) {
      state.lastSign = curSign;
      SoundFX.tick();
    }

    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const pivotX = w / 2;
    const pivotY = 55;
    const pxPerMeter = 72;
    const lenPx = state.L * pxPerMeter;

    // קו אנך מקווקו (נקודת שיווי משקל)
    ctx.strokeStyle = "#cfd4e2";
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(pivotX, pivotY + lenPx + 35);
    ctx.stroke();
    ctx.setLineDash([]);

    // קשת זווית נוכחית
    if (Math.abs(state.theta) > 0.03) {
      ctx.strokeStyle = "#ff5ac4";
      ctx.lineWidth = 2;
      ctx.beginPath();
      const startA = Math.PI / 2;
      const endA = Math.PI / 2 - state.theta;
      ctx.arc(pivotX, pivotY, 42, Math.min(startA, endA), Math.max(startA, endA));
      ctx.stroke();
    }

    // תקרת תלייה
    ctx.fillStyle = "#323338";
    ctx.fillRect(pivotX - 45, pivotY - 8, 90, 8);

    // מיקום המשקולת
    const bobX = pivotX + lenPx * Math.sin(state.theta);
    const bobY = pivotY + lenPx * Math.cos(state.theta);

    // חוט המטוטלת
    ctx.strokeStyle = "#676879";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();

    // ציר התלייה
    ctx.fillStyle = "#323338";
    ctx.beginPath();
    ctx.arc(pivotX, pivotY, 5, 0, Math.PI * 2);
    ctx.fill();

    // חץ מהירות משיקית (v)
    const vTangential = state.omega * state.L;
    if (Math.abs(vTangential) > 0.08) {
      const vx = vTangential * Math.cos(state.theta) * 18;
      const vy = -vTangential * Math.sin(state.theta) * 18;
      drawArrow(ctx, bobX, bobY, bobX + vx, bobY + vy, "#00ca72", "v");
    }

    // המשקולת
    ctx.fillStyle = "#ff5ac4";
    ctx.beginPath();
    ctx.arc(bobX, bobY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, label) {
    if (Math.hypot(x2 - x1, y2 - y1) < 5) return;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 8 * Math.cos(ang - 0.4), y2 - 8 * Math.sin(ang - 0.4));
    ctx.lineTo(x2 - 8 * Math.cos(ang + 0.4), y2 - 8 * Math.sin(ang + 0.4));
    ctx.closePath();
    ctx.fill();

    ctx.font = "bold 12px sans-serif";
    ctx.fillText(label, x2 + 6, y2 - 4);
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();

const SimIncline = (() => {
  const state = { angle: 30, mass: 5, mu: 0.25, pos: 0, vel: 0, running: false, startedSlide: false };
  const g = 9.8;

  function getControls(t) {
    return [
      { key: "angle", label: t.slopeAngle, min: 5, max: 60, step: 1, unit: "°", val: state.angle },
      { key: "mass", label: t.mass, min: 1, max: 20, step: 1, unit: "kg", val: state.mass },
      { key: "mu", label: t.friction, min: 0, max: 0.9, step: 0.05, unit: "", val: state.mu }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
    reset(false);
  }

  function reset(playSound = true) {
    state.pos = 0;
    state.vel = 0;
    state.running = false;
    state.startedSlide = false;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    if (state.pos >= 260) {
      state.pos = 0;
      state.vel = 0;
      state.startedSlide = false;
    }
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function calcPhysics() {
    const rad = (state.angle * Math.PI) / 180;
    const fgParallel = state.mass * g * Math.sin(rad);
    const normal = state.mass * g * Math.cos(rad);
    const maxFriction = state.mu * normal;

    if (fgParallel > maxFriction) {
      const accel = (fgParallel - maxFriction) / state.mass;
      return { sliding: true, accel, normal, friction: maxFriction };
    }
    return { sliding: false, accel: 0, normal, friction: fgParallel };
  }

  function getMetrics(t) {
    const p = calcPhysics();
    return [
      { label: t.accel, value: `${p.accel.toFixed(2)} m/s²` },
      { label: t.normalForce, value: `${p.normal.toFixed(1)} N` },
      { label: t.frictionForce, value: p.sliding ? `${p.friction.toFixed(1)} N` : t.statusStatic }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    const p = calcPhysics();
    if (!p.sliding) {
      state.running = false;
      SoundFX.thud();
      return true;
    }
    if (!state.startedSlide) {
      state.startedSlide = true;
      SoundFX.pop(740);
    }
    state.vel += p.accel * dt * 25;
    state.pos += state.vel * dt * 25;

    if (state.pos >= 260) {
      state.pos = 260;
      state.running = false;
      SoundFX.thud();
      return true;
    }
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const baseX = 140, baseY = h - 55;
    const slopeLen = 460;
    const rad = (state.angle * Math.PI) / 180;

    const topX = baseX;
    const topY = baseY - slopeLen * Math.sin(rad);
    const rightX = baseX + slopeLen * Math.cos(rad);
    const rightY = baseY;

    // משולש המישור המשופע
    ctx.fillStyle = "#eafaf1";
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.lineTo(topX, topY);
    ctx.lineTo(rightX, rightY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#00ca72";
    ctx.lineWidth = 3;
    ctx.stroke();

    // תיבה על המדרון
    const dist = 60 + state.pos;
    const bx = topX + dist * Math.cos(rad);
    const by = topY + dist * Math.sin(rad);

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rad);

    const boxSize = 36 + state.mass * 0.8;
    ctx.fillStyle = "#0073ea";
    ctx.fillRect(-boxSize / 2, -boxSize, boxSize, boxSize);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(-boxSize / 2, -boxSize, boxSize, boxSize);

    // כוח נורמל (למעלה ביחס למדרון)
    const p = calcPhysics();
    drawForce(ctx, 0, -boxSize / 2, 0, -boxSize / 2 - p.normal * 0.65, "#a25ddc", "N");
    // כוח חיכוך (אחורה במעלה המדרון)
    if (p.friction > 0.1) {
      drawForce(ctx, 0, -boxSize / 2, -p.friction * 0.8, -boxSize / 2, "#ff642e", "f");
    }
    ctx.restore();

    // כוח הכובד mg (תמיד אנכי כלפי מטה)
    const centerX = bx + (boxSize / 2) * Math.sin(rad);
    const centerY = by - (boxSize / 2) * Math.cos(rad);
    drawForce(ctx, centerX, centerY, centerX, centerY + state.mass * g * 0.65, "#323338", "mg");
  }

  function drawForce(ctx, x1, y1, x2, y2, color, label) {
    if (Math.hypot(x2 - x1, y2 - y1) < 5) return;
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 8 * Math.cos(ang - 0.4), y2 - 8 * Math.sin(ang - 0.4));
    ctx.lineTo(x2 - 8 * Math.cos(ang + 0.4), y2 - 8 * Math.sin(ang + 0.4));
    ctx.closePath(); ctx.fill();
    ctx.font = "bold 12px sans-serif";
    ctx.fillText(label, x2 + 6, y2 + 4);
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();


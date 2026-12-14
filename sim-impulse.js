const SimImpulse = (() => {
  const state = {
    mass: 0.5,         // מסת הכדור (kg)
    v0: 12,            // מהירות פגיעה (m/s)
    contactMs: 40,     // משך המגע בזמן ההתנגשות (ms)
    restitution: 0.8,  // מקדם אלסטיות (0 = נעצר בקיר, 1 = חוזר באותה מהירות)
    phase: "approach", // approach | contact | rebound
    ballX: 160,
    contactProgress: 0, // 0..1
    running: false
  };

  const WALL_X = 640;
  const START_X = 160;

  function getControls(t) {
    return [
      { key: "mass", label: t.mass, min: 0.1, max: 5.0, step: 0.1, unit: "kg", val: state.mass },
      { key: "v0", label: t.impactVel, min: 2, max: 25, step: 1, unit: "m/s", val: state.v0 },
      { key: "contactMs", label: t.contactTime, min: 10, max: 150, step: 5, unit: "ms", val: state.contactMs },
      { key: "restitution", label: t.elasticityCoeff, min: 0, max: 1, step: 0.1, unit: "", val: state.restitution }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
    reset(false);
  }

  function reset(playSound = true) {
    state.ballX = START_X;
    state.phase = "approach";
    state.contactProgress = 0;
    state.running = false;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    if (state.phase === "rebound" && (state.ballX <= START_X || state.restitution === 0)) {
      reset(false);
    }
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function calcPhysics() {
    const dtSec = state.contactMs / 1000;
    const vf = -state.v0 * state.restitution; // חזרה שמאלה (כיוון שלילי)
    const deltaP = state.mass * (vf - state.v0); // שינוי תנע (שלילי, שמאלה)
    const impulse = Math.abs(deltaP); // גודל המתקף (N·s)
    const fAvg = impulse / dtSec; // כוח ממוצע (N)
    const fMax = 2 * fAvg; // בפולס משולשי השטח הוא 0.5 * Fmax * dt => Fmax = 2 * Favg
    return { vf, impulse, fAvg, fMax, dtSec };
  }

  function getMetrics(t) {
    const p = calcPhysics();
    return [
      { label: t.impulseMag, value: `${p.impulse.toFixed(2)} N·s` },
      { label: t.avgForce, value: `${p.fAvg.toFixed(0)} N` },
      { label: t.peakForce, value: `${p.fMax.toFixed(0)} N` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    const radius = 20 + state.mass * 2;
    const contactEdge = WALL_X - radius;

    if (state.phase === "approach") {
      state.ballX += state.v0 * dt * 28;
      if (state.ballX >= contactEdge) {
        state.ballX = contactEdge;
        state.phase = "contact";
        state.contactProgress = 0;
        SoundFX.thud();
      }
    } else if (state.phase === "contact") {
      // האטת זמן ויזואלית בזמן המגע כדי שהתלמיד יראה את מילוי גרף F(t)
      const visualDuration = Math.max(0.35, state.contactMs / 120);
      state.contactProgress += dt / visualDuration;
      if (state.contactProgress >= 1) {
        state.contactProgress = 1;
        state.phase = "rebound";
        if (state.restitution === 0) {
          state.running = false;
          return true;
        }
        SoundFX.pop(680);
      }
    } else if (state.phase === "rebound") {
      const vfMag = state.v0 * state.restitution;
      state.ballX -= vfMag * dt * 28;
      if (state.ballX <= START_X) {
        state.ballX = START_X;
        state.running = false;
        return true;
      }
    }
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);

    // --- חלק עליון: זירת ההתנגשות ---
    const sceneBottom = 185;
    ctx.fillStyle = "#f1f4fa";
    ctx.fillRect(40, sceneBottom, w - 80, 10);

    // קיר / משטח פגיעה (מתרכך ויזואלית ככל שזמן המגע ארוך יותר)
    const padWidth = 14 + (state.contactMs / 150) * 24;
    ctx.fillStyle = state.contactMs > 70 ? "#a25ddc" : "#323338";
    ctx.fillRect(WALL_X, 35, padWidth, sceneBottom - 35);

    // חישוב מעיכה קלה של הכדור בשיא המגע
    const radius = 20 + state.mass * 2;
    const squash = state.phase === "contact"
      ? Math.sin(state.contactProgress * Math.PI) * 0.25
      : 0;
    const rx = radius * (1 - squash);
    const ry = radius * (1 + squash * 0.7);
    const ballY = sceneBottom - ry;

    // ציור הכדור
    ctx.fillStyle = "#0073ea";
    ctx.beginPath();
    ctx.ellipse(state.ballX + (radius - rx), ballY, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // חץ מהירות על הכדור
    if (state.phase === "approach") {
      drawArrow(ctx, state.ballX, ballY - ry - 14, state.ballX + 55, ballY - ry - 14, "#00ca72", `vᵢ = ${state.v0} m/s`);
    } else if (state.phase === "rebound" && state.restitution > 0) {
      const vf = (state.v0 * state.restitution).toFixed(1);
      drawArrow(ctx, state.ballX, ballY - ry - 14, state.ballX - 55, ballY - ry - 14, "#ff642e", `vf = -${vf} m/s`);
    }

    // --- חלק תחתון: גרף כוח-זמן F(t) בזמן אמת ---
    drawForceGraph(ctx, w, h, sceneBottom + 32);
  }

  function drawForceGraph(ctx, w, h, topY) {
    const p = calcPhysics();
    const gLeft = 110, gRight = w - 90;
    const gBottom = h - 32;
    const gTop = topY + 12;
    const gWidth = gRight - gLeft;
    const gHeight = gBottom - gTop;

    // צירים
    ctx.strokeStyle = "#676879";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(gLeft, gTop);
    ctx.lineTo(gLeft, gBottom);
    ctx.lineTo(gRight, gBottom);
    ctx.stroke();

    ctx.fillStyle = "#323338";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("F (N)", gLeft - 38, gTop + 8);
    ctx.fillText(`t (ms) — Δt = ${state.contactMs} ms`, gRight - 135, gBottom + 20);

    // גובה המשולש יחסי לכוח השיא (עם תקרה ויזואלית נעימה)
    const maxVisualForce = 2500;
    const peakHeight = Math.min(gHeight - 12, Math.max(24, (p.fMax / maxVisualForce) * (gHeight - 12)));
    const pulseStart = gLeft + gWidth * 0.2;
    const pulseWidth = Math.max(50, (state.contactMs / 150) * (gWidth * 0.6));
    const pulseMid = pulseStart + pulseWidth / 2;
    const pulseEnd = pulseStart + pulseWidth;
    const peakY = gBottom - peakHeight;

    // מתאר הפולס המשולשי המלא (קו מקווקו)
    ctx.strokeStyle = "#b8d4f8";
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pulseStart, gBottom);
    ctx.lineTo(pulseMid, peakY);
    ctx.lineTo(pulseEnd, gBottom);
    ctx.stroke();
    ctx.setLineDash([]);

    // מילוי השטח (המתקף J) בהתאם להתקדמות הפגיעה
    const prog = state.phase === "approach" ? 0 : (state.phase === "rebound" ? 1 : state.contactProgress);
    if (prog > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(pulseStart, gTop, pulseWidth * prog, gHeight);
      ctx.clip();

      ctx.fillStyle = "rgba(0, 115, 234, 0.22)";
      ctx.beginPath();
      ctx.moveTo(pulseStart, gBottom);
      ctx.lineTo(pulseMid, peakY);
      ctx.lineTo(pulseEnd, gBottom);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "#0073ea";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    // תווית F_max בראש המשולש
    ctx.fillStyle = "#0073ea";
    ctx.textAlign = "center";
    ctx.fillText(`Fₘₐₓ = ${p.fMax.toFixed(0)} N`, pulseMid, peakY - 7);
    if (prog >= 0.5) {
      ctx.fillStyle = "#323338";
      ctx.fillText(`J = ${p.impulse.toFixed(2)} N·s`, pulseMid, gBottom - peakHeight * 0.32);
    }
    ctx.textAlign = "start";
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, label) {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 8 * Math.cos(ang - 0.4), y2 - 8 * Math.sin(ang - 0.4));
    ctx.lineTo(x2 - 8 * Math.cos(ang + 0.4), y2 - 8 * Math.sin(ang + 0.4));
    ctx.closePath(); ctx.fill();
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, (x1 + x2) / 2, y1 - 8);
    ctx.textAlign = "start";
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();

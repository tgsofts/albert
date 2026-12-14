const SimLorentz = (() => {
  const state = {
    chargeSign: 1,   // 1 = מטען חיובי (+q), -1 = מטען שלילי (-q)
    bDir: 1,         // 1 = שדה פנימה (⊗), -1 = שדה החוצה (⊙)
    v: 6,            // מהירות כניסה (×10⁶ m/s)
    B: 0.4,          // עוצמת השדה המגנטי (T)
    mass: 2,         // מסת החלקיק (יחידות יחסיות / אטומיות)
    x: 90,
    y: 220,
    vx: 6,
    vy: 0,
    trail: [],
    running: false
  };

  const FIELD_START_X = 240;

  function getControls(t) {
    return [
      {
        key: "chargeSign", label: t.chargeType, type: "toggle", val: state.chargeSign,
        options: [
          { value: 1, label: t.posCharge },
          { value: -1, label: t.negCharge }
        ]
      },
      {
        key: "bDir", label: t.magFieldDir, type: "toggle", val: state.bDir,
        options: [
          { value: 1, label: t.fieldInto },
          { value: -1, label: t.fieldOut }
        ]
      },
      { key: "v", label: t.entryVel, min: 2, max: 12, step: 0.5, unit: "×10⁶ m/s", val: state.v },
      { key: "B", label: t.magFieldStrength, min: 0.1, max: 1.0, step: 0.05, unit: "T", val: state.B },
      { key: "mass", label: t.particleMass, min: 1, max: 5, step: 0.5, unit: "u", val: state.mass }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
    reset(false);
  }

  function reset(playSound = true) {
    state.x = 80;
    state.y = 220;
    state.vx = state.v;
    state.vy = 0;
    state.trail = [{ x: state.x, y: state.y }];
    state.running = false;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    if (state.x < 40 || state.x > 760 || state.y < 20 || state.y > 420) {
      reset(false);
    }
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function calcPhysics() {
    // חישוב ערכים פיזיקליים (מטען אלמנטרי e = 1.6e-19 C, מסה ביחידות u = 1.66e-27 kg)
    const e = 1.602e-19;
    const u = 1.66e-27;
    const vMeters = state.v * 1e6;
    const mKg = state.mass * u;

    const forceN = e * vMeters * state.B; // N
    const radiusM = (mKg * vMeters) / (e * state.B); // m
    const periodSec = (2 * Math.PI * mKg) / (e * state.B); // s

    return {
      forceFmt: `${(forceN * 1e13).toFixed(2)}×10⁻¹³ N`,
      radiusFmt: `${(radiusM * 100).toFixed(2)} cm`,
      periodFmt: `${(periodSec * 1e9).toFixed(1)} ns`
    };
  }

  function getMetrics(t) {
    const p = calcPhysics();
    return [
      { label: t.lorentzForce, value: p.forceFmt },
      { label: t.cyclotronRadius, value: p.radiusFmt },
      { label: t.period, value: p.periodFmt }
    ];
  }

  function update(dt) {
    if (!state.running) return false;

    const speedScale = 36;
    const steps = 12;
    const subDt = dt / steps;

    // קבוע תאוצה מותאם לקנבס כך שהרדיוס תואם ויזואלית ל-R = mv / (qB)
    const kCanvas = 1.65;

    for (let i = 0; i < steps; i++) {
      if (state.x >= FIELD_START_X) {
        // כוח לורנץ מאונך למהירות: F = q * (v x B)
        // בקואורדינטות קנבס (y כלפי מטה):
        // עבור מטען חיובי ושדה פנימה (bDir=1): vx>0 => כוח כלפי מעלה (ay < 0)
        const omega = (state.chargeSign * state.bDir * state.B * kCanvas) / state.mass;
        const ax = omega * state.vy;
        const ay = -omega * state.vx;

        state.vx += ax * subDt;
        state.vy += ay * subDt;

        // שמירה על גודל מהירות קבוע (כוח מגנטי אינו מבצע עבודה)
        const curSpeed = Math.hypot(state.vx, state.vy);
        if (curSpeed > 0) {
          state.vx = (state.vx / curSpeed) * state.v;
          state.vy = (state.vy / curSpeed) * state.v;
        }
      }

      state.x += state.vx * subDt * speedScale;
      state.y += state.vy * subDt * speedScale;
    }

    state.trail.push({ x: state.x, y: state.y });
    if (state.trail.length > 350) state.trail.shift();

    // עצירה ביציאה מגבולות הקנבס
    if (state.x < 15 || state.x > 785 || state.y < 15 || state.y > 425) {
      state.running = false;
      SoundFX.thud();
      return true;
    }
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);

    // אזור השדה המגנטי האחיד (מימין ל-FIELD_START_X)
    ctx.fillStyle = state.bDir === 1 ? "rgba(0, 115, 234, 0.05)" : "rgba(162, 93, 220, 0.06)";
    ctx.fillRect(FIELD_START_X, 0, w - FIELD_START_X, h);

    // קו גבול כניסה לשדה
    ctx.strokeStyle = "#b8d4f8";
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(FIELD_START_X, 0);
    ctx.lineTo(FIELD_START_X, h);
    ctx.stroke();
    ctx.setLineDash([]);

    // ציור סימני השדה המגנטי (⊗ פנימה / ⊙ החוצה)
    const spacing = 58;
    ctx.strokeStyle = state.bDir === 1 ? "rgba(0, 115, 234, 0.35)" : "rgba(162, 93, 220, 0.45)";
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = 1.5;

    for (let gx = FIELD_START_X + 35; gx < w - 20; gx += spacing) {
      for (let gy = 38; gy < h - 20; gy += spacing) {
        ctx.beginPath();
        ctx.arc(gx, gy, 9, 0, Math.PI * 2);
        ctx.stroke();

        if (state.bDir === 1) {
          // X פנימה
          ctx.beginPath();
          ctx.moveTo(gx - 5, gy - 5); ctx.lineTo(gx + 5, gy + 5);
          ctx.moveTo(gx + 5, gy - 5); ctx.lineTo(gx - 5, gy + 5);
          ctx.stroke();
        } else {
          // נקודה החוצה
          ctx.beginPath();
          ctx.arc(gx, gy, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // תווית זיהוי לשדה המגנטי
    ctx.fillStyle = "#676879";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText(`B = ${state.B} T (${state.bDir === 1 ? "⊗" : "⊙"})`, FIELD_START_X + 14, 22);

    // שובל תנועת החלקיק
    if (state.trail.length > 1) {
      ctx.strokeStyle = state.chargeSign === 1 ? "#e2445c" : "#0073ea";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      state.trail.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
    }

    // חצי מהירות (v) וכוח לורנץ (FB)
    const speed = Math.hypot(state.vx, state.vy);
    if (speed > 0.01) {
      const ux = state.vx / speed;
      const uy = state.vy / speed;
      drawArrow(ctx, state.x, state.y, state.x + ux * 46, state.y + uy * 46, "#00ca72", "v");

      // חץ כוח לורנץ רק כשהחלקיק בתוך השדה
      if (state.x >= FIELD_START_X) {
        const dir = state.chargeSign * state.bDir;
        const fx = dir * uy;
        const fy = -dir * ux;
        const fLen = Math.min(55, 22 + state.B * 32);
        drawArrow(ctx, state.x, state.y, state.x + fx * fLen, state.y + fy * fLen, "#ffab00", "FB");
      }
    }

    // גוף החלקיק הטעון
    ctx.fillStyle = state.chargeSign === 1 ? "#e2445c" : "#0073ea";
    ctx.beginPath();
    ctx.arc(state.x, state.y, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(state.chargeSign === 1 ? "+" : "−", state.x, state.y + 5);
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
    ctx.fillText(label, x2 + 6, y2 - 4);
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();

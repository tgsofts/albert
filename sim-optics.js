const SimOptics = (() => {
  const state = { type: "converging", f: 110, u: 200, h: 65, running: false, focusedPlayed: false };

  function getControls(t) {
    return [
      {
        key: "type", label: t.lensType, type: "toggle", val: state.type,
        options: [
          { value: "converging", label: t.converging },
          { value: "diverging", label: t.diverging }
        ]
      },
      { key: "f", label: t.focalLength, min: 60, max: 180, step: 5, unit: "cm", val: state.f },
      { key: "u", label: t.objDist, min: 40, max: 340, step: 5, unit: "cm", val: state.u },
      { key: "h", label: t.objHeight, min: 25, max: 100, step: 5, unit: "cm", val: state.h }
    ];
  }

  function setParam(key, val) {
    state[key] = key === "type" ? val : parseFloat(val);
    if (Math.abs(state.u - state.f) < 3 && !state.focusedPlayed) {
      state.focusedPlayed = true;
      SoundFX.chime();
    } else if (Math.abs(state.u - state.f) >= 3) {
      state.focusedPlayed = false;
    }
  }

  function reset(playSound = true) {
    state.type = "converging";
    state.f = 110;
    state.u = 200;
    state.h = 65;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    // באופטיקה כפתור הפעל מדגים סריקה אוטומטית של מרחק העצם
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function update(dt) {
    if (!state.running) return false;
    state.u += dt * 45;
    if (state.u > 330) state.u = 50;
    return false;
  }

  function getMetrics(t) {
    const fVal = state.type === "converging" ? state.f : -state.f;
    if (Math.abs(state.u - fVal) < 0.5) {
      return [
        { label: t.imgDist, value: "∞" },
        { label: t.magnification, value: "∞" },
        { label: t.imgType, value: t.atInfinity }
      ];
    }
    const v = 1 / (1 / fVal - 1 / state.u);
    const m = -v / state.u;
    const nature = v > 0 ? t.realInv : t.virtUp;

    return [
      { label: t.imgDist, value: `${v.toFixed(1)} cm` },
      { label: t.magnification, value: `${Math.abs(m).toFixed(2)}x` },
      { label: t.imgType, value: nature }
    ];
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;

    // ציר אופטי ראשי
    ctx.strokeStyle = "#cfd4e2";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(w, cy); ctx.stroke();

    // עדשה במרכז
    ctx.strokeStyle = "#a25ddc";
    ctx.fillStyle = "rgba(162, 93, 220, 0.12)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (state.type === "converging") {
      ctx.ellipse(cx, cy, 12, 165, 0, 0, Math.PI * 2);
    } else {
      ctx.moveTo(cx - 14, cy - 165);
      ctx.quadraticCurveTo(cx - 3, cy, cx - 14, cy + 165);
      ctx.lineTo(cx + 14, cy + 165);
      ctx.quadraticCurveTo(cx + 3, cy, cx + 14, cy - 165);
      ctx.closePath();
    }
    ctx.fill(); ctx.stroke();

    // נקודות מוקד F
    [cx - state.f, cx + state.f].forEach((fx) => {
      ctx.fillStyle = "#a25ddc";
      ctx.beginPath(); ctx.arc(fx, cy, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.font = "bold 12px sans-serif";
      ctx.fillText("F", fx - 4, cy + 18);
    });

    // עצם (חץ כחול משמאל)
    const objX = cx - state.u;
    const objTopY = cy - state.h;
    drawRayArrow(ctx, objX, cy, objX, objTopY, "#0073ea", 3.5);

    const fVal = state.type === "converging" ? state.f : -state.f;
    if (Math.abs(state.u - fVal) < 0.5) return;

    const v = 1 / (1 / fVal - 1 / state.u);
    const imgX = cx + v;
    const imgH = state.h * (-v / state.u);
    const imgTopY = cy - imgH;

    // קרן 1: מקבילה לציר -> עוברת דרך המוקד
    ctx.strokeStyle = "#ffab00";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(objX, objTopY);
    ctx.lineTo(cx, objTopY);
    if (state.type === "converging") {
      const slope = (cy - objTopY) / state.f;
      ctx.lineTo(w, objTopY + slope * (w - cx));
    } else {
      const slope = (objTopY - cy) / state.f;
      ctx.lineTo(w, objTopY + slope * (w - cx));
      // המשך מדומה למוקד השמאלי
      ctx.setLineDash([4, 4]);
      ctx.moveTo(cx, objTopY);
      ctx.lineTo(cx - state.f, cy);
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // קרן 2: עוברת דרך מרכז העדשה ישר
    ctx.strokeStyle = "#00ca72";
    ctx.beginPath();
    ctx.moveTo(objX, objTopY);
    const centerSlope = (cy - objTopY) / state.u;
    ctx.lineTo(w, objTopY + centerSlope * (w - objX));
    ctx.stroke();

    // המשך קרניים מדומות אם הדמות מדומה (v < 0)
    if (v < 0) {
      ctx.strokeStyle = "#9aa1b3";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, objTopY); ctx.lineTo(imgX, imgTopY);
      ctx.moveTo(cx, cy); ctx.lineTo(imgX, imgTopY);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // ציור הדמות (ירוק/סגול)
    if (Math.abs(imgX) < 3000) {
      drawRayArrow(ctx, imgX, cy, imgX, imgTopY, v > 0 ? "#00ca72" : "#ff5ac4", 3, v < 0);
    }
  }

  function drawRayArrow(ctx, x1, y1, x2, y2, color, width, dashed = false) {
    ctx.save();
    if (dashed) ctx.setLineDash([5, 4]);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = width;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.setLineDash([]);

    const dir = y2 < y1 ? -1 : 1;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 6, y2 - dir * 10);
    ctx.lineTo(x2 + 6, y2 - dir * 10);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();


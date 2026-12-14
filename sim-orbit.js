const SimOrbit = (() => {
  const state = {
    M: 6.0,       // מסת הכוכב (ביחידות של 10²⁴ kg)
    r: 140,       // רדיוס מסלול (ביחידות קנה מידה / אלפי ק"מ)
    speedMult: 1, // מכפיל מהירות סימולציה
    angle: 0,
    running: true
  };

  const G_SCALED = 4500; // קבוע כבידה מותאם לקנבס

  function getControls(t) {
    return [
      { key: "M", label: t.planetMass, min: 2, max: 15, step: 0.5, unit: "×10²⁴ kg", val: state.M },
      { key: "r", label: t.orbitRadius, min: 70, max: 185, step: 5, unit: "×10³ km", val: state.r },
      { key: "speedMult", label: t.simSpeed, min: 0.5, max: 3, step: 0.5, unit: "x", val: state.speedMult }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
  }

  function reset(playSound = true) {
    state.M = 6.0;
    state.r = 140;
    state.speedMult = 1;
    state.angle = 0;
    state.running = true;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function calcPhysics() {
    // חישובים בקנה מידה פיזיקלי ריאליסטי (כדור הארץ M=6e24, r באלפי ק"מ)
    const G = 6.674e-11;
    const massKg = state.M * 1e24;
    const radiusMeters = state.r * 1e6; // אלפי ק"מ -> מטרים
    const vOrbital = Math.sqrt((G * massKg) / radiusMeters); // m/s
    const ac = (vOrbital ** 2) / radiusMeters; // m/s²
    const periodHours = (2 * Math.PI * radiusMeters) / vOrbital / 3600;
    return { vOrbital, ac, periodHours };
  }

  function getMetrics(t) {
    const p = calcPhysics();
    return [
      { label: t.orbitalVel, value: `${(p.vOrbital / 1000).toFixed(2)} km/s` },
      { label: t.centripetalAcc, value: `${p.ac.toFixed(2)} m/s²` },
      { label: t.orbitPeriod, value: `${p.periodHours.toFixed(1)} h` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    const omega = Math.sqrt((G_SCALED * state.M) / (state.r ** 3));
    state.angle -= omega * dt * state.speedMult * 12;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;

    // רקע חלל כהה-אלגנטי עדין בתוך הקנבס
    ctx.fillStyle = "#161b2e";
    ctx.fillRect(0, 0, w, h);

    // כוכבים קטנים ברקע
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    for (let i = 0; i < 35; i++) {
      const sx = (i * 197) % w;
      const sy = (i * 131) % h;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // מסלול מעגלי מקווקו
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, state.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // כוכב הלכת במרכז
    const planetR = 18 + state.M * 1.4;
    const grad = ctx.createRadialGradient(cx - 6, cy - 6, 4, cx, cy, planetR);
    grad.addColorStop(0, "#4da3ff");
    grad.addColorStop(1, "#0052cc");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, planetR, 0, Math.PI * 2);
    ctx.fill();

    // מיקום הלוויין
    const satX = cx + state.r * Math.cos(state.angle);
    const satY = cy + state.r * Math.sin(state.angle);

    // רדיוס מחבר עדין
    ctx.strokeStyle = "rgba(255,255,255,0.15)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(satX, satY);
    ctx.stroke();

    // וקטור תאוצה צנטריפטלית ac (לכיוון המרכז)
    const dirX = (cx - satX) / state.r;
    const dirY = (cy - satY) / state.r;
    const acLen = Math.min(55, 18 + state.M * 2.5);
    drawArrow(ctx, satX, satY, satX + dirX * acLen, satY + dirY * acLen, "#ffab00", "ac");

    // וקטור מהירות משיקית v (מאונך לרדיוס נגד כיוון השעון)
    const tanX = Math.sin(state.angle);
    const tanY = -Math.cos(state.angle);
    const vLen = Math.min(65, 25 + Math.sqrt(state.M) * 8);
    drawArrow(ctx, satX, satY, satX + tanX * vLen, satY + tanY * vLen, "#00ca72", "v");

    // גוף הלוויין
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(satX, satY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#0073ea";
    ctx.lineWidth = 2;
    ctx.stroke();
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

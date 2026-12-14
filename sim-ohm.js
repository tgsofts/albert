const SimOhm = (() => {
  const state = {
    voltage: 12,     // מתח (V)
    resistance: 6,   // התנגדות (Ω)
    flowOffset: 0,
    running: true
  };

  function getControls(t) {
    return [
      { key: "voltage", label: t.voltage, min: 1, max: 24, step: 1, unit: "V", val: state.voltage },
      { key: "resistance", label: t.resistance, min: 1, max: 30, step: 1, unit: "Ω", val: state.resistance }
    ];
  }

  function setParam(key, val) {
    state[key] = parseFloat(val);
  }

  function reset(playSound = true) {
    state.voltage = 12;
    state.resistance = 6;
    state.flowOffset = 0;
    state.running = true;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function getMetrics(t) {
    const current = state.voltage / state.resistance;
    const power = state.voltage * current;
    return [
      { label: t.current, value: `${current.toFixed(2)} A` },
      { label: t.power, value: `${power.toFixed(1)} W` },
      { label: t.resistanceLabel, value: `${state.resistance} Ω` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    const current = state.voltage / state.resistance;
    state.flowOffset = (state.flowOffset + current * dt * 28) % 40;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const left = 180, right = w - 180;
    const top = 95, bottom = h - 95;
    const midY = (top + bottom) / 2;
    const midX = (left + right) / 2;

    // חוטי המעגל המלבני
    ctx.strokeStyle = "#323338";
    ctx.lineWidth = 4;
    ctx.strokeRect(left, top, right - left, bottom - top);

    // מטענים / זרם זורם לאורך המעגל
    drawCharges(ctx, left, right, top, bottom);

    // מקור מתח (סוללה בצד שמאל)
    ctx.fillStyle = "#fafbfd";
    ctx.fillRect(left - 25, midY - 28, 50, 56);

    // קו ארוך (+)
    ctx.strokeStyle = "#e2445c";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(left - 22, midY - 12); ctx.lineTo(left + 22, midY - 12); ctx.stroke();

    // קו קצר עבה (-)
    ctx.strokeStyle = "#0073ea";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(left - 12, midY + 12); ctx.lineTo(left + 12, midY + 12); ctx.stroke();

    ctx.fillStyle = "#323338";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(`V = ${state.voltage} V`, left - 32, midY + 5);
    ctx.fillStyle = "#e2445c";
    ctx.fillText("+", left - 26, midY - 14);
    ctx.fillStyle = "#0073ea";
    ctx.fillText("-", left - 26, midY + 22);

    // נגד בצד ימין
    const resW = 36, resH = 96;
    ctx.fillStyle = "#f5e6cc";
    ctx.strokeStyle = "#b58900";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(right - resW / 2, midY - resH / 2, resW, resH, 8);
    ctx.fill();
    ctx.stroke();

    // פסי צבע דקורטיביים על הנגד
    const stripes = ["#e2445c", "#a25ddc", "#ffab00"];
    stripes.forEach((col, idx) => {
      ctx.fillStyle = col;
      ctx.fillRect(right - resW / 2 + 2, midY - 26 + idx * 22, resW - 4, 6);
    });

    ctx.fillStyle = "#323338";
    ctx.textAlign = "left";
    ctx.fillText(`R = ${state.resistance} Ω`, right + 28, midY + 5);

    // אמפרמטר בחלק העליון של המעגל
    ctx.fillStyle = "#ffffff";
    ctx.strokeStyle = "#00ca72";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(midX, top, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const current = (state.voltage / state.resistance).toFixed(2);
    ctx.fillStyle = "#00854d";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`${current}A`, midX, top + 4);
    ctx.textAlign = "start";
  }

  function drawCharges(ctx, left, right, top, bottom) {
    const step = 40;
    const off = state.flowOffset;
    ctx.fillStyle = "#ffab00";

    // צלע עליונה (שמאל לימין)
    for (let x = left + off; x < right; x += step) dot(ctx, x, top);
    // צלע ימנית (למעלה למטה)
    for (let y = top + off; y < bottom; y += step) dot(ctx, right, y);
    // צלע תחתונה (ימין לשמאל)
    for (let x = right - off; x > left; x -= step) dot(ctx, x, bottom);
    // צלע שמאלית (למטה למעלה)
    for (let y = bottom - off; y > top; y -= step) dot(ctx, left, y);
  }

  function dot(ctx, x, y) {
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();

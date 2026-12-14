const SimWaves = (() => {
  const state = {
    mode: "superposition", // superposition | components
    freq: 1.5,             // תדירות (Hz)
    amp1: 45,              // משרעת גל 1 (cm)
    amp2: 45,              // משרעת גל 2 (cm)
    phase: 0,              // הפרש פאזה (מעלות)
    wavelength: 240,       // אורך גל (px / cm בקנה מידה)
    time: 0,
    running: true
  };

  function getControls(t) {
    return [
      {
        key: "mode", label: t.waveViewMode, type: "toggle", val: state.mode,
        options: [
          { value: "superposition", label: t.waveSuper },
          { value: "components", label: t.waveComp }
        ]
      },
      { key: "freq", label: t.waveFreq, min: 0.5, max: 4.0, step: 0.1, unit: "Hz", val: state.freq },
      { key: "wavelength", label: t.wavelength, min: 120, max: 400, step: 10, unit: "cm", val: state.wavelength },
      { key: "amp1", label: t.amp1, min: 10, max: 70, step: 5, unit: "cm", val: state.amp1 },
      { key: "amp2", label: t.amp2, min: 0, max: 70, step: 5, unit: "cm", val: state.amp2 },
      { key: "phase", label: t.phaseDiff, min: 0, max: 360, step: 15, unit: "°", val: state.phase }
    ];
  }

  function setParam(key, val) {
    state[key] = key === "mode" ? val : parseFloat(val);
    if (key === "phase" && (state.phase === 0 || state.phase === 180 || state.phase === 360)) {
      SoundFX.chime();
    }
  }

  function reset(playSound = true) {
    state.mode = "superposition";
    state.freq = 1.5;
    state.amp1 = 45;
    state.amp2 = 45;
    state.phase = 0;
    state.wavelength = 240;
    state.time = 0;
    state.running = true;
    if (playSound) SoundFX.pop(460);
  }

  function togglePlay() {
    state.running = !state.running;
    SoundFX.pop(state.running ? 620 : 480);
    return state.running;
  }

  function getMetrics(t) {
    const lambdaMeters = state.wavelength / 100;
    const speed = lambdaMeters * state.freq;
    const period = 1 / state.freq;

    const rad = (state.phase * Math.PI) / 180;
    const resAmp = Math.sqrt(
      state.amp1 ** 2 + state.amp2 ** 2 + 2 * state.amp1 * state.amp2 * Math.cos(rad)
    );

    return [
      { label: t.waveSpeed, value: `${speed.toFixed(2)} m/s` },
      { label: t.period, value: `${period.toFixed(2)} s` },
      { label: t.resAmp, value: `${resAmp.toFixed(1)} cm` }
    ];
  }

  function update(dt) {
    if (!state.running) return false;
    state.time += dt;
    return false;
  }

  function draw(ctx, w, h) {
    ctx.clearRect(0, 0, w, h);
    const midY = h / 2;
    const padX = 30;

    // רשת רקע עדינה
    ctx.strokeStyle = "#edf0f7";
    ctx.lineWidth = 1;
    for (let x = padX; x < w - padX; x += 40) {
      ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x, h - 20); ctx.stroke();
    }

    // ציר שיווי משקל אופקי
    ctx.strokeStyle = "#cfd4e2";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX, midY);
    ctx.lineTo(w - padX, midY);
    ctx.stroke();

    const k = (2 * Math.PI) / state.wavelength;
    const omega = 2 * Math.PI * state.freq;
    const phi = (state.phase * Math.PI) / 180;

    // גל 1 (כחול מקווקו/עדין)
    drawSine(ctx, padX, w - padX, midY, 2, "#0073ea", state.mode === "superposition", (x) =>
      state.amp1 * Math.sin(k * x - omega * state.time)
    );

    // גל 2 (כתום מקווקו/עדין)
    if (state.amp2 > 0) {
      drawSine(ctx, padX, w - padX, midY, 2, "#ff642e", state.mode === "superposition", (x) =>
        state.amp2 * Math.sin(k * x - omega * state.time + phi)
      );
    }

    // גל סופרפוזיציה שקול (טורקיז בולט)
    if (state.mode === "superposition") {
      drawSine(ctx, padX, w - padX, midY, 3.5, "#00b8d9", false, (x) => {
        const y1 = state.amp1 * Math.sin(k * x - omega * state.time);
        const y2 = state.amp2 * Math.sin(k * x - omega * state.time + phi);
        return y1 + y2;
      });
    }

    // סימון אורך גל (λ) בפינה העליונה
    const barY = 32;
    const barStart = padX + 20;
    const barEnd = barStart + state.wavelength;
    if (barEnd < w - padX) {
      ctx.strokeStyle = "#676879";
      ctx.fillStyle = "#676879";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(barStart, barY);
      ctx.lineTo(barEnd, barY);
      ctx.moveTo(barStart, barY - 6); ctx.lineTo(barStart, barY + 6);
      ctx.moveTo(barEnd, barY - 6); ctx.lineTo(barEnd, barY + 6);
      ctx.stroke();

      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`λ = ${state.wavelength} cm`, (barStart + barEnd) / 2, barY - 8);
      ctx.textAlign = "start";
    }
  }

  function drawSine(ctx, xStart, xEnd, midY, width, color, dashed, fn) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    if (dashed) {
      ctx.setLineDash([5, 5]);
      ctx.globalAlpha = 0.55;
    }
    ctx.beginPath();
    for (let x = xStart; x <= xEnd; x += 3) {
      const y = midY - fn(x - xStart);
      if (x === xStart) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }

  return { state, getControls, setParam, reset, togglePlay, getMetrics, update, draw };
})();

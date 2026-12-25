/* ============================================================
   audio.js — Warm Celesta, Sheep Step Plucks & Winter Chimes
   Pure Web Audio API synthesis, zero external audio dependencies
   ============================================================ */

(function () {
  let ctx = null;
  let muted = false;
  let padGain = null;
  let padStarted = false;

  const SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function startAmbientPad() {
    const ac = ensureCtx();
    if (!ac || padStarted) return;
    padStarted = true;

    const master = ac.createGain();
    master.gain.setValueAtTime(0.0001, ac.currentTime);
    master.gain.linearRampToValueAtTime(0.011, ac.currentTime + 3.2);
    master.connect(ac.destination);
    padGain = master;

    [196.0, 293.66, 392.0].forEach((freq, i) => {
      const osc = ac.createOscillator();
      const filter = ac.createBiquadFilter();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(540, ac.currentTime);
      g.gain.setValueAtTime(i === 0 ? 0.55 : i === 1 ? 0.3 : 0.15, ac.currentTime);
      osc.connect(filter);
      filter.connect(g);
      g.connect(master);
      osc.start();
    });
  }

  function playBell(freq, startOffset, duration, gainPeak) {
    const ac = ensureCtx();
    if (!ac) return;
    const now = ac.currentTime + startOffset;

    const osc = ac.createOscillator();
    const overtone = ac.createOscillator();
    const gain = ac.createGain();
    const overtoneGain = ac.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overtoneGain.gain.setValueAtTime(0.0001, now);
    overtoneGain.gain.exponentialRampToValueAtTime(gainPeak * 0.15, now + 0.012);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.42);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ac.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  window.WINTER_AUDIO = {
    toggleMute() {
      muted = !muted;
      if (padGain && ctx) {
        padGain.gain.setTargetAtTime(muted ? 0.0001 : 0.011, ctx.currentTime, 0.35);
      }
      return muted;
    },
    playSheepStep(idx = 0) {
      startAmbientPad();
      const f = SCALE[idx % 5];
      playBell(f * 0.75, 0, 0.55, 0.018);
    },
    playSheepEnterTree(count) {
      startAmbientPad();
      const f = SCALE[Math.min(count, SCALE.length - 1)];
      playBell(f, 0, 1.9, 0.028);
    },
    playSceneTransition() {
      startAmbientPad();
      [392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playBell(f, i * 0.1, 2.8, 0.026));
    },
    playLaunch() {
      startAmbientPad();
      playBell(1567.98, 0, 0.5, 0.011);
    },
    playWispLand(stepIndex) {
      startAmbientPad();
      const f = SCALE[Math.min(stepIndex, SCALE.length - 1)];
      playBell(f, 0, 2.1, 0.03);
      playBell(f * 1.5, 0.06, 1.4, 0.011);
    },
    playAwakenNight() {
      startAmbientPad();
      [
        [261.63, 0.0, 3.6, 0.034],
        [392.0, 0.08, 3.4, 0.026],
        [523.25, 0.16, 3.2, 0.028],
        [659.25, 0.25, 3.1, 0.025],
        [783.99, 0.35, 3.2, 0.024],
        [1046.5, 0.48, 3.4, 0.028],
        [1318.51, 0.64, 3.6, 0.024],
      ].forEach(([f, t, d, g]) => playBell(f, t, d, g));
    },
    playCreaturePeek(idx = 0) {
      const notes = [659.25, 783.99, 880.0, 987.77, 1046.5];
      const base = notes[idx % notes.length];
      playBell(base, 0, 0.9, 0.022);
      playBell(base * 1.25, 0.09, 1.1, 0.016);
    },
    playGrandStag() {
      [
        [196.0, 0.0, 4.2, 0.036],
        [293.66, 0.12, 3.9, 0.028],
        [440.0, 0.24, 3.6, 0.026],
        [587.33, 0.38, 3.4, 0.026],
        [739.99, 0.54, 3.2, 0.022],
        [880.0, 0.72, 3.4, 0.024],
      ].forEach(([f, t, d, g]) => playBell(f, t, d, g));
    },
    playSnowShake() {
      [1046.5, 1174.66, 1318.51, 1567.98].forEach((f, i) => playBell(f, i * 0.06, 1.2, 0.014));
    },
    playFireflyTap() {
      const pool = [783.99, 880.0, 1046.5, 1174.66, 1318.51];
      playBell(pool[Math.floor(Math.random() * pool.length)], 0, 1.8, 0.021);
    },
  };
})();

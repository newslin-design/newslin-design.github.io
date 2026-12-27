/* ============================================================
   audio.js — RPG Footsteps, Ancient Stone Bridge Mechanism,
   Tetra Day/Night Chimes, Rune Sequence & Happy Birthday Fanfare
   Pure Web Audio API synthesis, zero external audio files
   ============================================================ */

(function () {
  let ctx = null;
  let muted = false;
  let padGain = null;
  let padStarted = false;

  const STEP_NOTES = [293.66, 329.63, 392.0, 440.0];
  const RUNE_NOTES = [523.25, 659.25, 783.99]; // C5 -> E5 -> G5 triad!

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
    master.gain.linearRampToValueAtTime(0.011, ac.currentTime + 3.0);
    master.connect(ac.destination);
    padGain = master;

    // Airy Ghibli-inspired open fifths drone (D3 - A3 - E4)
    [146.83, 220.0, 329.63].forEach((freq, i) => {
      const osc = ac.createOscillator();
      const filter = ac.createBiquadFilter();
      const g = ac.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ac.currentTime);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(520, ac.currentTime);
      g.gain.setValueAtTime([0.48, 0.3, 0.16][i], ac.currentTime);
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
    const over = ac.createOscillator();
    const g = ac.createGain();
    const og = ac.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    over.type = "triangle";
    over.frequency.setValueAtTime(freq * 2, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    og.gain.setValueAtTime(0.0001, now);
    og.gain.exponentialRampToValueAtTime(gainPeak * 0.16, now + 0.012);
    og.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.42);

    osc.connect(g);
    over.connect(og);
    og.connect(g);
    g.connect(ac.destination);

    osc.start(now);
    over.start(now);
    osc.stop(now + duration + 0.05);
    over.stop(now + duration + 0.05);
  }

  window.RUINS_AUDIO = {
    toggleMute() {
      muted = !muted;
      if (padGain && ctx) {
        padGain.gain.setTargetAtTime(muted ? 0.0001 : 0.011, ctx.currentTime, 0.35);
      }
      return muted;
    },

    playStep(idx = 0) {
      startAmbientPad();
      const ac = ensureCtx();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "triangle";
      const base = STEP_NOTES[idx % STEP_NOTES.length] * 0.62;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 0.55, now + 0.045);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.016, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
      osc.connect(g);
      g.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    },

    playTargetTap() {
      startAmbientPad();
      playBell(1046.5, 0, 0.32, 0.014);
    },

    playBlocked() {
      startAmbientPad();
      playBell(261.63, 0, 0.25, 0.02);
      playBell(233.08, 0.09, 0.3, 0.018);
    },

    playBridgeRaise() {
      startAmbientPad();
      // Deep ancient stone rumble + crystalline Zelda puzzle-solved flourish!
      const ac = ensureCtx();
      if (ac) {
        const now = ac.currentTime;
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(92, now);
        osc.frequency.exponentialRampToValueAtTime(58, now + 0.9);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.05, now + 0.12);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.0);
        osc.connect(g);
        g.connect(ac.destination);
        osc.start(now);
        osc.stop(now + 1.05);
      }
      [392.0, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => {
        playBell(f, 0.18 + i * 0.09, 1.9, 0.026);
      });
    },

    playTimeSwitch(isNight) {
      startAmbientPad();
      const seq = isNight
        ? [880.0, 659.25, 523.25, 392.0]
        : [392.0, 523.25, 659.25, 880.0];
      seq.forEach((f, i) => playBell(f, i * 0.075, 1.6, 0.022));
    },

    playRuneHit(stepIdx) {
      startAmbientPad();
      const f = RUNE_NOTES[Math.min(stepIdx, RUNE_NOTES.length - 1)];
      playBell(f, 0, 1.8, 0.032);
      playBell(f * 1.5, 0.07, 1.4, 0.016);
    },

    playItemGet() {
      startAmbientPad();
      // Classic heartwarming RPG "Item Get!" 4-note celesta chime!
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playBell(f, i * 0.075, 1.5, 0.028);
      });
    },

    playTurtleHappy() {
      startAmbientPad();
      // Gentle bubbly splash + warm surfacing chord!
      [392.0, 493.88, 587.33, 783.99].forEach((f, i) => {
        playBell(f, i * 0.09, 1.8, 0.026);
      });
    },

    playRuneReset() {
      startAmbientPad();
      playBell(349.23, 0, 0.45, 0.022);
      playBell(311.13, 0.11, 0.55, 0.02);
    },

    playSanctuaryOpen() {
      startAmbientPad();
      // Classic heartwarming discovery arpeggio
      [392.0, 440.0, 493.88, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        playBell(f, i * 0.085, 2.4, 0.026);
      });
    },

    playHappyBirthdayFinale() {
      startAmbientPad();
      // Complete joyful celesta Happy Birthday phrase!
      const notes = [
        [392.0, 0.0, 0.36],
        [392.0, 0.22, 0.34],
        [440.0, 0.46, 0.62],
        [392.0, 0.82, 0.62],
        [523.25, 1.18, 0.68],
        [493.88, 1.56, 1.15],
        [392.0, 2.10, 0.36],
        [392.0, 2.32, 0.34],
        [440.0, 2.56, 0.62],
        [392.0, 2.92, 0.62],
        [587.33, 3.28, 0.68],
        [523.25, 3.66, 1.45],
      ];
      notes.forEach(([f, t, d]) => {
        playBell(f, t, d + 0.7, 0.028);
        playBell(f * 2, t + 0.02, d * 0.45, 0.006);
      });
    },

    playMorph() {
      startAmbientPad();
      [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) => {
        playBell(f, i * 0.06, 1.5, 0.02);
      });
    },

    playParticleSwirl() {
      const pool = [783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98];
      playBell(pool[Math.floor(Math.random() * pool.length)], 0, 0.85, 0.011);
    },
  };
})();

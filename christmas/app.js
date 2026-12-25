/* ============================================================
   app.js — 3 Completely Independent Interactive Christmas Worlds
   Switchable anytime via top-left editorial UI (01 / 02 / 03):
     - Scene 01 (3#3): Top-down Pixel Winter Stream & Gift Boat
       + 6 custom-blended Midjourney pixel animals (all 4 rules!)
     - Scene 02 (1#4): High-angle Coastal Circular Stone Plaza
       + Starry village awakening & borderless Merry Christmas
     - Scene 03 (2#2): Overhead Oil-Painted Meadow & 8 Refined Sheep
       + Razor-clean oil sheep with synced diagonal cast shadows
         walking into the pine tree + warm glowing finale
   ============================================================ */

(function () {
  const canvas = document.getElementById("scene-canvas");
  const ctx = canvas.getContext("2d");
  const stage = document.getElementById("stage");
  const soundMark = document.getElementById("sound-mark");
  const replayMark = document.getElementById("replay-mark");
  const posterFinale = document.getElementById("poster-finale");
  const crownStarAnchor = document.getElementById("crown-star-anchor");
  const nextSceneBtn = document.getElementById("next-scene-btn");
  const sceneTabs = Array.from(document.querySelectorAll(".scene-tab"));
  const ambientA = document.getElementById("ambient-a");
  const ambientB = document.getElementById("ambient-b");

  const maskCanvas = document.createElement("canvas");
  const maskCtx = maskCanvas.getContext("2d");

  function loadImg(src) {
    const img = new Image();
    img.src = src;
    return img;
  }

  const ASSETS = {
    // Scene 01 — Pixel Stream
    pixelDay: loadImg("img/acts/act2_day.jpg"),
    pixelNight: loadImg("img/acts/act2_night.jpg"),
    pixelCreatures: loadImg("img/acts/act2_creatures.jpg"),
    // Scene 02 — Coastal Circular Plaza
    plazaDay: loadImg("img/acts/act3_day.jpg"),
    plazaNight: loadImg("img/acts/act3_night.jpg"),
    // Scene 03 — Oil-Painted Meadow & Sheep
    meadowClean: loadImg("img/acts/act1_clean.jpg"),
  };

  // Razor-clean refined oil-painted sheep bodies (extracted at full 1648x2944 resolution!)
  const SHEEP_META = [
    { src: "img/acts/sheep_0.png", x: 0.5033, y: 0.4951, w: 0.0467, h: 0.0316 },
    { src: "img/acts/sheep_1.png", x: 0.436, y: 0.5453, w: 0.0431, h: 0.0357 },
    { src: "img/acts/sheep_2.png", x: 0.3893, y: 0.5978, w: 0.0407, h: 0.0374 },
    { src: "img/acts/sheep_3.png", x: 0.3571, y: 0.6423, w: 0.037, h: 0.038 },
    { src: "img/acts/sheep_4.png", x: 0.3249, y: 0.696, w: 0.0467, h: 0.0408 },
    { src: "img/acts/sheep_5.png", x: 0.2876, y: 0.7502, w: 0.0437, h: 0.0425 },
    { src: "img/acts/sheep_6.png", x: 0.2467, y: 0.8101, w: 0.0455, h: 0.0435 },
    { src: "img/acts/sheep_7.png", x: 0.1465, y: 0.8906, w: 0.0613, h: 0.0442 },
  ];

  const SHEEP_PATH_PTS = [
    { x: 0.1465, y: 0.8906 },
    { x: 0.2467, y: 0.8101 },
    { x: 0.2876, y: 0.7502 },
    { x: 0.3249, y: 0.696 },
    { x: 0.3571, y: 0.6423 },
    { x: 0.3893, y: 0.5978 },
    { x: 0.436, y: 0.5453 },
    { x: 0.5033, y: 0.4951 },
    { x: 0.578, y: 0.425 },
    { x: 0.658, y: 0.35 },
    { x: 0.752, y: 0.278 },
  ];

  const PATH_CUM = [0];
  for (let i = 1; i < SHEEP_PATH_PTS.length; i++) {
    const d = Math.hypot(
      SHEEP_PATH_PTS[i].x - SHEEP_PATH_PTS[i - 1].x,
      (SHEEP_PATH_PTS[i].y - SHEEP_PATH_PTS[i - 1].y) * (16 / 9)
    );
    PATH_CUM.push(PATH_CUM[i - 1] + d);
  }
  const PATH_TOTAL = PATH_CUM[PATH_CUM.length - 1];

  function sampleSheepPath(dist) {
    const clamped = Math.max(0, Math.min(PATH_TOTAL, dist));
    let seg = 0;
    while (seg < PATH_CUM.length - 2 && PATH_CUM[seg + 1] < clamped) seg++;
    const segLen = Math.max(0.0001, PATH_CUM[seg + 1] - PATH_CUM[seg]);
    const t = (clamped - PATH_CUM[seg]) / segLen;
    const a = SHEEP_PATH_PTS[seg];
    const b = SHEEP_PATH_PTS[seg + 1];
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  }

  // Scene 01 (Pixel Stream) light-wisp targets + 6 custom-blended pixel animals
  const PIXEL_TARGETS = [
    { x: 0.22, y: 0.54, r: 0.16 },
    { x: 0.13, y: 0.45, r: 0.16 },
    { x: 0.26, y: 0.41, r: 0.15 },
    { x: 0.19, y: 0.34, r: 0.15 },
    { x: 0.38, y: 0.655, r: 0.16 },
    { x: 0.184, y: 0.255, r: 0.18, isCrown: true },
  ];

  const PIXEL_CREATURES = [
    { id: "owl", x: 0.525, y: 0.165, maskR: 0.085, hitR: 0.095 },
    { id: "fox", x: 0.175, y: 0.665, maskR: 0.105, hitR: 0.11 },
    { id: "hare", x: 0.335, y: 0.805, maskR: 0.095, hitR: 0.105 },
    { id: "squirrel", x: 0.465, y: 0.915, maskR: 0.105, hitR: 0.11 },
    { id: "bird", x: 0.74, y: 0.905, maskR: 0.085, hitR: 0.1 },
  ];
  const PIXEL_GRAND = { id: "stag", x: 0.885, y: 0.355, maskR: 0.165 };
  const PIXEL_BOAT = { x: 0.66, y: 0.485, hitR: 0.14 };

  // Scene 02 (Circular Coastal Plaza) light-wisp targets
  const PLAZA_TARGETS = [
    { x: 0.25, y: 0.72, r: 0.17 },
    { x: 0.76, y: 0.71, r: 0.17 },
    { x: 0.5, y: 0.73, r: 0.19 },
    { x: 0.505, y: 0.61, r: 0.15 },
    { x: 0.505, y: 0.53, r: 0.14 },
    { x: 0.505, y: 0.465, r: 0.16, isCrown: true },
  ];

  // Star anchor above each scene's Christmas tree spire (01 Meadow, 02 Pixel, 03 Plaza)
  const SCENE_STAR_POS = {
    1: { x: 0.765, y: 0.092 }, // Oil-painted pine spire
    2: { x: 0.184, y: 0.236 }, // Pixel pine spire
    3: { x: 0.505, y: 0.436 }, // Circular plaza pine spire
  };

  /* ------------------------------------------------------------
     Unified State (All 3 Scenes Completely Independent)
     ------------------------------------------------------------ */
  const state = {
    w: 0,
    h: 0,
    dpr: 1,
    drawRect: { x: 0, y: 0, w: 0, h: 0 },
    scene: 1, // 1 = Pixel Stream, 2 = Coastal Plaza, 3 = Oil Sheep Meadow
    transition: null,
    // Shared awakening state for Scene 01 & Scene 02
    launchedCount: 0,
    landedPools: [],
    awakened: false,
    awakenStart: 0,
    nightReveal: 0,
    breathZoom: 1,
    // Scene 01 Custom-blended pixel animals
    creatures: [],
    grandStag: { state: "hidden", alpha: 0, until: 0 },
    nightTapCount: 0,
    nextRandomThreshold: 4,
    lastHitCreatureId: null,
    nextAmbientPeekAt: 0,
    // Scene 03 Refined oil sheep flock
    sheepFlock: [],
    sheepProgress: 0,
    sheepTargetProgress: 0,
    sheepEnteredCount: 0,
    meadowCompleted: false,
    sheepStepCount: 0,
    // Parallax, shake & finger wind
    tiltX: 0,
    tiltY: 0,
    dragTiltX: 0,
    dragTiltY: 0,
    smoothTiltX: 0,
    smoothTiltY: 0,
    shakeOffset: 0,
    shakeVel: 0,
    windX: 0,
    windY: 0,
    pointerDown: false,
    pointerLastX: 0,
    pointerLastY: 0,
    pointerMovedDist: 0,
    lastTapTime: 0,
    lastTapX: 0,
    lastTapY: 0,
    gyroRequested: false,
  };

  const wisps = [];
  const particles = [];
  const ripples = [];
  const footsteps = [];
  const snowFar = [];
  const snowMid = [];
  const snowNear = [];

  /* ------------------------------------------------------------
     Ambient Desktop Backdrop Sync
     ------------------------------------------------------------ */
  let activeAmbient = 0;
  let lastAmbientSrc = "";
  function setAmbientBg(imgSrc) {
    if (imgSrc === lastAmbientSrc) return;
    lastAmbientSrc = imgSrc;
    const nextEl = activeAmbient === 0 ? ambientB : ambientA;
    const prevEl = activeAmbient === 0 ? ambientA : ambientB;
    nextEl.style.backgroundImage = `url("${imgSrc}")`;
    nextEl.classList.add("is-active");
    prevEl.classList.remove("is-active");
    activeAmbient = 1 - activeAmbient;
  }

  /* ------------------------------------------------------------
     Independent Scene Reset & Switcher
     ------------------------------------------------------------ */
  function initPixelCreatures() {
    state.creatures = PIXEL_CREATURES.map((c, idx) => ({
      ...c,
      idx,
      state: "hidden",
      alpha: 0,
      until: 0,
      subtle: false,
    }));
    state.grandStag = { state: "hidden", alpha: 0, until: 0 };
    state.nightTapCount = 0;
    state.nextRandomThreshold = 4 + Math.floor(Math.random() * 2);
    state.lastHitCreatureId = null;
    state.nextAmbientPeekAt = 0;
  }

  function initMeadowSheep() {
    state.sheepProgress = 0;
    state.sheepTargetProgress = 0;
    state.sheepEnteredCount = 0;
    state.meadowCompleted = false;
    state.sheepStepCount = 0;
    footsteps.length = 0;
    state.sheepFlock = SHEEP_META.map((m, idx) => ({
      ...m,
      img: loadImg(m.src),
      baseDist: PATH_CUM[7 - idx],
      entered: false,
      phase: idx * 1.15,
    }));
  }

  function setFinaleVisible(visible) {
    document.body.dataset.finale = visible ? "true" : "false";
    posterFinale.setAttribute("aria-hidden", visible ? "false" : "true");
  }

  function resetSceneState(sceneNum) {
    wisps.length = 0;
    particles.length = 0;
    ripples.length = 0;
    state.launchedCount = 0;
    state.landedPools = [];
    state.awakened = false;
    state.awakenStart = 0;
    state.nightReveal = 0;
    state.breathZoom = 1;

    document.body.dataset.scene = String(sceneNum);
    setFinaleVisible(false);

    sceneTabs.forEach((tab) => {
      const active = Number(tab.dataset.scene) === sceneNum;
      tab.classList.toggle("is-current", active);
      tab.setAttribute("aria-pressed", String(active));
    });

    if (sceneNum === 1) {
      initMeadowSheep();
      setAmbientBg("img/acts/act1_orig.jpg");
    } else if (sceneNum === 2) {
      initPixelCreatures();
      setAmbientBg("img/acts/act2_day.jpg");
    } else if (sceneNum === 3) {
      setAmbientBg("img/acts/act3_day.jpg");
    }
  }

  function switchScene(targetScene, immediate = false) {
    if (targetScene === state.scene && !immediate) {
      resetSceneState(targetScene);
      window.WINTER_AUDIO.playSnowShake();
      return;
    }
    if (immediate) {
      state.scene = targetScene;
      state.transition = null;
      resetSceneState(targetScene);
      return;
    }
    window.WINTER_AUDIO.playSceneTransition();
    state.transition = {
      toScene: targetScene,
      start: performance.now(),
      duration: 820,
      swapped: false,
    };
  }

  /* ------------------------------------------------------------
     Coordinate Helpers & Responsive Resize
     ------------------------------------------------------------ */
  function resize() {
    const rect = stage.getBoundingClientRect();
    state.w = rect.width;
    state.h = rect.height;
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.round(state.w * state.dpr);
    canvas.height = Math.round(state.h * state.dpr);
    maskCanvas.width = canvas.width;
    maskCanvas.height = canvas.height;

    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    maskCtx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    const imgRatio = 9 / 16;
    const viewRatio = state.w / state.h;
    const bleed = 1.07;
    let dw, dh;
    if (viewRatio > imgRatio) {
      dw = state.w * bleed;
      dh = dw / imgRatio;
    } else {
      dh = state.h * bleed;
      dw = dh * imgRatio;
    }
    state.drawRect = {
      x: (state.w - dw) * 0.5,
      y: (state.h - dh) * 0.5,
      w: dw,
      h: dh,
    };
    initSnow();
  }

  function normToScreen(nx, ny, px = 0, py = 0, zoom = 1) {
    const r = state.drawRect;
    const cx = state.w * 0.5;
    const cy = state.h * 0.45;
    const bx = r.x + nx * r.w + px;
    const by = r.y + ny * r.h + py;
    return { x: cx + (bx - cx) * zoom, y: cy + (by - cy) * zoom };
  }

  function screenToNorm(sx, sy) {
    const r = state.drawRect;
    return { x: (sx - r.x) / r.w, y: (sy - r.y) / r.h };
  }

  /* ------------------------------------------------------------
     Snow & Sparkle Particle Engine
     ------------------------------------------------------------ */
  function makeFlake(layer) {
    const isNear = layer === "near";
    const isMid = layer === "mid";
    return {
      x: Math.random() * state.w,
      y: Math.random() * state.h,
      r: isNear ? 2.4 + Math.random() * 2.8 : isMid ? 1.1 + Math.random() * 1.5 : 0.6 + Math.random() * 0.9,
      vy: isNear ? 0.72 + Math.random() * 0.78 : isMid ? 0.4 + Math.random() * 0.48 : 0.18 + Math.random() * 0.28,
      vx: -0.18 + Math.random() * 0.36,
      sway: Math.random() * Math.PI * 2,
      swayAmp: isNear ? 0.52 : isMid ? 0.32 : 0.16,
      alpha: isNear ? 0.18 + Math.random() * 0.24 : isMid ? 0.3 + Math.random() * 0.38 : 0.2 + Math.random() * 0.3,
      extraVx: 0,
      extraVy: 0,
    };
  }

  function initSnow() {
    snowFar.length = 0;
    snowMid.length = 0;
    snowNear.length = 0;
    for (let i = 0; i < 36; i++) snowFar.push(makeFlake("far"));
    for (let i = 0; i < 42; i++) snowMid.push(makeFlake("mid"));
    for (let i = 0; i < 18; i++) snowNear.push(makeFlake("near"));
  }

  function spawnSparkles(nx, ny, count = 18, goldenMix = 0.65) {
    const pt = normToScreen(nx, ny);
    for (let i = 0; i < count; i++) {
      const isGold = Math.random() < goldenMix;
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.4 + Math.random() * 1.8;
      particles.push({
        x: pt.x + (Math.random() - 0.5) * 26,
        y: pt.y + (Math.random() - 0.5) * 26,
        vx: Math.cos(ang) * spd + state.windX * 0.25,
        vy: isGold ? -(0.35 + Math.random() * 1.15) : 0.6 + Math.random() * 1.4,
        r: isGold ? 1.4 + Math.random() * 2.0 : 1.3 + Math.random() * 2.0,
        life: 0,
        maxLife: 70 + Math.random() * 70,
        golden: isGold,
        gravity: isGold ? -0.008 : 0.02,
      });
    }
  }

  /* ------------------------------------------------------------
     Scene 01 (Pixel Stream) Custom-Blended Animals Controller
     ------------------------------------------------------------ */
  function scheduleAmbientPeek(now) {
    state.nextAmbientPeekAt = now + 10000 + Math.random() * 10000;
  }

  function revealCreature(c, now, opts = {}) {
    c.subtle = Boolean(opts.subtle);
    c.state = "entering";
    c.until = now + (opts.durationMs || (c.subtle ? 3400 : 5400));
    if (!c.subtle) {
      window.WINTER_AUDIO.playCreaturePeek(c.idx);
      spawnSparkles(c.x, c.y, 10, 0.55);
    }
  }

  function revealGrandStag(now) {
    state.grandStag.state = "entering";
    state.grandStag.until = now + 8200;
    window.WINTER_AUDIO.playGrandStag();
    spawnSparkles(PIXEL_GRAND.x, PIXEL_GRAND.y, 34, 0.78);
  }

  function handlePixelNightTap(sx, sy, now) {
    const n = screenToNorm(sx, sy);

    // Tapping the glowing wooden gift rowboat creates a cozy water shimmer & chime (stays in Scene 01!)
    if (Math.hypot(n.x - PIXEL_BOAT.x, n.y - PIXEL_BOAT.y) <= PIXEL_BOAT.hitR) {
      window.WINTER_AUDIO.playSnowShake();
      spawnSparkles(PIXEL_BOAT.x, PIXEL_BOAT.y, 20, 0.82);
      ripples.push({ x: sx, y: sy, r: 8, alpha: 0.7 });
    }

    let hit = null;
    let bestD = Infinity;
    for (const c of state.creatures) {
      const d = Math.hypot(n.x - c.x, n.y - c.y);
      if (d <= c.hitR && d < bestD) {
        bestD = d;
        hit = c;
      }
    }

    if (hit) {
      revealCreature(hit, now, { subtle: false, durationMs: 5600 });
      if (state.lastHitCreatureId && state.lastHitCreatureId !== hit.id) {
        revealGrandStag(now);
        state.lastHitCreatureId = null;
      } else {
        state.lastHitCreatureId = hit.id;
      }
    } else {
      state.lastHitCreatureId = null;
      window.WINTER_AUDIO.playFireflyTap();
    }

    state.nightTapCount += 1;
    if (state.nightTapCount >= state.nextRandomThreshold) {
      state.nightTapCount = 0;
      state.nextRandomThreshold = 4 + Math.floor(Math.random() * 2);
      const hidden = state.creatures.filter((c) => c.state === "hidden" && c !== hit);
      const pool = hidden.length ? hidden : state.creatures.filter((c) => c !== hit);
      if (pool.length) {
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        revealCreature(chosen, now, { subtle: false, durationMs: 5000 });
      }
    }

    if (state.nextAmbientPeekAt < now + 8000) {
      scheduleAmbientPeek(now);
    }

    for (let i = 0; i < 5; i++) {
      const ang = Math.random() * Math.PI * 2;
      particles.push({
        x: sx,
        y: sy,
        vx: Math.cos(ang) * (0.4 + Math.random()),
        vy: -0.6 - Math.random() * 1.1,
        r: 1.5 + Math.random() * 1.8,
        life: 0,
        maxLife: 85 + Math.random() * 60,
        golden: true,
        gravity: -0.01,
      });
    }
  }

  /* ------------------------------------------------------------
     Scene 03 (Oil Meadow) Sheep Walking Controller
     ------------------------------------------------------------ */
  function nudgeSheepForward(amount, tapX, tapY) {
    if (typeof tapX === "number") {
      ripples.push({ x: tapX, y: tapY, r: 4, alpha: 0.5 });
    }
    if (state.meadowCompleted) {
      // After all 8 sheep have nestled into the pine tree, taps release warm golden sparkles!
      window.WINTER_AUDIO.playFireflyTap();
      if (typeof tapX === "number") {
        for (let i = 0; i < 6; i++) {
          const ang = Math.random() * Math.PI * 2;
          particles.push({
            x: tapX,
            y: tapY,
            vx: Math.cos(ang) * (0.35 + Math.random() * 1.1),
            vy: -0.65 - Math.random() * 1.2,
            r: 1.6 + Math.random() * 1.9,
            life: 0,
            maxLife: 95 + Math.random() * 70,
            golden: true,
            gravity: -0.01,
          });
        }
      }
      return;
    }
    state.sheepTargetProgress = Math.min(PATH_TOTAL + 0.14, state.sheepTargetProgress + amount);
    window.WINTER_AUDIO.playSheepStep(state.sheepStepCount++);
  }

  /* ------------------------------------------------------------
     Unified Tap & Gesture Router (Each Scene 100% Independent)
     ------------------------------------------------------------ */
  function handleTap(sx, sy) {
    if (state.transition) return;
    const now = performance.now();

    if (state.scene === 1) {
      nudgeSheepForward(0.19, sx, sy);
      return;
    }

    ripples.push({ x: sx, y: sy, r: 4, alpha: 0.58 });
    const targets = state.scene === 2 ? PIXEL_TARGETS : PLAZA_TARGETS;

    if (state.launchedCount < targets.length) {
      const idx = state.launchedCount;
      const target = targets[idx];
      state.launchedCount += 1;
      const end = normToScreen(target.x, target.y);
      const side = idx % 2 === 0 ? 1 : -1;
      wisps.push({
        x: sx,
        y: sy,
        sx,
        sy,
        cx: (sx + end.x) * 0.5 + side * (52 + Math.random() * 62),
        cy: Math.min(sy, end.y) - (46 + Math.random() * 60),
        tx: target.x,
        ty: target.y,
        target,
        stepIndex: idx,
        t: 0,
        duration: target.isCrown ? 1.18 : 0.78 + Math.random() * 0.14,
        trail: [],
      });
      window.WINTER_AUDIO.playLaunch();
      return;
    }

    if (state.scene === 2) {
      handlePixelNightTap(sx, sy, now);
    } else if (state.scene === 3) {
      window.WINTER_AUDIO.playFireflyTap();
      for (let i = 0; i < 6; i++) {
        const ang = Math.random() * Math.PI * 2;
        particles.push({
          x: sx,
          y: sy,
          vx: Math.cos(ang) * (0.35 + Math.random() * 1.1),
          vy: -0.7 - Math.random() * 1.35,
          r: 1.7 + Math.random() * 2.0,
          life: 0,
          maxLife: 110 + Math.random() * 80,
          golden: true,
          gravity: -0.011,
        });
      }
    }
  }

  function triggerShake() {
    state.shakeVel += (Math.random() > 0.5 ? 1 : -1) * 8.5;
    window.WINTER_AUDIO.playSnowShake();
    if (state.scene === 1) {
      nudgeSheepForward(0.22);
    } else if (state.scene === 2) {
      spawnSparkles(0.2, 0.42, 26, state.awakened ? 0.5 : 0.15);
    } else {
      spawnSparkles(0.505, 0.58, 30, state.awakened ? 0.55 : 0.15);
    }
  }

  /* ------------------------------------------------------------
     Mobile Touch, Gyro, Shake & Switcher UI Input
     ------------------------------------------------------------ */
  function requestMotionIfNeeded() {
    if (state.gyroRequested) return;
    state.gyroRequested = true;
    if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
      DeviceOrientationEvent.requestPermission().catch(() => {});
    }
    if (typeof DeviceMotionEvent !== "undefined" && typeof DeviceMotionEvent.requestPermission === "function") {
      DeviceMotionEvent.requestPermission().catch(() => {});
    }
  }

  function getLocalPos(e) {
    const rect = canvas.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  canvas.addEventListener("pointerdown", (e) => {
    requestMotionIfNeeded();
    const pt = getLocalPos(e);
    state.pointerDown = true;
    state.pointerLastX = pt.x;
    state.pointerLastY = pt.y;
    state.pointerMovedDist = 0;
  });

  canvas.addEventListener("pointermove", (e) => {
    const pt = getLocalPos(e);
    if (e.pointerType === "mouse") {
      state.tiltX = (pt.x / state.w - 0.5) * 2;
      state.tiltY = (pt.y / state.h - 0.5) * 2;
    }
    if (!state.pointerDown) return;

    const dx = pt.x - state.pointerLastX;
    const dy = pt.y - state.pointerLastY;
    const dist = Math.hypot(dx, dy);
    state.pointerMovedDist += dist;
    state.pointerLastX = pt.x;
    state.pointerLastY = pt.y;

    state.dragTiltX = Math.max(-1.0, Math.min(1.0, (pt.x / state.w - 0.5) * 2));
    state.dragTiltY = Math.max(-1.0, Math.min(1.0, (pt.y / state.h - 0.5) * 2));

    if (state.scene === 1 && !state.meadowCompleted && dist > 3) {
      if (dy < 0 || dx > 0) {
        state.sheepTargetProgress = Math.min(PATH_TOTAL + 0.14, state.sheepTargetProgress + dist * 0.0014);
      }
      return;
    }

    if (dist > 2) {
      state.windX = Math.max(-13, Math.min(13, state.windX + dx * 0.2));
      state.windY = Math.max(-9, Math.min(9, state.windY + dy * 0.12));

      const swirlR = 95;
      [snowMid, snowNear].forEach((list) => {
        for (const f of list) {
          const fx = f.x - pt.x;
          const fy = f.y - pt.y;
          const d2 = fx * fx + fy * fy;
          if (d2 < swirlR * swirlR) {
            const inf = 1 - Math.sqrt(d2) / swirlR;
            f.extraVx += dx * 0.18 * inf;
            f.extraVy += dy * 0.14 * inf;
          }
        }
      });
    }
  });

  window.addEventListener("pointerup", (e) => {
    if (!state.pointerDown) return;
    state.pointerDown = false;
    const pt = getLocalPos(e);

    if (state.pointerMovedDist < 18) {
      const now = performance.now();
      const isDoubleTap =
        now - state.lastTapTime < 340 &&
        Math.hypot(pt.x - state.lastTapX, pt.y - state.lastTapY) < 42;
      state.lastTapTime = now;
      state.lastTapX = pt.x;
      state.lastTapY = pt.y;

      if (isDoubleTap && state.scene === 3 && state.awakened) {
        triggerShake();
      } else {
        handleTap(pt.x, pt.y);
      }
    }
  });

  window.addEventListener("deviceorientation", (e) => {
    if (typeof e.gamma === "number" && typeof e.beta === "number") {
      state.tiltX = Math.max(-1, Math.min(1, e.gamma / 24));
      state.tiltY = Math.max(-1, Math.min(1, (e.beta - 46) / 24));
    }
  });

  let lastShakeAt = 0;
  window.addEventListener("devicemotion", (e) => {
    const acc = e.accelerationIncludingGravity;
    if (!acc) return;
    const mag = Math.hypot(acc.x || 0, acc.y || 0, acc.z || 0);
    const now = performance.now();
    if (mag > 20 && now - lastShakeAt > 900) {
      lastShakeAt = now;
      triggerShake();
    }
  });

  sceneTabs.forEach((tab) => {
    tab.addEventListener("click", (e) => {
      e.stopPropagation();
      switchScene(Number(tab.dataset.scene));
    });
  });

  if (nextSceneBtn) {
    nextSceneBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const nextNum = state.scene >= 3 ? 1 : state.scene + 1;
      switchScene(nextNum);
    });
  }

  soundMark.addEventListener("click", (e) => {
    e.stopPropagation();
    const isMuted = window.WINTER_AUDIO.toggleMute();
    soundMark.dataset.muted = String(isMuted);
  });

  replayMark.addEventListener("click", (e) => {
    e.stopPropagation();
    resetSceneState(state.scene);
    window.WINTER_AUDIO.playSnowShake();
  });

  /* ------------------------------------------------------------
     Scene Renderers
     ------------------------------------------------------------ */
  function drawZoomedImg(targetCtx, img, ox, oy, z) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    const r = state.drawRect;
    const cx = state.w * 0.5;
    const cy = state.h * 0.45;
    targetCtx.drawImage(img, cx + (r.x + ox - cx) * z, cy + (r.y + oy - cy) * z, r.w * z, r.h * z);
  }

  function renderDayNightScene(sceneNum, dayImg, nightImg, targets, crownCoord, now, dt, px, py, z) {
    const progressFrac = state.landedPools.length / targets.length;
    const partialTwilight = Math.pow(progressFrac, 1.15) * 0.34;
    let targetNight = partialTwilight;
    let waveRadius = 0;
    let targetZoom = 1 + progressFrac * 0.008;

    if (state.awakened) {
      const elapsed = (now - state.awakenStart) / 1000;
      const waveT = Math.min(1, elapsed / 2.6);
      const easedWave = 1 - Math.pow(1 - waveT, 3);
      waveRadius = easedWave * Math.hypot(state.w, state.h) * 1.2;
      targetNight = 0.34 + easedWave * 0.66;
      targetZoom = 1 + Math.sin(waveT * Math.PI) * 0.016;
    }

    state.nightReveal += (targetNight - state.nightReveal) * 0.068;
    state.breathZoom += (targetZoom - state.breathZoom) * 0.05;

    drawZoomedImg(ctx, dayImg, px, py, z);

    const globalAlpha = state.awakened && state.nightReveal > 0.988 ? 1 : state.nightReveal * 0.92;
    if (globalAlpha > 0.002) {
      ctx.save();
      ctx.globalAlpha = globalAlpha;
      drawZoomedImg(ctx, nightImg, px, py, z);
      ctx.restore();
    }

    const r = state.drawRect;
    if (state.landedPools.length > 0 && globalAlpha < 0.995) {
      maskCtx.clearRect(0, 0, state.w, state.h);
      maskCtx.save();
      maskCtx.globalCompositeOperation = "source-over";

      for (const pool of state.landedPools) {
        const age = Math.min(1, (now - pool.bornAt) / 800);
        const ease = 1 - Math.pow(1 - age, 3);
        const pt = normToScreen(pool.x, pool.y, px, py, z);
        const rad = pool.r * r.w * (0.42 + ease * 0.65);
        const g = maskCtx.createRadialGradient(pt.x, pt.y, rad * 0.1, pt.x, pt.y, rad);
        g.addColorStop(0, "rgba(0,0,0,0.95)");
        g.addColorStop(0.55, "rgba(0,0,0,0.52)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        maskCtx.fillStyle = g;
        maskCtx.beginPath();
        maskCtx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
        maskCtx.fill();
      }

      if (state.awakened && waveRadius > 1) {
        const cp = normToScreen(crownCoord.x, crownCoord.y, px, py, z);
        const wg = maskCtx.createRadialGradient(cp.x, cp.y, Math.max(1, waveRadius * 0.66), cp.x, cp.y, waveRadius);
        wg.addColorStop(0, "rgba(0,0,0,1)");
        wg.addColorStop(0.8, "rgba(0,0,0,0.86)");
        wg.addColorStop(1, "rgba(0,0,0,0)");
        maskCtx.fillStyle = wg;
        maskCtx.beginPath();
        maskCtx.arc(cp.x, cp.y, waveRadius, 0, Math.PI * 2);
        maskCtx.fill();
      }

      maskCtx.globalCompositeOperation = "source-in";
      drawZoomedImg(maskCtx, nightImg, px, py, z);
      maskCtx.restore();
      ctx.drawImage(maskCanvas, 0, 0, state.w, state.h);
    }

    // Scene 02 Special: 100% Native Midjourney Custom-Blended Pixel Animals!
    if (sceneNum === 2 && state.awakened && state.nightReveal > 0.72) {
      if (state.nextAmbientPeekAt > 0 && now >= state.nextAmbientPeekAt) {
        const hidden = state.creatures.filter((c) => c.state === "hidden");
        if (hidden.length > 0 && state.grandStag.state === "hidden") {
          const pick = hidden[Math.floor(Math.random() * hidden.length)];
          revealCreature(pick, now, { subtle: true, durationMs: 3400 });
        }
        scheduleAmbientPeek(now);
      }

      let anyVisible = false;
      for (const c of state.creatures) {
        if (c.state === "entering") {
          c.alpha = Math.min(c.subtle ? 0.88 : 1, c.alpha + dt * 1.9);
          if (c.alpha >= (c.subtle ? 0.88 : 1)) c.state = "shown";
        } else if (c.state === "shown" && now >= c.until) {
          c.state = "exiting";
        } else if (c.state === "exiting") {
          c.alpha = Math.max(0, c.alpha - dt * 1.15);
          if (c.alpha <= 0) c.state = "hidden";
        }
        if (c.alpha > 0.005) anyVisible = true;
      }

      const gs = state.grandStag;
      if (gs.state === "entering") {
        gs.alpha = Math.min(1, gs.alpha + dt * 0.9);
        if (gs.alpha >= 1) gs.state = "shown";
      } else if (gs.state === "shown" && now >= gs.until) {
        gs.state = "exiting";
      } else if (gs.state === "exiting") {
        gs.alpha = Math.max(0, gs.alpha - dt * 0.55);
        if (gs.alpha <= 0) gs.state = "hidden";
      }
      if (gs.alpha > 0.005) anyVisible = true;

      if (anyVisible && ASSETS.pixelCreatures.complete) {
        maskCtx.clearRect(0, 0, state.w, state.h);
        maskCtx.save();
        maskCtx.globalCompositeOperation = "source-over";

        for (const c of state.creatures) {
          if (c.alpha <= 0.005) continue;
          const pt = normToScreen(c.x, c.y, px, py, z);
          const rad = c.maskR * r.w * z;
          const g = maskCtx.createRadialGradient(pt.x, pt.y, rad * 0.38, pt.x, pt.y, rad);
          g.addColorStop(0, `rgba(0,0,0,${c.alpha.toFixed(3)})`);
          g.addColorStop(0.68, `rgba(0,0,0,${(c.alpha * 0.85).toFixed(3)})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          maskCtx.fillStyle = g;
          maskCtx.beginPath();
          maskCtx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
          maskCtx.fill();
        }

        if (gs.alpha > 0.005) {
          const pt = normToScreen(PIXEL_GRAND.x, PIXEL_GRAND.y, px, py, z);
          const rad = PIXEL_GRAND.maskR * r.w * z;
          const g = maskCtx.createRadialGradient(pt.x, pt.y, rad * 0.4, pt.x, pt.y, rad);
          g.addColorStop(0, `rgba(0,0,0,${gs.alpha.toFixed(3)})`);
          g.addColorStop(0.7, `rgba(0,0,0,${(gs.alpha * 0.85).toFixed(3)})`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          maskCtx.fillStyle = g;
          maskCtx.beginPath();
          maskCtx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
          maskCtx.fill();
        }

        maskCtx.globalCompositeOperation = "source-in";
        drawZoomedImg(maskCtx, ASSETS.pixelCreatures, px, py, z);
        maskCtx.restore();
        ctx.drawImage(maskCanvas, 0, 0, state.w, state.h);

        if (gs.alpha > 0.05) {
          const sp = normToScreen(PIXEL_GRAND.x - 0.02, PIXEL_GRAND.y - 0.04, px, py, z);
          const pulse = 0.72 + 0.28 * Math.sin(now * 0.0035);
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          const ag = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, 58 * pulse);
          ag.addColorStop(0, `rgba(255, 244, 198, ${(0.35 * gs.alpha * pulse).toFixed(3)})`);
          ag.addColorStop(1, "rgba(255, 244, 198, 0)");
          ctx.fillStyle = ag;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 58, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }

    // Soft optical glows
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    if (state.launchedCount === 0) {
      const first = normToScreen(targets[0].x, targets[0].y, px, py, z);
      const ox = Math.cos(now * 0.0019) * 14;
      const oy = Math.sin(now * 0.0025) * 9;
      const p = 0.55 + 0.45 * Math.sin(now * 0.0034);
      const ig = ctx.createRadialGradient(first.x + ox, first.y + oy, 0, first.x + ox, first.y + oy, 34);
      ig.addColorStop(0, `rgba(255, 248, 218, ${(0.72 * p).toFixed(3)})`);
      ig.addColorStop(0.45, `rgba(247, 206, 118, ${(0.28 * p).toFixed(3)})`);
      ig.addColorStop(1, "rgba(247, 206, 118, 0)");
      ctx.fillStyle = ig;
      ctx.beginPath();
      ctx.arc(first.x + ox, first.y + oy, 34, 0, Math.PI * 2);
      ctx.fill();
    }

    for (const pool of state.landedPools) {
      const pt = normToScreen(pool.x, pool.y, px, py, z);
      const pulse = 0.75 + 0.25 * Math.sin(now * 0.0032 + pool.x * 20);
      const gr = (pool.isCrown ? 46 : 26) * pulse;
      const g = ctx.createRadialGradient(pt.x, pt.y, 0, pt.x, pt.y, gr);
      g.addColorStop(0, `rgba(255, 245, 208, ${(pool.isCrown ? 0.58 : 0.42) * pulse})`);
      g.addColorStop(0.45, `rgba(248, 198, 102, ${(pool.isCrown ? 0.24 : 0.16) * pulse})`);
      g.addColorStop(1, "rgba(248, 198, 102, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, gr, 0, Math.PI * 2);
      ctx.fill();
    }

    if (state.awakened && waveRadius > 1 && state.nightReveal < 0.985) {
      const cp = normToScreen(crownCoord.x, crownCoord.y, px, py, z);
      const fade = Math.max(0, 1 - state.nightReveal);
      ctx.beginPath();
      ctx.arc(cp.x, cp.y, waveRadius * 0.86, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 232, 168, ${(fade * 0.45).toFixed(3)})`;
      ctx.lineWidth = 2.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderMeadowScene(now, dt, px, py, z) {
    if (state.pointerDown && !state.meadowCompleted && state.pointerMovedDist < 18) {
      state.sheepTargetProgress = Math.min(PATH_TOTAL + 0.14, state.sheepTargetProgress + dt * 0.28);
    }

    const prevProg = state.sheepProgress;
    state.sheepProgress += (state.sheepTargetProgress - state.sheepProgress) * 0.08;
    const isMoving = Math.abs(state.sheepProgress - prevProg) > 0.0004;

    drawZoomedImg(ctx, ASSETS.meadowClean, px, py, z);

    // Subtle painterly evening dusk wash once all 8 sheep enter the pine sanctuary
    const enterRatio = state.sheepEnteredCount / state.sheepFlock.length;
    if (enterRatio > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      const duskAlpha = enterRatio * (state.meadowCompleted ? 0.36 : 0.18);
      ctx.fillStyle = `rgba(28, 48, 66, ${duskAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, state.w, state.h);
      ctx.restore();
    }

    // Warm golden aura glowing around the snow-dusted pine tree as sheep enter
    const treePt = normToScreen(0.76, 0.22, px, py, z);
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const pulse = 0.68 + 0.32 * Math.sin(now * 0.0028);
    const auraR = (38 + enterRatio * 135) * pulse;
    const tg = ctx.createRadialGradient(treePt.x, treePt.y, 0, treePt.x, treePt.y, auraR);
    tg.addColorStop(0, `rgba(255, 245, 206, ${(0.22 + enterRatio * 0.52) * pulse})`);
    tg.addColorStop(0.5, `rgba(246, 208, 122, ${(0.08 + enterRatio * 0.24) * pulse})`);
    tg.addColorStop(1, "rgba(246, 208, 122, 0)");
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.arc(treePt.x, treePt.y, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Soft footsteps left in the meadow behind trotting sheep
    for (let i = footsteps.length - 1; i >= 0; i--) {
      const fp = footsteps[i];
      fp.life += dt;
      if (fp.life > 3.0) {
        footsteps.splice(i, 1);
        continue;
      }
      const p = normToScreen(fp.x, fp.y, px, py, z);
      const a = Math.max(0, 1 - fp.life / 3.0) * 0.22;
      ctx.fillStyle = `rgba(34, 56, 30, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw all 8 Razor-Clean Oil-Painted Sheep + Synced Multiply-Blended Diagonal Cast Shadows!
    const r = state.drawRect;
    for (const s of state.sheepFlock) {
      const d = s.baseDist + state.sheepProgress;
      const enterStart = PATH_TOTAL - 0.11;
      const enterT = Math.max(0, Math.min(1, (d - enterStart) / 0.14));

      if (enterT >= 1) {
        if (!s.entered) {
          s.entered = true;
          state.sheepEnteredCount += 1;
          window.WINTER_AUDIO.playSheepEnterTree(state.sheepEnteredCount - 1);
          spawnSparkles(0.755, 0.25, 16, 0.82);
          if (state.sheepEnteredCount >= state.sheepFlock.length && !state.meadowCompleted) {
            state.meadowCompleted = true;
            state.awakened = true;
            window.WINTER_AUDIO.playAwakenNight();
            spawnSparkles(0.76, 0.20, 44, 0.86);
            setFinaleVisible(true);
          }
        }
        continue;
      }

      const posN = sampleSheepPath(d);
      if (isMoving && Math.random() < 0.08) {
        footsteps.push({ x: posN.x, y: posN.y, life: 0 });
      }

      const bob = isMoving ? Math.abs(Math.sin(now * 0.016 + s.phase)) * 3.2 : Math.sin(now * 0.002 + s.phase) * 0.5;
      const pt = normToScreen(posN.x, posN.y, px, py, z);
      const shrink = 1 - enterT * 0.52;
      const alpha = Math.max(0, 1 - Math.pow(enterT, 1.4));

      if (s.img.complete && s.img.naturalWidth > 0) {
        const sw = s.w * r.w * z * shrink;
        const sh = s.h * r.h * z * shrink;

        // 1. Clean diagonal cast shadow aligned to the exact pine-tree sun angle (-145 deg, down-left)
        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        ctx.globalAlpha = alpha * 0.52;
        ctx.translate(pt.x - sw * 0.42, pt.y + sh * 0.34);
        ctx.rotate(-0.62); // exact diagonal sun angle matching the giant pine tree shadow!
        const sg = ctx.createRadialGradient(0, 0, sw * 0.1, 0, 0, sw * 0.82);
        sg.addColorStop(0, "rgba(18, 36, 18, 0.92)");
        sg.addColorStop(0.68, "rgba(22, 42, 20, 0.62)");
        sg.addColorStop(1, "rgba(22, 42, 20, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.ellipse(0, 0, sw * 0.78, sh * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 2. Razor-clean oil-painted sheep silhouette
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.drawImage(s.img, pt.x - sw * 0.5, pt.y - sh * 0.5 - bob, sw, sh);
        ctx.restore();
      }
    }

    // Whisper-subtle orbiting firefly near front sheep before first tap
    if (state.sheepTargetProgress < 0.01) {
      const lead = normToScreen(0.525, 0.468, px, py, z);
      const ox = Math.cos(now * 0.002) * 12;
      const oy = Math.sin(now * 0.0028) * 7;
      const p = 0.55 + 0.45 * Math.sin(now * 0.0036);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const g = ctx.createRadialGradient(lead.x + ox, lead.y + oy, 0, lead.x + ox, lead.y + oy, 26);
      g.addColorStop(0, `rgba(255, 250, 224, ${(0.75 * p).toFixed(3)})`);
      g.addColorStop(0.5, `rgba(248, 214, 134, ${(0.28 * p).toFixed(3)})`);
      g.addColorStop(1, "rgba(248, 214, 134, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lead.x + ox, lead.y + oy, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Gentle twinkling fairy dots nestled in the pine once all 8 sheep have arrived!
    if (state.meadowCompleted) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const dots = [
        [0.76, 0.14], [0.74, 0.19], [0.79, 0.18], [0.72, 0.24],
        [0.78, 0.23], [0.82, 0.25], [0.75, 0.27],
      ];
      dots.forEach(([dx, dy], i) => {
        const dp = normToScreen(dx, dy, px, py, z);
        const tw = 0.55 + 0.45 * Math.sin(now * 0.0035 + i * 1.3);
        const dg = ctx.createRadialGradient(dp.x, dp.y, 0, dp.x, dp.y, 14 * tw);
        dg.addColorStop(0, `rgba(255, 248, 214, ${(0.9 * tw).toFixed(3)})`);
        dg.addColorStop(1, "rgba(255, 216, 120, 0)");
        ctx.fillStyle = dg;
        ctx.beginPath();
        ctx.arc(dp.x, dp.y, 15, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }
  }

  function drawSnowList(list, dt, parallaxMult, intensity, time) {
    if (intensity <= 0.02) return;
    const driftBase =
      Math.sin(time * 0.00055) * 0.32 +
      state.windX * 0.36 +
      state.smoothTiltX * 1.05 * parallaxMult;
    for (const f of list) {
      f.extraVx *= 0.94;
      f.extraVy *= 0.94;
      f.x += (f.vx + driftBase + Math.sin(time * 0.0012 + f.sway) * f.swayAmp + f.extraVx) * (dt * 60);
      f.y += (f.vy + state.windY * 0.12 + f.extraVy) * (dt * 60);

      if (f.y > state.h + 10) { f.y = -8; f.x = Math.random() * state.w; }
      if (f.x < -12) f.x = state.w + 12;
      if (f.x > state.w + 12) f.x = -12;

      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 253, 248, ${(f.alpha * intensity).toFixed(3)})`;
      ctx.fill();
    }
  }

  /* ------------------------------------------------------------
     Main 60fps Loop
     ------------------------------------------------------------ */
  let lastTime = performance.now();

  function tick(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (!state.pointerDown) {
      state.dragTiltX *= 0.95;
      state.dragTiltY *= 0.95;
    }
    const tx = Math.max(-1.1, Math.min(1.1, state.tiltX + state.dragTiltX * 0.65));
    const ty = Math.max(-1.1, Math.min(1.1, state.tiltY + state.dragTiltY * 0.65));
    state.smoothTiltX += (tx - state.smoothTiltX) * 0.055;
    state.smoothTiltY += (ty - state.smoothTiltY) * 0.055;
    state.windX *= 0.94;
    state.windY *= 0.94;

    state.shakeVel = (state.shakeVel - state.shakeOffset * 0.16) * 0.86;
    state.shakeOffset += state.shakeVel;

    let fadeVeilAlpha = 0;
    if (state.transition) {
      const tr = state.transition;
      const p = Math.min(1, (now - tr.start) / tr.duration);
      if (p >= 0.48 && !tr.swapped) {
        tr.swapped = true;
        state.scene = tr.toScene;
        resetSceneState(tr.toScene);
      }
      fadeVeilAlpha = Math.sin(p * Math.PI);
      if (p >= 1) state.transition = null;
    }

    const px = -state.smoothTiltX * 14 + state.shakeOffset;
    const py = -state.smoothTiltY * 10;
    const z = state.breathZoom;

    // Lock the topmost Geometric Polaris Star cleanly to the active scene's tree spire!
    const starAnchor = SCENE_STAR_POS[state.scene];
    const sp = normToScreen(starAnchor.x, starAnchor.y, px, py, z);
    crownStarAnchor.style.left = `${sp.x.toFixed(1)}px`;
    crownStarAnchor.style.top = `${sp.y.toFixed(1)}px`;

    ctx.clearRect(0, 0, state.w, state.h);

    if (state.scene === 1) {
      renderMeadowScene(now, dt, px, py, z);
    } else if (state.scene === 2) {
      renderDayNightScene(2, ASSETS.pixelDay, ASSETS.pixelNight, PIXEL_TARGETS, { x: 0.184, y: 0.255 }, now, dt, px, py, z);
    } else if (state.scene === 3) {
      renderDayNightScene(3, ASSETS.plazaDay, ASSETS.plazaNight, PLAZA_TARGETS, { x: 0.505, y: 0.465 }, now, dt, px, py, z);
    }

    const snowIntensity = state.scene === 1 ? (state.meadowCompleted ? 0.85 : 0.3) : 0.6 + state.nightReveal * 0.5;
    drawSnowList(snowFar, dt, 0.45, snowIntensity, now);
    drawSnowList(snowMid, dt, 1.0, snowIntensity, now);

    // Flying Golden Light-Wisps (Scenes 02 & 03)
    for (let i = wisps.length - 1; i >= 0; i--) {
      const w = wisps[i];
      w.t += dt / w.duration;
      const end = normToScreen(w.tx, w.ty, px, py, z);

      if (w.t >= 1) {
        state.landedPools.push({
          x: w.tx,
          y: w.ty,
          r: w.target.r,
          bornAt: now,
          isCrown: Boolean(w.target.isCrown),
        });
        window.WINTER_AUDIO.playWispLand(w.stepIndex);
        spawnSparkles(w.tx, w.ty, w.target.isCrown ? 40 : 12, 0.78);

        if (w.target.isCrown && !state.awakened) {
          state.awakened = true;
          state.awakenStart = now;
          window.WINTER_AUDIO.playAwakenNight();
          setFinaleVisible(true);
          if (state.scene === 2) {
            setAmbientBg("img/acts/act2_night.jpg");
            scheduleAmbientPeek(now);
          } else if (state.scene === 3) {
            setAmbientBg("img/acts/act3_night.jpg");
          }
        }
        wisps.splice(i, 1);
        continue;
      }

      const u = w.t < 0.5 ? 2 * w.t * w.t : 1 - Math.pow(-2 * w.t + 2, 2) / 2;
      const inv = 1 - u;
      const wobble = Math.sin(w.t * Math.PI * 3) * (1 - w.t) * 13;
      w.x = inv * inv * w.sx + 2 * inv * u * w.cx + u * u * end.x + wobble;
      w.y = inv * inv * w.sy + 2 * inv * u * w.cy + u * u * end.y;
      w.trail.push({ x: w.x, y: w.y });
      if (w.trail.length > 22) w.trail.shift();

      ctx.save();
      ctx.globalCompositeOperation = "screen";
      for (let k = 1; k < w.trail.length; k++) {
        const ratio = k / w.trail.length;
        ctx.beginPath();
        ctx.moveTo(w.trail[k - 1].x, w.trail[k - 1].y);
        ctx.lineTo(w.trail[k].x, w.trail[k].y);
        ctx.strokeStyle = `rgba(255, 232, 162, ${(ratio * 0.76).toFixed(3)})`;
        ctx.lineWidth = ratio * 4.2;
        ctx.lineCap = "round";
        ctx.stroke();
      }
      const hg = ctx.createRadialGradient(w.x, w.y, 0, w.x, w.y, 17);
      hg.addColorStop(0, "rgba(255, 252, 234, 1)");
      hg.addColorStop(0.35, "rgba(255, 214, 118, 0.8)");
      hg.addColorStop(1, "rgba(255, 214, 118, 0)");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(w.x, w.y, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life += 1;
      p.vy += p.gravity;
      p.x += p.vx + state.windX * 0.1 + Math.sin(now * 0.004 + i) * 0.24;
      p.y += p.vy;
      p.vx *= 0.985;
      const t = 1 - p.life / p.maxLife;
      if (t <= 0) { particles.splice(i, 1); continue; }
      ctx.save();
      if (p.golden) ctx.globalCompositeOperation = "screen";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * Math.min(1, t * 1.7), 0, Math.PI * 2);
      ctx.fillStyle = p.golden
        ? `rgba(255, 226, 144, ${(t * 0.9).toFixed(3)})`
        : `rgba(255, 253, 248, ${(t * 0.82).toFixed(3)})`;
      ctx.fill();
      ctx.restore();
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.r += 1.55;
      rp.alpha *= 0.92;
      if (rp.alpha < 0.015) { ripples.splice(i, 1); continue; }
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 238, 186, ${rp.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.restore();
    }

    drawSnowList(snowNear, dt, 1.9, snowIntensity, now);

    if (fadeVeilAlpha > 0.005) {
      ctx.fillStyle = `rgba(18, 26, 40, ${(fadeVeilAlpha * 0.85).toFixed(3)})`;
      ctx.fillRect(0, 0, state.w, state.h);
    }

    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------
     Boot — Start on Scene 01 (Pixel Winter Stream)
     ------------------------------------------------------------ */
  resize();
  window.addEventListener("resize", resize);
  switchScene(1, true);
  requestAnimationFrame(tick);
})();

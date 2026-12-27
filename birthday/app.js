/* ============================================================
   12·28 Traveler's Ruins — Story RPG × Native Turtle Bridge × Firefly Nectar Cake
   Mobile-First 9:16 Canvas Engine:
     - Black-haired young Japanese heroine with terracotta scarf
     - Native Midjourney broken bridge + swimming river turtle -> feeds leaf ->
       pixel-locked seamless cross-dissolve to native Midjourney giant turtle bridge!
     - North ruins: collect Cooking Pot + Strawberries + Sweet Firefly Nectar (no Moon button!)
     - Overhead glowing item-get pop-up bubbles + warm Japanese story lines + item pouch
     - Sanctuary finale: automatic twilight -> starry night as 1,350 fireflies slowly
       gather into interactive 3D Point-Cloud (Cake <-> 12 · 28 <-> HAKU)!
   ============================================================ */

(function () {
  const canvas = document.getElementById("scene-canvas");
  const ctx = canvas.getContext("2d", { alpha: false });
  const stageEl = document.getElementById("stage");
  const ambientA = document.getElementById("ambient-a");
  const ambientB = document.getElementById("ambient-b");
  const morphBtn = document.getElementById("morph-mark");
  const replayBtn = document.getElementById("replay-mark");
  const soundBtn = document.getElementById("sound-mark");
  const storyToast = document.getElementById("story-toast");
  const storyText = document.getElementById("story-text");
  const storyIconImg = document.getElementById("story-icon-img");
  const itemPouch = document.getElementById("item-pouch");

  const IS_UNSIGNED = document.body.dataset.nosign === "true";
  const ART_W = 1080;
  const ART_H = 1920;

  const IMAGE_URLS = {
    ruinsDay: "img/ruins_broken_clean.jpg",
    ruinsNight: "img/ruins_night.jpg",
    down: "img/heroine_down.png",
    up: "img/heroine_up.png",
    left: "img/heroine_left.png",
    right: "img/heroine_right.png",
    turtle: "img/turtle.png",
    leaf: "img/item_leaf.png",
    pot: "img/item_pot.png",
    berry: "img/item_berry.png",
    nectar: "img/item_nectar.png",
  };

  // Walkable RPG Waypoint Graph matching ruins_day / ruins_broken_turtle_wait / ruins_turtle_bridge
  const NODES = {
    start:      { x: 0.575, y: 0.900, zone: "south" },
    southMid:   { x: 0.625, y: 0.815, zone: "south" },
    fork:       { x: 0.575, y: 0.725, zone: "south" },
    rightPath:  { x: 0.700, y: 0.700, zone: "south" },
    leafSpot:   { x: 0.790, y: 0.665, zone: "south" },
    leftPath:   { x: 0.435, y: 0.690, zone: "south" },
    bridgeS:    { x: 0.345, y: 0.630, zone: "south" },
    bridgeM1:   { x: 0.430, y: 0.545, zone: "bridge" },
    bridgeM2:   { x: 0.495, y: 0.490, zone: "bridge" },
    bridgeN:    { x: 0.585, y: 0.435, zone: "north" },
    northHub:   { x: 0.545, y: 0.375, zone: "north" },
    potSpot:    { x: 0.755, y: 0.365, zone: "north" },
    berrySpot:  { x: 0.315, y: 0.355, zone: "north" },
    nectarSpot: { x: 0.505, y: 0.318, zone: "north" },
    sanctuary:  { x: 0.508, y: 0.228, zone: "sanctuary" },
    sancLeft:   { x: 0.375, y: 0.235, zone: "sanctuary" },
    sancRight:  { x: 0.640, y: 0.235, zone: "sanctuary" },
  };

  const EDGES = [
    ["start", "southMid"],
    ["southMid", "fork"],
    ["fork", "rightPath"],
    ["rightPath", "leafSpot"],
    ["fork", "leftPath"],
    ["leftPath", "bridgeS"],
    ["bridgeS", "bridgeM1"],
    ["bridgeM1", "bridgeM2"],
    ["bridgeM2", "bridgeN"],
    ["bridgeN", "northHub"],
    ["northHub", "potSpot"],
    ["bridgeN", "potSpot"],
    ["northHub", "berrySpot"],
    ["northHub", "nectarSpot"],
    ["potSpot", "nectarSpot"],
    ["berrySpot", "nectarSpot"],
    ["nectarSpot", "sanctuary"],
    ["sanctuary", "sancLeft"],
    ["sanctuary", "sancRight"],
  ];

  const ADJ = {};
  Object.keys(NODES).forEach((k) => (ADJ[k] = []));
  EDGES.forEach(([a, b]) => {
    const d = Math.hypot(NODES[a].x - NODES[b].x, NODES[a].y - NODES[b].y);
    ADJ[a].push({ id: b, w: d });
    ADJ[b].push({ id: a, w: d });
  });

  // World Item Collectibles (all clearly visible & intuitive!)
  const WORLD_ITEMS = {
    leaf:   { id: "leaf",   node: "leafSpot",   x: 0.795, y: 0.658, collected: false, label: "新鮮な葉っぱを見つけた！" },
    pot:    { id: "pot",    node: "potSpot",    x: 0.758, y: 0.362, collected: false, label: "ちいさなおなべを見つけた！" },
    berry:  { id: "berry",  node: "berrySpot",  x: 0.315, y: 0.352, collected: false, label: "ケーキの材料（いちご）を見つけた！" },
    nectar: { id: "nectar", node: "nectarSpot", x: 0.505, y: 0.314, collected: false, label: "ホタルが好きな「あまい花の蜜」を見つけた！" },
  };

  // Beloved original mossy-blossom Sea Turtle swimming path (right pool -> broken bridge gap!)
  const TURTLE_WAIT_POS = { x: 0.715, y: 0.555, angle: -0.18 };
  const TURTLE_BRIDGE_POS = { x: 0.458, y: 0.518, angle: -0.56 };
  const SANCTUARY_POS = { x: 0.508, y: 0.228 };

  const imgs = {};
  let imagesReady = false;
  let activeAmbient = "a";
  let toastTimer = null;
  let followToastTimer = null;

  let W = 0;
  let H = 0;
  let DPR = 1;
  let coverRect = { x: 0, y: 0, w: 0, h: 0 };

  const state = {
    t: 0,
    nightMix: 0, // Naturally eases to 1.0 when cooking the firefly cake at the sanctuary!

    // Story Progression
    hasLeaf: false,
    turtleReady: false,
    turtleSwimAnim: 0, // 0 = swimming peacefully on right, 1 = swam into broken bridge gap!
    turtleX: TURTLE_WAIT_POS.x,
    turtleY: TURTLE_WAIT_POS.y,
    turtleAngle: TURTLE_WAIT_POS.angle,
    turtleBounce: 0,
    sawBrokenMsg: false,

    hasPot: false,
    hasBerry: false,
    hasNectar: false,
    sanctuaryOpen: false,
    sanctuaryAnim: 0,
    finale: false,
    finaleAnim: 0, // Slow dreamy 3.5s firefly gathering!

    // Heroine RPG Avatar
    px: NODES.start.x,
    py: NODES.start.y,
    currentNode: "start",
    dir: "up",
    pathQueue: [],
    walkPhase: 0,
    stepSoundAccum: 0,
    stepIndex: 0,
    hopAnim: 0,
    questionTimer: 0,
    hintLeafTimer: 0,

    // Overhead glowing item-get bubble & flying leaf animation
    overheadBubble: null,
    flyingItem: null,

    // Tap ripple feedback
    tapRipple: { active: false, x: 0, y: 0, t: 0 },

    // Parallax
    parX: 0,
    parY: 0,
    parTargetX: 0,
    parTargetY: 0,

    // 3D Interactive Point-Cloud Sculpture (Cake <-> 12·28 <-> HAKU)
    morphShapes: IS_UNSIGNED ? ["cake", "date"] : ["cake", "date", "haku"],
    morphIndex: 0,
    cloudRotY: 0,
    cloudRotVel: 0.28,
    cloudTiltX: 0.22,
    pointerActive: false,
    pointerX: 0.5,
    pointerY: 0.5,
    pointerDown: false,
    pointerId: null,
    downPx: 0,
    downPy: 0,
    lastPx: 0,
    lastPy: 0,
    draggingCloud: false,
    lastSwirlSound: 0,
  };

  // Visual Particles
  const dustPuffs = [];
  const sparkles = [];
  const waterSplashes = [];
  const fireflies = [];
  const followerFireflies = [];

  // 1,350-dot 3D Point-Cloud Firefly Sculpture
  const PARTICLE_COUNT = 1350;
  const cloudParticles = [];
  let shapeTargets = null;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function setAmbientBackdrop(url) {
    const nextEl = activeAmbient === "a" ? ambientB : ambientA;
    const prevEl = activeAmbient === "a" ? ambientA : ambientB;
    nextEl.style.backgroundImage = `url("${url}")`;
    nextEl.classList.add("is-active");
    prevEl.classList.remove("is-active");
    activeAmbient = activeAmbient === "a" ? "b" : "a";
  }

  // ---------- Story Bubble & Item Pouch UI ----------
  function showStoryToast(text, itemKey = null, durationMs = 4200) {
    if (!storyToast || !storyText) return;
    if (toastTimer) clearTimeout(toastTimer);

    storyText.textContent = text;
    if (itemKey && IMAGE_URLS[itemKey]) {
      storyIconImg.src = IMAGE_URLS[itemKey];
      storyToast.classList.add("has-icon");
    } else {
      storyToast.classList.remove("has-icon");
    }
    storyToast.classList.remove("is-visible");
    void storyToast.offsetWidth;
    storyToast.classList.add("is-visible");

    toastTimer = setTimeout(() => {
      storyToast.classList.remove("is-visible");
    }, durationMs);
  }

  function renderPouch() {
    if (!itemPouch) return;
    itemPouch.innerHTML = "";
    const held = [];
    if (state.hasLeaf && !state.turtleReady) held.push("leaf");
    if (state.hasPot) held.push("pot");
    if (state.hasBerry) held.push("berry");
    if (state.hasNectar) held.push("nectar");

    held.forEach((id) => {
      const slot = document.createElement("div");
      slot.className = "pouch-slot";
      const im = document.createElement("img");
      im.src = IMAGE_URLS[id];
      im.alt = id;
      slot.appendChild(im);
      itemPouch.appendChild(slot);
    });
  }

  function syncUI() {
    document.body.dataset.time = state.finale ? "night" : "day";
    document.body.dataset.finale = state.finale ? "true" : "false";
    document.body.dataset.morph = state.morphShapes[state.morphIndex];
    renderPouch();
  }

  function updateCoverRect() {
    const rect = stageEl.getBoundingClientRect();
    W = Math.max(1, rect.width);
    H = Math.max(1, rect.height);
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);

    const scale = Math.max(W / ART_W, H / ART_H) * 1.04;
    const dw = ART_W * scale;
    const dh = ART_H * scale;
    coverRect = {
      x: (W - dw) * 0.5,
      y: (H - dh) * 0.5,
      w: dw,
      h: dh,
    };
  }

  function normToScreen(nx, ny, parScale = 1) {
    return {
      x: coverRect.x + nx * coverRect.w + state.parX * parScale,
      y: coverRect.y + ny * coverRect.h + state.parY * parScale,
    };
  }

  function screenToNorm(sx, sy) {
    return {
      x: (sx - coverRect.x - state.parX) / coverRect.w,
      y: (sy - coverRect.y - state.parY) / coverRect.h,
    };
  }

  // ---------- 3D Point-Cloud Sculpture Generator (Cake / 12·28 / HAKU) ----------
  function sampleTextTo3DPoints(textStr, fontStr, scaleFactor = 1.25) {
    const c = document.createElement("canvas");
    c.width = 400;
    c.height = 150;
    const tc = c.getContext("2d");
    tc.fillStyle = "#000";
    tc.fillRect(0, 0, 400, 150);
    tc.fillStyle = "#fff";
    tc.font = fontStr;
    tc.textAlign = "center";
    tc.textBaseline = "middle";
    tc.fillText(textStr, 200, 78);
    const data = tc.getImageData(0, 0, 400, 150).data;
    const lit = [];
    for (let y = 0; y < 150; y += 2) {
      for (let x = 0; x < 400; x += 2) {
        if (data[(y * 400 + x) * 4] > 105) {
          lit.push({
            x: ((x - 200) / 155) * scaleFactor,
            y: ((y - 78) / 155) * scaleFactor,
          });
        }
      }
    }
    const pts = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      if (i < PARTICLE_COUNT * 0.74 && lit.length > 0) {
        const lp = lit[Math.floor(Math.random() * lit.length)];
        pts.push({
          x: lp.x + (Math.random() - 0.5) * 0.022,
          y: lp.y + (Math.random() - 0.5) * 0.022,
          z: (Math.random() - 0.5) * 0.2,
          col: Math.random() < 0.28 ? "#eb8f56" : Math.random() < 0.65 ? "#f6cb78" : "#fffaf0",
          sz: 1.65 + Math.random() * 0.9,
          role: "body",
        });
      } else {
        const ang = Math.random() * Math.PI * 2;
        const rad = 1.28 + (Math.random() - 0.5) * 0.28;
        pts.push({
          x: Math.cos(ang) * rad,
          y: Math.sin(ang) * rad * 0.72,
          z: Math.sin(ang * 2) * 0.45,
          col: Math.random() < 0.45 ? "#7be8dc" : "#ffe7a8",
          sz: 1.25 + Math.random() * 1.05,
          role: "orbit",
        });
      }
    }
    return pts;
  }

  function buildSculptureShapes() {
    const cakePts = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      let x = 0, y = 0, z = 0, col = "#fff4d2", sz = 1.6, role = "body";
      const u = i / PARTICLE_COUNT;
      if (u < 0.36) {
        const ang = Math.random() * Math.PI * 2;
        const ring = Math.random() < 0.78 ? 0.96 + Math.random() * 0.08 : Math.sqrt(Math.random()) * 0.96;
        const h = 0.24 + Math.random() * 0.54;
        x = Math.cos(ang) * ring;
        z = Math.sin(ang) * ring;
        y = h;
        col = h < 0.34 ? "#fff9e8" : Math.random() < 0.25 ? "#f5c97a" : "#fae7c2";
        sz = 1.5 + Math.random() * 1.1;
      } else if (u < 0.62) {
        const ang = Math.random() * Math.PI * 2;
        const ring = Math.random() < 0.76 ? 0.65 + Math.random() * 0.06 : Math.sqrt(Math.random()) * 0.65;
        const h = -0.22 + Math.random() * 0.46;
        x = Math.cos(ang) * ring;
        z = Math.sin(ang) * ring;
        y = h;
        col = h < -0.14 ? "#fffdf5" : Math.random() < 0.24 ? "#eb8f56" : "#fff1d0";
        sz = 1.45 + Math.random() * 1.05;
      } else if (u < 0.71) {
        const tierTop = Math.random() < 0.55;
        const count = tierTop ? 8 : 12;
        const k = Math.floor(Math.random() * count);
        const ang = (k / count) * Math.PI * 2;
        const rad = tierTop ? 0.53 : 0.86;
        x = Math.cos(ang) * rad + (Math.random() - 0.5) * 0.11;
        z = Math.sin(ang) * rad + (Math.random() - 0.5) * 0.11;
        y = (tierTop ? -0.26 : 0.20) + (Math.random() - 0.5) * 0.09;
        col = Math.random() < 0.75 ? "#ff7d74" : "#eb8f56";
        sz = 1.85 + Math.random() * 1.0;
      } else if (u < 0.82) {
        const cIdx = i % 5;
        const cAng = (cIdx / 5) * Math.PI * 2 + 0.3;
        const cRad = cIdx === 0 ? 0.0 : 0.30;
        const cx = Math.cos(cAng) * cRad;
        const cz = Math.sin(cAng) * cRad;
        const isFlame = Math.random() < 0.44;
        if (!isFlame) {
          x = cx + (Math.random() - 0.5) * 0.045;
          z = cz + (Math.random() - 0.5) * 0.045;
          y = -0.22 - Math.random() * 0.42;
          col = "#fff7e2";
          sz = 1.5;
        } else {
          const fy = Math.random();
          const fRad = (1 - fy) * 0.075 * Math.sin(fy * Math.PI);
          const fa = Math.random() * Math.PI * 2;
          x = cx + Math.cos(fa) * fRad;
          z = cz + Math.sin(fa) * fRad;
          y = -0.66 - fy * 0.26;
          col = fy < 0.45 ? "#fffef2" : Math.random() < 0.5 ? "#ffd166" : "#ff8a4c";
          sz = 1.95 + Math.random() * 1.2;
          role = "flame";
        }
      } else {
        const ang = Math.random() * Math.PI * 2;
        const rad = 1.15 + Math.random() * 0.58;
        const tilt = (Math.random() - 0.5) * 0.65;
        x = Math.cos(ang) * rad;
        z = Math.sin(ang) * rad;
        y = tilt + Math.sin(ang * 2) * 0.16;
        col = Math.random() < 0.35 ? "#7be8dc" : Math.random() < 0.65 ? "#f6cb78" : "#fff8e6";
        sz = 1.15 + Math.random() * 1.2;
        role = "orbit";
      }
      cakePts.push({ x, y, z, col, sz, role });
    }

    const datePts = sampleTextTo3DPoints("12 · 28", "400 84px 'Cormorant Garamond', Georgia, serif", 1.32);
    const hakuPts = sampleTextTo3DPoints("HAKU", "400 94px 'Cormorant Garamond', Georgia, serif", 1.34);
    return { cake: cakePts, date: datePts, haku: hakuPts };
  }

  function initCloudParticles() {
    shapeTargets = buildSculptureShapes();
    cloudParticles.length = 0;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      // Safe 3D starting radius so perspective (3.8 + z) NEVER goes <= 0!
      const ang = Math.random() * Math.PI * 2;
      const r = 1.25 + Math.random() * 1.15;
      cloudParticles.push({
        x: Math.cos(ang) * r,
        y: (Math.random() - 0.35) * 2.2,
        z: Math.sin(ang) * r,
        vx: 0,
        vy: 0,
        vz: 0,
        phase: Math.random() * Math.PI * 2,
        delay: Math.random() * 0.42,
      });
    }
  }

  // ---------- Pathfinding ----------
  function isNodeUnlocked(nodeId) {
    const z = NODES[nodeId].zone;
    if (z === "south") return true;
    if (z === "bridge" || z === "north") return state.turtleReady;
    if (z === "sanctuary") return state.sanctuaryOpen;
    return false;
  }

  function findShortestPath(startId, goalId) {
    if (startId === goalId) return [goalId];
    const dist = {};
    const prev = {};
    const visited = new Set();
    Object.keys(NODES).forEach((k) => (dist[k] = Infinity));
    dist[startId] = 0;

    while (true) {
      let u = null;
      let best = Infinity;
      for (const k of Object.keys(NODES)) {
        if (!visited.has(k) && dist[k] < best) {
          best = dist[k];
          u = k;
        }
      }
      if (!u || u === goalId) break;
      visited.add(u);
      for (const edge of ADJ[u]) {
        if (!isNodeUnlocked(edge.id)) continue;
        const alt = dist[u] + edge.w;
        if (alt < dist[edge.id]) {
          dist[edge.id] = alt;
          prev[edge.id] = u;
        }
      }
    }

    if (dist[goalId] === Infinity) return null;
    const path = [];
    let cur = goalId;
    while (cur) {
      path.unshift(cur);
      cur = prev[cur];
    }
    return path;
  }

  function findNearestNode(nx, ny, allowLocked = true) {
    let bestId = "start";
    let bestD = Infinity;
    for (const [id, pt] of Object.entries(NODES)) {
      if (!allowLocked && !isNodeUnlocked(id)) continue;
      const d = Math.hypot(nx - pt.x, ny - pt.y);
      if (d < bestD) {
        bestD = d;
        bestId = id;
      }
    }
    return { id: bestId, dist: bestD };
  }

  // ---------- FX Spawners ----------
  function spawnSparkles(nx, ny, count = 14, palette = null) {
    const cols = palette || ["#fff9e2", "#f6cb78", "#7be8dc", "#eb8f56"];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.02 + Math.random() * 0.09;
      sparkles.push({
        x: nx + (Math.random() - 0.5) * 0.015,
        y: ny + (Math.random() - 0.5) * 0.012,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.025,
        size: 1.5 + Math.random() * 2.8,
        life: 0,
        maxLife: 0.7 + Math.random() * 0.9,
        color: cols[Math.floor(Math.random() * cols.length)],
      });
    }
  }

  function spawnDust(nx, ny) {
    dustPuffs.push({
      x: nx + (Math.random() - 0.5) * 0.012,
      y: ny + 0.008,
      vx: (Math.random() - 0.5) * 0.014,
      vy: -0.01 - Math.random() * 0.014,
      r: 2.4 + Math.random() * 2.8,
      life: 0,
      maxLife: 0.55,
    });
  }

  function spawnWaterSplashes(cx = 0.52, cy = 0.53, count = 28) {
    for (let i = 0; i < count; i++) {
      waterSplashes.push({
        x: cx + (Math.random() - 0.5) * 0.14,
        y: cy + (Math.random() - 0.5) * 0.07,
        vx: (Math.random() - 0.5) * 0.08,
        vy: -0.05 - Math.random() * 0.11,
        r: 2 + Math.random() * 3.4,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.45,
      });
    }
  }

  function initFireflies() {
    fireflies.length = 0;
    for (let i = 0; i < 42; i++) {
      fireflies.push({
        x: Math.random(),
        y: 0.06 + Math.random() * 0.88,
        vx: (Math.random() - 0.5) * 0.012,
        vy: -0.007 - Math.random() * 0.012,
        r: 1.4 + Math.random() * 2.6,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 1.9,
      });
    }
  }

  function spawnFollowerFireflies() {
    followerFireflies.length = 0;
    for (let i = 0; i < 24; i++) {
      const ang = Math.random() * Math.PI * 2;
      followerFireflies.push({
        x: Math.random() < 0.5 ? 0.12 + Math.random() * 0.25 : 0.65 + Math.random() * 0.25,
        y: 0.35 + Math.random() * 0.25,
        orbitAng: ang,
        orbitR: 0.045 + Math.random() * 0.065,
        orbitSpd: 0.9 + Math.random() * 1.2,
        r: 1.8 + Math.random() * 2.4,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  // ---------- Story & Item Events ----------
  function triggerItemPickup(itemKey) {
    const item = WORLD_ITEMS[itemKey];
    if (!item || item.collected) return;
    item.collected = true;
    state.hopAnim = 0.95;
    state.overheadBubble = { itemId: itemKey, t: 0, dur: 2.35 };

    if (itemKey === "leaf") state.hasLeaf = true;
    if (itemKey === "pot") state.hasPot = true;
    if (itemKey === "berry") state.hasBerry = true;
    if (itemKey === "nectar") {
      state.hasNectar = true;
      spawnFollowerFireflies();
    }

    spawnSparkles(item.x, item.y - 0.02, 24, ["#fff9e2", "#f6cb78", "#7be8dc", "#eb8f56"]);
    window.RUINS_AUDIO && window.RUINS_AUDIO.playItemGet();
    showStoryToast(item.label, itemKey, 4200);

    // Check if all 3 cake & firefly items are gathered!
    if (state.hasPot && state.hasBerry && state.hasNectar && !state.sanctuaryOpen) {
      state.sanctuaryOpen = true;
      if (followToastTimer) clearTimeout(followToastTimer);
      followToastTimer = setTimeout(() => {
        window.RUINS_AUDIO && window.RUINS_AUDIO.playSanctuaryOpen();
        spawnSparkles(SANCTUARY_POS.x, SANCTUARY_POS.y, 34, ["#fff8e2", "#f6cb78", "#7be8dc"]);
        showStoryToast("材料がそろった！上の広場でケーキを作ろう！", null, 4600);
      }, 2200);
    } else if (itemKey === "nectar") {
      if (followToastTimer) clearTimeout(followToastTimer);
      followToastTimer = setTimeout(() => {
        if (!state.finale) {
          showStoryToast("これがあれば、ホタルたちを呼べるかも！", "nectar", 3800);
        }
      }, 2400);
    }

    syncUI();
  }

  function feedTurtle() {
    if (state.turtleReady || !state.hasLeaf) return;
    state.turtleReady = true;
    state.hopAnim = 1.0;
    state.flyingItem = {
      itemId: "leaf",
      x0: state.px,
      y0: state.py - 0.04,
      x1: state.turtleX,
      y1: state.turtleY,
      t: 0,
      dur: 0.62,
    };
    window.RUINS_AUDIO && window.RUINS_AUDIO.playTurtleHappy();
    spawnWaterSplashes(state.turtleX, state.turtleY, 24);
    setTimeout(() => {
      spawnWaterSplashes(TURTLE_BRIDGE_POS.x, TURTLE_BRIDGE_POS.y, 30);
      spawnSparkles(TURTLE_BRIDGE_POS.x, TURTLE_BRIDGE_POS.y, 26, ["#7be8dc", "#fff8e2", "#f6cb78"]);
    }, 850);
    showStoryToast("カメさんが喜んで、橋になってくれた！", "turtle", 4600);
    syncUI();
  }

  function triggerFinale() {
    if (state.finale) return;
    state.finale = true;
    state.hopAnim = 1.2;
    syncUI();
    setAmbientBackdrop(IMAGE_URLS.ruinsNight);
    window.RUINS_AUDIO && window.RUINS_AUDIO.playHappyBirthdayFinale();
    spawnSparkles(SANCTUARY_POS.x, SANCTUARY_POS.y, 44, ["#fff8e2", "#f6cb78", "#eb8f56", "#7be8dc"]);
    showStoryToast("あまい香りに包まれて、ホタルたちが集まってきたよ！", "nectar", 5200);
  }

  function cycleMorphShape() {
    state.morphIndex = (state.morphIndex + 1) % state.morphShapes.length;
    syncUI();
    window.RUINS_AUDIO && window.RUINS_AUDIO.playMorph();
    cloudParticles.forEach((p) => {
      const ang = Math.atan2(p.z, p.x);
      p.vx += Math.cos(ang) * (0.7 + Math.random() * 1.2);
      p.vy += (Math.random() - 0.5) * 1.3;
      p.vz += Math.sin(ang) * (0.7 + Math.random() * 1.2);
    });
  }

  function resetAdventure() {
    if (toastTimer) clearTimeout(toastTimer);
    if (followToastTimer) clearTimeout(followToastTimer);
    storyToast && storyToast.classList.remove("is-visible");

    state.nightMix = 0;
    state.hasLeaf = false;
    state.turtleReady = false;
    state.turtleSwimAnim = 0;
    state.turtleX = TURTLE_WAIT_POS.x;
    state.turtleY = TURTLE_WAIT_POS.y;
    state.turtleAngle = TURTLE_WAIT_POS.angle;
    state.turtleBounce = 0;
    state.sawBrokenMsg = false;
    state.hasPot = false;
    state.hasBerry = false;
    state.hasNectar = false;
    state.sanctuaryOpen = false;
    state.sanctuaryAnim = 0;
    state.finale = false;
    state.finaleAnim = 0;
    state.px = NODES.start.x;
    state.py = NODES.start.y;
    state.currentNode = "start";
    state.dir = "up";
    state.pathQueue = [];
    state.hopAnim = 0;
    state.questionTimer = 0;
    state.hintLeafTimer = 0;
    state.overheadBubble = null;
    state.flyingItem = null;
    state.morphIndex = 0;

    Object.values(WORLD_ITEMS).forEach((it) => (it.collected = false));
    sparkles.length = 0;
    dustPuffs.length = 0;
    waterSplashes.length = 0;
    followerFireflies.length = 0;
    initCloudParticles();
    syncUI();
    setAmbientBackdrop(IMAGE_URLS.ruinsDay);
    window.RUINS_AUDIO && window.RUINS_AUDIO.playTimeSwitch(false);
  }

  // ---------- Tap & Drag Controls ----------
  function handleMapTap(nx, ny) {
    // 1. In Finale, tapping the floating 3D Point-Cloud Sculpture morphs Cake <-> 12·28 <-> HAKU!
    if (state.finale && Math.hypot(nx - 0.50, ny - 0.455) < 0.21) {
      cycleMorphShape();
      return;
    }

    // 2. Tapping directly on the swimming sea turtle in the stream!
    if (!state.turtleReady && Math.hypot(nx - state.turtleX, ny - state.turtleY) < 0.105) {
      const path = findShortestPath(state.currentNode, "bridgeS");
      if (path) {
        state.pathQueue = path.slice(1);
        state.pathQueue.push(state.hasLeaf ? "__FEED_TURTLE__" : "__TALK_TURTLE__");
      }
      state.tapRipple = { active: true, x: state.turtleX, y: state.turtleY, t: 0 };
      window.RUINS_AUDIO && window.RUINS_AUDIO.playTargetTap();
      return;
    }

    const targetAny = findNearestNode(nx, ny, true);
    const targetUnlocked = findNearestNode(nx, ny, false);

    state.tapRipple = { active: true, x: nx, y: ny, t: 0 };
    window.RUINS_AUDIO && window.RUINS_AUDIO.playTargetTap();

    // Tapped across broken bridge BEFORE turtle becomes the bridge
    if (!state.turtleReady && (NODES[targetAny.id].zone === "bridge" || NODES[targetAny.id].zone === "north" || NODES[targetAny.id].zone === "sanctuary")) {
      const path = findShortestPath(state.currentNode, "bridgeS");
      if (path) {
        state.pathQueue = path.slice(1);
        state.pathQueue.push(state.hasLeaf ? "__FEED_TURTLE__" : "__BLOCKED_BRIDGE__");
      }
      return;
    }

    // Tapped Sanctuary BEFORE collecting all 3 items
    if (state.turtleReady && !state.sanctuaryOpen && NODES[targetAny.id].zone === "sanctuary") {
      const path = findShortestPath(state.currentNode, "nectarSpot");
      if (path) {
        state.pathQueue = path.slice(1);
        state.pathQueue.push("__BLOCKED_SANCTUARY__");
      }
      return;
    }

    const destId = targetUnlocked.id;
    const path = findShortestPath(state.currentNode, destId);
    if (path && path.length > 1) {
      state.pathQueue = path.slice(1);
    } else if (destId === state.currentNode) {
      onArriveAtNode(destId);
    }
  }

  function onArriveAtNode(nodeId) {
    if (nodeId === "leafSpot" && !WORLD_ITEMS.leaf.collected) {
      triggerItemPickup("leaf");
    } else if (nodeId === "bridgeS" && state.hasLeaf && !state.turtleReady) {
      feedTurtle();
    } else if (nodeId === "bridgeM1" || nodeId === "bridgeM2") {
      state.turtleBounce = 1.0;
    } else if (nodeId === "potSpot" && !WORLD_ITEMS.pot.collected) {
      triggerItemPickup("pot");
    } else if (nodeId === "berrySpot" && !WORLD_ITEMS.berry.collected) {
      triggerItemPickup("berry");
    } else if (nodeId === "nectarSpot" && !WORLD_ITEMS.nectar.collected) {
      triggerItemPickup("nectar");
    } else if (nodeId === "sanctuary" && state.sanctuaryOpen && !state.finale) {
      triggerFinale();
    }
  }

  // Pointer listeners
  canvas.addEventListener("pointerdown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const n = screenToNorm(px, py);

    state.pointerDown = true;
    state.pointerActive = true;
    state.pointerId = e.pointerId;
    state.downPx = px;
    state.downPy = py;
    state.lastPx = px;
    state.lastPy = py;
    state.pointerX = n.x;
    state.pointerY = n.y;
    state.draggingCloud = false;

    canvas.setPointerCapture && canvas.setPointerCapture(e.pointerId);
  });

  canvas.addEventListener("pointermove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const n = screenToNorm(px, py);

    state.pointerActive = true;
    state.pointerX = n.x;
    state.pointerY = n.y;
    state.parTargetX = clamp(((px / W) - 0.5) * -12, -12, 12);
    state.parTargetY = clamp(((py / H) - 0.5) * -9, -9, 9);

    if (state.finale) {
      const distCloud = Math.hypot(n.x - 0.5, n.y - 0.455);
      if (distCloud < 0.28) {
        const now = performance.now();
        const moveSpd = Math.hypot(px - state.lastPx, py - state.lastPy);
        if (moveSpd > 6 && now - state.lastSwirlSound > 160) {
          state.lastSwirlSound = now;
          window.RUINS_AUDIO && window.RUINS_AUDIO.playParticleSwirl();
        }
      }
    }

    if (state.pointerDown && e.pointerId === state.pointerId) {
      const dx = px - state.lastPx;
      const moveTotal = Math.hypot(px - state.downPx, py - state.downPy);
      if (state.finale && moveTotal > 12) {
        state.draggingCloud = true;
        state.cloudRotVel = clamp(dx * 0.045, -3.5, 3.5);
        state.cloudRotY += dx * 0.0085;
      }
    }

    state.lastPx = px;
    state.lastPy = py;
  });

  function onPointerUp(e) {
    if (!state.pointerDown || (e.pointerId !== undefined && e.pointerId !== state.pointerId)) return;
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    const moveTotal = Math.hypot(px - state.downPx, py - state.downPy);
    const n = screenToNorm(px, py);

    if (moveTotal < 18 && !state.draggingCloud) {
      handleMapTap(n.x, n.y);
    }

    state.pointerDown = false;
    state.pointerId = null;
    state.draggingCloud = false;
  }

  canvas.addEventListener("pointerup", onPointerUp);
  canvas.addEventListener("pointercancel", onPointerUp);
  canvas.addEventListener("pointerleave", () => {
    state.pointerActive = false;
  });

  // Mobile tilt & shake
  let lastShake = 0;
  if (window.DeviceOrientationEvent) {
    window.addEventListener(
      "deviceorientation",
      (e) => {
        if (e.gamma == null || e.beta == null) return;
        state.parTargetX = clamp((e.gamma / 32) * 12, -12, 12);
        state.parTargetY = clamp(((e.beta - 45) / 36) * 9, -9, 9);
      },
      { passive: true }
    );
  }
  if (window.DeviceMotionEvent) {
    window.addEventListener(
      "devicemotion",
      (e) => {
        const acc = e.accelerationIncludingGravity;
        if (!acc) return;
        const mag = Math.hypot(acc.x || 0, acc.y || 0, acc.z || 0);
        const now = performance.now();
        if (state.finale && mag > 21 && now - lastShake > 1000) {
          lastShake = now;
          cycleMorphShape();
        }
      },
      { passive: true }
    );
  }

  if (morphBtn) morphBtn.addEventListener("click", cycleMorphShape);
  if (replayBtn) replayBtn.addEventListener("click", resetAdventure);
  if (soundBtn) {
    soundBtn.addEventListener("click", () => {
      const m = window.RUINS_AUDIO ? window.RUINS_AUDIO.toggleMute() : false;
      soundBtn.dataset.muted = m ? "true" : "false";
    });
  }

  // ---------- Update Simulation ----------
  function update(rawDt) {
    const dt = Math.min(rawDt, 0.05);
    state.t += dt;

    state.parX = lerp(state.parX, state.parTargetX, 1 - Math.exp(-dt * 5.2));
    state.parY = lerp(state.parY, state.parTargetY, 1 - Math.exp(-dt * 5.2));
    if (state.questionTimer > 0) state.questionTimer = Math.max(0, state.questionTimer - dt);
    if (state.hintLeafTimer > 0) state.hintLeafTimer = Math.max(0, state.hintLeafTimer - dt);
    if (state.hopAnim > 0) state.hopAnim = Math.max(0, state.hopAnim - dt * 2.2);
    if (state.turtleBounce > 0) state.turtleBounce = Math.max(0, state.turtleBounce - dt * 2.6);

    // Beloved mossy-blossom Sea Turtle actually SWIMS smoothly across the stream into the broken bridge gap!
    if (state.turtleReady && state.turtleSwimAnim < 1) {
      state.turtleSwimAnim = Math.min(1, state.turtleSwimAnim + dt * 0.58);
      if (Math.random() < 0.35) {
        waterSplashes.push({
          x: state.turtleX + 0.04,
          y: state.turtleY + 0.015,
          vx: 0.03 + Math.random() * 0.03,
          vy: -0.02 - Math.random() * 0.04,
          r: 2 + Math.random() * 2.5,
          life: 0,
          maxLife: 0.55,
        });
      }
    }
    const tu = easeInOutCubic(state.turtleSwimAnim);
    const swimSwayX = (1 - tu) * Math.sin(state.t * 1.15) * 0.022;
    const swimSwayY = (1 - tu) * Math.cos(state.t * 1.6) * 0.010 + Math.sin(state.t * 2.1) * 0.004;
    const arcY = Math.sin(tu * Math.PI) * 0.024;
    state.turtleX = lerp(TURTLE_WAIT_POS.x, TURTLE_BRIDGE_POS.x, tu) + swimSwayX;
    state.turtleY = lerp(TURTLE_WAIT_POS.y, TURTLE_BRIDGE_POS.y, tu) + swimSwayY + arcY;
    state.turtleAngle = lerp(TURTLE_WAIT_POS.angle, TURTLE_BRIDGE_POS.angle, tu) + Math.sin(state.t * 2.4) * (1 - tu) * 0.06;

    // Automatic romantic dusk -> starry moonlit night once she cooks the firefly cake!
    if (state.finale && state.nightMix < 1) {
      state.nightMix = Math.min(1, state.nightMix + dt * 0.42);
    }

    if (state.sanctuaryOpen && state.sanctuaryAnim < 1) {
      state.sanctuaryAnim = Math.min(1, state.sanctuaryAnim + dt * 1.1);
    }
    // Slow, dreamy 3.5-second firefly gathering crescendo!
    if (state.finale && state.finaleAnim < 1) {
      state.finaleAnim = Math.min(1, state.finaleAnim + dt * 0.28);
    }

    if (state.overheadBubble) {
      state.overheadBubble.t += dt / state.overheadBubble.dur;
      if (state.overheadBubble.t >= 1) state.overheadBubble = null;
    }
    if (state.flyingItem) {
      state.flyingItem.t += dt / state.flyingItem.dur;
      if (state.flyingItem.t >= 1) state.flyingItem = null;
    }

    if (state.tapRipple.active) {
      state.tapRipple.t += dt * 2.2;
      if (state.tapRipple.t >= 1) state.tapRipple.active = false;
    }

    // Heroine RPG Movement Along Path Queue
    if (state.pathQueue.length > 0) {
      const nextItem = state.pathQueue[0];
      if (nextItem === "__BLOCKED_BRIDGE__") {
        state.pathQueue.shift();
        state.questionTimer = 2.0;
        state.hintLeafTimer = 4.5;
        state.hopAnim = 0.6;
        window.RUINS_AUDIO && window.RUINS_AUDIO.playBlocked();
        if (!state.sawBrokenMsg) {
          state.sawBrokenMsg = true;
          showStoryToast("橋が壊れているみたい…どうしよう。", null, 2800);
          if (followToastTimer) clearTimeout(followToastTimer);
          followToastTimer = setTimeout(() => {
            if (!state.turtleReady) {
              showStoryToast("あ、カメさんがいる！手伝ってくれるかな？", "turtle", 4400);
            }
          }, 2600);
        } else {
          showStoryToast("そばにカメさんがいるよ。好きな食べ物を探してみよう！", "turtle", 4200);
        }
      } else if (nextItem === "__TALK_TURTLE__") {
        state.pathQueue.shift();
        state.hintLeafTimer = 4.5;
        state.hopAnim = 0.55;
        window.RUINS_AUDIO && window.RUINS_AUDIO.playTurtleHappy();
        showStoryToast("カメさんがお腹をすかせているみたい。新鮮な葉っぱを探してみよう！", "turtle", 4200);
      } else if (nextItem === "__FEED_TURTLE__") {
        state.pathQueue.shift();
        feedTurtle();
      } else if (nextItem === "__BLOCKED_SANCTUARY__") {
        state.pathQueue.shift();
        state.questionTimer = 1.8;
        state.hopAnim = 0.55;
        window.RUINS_AUDIO && window.RUINS_AUDIO.playBlocked();
        showStoryToast("おなべ・いちご・あまい花の蜜をぜんぶ集めよう！", null, 4000);
      } else {
        const tgt = NODES[nextItem];
        const dx = tgt.x - state.px;
        const dy = tgt.y - state.py;
        const dist = Math.hypot(dx, dy);
        const speed = 0.22;

        if (Math.abs(dy) > Math.abs(dx) * 0.9) {
          state.dir = dy < 0 ? "up" : "down";
        } else {
          state.dir = dx < 0 ? "left" : "right";
        }

        if (dist <= speed * dt) {
          state.px = tgt.x;
          state.py = tgt.y;
          state.currentNode = nextItem;
          state.pathQueue.shift();
          onArriveAtNode(nextItem);
        } else {
          state.px += (dx / dist) * speed * dt;
          state.py += (dy / dist) * speed * dt;
          state.walkPhase += dt * 14;
          state.stepSoundAccum += dt;
          if (state.stepSoundAccum >= 0.22) {
            state.stepSoundAccum = 0;
            state.stepIndex++;
            spawnDust(state.px, state.py);
            window.RUINS_AUDIO && window.RUINS_AUDIO.playStep(state.stepIndex);
          }
        }
      }
    } else {
      state.walkPhase = lerp(state.walkPhase, 0, dt * 8);
    }

    // Friendly fireflies gently orbiting heroine once she holds the sweet flower nectar!
    if (followerFireflies.length > 0) {
      const gatherCenter = state.finale ? SANCTUARY_POS : { x: state.px, y: state.py - 0.04 };
      followerFireflies.forEach((ff) => {
        ff.orbitAng += ff.orbitSpd * dt;
        const tx = gatherCenter.x + Math.cos(ff.orbitAng) * ff.orbitR;
        const ty = gatherCenter.y + Math.sin(ff.orbitAng) * ff.orbitR * 0.65;
        ff.x = lerp(ff.x, tx, 1 - Math.exp(-dt * 1.6));
        ff.y = lerp(ff.y, ty, 1 - Math.exp(-dt * 1.6));
      });
    }

    // Update 1,350-Particle 3D Point-Cloud Firefly Sculpture
    if (state.finale && shapeTargets) {
      const targetArr = shapeTargets[state.morphShapes[state.morphIndex]];
      if (!state.draggingCloud) {
        state.cloudRotVel = lerp(state.cloudRotVel, 0.30, 1 - Math.exp(-dt * 2.0));
        state.cloudRotY += state.cloudRotVel * dt;
      }

      const cosY = Math.cos(state.cloudRotY);
      const sinY = Math.sin(state.cloudRotY);
      const cosX = Math.cos(state.cloudTiltX);
      const sinX = Math.sin(state.cloudTiltX);
      const scalePx = Math.min(coverRect.w * 0.24, coverRect.h * 0.14);
      const center = normToScreen(0.50, 0.455, 1.1);
      const ptrScr = normToScreen(state.pointerX, state.pointerY, 1.0);

      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = cloudParticles[i];
        if (state.finaleAnim < p.delay) continue;
        const tgt = targetArr[i];

        let tx = tgt.x;
        let ty = tgt.y;
        let tz = tgt.z;
        if (tgt.role === "flame") {
          tx += Math.sin(state.t * 13 + p.phase) * 0.025;
          ty -= Math.abs(Math.sin(state.t * 9 + p.phase)) * 0.04;
        } else if (tgt.role === "orbit") {
          ty += Math.sin(state.t * 1.6 + p.phase) * 0.05;
        }

        const spring = state.finaleAnim < 0.95 ? 2.4 : 4.8;
        p.vx += (tx - p.x) * spring * dt;
        p.vy += (ty - p.y) * spring * dt;
        p.vz += (tz - p.z) * spring * dt;

        if (state.pointerActive) {
          const rx = p.x * cosY - p.z * sinY;
          const rz = p.x * sinY + p.z * cosY;
          const ry = p.y * cosX - rz * sinX;
          const rz2 = p.y * sinX + rz * cosX;
          const persp = 3.8 / Math.max(0.95, 3.8 + rz2);
          const sx = center.x + rx * scalePx * persp;
          const sy = center.y + ry * scalePx * persp;

          const mdx = sx - ptrScr.x;
          const mdy = sy - ptrScr.y;
          const mDist = Math.hypot(mdx, mdy);
          const repulseR = Math.min(W, H) * 0.17;
          if (mDist < repulseR && mDist > 0.5) {
            const force = Math.pow(1 - mDist / repulseR, 2) * (state.pointerDown ? 17 : 10);
            const pushX = (mdx / mDist) * force * dt;
            const pushY = (mdy / mDist) * force * dt;
            p.vx += pushX * cosY;
            p.vz -= pushX * sinY;
            p.vy += pushY;
          }
        }

        const damp = Math.exp(-dt * 3.8);
        p.vx *= damp;
        p.vy *= damp;
        p.vz *= damp;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }
    }

    for (let i = dustPuffs.length - 1; i >= 0; i--) {
      const d = dustPuffs[i];
      d.life += dt;
      if (d.life >= d.maxLife) { dustPuffs.splice(i, 1); continue; }
      d.x += d.vx * dt; d.y += d.vy * dt; d.r += dt * 7;
    }
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const s = sparkles[i];
      s.life += dt;
      if (s.life >= s.maxLife) { sparkles.splice(i, 1); continue; }
      s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= Math.exp(-dt * 1.6); s.vy += 0.015 * dt;
    }
    for (let i = waterSplashes.length - 1; i >= 0; i--) {
      const w = waterSplashes[i];
      w.life += dt;
      if (w.life >= w.maxLife) { waterSplashes.splice(i, 1); continue; }
      w.x += w.vx * dt; w.y += w.vy * dt; w.vy += 0.34 * dt;
    }
    fireflies.forEach((f) => {
      f.x += (f.vx + Math.sin(state.t * 0.8 + f.phase) * 0.008) * dt;
      f.y += f.vy * dt;
      if (f.y < 0.04) { f.y = 0.94; f.x = Math.random(); }
      if (f.x < -0.04) f.x = 1.04;
      if (f.x > 1.04) f.x = -0.04;
    });
  }

  // ---------- Render Helpers ----------
  function drawWorldCollectible(itemKey, glowBoost = 1.0) {
    const item = WORLD_ITEMS[itemKey];
    if (!item || item.collected) return;
    const spr = imgs[itemKey];
    if (!spr || !spr.complete) return;

    const p = normToScreen(item.x, item.y);
    const bob = Math.sin(state.t * 2.8 + item.x * 10) * 3.5;
    const pulse = 0.5 + 0.5 * Math.sin(state.t * 3.1 + item.y * 8);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    const hr = coverRect.w * 0.058 * glowBoost;
    const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, hr);
    g.addColorStop(0, `rgba(255, 246, 206, ${(0.44 + pulse * 0.25) * glowBoost})`);
    g.addColorStop(1, "rgba(255, 220, 130, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, hr, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";

    ctx.fillStyle = "rgba(12, 26, 24, 0.36)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 8, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    const sz = coverRect.w * (itemKey === "berry" ? 0.076 : 0.088);
    const iw = sz;
    const ih = (spr.naturalHeight / spr.naturalWidth) * iw;
    ctx.drawImage(spr, p.x - iw * 0.5, p.y - ih * 0.62 - bob, iw, ih);
    ctx.restore();
  }

  function render() {
    ctx.fillStyle = "#0f1c1d";
    ctx.fillRect(0, 0, W, H);
    if (!imagesReady) return;

    // 1. Clean Native Midjourney Broken-Bridge Map (Day -> Dusk Starry Night in Finale!)
    const mapPos = normToScreen(0, 0, 1);
    const dayVis = 1 - state.nightMix * 0.96;

    if (dayVis > 0.01 && imgs.ruinsDay && imgs.ruinsDay.complete) {
      ctx.save();
      ctx.globalAlpha = dayVis;
      ctx.drawImage(imgs.ruinsDay, mapPos.x, mapPos.y, coverRect.w, coverRect.h);
      ctx.restore();
    }
    if (imgs.ruinsNight && imgs.ruinsNight.complete && state.nightMix > 0.01) {
      ctx.save();
      ctx.globalAlpha = state.nightMix;
      ctx.drawImage(imgs.ruinsNight, mapPos.x, mapPos.y, coverRect.w, coverRect.h);
      ctx.restore();
    }

    // 2. Beloved Original Mossy-Blossom Sea Turtle Swimming Live in the Turquoise Stream!
    if (imgs.turtle && imgs.turtle.complete) {
      const tp = normToScreen(state.turtleX, state.turtleY);
      const swimBob = Math.sin(state.t * 2.4) * 3.0 - Math.sin(state.turtleBounce * Math.PI) * 5.0;
      const isSwimming = state.turtleReady && state.turtleSwimAnim < 0.98;
      const scaleGrow = lerp(0.195, 0.245, easeInOutCubic(state.turtleSwimAnim));
      const tw = coverRect.w * scaleGrow;
      const th = (imgs.turtle.naturalHeight / imgs.turtle.naturalWidth) * tw;

      ctx.save();
      // Concentric water ripple rings trailing around the sea turtle!
      for (let ring = 0; ring < 2; ring++) {
        const rip = ((state.t * (isSwimming ? 0.85 : 0.45) + ring * 0.5) % 1);
        ctx.strokeStyle = `rgba(212, 255, 250, ${(1 - rip) * 0.48})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(tp.x, tp.y + 8, tw * (0.40 + rip * 0.34), th * (0.24 + rip * 0.22), 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Deep turquoise underwater shadow so she feels genuinely immersed in the river
      ctx.fillStyle = "rgba(8, 42, 46, 0.38)";
      ctx.beginPath();
      ctx.ellipse(tp.x - 2, tp.y + 11, tw * 0.44, th * 0.27, state.turtleAngle * 0.5, 0, Math.PI * 2);
      ctx.fill();

      // Subtle flipper paddle stretch while swimming!
      const paddle = isSwimming ? 1 + Math.sin(state.t * 14) * 0.06 : 1 + Math.sin(state.t * 2.6) * 0.02;
      ctx.translate(tp.x, tp.y + swimBob);
      ctx.rotate(state.turtleAngle);
      ctx.scale(paddle, 1 / Math.sqrt(paddle));
      // Soft natural warm-olive grading so she blends harmoniously into the sunlit turquoise stream!
      const bright = lerp(0.96, 0.78, state.nightMix);
      ctx.filter = `saturate(0.86) brightness(${bright.toFixed(2)})`;
      ctx.drawImage(imgs.turtle, -tw * 0.5, -th * 0.5, tw, th);
      ctx.restore();

      // Subtle water surface glint lapping across her lower flippers
      ctx.save();
      ctx.strokeStyle = `rgba(180, 248, 244, ${0.38 * (1 - state.nightMix * 0.5)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(tp.x, tp.y + 9, tw * 0.38, 0.2, Math.PI - 0.2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. World Collectible Items (Leaf on South Fork; Pot, Strawberries & Sweet Nectar on North Bank!)
    drawWorldCollectible("leaf", state.hintLeafTimer > 0 ? 1.45 : 1.0);
    if (state.turtleReady) {
      drawWorldCollectible("pot", 1.0);
      drawWorldCollectible("berry", 1.0);
      drawWorldCollectible("nectar", 1.15);
    }

    // 4. Sanctuary Portal Glow (once all 3 cake & firefly items collected!)
    if (state.sanctuaryAnim > 0.01) {
      const sp = normToScreen(SANCTUARY_POS.x, SANCTUARY_POS.y);
      const pulse = 0.55 + 0.45 * Math.sin(state.t * 2.5);
      const rx = coverRect.w * 0.145 * easeOutCubic(state.sanctuaryAnim);
      const ry = rx * 0.58;
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const sg = ctx.createRadialGradient(sp.x, sp.y, 4, sp.x, sp.y, rx * 1.45);
      sg.addColorStop(0, `rgba(255, 248, 218, ${(0.55 + pulse * 0.25) * state.sanctuaryAnim})`);
      sg.addColorStop(0.55, `rgba(246, 203, 120, ${0.28 * state.sanctuaryAnim})`);
      sg.addColorStop(1, "rgba(246, 203, 120, 0)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, rx * 1.45, ry * 1.45, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(255, 240, 190, ${(0.55 + pulse * 0.35) * state.sanctuaryAnim})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, rx * 0.72, ry * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Tap Ripple, Dust & Water Splashes
    if (state.tapRipple.active) {
      const tp = normToScreen(state.tapRipple.x, state.tapRipple.y);
      const u = state.tapRipple.t;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 246, 210, ${(1 - u) * 0.75})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(tp.x, tp.y, 6 + u * 22, (6 + u * 22) * 0.58, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    dustPuffs.forEach((d) => {
      const p = normToScreen(d.x, d.y);
      ctx.fillStyle = `rgba(255, 248, 224, ${(1 - d.life / d.maxLife) * 0.42})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    });
    waterSplashes.forEach((w) => {
      const p = normToScreen(w.x, w.y);
      ctx.fillStyle = `rgba(190, 252, 248, ${(1 - w.life / w.maxLife) * 0.88})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, w.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Flying leaf arc when feeding the turtle!
    if (state.flyingItem && imgs[state.flyingItem.itemId]) {
      const fi = state.flyingItem;
      const u = clamp(fi.t, 0, 1);
      const fx = lerp(fi.x0, fi.x1, u);
      const fy = lerp(fi.y0, fi.y1, u) - Math.sin(u * Math.PI) * 0.12;
      const fp = normToScreen(fx, fy);
      const im = imgs[fi.itemId];
      const sz = coverRect.w * 0.08 * (1 - u * 0.25);
      ctx.drawImage(im, fp.x - sz * 0.5, fp.y - sz * 0.5, sz, (im.naturalHeight / im.naturalWidth) * sz);
    }

    // 6. Slender Black-Haired Japanese Heroine Sprite!
    {
      const spr = imgs[state.dir] || imgs.down;
      if (spr && spr.complete) {
        const hp = normToScreen(state.px, state.py, 1.04);
        const persp = lerp(0.76, 1.10, clamp((state.py - 0.2) / 0.72, 0, 1));
        const strideBob = state.pathQueue.length > 0 ? Math.abs(Math.sin(state.walkPhase)) * 5.0 * persp : Math.sin(state.t * 3.0) * 1.4 * persp;
        const hopLift = Math.sin(state.hopAnim * Math.PI) * 18 * persp;
        const th = coverRect.w * 0.138 * persp;
        const tw = (spr.naturalWidth / spr.naturalHeight) * th;

        ctx.save();
        ctx.globalCompositeOperation = "multiply";
        const shR = tw * 0.36 * (1 - hopLift * 0.012);
        const sg = ctx.createRadialGradient(hp.x, hp.y + 2, 1, hp.x, hp.y + 2, shR);
        sg.addColorStop(0, "rgba(12, 24, 22, 0.52)");
        sg.addColorStop(1, "rgba(12, 24, 22, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.ellipse(hp.x, hp.y + 2, shR, shR * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (state.nightMix > 0.12) {
          ctx.save();
          ctx.globalCompositeOperation = "screen";
          const aura = ctx.createRadialGradient(hp.x, hp.y - th * 0.42, 2, hp.x, hp.y - th * 0.42, th * 0.85);
          aura.addColorStop(0, `rgba(255, 228, 160, ${0.32 * state.nightMix})`);
          aura.addColorStop(1, "rgba(255, 228, 160, 0)");
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(hp.x, hp.y - th * 0.42, th * 0.85, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        ctx.save();
        const wobble = state.pathQueue.length > 0 ? Math.sin(state.walkPhase) * 0.042 : 0;
        ctx.translate(hp.x, hp.y - strideBob - hopLift);
        ctx.rotate(wobble);
        ctx.drawImage(spr, -tw * 0.5, -th * 0.9, tw, th);
        ctx.restore();

        // Overhead Item-Get Glowing Pop-Up Bubble
        if (state.overheadBubble && imgs[state.overheadBubble.itemId]) {
          const ob = state.overheadBubble;
          const u = clamp(ob.t, 0, 1);
          const popScale = u < 0.18 ? easeOutCubic(u / 0.18) * 1.12 : u < 0.3 ? lerp(1.12, 1.0, (u - 0.18) / 0.12) : 1.0;
          const alpha = u > 0.78 ? (1 - u) / 0.22 : 1;
          const bx = hp.x;
          const by = hp.y - th * 1.18 - u * 20;
          const br = 24 * popScale;

          ctx.save();
          ctx.globalAlpha = alpha;
          const bg = ctx.createRadialGradient(bx - 5, by - 5, 2, bx, by, br);
          bg.addColorStop(0, "rgba(255, 253, 244, 0.92)");
          bg.addColorStop(0.75, "rgba(255, 240, 200, 0.65)");
          bg.addColorStop(1, "rgba(246, 203, 120, 0.32)");
          ctx.fillStyle = bg;
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 248, 224, 0.9)";
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.fillStyle = "rgba(255, 248, 224, 0.75)";
          ctx.beginPath();
          ctx.arc(bx - 4, by + br + 5, 3.2, 0, Math.PI * 2);
          ctx.arc(bx - 1, by + br + 11, 1.8, 0, Math.PI * 2);
          ctx.fill();

          const im = imgs[ob.itemId];
          const isz = br * 1.45;
          const iw = im.naturalWidth >= im.naturalHeight ? isz : (im.naturalWidth / im.naturalHeight) * isz;
          const ih = im.naturalHeight > im.naturalWidth ? isz : (im.naturalHeight / im.naturalWidth) * isz;
          ctx.drawImage(im, bx - iw * 0.5, by - ih * 0.5, iw, ih);
          ctx.restore();
        }

        if (state.questionTimer > 0 && !state.overheadBubble) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, state.questionTimer * 2);
          ctx.font = "600 18px 'Cormorant Garamond', Georgia, serif";
          ctx.textAlign = "center";
          ctx.fillStyle = "#fff8dc";
          ctx.shadowColor = "rgba(12, 28, 30, 0.85)";
          ctx.shadowBlur = 8;
          ctx.fillText("?", hp.x, hp.y - th * 0.98 - Math.sin(state.t * 8) * 3);
          ctx.restore();
        }
      }
    }

    // 7. Ambient Fireflies, Friendly Nectar-Attracted Fireflies & Sparkles
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    fireflies.forEach((f) => {
      const p = normToScreen(f.x, f.y, 1.25);
      const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(state.t * f.speed + f.phase));
      const vis = lerp(0.16, 0.88, state.nightMix);
      const r = f.r * (state.nightMix > 0.3 ? 3.5 : 2.0);
      const g = ctx.createRadialGradient(p.x, p.y, 0.4, p.x, p.y, r);
      g.addColorStop(0, `rgba(255, 250, 226, ${vis * tw})`);
      g.addColorStop(1, "rgba(255, 224, 140, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    followerFireflies.forEach((ff) => {
      const p = normToScreen(ff.x, ff.y, 1.15);
      const tw = 0.55 + 0.45 * Math.sin(state.t * 4.5 + ff.phase);
      const r = ff.r * 3.8;
      const g = ctx.createRadialGradient(p.x, p.y, 0.6, p.x, p.y, r);
      g.addColorStop(0, `rgba(255, 252, 228, ${0.95 * tw})`);
      g.addColorStop(0.45, `rgba(246, 203, 120, ${0.48 * tw})`);
      g.addColorStop(1, "rgba(246, 203, 120, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();
    });

    sparkles.forEach((s) => {
      const u = s.life / s.maxLife;
      const p = normToScreen(s.x, s.y, 1.2);
      ctx.globalAlpha = Math.sin(u * Math.PI);
      ctx.fillStyle = s.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, s.size * (1 - u * 0.4), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // 8. GRAND FINALE: 1,350-Firefly Interactive 3D Point-Cloud (Cake <-> 12·28 <-> HAKU!)
    if (state.finale && shapeTargets) {
      const fa = easeOutCubic(state.finaleAnim);
      const center = normToScreen(0.50, 0.455, 1.1);
      const scalePx = Math.min(coverRect.w * 0.24, coverRect.h * 0.14);

      ctx.save();
      const bgR = scalePx * 2.15;
      const bg = ctx.createRadialGradient(center.x, center.y, scalePx * 0.2, center.x, center.y, bgR);
      bg.addColorStop(0, `rgba(8, 18, 28, ${0.58 * fa})`);
      bg.addColorStop(0.6, `rgba(8, 18, 28, ${0.26 * fa})`);
      bg.addColorStop(1, "rgba(8, 18, 28, 0)");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(center.x, center.y, bgR, 0, Math.PI * 2);
      ctx.fill();

      const cosY = Math.cos(state.cloudRotY);
      const sinY = Math.sin(state.cloudRotY);
      const cosX = Math.cos(state.cloudTiltX);
      const sinX = Math.sin(state.cloudTiltX);
      const targetArr = shapeTargets[state.morphShapes[state.morphIndex]];

      const projected = [];
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        const p = cloudParticles[i];
        if (state.finaleAnim < p.delay) continue;
        const pVis = clamp((state.finaleAnim - p.delay) * 2.4, 0, 1);
        const rx = p.x * cosY - p.z * sinY;
        const rz = p.x * sinY + p.z * cosY;
        const ry = p.y * cosX - rz * sinX;
        const rz2 = p.y * sinX + rz * cosX;
        const persp = 3.8 / Math.max(0.95, 3.8 + rz2);
        projected.push({
          sx: center.x + rx * scalePx * persp,
          sy: center.y + ry * scalePx * persp,
          z: rz2,
          persp,
          col: targetArr[i].col,
          sz: targetArr[i].sz,
          role: targetArr[i].role,
          phase: p.phase,
          pVis,
        });
      }
      projected.sort((a, b) => b.z - a.z);

      ctx.globalCompositeOperation = "screen";
      for (let i = 0; i < projected.length; i++) {
        const pt = projected[i];
        const depthAlpha = clamp(0.42 + (pt.persp - 0.68) * 1.15, 0.28, 1.0);
        const tw = 0.8 + 0.2 * Math.sin(state.t * 4.5 + pt.phase);
        const r = Math.max(0.8, pt.sz * pt.persp * (pt.role === "flame" ? 1.45 : 1.12));
        ctx.globalAlpha = depthAlpha * tw * pt.pVis;
        ctx.fillStyle = pt.col;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, r, 0, Math.PI * 2);
        ctx.fill();

        if (pt.role === "flame" || i % 7 === 0) {
          ctx.globalAlpha = (pt.role === "flame" ? 0.30 : 0.16) * tw * pt.pVis;
          ctx.beginPath();
          ctx.arc(pt.sx, pt.sy, r * 3.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
  }

  // ---------- Main Loop & Bootstrap ----------
  let lastTs = performance.now();
  function tick(ts) {
    const dt = (ts - lastTs) / 1000;
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(tick);
  }

  function preloadImages() {
    const keys = Object.keys(IMAGE_URLS);
    let loaded = 0;
    keys.forEach((k) => {
      const im = new Image();
      im.onload = im.onerror = () => {
        loaded++;
        if (loaded >= keys.length) {
          imagesReady = true;
        }
      };
      im.src = IMAGE_URLS[k];
      imgs[k] = im;
    });
  }

  window.addEventListener("resize", updateCoverRect);
  updateCoverRect();
  initFireflies();
  initCloudParticles();
  syncUI();
  setAmbientBackdrop(IMAGE_URLS.ruinsDay);
  preloadImages();
  requestAnimationFrame(tick);
})();

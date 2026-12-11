// ===== struggles: a takedown on someone too strong to drop at once (heavies) turns into a fight for the grip =====
// You lock an arm round their neck and the camera pulls out to watch. Mash the strike key (Q, B, middle mouse) to
// fill the grip while they fight it down; the more hurt they are, the weaker they fight. Fill it and you wrench them
// down (a normal takedown, so a killcam can follow). Lose it, or run out of time, and they throw you off over their
// shoulder: you hit the deck, lie dazed for a moment, and they turn on you. The struggle is loud enough for guards
// close by to hear. The rest of the room keeps moving while you're locked in.

// the numbers: how long they hold out, how much each press and each second count, how hard the throw is
const STRUGGLE = {
  len: 2.8, // seconds before they break free whatever the grip
  start: 0.4, // the grip you start with
  mash: 0.11, // each press (stat "grip" scales it)
  fight: 0.34, // how fast a full-health heavy drains the grip, per second
  hurt: 0.5, // a badly hurt foe fights at only this share of their strength
  win: 0.25, // the wrench down before the blow, in seconds
  fly: 0.45, // the throw: in the air
  daze: 1.2, // lying on the deck
  rise: 0.45, // getting back up
  dist: 1.7, // how far you're thrown
  dmg: 12, // what hitting the deck costs you
  noise: 3.5, // how far the scuffle carries
  choke: 0.3, // a choke (a takedown on a trooper, 13b): the grip a second it closes by itself; they can't break it
  chokeNoise: 2, // and how far its scuffle carries
};
const GRAB = { on: false, e: null, ph: "", t: 0, grip: 0, held: false, poses: {} };

// how far in front of you a held person stands before the grip closes (the killcam's lunge aims for it); once held,
// the exact distance comes from the two models (gripFit)
const GRIP_REACH = 0.16;
// place a held person on you as one rigid piece: facing your way, the fitted distance in front, and tipped with you
// about your feet, so their heels come off the deck as you lean back. Nothing between you can drift, open a gap or
// sink in. me: your body this frame ({x, y, fa, oz, lean, m}); k blends in from where they stood (0 to 1); n: the fit
// in voxels, if it's held through several poses
function gripPlace(e, me, k = 1, n = gripFit(me.m, (e.vox || EV).idle)) {
  const d = n * VS,
    F = [Math.cos(me.fa), Math.sin(me.fa)],
    th = me.lean[0] * F[0] + me.lean[1] * F[1], // how far the pair tips forward
    x = me.x + F[0] * d * Math.cos(th),
    y = me.y + F[1] * d * Math.cos(th);
  e.x += (x - e.x) * k;
  e.y += (y - e.y) * k;
  e.lift = ((me.oz || 0) - d * Math.sin(th)) * k;
  e.fa = me.fa;
}
// how a held pair moves (also the killcam's takedown, 18q): the two of you sway as one body, so nothing slides
// through anything. Pulled back onto you (pull) and thrashing side to side (thrash); a light one goes further and
// thrashes faster, a heavy barely gives. Sets their lean and turn, and returns the same for you to copy
function gripReact(e, a, t, pull, thrash) {
  const w = e.heavy ? 0.5 : 1,
    s = Math.sin(t * (e.heavy ? 6 : 10)) * thrash * w,
    c = Math.cos(a),
    n = Math.sin(a),
    lean = [-c * pull * w - n * s, -n * pull * w + c * s], // radians of tilt, back towards you and to the side
    turn = s * 0.35;
  e.fl = 0.25; // drawn as a flinch (drawEnemy leans by fd × 0.35)
  e.fdx = lean[0] / 0.35;
  e.fdy = lean[1] / 0.35;
  e.fa = a + turn;
  return { lean, turn };
}

// ---- contact: bodies in a grip press against each other, never through ----
// a model's filled voxels, as grid positions (cached on the model): the coarse grid, enough to find contact
function bodyVoxels(m) {
  if (m.pts) return m.pts;
  const r = m.raw,
    k = r ? m.X / r.X : 1,
    out = [];
  if (r)
    for (let z = 0; z < r.Z; z++)
      for (let y = 0; y < r.Y; y++)
        for (let x = 0; x < r.X; x++) if (r.g[vi(x, y, z)] !== 255) out.push((x + 0.5) * k, (y + 0.5) * k, (z + 0.5) * k);
  return (m.pts = new Float32Array(out));
}
// a body's voxels in the world: {m, x, y, fa, oz, lean} as drawVox takes them, into a flat array of x, y, z
function bodyPoints(b) {
  const { ax, ay, az, o } = voxAxes(b.m, b.x, b.y, b.fa, b.oz, b.lean),
    p = bodyVoxels(b.m),
    w = new Float32Array(p.length);
  for (let i = 0; i < p.length; i += 3) {
    const u = p[i],
      v = p[i + 1],
      t = p[i + 2];
    w[i] = o[0] + ax[0] * u + ay[0] * v + az[0] * t;
    w[i + 1] = o[1] + ax[1] * u + ay[1] * v + az[1] * t;
    w[i + 2] = o[2] + ax[2] * u + ay[2] * v + az[2] * t;
  }
  return w;
}
const CONTACT = { cell: 0.016, step: 0.008, most: 0.35 }; // grid cell, push step, and the furthest a push goes
// slide b along dx, dy (either way, the least it takes) until no voxel of b sits in a cell of a; returns how far
function pushApart(a, b, dx, dy) {
  const q = CONTACT.cell,
    A = bodyPoints(a),
    B = bodyPoints(b),
    cells = new Set(),
    key = (x, y, z) => (Math.round(x / q) + 2048) * 16777216 + (Math.round(y / q) + 2048) * 4096 + Math.round(z / q) + 64;
  for (let i = 0; i < A.length; i += 3) cells.add(key(A[i], A[i + 1], A[i + 2]));
  // the nearest clear spot either way (an arm round their neck is in front of them, your chest behind)
  for (let n = 0; n <= (2 * CONTACT.most) / CONTACT.step; n++) {
    const s = (n & 1 ? -1 : 1) * Math.ceil(n / 2) * CONTACT.step;
    let hit = false;
    for (let i = 0; i < B.length && !hit; i += 3) hit = cells.has(key(B[i] + dx * s, B[i + 1] + dy * s, B[i + 2]));
    if (!hit) return s;
  }
  return 0;
}
// the exact fit of a held pair: how many voxels in front of your model theirs stands so the two touch and nothing
// overlaps, both facing the same way (their grids then line up voxel for voxel, so the test is exact). Scans out from
// inside you: the first clear spot is between your chest and an arm round their neck. Kept on your model
function gripFit(mine, theirs) {
  const fits = (mine.fits = mine.fits || new Map());
  if (fits.has(theirs)) return fits.get(theirs);
  const a = mine.raw,
    b = theirs.raw,
    key = (x, y, z) => (z * 128 + y) * 64 + x,
    A = new Set();
  for (let z = 0; z < a.Z; z++)
    for (let y = 0; y < a.Y; y++) for (let x = 0; x < a.X; x++) if (a.g[vi(x, y, z)] !== 255) A.add(key(x, y + 20, z));
  let n = 4;
  for (; n < 30; n++) {
    let hit = false;
    for (let z = 0; z < b.Z && !hit; z++)
      for (let y = 0; y < b.Y && !hit; y++)
        for (let x = 0; x < b.X && !hit; x++) hit = b.g[vi(x, y, z)] !== 255 && A.has(key(x, y + n + 20, z));
    if (!hit) break;
  }
  fits.set(theirs, n);
  return n;
}
// keep a held guard out of your body: they're slid along the line between you, never into a wall
function keepApart(e, me) {
  if (!me) return 0;
  const dx = e.x - me.x,
    dy = e.y - me.y,
    l = Math.hypot(dx, dy) || 1,
    s = pushApart(me, enemyBody(e), dx / l, dy / l);
  if (s && !solid(e.x + (dx / l) * s, e.y + (dy / l) * s)) {
    e.x += (dx / l) * s;
    e.y += (dy / l) * s;
  }
  return s;
}

// a takedown that won't drop them: start the struggle (guards only; the market's people just stagger). choke: a
// takedown's choke, which closes by itself over a few seconds
function struggleStart(e, choke = false) {
  const a = Math.atan2(e.y - P.y, e.x - P.x);
  Object.assign(GRAB, { on: true, e, ph: "hold", t: 0, pt: 0, grip: STRUGGLE.start, held: true, a, ax: P.x, ay: P.y, choke });
  Object.assign(GRAB, { side: Math.random() < 0.5 ? -1 : 1, noiseT: 0 });
  e.held = true; // the AI leaves them alone while you hold on (13c)
  DLIGHTS = DLIGHTS.filter(l => l.k !== "grab");
  DLIGHTS.push((GRAB.light = { k: "grab", x: P.x, y: P.y, r: 3, i: 1.2, lv: 0 })); // a key light on the two of you
  e.fa = a; // they're facing away from you
  P.vx = P.vy = 0;
  P.tdUsed = true;
  sfx("takedown");
  rumble(200, 0.7, 0.4);
  toast(choke ? "Choking him out…" : "Too strong to drop. Hold on!", 1.4);
}

// a frame of the struggle, in place of normal play: the room goes on, you don't
function struggleTick(dt) {
  const g = GRAB,
    e = g.e;
  g.t += dt;
  g.pt += dt;
  updLight();
  fxTick(dt, true); // particles (05c-fx)
  doorTick(dt);
  if (updEnemies(dt)) return struggleEnd();
  if (e.dead && g.ph === "hold") return struggleEnd();
  if (g.ph === "hold") return struggleHold(dt);
  setPrompt(null);
  if (g.ph === "win") keepApart(e, struggleBody()); // driving them down: still pressed together, not through
  if (g.ph === "win" && g.pt >= STRUGGLE.win) {
    struggleEnd();
    e.hp = Math.min(e.hp, 1);
    e.wrestled = !g.choke; // earned: the killcam (18q) always shows a won struggle
    return takedown(e);
  }
  if (g.ph === "fly") return struggleFly();
  if (g.ph === "daze" && g.pt >= STRUGGLE.daze) struggleNext("rise");
  else if (g.ph === "rise" && g.pt >= STRUGGLE.rise) struggleEnd();
}
// holding on: each press tightens the grip, they fight it loose, and the scuffle carries
function struggleHold(dt) {
  const g = GRAB,
    e = g.e,
    press = keys.KeyQ || P.midDown || (PAD.b && PAD.b[1]);
  if (press && !g.held) {
    g.grip += STRUGGLE.mash * stat("grip", 1);
    sfx("rustle", 0.5);
    P.shake = Math.max(P.shake, 0.06);
  }
  g.held = press;
  const hurt = clamp(e.hp / (e.heavy ? 230 : 130), 0, 1),
    fight = g.choke ? -STRUGGLE.choke : STRUGGLE.fight * (STRUGGLE.hurt + (1 - STRUGGLE.hurt) * hurt);
  g.grip = Math.min(1, g.grip - fight * dt);
  g.noiseT -= dt;
  if (g.noiseT <= 0) {
    g.noiseT = 0.8;
    heardThing(e.x, e.y, g.choke ? STRUGGLE.chokeNoise : STRUGGLE.noise, e);
    sfx("hitb", 0.25);
  }
  // pulled back against you, thrashing harder as they get loose
  g.sway = gripReact(e, g.a, g.t, 0.12 + 0.06 * g.grip, 0.12 + (1 - g.grip) * 0.22);
  gripPlace(e, struggleBody());
  P.x = g.ax;
  P.y = g.ay;
  setPrompt((g.choke ? "Choke: " : "Hold on: ") + Math.round(g.grip * 100) + "%", null, padOn() ? "B ×" : "Q ×");
  if (g.grip >= 1) return (struggleNext("win"), keepApart(e, struggleBody()));
  if (g.grip <= 0 || g.t >= STRUGGLE.len) struggleThrow();
}
// they break free and throw you over their shoulder: work out where you land (short of any wall)
function struggleThrow() {
  const g = GRAB,
    e = g.e,
    back = g.a + Math.PI + g.side * 0.5; // behind you, off to one side
  let d = STRUGGLE.dist;
  for (; d > 0.3; d -= 0.1) {
    const x = g.ax + Math.cos(back) * d,
      y = g.ay + Math.sin(back) * d;
    if (!solid(x, y) && !propAt(x, y, 0.3) && los(g.ax, g.ay, x, y)) break; // clear deck, not into a crate or console
  }
  Object.assign(g, { lx: g.ax + Math.cos(back) * d, ly: g.ay + Math.sin(back) * d });
  struggleNext("fly");
  e.fa = g.a + Math.PI; // they spin round to face you
  e.fl = 0;
  sfx("dash");
  toast((e.name || "He") + " threw you off!", 1.4);
}
// in the air, then down on the deck hard
function struggleFly() {
  const g = GRAB,
    k = Math.min(1, g.pt / STRUGGLE.fly);
  P.x = g.ax + (g.lx - g.ax) * k;
  P.y = g.ay + (g.ly - g.ay) * k;
  if (k < 1) return;
  struggleNext("daze");
  sfx("deckL");
  sfx("hitb", 0.8);
  rumble(300, 1, 0.7);
  P.shake = 0.35;
  hurtYou(STRUGGLE.dmg, "throw");
  const e = g.e;
  e.held = false;
  e.lift = 0;
  spotted(e); // and now they know exactly where you are
  e.stag = 0.5;
}
// move on to the next step of the struggle
function struggleNext(ph) {
  GRAB.ph = ph;
  GRAB.pt = 0;
}
// back to normal play
function struggleEnd() {
  if (GRAB.e) GRAB.e.held = false;
  if (GRAB.e) GRAB.e.lift = 0;
  GRAB.on = false;
  DLIGHTS = DLIGHTS.filter(l => l.k !== "grab");
  setPrompt(null);
}

// your arms at each step of the struggle
const GRAB_POSE = { hold: "choke", win: "choke", fly: "hands", daze: "down", rise: "down" };
// your body in a struggle: arm round their neck; thrown in an arc; flat on your back; getting up
function struggleBody() {
  const g = GRAB,
    k = g.pt,
    pose = GRAB_POSE[g.ph],
    hold = g.ph === "hold" && g.sway,
    face = g.a + (hold ? g.sway.turn : 0); // you keep facing where they were; locked on, you turn as they do
  if (hold) {
    const m = (g.poses.choke = g.poses.choke || voxPerson({ ...myLook(), belt: 15, cy: {} }, "choke"));
    return { x: P.x, y: P.y, fa: face, m, oz: 0, lean: g.sway.lean };
  }
  let lean = 0,
    oz = 0,
    x = P.x,
    y = P.y;
  if (g.ph === "win")
    lean = 0.25 * Math.min(1, k / 0.3); // driving them down
  else if (g.ph === "fly") {
    const u = Math.min(1, k / STRUGGLE.fly);
    lean = -1.5 * u; // over onto your back
    oz = Math.sin(u * Math.PI) * 0.55;
  } else if (g.ph === "daze") lean = -1.5;
  else lean = -1.5 * (1 - Math.min(1, k / STRUGGLE.rise));
  const m = (g.poses[pose] = g.poses[pose] || voxPerson({ ...myLook(), belt: 15, cy: {} }, pose));
  return { x, y, fa: face, m, oz, lean: [Math.cos(face) * lean, Math.sin(face) * lean] };
}
// ---- the arm round their neck ----
// a rear choke's forearm can't come from your own model (its grid ends 10 voxels in front of you), so it's built in
// the held person's grid and drawn with them: up the side of their neck from where your arm ends, across under the
// chin (resting on the front of the helmet, clear of the collar) and the hand closing on the far side. Your sleeve and
// glove colours; one per look
const CHOKE_ARMS = {};
function chokeArm(look) {
  const glove = look.glove ?? look.skin,
    key = look.suit + "/" + glove;
  if (CHOKE_ARMS[key]) return CHOKE_ARMS[key];
  const g = new Uint8Array(VX * VY * VZ).fill(255),
    at = p => [PCX + p[0], PCY + p[1], Math.round(42 * PS) + p[2] - 42], // round the neck: one voxel per plan voxel, like the head (voxPerson)
    blob = (a, b, r, c) => {
      const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
        L2 = e[0] * e[0] + e[1] * e[1] + e[2] * e[2] || 1;
      for (let z = 0; z < VZ; z++)
        for (let y = 0; y < VY; y++)
          for (let x = 0; x < VX; x++) {
            const p = [x + 0.5 - a[0], y + 0.5 - a[1], z + 0.5 - a[2]],
              t = clamp((p[0] * e[0] + p[1] * e[1] + p[2] * e[2]) / L2, 0, 1),
              d = Math.hypot(p[0] - e[0] * t, p[1] - e[1] * t, p[2] - e[2] * t);
            if (d <= r) g[vi(x, y, z)] = c;
          }
    };
  for (const [a, b, r, c] of CHOKE_SHAPE) blob(at(a), at(b), r, c === "glove" ? glove : look.suit);
  return (CHOKE_ARMS[key] = vmodel(g, VX, VY, VZ, VS, { raw: { X: VX, Y: VY, Z: VZ, g } }));
}
// the choke arm's pieces in the held person's frame ([across, forward, height] from their middle): side of the neck,
// under the chin to the front of the throat, the hand there. Tight to the neck (their helmet runs 5 out at 43 high and up, the collar 2 out at 41):
// the forearm presses just into the chin and collar, like a real squeeze, instead of wrapping the whole helmet
const CHOKE_SHAPE = [
  [[6.4, -0.5, 42.6], [4.6, 3.9, 42.3], 1.1, "suit"],
  [[4.6, 3.9, 42.3], [2.6, 4.2, 42.3], 1.1, "suit"],
  [[1.6, 4.3, 42.4], [1.6, 4.3, 42.4], 1.25, "glove"],
];
// the choke arm to draw this frame (drawBodies, 13-walk): with the held person, while you hold them
function gripArm() {
  if (!(GRAB.on && GRAB.ph === "hold")) return null;
  return { ...enemyBody(GRAB.e), m: chokeArm(myLook()), flash: false };
}

// the struggle camera: out to one side to watch you both, then down with you on the deck (tk 0 to 1, like talkCam)
function struggleCam(cam) {
  const g = GRAB,
    e = g.e,
    deck = g.ph === "fly" || g.ph === "daze" || g.ph === "rise",
    mx = deck ? (P.x + e.x) / 2 : (g.ax + e.x) / 2,
    my = deck ? (P.y + e.y) / 2 : (g.ay + e.y) / 2,
    ang = g.a + g.side * (Math.PI / 2 - 0.45) + g.t * 0.08 * g.side, // from the side, a little in front: their face, your arm
    tin = Math.min(1, g.t / 0.3),
    tout = g.ph === "rise" ? 1 - g.pt / STRUGGLE.rise : 1,
    k = Math.min(tin, tout),
    tk = k * k * (3 - 2 * k);
  let d = deck ? 2.3 : 1.7,
    qx = mx,
    qy = my;
  for (; d > 0.6; d -= 0.08) {
    qx = mx + Math.cos(ang) * d;
    qy = my + Math.sin(ang) * d;
    if (!solid(qx, qy) && !propAt(qx, qy, 0.1) && los(qx, qy, mx, my)) break;
  }
  const h = deck ? 1.2 : 1.0,
    look = deck ? 0.35 : 0.85,
    dist = Math.hypot(mx - qx, my - qy) || 1,
    jolt = g.ph === "daze" ? Math.exp(-g.pt * 6) : 0; // the camera takes the landing
  g.light.x = (qx + mx) / 2;
  g.light.y = (qy + my) / 2;
  g.light.lv = tk;
  cam.x += (qx - cam.x) * tk;
  cam.y += (qy - cam.y) * tk;
  cam.a += (angDiff(cam.a, Math.atan2(my - qy, mx - qx)) + Math.sin(TIME * 53) * 0.04 * jolt) * tk;
  cam.h += (h - cam.h) * tk;
  cam.zm += (1.15 - cam.zm) * tk;
  cam.sl = (look - h) / dist + Math.sin(TIME * 41) * 0.05 * jolt;
  return tk;
}

on("reset", struggleEnd);

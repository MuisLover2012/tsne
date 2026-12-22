// ===== a ship far too big to fight: dark across the stars, awake lamp by lamp, then over you =====
// A ship fight may bring one (`big` in its data: content/ambush.js, the raiders' own ship). It lies dark in your way where the
// long burn ends (17n) and slides across the light behind it. When its cutters come it turns its nose on you and closes in,
// its red bridge and two searchlights awake: in a light you are locked on faster (BIGS.found), so you keep out of them. Its
// plates stop rounds, and you and the cutters go round it. A story that holds your loss lets it take you (17o-snare): over you,
// lines into your hull, down onto its deck. A level with `bridge.caught` is your ship lying there afterwards (bigHold), so its
// glass and the way out show the same deck.
//   big: { model (in SHIPS), lie: { ahead, side, under, slide } where it lies when the burn ends (cells ahead of you, to the right, below,
//          and how fast it slides to the left), turn: seconds until it turns on you, far: [first, last], close: how near it keeps and
//          the seconds from one to the other, under: how far below you, eye: its bridge, beams: where its searchlights stand,
//          rest: where on its deck a caught ship ends up (nose to the bridge), and how she lies: nose up, leaning (radians), lines: [{ from (on it), to (on the runner) }] }
// Places on it are in its own frame: x forward, y right, z up, in cells of space.
const BIGS = {
  dark: [0.5, -0.9], // how dark all its plate lies: while it hides, and once it hunts you and your eye has found it (over `find` seconds)
  unlit: [1.15, 0.25], // ...and how much darker where no lamp burns
  glint: [0.5, 0.75, 0.4], // what little light is out there, on what you have found: from your side, from above, from its right
  find: 3.5,
  close: [70, 1], // nearer than this its own lamps do the work: this much darker right on its deck
  turn: 0.26, // how fast it turns (radians a second), its top speed, and how slowly it gets there
  speed: 27,
  ease: 0.7,
  lamp: { c: 20, reach: 3, power: 2.6 }, // its deck lamps on the plates round them: colour code, reach in cells, how bright
  stutter: 0.5, // a row of lamps coughs on over this long
  beam: { len: 260, wide: 0.034, k: 0.75, spread: [0.42, 0.012], settle: 13, wander: 0.55, turn: 0.9, c: [210, 225, 255] },
  found: 1.7, // in a searchlight you are locked on this much faster
  small: 90, // drawn with its big plates only when it is smaller than this on the screen (pixels long)
};
const BIG = {
  on: null, // the fight's data while it is out there
  st: "", // lie (dark, sliding), hunt, take (17o moves it), hold (you lie on its deck)
  t: 0,
  M: null,
  x: 0,
  y: 0,
  z: 0,
  yaw: 0,
  B: basis3(0, 0),
  v: [0, 0, 0],
  lit: {}, // which rows of lamps burn, and since when
  beams: [], // the searchlights: { d (where they point), ph }
  spread: 0, // how far off you they search now (radians)
  onYou: 0, // how much of their light is on you, 0..1
  seen: 0, // 0 while it hides in the dark, 1 once it hunts you
  crew: null, // its people on the deck round your ship: { list, scene: the life scene whose clock they walk by } (18zd)
};
// its place, and a point of it, in the world; a point of the world on it
const bigP = () => [BIG.x, BIG.y, BIG.z];
const bigAt = v => toWorld(bigP(), BIG.B, v);
const bigIn = p => {
  const d = [p[0] - BIG.x, p[1] - BIG.y, p[2] - BIG.z];
  return [dot3(d, BIG.B.f), dot3(d, BIG.B.r), dot3(d, BIG.B.u)];
};
// put it out there: `st` what it is doing
function bigSet(data, st, p, yaw) {
  Object.assign(BIG, {
    on: data,
    st,
    t: 0,
    M: SHIPS[data.model],
    yaw,
    B: basis3(yaw, 0),
    v: [0, 0, 0],
    lit: {},
    onYou: 0,
    seen: st === "lie" ? 0 : 1,
  });
  [BIG.x, BIG.y, BIG.z] = p;
  BIG.beams = data.beams.map((_, i) => ({ d: BIG.B.f.slice(), ph: i * 2.4 }));
  BIG.spread = BIGS.beam.spread[0];
  bigParts(BIG.M);
}
// it lies dark across the way from where you are (or where the burn will let you go) to the Concord
function bigLie(from) {
  const D = SF.on.big,
    L = D.lie,
    C = spaceWorld().concord.at,
    to = norm3([C.x - from[0], C.y - from[1], C.z - from[2]]),
    yaw = Math.atan2(to[1], to[0]),
    r = [-Math.sin(yaw), Math.cos(yaw), 0];
  bigSet(
    D,
    "lie",
    from.map((v, i) => v + to[i] * L.ahead + r[i] * L.side - (i === 2 ? L.under : 0)),
    yaw - PI / 2,
  );
  BIG.v = BIG.B.f.map(v => v * L.slide);
}
// your ship lies caught on its deck: it is put round her where she is, all its lamps awake
function bigHold(data) {
  const f = SH.B.f,
    yaw = Math.atan2(-f[1], -f[0]);
  bigSet(data, "hold", [0, 0, 0], yaw);
  const p = toWorld([SH.x, SH.y, SH.z], BIG.B, [-data.rest[0], -data.rest[1], -data.rest[2]]);
  [BIG.x, BIG.y, BIG.z] = p;
  SH.B = restBasis();
  for (const k of ["eye", 0, 1, 2, 3, "ports"]) BIG.lit[k] = -99;
}
// how your ship lies on its deck
const restBasis = () => basis3(BIG.yaw + PI, BIG.on.rest[3] || 0, BIG.on.rest[4] || 0);
// wake a row of its lamps: "eye" (the bridge), 3 (its bow), 2 to 0 (the deck, toward the bridge), "ports" (all else)
function bigWake(row, loud = 0) {
  if (BIG.lit[row] != null) return;
  BIG.lit[row] = TIME;
  if (loud) sfx("lamprow", loud);
}
// does a row burn now (it coughs as it comes on)
function rowLit(row) {
  const t0 = BIG.lit[row];
  if (t0 == null) return false;
  const t = TIME - t0;
  return t > BIGS.stutter || hsh(Math.floor(t * 18), String(row).charCodeAt(0), 61) < 0.25 + t / BIGS.stutter;
}
// each part of its model: which row of lamps it belongs to; and what the lamps of its deck give every plate (worked out once)
function bigParts(M) {
  if (M.rows) return;
  const K = BIGS.lamp,
    parts = modelParts(M),
    lamps = [];
  M.rows = parts.map((pt, i) => {
    const b = M.boxes[i],
      x = (b[0] + b[1]) / 2,
      row = x > 0 ? 3 : Math.max(0, Math.floor(x / 12) + 3);
    if (pt.c === K.c && x < 0) lamps.push([x, ((b[2] + b[3]) / 2) * 0.97, (b[4] + b[5]) / 2]);
    pt.row = pt.c < 16 ? row : pt.c === K.c && x < 0 ? row : x > -29.5 && x < -28.5 && pt.c === 18 ? "eye" : "ports";
    return pt.row;
  });
  for (const pt of parts)
    if (pt.c < 16)
      for (const fc of pt.faces) {
        const c = [0, 1, 2].map(k => (fc.q[0][k] + fc.q[2][k]) / 2);
        let l = 0;
        for (const p of lamps) {
          const d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]],
            q = Math.hypot(...d) || 1,
            n = dot3(d, fc.n) / q;
          if (n > 0) l += (K.power * n) / (1 + (q / K.reach) ** 2);
        }
        fc.lamp = Math.min(1.9, l);
      }
}

// ---- what it does ----
// a fight with a lane finds it lying where the burn ends; one without, a little ahead of you when the cutters come
on("lane", d => {
  if (d.st !== "lamps" || !bigDue()) return;
  const B = laneOf().burn,
    m = laneOf().buoys.mid;
  bigLie([B.to, m[0], m[1]]);
});
const bigDue = () => !!(SF.on && SF.on.big); // this fight has one
// one frame of it while you fly (17c shiptick) or while it holds you (tick, below)
function bigTick(dt) {
  if (!BIG.on || BIG.st === "take" || BIG.st === "hold") return;
  if (LANE.on && LANE.st !== "done") return; // (you are still on your way to where it lies)
  const D = BIG.on,
    S = BIGS;
  BIG.t += dt;
  if (BIG.st === "lie") {
    if (BIG.t > D.turn) ((BIG.st = "hunt"), (BIG.t = 0), bigWake("eye", 0.5));
  } else {
    // it keeps its nose on you, a little below you, and comes closer all the time
    const k = clamp(BIG.t / D.close, 0, 1),
      far = D.far[0] + (D.far[1] - D.far[0]) * k,
      h = Math.hypot(BIG.x - SH.x, BIG.y - SH.y) || 1,
      goal = [SH.x + ((BIG.x - SH.x) / h) * far, SH.y + ((BIG.y - SH.y) / h) * far, SH.z - D.under],
      way = goal.map((v, i) => (v - bigP()[i]) * 0.5),
      sp = Math.min(1, S.speed / (Math.hypot(...way) || 1)),
      e = Math.min(1, dt * S.ease);
    BIG.v = BIG.v.map((v, i) => v + (way[i] * sp - v) * e);
    const off = angDiff(BIG.yaw, Math.atan2(SH.y - BIG.y, SH.x - BIG.x)),
      w = clamp(off * 0.8, -S.turn, S.turn);
    BIG.w = (BIG.w || 0) + (w - (BIG.w || 0)) * e;
    BIG.yaw += BIG.w * dt;
    BIG.B = basis3(BIG.yaw, 0, clamp(-BIG.w * 0.35, -0.09, 0.09));
    BIG.seen = Math.min(1, BIG.seen + dt / S.find);
    beamsTick(dt);
  }
  [BIG.x, BIG.y, BIG.z] = bigP().map((v, i) => v + BIG.v[i] * dt);
  bigShove(dt);
}
on("shiptick", d => bigTick(d.dt));
on("tick", d => MODE === "walk" && bigTick(d.dt)); // (you got up from the helm: it comes all the same)
// rocks in its way are shouldered aside, grinding along its plates
function bigShove(dt) {
  for (const o of fieldSolids()) {
    if (Math.hypot(o.p[0] - BIG.x, o.p[1] - BIG.y, o.p[2] - BIG.z) > 58) continue;
    const q = bigIn(o.p),
      k = Math.hypot(q[0] / (44 + o.r), q[1] / (24 + o.r), (q[2] - 3) / (11 + o.r));
    if (k >= 1) continue;
    const n = toWorld([0, 0, 0], BIG.B, norm3([q[0] / 44, q[1] / 24, (q[2] - 3) / 11])),
      by = Math.min(1, (1 - k) * 6) * 30 * dt;
    o.p = o.p.map((v, i) => v + n[i] * by);
    if (Math.random() < dt * 8) sparkAt(...o.p.map((v, i) => v - n[i] * o.r * 0.8), 6, 19, 5, 0.6, BIG.v);
  }
}
// the searchlights: they feel their way to you, nearer the longer it hunts, and sweep off again; a light that touches you
// makes its cutters' locks quicker
function beamsTick(dt) {
  const S = BIGS.beam,
    me = [SH.x, SH.y, SH.z],
    k = clamp(BIG.t / S.settle, 0, 1);
  if (BIG.st === "hunt")
    BIG.spread = S.spread[0] + (S.spread[1] * 4 - S.spread[0]) * k * k + 0.09 * Math.max(0, Math.sin(BIG.t * 0.47));
  let on = 0;
  BIG.beams.forEach((b, i) => {
    const a = bigAt(BIG.on.beams[i]),
      to = norm3(me.map((v, j) => v - a[j])),
      s = norm3(cross3(to, [0, 0, 1])),
      u = cross3(s, to),
      w = BIG.t * S.wander + b.ph,
      o = [Math.sin(w * 1.7) * BIG.spread, Math.sin(w * 2.3 + 1) * BIG.spread * 0.45],
      want = norm3(to.map((v, j) => v + s[j] * o[0] + u[j] * o[1])),
      e = 1 - Math.exp(-dt * (BIG.st === "hunt" ? S.turn : 3.5) * 2);
    b.d = norm3(b.d.map((v, j) => v + (want[j] - v) * e));
    const d = Math.hypot(...me.map((v, j) => v - a[j])),
      off = Math.acos(clamp(dot3(b.d, to), -1, 1)) * d,
      r = 1.5 + d * S.wide;
    on = Math.max(on, clamp(1.25 - off / r, 0, 1));
  });
  if (on > 0.5 && BIG.onYou <= 0.5) sfx("searchlit", 0.5);
  BIG.onYou += (on - BIG.onYou) * Math.min(1, dt * 9);
}
// its own guns open up: every row of its lamps awake, a flash at one of them, a burst of flak where you are
function bigFlak() {
  for (const k of ["ports", 3, 2, 1, 0]) bigWake(k, k === "ports" ? 1 : 0);
  const G = BIG.M.guns,
    a = bigAt(G[(Math.random() * G.length) | 0]),
    r = () => (Math.random() - 0.5) * 14;
  FLASH3.push({ x: a[0], y: a[1], z: a[2], l: 0.16, max: 0.16, r: 60, c: [255, 190, 110] });
  shipBoom(SH.x + SH.vx * 0.3 + r(), SH.y + SH.vy * 0.3 + r(), SH.z + r() * 0.6, [SH.vx, SH.vy, SH.vz], false);
}
// how fast ships lock on you: quicker while a searchlight holds you (17c enemyLockTick)
const bigFound = () => (BIG.on && BIG.st === "hunt" ? 1 + (BIGS.found - 1) * BIG.onYou : 1);

// ---- it is solid ----
// its big plates only (hull steps, deck, bulwarks, bridge, crates), as a model rounds and ships are tried against
function bigSolid() {
  const M = BIG.M;
  return (M.solid = M.solid || {
    boxes: M.boxes.filter(b => b[6] < 16 && (b[1] - b[0]) * (b[3] - b[2]) * (b[5] - b[4]) > 14 && b[5] - b[4] > 0.5),
  });
}
// a round's step into it: sparks off its plates, and the round is spent
function bigHit(s, d, step) {
  if (!BIG.on || Math.hypot(s.x - BIG.x, s.y - BIG.y, s.z - BIG.z) > 55 + step) return false;
  const h = modelRay(bigSolid(), bigP(), BIG.B, [s.x, s.y, s.z], d, step);
  if (!h) return false;
  const at = bigAt(h.at);
  sparkAt(...at, 5, 19, 5, 0.4, BIG.v);
  if (s.mine) fxBurst(chipKind(15), ...at, 3, 5, 1.2, { base: BIG.v });
  return true;
}
// your runner against its plates: pushed out where it is nearest, and thrown off
function bigBump() {
  if (!BIG.on || BIG.st === "take" || Math.hypot(SH.x - BIG.x, SH.y - BIG.y, SH.z - BIG.z) > 58) return;
  const p = bigIn([SH.x, SH.y, SH.z]),
    r = 1.7;
  for (const b of bigSolid().boxes) {
    const out = [b[0] - r - p[0], p[0] - b[1] - r, b[2] - r - p[1], p[1] - b[3] - r, b[4] - r - p[2], p[2] - b[5] - r],
      i = out.indexOf(Math.max(...out));
    if (out[i] >= 0) continue; // clear of this one
    const ax = i >> 1,
      sg = i & 1 ? 1 : -1,
      n = [BIG.B.f, BIG.B.r, BIG.B.u][ax].map(v => v * sg),
      vn = (SH.vx - BIG.v[0]) * n[0] + (SH.vy - BIG.v[1]) * n[1] + (SH.vz - BIG.v[2]) * n[2];
    SH.x -= n[0] * out[i];
    SH.y -= n[1] * out[i];
    SH.z -= n[2] * out[i];
    p[ax] -= sg * out[i];
    if (vn >= 0) continue;
    SH.vx -= n[0] * vn * 1.5;
    SH.vy -= n[1] * vn * 1.5;
    SH.vz -= n[2] * vn * 1.5;
    sparkAt(SH.x - n[0], SH.y - n[1], SH.z - n[2], 12, 19, 5, 0.6, [SH.vx, SH.vy, SH.vz]);
    sfx("impact", Math.min(1, 0.3 - vn * 0.03));
    if (vn < -14) shipHit([0, (Math.random() - 0.5) * 2, -0.35], (-vn - 14) * 1.5);
  }
}
// a cutter's heading bent up and away while its own big ship is close ahead (17h steerClear)
function bigClear(e, want) {
  if (!BIG.on) return want;
  const a = bigIn([e.x + e.vx * 0.9, e.y + e.vy * 0.9, e.z + e.vz * 0.9]);
  if ((a[0] / 48) ** 2 + (a[1] / 30) ** 2 + ((a[2] - 2) / 17) ** 2 > 1) return want;
  const o = bigIn([e.x, e.y, e.z]),
    up = o[2] > -6 ? 1 : -1;
  return norm3(want.map((v, i) => v * 0.5 + BIG.B.u[i] * up * 1.4 + BIG.B.r[i] * Math.sign(o[1] || 1) * 0.6));
}

// ---- drawing ----
// all of it as the space camera sees it: plates lit by the Concord and by its own lamps, dark where none burns; its windows and the
// red of its bridge. Adds its glows; the Concord's own goes out behind it
function bigDraw(halos) {
  if (!BIG.on) return;
  const M = BIG.M,
    p = bigP(),
    d = Math.hypot(p[0] - EC.x, p[1] - EC.y, p[2] - EC.z);
  if (inView(p, 46)) {
    const near = (77 * EC.fv) / d > BIGS.small;
    M.far = M.far || { boxes: M.boxes.slice(0, 33), parts: modelParts(M).slice(0, 33) };
    const lit = {},
      between = ([a, b]) => a + (b - a) * BIG.seen;
    for (const r of new Set(M.rows)) lit[r] = rowLit(r);
    drawModel(near ? M : M.far, p, BIG.B, {
      hurt: pt => (lit[pt.row] ? 0 : between(BIGS.unlit)),
      lamps: pt => lit[pt.row],
      dark: between(BIGS.dark) + BIG.seen * BIGS.close[1] * clamp(1 - d / BIGS.close[0], 0, 1),
      light: bigGlint(),
    });
    if (lit.ports) drawLights(M, p, BIG.B, d, TIME, halos);
    if (lit.eye) eyeGlow(halos, d);
    if (BIG.st === "hold") BIG.on.lines.forEach((L, i) => lineDraw(L, i, 1, 0, halos, CREW.line)); // still tied down (17o)
    if (BIG.crew) crewDraw(halos);
    coverConcord(halos);
  }
}
// its people out on that deck: the suits of the spacewalk (17b) at this scale, moving by a scene's clock, a lamp on every helmet. Each one either
//   walks:      { from, to: [ahead, right] on it, t: [first, last] second, look (RAIDER_LOOKS) }
//   or comes down a line to your ship: { line: which, t: [starts, lets go, over your roof], look }
const CREW = {
  k: 1 / BRIDGE.unit,
  floor: 1.6, // their deck
  foot: 0.52, // from the middle of a suit to its soles
  step: 7.5,
  swing: 0.5, // of the legs
  line: 0.03, // how thick the lines are with people on them (cells to either side)
  hang: 0.23, // how far under the line the middle of him hangs
  go: [0.12, 0.84], // the part of the line he rides before he lets go
  roof: [2.3, 0.45, 1.5], // where he goes over your glass (ahead of her middle, to the side of the line, up)
  lamp: [226, 232, 244],
};
const crewModels = {};
const crewModel = look =>
  (crewModels[look] = crewModels[look] || {
    anim: Object.fromEntries(Object.entries(RAIDER_LOOKS[look].anim).map(([k, a]) => [k, { ...a, p: a.p.map(v => v * CREW.k) }])),
    boxes: RAIDER_LOOKS[look].boxes.map(b => b.map((v, i) => (i < 6 ? v * CREW.k : v))),
  });
// where one who walks is at t: his place on it, the way he goes, how far he leans back, his legs and arms
function crewWalk(m, t, i) {
  const C = CREW,
    u = clamp((t - m.t[0]) / (m.t[1] - m.t[0]), 0, 1),
    d = m.to.map((v, j) => v - m.from[j]),
    w = u > 0 && u < 1 ? Math.sin(t * C.step + i * 2) * C.swing : 0;
  return {
    at: [m.from[0] + d[0] * u, m.from[1] + d[1] * u, C.floor + C.foot * C.k + Math.abs(w) * 0.03],
    way: Math.atan2(d[1], d[0]),
    lean: 0,
    legs: [w, -w],
    arms: 0.4,
  };
}
// where one on a line is at t: hanging under it, slow at first, then he lets go and sails boots first over your roof; null once he is there
function crewRide(m, t) {
  const C = CREW,
    L = BIG.on.lines[m.line],
    [t0, t1, t2] = m.t;
  if (t >= t2) return null;
  const her = v => bigIn(toWorld([SH.x, SH.y, SH.z], SH.B, v)),
    b = her(L.to),
    u = clamp((t - t0) / (t1 - t0), 0, 1),
    s = C.go[0] + (C.go[1] - C.go[0]) * u * (1.5 - u * 0.5), // (fast at first, braking as he comes near)
    on = L.from.map((v, i) => v + (b[i] - v) * s - (i === 2 ? C.hang : 0)),
    k = clamp((t - t1) / (t2 - t1), 0, 1),
    over = her([C.roof[0], Math.sign(L.to[1]) * C.roof[1], C.roof[2]]);
  return {
    at: on.map((v, i) => v + (over[i] - v) * k + (i === 2 ? Math.sin(k * PI) * 0.25 : 0)),
    way: Math.atan2(b[1] - L.from[1], b[0] - L.from[0]),
    lean: 0.35 + smooth01(k * 1.6) * 0.75,
    legs: [0.35 + 0.3 * k, 0.15 + 0.6 * k],
    arms: 1.5 * (1 - smooth01(k * 2)),
  };
}
function crewDraw(halos) {
  const L = lifeOf(BIG.crew.scene),
    C = CREW;
  if (!L) return;
  BIG.crew.list.forEach((m, i) => {
    const q = m.t.length > 2 ? crewRide(m, L.t) : crewWalk(m, L.t, i);
    if (!q) return;
    const c = Math.cos(q.lean),
      s = Math.sin(q.lean),
      ahead = turnedOn(Math.cos(q.way), Math.sin(q.way)),
      B = {
        f: ahead.map((v, j) => v * c + BIG.B.u[j] * s),
        r: turnedOn(-Math.sin(q.way), Math.cos(q.way)),
        u: BIG.B.u.map((v, j) => v * c - ahead[j] * s),
      },
      p = bigAt(q.at);
    drawModel(crewModel(m.look), p, B, {
      pose: { legL: q.legs[0], legR: q.legs[1], aim: q.arms, look: Math.sin(L.t * 0.7 + i) * 0.4 },
      dark: -0.5,
      light: bigGlint(),
    });
    const h = evaProj(...toWorld(p, B, [0.1 * C.k, 0, 0.5 * C.k]));
    if (h && !behind(h)) halos.push({ x: h[0], y: h[1], z: 0, r: clamp(20 / h[2], 1.4, 3.4) * RS, i: 0.5, c: C.lamp });
  });
}
// a direction along its deck (ahead, right), in the world
const turnedOn = (f, r) => BIG.B.f.map((v, i) => v * f + BIG.B.r[i] * r);
// the light its plates are drawn in: the fleet's while it hides; once you have found it, so that you can read its shape
function bigGlint() {
  const [a, b, c] = BIGS.glint,
    to = norm3([EC.x - BIG.x, EC.y - BIG.y, EC.z - BIG.z]),
    L = spaceKey();
  return norm3(L.map((v, i) => v * (1 - BIG.seen) + (to[i] * a + BIG.B.u[i] * b + BIG.B.r[i] * c) * BIG.seen));
}
// its searchlights, over all that is drawn: the last thing
function beamsDraw(halos) {
  if (!BIG.on || BIG.st === "lie" || !rowLit("eye")) return;
  BIG.on.beams.forEach((v, i) => beamShow(halos, bigAt(v), BIG.beams[i].d));
}
// your hull in a searchlight, for drawModel: lit from where the light comes
function foundLight() {
  if (!BIG.on || BIG.onYou < 0.05) return null;
  const a = bigAt(BIG.on.beams[0]);
  return { light: norm3([a[0] - SH.x, a[1] - SH.y, a[2] - SH.z]), dark: -0.9 * BIG.onYou };
}
// the red slit of its bridge glows along its length
function eyeGlow(halos, d) {
  const [x, y, z] = BIG.on.eye;
  for (const k of [-0.66, 0, 0.66]) {
    const q = evaProj(...bigAt([x, y + k * 7, z]));
    if (q && !behind(q)) halos.push({ x: q[0], y: q[1], z: 0, r: clamp(260 / d, 2.5, 9) * RS, i: 0.4, c: [255, 60, 45] });
  }
}
// is a spot of the picture (x, y, depth) hidden behind something nearer
const behind = q => {
  const x = q[0] | 0,
    y = q[1] | 0;
  return x >= 0 && y >= 0 && x < W && y < H && ZBUF[y * W + x] > 1.03 / q[2];
};
// the Concord's glow goes out as far as this ship covers it
function coverConcord(halos) {
  const h = halos.find(q => q.concord);
  if (!h) return;
  let n = 0;
  const far = 1 / 2500,
    rp = h.r / 2.6;
  for (let i = 0; i < 9; i++) {
    const x = (h.x + ((i % 3) - 1) * rp * 0.7) | 0,
      y = (h.y + (((i / 3) | 0) - 1) * rp * 0.7) | 0;
    if (x >= 0 && y >= 0 && x < W && y < H && ZBUF[y * W + x] > far) n++;
  }
  h.i *= 1 - (n / 9) * 0.9;
}
// a searchlight: its lamp glares when it looks your way, its beam lights the dark it goes through
function beamShow(halos, a, d) {
  const S = BIGS.beam,
    q = evaProj(...a),
    to = norm3([EC.x - a[0], EC.y - a[1], EC.z - a[2]]),
    at = Math.max(0, dot3(d, to));
  beamDraw(a, d, S.len, S.wide, S.k);
  if (q && !behind(q))
    halos.push({ x: q[0], y: q[1], z: 0, r: (clamp(150 / q[2], 1.6, 5) + 6 * at ** 90) * RS, i: 0.5 + 0.5 * at ** 90, c: S.c });
}
// light every colour code by n of 16 steps: black turns to a faint slate, the rest goes up its own ramp (made once)
const LIGHTEN = Array.from({ length: 16 }, (_, n) => {
  const t = new Uint16Array(XN);
  for (let v = 0; v < XN; v++) {
    const b = XB(v),
      c = ((v - b) / NL) | 0,
      li = (v - b) % NL;
    t[v] =
      v < 16 || !n ? v : b === 16 && c === 0 ? 16 + 14 * NL + 39 - Math.round(n * 1.25) : v - Math.min(li, Math.round(n * 1.6));
  }
  return t;
});
// a cone of light from a along the unit direction d, len long, `wide` cells wider either side with every cell of it: what lies in it is
// lighter, the empty dark a little too; k: how strong at the lamp
function beamDraw(a, d, len, wide, k) {
  const at = t => a.map((v, i) => v + d[i] * t),
    cz = p => (p[0] - EC.x) * EC.f[0] + (p[1] - EC.y) * EC.f[1] + (p[2] - EC.z) * EC.f[2],
    z0 = cz(a),
    z1 = cz(at(len)),
    near = 1;
  if (z0 < near && z1 < near) return;
  const t0 = z0 < near ? (len * (near - z0)) / (z1 - z0) : 0,
    t1 = z1 < near ? (len * (z0 - near)) / (z0 - z1) : len,
    p = evaProj(...at(t0)),
    q = evaProj(...at(t1));
  if (!p || !q) return;
  const wp = ((0.5 + t0 * wide) * EC.fv) / p[2],
    wq = ((0.5 + t1 * wide) * EC.fv) / q[2],
    ax = q[0] - p[0],
    ay = q[1] - p[1],
    L = Math.hypot(ax, ay);
  if (L < 3) return;
  const wm = Math.min(W, Math.max(wp, wq)),
    y0 = Math.max(0, Math.floor(Math.min(p[1], q[1]) - wm)),
    y1 = Math.min(H - 1, Math.ceil(Math.max(p[1], q[1]) + wm)),
    flat = Math.abs(ay) < 1e-3 * L;
  for (let y = y0; y <= y1; y++) {
    // the part of the row between the cone's edges
    const m = p[0] + ((y - p[1]) * ax) / (flat ? L * L : ay),
      h = flat ? W * 2 : (wm * L) / Math.abs(ay),
      xa = Math.max(0, Math.floor(m - h)),
      xb = Math.min(W - 1, Math.ceil(m + h));
    for (let x = xa; x <= xb; x++) {
      const dx = x - p[0],
        dy = y - p[1],
        s = (dx * ax + dy * ay) / (L * L);
      if (s < 0 || s > 1) continue;
      const w = wp + (wq - wp) * s,
        v = Math.abs(dx * ay - dy * ax) / L;
      if (v >= w) continue;
      const iz = (1 - s) / p[2] + s / q[2],
        i = y * W + x;
      if (ZBUF[i] > iz) continue; // behind something
      const t = t0 + ((t1 - t0) * (s / q[2])) / iz,
        g = k * (1 - (v / w) ** 2) * (1 - t / len) ** 1.4 * Math.min(1, w / 2),
        n = (g * 15 + BAY[((y & 3) << 2) | (x & 3)]) | 0;
      if (n > 0) FB[i] = LIGHTEN[Math.min(15, n)][FB[i]];
    }
  }
}

// ---- the raiders come by first ----
// one that waited aboard it comes off it now, from where it is by now
function bigLaunch(e) {
  [e.x, e.y, e.z] = bigAt(e.from);
  [e.vx, e.vy, e.vz] = BIG.v.map((v, i) => v + BIG.B.u[i] * 14 + BIG.B.f[i] * 16);
  e.B = squareUp({ f: norm3([SH.x - e.x, SH.y - e.y, SH.z - e.z]), u: [0, 0, 1], r: [0, 0, 0] });
  e.from = null;
}
// a raider with `pass` (-1 left, 1 right) comes straight at you and goes past close by before it fights: its wash shakes you. True while it does
const PASS = { by: 5.6, over: 1.1, speed: 74, turn: 2.6, shake: 0.5, most: 9 };
function passTick(e, dt) {
  const P0 = e.pass;
  if (!P0) return false;
  P0.t = (P0.t || 0) + dt;
  const R = SH.B.r,
    U = SH.B.u,
    to = [SH.x - e.x, SH.y - e.y, SH.z - e.z],
    d = Math.hypot(...to),
    tt = Math.min(2.5, d / PASS.speed),
    goal = [0, 1, 2].map(
      i => [SH.x, SH.y, SH.z][i] + [SH.vx, SH.vy, SH.vz][i] * tt + R[i] * P0.side * PASS.by + U[i] * PASS.over + e.B.f[i] * 14,
    ),
    gone = dot3(to, e.B.f) < 0 && d < 40;
  turnToward(e.B, norm3([goal[0] - e.x, goal[1] - e.y, goal[2] - e.z]), PASS.turn * dt);
  for (let i = 0; i < 3; i++) {
    const v = ["vx", "vy", "vz"][i];
    e[v] += (e.B.f[i] * PASS.speed - e[v]) * Math.min(1, dt * 3);
    e[["x", "y", "z"][i]] += e[v] * dt;
  }
  if (!P0.heard && d < 45) ((P0.heard = true), sfx("flyby", 0.9));
  if (gone && !P0.by) {
    P0.by = true;
    SH.shake = Math.max(SH.shake || 0, PASS.shake);
    SH.lurch = R.map(v => -v * P0.side * 0.5);
    rumble(260, 0.5, 0.5);
    emit("raiderpass", { e });
  }
  if ((gone && d > 14) || P0.t > PASS.most) {
    e.pass = null;
    [e.mode, e.modeT, e.away] = ["break", 1.1, norm3(R.map((v, i) => v * P0.side * 0.8 + U[i] * 0.4 + e.B.f[i]))];
  }
  return true;
}
// a raider's drive leaves a line of light in the dark that fades behind it, so you can follow it with your eye
const TRAIL = { n: 26, step: 0.035, c: 18, fade: 0.62 };
function trailTick(e, dt) {
  const L = (e.trail = e.trail || []);
  if ((e.trailT = (e.trailT || 0) - dt) > 0) return;
  e.trailT = TRAIL.step;
  L.unshift(toWorld([e.x, e.y, e.z], e.B, [-2.4, 0, 0]));
  if (L.length > TRAIL.n) L.pop();
}
// draw it, from the drive back
function trailDraw(e) {
  const L = e.trail;
  if (!L || L.length < 2) return;
  let a = toWorld([e.x, e.y, e.z], e.B, [-2.4, 0, 0]);
  for (let i = 0; i < L.length; i++) {
    streak3(a, L[i], TRAIL.c, 1 + i * TRAIL.fade);
    a = L[i];
  }
}

// the sounds of it
Object.assign(SFX, {
  // a row of big lamps coming on: a relay's clunk and the hum of the tubes
  lamprow: (nz, tone) => {
    nz(0.05, 1800, 500, 0.3, "lowpass", 0.8);
    tone("sine", 88, 60, 0.22, 0.35);
    tone("sawtooth", 118, 118, 0.7, 0.03, 0.06);
    tone("square", 236, 236, 0.5, 0.012, 0.1);
  },
  // a searchlight finds you: a hard electric tick and a thin whine
  searchlit: (nz, tone) => {
    nz(0.03, 5200, 2600, 0.12, "bandpass", 2);
    tone("sine", 1450, 1380, 0.5, 0.025, 0.01);
  },
  // a raider going past close by: its drive rises, tears past, and falls away
  flyby: (nz, tone) => {
    nz(0.55, 500, 2600, 0.2, "bandpass", 0.9);
    nz(0.9, 2800, 260, 0.5, "bandpass", 0.8, 0.45);
    tone("sawtooth", 210, 260, 0.5, 0.08);
    tone("sawtooth", 250, 62, 0.95, 0.16, 0.48);
    tone("sine", 120, 34, 0.8, 0.3, 0.46);
  },
});
// a new flight or a new game starts without one; a level that is your ship on its deck has it round her
on("newgame", () => (BIG.on = BIG.crew = null));
on("built", () => {
  const C = LEVEL.bridge;
  if (C && C.caught) {
    if (BIG.on !== C.caught || BIG.st !== "hold") bigHold(C.caught);
  } else if (MODE !== "ship") BIG.on = null;
});

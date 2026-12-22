// ===== a battle in the sky over the deck you walk on (levels with `hull`, 17y): the Concord's patrol comes for the big ship =====
// The flow of the crossing (18ze) says what stage it is in and where a run of fire or a ship comes down; this file flies it, draws it
// and makes its light and its noise. Everything here is in the level's own cells (x east, y south, z up), drawn by the space drawers
// through deckDraw (17y). Numbers, ships and paths: content/space/deck-battle.js. Close by a ship is painted plate by plate as the
// yard is (13v), far off it is plain boxes (17a), farther still a light.
const SKYF = {
  stage: "", // "" none; "far" flashes among the stars; "lamps" their patrol is close, its lights in a row; "near" over your head; "after" it moves off
  t: 0, // seconds into the stage
  luck: 7, // its own seeded chance, so a battle is the same battle every time
  kit: {}, // the ships' looks at this scale, by name
  ships: [], // in the air now: { k, at(t), t, end, tail: who it is after, ... }
  line: [], // the patrol's row of lights
  guns: [], // the big ship's own
  flak: [], // and its small ones
  parked: [], // raiders still standing on the deck
  bolts: [], // rounds on their way
  puffs: [], // fire, smoke and flashes
  bits: [], // pieces falling
  marks: [], // where rounds hit the plates
  flashes: [], // what lights the deck for a moment
  runs: [], // runs of fire over the deck
  at: [0, 0], // what the row's beams feel about: where you stand, a moment late
  crash: null, // the ship that comes down, and what is left of it
  stack: [], // the containers it ploughs into
  ground: { of: null, was: new Map(), under: [] }, // the floor heights the battle changed, and what is under that stack
  next: { pass: 0, gun: 0, boom: 0, glim: 0, hit: 0 },
  low: new Set(), // the low passes flown
  done: new Set(), // what of it is in this frame already, painted before the yard
  last: -1, // the pass flown last
};
const SKYG = { soft: 2, smoke: false }, // a glow and a cloud, as fxBlob wants them
  SKYS = { soft: 1.6, smoke: true };
// the next number of the battle's own luck, 0 to 1
const skyLuck = (a = 0, b = 1) => a + ((SKYF.luck = (SKYF.luck * 16807) % 2147483647) / 2147483647) * (b - a);
const skyUp = p => [p[0], p[1], p[2]];
// how far a place is from your eyes
const skyOff = p => Math.hypot(p[0] - P.x, p[1] - P.y, p[2] - DECK_BATTLE.deck - 0.6);

// ---- what it does ----
// what the battle does from now on (a stage's name, "" for nothing)
function skyFight(stage) {
  const D = DECK_BATTLE,
    was = SKYF.stage;
  SKYF.stage = stage;
  SKYF.t = 0;
  if (!stage || !SKYF.guns.length) skyClear();
  if (stage === "lamps") {
    SKYF.line = Array.from({ length: D.line.n }, (_, i) => ({ i, t: (i + 1 - D.line.n) * D.line.wait }));
    SKYF.at = [P.x, P.y];
  }
  if (stage !== "near") return;
  SKYF.next = { pass: D.passes.first, gun: D.guns.wake, boom: 4.5, glim: 0.4, hit: 0.1 };
  // the row breaks and comes over the deck, the nearest first
  SKYF.line.forEach((l, i) => {
    const p = lineAt(l),
      way = [p, [p[0] + 6, p[1] + 26, p[2] + 2], [p[0] + 20, 34, 15 + (i % 2) * 7], [p[0] + 46, 120, 44], [p[0] + 80, 260, 120]];
    if (was === "lamps") skySend("patrol", way, 4.6 + i * 0.35, { wait: i * 0.45, ease: 1.7 });
  });
  SKYF.line = [];
  for (const d of D.dogs) for (const [i, k] of d.of.entries()) skyDog(d, k, i);
}
// nothing in the air, nothing on the deck but the guns and the raiders that stand there
function skyClear() {
  const D = DECK_BATTLE;
  crashUndo();
  stackStand();
  for (const k of ["ships", "line", "bolts", "puffs", "bits", "marks", "flashes", "runs"]) SKYF[k] = [];
  SKYF.luck = 7;
  SKYF.last = -1;
  SKYF.low.clear();
  SKYF.guns = D.guns.at.map(([x, y, z], i) => ({
    p: [x, y, z],
    yaw: x > 105 ? PI : y < 30 ? -PI / 2 : PI / 2,
    up: 0,
    kick: [0, 0],
    shot: -1,
    aim: null,
    i,
  }));
  SKYF.flak = D.flak.at.map((p, i) => ({ p, on: 0, wait: 0.6 + i * 0.35, next: 0, of: null }));
  SKYF.parked = D.parked.map(p => ({ ...p, B: basis3((p.fa * PI) / 180, 0), p: [...p.at, D.deck + D.stand] }));
  for (const g of SKYF.guns) bigGunTick(g, 0); // (a frame may be drawn before the first of them)
}
// a place on a smooth way through points P, u from 0 to 1
function skyWay(P, u) {
  const n = P.length - 1,
    s = clamp(u, 0, 1) * n,
    i = Math.min(n - 1, s | 0),
    t = s - i,
    a = P[Math.max(0, i - 1)],
    b = P[i],
    c = P[i + 1],
    d = P[Math.min(n, i + 2)],
    v = [0, 0, 0];
  for (let k = 0; k < 3; k++)
    v[k] =
      0.5 *
      (2 * b[k] +
        (c[k] - a[k]) * t +
        (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
        (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
  return v;
}
// send a ship along a way of points in `time` seconds: o.wait before it sets out, o.ease: over 1 it starts slowly, o.tail: who it is after
function skySend(k, way, time, o = {}) {
  const s = { k, t: -(o.wait || 0), end: time, ease: o.ease || 1, fire: skyLuck(0.3, 0.9), ...o };
  s.at = t => skyWay(way, (Math.max(0, t) / time) ** s.ease);
  SKYF.ships.push(s);
  return s;
}
// one of a pair that fights up there all the time: the first on a winding way round its place, the second on its tail
function skyDog(d, k, i) {
  const lag = i * DECK_BATTLE.tail,
    s = { k, t: skyLuck(0, 40), end: Infinity, fire: skyLuck(0.3, 1.5), dog: d, lag, back: 0, gone: 0 };
  s.at = t => {
    const a = (t - lag) * d.w,
      k = 1 + 2.6 * s.back * s.back + (SKYF.stage === "after" ? SKYF.t * 0.16 : 0),
      off = SKYF.stage === "after" ? SKYF.t * 26 : 0;
    return [
      d.at[0] + off + d.r[0] * k * Math.sin(a + d.ph) + i * 4,
      d.at[1] + d.r[1] * k * Math.sin(a * (d.flat ? 0.93 : 1.37) + d.ph * 2),
      d.at[2] * k + off * 0.25 + d.r[2] * Math.sin(a * 0.83 + d.ph * 1.7) + i * 3,
    ];
  };
  if (i) {
    s.tail = SKYF.ships[SKYF.ships.length - 1];
    s.t = s.tail.t;
  }
  SKYF.ships.push(s);
}
// where a ship is and how it sits, leaning into its turns; kept on it: p, v, B
function skyPose(s) {
  const h = 0.06,
    a = s.at(s.t - h),
    b = s.at(s.t + h),
    c = s.at(s.t + 3 * h);
  s.p = s.at(s.t);
  s.v = [0, 1, 2].map(i => (b[i] - a[i]) / (2 * h));
  const yaw = Math.atan2(b[1] - a[1], b[0] - a[0]),
    turn = angDiff(yaw, Math.atan2(c[1] - b[1], c[0] - b[0])) / (2 * h),
    flat = Math.hypot(s.v[0], s.v[1]);
  if (flat < 2 && Math.abs(s.v[2]) < 6) return void (s.B = s.B || basis3(yaw, 0)); // (hardly moving: it keeps its nose where it was)
  const lean = clamp(-turn * 0.85, -1.25, 1.25);
  s.roll = s.roll == null ? lean : s.roll + (lean - s.roll) * 0.12;
  s.B = basis3(yaw, Math.atan2(s.v[2], flat) * (s.nose ?? 1), s.roll + (s.spin || 0));
}
// each frame of it
function skyTick(dt) {
  const D = DECK_BATTLE,
    N = SKYF.next,
    near = SKYF.stage === "near";
  SKYF.t += dt;
  for (const l of SKYF.line) l.t += dt;
  SKYF.at = SKYF.at.map((v, i) => v + ((i ? P.y : P.x) - v) * Math.min(1, dt * 0.8));
  for (const s of SKYF.ships) skyShipTick(s, dt);
  SKYF.ships = SKYF.ships.filter(s => s.t < s.end);
  for (const g of SKYF.guns) bigGunTick(g, dt);
  if (near) {
    if ((N.pass -= dt) <= 0) skyPass();
    if (SKYF.t > 0.5) skyLow();
    if ((N.gun -= dt) <= 0) bigGunPair();
    if ((N.boom -= dt) <= 0) skyLoss();
    if ((N.glim -= dt) <= 0) skyGlim();
    if ((N.hit -= dt) <= 0) towerHit();
    for (const f of SKYF.flak) flakGunTick(f, dt);
    for (const p of SKYF.parked) if (!p.gone && SKYF.t > p.go) raiderUp(p);
  }
  for (const r of SKYF.runs) strafeTick(r, dt);
  SKYF.runs = SKYF.runs.filter(r => r.t < r.end);
  if (SKYF.crash) crashTick(SKYF.crash, dt);
  boltTick(dt);
  bitTick(dt);
  for (const p of SKYF.puffs) {
    p.age += dt;
    for (let i = 0; i < 3; i++) p.p[i] += p.v[i] * dt;
    const slow = 1 - Math.min(1, p.drag * dt);
    for (let i = 0; i < 3; i++) p.v[i] *= slow;
    if (p.p[2] < D.deck + 0.2) p.p[2] = D.deck + 0.2;
  }
  SKYF.puffs = SKYF.puffs.filter(p => p.age < p.life);
  for (const f of SKYF.flashes) f.t += dt;
  SKYF.flashes = SKYF.flashes.filter(f => f.t < f.life);
  for (const m of SKYF.marks) m.t += dt;
}
on("built", () => {
  SKYF.kit = {};
  SKYF.crash = null;
  SKYF.stage = "";
  if (HD.on) skyClear();
});
on("reset", () => HD.on && skyFight(""));
on("tick", d => HD.on && skyTick(d.dt));

// ---- ships ----
// one ship's frame: where it is, its fire at the one it is after, the hum of it close over you
function skyShipTick(s, dt) {
  s.t += dt;
  if (s.t < 0) return;
  if (s.gone > 0) {
    if ((s.gone -= dt) <= 0) s.back = 1; // (back from far off, in the place of the one that was lost)
    return;
  }
  if (s.back > 0) s.back = Math.max(0, s.back - dt / 4);
  skyPose(s);
  const T = DECK_BATTLE.trail;
  s.trail = s.trail || [];
  if ((s.mark = (s.mark || 0) - dt) <= 0) {
    s.mark = T.every;
    s.trail.unshift(skyUp(s.p));
    if (s.trail.length > T.n) s.trail.pop();
  }
  const off = skyOff(s.p);
  if (off < 34 && !s.heard) {
    s.heard = true;
    sfx("hullpass", clamp(1.15 - off / 40, 0.3, 1));
  } else if (off > 70) s.heard = false; // (it comes round again)
  if (off < 15) P.shake = Math.max(P.shake, 0.1 * (1 - off / 18));
  if (s.low) lowTick(s, dt, off);
  if (s.burn) {
    // (one that comes past close by burns from a torn drive; one high up is a ball of fire)
    const [from, r0, r1] = s.low ? [toWorld(s.p, s.B, [-8, 3.4, 0.6]), 0.35, 1.15] : [s.p, 1.6, 3.4];
    for (let i = 0; i < 2; i++) skyPuff("fire", from.map(v => v + skyLuck(-r0, r0) * 0.8), s.v.map(v => v * (s.low ? 0.72 : 0.35)), r0, r1, 0.5); // prettier-ignore
    if (s.low && skyLuck() < 0.4)
      skyPuff(
        "smoke",
        from,
        s.v.map(v => v * 0.5),
        0.6,
        2.4,
        1.1,
      );
  }
  if (!s.tail || !s.tail.p || s.tail.gone > 0 || (s.fire -= dt) > 0) return;
  const B = DECK_BATTLE.burst;
  s.shots = (s.shots || 0) + 1;
  s.fire = s.shots % B.n ? B.gap : skyLuck(...B.every);
  const K = DECK_BATTLE.bolt[s.k.startsWith("raider") ? "raider" : "patrol"],
    nose = toWorld(s.p, s.B, [10, 0, -1]),
    d = Math.hypot(...s.tail.p.map((v, i) => v - nose[i])),
    lead = s.tail.p.map((v, i) => v + (s.tail.v[i] * d) / K.speed + skyLuck(-2.2, 2.2));
  skyBolt(nose, lead, K, d / K.speed + (skyLuck() < 0.3 ? 0 : 0.7), skyLuck() < 0.3 ? 0.8 : 0);
}
// the next one that comes over you, and whoever is on its tail
function skyPass() {
  const Q = DECK_BATTLE.passes,
    n = Q.list.length,
    i = (SKYF.last + 1 + ((skyLuck() * (n - 1)) | 0)) % n,
    q = Q.list[i],
    flip = skyLuck() < 0.5 ? -1 : 1,
    way = q.path.map(([x, y, z]) => (q.you ? [P.x + x, P.y + y * flip, z] : [x, flip < 0 ? 61 - y : y, z])),
    s = skySend(q.ship, way, q.time);
  SKYF.last = i;
  SKYF.next.pass = skyLuck(...Q.gap);
  if (q.after) skySend(q.after, way.map(([x, y, z]) => [x + 3, y + 5, z + 4]), q.time, { wait: 0.62, tail: s }); // prettier-ignore
}
// on each stretch of the way one raider flees low between the stacks before you, a patrol boat on its tail
function skyLow() {
  const L = DECK_BATTLE.low,
    c = SKYF.crash;
  if (c && c.t > 0.5 && c.t !== Infinity) return; // (never in front of the ship that comes down)
  for (const q of L.list) {
    if (SKYF.low.has(q) || P.x < q.from || P.x > q.to) continue;
    SKYF.low.add(q);
    SKYF.next.pass = Math.max(SKYF.next.pass, L.time); // (nothing else comes over you just then)
    const s = skySend("raider", q.path, L.time, { low: true, burn: true });
    skySend("patrol", q.path.map(([x, y, z]) => [x + 1.5, y, z + 0.5]), L.time, { low: true, wait: L.lag, tail: s, fire: 0.1 }); // prettier-ignore
  }
}
// a low pass's frame over the deck: dust and bits fly up behind it, the plates shake, its drives beat through your boots
function lowTick(s, dt, off) {
  const L = DECK_BATTLE.low,
    [x, y, z] = s.p;
  if (z > L.under) return;
  P.shake = Math.max(P.shake, L.shake * clamp(1.25 - off / 34, 0, 1));
  if (!s.beat) {
    s.beat = true;
    sfx("lowpass", clamp(1.35 - off / 45, 0.35, 1));
  }
  if (solid(x, y)) return;
  const floor = riseAt(x, y);
  for (let i = 0; i < 2; i++)
    skyPuff("smoke", [x + skyLuck(-6, 6), y + skyLuck(-6, 6), floor + 0.3], [s.v[0] * 0.25 + skyLuck(-5, 5), s.v[1] * 0.25 + skyLuck(-5, 5), 1.2], 0.4, 2.2, 1.1); // prettier-ignore
  fxBurst("spark", x + skyLuck(-5, 5), y + skyLuck(-5, 5), 0.05, 2, 7, 0.7, {
    dir: [s.v[0] / 50, s.v[1] / 50, 0.5],
    spread: 0.9,
  });
  if (skyLuck() < dt * 9)
    skyBit([x + skyLuck(-5, 5), y + skyLuck(-3, 3), floor + 0.3], [s.v[0] * 0.3, s.v[1] * 0.3, skyLuck(4, 9)], 0.12);
}
// where a boat on station hangs: it comes in from outside, and leaves again when the fight moves off
function watchAt(w) {
  const a = TIME * w.w,
    out = SKYF.stage === "near" ? 1 - smooth01(SKYF.t / 3.5) : smooth01(SKYF.t / 6);
  return [
    w.at[0] + Math.sin(a) * w.sway[0],
    w.at[1] + Math.cos(a * 0.8) * w.sway[1] + Math.sign(w.at[1] - 30) * out * 130,
    w.at[2] + Math.sin(a * 1.3) * w.sway[2] + out * 30,
  ];
}
// whether they are there now
const watchOn = () => SKYF.stage === "near" || (SKYF.stage === "after" && SKYF.t < 6);
// one of those above is lost: it goes up, and another comes in its place from far off
function skyLoss() {
  const up = SKYF.ships.filter(s => s.dog && !s.tail && !(s.gone > 0) && s.p);
  SKYF.next.boom = skyLuck(6, 11);
  if (!up.length) return;
  const s = up[(skyLuck() * up.length) | 0];
  skyBoom(s.p, 9, s.v);
  s.gone = 4;
  s.trail = [];
}
// the patrol fires at the tower, over your head: as they open fire all of the row at once, later a round now and then
function towerHit() {
  const H = DECK_BATTLE.hits,
    K = DECK_BATTLE.bolt.patrol,
    p = [H.x, skyLuck(...H.y), skyLuck(...H.z)],
    row = SKYF.t < H.volley.for && SKYF.ships.filter(s => s.k === "patrol" && s.p && !s.dog),
    from =
      row && row.length
        ? row[(skyLuck() * row.length) | 0].p
        : [p[0] - skyLuck(30, 60), p[1] + skyLuck(-40, 40), p[2] + skyLuck(6, 26)],
    size = skyLuck(...H.size),
    off = Math.hypot(...p.map((v, i) => v - from[i])),
    gap = 0.07;
  SKYF.next.hit = skyLuck(...(SKYF.t < H.volley.for ? H.volley.every : H.every));
  for (let n = 0; n < H.burst; n++) {
    const q = [H.x, p[1] + skyLuck(-1.8, 1.8) * n, p[2] + skyLuck(-1.4, 1.4) * n],
      a = from.map((v, i) => v - ((p[i] - v) / off) * K.speed * gap * n);
    skyBolt(a, q, K, off / K.speed + gap * n, () => towerBurst(q, n ? size * 0.55 : size));
  }
}
// a round bursts on the tower's face, and a few pieces come off it
function towerBurst(p, size) {
  skyPuff("cold", p, [-2, 0, 0], size * 0.8, size * 1.5, 0.16);
  for (let i = 0; i < 6; i++) skyPuff("fire", p, [-skyLuck(1, 6), skyLuck(-4, 4), skyLuck(-3, 4)], size * 0.2, size * 0.7, 0.7);
  SKYF.flashes.push({ p: [p[0] - 2, p[1], p[2]], k: 1.2 + size * 0.3, t: 0, life: 0.3, r: 9 + size * 4 });
  if (size < 2.3) return;
  for (let i = 0; i < 3; i++) skyBit(p, [-skyLuck(3, 9), skyLuck(-4, 4), skyLuck(0, 5)], size * 0.16);
  sfx("fargone", clamp(1 - skyOff(p) / 130, 0.15, 0.7));
}
// something goes up out of sight, low over the edge of the deck
function skyGlim() {
  const G = DECK_BATTLE.glim,
    a = skyLuck(0, 6.28),
    e = skyLuck(0.05, 0.42),
    p = [P.x + Math.cos(a) * Math.cos(e) * G.far, P.y + Math.sin(a) * Math.cos(e) * G.far, Math.sin(e) * G.far],
    size = skyLuck(...G.size);
  SKYF.next.glim = skyLuck(...G.every);
  skyPuff("flash", p, [0, 0, 0], size, size * 1.7, 0.4);
  skyPuff("fire", p, [0, 0, 0], size * 0.5, size, 0.9);
  SKYF.flashes.push({ p, k: G.k * skyLuck(0.5, 1), t: 0, life: 0.4, cold: skyLuck() < 0.4 });
}
// a raider that stood on the deck goes up
function raiderUp(p) {
  p.gone = true;
  skySend(p.ship, p.path.map(skyUp), DECK_BATTLE.lift, { ease: 2.3, nose: 0.6 }).B = p.B;
  sfx("raiderup", clamp(1.3 - skyOff(p.p) / 70, 0.35, 1));
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * 6.28;
    skyPuff(
      "smoke",
      [p.p[0] + Math.cos(a) * 3, p.p[1] + Math.sin(a) * 3, 1.4],
      [Math.cos(a) * 11, Math.sin(a) * 11, 0.4],
      1.2,
      3.6,
      1.4,
    );
  }
  SKYF.flashes.push({ p: [p.p[0], p.p[1], 2], k: 1.1, t: 0, life: 1.2 });
}
// where a boat of the row is: it rises behind the containers and drifts along the deck
function lineAt(l) {
  const L = DECK_BATTLE.line,
    u = clamp(l.t / L.time, 0, 1),
    k = u * u * (3 - 2 * u);
  return [
    L.x[0] + l.i * L.x[1] + L.drift * Math.max(0, l.t),
    L.from[0] + (L.to[0] - L.from[0]) * k + Math.sin(l.i * 2.1) * 5,
    L.from[1] + (L.to[1] - L.from[1]) * k + Math.sin(TIME * 0.5 + l.i * 1.7) * 0.8 + ((l.i * 5) % 3),
  ];
}
// where a beam falls on the deck now: one of the row's, or of a boat on station (L: which of the two)
function beamAt(b, L = DECK_BATTLE.line) {
  const [x, y] = skyWay(b.way, (Math.max(0, SKYF.t - L.on) / L.loop) % 1);
  return [SKYF.at[0] + x, SKYF.at[1] + y, DECK_BATTLE.deck];
}

// ---- the big ship's guns ----
// two of them take aim and fire: one from each side in turn
function bigGunPair() {
  const G = DECK_BATTLE.guns,
    side = (SKYF.side = 1 - (SKYF.side || 0)),
    g = SKYF.guns.filter(g => g.i % 2 === 0 || side)[(skyLuck() * (side ? 6 : 3)) | 0] || SKYF.guns[0],
    up = SKYF.ships.filter(s => s.p && s.p[2] > 24 && !(s.gone > 0)),
    s = up[(skyLuck() * up.length) | 0];
  SKYF.next.gun = skyLuck(...G.every);
  g.aim = s ? s.p.map((v, i) => v + s.v[i] * 0.7) : [g.p[0], 30, 140];
  g.shot = 0.42;
}
// one gun's frame: it rises when the fight comes, turns to where it aims, fires its two barrels one after the other
function bigGunTick(g, dt) {
  const G = DECK_BATTLE.guns,
    on = SKYF.stage === "near" || (SKYF.stage === "after" && SKYF.t < 7);
  g.up += ((on ? 1 : 0) - g.up) * Math.min(1, (dt * 2.6) / G.wake);
  for (const i of [0, 1]) g.kick[i] = Math.max(0, g.kick[i] - dt * 2.2);
  const p = g.p,
    a = g.aim;
  if (a) g.yaw += clamp(angDiff(g.yaw, Math.atan2(a[1] - p[1], a[0] - p[0])), -dt * 2.4, dt * 2.4);
  const up = a ? clamp(Math.atan2(a[2] - p[2], Math.hypot(a[0] - p[0], a[1] - p[1])), 0.25, 1.25) : 0.6;
  g.pitch = (g.pitch || 0) + (up * g.up - (g.pitch || 0)) * Math.min(1, dt * 5);
  g.B = basis3(g.yaw, g.pitch);
  if (g.shot < 0 || !a) return;
  const was = g.shot;
  g.shot -= dt;
  for (const [i, at] of [
    [0, 0.16],
    [1, 0],
  ])
    if (was > at && g.shot <= at) {
      const m = toWorld(p, g.B, [15.4, i ? 1.5 : -1.5, 0]),
        d = Math.hypot(...a.map((v, j) => v - m[j]));
      g.kick[i] = 1;
      skyBolt(m, a.map(v => v + skyLuck(-7, 7)), { ...DECK_BATTLE.bolt.guns, speed: G.speed, len: G.len, wide: G.wide }, d / G.speed, skyLuck() < 0.55 ? 2.4 : 0); // prettier-ignore
      skyPuff("flash", m, [0, 0, 0], 3.4, 5.5, 0.13);
      for (let k = 0; k < 4; k++)
        skyPuff(
          "fire",
          m,
          g.B.f.map(v => v * skyLuck(8, 26) + skyLuck(-2, 2)),
          1,
          2.6,
          0.35,
        );
      SKYF.flashes.push({ p: m, ...G.flash, t: 0 });
      const off = skyOff(m);
      sfx("deckgun", clamp(1.25 - off / 95, 0.3, 1));
      P.shake = Math.max(P.shake, 0.09 * clamp(1.3 - off / 60, 0, 1));
    }
}

// one of its small guns: it picks a ship, follows it with a line of light for a while, and rests
function flakGunTick(f, dt) {
  const F = DECK_BATTLE.flak;
  if (f.on <= 0) {
    if ((f.wait -= dt) > 0) return;
    const up = SKYF.ships.filter(s => s.k === "patrol" && s.p && !(s.gone > 0));
    f.wait = skyLuck(...F.rest);
    f.on = skyLuck(...F.hold);
    f.of = up[(skyLuck() * up.length) | 0] || null;
    f.wild = [skyLuck(-9, 9), skyLuck(-9, 9), skyLuck(-5, 7)];
  }
  f.on -= dt;
  const s = f.of;
  if (!s || !s.p || s.gone > 0) return;
  for (f.next -= dt; f.next <= 0; f.next += 1 / F.rate) {
    const d = Math.hypot(...s.p.map((v, i) => v - f.p[i])),
      to = s.p.map((v, i) => v + (s.v[i] * d) / F.bolt.speed + f.wild[i] * clamp(f.on, 0.15, 1) + skyLuck(-1.2, 1.2));
    skyBolt(f.p, to, F.bolt, d / F.bolt.speed + skyLuck(-0.1, 0.35), skyLuck() < 0.12 ? 2.1 : 0);
  }
}

// ---- rounds, fire, pieces ----
// a round from a to b that lives `life` seconds; boom: how big it bursts at its end (0: not at all)
function skyBolt(a, b, K, life, boom = 0) {
  const d = norm3(b.map((v, i) => v - a[i]));
  SKYF.bolts.push({ p: skyUp(a), d, K, life, boom });
}
// move the rounds; whatever bursts, bursts
function boltTick(dt) {
  for (const b of SKYF.bolts) {
    for (let i = 0; i < 3; i++) b.p[i] += b.d[i] * b.K.speed * dt;
    if ((b.life -= dt) <= 0 && b.boom) b.boom.call ? b.boom() : skyBoom(b.p, b.boom);
  }
  SKYF.bolts = SKYF.bolts.filter(b => b.life > 0);
}
// a puff of fire, smoke or a flash at p, moving v, growing from r0 to r1 cells in life seconds
function skyPuff(k, p, v, r0, r1, life) {
  if (SKYF.puffs.length < 280)
    SKYF.puffs.push({
      k,
      p: skyUp(p),
      v: skyUp(v),
      r0,
      r1,
      life: life * skyLuck(0.7, 1.3),
      age: 0,
      drag: k === "smoke" ? 0.9 : 1.6,
    });
}
// something goes up at p: a flash, fire flung out, smoke that spreads, pieces that fall, light over the deck; size in cells
function skyBoom(p, size, v = [0, 0, 0]) {
  const go = v.map(q => q * 0.25),
    out = k => go.map(q => q + skyLuck(-1, 1) * size * k);
  skyPuff("flash", p, go, size * 0.9, size * 1.6, 0.16);
  for (let i = 0; i < 5 + size * 1.6; i++) skyPuff("fire", p, out(1.9), size * 0.14, size * 0.42, 0.8);
  for (let i = 0; i < Math.min(6, size * 0.7); i++) skyPuff("smoke", p, out(0.8), size * 0.4, size * 1.1, 1 + size * 0.2);
  if (size > 4) for (let i = 0; i < 7; i++) skyBit(p, out(1.6), size * 0.09);
  const off = skyOff(p);
  SKYF.flashes.push({
    p: skyUp(p),
    k: clamp(size / 4, 0.4, 1.9) * clamp(1.3 - off / 160, 0.25, 1),
    t: 0,
    life: 0.3 + size * 0.02,
  });
  if (size > 4) sfx("fargone", clamp(1.2 - off / 130, 0.2, 1));
}
// a piece torn off something, falling
function skyBit(p, v, size) {
  if (SKYF.bits.length >= DECK_BATTLE.bits) SKYF.bits.shift();
  SKYF.bits.push({ p: skyUp(p), v: skyUp(v), size, a: skyLuck(0, 6), b: skyLuck(0, 6), w: skyLuck(1, 4), t: 0, hot: 1.6 });
}
// pieces fall as slowly as you do, bounce on the deck and lie there
function bitTick(dt) {
  const g = stat("grav", MOVE.grav);
  for (const b of SKYF.bits) {
    b.t += dt;
    b.v[2] -= g * dt;
    for (let i = 0; i < 3; i++) b.p[i] += b.v[i] * dt;
    const low = riseAt(b.p[0], b.p[1]) + b.size * 0.4;
    if (b.p[2] > low || b.v[2] > 0) continue;
    b.p[2] = low;
    if (b.v[2] < -2 && skyOff(b.p) < 14) sfx("bitfall", clamp(1 - skyOff(b.p) / 16, 0.2, 1) * 0.7);
    b.v = [b.v[0] * 0.5, b.v[1] * 0.5, b.v[2] < -0.8 ? -b.v[2] * 0.34 : 0];
    b.w *= 0.5;
  }
  SKYF.bits = SKYF.bits.filter(b => b.t < 40 && b.p[2] > -20);
}

// ---- a run of fire over the deck ----
// a run of fire over the deck from a to b ([x, y] each), w cells wide: a boat dives in, its rounds come down before it and walk over the
// plates to the strip and along it (they reach it after `warn` seconds), and whoever stands there is hit. climb: how steep it pulls up at the end
function deckStrafe({ a, b, w, warn, climb = 0 }) {
  const R = DECK_BATTLE.run,
    len = Math.hypot(b[0] - a[0], b[1] - a[1]),
    d = [(b[0] - a[0]) / len, (b[1] - a[1]) / len],
    lead = warn ?? R.warn,
    r = { a, d, len, w: w || R.w, warn: lead, t: 0, end: lead + len / R.pace + 1.6, next: 0, hit: new Set() },
    pace = R.pace * 1.15,
    on = s => {
      const past = Math.max(0, s + R.back - len), // since it broke off
        go = climb ? R.pull * (1 - Math.exp(-past / R.pull)) : past,
        k = s - past + go;
      return [
        a[0] + d[0] * k,
        a[1] + d[1] * k,
        R.high + Math.max(0, -s - R.back) * 0.42 + (climb ? climb * (past - go) : past * 0.75),
      ];
    },
    way = t => on((t - lead) * pace - R.back);
  // toward you from the tower's side it comes round the tower, not through it: out of the north or the south, leaning into the run
  let at = way;
  if (d[0] < 0 && !climb) {
    const t1 = lead - R.join / pace,
      j = way(t1),
      far = [j[0] + 2, j[1] - Math.sign(d[1]) * 60, 46],
      ways = [far, far.map((v, i) => v + (j[i] - v) * 0.45 - (i === 2 ? 4 : 0)), [Math.min(106, j[0] - d[0] * 13), j[1] - d[1] * 13, j[2] + 3], j]; // prettier-ignore
    at = t => {
      const u = Math.max(0, t / t1),
        q = 1 - u;
      return u > 1 ? way(t) : j.map((_, i) => q * q * q * ways[0][i] + 3 * q * q * u * ways[1][i] + 3 * q * u * u * ways[2][i] + u * u * u * ways[3][i]); // prettier-ignore
    };
  }
  r.ship = { k: "patrol", t: 0, end: r.end + 2.5, at, fire: 1 };
  SKYF.ships.push(r.ship);
  SKYF.runs.push(r);
}
// how far before a place on the deck a round of the run would meet something that stands there (0: nothing does, it reaches the plates)
function strafeShelter(r, x, y) {
  const R = DECK_BATTLE.run,
    slope = R.high / R.back;
  for (let s = 0.4; s < 14; s += 0.3) if (riseAt(x - r.d[0] * s, y - r.d[1] * s) - DECK_BATTLE.deck > 0.7 + s * slope) return s;
  return 0;
}
// a round of a run lands at x, y (or in what stands before it): a flash, sparks flung on along the run, a puff, a hole that cools
function runHit(r, x, y) {
  const R = DECK_BATTLE.run,
    s = strafeShelter(r, x, y),
    qx = x - r.d[0] * s,
    qy = y - r.d[1] * s,
    z = s ? DECK_BATTLE.deck + 0.6 + (s * R.high) / R.back : riseAt(x, y),
    up = Math.max(0.03, z - riseAt(qx, qy)),
    off = Math.hypot(qx - P.x, qy - P.y);
  if (solid(qx, qy)) return;
  skyPuff("hit", [qx, qy, z + 0.1], [0, 0, 0], 0.14, 0.24, 0.06);
  skyPuff("smoke", [qx, qy, z + 0.2], [r.d[0] * 1.6, r.d[1] * 1.6, 1.3], 0.16, 0.75, 0.55);
  fxBurst("spark", qx, qy, up, 7, 6.5, 0.62, { dir: [r.d[0] * 0.75, r.d[1] * 0.75, 0.95], spread: 0.55 });
  fxBurst(chipKind(14), qx, qy, up, 2, 3.6, 1.5, { dir: [r.d[0] * 0.3, r.d[1] * 0.3, 1], spread: 0.6, size: 1.5 });
  if ((r.n = (r.n || 0) + 1) % 2) SKYF.flashes.push({ p: [qx, qy, z + 0.6], k: 1.5, t: 0, life: 0.13, r: 6.5, cold: true });
  if (!s) skyDent([x, y, z + 0.012], skyLuck(0, 3), skyLuck(0.05, 0.1));
  if (off < 34) sfx("runhit", clamp(1.1 - off / 34, 0.15, 1));
  if (off < 7) P.shake = Math.max(P.shake, 0.12);
}
// a hot dent in the plates at p, r wide; cool: how many times slower than a round's it goes dark
function skyDent(p, a, r, cool = 1, t = 0) {
  SKYF.marks.push({ p, a, t, r, cool });
  if (SKYF.marks.length > 90) SKYF.marks.shift();
}
// one frame of a run: the boat comes in firing, and its rounds walk over the deck toward the strip and along it. That is the warning:
// you see them come
function strafeTick(r, dt) {
  const R = DECK_BATTLE.run,
    K = DECK_BATTLE.bolt.run;
  r.t += dt;
  const front = (r.t - r.warn) * R.pace;
  if (front > r.len) return;
  const at = (s, o) => [r.a[0] + r.d[0] * s - r.d[1] * o, r.a[1] + r.d[1] * s + r.d[0] * o];
  while (r.ship.p && r.t > R.late && (r.next -= dt) <= 0) {
    r.next += R.every;
    r.side = -(r.side || 1);
    const gun = toWorld(r.ship.p, r.ship.B, [9, r.side * 0.6, -1.6]),
      far = Math.hypot(R.back, R.high) / K.speed, // (a round is on its way for a moment: it is aimed ahead)
      [x, y] = at(front + far * R.pace + skyLuck(-0.5, 0.5), r.side * R.rows * r.w + skyLuck(-R.wild, R.wild)),
      to = [x, y, DECK_BATTLE.deck];
    skyBolt(gun, to, K, Math.hypot(...to.map((v, i) => v - gun[i])) / K.speed, () => runHit(r, x, y));
    skyPuff("hit", gun, r.ship.v, 0.5, 1, 0.045);
  }
  if (r.t < R.fair) return; // (nobody is hit by what they had no time to see)
  // whoever stands where they land
  for (const o of [P, ...ENEMIES]) {
    if (o.dead || r.hit.has(o)) continue;
    const dx = o.x - r.a[0],
      dy = o.y - r.a[1],
      s = dx * r.d[0] + dy * r.d[1],
      side = dy * r.d[0] - dx * r.d[1];
    if (Math.abs(side) > r.w / 2 + 0.1 || Math.abs(s - front) > 0.9 || strafeShelter(r, o.x, o.y)) continue;
    r.hit.add(o);
    if (o !== P) hurtFoe(o, R.foe, r.d[0], r.d[1], 2.6, 0.9, "blast");
    else strafeHitsYou(r);
  }
}
// it hits you: a hard knock along the run
function strafeHitsYou(r) {
  const down = hurtYou(DECK_BATTLE.run.dmg, "strafe");
  gunJolt(-60 * stat("flinch", 1), 3);
  P.shake = 0.3;
  rumble(280, 1, 0.6);
  P.hd = Math.atan2(-r.d[1], -r.d[0]);
  P.hdT = 0.8;
  if (down) playerDown();
}

// ---- the one that comes down ----
// a ship of the patrol's comes down: it meets the deck at `at`, slides to `rest` and lies there burning, something to hide behind.
// More in DECK_BATTLE.crash (turn or fa: how it lies). done: it lies there already
function deckCrash(o = {}) {
  const C = { ...DECK_BATTLE.crash, ...o },
    dx = C.rest[0] - C.at[0],
    dy = C.rest[1] - C.at[1],
    len = Math.hypot(dx, dy) || 1,
    d = [dx / len, dy / len],
    yaw = Math.atan2(dy, dx),
    z = DECK_BATTLE.deck + C.low,
    back = ([s, up, side]) => [C.at[0] - d[0] * s - d[1] * side, C.at[1] - d[1] * s + d[0] * side, z + up];
  crashUndo();
  stackStand();
  const c = (SKYF.crash = { C, d, len, z, yaw, t: 0, e: 0, cut: 0, cells: null, hit: new Set(), fire: 0, scar: [] });
  c.turn = C.fa === undefined ? (C.turn * PI) / 180 : angDiff(yaw, (C.fa * PI) / 180);
  c.way = [...C.way, [0, 0, 0]].map(back);
  if (!o.done) return;
  crashScar(c, len);
  for (const m of c.scar) m.t = 30;
  c.e = 1;
  stackTick(c, 99);
  stackTick(c, 99);
  crashLies(c);
}
// take the wreck away again, and put the ground back as it was
function crashUndo() {
  const G = SKYF.ground;
  SKYF.crash = null;
  if (G.of === CUR.fh && G.was.size) {
    for (const [i, [h, y]] of G.was) ((CUR.fh[i] = h), (CUR.yfloor[i] = y));
    groundNav([...G.was.keys()]);
  }
  G.was.clear();
}
// change the height of cells while the battle lasts: each [its number, height, whether something drawn stands there]
function groundSet(list) {
  const G = SKYF.ground;
  for (const [i, h, y] of list) {
    if (!G.was.has(i)) G.was.set(i, [CUR.fh[i], CUR.yfloor[i]]);
    CUR.fh[i] = h;
    CUR.yfloor[i] = y;
  }
  groundNav(list.map(l => l[0]));
}
// the guards' walking grid round these cells, worked out again
function groundNav(cells) {
  if (!cells.length) return;
  const xs = cells.map(i => i % MW),
    ys = cells.map(i => (i / MW) | 0);
  navPatch(Math.min(...xs) - 1, Math.min(...ys) - 1, Math.max(...xs) + 2, Math.max(...ys) + 2);
}
// nobody is left standing inside what came down on these cells: they are pushed out, away from its middle or along `r`
function groundPush(cells, x0, y0, r) {
  const on = o => cells.includes((o.y | 0) * MW + (o.x | 0)) && riseAt(o.x, o.y) > 0.9;
  for (const o of [P, ...ENEMIES]) {
    if (!on(o)) continue;
    const dx = o.x - x0,
      dy = o.y - y0,
      off = Math.hypot(dx, dy) || 1,
      s = r ? Math.sign(dx * r[0] + dy * r[1]) || 1 : 1,
      [ux, uy] = r || [dx / off, dy / off];
    for (let n = 0; n < 40 && on(o); n++) ((o.x += ux * s * 0.25), (o.y += uy * s * 0.25));
  }
}

// ---- the stack it ploughs into ----
// put it up as it stood: where a level was just built its ground is raised too
function stackStand() {
  const K = DECK_BATTLE.stack,
    G = SKYF.ground,
    [x0, y0, x1, y1] = K.base;
  SKYF.stack = K.list.map(b => ({ ...b, t: -1, down: false }));
  for (const b of SKYF.stack) [b.p, b.B] = stackPose(b);
  if (G.of === CUR.fh) return;
  Object.assign(G, { of: CUR.fh, was: new Map(), under: [] });
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const i = y * MW + x;
      G.under.push([i, CUR.fh[i], CUR.yfloor[i]]);
      CUR.fh[i] = DECK_BATTLE.deck + (y < (y0 + y1) / 2 ? 3.6 : 2.4);
      CUR.yfloor[i] = 1;
    }
  groundNav(G.under.map(u => u[0]));
}
// where one of them is, b.t seconds after it was struck (under 0: it still stands): it flies over or is shoved, hops once and lies
function stackPose(b) {
  const u = clamp(b.t / b.air, 0, 1),
    go = b.up > 1 ? u : 1 - (1 - u) ** 2,
    hop = clamp((b.t - b.air) / 0.4, 0, 1),
    up = 4 * (b.up * u * (1 - u) + Math.min(0.35, b.up * 0.08) * hop * (1 - hop)),
    at = i => (b.at[i] || 0) + (b.to[i] - (b.at[i] || 0)) * go,
    turn = i => ((at(3 + i) + 360 * b.spin[i] * go) * PI) / 180;
  return [[at(0), at(1), at(2) + up + DECK_BATTLE.deck], basis3(turn(0), turn(1), turn(2))];
}
// each frame while the ship slides and after: what it reaches is struck, what lands lies there from then on
function stackTick(c, dt) {
  const G = SKYF.ground;
  for (const b of SKYF.stack) {
    if (b.t === Infinity || (b.t < 0 && !((c.down || c.C.done) && c.cut > b.go))) continue;
    if (b.t < 0) {
      b.t = 0;
      if (!G.was.has(G.under[0][0])) {
        groundSet(G.under);
        sfx("boxhit", clamp(1.2 - skyOff(b.p) / 80, 0.4, 1));
        for (let i = 0; i < 5; i++) skyPuff("smoke", b.p, [skyLuck(-2, 5), skyLuck(-4, 4), skyLuck(0, 3)], 0.8, 2.8, 1.8);
      }
      fxBurst("spark", b.p[0], b.p[1], 1, 16, 9, 1, { dir: [c.d[0], c.d[1], 0.8], spread: 0.9 });
    }
    b.t += dt;
    [b.p, b.B] = stackPose(b);
    if (b.t > b.air && !b.down) stackLands(b, dt > 1);
    if (b.t > b.air + 0.4) b.t = Infinity;
  }
}
// one comes down: the deck jumps, dust and sparks, and its cells are raised (quiet: it lay there already)
function stackLands(b, quiet) {
  b.down = true;
  const [x, y, z] = stackPose({ ...b, t: Infinity })[0],
    h = DECK_BATTLE.stack.half[b.half];
  if (h) {
    const n = [-b.B.f[1], b.B.f[0]], // (it lies level along its length)
      wide = Math.abs(b.B.r[0] * n[0] + b.B.r[1] * n[1]) * h[1] + Math.abs(b.B.u[0] * n[0] + b.B.u[1] * n[1]) * h[2],
      high = Math.abs(b.B.r[2]) * h[1] + Math.abs(b.B.u[2]) * h[2],
      list = [];
    for (let j = Math.floor(y - 3); j <= y + 3; j++)
      for (let i = Math.floor(x - 3); i <= x + 3; i++) {
        const dx = i + 0.5 - x,
          dy = j + 0.5 - y,
          at = j * MW + i;
        if (Math.abs(dx * b.B.f[0] + dy * b.B.f[1]) > h[0] + 0.3 || Math.abs(dx * n[0] + dy * n[1]) > wide + 0.3 || solid(i + 0.5, j + 0.5)) continue; // prettier-ignore
        list.push([at, Math.max(CUR.fh[at], z + high), 1]);
      }
    groundSet(list);
    groundPush(list.map(l => l[0]), x, y); // prettier-ignore
  }
  if (quiet || !h) return;
  const near = clamp(1.3 - skyOff([x, y, z]) / 40, 0, 1);
  sfx("boxfall", 0.3 + 0.7 * near);
  P.shake = Math.max(P.shake, (b.up > 1 ? 0.22 : 0.06) * near);
  fxBurst("spark", x, y, 0.1, 14, 6, 0.8, { dir: [0, 0, 1], spread: 1.4 });
  for (let i = 0; i < 4; i++)
    skyPuff("smoke", [x, y, DECK_BATTLE.deck + 0.3], [skyLuck(-3, 3), skyLuck(-3, 3), 0.5], 0.5, 2, 1.5);
}
// the furrows its belly tears in the plates, up to s cells along its slide: strips of glowing metal that cool
function crashScar(c, s) {
  const [x0, y0] = c.C.at;
  for (c.scar = c.scar || []; c.cut < s; c.cut += 0.8)
    for (const [k, o] of [-2.3, -0.9, 0.5, 1.9].entries()) {
      const h = hsh(c.cut * 10, k, 71),
        w = (0.1 + h * 0.34) * (h < 0.16 ? 0 : 1),
        side = o + Math.sin(c.cut * 0.6 + k * 2) * 0.5;
      if (w)
        c.scar.push({
          x: x0 + c.d[0] * c.cut - c.d[1] * side,
          y: y0 + c.d[1] * c.cut + c.d[0] * side,
          w,
          l: 0.5 + h * 0.4,
          t: 0,
          cool: c.C.cool * (0.5 + h),
        });
    }
}
// how it lies e of the way through its slide (0 to 1): it swings out as it goes
const crashTurn = (c, e, shake = 0) => basis3(c.yaw + c.turn * e + ((c.C.slew * PI) / 180) * Math.sin(PI * e), 0, shake);
// a part of the wreck when the ship is e of the way through its slide: where, and how it lies. What it loses stays behind (`back`)
function crashPart(c, w, e) {
  const own = w.back ? smooth01(e * 1.6 - 0.3) : e,
    yaw = Math.atan2(c.B.f[1], c.B.f[0]),
    at = w.back ? w.at.map((v, i) => (i < 2 ? v * own : v)) : w.at;
  return [
    toWorld([c.p[0], c.p[1], DECK_BATTLE.deck], basis3(yaw, 0), at),
    basis3(yaw + w.yaw * own, w.pitch * own, w.roll * own),
  ];
}
// all of it, as [name, where, how it lies]: also the pilot's blister, its glass as far up as `lid`, and the pilot until he is `out`
function crashParts(c, e) {
  const W = DECK_BATTLE.wreck,
    [p, B] = crashPart(c, { ...W.pod, pitch: 0, roll: 0 }, 1),
    L = basis3(Math.atan2(B.f[1], B.f[0]), 0, 1.7 * clamp(c.lid || 0, 0, 1)),
    out = W.parts.map(w => [w.n, ...crashPart(c, w, e)]);
  out.push(["wreckPod", p, B], ["wreckLid", toWorld(toWorld(p, B, [0, -0.4, 1.1]), L, [0, 0.4, -1.1]), L]);
  if (!c.out) out.push(["wreckPilot", p, B]);
  return out;
}
// it lies still: what of it comes near the deck is something to stand behind, or on
function crashLies(c) {
  const [x0, y0] = c.C.rest,
    deck = DECK_BATTLE.deck,
    W = DECK_BATTLE.wreck,
    B = crashTurn(c, 1),
    cells = new Map();
  Object.assign(c, { t: Infinity, p: [x0, y0, c.z], B, lid: 0, out: false });
  for (const w of [...W.parts, { n: "wreckPod", ...W.pod, pitch: 0, roll: 0 }]) {
    if (w.loose) continue;
    const [q, Q] = crashPart(c, w, 1),
      K = skyKit(w.n),
      far = Math.ceil(K.rad);
    for (let y = (q[1] | 0) - far; y <= q[1] + far; y++)
      for (let x = (q[0] | 0) - far; x <= q[0] + far; x++) {
        const dx = x + 0.5 - q[0],
          dy = y + 0.5 - q[1],
          f = dx * Q.f[0] + dy * Q.f[1],
          r = dx * Q.r[0] + dy * Q.r[1],
          z = q[2] + f * Q.f[2] + r * Q.r[2];
        let [low, high] = cells.get(y * MW + x) || [99, 0];
        for (const b of K.M.boxes)
          if (f > b[0] - 0.3 && f < b[1] + 0.3 && r > b[2] - 0.3 && r < b[3] + 0.3 && b[1] - b[0] > 0.8 && b[3] - b[2] > 0.5)
            ((low = Math.min(low, z + b[4] - deck)), (high = Math.max(high, z + b[5])));
        if (low < 99) cells.set(y * MW + x, [low, high]);
      }
  }
  const list = [...cells]
    .filter(([i, [low]]) => low <= c.C.under && !solid((i % MW) + 0.5, ((i / MW) | 0) + 0.5))
    .map(([i, [, high]]) => [i, Math.max(CUR.fh[i], high), 1]);
  groundSet(list);
  c.cells = list.map(l => l[0]);
  groundPush(c.cells, x0, y0, B.r);
}
// where somebody stands or kneels at the pilot's blister, and which way they look (radians); null while no wreck lies there
function wreckBy() {
  const c = SKYF.crash;
  if (!c || c.t !== Infinity) return null;
  const [x, y] = toWorld([c.p[0], c.p[1], 0], c.B, [...DECK_BATTLE.wreck.pod.by, 0]);
  return { x, y, fa: Math.atan2(-c.B.r[1], -c.B.r[0]) };
}
// one frame of it: burning down out of the sky, ploughing over the plates, lying there
function crashTick(c, dt) {
  const { C, d } = c;
  c.fire += dt;
  for (const m of c.scar) m.t += dt;
  stackTick(c, dt);
  if (c.t === Infinity) {
    // it leaks and burns; now and then it spits, and a shower of sparks falls out of it
    if (c.fire > 0.09) {
      c.fire = 0;
      const l = DECK_BATTLE.wreck.leaks[(skyLuck() * DECK_BATTLE.wreck.leaks.length) | 0],
        [p, d] = leakAt(c, l);
      skyPuff("fire", p.map((v, i) => v + d[i] * l.long * 0.4), d.map(v => v * skyLuck(1, 3.4)), 0.3, 0.95, 0.6); // prettier-ignore
      if (skyLuck() < 0.12)
        skyPuff(
          "smoke",
          p,
          d.map(v => v * 2.6 + skyLuck(-1, 1)),
          0.8,
          3,
          2.6,
        );
      if (skyLuck() < 0.3)
        fxBurst("spark", p[0], p[1], Math.max(0.05, p[2] - riseAt(p[0], p[1])), 9, 5, 1.1, { dir: d, spread: 0.7 });
    }
    return;
  }
  c.t += dt;
  const u = c.t / C.time;
  if (u < 1) {
    // falling: it rolls and coughs fire
    const a = skyWay(c.way, u),
      b = skyWay(c.way, u + 0.01);
    c.p = a;
    c.B = basis3(Math.atan2(b[1] - a[1], b[0] - a[0]), Math.atan2(b[2] - a[2], Math.hypot(b[0] - a[0], b[1] - a[1])) * 0.7, Math.sin(c.t * 4.1) * 0.6 * (1 - u)); // prettier-ignore
    const n = toWorld(c.p, c.B, [-9, 0, 0]);
    for (let i = 0; i < 4; i++)
      skyPuff(
        "fire",
        n.map(v => v + skyLuck(-1.4, 1.4)),
        [skyLuck(-3, 3), skyLuck(-3, 3), skyLuck(-3, 3)],
        0.8,
        2,
        0.6,
      );
    if (c.fire > 0.11) ((c.fire = 0), skyPuff("smoke", n, [skyLuck(-2, 2), skyLuck(-2, 2), skyLuck(-2, 2)], 2, 5, 2.4));
    SKYF.flashes.push({ p: skyUp(c.p), k: 0.8, t: 0, life: 0.05 });
    if (u > 0.55 && !c.heard) ((c.heard = true), sfx("hullpass", 1));
    return;
  }
  if (!c.down) {
    c.down = true;
    sfx("shipdown", clamp(1.25 - skyOff(c.p) / 90, 0.45, 1));
    skyBoom([C.at[0], C.at[1], c.z], 7);
  }
  const k = Math.min(1, (c.t - C.time) / C.slide),
    e = 1 - (1 - k) ** 2,
    speed = (2 * c.len * (1 - k)) / C.slide;
  c.e = e;
  c.p = [C.at[0] + d[0] * c.len * e, C.at[1] + d[1] * c.len * e, c.z];
  c.B = crashTurn(c, e, Math.sin(c.t * 17) * 0.03 * (1 - k));
  crashScar(c, c.len * e);
  P.shake = Math.max(P.shake, 0.24 * (1 - k) * clamp(1.4 - skyOff(c.p) / 45, 0, 1));
  for (let i = 0; i < 3; i++) {
    const q = toWorld(c.p, c.B, [skyLuck(-8, 9), skyLuck(-5, 5), -1.2]);
    if (!solid(q[0], q[1])) fxBurst("spark", q[0], q[1], 0.05, 3, 4 + speed * 0.7, 0.8, { dir: [d[0], d[1], 0.7], spread: 0.6 });
  }
  if (skyLuck() < dt * 75)
    skyPuff(
      "fire",
      toWorld(c.p, c.B, [skyLuck(-10, -5), skyLuck(-2.6, 2.6), skyLuck(-0.4, 1.6)]),
      [d[0] * speed * 0.3, d[1] * speed * 0.3, 1.4],
      0.5,
      1.5,
      0.6,
    );
  if (c.fire > 0.12) ((c.fire = 0), skyPuff("smoke", c.p, [skyLuck(-3, 3), skyLuck(-3, 3), 1.5], 2, 5, 2.6));
  SKYF.flashes.push({ p: [c.p[0], c.p[1], 2], k: 1.2 * (1 - k) + 0.2, t: 0, life: 0.05, r: 22 });
  // it takes along whoever stands in its way, and hurts them once
  for (const o of [P, ...ENEMIES]) {
    if (o.dead || speed < 2) continue;
    const dx = o.x - c.p[0],
      dy = o.y - c.p[1],
      f = dx * c.B.f[0] + dy * c.B.f[1],
      r = dx * c.B.r[0] + dy * c.B.r[1];
    if (f < -11 || f > 12.4 || Math.abs(r) > 3.7) continue;
    const s = Math.sign(r) || 1;
    if (o === P) Object.assign(P, { vx: c.B.r[0] * s * 7 + d[0] * speed * 0.7, vy: c.B.r[1] * s * 7 + d[1] * speed * 0.7 });
    if (c.hit.has(o)) continue;
    c.hit.add(o);
    P.shake = Math.max(P.shake, o === P ? 0.4 : 0);
    if (o !== P) hurtFoe(o, 200, d[0], d[1], 5, 1, "blast");
    else if (hurtYou(C.dmg, "blast")) playerDown();
  }
  if (k >= 1) crashLies(c);
}

// ---- drawing ----
// a ship's looks at this scale, made once: its plates as the yard paints them, plain boxes for far off, its nozzles
function skyKit(name) {
  if (SKYF.kit[name]) return SKYF.kit[name];
  const own = SKY_PARTS[name] || DECK_BATTLE.wreck.boxes[name] || DECK_BATTLE.stack.boxes[name],
    S = own ? { boxes: own, eng: [] } : SHIPS[name],
    u = own ? 1 : DECK_BATTLE.unit,
    boxes = S.boxes.map(b => [...b.slice(0, 6).map(v => v * u), ...b.slice(6)]),
    rad = Math.max(...boxes.map(b => Math.hypot(Math.max(-b[0], b[1]), Math.max(-b[2], b[3]), Math.max(-b[4], b[5]))));
  // (a face that another of its boxes covers is never seen: left out)
  const hid = f =>
    [0.06, 0.94, 0.5].every(u =>
      [0.06, 0.94, 0.5].every(v => {
        const [x, y, z] = [0, 1, 2].map(q => f.o[q] + f.U[q] * f.lu * u + f.V[q] * f.lv * v + f.n[q] * 0.012);
        return boxes.some(b => x > b[0] && x < b[1] && y > b[2] && y < b[3] && z > b[4] && z < b[5]);
      }),
    );
  return (SKYF.kit[name] = {
    faces: yardFaces({ boxes, at: [0, 0, 0], room: true }, []).filter(f => !hid(f)),
    M: { boxes, tile: 9 },
    eng: S.eng.map(e => e.map(v => v * u)),
    cold: name === "patrol",
    rad,
  });
}
// the parts of a gun of the big ship's, in cells: its tower, its turret, one barrel
const SKY_PARTS = {
  gunTower: [
    [-3.2, 3.2, -3.2, 3.2, -7.2, 0, 15],
    [-3.6, 3.6, -3.6, 3.6, -0.7, 0.05, 14],
    [-3.5, 3.5, -0.7, 0.7, -7, -0.7, 1],
    [-0.7, 0.7, -3.5, 3.5, -7, -0.7, 1],
  ],
  gunShelf: [
    [-3.4, 2, -3.6, 3.6, -0.8, 0, 14],
    [-1.6, 2, -2.6, 2.6, -2.6, -0.8, 15],
    [0.2, 2, -1.6, 1.6, -4.4, -2.6, 15],
    [-3.46, -3.4, -3, 3, -0.6, -0.2, 3],
  ],
  gunHouse: [
    [-4, 3.2, -2.9, 2.9, -1.4, 1.8, 15],
    [3.2, 4.2, -2.4, 2.4, -1.1, 1.2, 14],
    [-4.9, -4, -2, 2, -1.1, 1.3, 14],
    [-1.4, 0.8, -3.05, 3.05, -0.7, 0.9, 1],
    [-2.6, 1.4, -1, 1, 1.8, 2.3, 14],
    [4.2, 4.26, -0.35, 0.35, 0.8, 1.05, 18],
  ],
  gunBarrel: [
    [3, 13.6, -0.42, 0.42, -0.42, 0.42, 15],
    [4, 7, -0.66, 0.66, -0.66, 0.66, 14],
    [13.2, 15.4, -0.6, 0.6, -0.6, 0.6, 14],
    [15.38, 15.42, -0.34, 0.34, -0.34, 0.34, 0],
  ],
};
// draw one thing of the battle's at p, turned as B: plates close by, boxes far off, a point of light farther still
function skyThing(name, p, B, more = 0) {
  const K = skyKit(name),
    d = Math.hypot(p[0] - EC.x, p[1] - EC.y, p[2] - EC.z);
  if (!inView(p, K.rad)) return false;
  const px = (K.rad * 2 * EC.fv) / d;
  if (px < 4) {
    streak3(p, toWorld(p, B, [2, 0, 0]), K.cold ? 12 : 14, 0.8);
    return true;
  }
  const dark = DECK_BATTLE.dark - more - SKYF.lit * 0.75 + Math.min(0.6, d / 700);
  if (px < 46) drawModel(K.M, p, B, { light: SKYF.key, dark: dark - 2.1 });
  else {
    yardCamSpace(p, B, 1, dark, 0.004);
    for (const f of nearFirst(K.faces)) yardFace(f);
  }
  return true;
}
// a strip from a (wa cells to either side) to b (wb), its broad side to you
function skyStrip(a, b, wa, wb, c, lvl) {
  const s = norm3(cross3([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [a[0] - EC.x, a[1] - EC.y, a[2] - EC.z])),
    at = (p, k) => [p[0] + s[0] * k, p[1] + s[1] * k, p[2] + s[2] * k];
  evaPoly([at(a, -wa), at(b, -wb), at(b, wb), at(a, wa)], c, lvl);
}
// a ship's drives at burn w (0 to 1), and where each stands in the picture, for its glow
function skyDrives(K, p, B, w, out) {
  const L = DECK_BATTLE.plume * DECK_BATTLE.unit * w;
  for (const e of K.eng) {
    const n = toWorld(p, B, e),
      at = k => [n[0] - B.f[0] * k, n[1] - B.f[1] * k, n[2] - B.f[2] * k];
    skyStrip(n, at(L * 1.9), 0.75, 0.1, K.cold ? 26 : 18, 1.4);
    skyStrip(n, at(L), 0.5, 0.08, K.cold ? 27 : 20, 0.2);
    skyStrip(n, at(L * 0.45), 0.3, 0.05, 28, 0);
    const q = evaProj(...n);
    if (q) out.push([q[0], q[1], q[2], K.cold, w]);
  }
}
// is this ship in the air now
const skyFlies = s => s.t >= 0 && s.p && !(s.gone > 0);
// is this container there now (some lie under the ship until it has passed)
const stackThere = b => !b.late || b.t > b.late;
// the wreck in its pieces as they lie now, or the whole ship while it still falls
const crashNow = c => (!c.down && c.t !== Infinity ? [["patrol", c.p, c.B]] : crashParts(c, c.t === Infinity ? 1 : c.e));
// what of all that is near and big in the picture, painted before the yard's plates (13-walkview), so that those only fill what it leaves
// open; skyFightDraw leaves it out then (SKYF.done)
function skyFightNear() {
  const c = SKYF.crash,
    all = [],
    add = (own, name, p, B) => {
      const d = Math.hypot(p[0] - EC.x, p[1] - EC.y, p[2] - EC.z);
      if (skyKit(name).rad * 2 * EC.fv > SKY_BIG * d) all.push({ own, name, p, B, d });
    };
  SKYF.key = (LEVEL.yard && LEVEL.yard.key && LEVEL.yard.key.slice(0, 3)) || [0, 0, 1];
  SKYF.lit = SKYF.flashes.reduce((m, f) => (f.r ? m : Math.max(m, f.k * (1 - f.t / f.life))), 0);
  SKYF.done.clear();
  if (c && c.p) {
    c.now = crashNow(c);
    for (const w of c.now) add(w, ...w);
  }
  for (const b of SKYF.stack) if (stackThere(b)) add(b, b.k, b.p, b.B);
  for (const s of SKYF.ships) if (skyFlies(s)) add(s, s.k, s.p, s.B);
  for (const t of all.sort((a, b) => a.d - b.d)) if (skyThing(t.name, t.p, t.B)) SKYF.done.add(t.own);
}
const SKY_BIG = 90; // so many pixels across is big
// what flies over the deck, from your eye, once the deck itself stands in the picture (13-walkview)
function skyFightDraw() {
  const D = DECK_BATTLE,
    G = D.guns;
  SKYF.glow = [];
  for (const g of SKYF.guns) {
    skyThing(g.p[0] > 105 ? "gunShelf" : "gunTower", [g.p[0], g.p[1], g.p[2] - 1.4], SKY_UP);
    if (!skyThing("gunHouse", g.p, g.B)) continue;
    for (const i of [0, 1]) skyThing("gunBarrel", toWorld(g.p, g.B, [-G.kick * g.kick[i], i ? 1.5 : -1.5, 0]), g.B);
  }
  for (const p of SKYF.parked) if (!p.gone) skyThing(p.ship, p.p, p.B);
  for (const l of SKYF.line) {
    if (l.t < 0) continue;
    const p = lineAt(l);
    skyThing("patrol", p, basis3(PI / 2 + Math.sin(TIME * 0.3 + l.i) * 0.08, -0.05));
    SKYF.glow.push([...(evaProj(p[0], p[1] + 9, p[2] - 0.2) || [0, 0, -1]), true, 0.9, D.line.beams.filter(b => b.ship === l.i).map(b => beamAt(b))]); // prettier-ignore
  }
  if (watchOn())
    for (const w of D.watch.ships) {
      const p = watchAt(w),
        to = beamAt(w, D.watch),
        B = basis3(Math.atan2(to[1] - p[1], to[0] - p[0]), -0.1);
      skyThing("patrol", p, B);
      SKYF.glow.push([...(evaProj(...toWorld(p, B, [9, 0, -1.4])) || [0, 0, -1]), true, 0.9, [to]]);
    }
  for (const s of SKYF.ships)
    if (skyFlies(s)) {
      if (SKYF.done.has(s) || skyThing(s.k, s.p, s.B)) skyDrives(skyKit(s.k), s.p, s.B, s.dog ? 0.7 : 1, SKYF.glow);
      let a = toWorld(s.p, s.B, [-11, 0, 0]);
      for (const [i, b] of s.trail.entries()) (i && streak3(a, b, s.k === "patrol" ? 11 : 2, 1 + i * 0.28), (a = b));
    }
  for (const b of SKYF.stack) if (stackThere(b) && !SKYF.done.has(b)) skyThing(b.k, b.p, b.B);
  if (SKYF.crash && SKYF.crash.p) crashDraw(SKYF.crash);
  for (const b of SKYF.bits) skyBitDraw(b);
  for (const m of SKYF.marks) skyMark(m);
  for (const b of SKYF.bolts) skyBoltDraw(b);
  if (SKYF.stage === "far" || SKYF.stage === "lamps" || SKYF.stage === "after") farDraw();
}
// the ship that comes down: whole and trailing fire while it falls, then what is left of it, its scar and its leaks
function crashDraw(c) {
  for (const w of c.now) if (!SKYF.done.has(w)) skyThing(...w);
  if (!c.down && c.t !== Infinity) return;
  for (const m of c.scar) scarDraw(m, c);
  // (what it lies on is dark)
  const at = (f, r) => {
    const q = toWorld(c.p, c.B, [f, r, 0]);
    return [q[0], q[1], DECK_BATTLE.deck + 0.012];
  };
  evaPoly([at(-11.4, -3.8), at(8.4, -2.9), at(8.4, 3.2), at(-11.4, 4.2)], 0, 4);
  for (const [i, l] of DECK_BATTLE.wreck.leaks.entries()) leakDraw(c, l, i, c.t === Infinity ? 1 : c.e);
}
// a furrow in the plates: white-hot as it is torn, then amber and red, at last a black groove
function scarDraw(m, c) {
  const h = m.t / m.cool,
    [col, lvl] = h < 0.03 ? [28, 0] : h < 0.14 ? [20, h * 6] : h < 1.5 ? [19, h * 2.3] : [0, 4],
    [dx, dy] = c.d,
    z = DECK_BATTLE.deck + 0.014,
    at = (s, o, up = 0) => [m.x + dx * s - dy * o, m.y + dy * s + dx * o, z + up];
  if (h < 1.5) evaPoly([at(-m.l, 0), at(-0.1, -m.w * 1.7), at(m.l, 0), at(0.1, m.w * 1.7)], 0, 4);
  evaPoly([at(-m.l * 0.9, 0, 0.003), at(0, -m.w, 0.003), at(m.l * 0.9, 0, 0.003), at(0.1, m.w, 0.003)], col, lvl);
}
// where a leak of the wreck is, and which way it blows
const leakAt = (c, l) => {
  const p = toWorld([c.p[0], c.p[1], DECK_BATTLE.deck], c.B, l.at),
    q = toWorld([0, 0, 0], c.B, l.to);
  return [p, q];
};
// burning gas out of a leak: tongues, hot and narrow at the root, short, uneven, never twice the same, and all but out now and then
function leakDraw(c, l, i, e) {
  const [p, d] = leakAt(c, l),
    beat = Math.floor(TIME * 13 + i * 0.37),
    gust = (0.4 + 0.6 * hsh(beat >> 2, i, 83)) * (hsh(beat >> 3, i, 89) < 0.1 ? 0.3 : 1) * (0.5 + 0.5 * e),
    q = evaProj(...p.map((v, a) => v + d[a] * l.long * 0.3));
  for (let k = 0; k < (q && q[2] < 45 ? 8 : 4); k++) {
    const h = j => hsh(beat, i * 9 + k, 90 + j) - 0.5,
      long = l.long * gust * (0.35 + 0.9 * (h(0) + 0.5) ** 1.5) * (k ? 0.85 : 1.2),
      root = p.map((v, a) => v + h(a + 1) * l.wide * 1.9),
      mid = root.map((v, a) => v + (d[a] + h(a + 4) * 0.6) * long * 0.5),
      tip = root.map((v, a) => v + (d[a] + h(a + 4) * 0.7 + h(a + 7) * 0.7) * long),
      w = l.wide * (0.22 + 0.26 * gust);
    skyStrip(root, mid, w * 0.8, w, 19, 0.9);
    skyStrip(mid, tip, w, 0.02, 19, 2);
    skyStrip(
      root,
      mid.map((v, a) => v + (tip[a] - v) * 0.25),
      w * 0.6,
      0.04,
      20,
      0.4,
    );
    if (k < 5) skyStrip(root, root.map((v, a) => v + (mid[a] - v) * 0.8), w * 0.35, 0.03, 28, 0); // prettier-ignore
  }
  if (q) SKYF.glow.push([q[0], q[1], q[2], false, l.long * (0.12 + 0.18 * gust)]);
}
const SKY_UP = basis3(0, 0);
// a falling piece: a torn plate, still hot at first
function skyBitDraw(b) {
  const s = b.size,
    M = (SKYF.kit.bit = SKYF.kit.bit || { boxes: [[-1, 1, -0.7, 0.7, -0.12, 0.12, 14], [-0.4, 0.9, -0.3, 0.2, 0.1, 0.5, 15], [-1.05, -0.9, -0.5, 0.5, -0.1, 0.2, 19]] }), // prettier-ignore
    B = basis3(b.a + b.t * b.w, b.b + b.t * b.w * 0.7);
  if (!inView(b.p, s)) return;
  drawModel(M, b.p, { f: B.f.map(v => v * s), r: B.r.map(v => v * s), u: B.u.map(v => v * s) }, { light: SKYF.key, dark: 0.2 - SKYF.lit * 0.5 }); // prettier-ignore
}
// one round on its way: a big one is a bar of light, a boat's own a hair with a white core, never thicker than a few pixels however near
function skyBoltDraw(b) {
  const K = b.K,
    tail = b.p.map((v, i) => v - b.d[i] * K.len);
  if (!K.hair) return skyStrip(b.p, tail, K.wide, K.wide * 0.4, K.c, 0);
  const px = Math.max(0.6, Math.hypot(b.p[0] - EC.x, b.p[1] - EC.y, b.p[2] - EC.z)) / EC.fv,
    w = clamp(K.wide, 0.6 * px, K.hair * px);
  skyStrip(b.p, tail, w, w * 0.3, K.c, 1);
  skyStrip(
    b.p,
    b.p.map((v, i) => v - b.d[i] * K.len * 0.6),
    w * 0.5,
    w * 0.2,
    28,
    0,
  );
}
// the mark something hot left in a plate: a ragged black dent, in it white, amber, then red metal
function skyMark(m) {
  const near = Math.hypot(m.p[0] - EC.x, m.p[1] - EC.y) < 9,
    [x, y, z] = m.p,
    h = m.t / (m.cool || 1),
    [col, lvl] = h < 0.12 ? [28, 0] : h < 0.42 ? [20, h * 2] : h < 1.6 ? [19, h * 2.1] : [0, 4],
    rag = (r, up, j) =>
      [0, 1, 2, 3, 4, 5].map(i => {
        const a = m.a + i * 1.047,
          k = r * (0.62 + 0.38 * Math.abs(Math.sin(m.a * 7 + i * 2.4 + j)));
        return [x + Math.cos(a) * k, y + Math.sin(a) * k * 0.8, z + up];
      });
  if (near || h >= 1.6) evaPoly(rag(m.r * 1.7, 0, 0), 0, 4);
  if (h < 1.6) evaPoly(rag(m.r * (near ? 0.9 : 1.3), 0.002, 1), col, lvl);
}
// the fight before it reaches you, and after it has gone: glints, thin streaks and now and then a bloom, low among the stars
function farDraw() {
  const F = DECK_BATTLE.far,
    past = SKYF.stage === "after",
    n = Math.floor(TIME / F.every),
    dir = (az, el) => {
      const a = (az * PI) / 180,
        e = (el * PI) / 180;
      return [EC.x + Math.cos(a) * Math.cos(e) * F.off, EC.y + Math.sin(a) * Math.cos(e) * F.off, EC.z + Math.sin(e) * F.off];
    };
  for (let k = n - 18; k <= n; k++) {
    const age = TIME - k * F.every,
      r = j => hsh(k, j, 611),
      az = (past ? 14 : F.at[0]) + (r(0) + r(1) - 1) * F.size[0],
      el = (past ? 20 : F.at[1]) + (r(2) + r(3) - 1) * F.size[1],
      what = r(4);
    if (what < 0.42) {
      if (age < 0.16) streak3(dir(az, el), dir(az + 0.25, el + 0.05), what < 0.21 ? 28 : 20, 0);
    } else if (what < 0.93) {
      // a round on its way
      const u = age / 0.7,
        w = (r(5) - 0.5) * 18,
        h = (r(6) - 0.5) * 9;
      if (u < 1)
        streak3(dir(az + w * u, el + h * u), dir(az + w * (u - 0.2), el + h * (u - 0.2)), r(7) < 0.5 ? 27 : 19, 0.4 + u * 2);
    } else {
      const life = 1.5,
        q = evaProj(...dir(az, el));
      if (age < life && q)
        SKYF.glow.push([
          q[0],
          q[1],
          0.0001 + F.off,
          r(7) < 0.5,
          0,
          null,
          0.8 * (1 - age / life) ** 2,
          2.5 + 6 * Math.sqrt(age / life),
        ]);
    }
  }
}
const SKY_RAMP = {
  // [r, g, b, how solid] at birth, half way and at the end
  fire: [[255, 206, 128, 0.62], [250, 112, 40, 0.34], [120, 34, 18, 0]], // prettier-ignore
  smoke: [[70, 62, 62, 0.42], [44, 44, 52, 0.28], [30, 32, 42, 0]], // prettier-ignore
  flash: [[255, 232, 190, 0.85], [255, 176, 96, 0.4], [255, 120, 50, 0]], // prettier-ignore
  cold: [[225, 240, 255, 0.8], [140, 190, 255, 0.35], [80, 120, 200, 0]], // prettier-ignore
  hit: [[255, 255, 255, 1], [226, 240, 255, 0.8], [150, 190, 255, 0]], // prettier-ignore
};
// everything of it that shines or covers, over the finished picture (13-walkview, after walkPost): the light it throws on the deck, the
// glow of drives and rounds, fire and smoke
function skyFightGlow() {
  const lights = skyLights();
  hullLight(lights);
  // the colour of it on everything, on top of what is there already (the red of a hit)
  const most = [7, 3.6, 3.4],
    tint = [0, 0, 0];
  for (const l of lights) if (l.from) for (let i = 0; i < 3; i++) tint[i] += l.k * (l.cold ? [1, 2, 3.4] : [4.4, 2, 0.4])[i];
  if (lights.length) POST.tint = tint.map((v, i) => Math.min(most[i], v) + (POST.tint ? POST.tint[i] : 0));
  const blob = (x, y, z, r, c, al, K = SKYG) => fxBlob(x, y, z, r, K, c[0], c[1], c[2], al);
  for (const g of SKYF.glow) {
    const [x, y, z, cold, w, l, al, px] = g;
    if (z <= 0) continue;
    if (px) {
      blob(x, y, z, px * RS, cold ? [200, 225, 255] : [255, 170, 90], al);
      continue;
    }
    const c = cold ? [150, 200, 255] : [255, 120, 60],
      r = Math.min(70, (1.7 * w * EC.fv) / z + 1.4);
    blob(x, y, z, r, c, 0.26 * w + 0.14);
    blob(x, y, z, r * 0.42, c, 0.5 * w + 0.2);
    if (l) beamGlare(l, x, y, z);
  }
  for (const p of SKYF.puffs) {
    const q = evaProj(...p.p);
    if (!q) continue;
    const u = p.age / p.life,
      R = SKY_RAMP[p.k],
      a = u < 0.5 ? R[0] : R[1],
      b = u < 0.5 ? R[1] : R[2],
      t = u < 0.5 ? u * 2 : u * 2 - 1,
      c = [0, 1, 2, 3].map(i => a[i] + (b[i] - a[i]) * t),
      r = ((p.r0 + (p.r1 - p.r0) * Math.sqrt(u)) * EC.fv) / q[2];
    blob(q[0], q[1], q[2], Math.min(80, r), c, c[3] * Math.min(1, q[2] / 4), p.k === "smoke" ? SKYS : SKYG);
    if (p.k !== "smoke") blob(q[0], q[1], q[2], Math.min(40, r * 0.45), c, c[3] * 0.9 * Math.min(1, q[2] / 4)); // (its heart)
  }
  FXL.on = FXL.on || FXL.n > 0;
}
// a searchlight that looks your way: its lens flares the more straight it looks at you
function beamGlare(to, x, y, z) {
  for (const t of to) {
    const off = Math.hypot(t[0] - P.x, t[1] - P.y),
      k = clamp(1.2 - off / 16, 0, 1);
    for (const [r, al] of [[46, 0.16], [20, 0.3], [7, 0.8]]) fxBlob(x, y, z, (3 + r * k * k) * RS, SKYG, 215, 232, 255, al * (0.5 + 0.7 * k)); // prettier-ignore
  }
}
// the lights it throws on the deck now, for hullLight (17y): the strongest flashes from afar, those on the plates close by, the row's beams
function skyLights() {
  const out = [],
    D = DECK_BATTLE,
    L = D.line;
  for (const f of SKYF.flashes) {
    const k = f.k * Math.min(1, (1 - f.t / f.life) * 1.5) ** 1.5; // (full for its first third)
    if (f.r) out.push({ at: f.p, r: f.r, k, cold: f.cold, off: skyOff(f.p) });
    else
      out.push({
        from: norm3([f.p[0] - P.x, f.p[1] - P.y, f.p[2] - 1.6]),
        k: k * clamp(1.25 - skyOff(f.p) / 150, 0.2, 1),
        cold: f.cold,
      });
  }
  const far = out
      .filter(l => l.from)
      .sort((a, b) => b.k - a.k)
      .slice(0, 3),
    by = out
      .filter(l => l.at)
      .sort((a, b) => a.off - b.off)
      .slice(0, 2);
  const c = SKYF.crash;
  if (c && c.t > c.C.time * 0.2 && c.t < c.C.time) {
    const s = c.len * smooth01((c.t / c.C.time - 0.3) / 0.6);
    by.push({ spot: c.p, to: [c.C.at[0] + c.d[0] * s, c.C.at[1] + c.d[1] * s, DECK_BATTLE.deck], ...c.C.spot });
  }
  if (c && (c.down || c.t === Infinity))
    for (const [i, l] of c.C.light.entries()) {
      const beat =
        0.82 + 0.13 * Math.sin(TIME * 9.7 + i * 2) + 0.1 * Math.sin(TIME * 23 + i) + 0.14 * (hsh((TIME * 9) | 0, i, 97) - 0.5);
      by.push({ at: toWorld([c.p[0], c.p[1], DECK_BATTLE.deck], c.B, l.at), r: l.r, k: l.k * beat });
    }
  const beams = SKYF.line.length
    ? L.beams
        .filter(b => SKYF.line[b.ship] && SKYF.t > L.on)
        .map(b => {
          const p = lineAt(SKYF.line[b.ship]);
          p[1] += 2;
          return {
            spot: p,
            to: beamAt(b),
            wide: L.spot.wide,
            k: L.spot.k * clamp((SKYF.t - L.on) / 0.8, 0, 1),
          };
        })
    : [];
  // the belly lamps and drives of what flies low over the deck
  for (const s of SKYF.ships)
    if (s.low && s.p && s.t >= 0 && s.p[2] < D.low.under) {
      const h = 1 - (s.p[2] - 5) / (D.low.under - 5);
      by.push({
        at: [s.p[0], s.p[1], D.deck + 2.2],
        r: D.low.light.r,
        k: D.low.light.k * clamp(h * 1.6, 0, 1),
        cold: s.k === "patrol",
      });
    }
  if (watchOn() && SKYF.stage === "near" && SKYF.t > D.watch.on)
    for (const w of D.watch.ships) beams.push({ spot: watchAt(w), to: beamAt(w, D.watch), wide: D.watch.spot.wide, k: D.watch.spot.k * clamp(SKYF.t - D.watch.on, 0, 1) }); // prettier-ignore
  return [...far, ...by, ...beams];
}

// ---- what is left of it once you are inside a ship ----
const SKYR = { t: -1, next: 0 }; // seconds since you came in (under 0: nothing)
// thuds far off and a light tremble, wherever you are from now on; they grow rarer and fade by themselves. false: stop
function skyRumble(on = true) {
  SKYR.t = on ? 0 : -1;
  SKYR.next = 1.6;
}
on("tick", d => {
  const I = DECK_BATTLE.inside;
  if (SKYR.t < 0) return;
  SKYR.t += d.dt;
  if ((SKYR.next -= d.dt) > 0) return;
  const left = 1 - SKYR.t / I.fade;
  if (left <= 0) return skyRumble(false);
  const k = Math.random();
  SKYR.next = (I.every[0] + Math.random() * (I.every[1] - I.every[0])) / (0.4 + 0.6 * left);
  sfx("fargone", (I.loud[0] + k * (I.loud[1] - I.loud[0])) * (0.35 + 0.65 * left));
  P.shake = Math.max(P.shake, (I.shake[0] + k * (I.shake[1] - I.shake[0])) * (0.3 + 0.7 * left));
  emit("thud", { k: k * left });
});
on("reset", () => skyRumble(false));

// ---- its sounds: no air out here, so all of it comes up through your soles and your suit ----
Object.assign(SFX, {
  // one of the big guns under your deck
  deckgun: (nz, tone) => {
    tone("sine", 62, 26, 0.75, 0.6);
    tone("triangle", 96, 34, 0.24, 0.3);
    nz(0.32, 260, 60, 0.45);
  },
  // a ship close over you: the plates hum with it
  hullpass: (nz, tone) => {
    tone("sawtooth", 58, 41, 1.3, 0.1);
    tone("sine", 74, 38, 1.5, 0.34);
    nz(1.1, 180, 90, 0.3);
  },
  // one tears past low over the deck: its drives beat through the plates
  lowpass: (nz, tone) => {
    tone("sine", 41, 66, 0.55, 0.4);
    tone("sine", 66, 29, 1.1, 0.5, 0.5);
    tone("sawtooth", 52, 33, 1.5, 0.08, 0.1);
    nz(0.9, 120, 460, 0.32);
    nz(1, 420, 80, 0.34, "lowpass", 0.7, 0.6);
  },
  // something big goes up, somewhere up there
  fargone: (nz, tone) => {
    tone("sine", 46, 24, 1.1, 0.34);
    nz(0.7, 140, 50, 0.3);
  },
  // a round of theirs in the plates
  runhit: (nz, tone) => {
    tone("sine", 150, 60, 0.08, 0.3);
    nz(0.05, 900, 200, 0.22);
  },
  // a piece that lands
  bitfall: (nz, tone) => {
    tone("triangle", 210, 90, 0.1, 0.16);
    nz(0.05, 700, 200, 0.12);
  },
  // the raiders' drives wake on the deck
  raiderup: (nz, tone) => {
    tone("sawtooth", 34, 88, 1.9, 0.14);
    nz(1.9, 90, 420, 0.4);
  },
  // it goes into a stack of containers
  boxhit: (nz, tone) => {
    tone("sine", 88, 30, 0.5, 0.6);
    nz(0.4, 900, 130, 0.5, "bandpass", 1.1);
    tone("triangle", 173, 61, 0.7, 0.16, 0.03);
  },
  // one of them lands
  boxfall: (nz, tone) => {
    tone("sine", 74, 27, 0.55, 0.6);
    nz(0.22, 520, 90, 0.4);
    tone("triangle", 131, 48, 0.5, 0.14, 0.02);
    nz(0.5, 380, 160, 0.12, "bandpass", 2.2, 0.12);
  },
  // a whole ship meets the deck
  shipdown: (nz, tone) => {
    tone("sine", 70, 20, 1.6, 0.8);
    nz(0.5, 500, 60, 0.7);
    nz(2.6, 340, 110, 0.4, "bandpass", 1.4, 0.15);
    tone("sawtooth", 44, 31, 2.4, 0.13, 0.2);
  },
});

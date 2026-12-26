// ===== taken: the line out of the dark, the dead fleet seen for the first time, the collar (Taken) =====
// takenGo() opens it from any end. TAKEN.k says where it is up to: "wait" (black, the ship is being fetched) "breath" "line" "fight" "swing" "pull" "black" "table" "over".
// Everything is lived, not watched (LIVED.md): you fly her until she is taken, fight the line, walk the long pull in your own ship, lie in the straps, stand up in her room.
// Ship: your own, torn (place "bigaway" as Run leaves it, else "takenship" here). Space: the field of content/grand/vista.js, laid out from where the line takes you. The table: Yard's place "gather".
// Facts: taken.line "fought" "cut" "still" · taken.last what you said to him last · taken.mask "you" "him" · taken.winked · taken.man · taken.at "table" (a save goes on there)
// taken.act "quiet" "asked" "fought" "looked" "away" "fork" "hummed" "pin" · taken.name · taken.rush · taken.ate "yes" "asked" "no" · taken.fork · taken.asked (after him) · taken.felt · taken.saw · taken.label (her words for you)
const TAKEN = { k: "", t: 0, on: null, field: null, yard: null, line: null, make: null, u: 0, v: 0, sun: 1, sunTo: 1, haze: 0, told: {}, from: null, taut: 0, air: 1 }; // prettier-ignore
const takenFact = (k, v) => (v === undefined ? fact("taken." + k) : factSet("taken." + k, v));
const takenOnce = (k, f) => TAKEN.told[k] || ((TAKEN.told[k] = true), f());
const takenMan = () => { const m = PEOPLE.find(p => p.id === "man"); return m && !m.hidden ? m : null; }; // prettier-ignore
const takenHome = () => (fact("fall.choice") || fact("adrift.next")) !== "after"; // (you turned for home)
// what has become of him, before she says it
const takenHim = () => { const m = fact("big.man"); return takenHome() || m === "left" || (!m && !fact("big.end")) ? "never" : m === "with" ? "sold" : m === "stays" ? "stayed" : m === "dead" ? "dead" : "never"; }; // prettier-ignore
const TAKEN_LANE = 8300; // metres from the grip to the yard

// ---------- the ship, for whoever does not come straight out of the big one ----------
addPlaceSteps("takenship", function* () {
  const P = yield* shipSteps({ name: "Your ship", ready: () => takenShipReady() }), chase = chaseThings(); // prettier-ignore
  const web = yield* fleetMake();
  P.space = spaceMake({ things: [spaceThing(web, [0, 0, 0], [0, 0, 0], { still: false, noShade: true }), ...chase], lights: [], middle: [0, 0, 0], reach: 900, web: true });
  const old = LANE_MESHES.holdfast;
  if (takenHome()) P.space.things.push(Object.assign(spaceThing(old, [-3400, -120, 700], [Math.PI / 2 + 0.3, 0, 0], { noShade: true, still: false }), { home: true }));
  for (let i = 0; i < 9 && takenHome(); i++) P.space.lights.push({ at: [-2500 - i * 60, -40 + 9 * hash(i), 330 + i * 34 * (i % 2 ? 1 : -1)], c: i % 4 === 3 ? [0.5, 0.75, 1] : [1, 0.6, 0.26], reach: 90, size: 9, home: true });
  return P;
});
addLife("takenship", () => ({ people: [{ id: "man", ...FOLK.man, x: 1.3, z: -1.15, yaw: 0.75 }], items: [], furniture: [], scenes: {} }));
function takenShipReady() {
  if (PLACE !== SCENES.place) sceneOpen();
  if (HANDS.wear === "night") HANDS.wear = "day";
  helmReady(PLACE.kit);
  WITH.on = false;
  mateStop();
  const m = PEOPLE.find(p => p.id === "man"), with_ = takenHim() === "sold"; // prettier-ignore
  if (m) ((m.hidden = !with_), with_ && personSeated(m, FALL_SEAT));
  HELM.plates = 1;
  helmBreak(3);
  SPACE.ship.yaw = Math.PI;
  helmSit(true);
  HELM.aim[0] = Math.PI;
  helmAxes();
  if (PLACE.kit.lock) PLACE.kit.lock.door.want = PLACE.kit.lock.door.open = 0;
}

// ---------- it begins ----------
function takenGo() {
  const T = TAKEN;
  if (T.k && T.k !== "over") return;
  Object.assign(T, { k: "wait", t: 0, on: null, field: null, yard: null, make: null, u: 0, v: 0, sun: 1, sunTo: 1, haze: 0, told: {}, taut: 0, air: 1, line: null, dim: 1, end: false, hit: 0, way: "", over: 0 }); // prettier-ignore
  Object.assign(T, { hushAt: 0, said: 0, hear: 0, mask: "", maskHeld: false, toHim: 0, breathe: 0, winks: 0, wink: 0, soft: 0, strain: 0, burn: 0, loose: 0, kick: 0, hp: 9, freeAt: 0, nudge: 0, dy: 0, dp: 0, eyes: null });
  takenCannot();
  takenFact("man", takenHim());
  hudLine("");
  if (takenFact("at") === "table") return takenBlack(true);
  if (PLACE.id === "bigaway" && HELM.on) return takenTake();
  stageFade(0, 0.9);
  worldNear("takenship", true);
}

// she is yours again: this chapter's hand on her. You fly her yourself, until something takes her
function takenTake() {
  const T = TAKEN, H = HELM; // prettier-ignore
  if (typeof AWAY === "object" && AWAY && PLACE.id === "bigaway") AWAY.free = true;
  T.on = PLACE;
  T.k = "breath";
  T.t = 0;
  T.make = takenMake();
  if (H.raid) ((H.raid = null), (H.won = 0));
  H.away = null;
  H.won = 0;
  PLACE.space.middle = [...SPACE.ship.at]; // (nothing draws her back here)
  const draw = PLACE.space.draw || helmDraw;
  PLACE.space.draw = t => ((T.field ? helmDraw : draw)(t), takenDraw(t)); // (the big one is far behind when the first hull comes)
  if (!PLACE.takenTick) {
    const was = PLACE.tick;
    PLACE.takenTick = true;
    PLACE.tick = dt => (was && was(dt), takenTick(dt));
  }
  T.maskOn = takenMaskMake();
  stageFade(1, 2.2);
  score("none", 4);
}
// the field and the yard, made a little each frame while you breathe out; their meshes go to the card by themselves
function* takenMake() {
  yield* deadFleetSteps();
  yield* gatherSightSteps();
  const M = new Boxes(), C = new Boxes(), W = new Boxes(), st = { wear: 1, solid: false }; // prettier-ignore
  // the claw: a body, four jointed fingers, a ring the cable is tied to
  C.box(0.2, -0.45, -0.45, 1.7, 0.45, 0.45, [0.36, 0.3, 0.27], { ...st, turn: [0.785, 0, 0], pivot: [0, 0, 0] });
  C.box(0.6, -0.62, -0.62, 1.0, 0.62, 0.62, [0.5, 0.34, 0.14], { kind: "hazard", ...st });
  C.box(1.7, -0.16, -0.16, 2.4, 0.16, 0.16, [0.5, 0.48, 0.46], st);
  for (let i = 0; i < 4; i++) { const o = { ...st, turn: [i * 1.571 + 0.785, 0, 0], pivot: [0, 0, 0] }; C.box(-0.7, 0.5, -0.16, 0.9, 0.86, 0.16, [0.62, 0.58, 0.52], o); C.box(-1.7, 0.62, -0.13, -0.6, 0.94, 0.13, [0.7, 0.64, 0.56], o); C.box(-2.3, 0.1, -0.1, -1.6, 0.9, 0.1, [0.8, 0.74, 0.66], o); } // prettier-ignore
  for (const b of C.list) { boxTurn(b); for (let i = 0; i < 3; i++) ((b.a[i] *= 2.1), (b.b[i] *= 2.1)); b.lo = b.hi = undefined; if (b.turn) { const q = b.quat; b.pivot = null; boxTurn(b); b.quat = q; } }
  C.pixel = 0.05;
  // one length of the cable, a metre long: it is drawn as long as it must be
  M.box(0, -0.085, -0.085, 1, 0.085, 0.085, [0.44, 0.38, 0.33], { ...st, rim: 1, glow: 0.004 });
  M.pixel = 0.1;
  W.box(-0.4, -0.02, -0.3, 0.4, 0.03, 0.3, [0.4, 0.37, 0.36], st);
  W.pixel = 0.05;
  // what is on the flank you pass so near: a walk with its rail, pipes, two rows of windows as big as you, doors. x along her, z out from her plates
  const D = new Boxes(), dark = [0.03, 0.035, 0.05], pale = [0.6, 0.55, 0.48], rust = [0.44, 0.25, 0.16]; // prettier-ignore
  for (let x = -700, i = 0; x < 620; x += 5, i++) {
    if (i % 60 === 59) yield;
    if (x > -330 && x < 20) continue; // (there something went through her)
    const h = k => hash(i * 3.7 + k), gone = h(9) > 0.82; // prettier-ignore
    if (!gone) (D.box(x, 0, -5, x + 4.9, 0.25, 2.2, [0.34, 0.31, 0.3], st), D.box(x, 1.2, 2.1, x + 4.9, 1.28, 2.18, pale, st), D.box(x, 0, 2.1, x + 0.12, 1.28, 2.2, pale, st));
    D.box(x, -2.4, -5, x + 5, -1.7, 0.7 + 0.4 * (h(1) > 0.8), h(2) > 0.7 ? rust : [0.27, 0.26, 0.28], st);
    if (i % 2) for (const y of [4.2, 8.4]) if (h(y) < 0.86) (D.box(x + 0.4, y - 0.2, -5, x + 3.6, y + 2, 0.42, [0.42, 0.38, 0.36], st), D.box(x + 0.7, y + 0.1, 0.3, x + 3.3, y + 1.7, 0.5, h(y + 2) > 0.9 ? [0.5, 0.55, 0.6] : dark, st)); // prettier-ignore
    if (i % 17 === 5) (D.box(x, 0.2, -5, x + 1.6, 2.6, 0.55, [0.55, 0.3, 0.14], st), D.box(x + 0.2, 0.3, 0.5, x + 1.4, 2.4, 0.62, dark, st));
    if (i % 23 === 7) for (let y = -26; y < 0; y += 0.9) D.box(x, y, 0.2, x + 1, y + 0.1, 0.7, pale, st); // prettier-ignore
    if (i % 31 === 11) D.box(x, -24, -1, x + 1.6, 22, 1.4, [0.3, 0.27, 0.27], st);
  }
  D.pixel = 0.12;
  const all = [...Object.values(DEADF.kinds), ...DEADF.inner, ...DEADF.outer, DEADF.scrap, GATHERF.yard, GATHERF.crane, ...GATHERF.whole, M, C, W, D];
  for (const m of all) if (!m.gpu || !DRAW.packs.includes(m.gpu)) ((m.gpu = yield* packSteps(m, m.cell || 60)), yield);
  M.gpu.chunks[0].sizes.fill(1e9); // (it is stretched: never too small to draw)
  return (TAKEN.kept = { rope: M, claw: C, bit: W, rail: D });
}
// put it round where she is: the line will come along +x
function takenField() {
  const T = TAKEN, S = PLACE.space, a = T.from; // prettier-ignore
  const things = S.things, own = new Set([CHASE.things && CHASE.things.body, ...(CHASE.things ? [...CHASE.things.pods, CHASE.things.wheel, ...CHASE.things.torn] : [])]);
  T.old = things.filter(t => !own.has(t));
  T.yard = null;
  const at = [a[0] + 700, a[1] - 20, a[2]];
  T.field = deadFleet(S, { near: 15, far: 3100, seed: 7, at, long: 9000, clear: 150, thin: 1, haze: 0 });
  T.yard = gatherSight(S, [a[0] + TAKEN_LANE, a[1] - 40, a[2] - 60]);
  T.yard.whole(1);
  T.yard.lamp(0);
  // (the first one passes close, on your right; the great old one stands behind the ten)
  T.big = T.field.big;
  // the flank: the old mother again, laid along your way, so near that for ten breaths she is all there is on the left. Where she ends, the rest begin
  const K = DEADF.kinds.mother, k = 0.6, x = SPACE.ship.at[0] + (TAKEN_LANE - 560) * TAKEN_PULL.all - 1010, w = spaceThing(K, [x, a[1] - 8, a[2] - 196], [0, 0, 0], { noShade: true }); // prettier-ignore
  for (let i = 0; i < 12; i++) w.mat[i] *= k;
  S.things.push(w);
  S.things.push(spaceThing(T.meshes.rail, [x, a[1] - 6, a[2] - 196 + 235 * k + 0.3], [0, 0, 0], { noShade: true }));
  T.wall = { x0: x - 900, x1: x + 900, z: a[2] - 196 + 235 * k };
  for (const t of T.big) if (Math.abs(t.spot[0] - x) < 900 + t.half && t.spot[2] - a[2] < 40) ((t.hidden = true), (t.off = true));
  S.middle = [a[0] + TAKEN_LANE, a[1], a[2]];
  S.reach = 700;
  SPACE.epoch = null;
}
function takenLine() {
  const T = TAKEN, S = PLACE.space, L = T.meshes; // prettier-ignore
  const thing = m => { const t = spaceThing(m, [0, -9e4, 0], [0, 0, 0], { still: false, noShade: true, hidden: true }); S.things.push(t); return t; }; // prettier-ignore
  T.line = { claws: [0, 1, 2].map(() => thing(L.claw)), ropes: [0, 1, 2].map(() => Array.from({ length: 9 }, () => thing(L.rope))), on: 0, fly: [1, 1, 1], slack: 0, shiver: 0, cut: 0 };
  SPACE.epoch = null;
}
// where on her the claws sit (metres of the cabin): three of her ribs
const TAKEN_GRIP = [[-4.6, 4.9, 0.2], [-3.0, 4.2, 1.7], [-8.0, 4.4, -1.7]]; // prettier-ignore
const TK = { a: [0, 0, 0], b: [0, 0, 0], p: [0, 0, 0], q: [0, 0, 0], m: new Float32Array(16) };
function takenOut(o, x, y, z) { const m = SPACE.ship.mat; for (let i = 0; i < 3; i++) o[i] = m[12 + i] + m[i] * (x - HELM_EYE[0]) + m[4 + i] * (y - HELM_EYE[1]) + m[8 + i] * (z - HELM_EYE[2]); return o; } // prettier-ignore
// the claws and their cables, for this frame
function takenLineDraw(time) {
  const T = TAKEN, L = T.line, G = T.yard; // prettier-ignore
  if (!L) return;
  for (let n = 0; n < 3; n++) {
    const on = n < L.on, c = L.claws[n], R = L.ropes[n]; // prettier-ignore
    c.hidden = !on;
    for (const r of R) r.hidden = !on;
    if (!on) continue;
    const g = takenOut(TK.a, ...TAKEN_GRIP[n]), e = TK.b, k = L.fly[n]; // prettier-ignore
    // where the other end is: at the yard, or somewhere out of the dark
    const far = Math.min(1500, Math.max(60, T.from[0] + TAKEN_LANE - g[0])), near = clamp(1 - (T.from[0] + TAKEN_LANE - g[0] - 400) / 1500, 0, 1); // prettier-ignore
    e[0] = g[0] + far;
    e[1] = lerp(g[1] + 60 - n * 50, T.from[1] - 55, near);
    e[2] = lerp(g[2] + (n - 1) * 130 + 50, T.from[2] - 60 + n * 14, near);
    if (k < 1) for (let i = 0; i < 3; i++) g[i] = lerp(e[i], g[i], k); // (it is still coming)
    const cutN = L.cut > 0 && n === 0 ? L.cut : 0, sag = (L.slack + 0.012) * far, sh = L.shiver * 1.4; // prettier-ignore
    if (cutN) for (let i = 0; i < 3; i++) e[i] = lerp(e[i], g[i], 0.965), (e[1] -= 1.5); // (cut: a tail hangs from the claw)
    const d0 = e[0] - g[0], d1 = e[1] - g[1], d2 = e[2] - g[2], l0 = len3(d0, d1, d2) || 1; // prettier-ignore
    spacePose(c.mat, g[0], g[1], g[2], Math.atan2(d2, d0), Math.asin(clamp(d1 / l0, -1, 1)), n * 0.7 + (k < 1 ? time * 4 : 0));
    let px = g[0] + (d0 / l0) * 3.4, py = g[1] + (d1 / l0) * 3.4, pz = g[2] + (d2 / l0) * 3.4; // prettier-ignore
    for (let i = 0; i < R.length; i++) {
      const u = ((i + 1) / R.length) ** 1.6, w = Math.sin(u * 3.1416), q = Math.sin(time * 37 + i * 2.1 + n) * sh * w; // prettier-ignore
      const x = g[0] + d0 * u, y = g[1] + d1 * u - sag * w * 0.7 + q, z = g[2] + d2 * u + q * 0.7, a = x - px, b = y - py, f = z - pz, l = len3(a, b, f) || 1e-3, m = R[i].mat; // prettier-ignore
      spacePose(m, px, py, pz, Math.atan2(f, a), Math.asin(clamp(b / l, -1, 1)), 0);
      for (let j = 0; j < 3; j++) m[j] *= l;
      ((px = x), (py = y), (pz = z));
    }
  }
}
const TAKEN_AIR = [0.021, 0.0185, 0.021];
function takenDraw(time) {
  const T = TAKEN;
  if (!T.field) return void takenLineDraw(time);
  // the light of the living comes up as she is drawn out from behind the first hull: all of space's far light hangs on the length of this
  for (let i = 0; i < 3; i++) SPACE.sun[i] = (DEAD_SUN[i] / T.sunL) * Math.max(0.03, T.sun);
  // your own head lamp, turned up: what it reaches is all there is, at first one hull, then ten
  if (T.reach > 1) { const a = SPACE.ship.at, k = T.reach, on = clamp(1.6 - T.sun * 1.4, 0, 1); spaceLight(a[0] + 40, a[1] + 60, a[2] - 30, k, 1.5 * on, 1.6 * on, 1.9 * on); spaceLight(a[0] + 260, a[1] + 40, a[2] + 30, k * 0.9, 1.1 * on, 1.2 * on, 1.45 * on); } // prettier-ignore
  // (and near the thousands it is never quite dark: what the frost gives back, from above and behind you)
  if (T.sun > 0.3) { const E = SPACE.eye, on = clamp((T.sun - 0.3) / 0.7, 0, 1); spaceLight(E[0] - 60, E[1] + 260, E[2] + 90, 1900, 0.75 * on, 0.8 * on, 1.05 * on); spaceLight(E[0] + 900, E[1] + 420, E[2] + 420, 2400, 1.15 * on, 0.85 * on, 0.55 * on); } // prettier-ignore
  T.field.air = TAKEN_AIR;
  T.field.haze = T.haze;
  T.field.draw(time);
  if (T.field.living) T.field.living.hidden = T.sun < 0.5;
  T.yard.draw(time);
  takenLineDraw(time);
}

// ---------- while the line pulls she isn't yours: your eyes are free, your stick moves nothing ----------
{
  const fly = departFly;
  departFly = dt => (HELM.away && HELM.away.k === "taken" ? takenFly(dt) : fly(dt));
  // (you may always get up from a helm that flies nothing)
  const rise = helmRise;
  helmRise = () => {
    if (HELM.away && HELM.away.k === "taken") {
      if (TAKEN.k !== "pull") return hudTell("Not while she turns.", 1.5);
      HELM.away = null;
      BODY.y = BODY.y || 0;
    }
    rise();
  };
}
function takenFly(dt) {
  const H = HELM, S = SPACE.ship, T = TAKEN, take = 1 - Math.exp(-FLY.ease * dt), ty = H.mx * take, tp = H.my * take; // prettier-ignore
  H.mx -= ty;
  H.my -= tp;
  H.rate[0] += (H.keyX * 1.4 - H.rate[0]) * (1 - Math.exp(-12 * dt));
  // your eyes are free. Once, when something comes, they go there by themselves: until you move them
  if (Math.abs(ty) + Math.abs(tp) > 1e-5 || H.keyX || H.keyY) T.nudge = 0;
  T.nudge = Math.max(0, (T.nudge || 0) - dt);
  const to = T.eyes || [0, 0], k = T.nudge > 0 ? 1 - Math.exp(-1.6 * dt) : 0; // prettier-ignore
  T.dy = lerp(clamp(H.aim[0] - S.yaw + ty + H.rate[0] * dt, -2.1, 2.1), to[0], k);
  T.dp = lerp(clamp(H.aim[1] - S.pitch + tp + H.keyY * dt, -0.75, 0.75), to[1], k);
  H.aim[0] = S.yaw + T.dy;
  H.aim[1] = S.pitch + T.dp;
  H.boosting = false;
  H.acc.fill(0);
  helmAxes();
}
const takenEyes = (yaw, pitch) => ((TAKEN.eyes = [yaw, pitch]), (TAKEN.nudge = 1.8));
const takenTurn = (yaw, pitch, roll) => { const S = SPACE.ship, H = HELM, T = TAKEN; S.yaw = yaw; S.pitch = pitch; S.roll = roll; if (H.on) ((H.aim[0] = yaw + (T.dy || 0)), (H.aim[1] = pitch + (T.dp || 0))); helmAxes(); }; // prettier-ignore

// ---------- what your hands can do now: several things, the one you look at is asked ----------
// takenCan(id, { say, at, near, secs, on: () => bool, tick(k, on), done(k), again }): stays until it is done, or takenCannot(id)
const TAKEN_CAN = new Map();
const takenCan = (id, o) => TAKEN_CAN.set(id, { id, near: 2, ...o });
const takenCannot = id => (id ? TAKEN_CAN.delete(id) : TAKEN_CAN.clear());
function takenCans() {
  const now = STAGE.act, mine = now && now.taken; // prettier-ignore
  if (now && !mine) return; // (somebody else's)
  if (TALK.on) return void (mine && stageActStop());
  let best = null, bk = 9; // prettier-ignore
  for (const c of TAKEN_CAN.values()) {
    if (c.on && !c.on()) continue;
    let a = 0.62;
    if (c.at) {
      const p = stageSpot(c.at, TK.p), e = USE_CAM.eye, x = p[0] - e[0], y = p[1] - e[1], z = p[2] - e[2]; // prettier-ignore
      if (len3(x, y, z) > c.near) continue;
      a = Math.max(Math.abs(turnTo(USE_CAM.yaw, Math.atan2(z, x))), Math.abs(Math.atan2(y, len2(x, z)) - USE_CAM.pitch));
      if (a > 0.58) continue;
    }
    if (mine && now.taken === c) a -= 0.08;
    if (a < bk) ((best = c), (bk = a));
  }
  if (mine && (now.taken === best || (now.on && now.k > 0 && TAKEN_CAN.has(now.taken.id) && (!now.taken.on || now.taken.on())))) return;
  if (mine) (now.taken.tick && now.k > 0 && now.taken.tick(0, false), stageActStop());
  if (!best) return;
  const c = best;
  stageAct({ taken: c, say: c.say, at: c.at, near: c.near, secs: c.secs || 0, tick: c.tick, done: k => { if (!k) return; c.again || TAKEN_CAN.delete(c.id); c.done && c.done(k); } }); // prettier-ignore
}

// ---------- the talks in the ship (you begin them) ----------
const TAKEN_BREATH = () => ({
  start: "a",
  nodes: {
    a: {
      say: ["Nobody behind us. I keep counting them, and it's nobody."],
      opts: [
        ["Where do you want to go?", "where"],
        ["Try to sleep. I'll wake you", "sleep"],
        ["Your hand is bleeding on my ship", "hand"],
      ],
    },
    where: { say: ["Somewhere with a door that shuts from my side.", "I'd pay for the door myself."] },
    sleep: { say: ["The last time I shut my eyes in this seat they cut the lock open."] },
    hand: { say: ["So it is. I thought that was yours.", "It's a good ship. She's allowed to have some of it."] },
  },
}); // prettier-ignore
const TAKEN_LAST = () => ({
  start: "a",
  nodes: {
    a: {
      say: ["Look at their windows. There's nobody in there. There hasn't been for longer than there's been me."],
      opts: [
        ["If they split us up, I'll find you", "find", () => (takenFact("last", "promise"), factAdd("cross.friend", 1))],
        ["Tell me your name. Now, while we can", "name", () => takenFact("last", "name")],
        ["Whatever they ask, you're nobody. You're my cousin", "nobody", () => takenFact("last", "nobody")],
        ["You were right to be afraid", "fear", () => takenFact("last", "fear")],
        ["There's a word for these. The struck ones", "house", () => takenFact("last", "struck"), { need: () => isFrom("fallen"), tag: "Fallen house" }],
        ["Breathe slow. Count four in, six out", "breath", () => takenFact("last", "breath"), { need: () => isFrom("choir"), tag: "Choir" }],
      ],
    },
    find: { say: ["People say that.", "...Say it once more. You don't have to mean it."] },
    name: { say: ["What you don't know they can't make you say.", "Ask me again when there's a door between us and them. I'd like to be asked again."] },
    nobody: { say: ["I've been practising that. I'm nearly good at it."] },
    fear: { say: ["Thirty years I was afraid of a knock at the door. And now it has us by the roof.", "It's almost quiet, once it's happened."] },
    house: { say: ["Struck off the count. I did the sums for two of those.", "It was only numbers to me. I never asked where they went."] },
    breath: { say: ["Four. And six.", "...Who taught you that? No. Later. Tell me later."] },
  },
}); // prettier-ignore
// what is written on the glass goes with the power
{
  const glass = glassDraw;
  glassDraw = t => { const T = TAKEN; if (T.k === "black" || (T.on && T.on === PLACE && T.k !== "over" && T.dim !== undefined && (T.dim < 0.2 || (T.dim < 0.7 && Math.sin(t * 31) > 0)))) return; glass(t); }; // prettier-ignore
}

// ---------- every frame ----------
function takenTick(dt) {
  const T = TAKEN, H = HELM; // prettier-ignore
  if (!T.on || PLACE !== T.on || T.k === "over") return;
  T.t += dt;
  if (T.make) {
    const t0 = performance.now();
    do { const n = T.make.next(); if (n.done) { T.meshes = n.value; T.make = null; } } while (T.make && performance.now() - t0 < 2.2); // prettier-ignore
  }
  if (H.plates > 1) ((H.plates = 1), helmBreak(3));
  H.mercy = Math.max(H.mercy, 0.3); // (she has been hit enough)
  const f = { breath: takenBreath, line: takenHook, fight: takenFight, swing: takenSwing, pull: takenPull }[T.k];
  if (f) f(dt);
  if (T.line) ((T.line.shiver *= Math.exp(-1.3 * dt)), (T.line.slack = lerp(T.line.slack, T.taut ? 0 : 0.05, 1 - Math.exp(-2 * dt))));
  if (T.field && PLACE.kit.sun) PLACE.kit.sun.on *= T.sun < 0.5 ? T.sun * 0.6 : T.sun;
  T.sun += clamp(T.sunTo - T.sun, -dt * 0.4, dt * (T.sunV || 0.09));
  takenCans();
}
// what you think, low in the picture (never over the glass's own figures)
const takenTell = (text, secs) => stageSub(text, null, secs);
const takenTo = k => ((TAKEN.k = k), (TAKEN.t = 0));
// how the ship's lamps are: they go down with her
function takenLamps(k) {
  const K = PLACE.kit;
  TAKEN.dim = k;
  for (const l of [K.cabin, K.desk, K.bowl]) if (l) ((l.keep ??= l.on ?? 1), (l.on = l.keep * k));
  if (k < 0.2) for (const m of [K.power, K.shield, ...(K.plates || [])]) if (m) m.hidden = true;
}
// the lamps where you live, after her own have flickered: k 1 as they are, 0 out
const takenHold = k => { for (const l of (PLACE.kit.hold && PLACE.kit.hold.lamps) || []) { if (l.on !== l.takenOn) l.takenWas = l.on; l.on = l.takenOn = l.takenWas * k; } }; // (some set themselves anew each frame, some never)

// ---------- one: safe, and yours. She limps where you steer her ----------
const TAKEN_BELL = [1.98, 0.86, -0.45]; // the switch of the alarm, by your left hand
function takenBreath(dt) {
  const T = TAKEN, S = SPACE.ship, H = HELM, t = T.t, m = takenMan(); // prettier-ignore
  // (torn: she goes no faster than this, and the drive coughs)
  const v = len3(...S.vel), top = 17; // prettier-ignore
  if (v > top) for (let i = 0; i < 3; i++) S.vel[i] *= lerp(1, top / v, 1 - Math.exp(-7 * dt));
  if (H.on && len3(...H.wish) > 0.3 && Math.random() < dt * 0.7) ((H.joltV[0] -= 0.5), (H.lit = Math.max(H.lit, 0.2)), sfx("shipdash", null, 0.16));
  // the alarm is the last thing that still shouts, until you put your hand on it (or it is out of breath)
  const hush = () => takenOnce("hush", () => (takenCannot("hush"), sfx("switch", TAKEN_BELL, 0.7)));
  if (t > 1.6) takenOnce("bell", () => takenCan("hush", { say: "Shut the alarm up", at: H.on ? null : TAKEN_BELL, done: () => { handTouch(-1, { at: TAKEN_BELL, n: [-0.3, 1, 0], form: "flat" }, 0.3); worldAfter(0.32, hush); worldAfter(0.7, () => (H.on ? handTouch(-1, helmGrip(PLACE.kit.lever, -1), 0.6) : handFree(-1, 0.5))); } })); // prettier-ignore
  if (!T.told.hush && t > 1.2 && Math.floor(t / 1.5) !== Math.floor((t - dt) / 1.5)) sfx("shipalarm", null, 0.16 * clamp(1.4 - t / 14, 0.2, 1));
  if (t > 13) hush();
  if (T.told.hush && !T.hushAt) T.hushAt = t;
  if (T.hushAt && t > T.hushAt + 1.6) takenOnce("tell", () => {
    T.said = t + 7;
    if (m) return say(m, "Nobody behind us. I keep counting them, and it's nobody.", 4), void takenCan("talk", { say: "Talk to him", at: H.on ? null : () => m.head(), near: 2.4, on: () => TAKEN.k === "breath", done: () => talkOpen(m, TAKEN_BREATH(), () => ((T.said = T.t + 1.5), personLook(m, [6, 1.4, 1]))) }); // prettier-ignore
    const him = takenFact("man");
    takenTell(takenHome() ? "No berth, they said. So you hang off her lamps and wait for a kinder watch." : him === "dead" ? "The seat beside you is empty. You put your coat on it, so that it isn't." : him === "stayed" ? "The seat beside you is empty. He said he'd be warm there. You hope so." : "The seat beside you is empty. You don't look at it.", 6); // prettier-ignore
  });
  if (TALK.on) T.said = Math.max(T.said || 0, t + 1.5);
  // what you hear first: far off, as if somebody drew a chain over a deck
  if (T.said && t > T.said && !T.make) takenOnce("hear", () => ((T.hear = t), takenCannot(), sfx("takendrag", null, 0.5), m && personLook(m, [-2, 2.2, 0]))); // prettier-ignore
  if (T.hear && t > T.hear + 2.6) takenOnce("hear2", () => (sfx("takendrag", null, 0.9), m ? say(m, "Is that us?", 1.8) : takenTell("That isn't her.", 1.8)));
  if (T.hear && t > T.hear + 4.2) takenCome();
}
// ---------- two: it comes, past your glass, while you fly ----------
function takenCome() {
  const T = TAKEN;
  takenTo("line");
  T.from = [...SPACE.ship.at];
  takenLine();
  T.line.on = 1;
  T.line.fly[0] = 0.004;
  sfx("takencome", null, 0.9);
}
// a claw shuts on her
function takenBite(n, k) {
  const T = TAKEN, L = T.line, H = HELM; // prettier-ignore
  takenOnce("bite" + n, () => {});
  L.on = Math.max(L.on, n + 1);
  L.fly[n] = 1;
  L.shiver = 1;
  sfx("adhook", null, k);
  sfx("adtear", null, 0.5 * k);
  stageShake(0.9 * k, 1.1);
  H.joltV[0] += (n % 2 ? 0.5 : 0.9) * k;
  H.joltV[1] -= 0.8 * k;
  H.joltV[2] += (n === 1 ? -0.8 : 0.5) * k;
  H.lit = 0.3;
  T.hit = 1;
  takenSpray(n, 6);
  // (on your feet it takes the deck from under you)
  if (!H.on) stageGrip({ to: () => { const y = SPACE.ship.yaw, g = STAGE.grip ? 1 - STAGE.grip.t / 0.55 : 0; return [-2.6 * Math.cos(y) * g, 2.6 * Math.sin(y) * g]; }, slow: 0.7, why: "thrown", most: 0.5 }), worldAfter(0.5, () => stageGrip(null)); // prettier-ignore
  if (n === 0) scoreHit("blow");
}
// turn her, whoever has the stick
const takenYaw = (y, p = 0) => { if (HELM.on) ((HELM.aim[0] += y), (HELM.aim[1] += p)); else ((SPACE.ship.yaw += y), (SPACE.ship.pitch += p)); }; // prettier-ignore
function takenHook(dt) {
  const T = TAKEN, L = T.line, S = SPACE.ship, t = T.t, m = takenMan(); // prettier-ignore
  if (L.fly[0] < 1) {
    // (it is slower at the end, so that you see it is a hand)
    L.fly[0] = Math.min(1, 1 - (1 - clamp(t / 2.7, 0, 1)) ** 2.4);
    if (t > 2.7) takenBite(0, 1);
    return;
  }
  T.taut = 1;
  if (t > 3.3) takenOnce("dread", () => (score("dread", 2), m && (personLook(m, [-3, 2.4, 0]), say(m, "No. No, no. Not again.", 1.9))));
  takenTug(dt, 0.6);
  if (t > 4.4) {
    takenGrip();
    hudTell(!HELM.on ? "Something has her by the roof. The helm." : PLAYWITH.now === "keys" ? "It has her by the roof. Pull away from it, shoot the line, or let go" : "Pull away from it, shoot the line, or let go", 5);
  }
}
const takenGrip = () => (takenTo("fight"), Object.assign(TAKEN, { burn: 0, loose: 0, hp: 9, freeAt: 0, missed: {}, soft: 0, over: 0 }));
// the pull of the line on a ship that is flown: it turns her nose to it, and takes her along
const TAKEN_WAY = [0.999, 0.04, 0.034];
function takenTug(dt, k = 1) {
  const T = TAKEN, S = SPACE.ship, H = HELM, D = TAKEN_WAY, err = spTurn(Math.atan2(D[2], D[0]) - (H.on ? H.aim[0] : S.yaw)), v = S.vel, on = 1 - (T.soft || 0); // prettier-ignore
  takenYaw(clamp(err * 1.6, -0.75, 0.75) * dt * k * on, (Math.sin(time * 2.3) * 0.12 + (0.04 - (H.on ? H.aim[1] : S.pitch)) * 0.4) * dt * k * on);
  // (a rope: away from it you get nowhere; toward it you go as you like)
  const away = -(v[0] * D[0] + v[1] * D[1] + v[2] * D[2]);
  if (away > 0) for (let i = 0; i < 3; i++) v[i] += D[i] * away * (1 - Math.exp(-14 * dt)) * 0.92;
  const go = (7 - 5.5 * clamp(T.strain || 0, 0, 1)) * k * on;
  for (let i = 0; i < 3; i++) S.at[i] += D[i] * go * dt;
  // every so often it takes up what it has won: a jerk
  if (Math.floor(T.t / 1.55) !== Math.floor((T.t - dt) / 1.55) && on > 0.5) {
    sfx("takencreak", null, 0.5);
    T.line.shiver = 0.5;
    stageShake(0.35 * k, 0.4);
    H.joltV[0] += 0.5 * k;
    // (what it shakes off runs down it, and you see how far it goes)
    const g = takenOut(TK.a, ...TAKEN_GRIP[0]);
    for (let i = 0; i < 14; i++) { const u = 8 + i * i * 1.6; spBitNew(4, g[0] + D[0] * u, g[1] + D[1] * u, g[2] + D[2] * u, spWild(5), spWild(5), spWild(5), 0.9, 0.1 + i * 0.02, 0, 1.6, 1, 0.5); } // prettier-ignore
    T.kick = (Math.random() < 0.5 ? -1 : 1) * 0.55 * k;
  }
  T.kick = (T.kick || 0) * Math.exp(-5 * dt);
  takenYaw(T.kick * dt * 2, 0);
}
// ---------- three: what you do with your hands. Pull away: her ribs give, then the drive. Shoot the line: it parts, and there are more. Let go: it feels that ----------
function takenFight(dt) {
  const T = TAKEN, S = SPACE.ship, H = HELM, L = T.line, t = T.t, m = takenMan(), D = TAKEN_WAY, w = H.wish; // prettier-ignore
  if (T.over) return void (t > T.over && takenGive());
  if (T.freeAt) return takenFree(dt);
  const push = H.on ? len3(...w) : 0, X = SPAX, way = push ? D.reduce((n, d, i) => n - d * (X.f[i] * w[0] + X.r[i] * w[1] + X.u[i] * w[2]), 0) : 0, against = way > 0.35 && push > 0.3; // prettier-ignore
  T.strain = lerp(T.strain || 0, against ? (H.boosting ? 1 : 0.75) : 0, 1 - Math.exp(-3 * dt));
  takenTug(dt);
  // pulling
  CHASE.push = T.strain;
  if (against) {
    T.burn += dt * (H.boosting ? 1.5 : 1);
    takenOnce("go", () => (sfx("shipheavy", null, 1), m ? say(m, "She won't. She won't hold.", 1.8) : takenTell("Forward. Everything forward.", 2)));
    L.shiver = Math.max(L.shiver, 0.3 + T.burn * 0.1);
    stageShake(0.1 + T.burn * 0.045, 0.3);
    H.joltV[0] -= dt * 2.4;
  }
  if (T.burn > 3) takenOnce("rib", () => (sfx("adtear", null, 1), stageShake(0.8, 0.8), takenSpray(0, 14), (H.joltV[1] += 0.9), takenTell("A rib goes. You feel it in the seat.", 2.4)));
  if (T.burn > 6) return takenLost("fought", 3.4, () => (sfx("adtear", null, 0.8), sfx("adzap", null, 0.6), (H.lit = 0.9), (H.joltV[0] += 1.1), takenLamps(0.15), PLACE.kit && (PLACE.kit.steamOn = true), m ? say(m, "Stop. You're tearing her apart.", 2.2) : takenTell("The drive coughs twice, and is only metal.", 3.2)));
  // shooting: your own shots, against a cable no thicker than a wrist
  if (takenShots()) return;
  // letting go: nothing held, nothing fired. The line feels it
  if (H.on ? push < 0.1 && !H.fire : true) T.loose += dt;
  else T.loose = Math.max(0, T.loose - dt * 2);
  T.soft = lerp(T.soft || 0, clamp((T.loose - 2.6) / 1.5, 0, 0.8), 1 - Math.exp(-3 * dt));
  if (T.loose > 3.4) takenOnce("ease", () => (sfx("takenhum", null, 0.7), takenTell("It eases. As if somebody at the other end had felt you let go.", 4)));
  if (T.loose > 7.5) return takenLost("still", 3, () => (takenLamps(0.3), (T.taut = 1), m && say(m, "It's listening to us.", 2)));
  if (t > 30) takenLost(T.burn > 1.5 || T.hp < 9 ? "fought" : "still", 2.5, () => (takenLamps(0.15), sfx("adzap", null, 0.6)));
}
function takenLost(how, secs, f) {
  const T = TAKEN;
  takenFact("line", (T.way = how));
  T.over = T.t + secs;
  CHASE.push = 0;
  score("none", 1.5);
  f();
  HELM.away = { k: "taken", t: 9, said: 99 };
  T.dy = T.dp = 0;
  if (HELM.on) ((T.dy = clamp(spTurn(HELM.aim[0] - SPACE.ship.yaw), -2, 2)), (T.dp = HELM.aim[1] - SPACE.ship.pitch));
  else HELM.away = null;
}
// did a shot of yours meet the line?
function takenShots() {
  const T = TAKEN, L = T.line, g = takenOut(TK.a, ...TAKEN_GRIP[0]), D = TAKEN_WAY; // prettier-ignore
  for (const s of SPSHOTS) {
    if (!s.on || !s.mine || s.taken) continue;
    const x = s.x - g[0], y = s.y - g[1], z = s.z - g[2], u = x * D[0] + y * D[1] + z * D[2]; // prettier-ignore
    if (u < 4 || len3(x - D[0] * u, y - D[1] * u, z - D[2] * u) > (s.heavy ? 4.5 : 2.6)) continue;
    s.taken = true;
    s.on = false;
    T.hp -= s.heavy ? 5 : 1;
    T.loose = 0;
    L.shiver = 0.9;
    for (let i = 0; i < 4; i++) spBitNew(4, s.x, s.y, s.z, spWild(14), spWild(14), spWild(14), 0.5, 0.14, 0, 1.7, 1, 0.4);
    sfx("clank", null, 0.4);
    if (T.hp > 0) continue;
    T.freeAt = T.t;
    T.taut = 0;
    L.cut = 1;
    L.on = 1;
    sfx("takensnap", null, 1);
    stageShake(0.8, 0.6);
    ((HELM.joltV[0] -= 1.2), (HELM.joltV[2] -= 0.7));
    score("none", 0.6);
    takenFact("line", (T.way = "cut"));
    return true;
  }
  return false;
}
// cut: she is yours again, for as long as it takes two more to find you. A quick hop, at the right time, and one goes by
function takenFree(dt) {
  const T = TAKEN, L = T.line, H = HELM, u = T.t - T.freeAt, m = takenMan(); // prettier-ignore
  T.soft = 0;
  if (u > 0.9) takenOnce("free", () => (m ? say(m, "You cut it. You cut it!", 1.6) : takenTell("It lets go. She is yours. Go.", 2)));
  if (u > 3) takenOnce("more", () => (sfx("takencome", null, 1), takenTell("Then you see the others.", 1.8), (L.on = 3), (L.fly[1] = L.fly[2] = 0.02), (T.come = [0, 0, -1.3])));
  if (u > 3) for (const n of [1, 2]) {
    if (T.told["bite" + n] || (T.come[n] += dt) < 0) continue;
    L.fly[n] = clamp(1 - (1 - T.come[n] / 2.6) ** 2, 0.01, 1);
    if (T.come[n] < 2.6) continue;
    if (!T.missed[n] && H.on && (H.dashT >= 0 || H.boosting)) ((T.missed[n] = true), (T.come[n] = -0.8), (L.fly[n] = 0.01), sfx("takencome", null, 0.7), stageShake(0.3, 0.3), takenTell("Past you. By a hand.", 1.4));
    else takenBite(n, 1);
  } // prettier-ignore
  if (T.told.bite1) ((T.taut = 1), takenTug(dt, T.told.bite2 ? 1.6 : 1));
  if (T.told.bite1 && T.told.bite2) takenLost("cut", 2.6, () => (score("dread", 1.5), takenLamps(0.15), sfx("adzap", null, 0.5)));
}
function takenSpray(n, k) { const p = takenOut([0, 0, 0], ...TAKEN_GRIP[n]); for (let i = 0; i < k; i++) spBitNew(i % 3 ? 4 : 3, p[0], p[1], p[2], spWild(22), 6 + spWild(12), spWild(22), 0.9, i % 3 ? 0.12 : 0.5, i % 3 ? 0 : 2, i % 3 ? 1.6 : 0.2, i % 3 ? 0.9 : 0.2, i % 3 ? 0.4 : 0.22); } // prettier-ignore
// four: you have lost. She comes round, and what was ahead of you slides out of the window
function takenGive() {
  const T = TAKEN, S = SPACE.ship; // prettier-ignore
  takenTo("swing");
  T.over = 0;
  T.swing = [spTurn(S.yaw), S.pitch, S.roll];
  T.from = [...S.at];
  T.line.shiver = 0.6;
  T.taut = 1;
  T.soft = 0;
  T.hang = [...S.at];
  sfx("takencreak", null, 0.9);
  hudLine("");
}
// (she hangs on the line: where she is, is ours to say, whether you sit or walk)
function takenHang(dt, x, y, z) {
  const S = SPACE.ship, h = TAKEN.hang; // prettier-ignore
  h[0] += x * dt, h[1] += y * dt, h[2] += z * dt; // prettier-ignore
  for (let i = 0; i < 3; i++) ((S.at[i] = h[i]), (S.vel[i] = [x, y, z][i]));
}
function takenSwing(dt) {
  const T = TAKEN, t = T.t, m = takenMan(), W = T.swing, long = Math.abs(W[0]) > 1 ? 6 : 2.5, k = smooth(clamp(t / long, 0, 1)); // prettier-ignore
  if (HELM.on && !HELM.away) HELM.away = { k: "taken", t: 9, said: 99 };
  T.v = 9 * k;
  takenHang(dt, T.v, 0, 0);
  takenTurn(lerp(W[0], 0, k), lerp(W[1], 0, k) - Math.sin(k * 3.1416) * 0.06, lerp(W[2], 0, k) + Math.sin(k * 3.1416) * 0.2);
  if (t > 1) takenOnce("dark", () => (takenLamps(0.12), sfx("shipwind", null, 0.3)));
  if (t > 2) takenOnce("lose", () => (m ? say(m, takenHome() ? "The lamps. They're going." : "Where is it taking us?", 2) : takenTell(takenHome() ? "The lamps of the row slide out of the window, one by one." : "Whatever way you were going, it isn't this one.", 3.4)));
  if (t > long + 0.8) takenPullOpen();
}

// ---------- five: the long pull, on your own feet in your own ship. First one hull, then ten, then thousands ----------
const TAKEN_PULL = { one: 0.075, ten: 0.3, flank: 0.325, all: 0.47, lamp: 0.66, near: 0.9 }; // parts of the way
const TAKEN_SWITCH = [1.98, 0.86, 0.45], TAKEN_HOOK = [-1.0, 1.47, -1.99], TAKEN_VALVE = [-4.86, 1.42, 1.98]; // your head lamp's switch; where the mask hangs; what is left in the jugs' line // prettier-ignore
// the mask: one of it, on the hook by the crates
function takenMaskMake() {
  const r = roomAt(-1, 1, -1.5) || PLACE.kit.hold, m = new Mover("taken:mask", r, TAKEN_HOOK), w = { wear: 1, solid: false }; // prettier-ignore
  m.box(-0.075, -0.09, -0.02, 0.075, 0.03, 0.045, [0.2, 0.21, 0.23], { ...w, kind: "rubber" });
  m.box(-0.055, -0.01, 0.045, 0.055, 0.028, 0.055, [0.3, 0.5, 0.55], { ...w, glow: 0.02 });
  m.box(-0.035, -0.085, 0.045, 0.035, -0.02, 0.095, [0.78, 0.45, 0.14], { ...w, glow: 0.02 });
  for (const s of [-1, 1]) m.box(s * 0.075 - 0.006, -0.03, -0.045, s * 0.075 + 0.006, 0.11, -0.03, [0.42, 0.36, 0.22], { ...w, kind: "cloth", turn: [0, 0, s * 0.35] });
  m.box(-0.008, 0.09, -0.05, 0.008, 0.25, -0.036, [0.42, 0.36, 0.22], { ...w, kind: "cloth" });
  m.mat = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, ...TAKEN_HOOK, 1]);
  Object.assign(m, { person: true });
  PLACE.movers.push(m);
  return m;
}
function takenPullOpen() {
  const T = TAKEN, L = PLACE.space, H = HELM; // prettier-ignore
  takenField();
  for (const t of T.old) if (t.mesh !== T.meshes.rope && t.mesh !== T.meshes.claw) t.hidden = true;
  for (const l of L.lights) if (l !== T.yard.light && l.home) l.on = 0;
  T.sun = T.sunTo = 0.03;
  T.sunL = len3(...DEAD_SUN);
  Object.assign(T, { reach: 0, haze: 0, u: 0, x0: T.hang[0], mask: "", winks: 0, wink: 0, slow: 1 });
  takenTo("pull");
  score("dread", 4);
  if (H.on) hudTell(PLAYWITH.now === "keys" ? "Your stick moves nothing. F: get up" : "Your stick moves nothing. Get up", 6);
  takenPullCans();
}
// what there is to do on the way
function takenPullCans() {
  const T = TAKEN, P = TAKEN_PULL, m = takenMan(), hand = (s, at, n, form = "flat") => (handTouch(s, { at, n, form }, 0.3), worldAfter(0.6, () => handFree(s, 0.5))); // prettier-ignore
  takenCan("drive", { say: "Try the drive", at: [1.98, 0.86, -0.45], near: 1.6, on: () => T.u < P.ten, done: () => (hand(-1, [1.98, 0.86, -0.45], [-0.3, 1, 0]), sfx("switch", null, 0.7), sfx("adzap", null, 0.25), worldAfter(0.5, () => takenTell("A click. That's all of her that is left.", 2.6))) });
  // your lamp, at a ship that has none
  takenCan("wink", { say: () => (T.winks ? "Again" : "Blink your lamp at her"), at: TAKEN_SWITCH, near: 1.6, again: true, on: () => T.told.one && T.wink <= 0 && T.winks < 3 && T.u < P.all, done: () => {
    hand(1, TAKEN_SWITCH, [-0.3, 1, 0]);
    sfx("switch", null, 0.8);
    T.wink = 1.5;
    const n = ++T.winks;
    takenFact("winked", n);
    worldAfter(1.6, () => n === 1 ? (m ? say(m, "Hello?", 1.3) : takenTell("Two short, one long. Is anybody aboard.", 2.6)) : n === 2 ? takenTell("Something flashes back. It's your own lamp, in her glass.", 3.4) : m ? say(m, "Leave it. There's nobody.", 2) : takenTell("Nobody is.", 2));
  } }); // prettier-ignore
  if (m) takenCan("him", { say: "Talk to him", at: () => m.head(), near: 2.1, on: () => T.told.ten && !T.end && T.mask !== "hand", done: () => talkOpen(m, TAKEN_LAST(), () => m && personLook(m, null)) });
  // the cold
  takenCan("valve", { say: "Turn the last jug open", at: TAKEN_VALVE, near: 1.8, secs: 2.4, on: () => T.told.cold, tick: (k, on) => on && (handTouch(1, { at: TAKEN_VALVE, n: [0, 0, 1], form: "grip" }, 0.3), Math.random() < 0.05 && sfx("takencreak", null, 0.15)), done: () => (handFree(1, 0.4), sfx("adhiss", TAKEN_VALVE, 0.7), (T.air = Math.min(1, T.air + 0.3)), takenTell("A long breath of it, stale and good. Then the jug is empty too.", 3.4)) }); // prettier-ignore
  takenCan("mask", { say: "Take the mask", at: TAKEN_HOOK, near: 1.9, done: () => { hand(-1, TAKEN_HOOK, [0, 0, -1], "take"); worldAfter(0.3, () => { T.mask = "hand"; sfx("cloth", null, 0.7); takenTell(m ? "One mask. There are two of you." : "One mask. It's enough, for one.", 3); }); } }); // prettier-ignore
  takenCan("wear", { say: "Put the mask on", on: () => T.mask === "hand", near: 9, secs: 0.8, done: () => { T.mask = "you"; takenFact("mask", "you"); for (const s of [1, -1]) handFree(s, 0.7); T.air = Math.min(1, T.air + 0.15); T.breathe = 0; sfx("cloth", null, 0.8); m && say(m, "No, you're right. One of us should see where.", 2.6); } }); // prettier-ignore
  if (m) takenCan("give", { say: "Hold it to his face", at: () => m.head(), near: 1.7, secs: 1.2, on: () => T.mask === "hand", tick: (k, on) => (T.toHim = on ? k : 0), done: () => { T.mask = "him"; T.toHim = 0; takenFact("mask", "him"); handFree(-1, 0.6); sfx("adbreath", null, 0.5); factAdd("cross.friend", 1); worldAfter(1, () => say(m, "You're an idiot. ...Thank you.", 2.6)); } }); // prettier-ignore
}
// where the mask is: on its hook, in your hand, before your mouth, over his
function takenMaskPut(dt) {
  const T = TAKEN, m = T.maskOn, c = CAMERA; // prettier-ignore
  if (!m || !T.mask) return;
  const f = [Math.cos(c.yaw), Math.sin(c.yaw)], M = m.mat, man = takenMan(); // prettier-ignore
  let p, a = c.yaw; // prettier-ignore
  if (T.mask === "hand") {
    p = [c.eye[0] + f[0] * 0.42 + f[1] * 0.13, c.eye[1] - 0.15 + 0.3 * Math.sin(c.pitch), c.eye[2] + f[1] * 0.42 - f[0] * 0.13];
    if (T.toHim > 0 && man) for (let i = 0, k = smooth(T.toHim); i < 3; i++) p[i] = lerp(p[i], man.head()[i] + [Math.cos(man.yaw) * 0.16, 0.1, Math.sin(man.yaw) * 0.16][i], k);
    T.maskAt = p;
    if (!T.maskHeld) ((T.maskHeld = true), handTouch(-1, { at: () => [T.maskAt[0], T.maskAt[1] - 0.05, T.maskAt[2]], n: () => [Math.cos(CAMERA.yaw), 0, Math.sin(CAMERA.yaw)], form: "round" }, 0.3));
    a += Math.PI;
  } else if (T.mask === "you") {
    // (only its rim, low in your eyes)
    const k = Math.sin(c.pitch), q = Math.cos(c.pitch), d = 0.075, u = -0.142; // prettier-ignore
    p = [c.eye[0] + f[0] * (d * q - u * k), c.eye[1] + d * k + u * q, c.eye[2] + f[1] * (d * q - u * k)];
  } else {
    if (!man) return void (m.hidden = true);
    const h = man.head(), y = man.headYaw ?? man.yaw; // prettier-ignore
    p = [h[0] + Math.cos(y) * 0.13, h[1] - 0.02, h[2] + Math.sin(y) * 0.13];
    a = y;
  }
  // (its front looks along its own z)
  M[0] = Math.sin(a); M[2] = -Math.cos(a); M[8] = Math.cos(a); M[10] = Math.sin(a); M[12] = p[0]; M[13] = p[1]; M[14] = p[2]; // prettier-ignore
}
// speed on the way: slow at first, then faster than anything so big should go, then very slow
function takenSpeed(u) {
  const a = smooth(clamp(u / 0.2, 0, 1)), b = smooth(clamp((1 - u) / 0.24, 0, 1)); // prettier-ignore
  return (14 + 88 * a) * b + 7;
}
function takenPull(dt) {
  const T = TAKEN, P = TAKEN_PULL, m = takenMan(), H = HELM, last = TAKEN_LANE - 560, u = (T.u = clamp((T.hang[0] - T.x0) / last, 0, 1)), t = T.t; // prettier-ignore
  if (H.on && !H.away) H.away = { k: "taken", t: 9, said: 99 }; // (you sat down again)
  // (while you two talk she isn't pulled past the picture)
  const want = takenSpeed(u) * (TALK.on && u > P.ten - 0.02 ? clamp((P.all - u) * 12, 0.12, 1) : 1);
  T.v += (want - T.v) * (1 - Math.exp(-0.6 * dt));
  const rough = clamp(T.v / 102, 0, 1);
  takenHang(dt, T.v, Math.cos(t * 0.19) * 1.5 + (T.from[1] - T.hang[1]) * 0.1, Math.sin(t * 0.13) * 5 * (1 - u) + (T.from[2] - T.hang[2]) * 0.1 * (0.3 + u));
  takenTurn(Math.sin(t * 0.17) * 0.035, Math.sin(t * 0.23) * 0.018 + 0.01, Math.sin(t * 0.11) * 0.05);
  // she creaks; the harder ones you feel in your knees
  if (Math.random() < dt * 0.25 * (0.3 + rough)) ((T.line.shiver = 0.5), sfx("takencreak", null, 0.2 + 0.25 * rough), (H.joltV[1] -= 0.12), H.on || stageShake(0.12 + 0.15 * rough, 0.5));
  if (Math.floor(t / 4.4) !== Math.floor((t - dt) / 4.4)) sfx("takenhum", null, 0.35);
  takenLamps(0.12);
  // the lamps where you live: one flicker more with every hull, and out when the cold comes
  const out = clamp((u - P.lamp + 0.06) / 0.1, 0, 1);
  takenHold(lerp(0.75, 0.16, out) * (Math.sin(t * 2.7) * Math.sin(t * 7.1) > 0.72 - 0.3 * out ? 0.3 : 1));
  // your head lamp blinked at her: two short, one long
  if (T.wink > 0) T.wink -= dt;
  const w = 1.5 - T.wink, lit = T.wink > 0 && (w < 0.18 || (w > 0.36 && w < 0.54) || w > 0.8); // prettier-ignore
  // one: a black thing that puts the stars out, then an edge of it
  T.reach = (u < P.one ? 520 * smooth(clamp(u / 0.05, 0, 1)) : lerp(520, 1500, smooth(clamp((u - P.one - 0.1) / 0.24, 0, 1)))) * (T.wink > 0 ? (lit ? 1.9 : 0.25) : 1);
  if (u > 0.01) T.sunTo = u < P.ten ? 0.05 : 0.1;
  if (u > P.one - 0.045) takenOnce("one", () => (takenEyes(0.62, 0.05), m ? (personLook(m, [3, 1.6, 4]), say(m, "There. That's a ship.", 2)) : takenTell("A ship, on the right. No lamps.", 2.6)));
  // ten
  if (u > P.one + 0.11) takenOnce("ten", () => (m ? (personLook(m, "you"), say(m, "Look at their windows. There's nobody in there. There hasn't been for longer than there's been me.", 5)) : takenTell("Another. And behind that one, another.", 3.4)));
  if (u > P.ten && !TALK.on) takenOnce("ten2", () => !m && takenTell("Not wrecks. A wreck stays where it died. These go where you go, as fast as you, all of them.", 5.5));
  T.haze += ((u < P.one ? 0 : u < P.all - 0.02 ? 0.05 : u > P.near ? 0.55 : 1.15) - T.haze) * (1 - Math.exp(-0.35 * dt));
  // he gets up as well, and goes to the slot of window where you live: her flank is on that side
  if (u > P.ten - 0.03 && !TALK.on) takenOnce("up", () => m && (personStand(m), personWalk(m, [[0.85, -1.0], [0.3, -0.75], [0.12, -0.1], [-0.9, -0.1], [-2.35, -1.05]], 1, -Math.PI / 2)));
  if (u > P.flank && !TALK.on && u < P.all - 0.085) takenOnce("flank", () => (takenEyes(-1.15, 0.02), sfx("takencreak", null, 0.6), m ? (personLook(m, [-2.35, 1.5, -6]), say(m, "Come here. Come and look at this side.", 2.4)) : takenTell("On the left the stars go out. One of them goes by for as long as you can hold your breath.", 4)));
  // thousands
  if (u > P.all - 0.035) takenOnce("strike", () => (scoreHit("reveal"), score("wonder", 3), (T.sunV = 0.3), takenEyes(0.1, 0.05), m && u && personLook(m, [6, 1.5, 0])));
  if (u > P.all - 0.02) T.sunTo = 1;
  if (u > P.all + 0.03) takenOnce("mfwd", () => m && !m.sitting && personWalk(m, [[-0.9, -0.1], [0.12, -0.1], [0.3, -0.8], [1.35, -0.72]], 1, 0.2));
  if (u > P.all + 0.12) takenOnce("many", () => (m ? say(m, "How many is that?", 1.8) : takenTell("You try to count one row of them, and stop.", 4)));
  // the one lamp
  if (u > P.ten) { const k = Math.max(0.5 * clamp((u - P.ten) / 0.03, 0, 1), clamp((u - P.lamp + 0.07) / 0.07, 0, 1)); T.yard.lamp(k * (0.94 + 0.06 * Math.sin(time * 1.3))); } // prettier-ignore
  if (u > P.lamp) takenOnce("lamp", () => (m ? say(m, "One light. I liked it better without.", 2.4) : takenTell("One light, ahead. Yellow. Somebody is at home.", 4)));
  // no air: it goes slowly, and it isn't bad
  if (u > P.lamp + 0.03) takenOnce("cold", () => (score("grief", 5), sfx("adhiss", [-3, 1.4, 1], 0.5), m ? say(m, "Is it cold, or is it me?", 2) : takenTell("The scrubber has stopped. You notice it by how little you mind.", 4)));
  if (T.told.cold) T.air = Math.max(T.mask === "you" ? 0.42 : 0, T.air - dt * (T.mask === "you" ? 0.012 : 0.034));
  if (T.told.cold && !T.mask && T.air < 0.86) takenOnce("hook", () => takenTell(m ? "There was a mask. Where you live, on the hook." : "There was a mask, on the hook by the crates.", 4));
  if (T.told.cold && (T.breathe = (T.breathe || 0) - dt) < 0) ((T.breathe = T.mask === "you" ? 3 : lerp(3.8, 2.3, T.air)), sfx("adbreath", null, T.mask === "you" ? 0.6 : 0.3), T.mask !== "you" && T.air < 0.8 && stageShake(0.07, 0.9));
  if (T.air < 0.55) takenOnce("him2", () => m && T.mask !== "him" && (personLook(m, "you"), say(m, { promise: "Say it again.", name: "Ask me again.", nobody: "Cousin.", fear: "I'm not, now.", struck: "I should have asked.", breath: "Four. And six." }[takenFact("last")] || "Don't fall asleep before me.", 2.4))); // prettier-ignore
  takenMaskPut(dt);
  // heavy: your legs first, then your eyes
  if (T.air < 0.6 && !H.on && !STAGE.grip) stageGrip({ slow: lerp(0.35, 0.6, T.air), why: "cold", most: 9.5 });
  if (STAGE.grip && STAGE.grip.why === "cold" && (STAGE.grip.t > 1 || H.on)) stageGrip(null); // (said anew: it goes on getting heavier)
  STAGE.fadeTo = T.air < 0.75 ? clamp(0.35 + T.air, 0, 1) - (0.5 + 0.5 * Math.sin(t * 1.1)) * 0.3 * (0.75 - T.air) : 1;
  STAGE.fadeV = 0.6;
  if (u > P.near) takenOnce("near", () => (sfx("takencome", null, 0.3), T.mask === "you" && takenTell("A yard. A crane. And your ship, going into its arms like a tired child.", 4.5)));
  if (u > P.lamp) worldNear("gather");
  if ((T.air <= 0.1 || u >= 0.999) && !T.end) ((T.end = true), takenBlack());
}
// your eyes shut, wherever you are
function takenBlack(now) {
  const T = TAKEN;
  if (T.k === "black" || T.k === "table") return;
  takenTo("black");
  if (TALK.on) ((TALK.done = null), talkShut());
  stageSub("");
  stageGrip(null);
  takenCannot();
  stageActStop();
  CHASE.out = false;
  if (!now && !HELM.on) lowSet(true); // (your knees)
  stageFade(0, now ? 0.05 : 1.6);
  score("none", 3);
  if (!now) (sfx("takenclamp", null, 0.5), stageShake(0.3, 0.6));
  T.dark = 0;
  T.on = null;
  worldNear("gather", true);
}
// in the black: the place with the table comes round you
addEventListener("DOMContentLoaded", () => {
  const tick = worldTick;
  worldTick = dt => {
    const T = TAKEN;
    if (T.k === "wait") {
      stageFade(0, 0.5);
      if ((T.t += dt) > 1 && worldReady("takenship")) worldJoin("takenship", { then: () => takenTake() });
      else if (T.t > 1) worldNear("takenship", true);
    } else if (T.k === "black") {
      STAGE.fadeTo = 0;
      STAGE.fadeV = 0.8;
      if (!STAGE.fade) T.dark += dt;
      if (T.dark > 2.5 && typeof takenTable === "function") {
        worldNear("gather", true);
        if (worldReady("gather") || PLACE.id === "gather") {
          takenTo("table");
          PLACE.id === "gather" ? takenTable() : worldJoin("gather", { then: () => takenTable() });
        }
      }
    }
    takenTableTick(dt);
    tick(dt);
  };
});

// ---------- sounds ----------
Object.assign(SFX, {
  // a chain drawn over a deck, a long way off
  takendrag: k => { for (let i = 0; i < 16; i++) k.nz(0.05, 900 + 500 * hash(i), 260, 0.1 + 0.05 * hash(i * 3), "bandpass", 3, i * 0.105 + 0.05 * hash(i * 7), 0.004); k.nz(1.9, 240, 130, 0.2, "lowpass", 0.8, 0, 0.5); }, // prettier-ignore
  // it comes: a cable running out
  takencome: k => (k.nz(2.4, 260, 1900, 0.28, "bandpass", 1.6, 0, 1.6), k.tone("sawtooth", 46, 92, 2.4, 0.09, 0, 1.4, 420)),
  takencreak: k => { for (let i = 0; i < 5; i++) k.tone("sawtooth", 92 - i * 7 + 14 * hash(i * 3 + time), 78 - i * 7, 0.18, 0.06, i * 0.12, 0.03, 520); k.nz(0.9, 420, 160, 0.16, "bandpass", 2.4, 0, 0.2); k.tone("sine", 58, 44, 1.1, 0.22, 0, 0.2); }, // prettier-ignore
  takensnap: k => (k.nz(0.09, 6200, 900, 0.9, "highpass", 0.7), k.tone("triangle", 1400, 210, 0.5, 0.24), k.nz(1.3, 2600, 180, 0.3, "bandpass", 1.2, 0.05), k.tone("sine", 82, 30, 0.8, 0.6)),
  // the line itself: a very low string
  takenhum: k => (k.tone("sine", 55, 54.6, 3.6, 0.2, 0, 1.1), k.tone("triangle", 110.4, 109.8, 3.2, 0.035, 0, 1.3), k.tone("sine", 82.5, 82.2, 3, 0.05, 0.2, 1.2)),
  // the ring: the hinge, the two halves meeting close to your bones, the pin going home
  takenring: k => (k.nz(0.03, 3800, 1500, 0.8, "highpass", 0.8), k.tone("triangle", 392, 388, 1.6, 0.2), k.tone("sine", 96, 52, 0.35, 0.8), k.tone("sine", 1086, 1080, 0.5, 0.05), k.nz(0.05, 2600, 900, 0.7, "bandpass", 2, 0.16), k.tone("triangle", 620, 600, 0.12, 0.2, 0.16)),
  takenclamp: k => (k.tone("sine", 70, 28, 0.9, 0.9), k.nz(0.2, 1500, 160, 0.5), k.tone("triangle", 190, 181, 1.4, 0.13), k.nz(0.7, 500, 120, 0.2, "lowpass", 0.7, 0.4)),
}); // prettier-ignore

// ---------- six: the table. You wake on it, in the Gather (Yard's room `table`), in straps, and stand up from it ----------
const TAKENT = { on: false, t: 0, toll: null, ring: null, ringK: 0, ringT: 0, shut: 0, helm: null, bits: null, bowl: null, eat: 0, light: 0, beats: [], amber: 0 }; // prettier-ignore
const TAKEN_EYE = { lie: [18.86, 1.03, 27.88] };
const TAKEN_BOWL = [20.62, 0.8, 25.5]; // on the small table
const TAKEN_STOOL = [21.6, 0.47, 29.2];
const takenSays = (text, secs) => TAKENT.toll && (stageSub(text, TAKENT.toll, secs)); // (low in the picture: you don't always look at her)
// beats of the table that go on while you talk (a scene's own beats stop with it)
const takenIn = (secs, f) => TAKENT.beats.push([TAKENT.t + secs, f]);
function takenBoxes(name, make) {
  const m = new Mover("taken:" + name, roomAt(19.5, 1, 28) || PLACE.rooms[0], [19.5, 1, 28]);
  make(m);
  for (const b of m.list) b.solid = false;
  Object.assign(m, { person: true, hidden: true, mat: new Float32Array(ONE) });
  PLACE.movers.push(m);
  return m;
}
// the ring in two halves, on its hinge behind the left ear
const TAKEN_R = 0.105;
function takenRingMake() {
  const all = [];
  ringShape({ box: (...a) => all.push(a) }, "iron", TAKEN_R, 1, 7);
  const Z = TAKEN_R * 1.06, cut = -Z * 0.42; // prettier-ignore
  const half = front => m => { for (const a of all) if ((a[2] + a[5]) / 2 > cut === front) m.box(...a); }; // prettier-ignore
  return { front: takenBoxes("ring", half(true)), back: takenBoxes("ringback", half(false)), hinge: [TAKEN_R * 0.93, 0, cut] };
}
const takenAx = v3 => { const l = len3(...v3) || 1; return v3.map(x => x / l); }; // prettier-ignore
const takenCross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// where your own fingers find it: the side of the block before your throat
const takenThroat = () => { const p = RING.p || BODY.pose.keys[0], e = CAMERA.eye; return RING.p ? [p[0] + 0.165, p[1] - 0.05, p[2] + 0.075] : [e[0] + 0.1, e[1] - 0.2, e[2] + 0.03]; }; // prettier-ignore
const takenBreathe = () => sfx("adbreath", null, 0.5);
// a hand's breadth of polished steel, for people who don't believe it: a real glass (08d)
function takenGlass() {
  const at = [19.84, 1.53, 27.91], n = [-0.995, 0, 0.1], l = Math.hypot(n[0], n[2]), w = 0.27, h = 0.3, a = Math.atan2(n[2], n[0]); // prettier-ignore
  const m = takenBoxes("steel", m => (m.box(-0.012, -h / 2 - 0.012, -w / 2 - 0.012, -0.002, h / 2 + 0.012, w / 2 + 0.012, [0.5, 0.5, 0.5], { wear: 1 }), m.box(-0.012, -h / 2 - 0.018, -w / 2 - 0.018, 0.004, -h / 2, w / 2 + 0.018, [0.42, 0.3, 0.2], { wear: 1 }), m.box(-0.012, h / 2, -w / 2 - 0.018, 0.004, h / 2 + 0.018, w / 2 + 0.018, [0.42, 0.3, 0.2], { wear: 1 }), m.box(-0.012, -h / 2, -w / 2 - 0.018, 0.004, h / 2, -w / 2, [0.42, 0.3, 0.2], { wear: 1 }), m.box(-0.012, -h / 2, w / 2, 0.004, h / 2, w / 2 + 0.018, [0.42, 0.3, 0.2], { wear: 1 }))); // prettier-ignore
  const c = Math.cos(a), q = Math.sin(a), M = m.mat; // prettier-ignore
  M[0] = c; M[2] = q; M[8] = -q; M[10] = c; M[12] = at[0]; M[13] = at[1]; M[14] = at[2]; // prettier-ignore
  return { m, M: { at, n: [n[0] / l, 0, n[2] / l], w, h, room: roomAt(at[0], 1, at[2]), steam: 0 } };
}
// where the ring is while she holds it: k 0 on the table beside your head, 1 up in the lamp, 2 before your eyes, 3 past your chin, 4 round your neck
const TAKEN_RING_AT = [
  { p: [18.92, 0.83, 27.72], z: [1, 0.05, 0], y: [0, 1, 0] },
  { p: [19.25, 1.33, 27.74], z: [-0.5, 0.8, 0.1], y: [-0.7, -0.5, 0.42] },
  { p: [18.985, 1.2, 27.72], z: [-0.42, 0.55, 0.72], y: [-0.5, -0.68, 0.53] }, // over your eyes: you look through it at her
  { p: [19.09, 1.08, 27.83], z: [-0.1, 0.9, 0.3], y: [-0.9, -0.3, 0.2] },
  { p: [19.03, 0.93, 27.88], z: [0.1, 1, 0], y: [-1, 0.1, 0] },
];
function takenRingPut() {
  const T = TAKENT, R = T.ring; // prettier-ignore
  if (!R) return;
  const i = Math.min(TAKEN_RING_AT.length - 2, Math.floor(T.ringK)), k = smooth(clamp(T.ringK - i, 0, 1)), A = TAKEN_RING_AT[i], B = (i === TAKEN_RING_AT.length - 2 && ringSeat(CAMERA)) || TAKEN_RING_AT[i + 1], /* (it ends exactly where you will wear it) */ mix = (a, b) => a.map((v, j) => lerp(v, b[j], k)); // prettier-ignore
  const p = mix(A.p, B.p), z = takenAx(mix(A.z, B.z)), x = takenAx(takenCross(mix(A.y, B.y), z)), y = takenCross(z, x), a = (1 - T.shut) * 1.15, h = R.hinge; // prettier-ignore
  T.ringAt = p;
  T.ringX = x;
  T.ringZ = z;
  for (const [m, w] of [[R.front, a], [R.back, 0]]) {
    // (the front half turns about the hinge)
    const c = Math.cos(w), s = Math.sin(w), M = m.mat, hx = h[0] - (h[0] * c + h[2] * s), hz = h[2] - (-h[0] * s + h[2] * c); // prettier-ignore
    for (let j = 0; j < 3; j++) {
      M[j] = x[j] * c - z[j] * s;
      M[4 + j] = y[j];
      M[8 + j] = x[j] * s + z[j] * c;
      M[12 + j] = p[j] + x[j] * hx + z[j] * hz;
    }
    m.hidden = T.shut >= 1 && T.ringDone;
  }
}
// the helmet on the stool, with a ring of its own; and what is left of it
function takenHelmMake() {
  const c = [0.62, 0.36, 0.16], w = { wear: 1 }; // prettier-ignore
  const shape = put => {
    put(-0.14, 0.02, -0.15, 0.14, 0.24, 0.13, c, 0), put(-0.115, 0.24, -0.12, 0.115, 0.285, 0.1, c, 1), put(-0.17, 0.05, -0.1, -0.14, 0.2, 0.06, [0.4, 0.38, 0.36], 2), put(0.14, 0.05, -0.1, 0.17, 0.2, 0.06, [0.4, 0.38, 0.36], 3);
    put(-0.112, 0.075, 0.13, 0.112, 0.2, 0.14, [0.05, 0.07, 0.09], 4), put(-0.125, 0.2, 0.128, 0.125, 0.222, 0.155, [0.7, 0.64, 0.54], 5), put(-0.125, 0.055, 0.128, 0.125, 0.076, 0.155, [0.7, 0.64, 0.54], 6), put(-0.12, 0, -0.12, 0.12, 0.03, 0.12, [0.2, 0.2, 0.22], 7);
  }; // prettier-ignore
  const whole = takenBoxes("helmet", m => shape((a, b, d, e, f, g, q) => m.box(a, b, d, e, f, g, q, w)));
  const ring = RING_PARTS.map(part => takenBoxes("helmetring" + part, m => ringShape(m, part, 0.118, 1.05, 3)));
  const bits = takenBoxes("helmetbits", m => shape((a, b, d, e, f, g, q, i) => {
    // open like a tin: the back half still stands, the front lies round it
    if (i === 0) for (const [x, y, z, s, t] of [[-0.09, 0.05, -0.13, 0.05, 0.3], [0.02, 0.07, -0.135, 0.07, -0.12], [0.1, 0.035, -0.1, 0.035, -0.5]]) m.box(x - s, 0.005, z - 0.012, x + s, y + 0.09, z + 0.012, q, { wear: 1, turn: [0.24, t, t * 0.4], pivot: [x, 0, z] });
    else if (i === 7) m.box(a, b, d, e, f, g, q, w);
    else m.box(a * 0.5, 0.002, 0.02 + i * 0.012, a * 0.5 + (e - a) * 0.4, 0.014, 0.05 + i * 0.012, q, { wear: 1, turn: [0, i * 1.3, 0], pivot: [0, 0, 0] });
  })); // prettier-ignore
  for (const m of [whole, bits, ...ring]) { const W = m.mat, a = 2.62, up = ring.includes(m) ? 0.02 : 0, C = Math.cos(a), S = Math.sin(a); W[0] = S; W[2] = -C; W[8] = C; W[10] = S; W[12] = TAKEN_STOOL[0]; W[13] = TAKEN_STOOL[1] + up; W[14] = TAKEN_STOOL[2]; m.hidden = m === bits; } // prettier-ignore
  ring[2].hidden = true;
  const fly = Array.from({ length: 16 }, (_, i) => takenBoxes("shard" + i, m => { const a = 0.012 + 0.03 * hash(i * 2.2); m.box(-a, -0.006, -a * 0.6, a, 0.006, a * 0.6, i % 3 ? c : [1, 0.62, 0.25], i % 3 ? w : { glow: 0.8 }); })); // prettier-ignore
  const flash = takenBoxes("flash", m => { for (let i = 0; i < 7; i++) m.box(-0.02, -0.02, -0.02, 0.24 + 0.2 * hash(i), 0.02, 0.02, [1, 0.85, 0.6], { glow: 1, lampless: true, turn: [0, i * 0.9, i * 1.7], pivot: [0, 0, 0] }); m.box(-0.13, -0.13, -0.13, 0.13, 0.13, 0.13, [1, 0.92, 0.75], { glow: 1, lampless: true, turn: [0.6, 0.6, 0], pivot: [0, 0, 0] }); }); // prettier-ignore
  flash.mat[12] = TAKEN_STOOL[0], flash.mat[13] = TAKEN_STOOL[1] + 0.14, flash.mat[14] = TAKEN_STOOL[2]; // prettier-ignore
  return { whole, ring, bits, fly, flash };
}
// one item of hers out of nothing, in her hand
const takenGives = (kind, i) => { const it = itemMake({ name: "taken:" + kind, kind: ITEM_SHAPES[kind] ? kind : "tin", at: [19.1, 0.84, 27.7], hidden: false }); if (i !== undefined) itemTake(it, TAKENT.toll, i); return it; }; // prettier-ignore
// ---------- the straps: two over you, one round your right hand, which was drawn in a hurry ----------
const TAKEN_CUFF = [19.32, 0.85, 28.2];
function takenStraps() {
  const belt = [0.42, 0.29, 0.17], iron = [0.55, 0.5, 0.44], w = { wear: 1 }, over = (m, x, a, b, top, wide) => { const n = 6, P = Array.from({ length: n + 1 }, (_, i) => { const k = i / n; return [lerp(a, b, k), 0.818 + (top - 0.818) * Math.max(0, Math.sin(k * 3.1416)) ** 0.55]; }); for (let i = 0; i < n; i++) { const [z0, y0] = P[i], [z1, y1] = P[i + 1], l = Math.hypot(z1 - z0, y1 - y0) / 2 + 0.004, z = (z0 + z1) / 2, y = (y0 + y1) / 2; m.box(x - wide, y - 0.004, z - l, x + wide, y + 0.004, z + l, belt, { ...w, kind: "cloth", turn: [Math.atan2(-(y1 - y0), z1 - z0), 0, 0], pivot: [x, y, z] }); } m.box(x - wide - 0.006, top - 0.004, (a + b) / 2 - 0.03, x + wide + 0.006, top + 0.012, (a + b) / 2 + 0.03, iron, w); }; // prettier-ignore
  const at = f => takenBoxes("strap", m => (f(m), (m.mat = new Float32Array(ONE)))); // prettier-ignore
  // (worn over the hips and the shins; the third is only a loop on a ring in the table)
  const L = [at(m => over(m, 19.36, 27.6, 28.17, 1.135, 0.04)), at(m => over(m, 19.98, 27.65, 28.15, 1.065, 0.03)), at(m => { over(m, TAKEN_CUFF[0], TAKEN_CUFF[2] - 0.06, TAKEN_CUFF[2] + 0.06, 0.905, 0.024); m.box(TAKEN_CUFF[0] - 0.012, 0.815, TAKEN_CUFF[2] + 0.055, TAKEN_CUFF[0] + 0.012, 0.835, TAKEN_CUFF[2] + 0.085, iron, w); })]; // prettier-ignore
  for (const m of L) m.hidden = false;
  return L;
}
// open: they fall off the edges of the table
const takenLoose = i => { const m = TAKENT.straps[i]; if (m && !m.hidden) ((m.hidden = true), sfx("rattle", [19.5, 0.8, 28], 0.35), sfx("cloth", null, 0.5)); }; // prettier-ignore

function takenTable() {
  const T = TAKENT, U = PLACE.table; // prettier-ignore
  TAKEN.k = "table";
  takenFact("at", "table");
  takenFact("man") || takenFact("man", takenHim());
  // (nobody got up from the helm: you were carried)
  Object.assign(HELM, { on: false, k: 0, away: null, raid: null, plates: 5 });
  helmThumbs();
  CHASE.out = false;
  stageGrip(null);
  takenCannot();
  lowSet(false);
  BODY.low = 0;
  for (const q of [1, -1]) handFree(q, 0.01);
  if (HANDS.wear === "night") HANDS.wear = "day";
  hudLine("");
  $("dot").style.visibility = "";
  bodyPlace(U.up[0], U.up[1], U.up[2]);
  saveNow(); // (from here on a save wakes you here)
  for (const p of PEOPLE) if (p.id !== "toll") p.hidden = true;
  let toll = PEOPLE.find(p => p.id === "toll" && !p.gone);
  if (!toll) toll = folkPut("toll", 19.42, 27.28, Math.PI / 2 + 0.25);
  Object.assign(T, { on: true, t: 0, w: 0, f: 0, toll, ringK: 0, ringTo: 0, shut: 0, shutTo: 0, glass: null, ringDone: false, hands: false, eat: 0, beats: [], amber: 0, blown: false, over: false, place: PLACE, lamp: PLACE.L && PLACE.L.t0 ? (PLACE.L.t0.on || 1) * 0.44 : 0.44, // prettier-ignore
    k: "straps", said: 0, line: takenStrapLine(), acted: "", grip: 0, forkAt: "table", open: false, up: false, seen: {}, steel: 0, wasAt: null, count: 0, door: 0, doorT: 0, rushT: 0, rushes: 0, quiet: 0, lift: 0, held: null }); // prettier-ignore
  Object.assign(T, { nudge: null, turned: false, lastYaw: undefined, lines: null, free: false, pull: 0, asked: false, eaten: false, bowlUp: false, kn0: undefined, kn: undefined, beat: 0, smoke: 0, flash: 0, blink: 0, forkAt: "table" });
  delete SCENES.actors.toll;
  if (toll.sitting) personStand(toll);
  toll.hidden = false;
  personPlace(toll, 19.42, 27.28, Math.PI / 2 + 0.25);
  personLook(toll, "you");
  T.ring = takenRingMake();
  T.ring.front.hidden = T.ring.back.hidden = false;
  T.helm = takenHelmMake();
  T.straps = takenStraps();
  T.card = takenGives("card");
  T.fork = takenGives("fork");
  itemSet(T.fork, [19.62, 0.83, 28.3], 0.5);
  T.card.show = false;
  T.bowl = takenGives("nbowlfull");
  itemSet(T.bowl, TAKEN_BOWL, 0.4);
  T.empty = takenGives("nbowl");
  T.empty.show = false;
  T.glass = takenGlass();
  const D = PLACE.doors.table;
  if (D) ((D.want = 0), (D.open = 0), (D.guard = () => (T.on && !T.over && !T.blown ? "Not before you've heard it" : "")));
  const e = TAKEN_EYE.lie, flat = [19.5, 0.93, 27.88, 20.36, 0.93, 27.92, 1]; // prettier-ignore
  bodyPose([[0, ...e, 0, 0.92, 0.12], [2, ...e, 0, 0.92, 0.12], [1e6, ...e, 0, 0.92, 0.12]], null);
  BODY.pose.legs = [[0, ...flat], [2, ...flat], [1e6, ...flat]];
  T.cuffAt = [TAKEN_CUFF[0] + 0.03, TAKEN_CUFF[1], TAKEN_CUFF[2]];
  handTouch(1, { at: () => T.cuffAt, n: [0, 1, 0], form: "loose" }, 0.01);
  STAGE.fade = STAGE.fadeTo = 0;
  score("none", 1);
  takenStrapCans();
}
const takenFrom = id => typeof isFrom === "function" && isFrom(id);
// the first thing you do is what she remembers; a hand laid on her counts for more
const TAKEN_MORE = { quiet: 0, asked: 1, looked: 1, away: 1, pin: 2, hummed: 2, fork: 3, fought: 4 };
function takenDid(k, toll = 0) {
  const T = TAKENT;
  if (T.acted && TAKEN_MORE[T.acted] >= TAKEN_MORE[k]) return false;
  T.acted = k;
  takenFact("act", k);
  if (toll) folkToll(toll);
  return true;
}
// her hands on the ring's two sides
function takenRingHand(o, i) {
  const p = TAKENT.ringAt || TAKEN_RING_AT[0].p, x = TAKENT.ringX || [0, 0, -1], s = i ? 1 : -1, e = (TAKENT.ringK > 2.2 && TAKENT.ringE ? TAKENT.ringE : (TAKENT.ringE = x[0] > 0 ? 1 : -1)) * s; // prettier-ignore
  // (as it comes down round your neck her hands go to the front of it: beside your neck there is no room for them)
  const k = smooth(clamp(TAKENT.ringK - 2.6, 0, 1)), z = TAKENT.ringZ || [0, 1, 0]; // prettier-ignore
  for (let j = 0; j < 3; j++) o[j] = p[j] - x[j] * lerp(0.115, 0.085, k) * e + z[j] * 0.1 * k;
  o[1] += 0.01 + 0.02 * k;
}
const TAKEN_HANDS = [0, 1].map(i => o => takenRingHand(o, i));
// ---------- on the table: what she does, in her own time ----------
const takenStrapLine = () => {
  const T = TAKENT, toll = () => T.toll; // prettier-ignore
  const shut = () => { if (T.ringDone) return; T.ringTo = T.ringK = 4; T.shut = T.shutTo = 1; T.ringDone = true; ringPut({ quiet: true }); T.amber = 1; }; // prettier-ignore
  return [
    [0.2, () => sfx("folkfork", [19.4, 1.4, 27.2], 0.7)],
    [1.2, () => takenSays("Breathing by itself. Good.", 2.2)],
    [2.6, () => ((STAGE.fadeTo = 0.35), (STAGE.fadeV = 0.8), sfx("cloth", [19, 1, 28], 0.6))],
    [3.4, () => ((STAGE.fadeTo = 0.05), (STAGE.fadeV = 1.6))],
    [4.0, () => ((STAGE.fadeTo = 1), (STAGE.fadeV = 0.9), (T.nudge = { at: [19.5, 1.32, 27.62], t: 2.4 }))],
    [4.6, () => { T.card.show = true; itemTake(T.card, toll(), 1); armHold(toll(), 1, [-0.06, 0.34, 0.3], [0.25, 0.9, 0.3], [0.8, 0, -0.6], 0.6, 0.55); personLook(toll(), [19.1, 1.4, 27.4]); }], // prettier-ignore
    [5.4, () => takenSays("Runner. Forty years old, the ship.", 2.6)],
    [8.2, () => (personLook(toll(), "you"), takenSays("The other one I can't tell yet.", 2.4))],
    [10.6, () => (itemPut(T.card, [19.42, 0.83, 27.74], 0.4), armRest(toll(), 1, 0.5))],
    [11.3, () => { T.hands = true; T.ringTo = 1; T.ringV = 0.6; sfx("ironPull", [19.1, 1, 27.8], 0.35); }], // prettier-ignore
    [12.2, () => takenSays("Chin up. It's only cold for a moment.", 2.4)],
    // she bends over you, and it comes
    [14.2, () => (personWalk(toll(), [[19.4, 27.27]], 0.5, Math.PI / 2 + 0.3), (toll().leanWant = 0.62), sfx("cloth", toll().pos, 0.7), (T.ringTo = 2), (T.ringV = 0.5), (T.nudge = { at: () => T.ringAt, t: 2 }))],
    [16.8, () => ((T.ringTo = 4), (T.ringV = 1.1), takenBreathe())],
    [18.7, () => ((T.shutTo = 1), (T.shutV = 2.4), sfx("ironPull", [19, 0.95, 27.9], 0.55))],
    [19.1, () => (shut(), stageShake(0.9, 0.35), sfx("takenring", null, 1), T.acted || takenDid("quiet", 1), takenCannot("wrist"), takenCannot("fork"))],
    [20, () => { T.hands = false; for (const i of [0, 1]) armRest(toll(), i, 0.7); toll().leanWant = 0.3; takenBreathe(); if (T.held === "wrist") ((T.held = null), handFree(1, 0.5)); T.forkAt = "her"; itemTake(T.fork, toll(), 1); armHold(toll(), 1, [-0.12, 0.34, 0.24], [0.1, 0.95, 0.2], [0.6, 0, 0.6], 0.6, 0.55); }], // prettier-ignore
    [21, () => ((toll().leanWant = 0.5), armTouch(toll(), 1, [19.1, 1.04, 27.8], [0, -0.9, 0.4], 0.5, 0.55, "pinch"))],
    [21.5, () => (scoreHit("toll"), ringTone(1), (T.amber = 1), (RING.blink = 1), stageShake(0.18, 2.4))],
    [22.2, () => ((toll().leanWant = 0), armHold(toll(), 1, [-0.12, 0.42, 0.2], [0.1, 0.98, 0.1], [0.6, 0, 0.6], 0.7, 0.55), takenSays("Hear that? That's how I know where you are.", 3), takenFrom("choir") && (takenFact("fork", true), takenIn(6, () => takenTell("Her fork is one note. What answers it in the ring is another, a little lower.", 5))))], // prettier-ignore
    [24.6, () => (armTouch(toll(), 0, [19.56, 1.09, 27.9], [0, -1, 0], 0.5, 0.5, "palm"), takenCannot("cuff"))],
    [25.3, () => (takenLoose(0), takenLoose(2), handFree(1, 0.5), armTouch(toll(), 0, [20.02, 1.06, 27.9], [0, -1, 0], 0.5, 0.5, "palm"))],
    [26.1, () => (takenLoose(1), armRest(toll(), 0, 0.6), takenSays("Sit up. Slowly.", 1.8), personWalk(toll(), [[19.9, 26.95], [20.6, 26.45], [21.6, 26.2]], 0.8, 2.3), (T.open = true), (T.openAt = T.t))],
  ]; // prettier-ignore
};
// what you can do in the straps
function takenStrapCans() {
  const T = TAKENT, awake = () => T.w > 4.4 && !T.open; // prettier-ignore
  // the right hand: it gives a little, each time you pull
  takenCan("cuff", { say: () => "Work your hand loose", at: TAKEN_CUFF, secs: 2.6, on: () => awake() && !T.free, tick: (k, on) => {
    T.pull = on ? k : 0;
    if (on && Math.floor(T.t * 2.2) !== Math.floor((T.t - 1 / 60) * 2.2)) (sfx("rattle", TAKEN_CUFF, 0.3), stageShake(0.12, 0.25), k > 0.35 && takenOnceT("sore", () => takenSays("You'll only make it sore.", 1.8)));
  }, done: () => { T.free = true; T.pull = 0; takenLoose(2); handTouch(1, { at: [19.18, 1.02, 28.1], n: [0, 1, 0], form: "loose" }, 0.35); T.held = null; } }); // prettier-ignore
  // her wrist, once there is a ring in her hands: as long as you hold it, it does not come
  takenCan("wrist", { say: "Take hold of her wrist", at: () => T.ringAt || TAKEN_RING_AT[0].p, near: 1.4, secs: 2.8, on: () => awake() && T.free && T.ringK > 0.9 && !T.ringDone && T.held !== "fork", tick: (k, on) => {
    if (on && T.held !== "wrist") { T.held = "wrist"; handTouch(1, { at: () => { const a = T.ringAt, x = T.ringX, q = x[2] > 0 ? 1 : -1; return [a[0] + x[0] * 0.15 * q, a[1] + 0.02 + x[1] * 0.15 * q, a[2] + x[2] * 0.15 * q]; }, n: [0.2, 0.3, -0.8], form: "grip" }, 0.25); sfx("cloth", null, 1); takenDid("fought", -1); takenOnceT("grip", () => takenSays("That's a good hand. Hold on, if it helps.", 2.4)); } // prettier-ignore
    T.grip = on ? 1 : 0;
    if (on) stageShake(0.12 + 0.2 * k, 0.2);
  }, done: () => ((T.grip = 0), takenSays("It has never once made a difference to the ring.", 2.4)) }); // prettier-ignore
  // her fork, by your hand
  takenCan("fork", { say: "Take her fork", at: () => T.fork.F.p, near: 1.3, on: () => awake() && T.free && T.forkAt === "table" && T.held !== "wrist", done: () => {
    T.forkAt = "you";
    T.held = "fork";
    takenDid("fork");
    sfx("folkfork", null, 0.6);
    takenFact("fork", true);
    handTouch(1, { at: () => [19.24, 1.1, 28.02], n: [0.2, 0.2, -0.8], form: "fist" }, 0.3);
    takenIn(0.8, () => takenSays("That's mine. You may hear it. You may not have it.", 2.6));
    takenIn(3.2, () => { T.forkAt = "her"; T.held = null; handFree(1, 0.5); itemTake(T.fork, T.toll, 1); sfx("cloth", null, 0.5); if (T.hands) return; armRest(T.toll, 1, 0.6); }); // prettier-ignore
  } }); // prettier-ignore
  if (takenFrom("choir")) takenCan("hum", { say: "Hum her note back", at: () => T.toll.head(), near: 2.4, on: () => awake() && !T.ringDone, done: () => (takenDid("hummed", 1), takenFact("fork", true), sfx("folkfork", null, 0.5), takenIn(0.9, () => takenSays("...Again. More than thirty people have lain there. Not one ever gave it back to me in tune.", 4.4))) }); // prettier-ignore
  takenCan("ask", { say: "Ask her where you are", at: () => T.toll.head(), near: 2.4, on: () => awake() && T.w > 8 && !T.ringDone && T.ringTo < 2, done: () => (takenDid("asked"), takenSays("On my table. In a little while, at my table. The one with the food is longer.", 4)) }); // prettier-ignore
}
const takenOnceT = (k, f) => TAKENT.seen[k] || ((TAKENT.seen[k] = true), f());
// what your eyes do counts as well: the door, the pin of the ring, your face turned away
function takenLooks(dt) {
  const T = TAKENT, add = (k, on) => ((T.seen["t" + k] = on ? (T.seen["t" + k] || 0) + dt : 0), T.seen["t" + k]); // prettier-ignore
  if (T.w < 5 || T.ringDone) return;
  if (add("door", stageSeen([25.7, 1.2, 28], 0.3)) > 1.1) takenOnceT("door", () => { takenDid("looked"); personLook(T.toll, [25.7, 1.2, 28]); takenIn(1.6, () => personLook(T.toll, "you")); takenSays(takenFrom("guard") ? "Five helmets, one door, one of me. You count before you ask. I'll put that on the card." : "Twelve steps. It isn't locked. By this evening you'll know why it needn't be.", 4); }); // prettier-ignore
  if (takenFrom("tinker") && T.ringK > 0.8 && T.ringK < 2.6 && add("pin", stageSeen(T.ringAt, 0.25)) > 1.4) takenOnceT("pin", () => (takenDid("pin"), takenSays("Hinge on the left. Pin on the right. You're allowed to look. I'm proud of the pin.", 4)));
  if (T.ringK > 1.4 && T.turned && add("away", !stageSeen(T.ringAt, 1.15, 9)) > 0.9) takenOnceT("away", () => (takenDid("away"), takenSays("You needn't watch. Nobody has to watch.", 2.2)));
}
// off the table, on your own legs: as soon as you want to; if you don't, she helps you
function takenUp(helped) {
  const T = TAKENT, U = PLACE.table, F = SELF.ankle, [X, Z, W] = U.up, e = TAKEN_EYE.lie, y = spTurn(BODY.yaw); // prettier-ignore
  if (T.up) return;
  T.up = true;
  T.k = "rising";
  takenCannot();
  bodyPose([[0, ...e, y, BODY.pitch, 0.12], [0.8, 19.1, 1.4, 28.02, y, BODY.pitch * 0.5, 0.05], [1.7, 19.46, 1.56, 28.4, lerp(y, W, 0.5), -0.15, 0], [2.7, X, WALK.eye - WALK.bob * 2, Z, W, 0, 0]], () => ((T.k = "feet"), (T.f = 0), takenRoomCans())); // prettier-ignore
  BODY.pose.legs = [[0, 19.5, 0.93, 27.88, 20.36, 0.93, 27.92, 1], [0.8, 19.3, 0.93, 28, 20.1, 0.9, 28.1, 0], [1.7, 19.5, 0.92, 28.36, 19.6, 0.4, 28.88, 0], [2.7, X, 0.94, Z, X, F, Z, 0]]; // prettier-ignore
  sfx("cloth", null, 0.8);
  for (const i of [0, 1]) armRest(T.toll, i, 0.8);
  if (helped) takenSays("Up. The table's wanted.", 1.8);
  handTouch(-1, { at: [19.2, 0.815, 28.3], n: [0, 1, 0], form: "flat" }, 0.4);
  takenIn(1.8, () => (handFree(-1, 0.5), sfx("stepSoft", null, 0.6)));
}

// ---------- in her room, on your own feet ----------
const TAKEN_STEEL = [19.35, 0.765, 25.42]; // it lies with the things out of your pockets
function takenRoomCans() {
  const T = TAKENT, toll = T.toll; // prettier-ignore
  takenCan("neck", { say: "Feel your neck", secs: 0.9, on: () => T.f < 14 && !T.door && (T.held === null || T.held === "neck"), tick: (k, on) => {
    if (on && T.held !== "neck") ((T.held = "neck"), handTouch(1, { at: takenThroat, n: [-0.9, 0.1, -0.3], form: "loose", along: [-0.25, 0.75, -0.6] }, 0.5));
    if (!on && T.held === "neck") ((T.held = null), handFree(1, 0.6));
  }, done: () => (sfx("clank", null, 0.2), (RING.blink = 1), ringTone(0.25), takenFact("felt", true), takenTell("Iron. It has the warmth of you already.", 2.6), takenIn(1.4, () => ((T.held = null), handFree(1, 0.8)))) }); // prettier-ignore
  takenCan("steel", { say: "Pick up the steel", at: TAKEN_STEEL, near: 1.9, again: true, on: () => !T.steel && T.held === null, done: () => {
    T.steel = 0.001;
    T.wasAt = [BODY.x, BODY.z];
    T.held = "steel";
    sfx("clank", TAKEN_STEEL, 0.25);
    handTouch(-1, { at: () => { const M = T.glass.M; return [M.at[0] - Math.sin(T.steelYaw) * 0.145, M.at[1] - 0.12, M.at[2] + Math.cos(T.steelYaw) * 0.145]; }, n: () => [-Math.cos(CAMERA.yaw), 0, -Math.sin(CAMERA.yaw)], form: "hook" }, 0.4); // prettier-ignore
    takenOnceT("steel", () => (takenFact("saw", true), takenIn(1.6, () => ((RING.blink = 1), ringTone(0.25))), takenIn(2, () => takenSays("People like to look once.", 2))));
  } }); // prettier-ignore
  takenCan("down", { say: "Put it down", again: true, on: () => T.steel > 0.9, done: takenSteelDown });
  takenCan("eat", { say: () => "Eat", at: () => (T.bowl.show ? T.bowl.F.p : TAKEN_BOWL), near: 1.8, secs: 3.4, on: () => T.bowl.show && T.held === null || T.held === "bowl", tick: takenEat, done: () => { // prettier-ignore
    takenFact("ate", T.asked ? "asked" : "yes");
    folkToll(1);
    T.eaten = true;
    T.empty.show = true;
    T.bowl.show = false;
    takenEat(0, false);
    takenSays("That's right. You were nineteen hours on that line.", 2.6);
  } }); // prettier-ignore
  takenCan("talk", { say: "Talk to her", at: () => toll.head(), near: 2.3, again: true, on: () => !T.door && T.rushT <= 0 && T.held === null, done: () => talkOpen(toll, takenDeal(), () => ((T.quiet = 1.5), personLook(toll, "you"))) });
}
function takenSteelDown() {
  const T = TAKENT;
  T.steel = 0;
  T.held = null;
  handFree(-1, 0.4);
  sfx("clank", TAKEN_STEEL, 0.2);
  PLACE.mirrors = (PLACE.mirrors || []).filter(M => M !== T.glass.M);
}
// the plate: on the small table, or in your hand before your face
function takenSteelPut(dt) {
  const T = TAKENT, G = T.glass, M = G.m.mat, c = CAMERA; // prettier-ignore
  G.m.hidden = false;
  if (!T.steel) {
    // (lying on its back)
    M.set([0, 1, 0, 0, 1, 0, 0, 0, 0, 0, -1, 0, ...TAKEN_STEEL, 1]);
    return;
  }
  T.steel += dt;
  const k = smooth(clamp(T.steel / 0.5, 0, 1)), f = [Math.cos(c.yaw), Math.sin(c.yaw)], a = c.yaw + Math.PI + 0.12; // prettier-ignore
  const q = clamp(c.pitch, -0.3, 0.2), to = [c.eye[0] + f[0] * 0.44, c.eye[1] - 0.03 + Math.tan(q) * 0.44, c.eye[2] + f[1] * 0.44]; // prettier-ignore
  for (let i = 0; i < 3; i++) G.M.at[i] = lerp(TAKEN_STEEL[i], to[i], k);
  G.M.n[0] = Math.cos(a);
  G.M.n[2] = Math.sin(a);
  T.steelYaw = a;
  M.set([Math.cos(a), 0, Math.sin(a), 0, 0, 1, 0, 0, -Math.sin(a), 0, Math.cos(a), 0, ...G.M.at, 1]);
  if (k > 0.8 && !(PLACE.mirrors || []).includes(G.M)) PLACE.mirrors = [...(PLACE.mirrors || []), G.M];
  if (T.steel > 14 || len2(BODY.x - T.wasAt[0], BODY.z - T.wasAt[1]) > 1.1) takenSteelDown();
}
// both hands round the bowl: it is warm. Let go of the key, and it goes back
function takenEat(k, on) {
  const T = TAKENT, B = T.eaten ? T.empty : T.bowl; // prettier-ignore
  if (on && T.held !== "bowl") {
    T.held = "bowl";
    score("warm", 4);
    for (const s of [1, -1]) handTouch(s, { at: () => { const p = B.F.p, y = CAMERA.yaw; return [p[0] - Math.sin(y) * s * 0.075, p[1] + 0.01, p[2] + Math.cos(y) * s * 0.075]; }, n: () => [-Math.sin(CAMERA.yaw) * s, 0, Math.cos(CAMERA.yaw) * s], form: "round" }, 0.35); // prettier-ignore
  }
  if (!on && T.held === "bowl") ((T.held = null), handFree(1, 0.5), handFree(-1, 0.5));
}
function takenBowlPut(dt) {
  const T = TAKENT, B = T.eaten ? T.empty : T.bowl, c = CAMERA, p = B.F.p, f = [Math.cos(c.yaw), Math.sin(c.yaw)]; // prettier-ignore
  T.lift = clamp((T.lift || 0) + (T.held === "bowl" ? dt : -dt) * 1.6, 0, 1);
  if (!T.lift && T.held !== "bowl") return void (T.bowlUp && ((T.bowlUp = false), sfx("clank", TAKEN_BOWL, 0.2), itemSet(B, TAKEN_BOWL, 0.4)));
  T.bowlUp = true;
  const k = smooth(T.lift), sip = 0.045 * Math.max(0, Math.sin(T.t * 3.2)) * k; // prettier-ignore
  p[0] = lerp(TAKEN_BOWL[0], c.eye[0] + f[0] * 0.36, k);
  p[1] = lerp(TAKEN_BOWL[1], c.eye[1] - 0.27 + sip, k);
  p[2] = lerp(TAKEN_BOWL[2], c.eye[2] + f[1] * 0.36, k);
  if (T.eaten) for (let i = 0; i < 3; i++) T.bowl.F.p[i] = p[i];
}

const TAKEN_LINE_SAYS = {
  cut: ["Eleven hundred metres of good cable. You cut it with one gun, upside down.", "It's on your account. It was a very nice shot."],
  fought: ["You tore two ribs out of her, pulling. Most let go after the first.", "Bett has her in now. She'll be mended better than she was."],
  still: ["You took your hands off her. I felt it down the whole line.", "Everybody pulls. You'd be surprised how few people think of not pulling."],
};
const TAKEN_LAST_SAYS = {
  promise: "He told them somebody would come and find him. He said it like the time of day.",
  name: "He wouldn't give his name. He said there was one person who might ask.",
  nobody: "He says he's your cousin. He says it very well.",
  fear: "He was quite calm. He said the worst of it was over. I didn't correct him.",
  struck: "He asked me for the old count of the struck. I had it. He read it to the end.",
  breath: "He counts when he breathes. Four and six. I thought it was a code.",
};
// a real talk, when you go to her for one
function takenDeal() {
  const T = TAKENT, toll = T.toll, him = takenFact("man"); // prettier-ignore
  const write = () => { armHold(toll, 0, [0.06, 0.24, 0.3], [-0.2, 0.7, 0.6], [0, 0.3, -0.9], 0.6, 0.5); sfx("cloth", toll.pos, 0.3); takenIn(2.4, () => armRest(toll, 0, 0.6)); }; // prettier-ignore
  const mask = takenFact("mask") === "him" ? ["There was one mask in that ship, and he was wearing it. I've been wondering about you since."] : takenFact("mask") === "you" ? ["You had the mask on. He told them that was right, before anybody asked him."] : []; // prettier-ignore
  const again = fact("taken.told"), had = k => fact("taken.said." + k), mark = (k, f) => () => (factSet("taken.said." + k, true), factSet("taken.told", true), f && f()); // prettier-ignore
  return {
    start: "a",
    nodes: {
      a: {
        say: [again ? "Go on." : "You go into dead ships and bring me pieces. When she is whole, nobody aboard her wears a ring."],
        opts: [
          ["What do you want with pieces?", "want", mark("want", () => takenFact("deal", "asked")), { need: () => !had("want") }],
          [`I'm not a label. I'm ${youName()}`, "name", mark("name", () => (takenFact("name", true), takenFact("deal", "name"), folkToll(1), write())), { need: () => !had("name") }],
          ["Where is the man who was with me?", him, mark("him", () => takenFact("asked", true)), { need: () => him !== "never" && !had("him") }],
          ["You first. The bowl", "first", mark("first", () => (T.asked = true)), { need: () => !T.eaten && !had("first") }],
          ["Nothing", null, mark("nothing", () => takenFact("deal") || takenFact("deal", "nothing"))],
        ].filter(o => !o[3] || o[3].need()).map(o => o.slice(0, 3)),
      },
      want: { say: ["What does anybody want with pieces.", "You'll see her when you walk out of that door. You can't not."] },
      name: { say: [`${youName()}. With one word, that's all of it?`, "I'll write it on the back. The front is for what you are."] },
      sold: { say: ["He woke first. He's gone on, with the trader, an hour ago. On his own two feet, and in my best blanket.", ...mask, TAKEN_LAST_SAYS[takenFact("last")] || "He asked about you. Twice."] },
      stayed: { say: ["Then he's warmer than we are. One lamp's still lit on the big one, my mast can see it.", "Somebody trims it. That'll be him."] },
      dead: { say: ["I see.", "There's a coat on your second seat. It stays where it is."] },
      first: { say: ["If I wanted you dead I wouldn't waste the pepper."] },
    },
  }; // prettier-ignore
}
// what she says while she works, to somebody who is on their feet: [seconds after the last, words, how long, when]
const takenRoomLine = () => {
  const him = takenFact("man"), L = TAKEN_LINE_SAYS[takenFact("line")] || TAKEN_LINE_SAYS.still; // prettier-ignore
  return [
    [1.4, "You go into dead ships and bring me pieces. I feed you, I mend you, and I don't lie to you.", 5.2],
    [2.6, "There's a bowl. Beans. There's pepper in it, that's Nell's doing.", 3.6, () => !TAKENT.eaten],
    [3.5, L[0], 4],
    [0.6, L[1], 3.6],
    [2.5, him === "sold" ? "There were two cups in your ship." : him === "dead" ? "There's a coat on your second seat. I had them leave it where it is." : him === "stayed" ? "There's a second seat in your ship, set for somebody with longer legs than yours." : "One cup in your ship. One spoon. That's no way to live either.", 3.6],
    [3, "The door's there. Walk to it. Everybody wants to, and I'd rather you did it now.", 4.2],
  ]; // prettier-ignore
};
// ---------- the door: twelve steps, and the ring counts them ----------
function takenDoor(dt) {
  const T = TAKENT, toll = T.toll, D = [25.75, 28], d = len2(BODY.x - D[0], BODY.z - D[1]), hat = [TAKEN_STOOL[0], TAKEN_STOOL[1] + 0.13, TAKEN_STOOL[2]]; // prettier-ignore
  const knock = v => (ringSound("count", v), (T.blink = 1), sfx("folkfork", toll.pos, 0.7));
  if (!T.door) {
    if (d > 3.4 && T.f < 62) return;
    T.door = 1;
    T.doorT = T.beat = 0;
    T.far = d > 3.4;
    takenCannot("talk");
    if (T.steel) takenSteelDown();
    if (T.far) takenSays("Then I'll show you from there.", 2);
    score("none", 1);
  }
  T.doorT += dt;
  const t = T.doorT;
  if (T.door === 1) {
    // your own: the nearer you come, the faster
    const near = clamp(1 - d / 3.4, 0, 1);
    if (d < 3.6 && (T.beat -= dt) <= 0) ((T.beat = lerp(1, 0.26, near)), ringSound("count", 0.25 + 0.7 * near), (RING.blink = 1), (T.amber = 1), stageShake(0.06 + 0.2 * near, 0.2), T.count++);
    if (t > 0.6) takenOnceT("turn", () => (personLook(toll, "you"), T.far || takenSays("Twelve steps. That's what it does at twelve.", 2.8), toll.path || personWalk(toll, [[21.75, 26.7]], 0.8, 0.3)));
    if (t < (T.far ? 1.8 : 3.6) && !(d < 0.75 && t > 1.6)) return;
    // she strikes the fork, and it is quiet
    armHold(toll, 1, [-0.1, 0.4, 0.24], [0.1, 0.95, 0.2], [0.6, 0, 0.6], 0.25, 0.55);
    scoreHit("toll");
    T.amber = 0.4;
    T.door = 2;
    T.doorT = 0;
    takenSays("And that's me, letting it off. Now look at the hat.", 3);
    personLook(toll, hat);
    stageNudge(hat, 1.4);
    return;
  }
  if (T.door === 2) {
    // (it waits for your eyes, a little)
    if (t < 3 || (!stageSeen(hat, 0.6) && t < 7)) return;
    const n = Math.floor((t - (T.kn0 ??= t)) / 0.8);
    if (n > (T.kn ?? -1) && n < 3) ((T.kn = n), knock([0.3, 0.6, 0.9][n]));
    // (nobody stands beside it)
    if (len2(BODY.x - hat[0], BODY.z - hat[2]) < 1.7) { takenOnceT("back", () => takenSays("Step back from it.", 1.2)); stageGrip({ to: () => { const x = BODY.x - hat[0], z = BODY.z - hat[2], l = len2(x, z) || 1; return [(x / l) * 1.6, (z / l) * 1.6]; }, slow: 0.5, why: "back", most: 1 }); T.shove = 0.4; } // prettier-ignore
    if (t - T.kn0 > 2.2) takenOnceT("bang", () => ringSound("bang"));
    if (t - T.kn0 < 2.49) return;
    stageGrip(null);
    takenBlow();
    stageShake(1.4, 0.9);
    T.door = 3;
    T.doorT = 0;
    T.label = false;
    return;
  }
  if (T.door === 3) {
    if (t > 3) takenOnceT("once", () => (personLook(toll, "you"), armRest(toll, 1, 0.8), score("grief", 5), takenSays("I show it once. I've never had to show it twice.", 3)));
    if (t > 6.4) takenOnceT("card", () => {
      if (!takenFact("deal")) takenFact("deal", "nothing");
      if (!takenFact("ate")) takenFact("ate", "no");
      const words = takenLabel();
      takenFact("label", words);
      T.card.show = true;
      itemTake(T.card, toll, 0);
      T.fork.by && armHold(toll, 1, [0.0, 0.26, 0.31], [0.6, 0.4, 0.6], [0, -0.4, 0.9], 0.6, 0.55);
      armHold(toll, 0, [0.06, 0.24, 0.3], [-0.2, 0.7, 0.6], [0, 0.3, -0.9], 0.6, 0.5);
      personLook(toll, [toll.pos[0] + 0.3, 1, toll.pos[2] + 0.2]);
      sfx("cloth", toll.pos, 0.3);
      takenSays(words, 3.4);
    });
    if (t > 10) takenOnceT("some", () => (personLook(toll, "you"), takenSays("There. Now you're somebody.", 2)));
    if (t > 12) takenOnceT("open", () => (armRest(toll, 0, 0.6), armRest(toll, 1, 0.6), PLACE.doors.table && doorSet(PLACE.doors.table, true), takenSays("It isn't locked. None of them are.", 2.4), hudLine("Go and see what the pieces are for")));
    // you go; or you don't, and she goes first
    if (t > 12.5 && BODY.x > 25.2) return takenEnd();
    if (t > 22) takenOnceT("lead", () => (personLook(toll, null), personWalk(toll, [[21.9, 27.2], [24.4, 27.9], [25.7, 28], [28.4, 27.6]], 1, null), takenSays("Come or stand there. It's the same door.", 2.4)));
    if (t > 31) takenEnd();
  }
}
// ---------- you run at her: it counts, she stands where she is, and stops it at two ----------
function takenRush(dt) {
  const T = TAKENT, toll = T.toll, x = toll.x - BODY.x, z = toll.z - BODY.z, d = len2(x, z), at = Math.abs(turnTo(BODY.yaw, Math.atan2(z, x))) < 0.7; // prettier-ignore
  if (T.rushT > 0) {
    T.rushT += dt;
    if (T.rushT < 2 && (T.beat -= dt) <= 0) ((T.beat = 0.42), ringSound("count", 0.3 + 0.3 * T.rushT), (RING.blink = 1), (T.amber = 1), stageShake(0.3, 0.25));
    if (T.rushT > 0.8) takenOnceT("stand" + T.rushes, () => takenSays(T.rushes > 1 ? "No." : "I can stand here longer than you can.", 1.8));
    if (T.rushT > 2.1) takenOnceT("stop" + T.rushes, () => (armHold(toll, 1, [-0.1, 0.4, 0.24], [0.1, 0.95, 0.2], [0.6, 0, 0.6], 0.25, 0.55), scoreHit("toll"), (T.amber = 0.4), stageGrip(null), handFree(1, 0.9), handFree(-1, 0.9)));
    if (T.rushT > 3.8) (takenOnceT("one", () => takenSays("Everybody gets one. That was a brave one.", 2.8)), armRest(toll, 1, 0.7), (T.rushT = -4), (T.quiet = 3));
    return;
  }
  if (T.rushT < 0) return void (T.rushT = Math.min(0, T.rushT + dt));
  if (T.door > 1 || TALK.on || d > 2.3 || !at || !(len2(BODY.vx, BODY.vz) > 2.4)) return;
  T.rushT = 0.001;
  T.beat = 0;
  T.rushes++;
  if (T.rushes === 1) (takenFact("rush", true), takenFact("deal", "rush"), folkToll(-1));
  if (T.steel) takenSteelDown();
  stageSub("");
  sfx("cloth", null, 1.2);
  for (const s of [1, -1]) handTouch(s, { at: () => [toll.pos[0] - 0.22 * Math.cos(CAMERA.yaw) - Math.sin(CAMERA.yaw) * s * 0.14, 1.3, toll.pos[2] - 0.22 * Math.sin(CAMERA.yaw) + Math.cos(CAMERA.yaw) * s * 0.14], n: () => [-Math.cos(CAMERA.yaw), 0, -Math.sin(CAMERA.yaw)], form: "loose" }, 0.45); // prettier-ignore
  // (what stops you is round your neck)
  stageGrip({ slow: 0.15, why: "the ring", most: 2.4 });
}
// the helmet goes: once
function takenBlow() {
  const T = TAKENT, H = T.helm, s = TAKEN_STOOL; // prettier-ignore
  if (T.blown) return;
  T.blown = true;
  H.whole.hidden = true;
  for (const m of H.ring) m.hidden = true;
  H.bits.hidden = false;
  T.flash = 1;
  T.smoke = 1;
  // (pieces of it go everywhere, and lie where they stop. One goes by your ear)
  const x = BODY.x + 0.5 - s[0], z = BODY.z + 0.4 - s[2], l = len2(x, z) || 1; // prettier-ignore
  H.fly.forEach((m, i) => { const a = i * 2.4, v = 2 + 3.5 * hash(i * 3.3); m.hidden = false; m.fly = { p: [s[0], s[1] + 0.14, s[2]], v: i ? [Math.cos(a) * v, 1.4 + 3 * hash(i), Math.sin(a) * v] : [(x / l) * 7.5, 2.4, (z / l) * 7.5], a: a, w: 9 + i }; }); // prettier-ignore
}
// what she writes about you: your own doing, in her words
function takenLabel() {
  const act = takenFact("act"), a = { quiet: "Lies still and listens", asked: "Asks", fought: "Has a grip", looked: "Counts doors", hummed: "Gives the note back", pin: "Looks at hinges", fork: "Reaches for what's nearest", away: "Looks elsewhere" }[act] || "Quiet", b = { rush: "goes for the throat", name: "has a name, see back", asked: "wants reasons", nothing: "says nothing" }[takenFact("deal")] || "", c = takenFact("ate") === "no" ? "won't eat" : "eats"; // prettier-ignore
  return `${a}${b ? ", " + b : ""}, ${c}.`;
}
function takenEnd() {
  const T = TAKENT;
  if (T.over) return;
  T.over = true;
  TAKEN.k = "over";
  takenCannot();
  stageActStop();
  if (T.steel) takenSteelDown();
  for (const s of [1, -1]) handFree(s, 0.4);
  if (PLACE.doors.table) ((PLACE.doors.table.guard = null), doorSet(PLACE.doors.table, true));
  hudLine("");
  takenFact("at", "up");
  ringOn() || ringPut({ quiet: true });
  score("none", 5);
  grandDone("taken");
}
// every frame of the table and the room
function takenTableTick(dt) {
  const T = TAKENT;
  if (!T.on) return;
  if (PLACE !== T.place) return void (T.on = false);
  T.t += dt;
  for (let i = 0; i < T.beats.length; i++) if (T.beats[i][0] <= T.t) callSafe("taken", T.beats.splice(i--, 1)[0][1]);
  if (T.k === "straps" && !T.over) {
    // (while you hold her wrist nothing of hers goes on)
    if (!T.grip) T.w += dt;
    while (T.line.length && T.line[0][0] <= T.w) callSafe("taken", T.line.shift()[1]);
    takenLooks(dt);
    if (!T.free && !T.open) { const c = TAKEN_CUFF, k = T.pull || 0; T.cuffAt = [c[0] + 0.03 - 0.07 * k + 0.008 * Math.sin(T.t * 21) * (k > 0 ? 1 : 0), c[1], c[2]]; } // prettier-ignore
    if (T.open && (INPUT.f || INPUT.s || INPUT.to || KEYS.KeyE || KEYS.Space) && T.t > T.openAt + 0.5) takenUp();
    else if (T.open && T.t > T.openAt + 7) takenUp(true);
  } else if (T.k === "feet" && !T.over) {
    T.f += dt;
    if (!T.lines) T.lines = takenRoomLine();
    if (T.rushT <= 0 && T.rushT > -0.1 && !T.door && !TALK.on && STAGE.subT <= 0 && T.lines.length) {
      if ((T.quiet += dt) > T.lines[0][0]) { const [, say, secs, on] = T.lines.shift(); T.quiet = 0; if (!on || on()) takenSays(say, secs); } // prettier-ignore
    }
    if (!TALK.on) (T.rushT || takenDoor(dt), T.over || takenRush(dt));
    if (T.over) return;
    takenSteelPut(dt);
    takenBowlPut(dt);
  }
  if (!T.over) takenCans();
  // once, when something comes, your head goes there by itself: until you move it (then `turned`: it was you)
  const g = T.nudge;
  if (T.k === "straps") {
    if (T.lastYaw !== undefined && Math.abs(BODY.yaw - T.lastYaw) + Math.abs(BODY.pitch - T.lastPitch) > 0.004) ((T.turned = true), (T.nudge = null));
    if (T.nudge && (g.t -= dt) > 0) {
      const p = val(g.at), e = CAMERA.eye, k = 1 - Math.exp(-2.2 * dt); // prettier-ignore
      BODY.yaw += turnTo(BODY.yaw, Math.atan2(p[2] - e[2], p[0] - e[0])) * k;
      BODY.pitch += (Math.atan2(p[1] - e[1], len2(p[0] - e[0], p[2] - e[2])) - BODY.pitch) * k;
    }
    ((T.lastYaw = BODY.yaw), (T.lastPitch = BODY.pitch));
  }
  T.ringK += clamp((T.ringTo || 0) - T.ringK, 0, T.grip ? 0 : dt * (T.ringV || 0.6));
  T.shut += clamp((T.shutTo || 0) - T.shut, 0, dt * (T.shutV || 3));
  takenRingPut();
  // her hands are on it from the moment she takes it up until it is shut (nothing else she does takes them away)
  if (T.hands) for (const i of [0, 1]) if (T.toll.arms[i].at !== TAKEN_HANDS[i] || T.toll.arms[i].kind !== "world") armTouch(T.toll, i, TAKEN_HANDS[i], [i ? 0.6 : -0.6, 0, 0.8], 0.55, 0.55, "hold");
  // her fork, while you have it
  if (T.forkAt === "you") { const p = T.fork.F.p; p[0] = 19.24; p[1] = 1.12; p[2] = 28.0; } // prettier-ignore
  // the ring's lens on the helmet; its flash; its smoke
  T.blink = Math.max(0, (T.blink || 0) - dt * 2.2);
  if (T.helm && !T.blown) T.helm.ring[2].hidden = T.blink < 0.12;
  T.flash = Math.max(0, (T.flash || 0) - dt * 5);
  if (T.helm) {
    T.helm.flash.hidden = T.flash < 0.45;
    for (const m of T.helm.fly) {
      const f = m.fly;
      if (!f) continue;
      for (let i = 0; i < 3; i++) f.p[i] += f.v[i] * dt;
      f.v[1] -= 9.8 * dt;
      f.a += f.w * dt;
      if (f.p[1] < 0.012) ((f.p[1] = 0.012), (f.v = [f.v[0] * 0.45, -f.v[1] * 0.3, f.v[2] * 0.45]), (f.w *= 0.4), Math.abs(f.v[1]) < 0.4 && ((f.done = true), (f.a = Math.round(f.a / Math.PI) * Math.PI)));
      f.p[0] = clamp(f.p[0], 14.1, 25.3), f.p[2] = clamp(f.p[2], 23.2, 33.3); // prettier-ignore
      const c = Math.cos(f.a), n = Math.sin(f.a), M = m.mat; // prettier-ignore
      M[0] = c; M[1] = n; M[4] = -n; M[5] = c; M[12] = f.p[0]; M[13] = f.p[1]; M[14] = f.p[2]; // prettier-ignore
      if (f.done) m.fly = null;
    }
  }
  const L = PLACE.L && PLACE.L.t0;
  if (L) L.on = T.lamp * (T.up ? 0.72 : 1) * (1 + T.flash * 1.6) * (T.smoke > 0.7 ? 0.8 + 0.2 * Math.sin(T.t * 47) : 1);
  if (T.smoke > 0) T.smoke -= dt * 0.12;
}

// for the tools: straight to a part of it ("breath" "fight" "pull" "table" "room")
function takenTry(k, way = "still") {
  const T = TAKEN;
  T.k = "";
  grandTry("taken");
  T.k = TAKENT.k = "";
  TAKENT.on = false;
  if (k === "table" || k === "room") return (stageFade(0, 0.01), takenBlack(true));
  placeStart("takenship");
  takenTake();
  if (k === "breath") return;
  for (const _ of T.make) if (_ && _.x) break;
  T.make = null;
  T.meshes = T.kept;
  T.from = [...SPACE.ship.at];
  takenLine();
  Object.assign(T.line, { on: 1, fly: [1, 1, 1] });
  T.told = { bite0: true, tell: true, hush: true, hear: true, bell: true };
  T.taut = 1;
  if (k === "fight") return takenGrip();
  takenFact("line", (T.way = way));
  takenLamps(0.12);
  T.hang = [...SPACE.ship.at];
  T.v = 9;
  HELM.away = { k: "taken", t: 9, said: 99 };
  takenTurn(0, 0, 0);
  takenPullOpen();
}

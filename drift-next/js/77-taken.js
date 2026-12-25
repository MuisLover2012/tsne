// ===== taken: the line out of the dark, the dead fleet seen for the first time, the collar (Taken) =====
// takenGo() opens it from any end. TAKEN.k says where it is up to: "wait" (black, the ship is being fetched) "breath" "line" "fight" "swing" "pull" "black" "table" "over".
// Ship: your own, torn (place "bigaway" as Run leaves it, else "takenship" here). Space: the field of content/grand/vista.js, laid out from where the line takes you. The table: Yard's place "gather".
// Facts: taken.line "fought" "cut" "still" · taken.last what you said to him last · taken.man · taken.at "table" (a save goes on there) · the rest at takenTable
const TAKEN = { k: "", t: 0, on: null, field: null, yard: null, line: null, make: null, u: 0, v: 0, sun: 1, sunTo: 1, haze: 0, out: null, told: {}, shot: 0, from: null, grip: 0, taut: 0, air: 1, pose: { yaw: 0, roll: 0, pitch: 0 }, lamps: [] }; // prettier-ignore
const takenFact = (k, v) => (v === undefined ? fact("taken." + k) : factSet("taken." + k, v));
const takenOnce = (k, f) => TAKEN.told[k] || ((TAKEN.told[k] = true), f());
const takenMan = () => { const m = PEOPLE.find(p => p.id === "man"); return m && !m.hidden ? m : null; }; // prettier-ignore
const takenHome = () => (fact("fall.choice") || fact("adrift.next")) !== "after"; // (you turned for home)
// what has become of him, before she says it
const takenHim = () => { const m = fact("big.man"); return takenHome() || m === "left" || (!m && !fact("big.end")) ? "never" : m === "with" ? "sold" : m === "stays" ? "stayed" : m === "dead" ? "dead" : "never"; }; // prettier-ignore
const TAKEN_LANE = 8300; // metres from the grip to the yard
const TAKEN_MAN_AT = "takenship";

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
  Object.assign(T, { k: "wait", t: 0, on: null, field: null, yard: null, make: null, u: 0, v: 0, sun: 1, sunTo: 1, haze: 0, out: null, told: {}, shot: 0, grip: 0, taut: 0, air: 1, lamps: [], line: null, dim: 1, end: false, pace: 1, talk: 0, hit: 0, way: "" }); // prettier-ignore
  takenFact("man", takenHim());
  hudLine("");
  if (takenFact("at") === "table") return takenBlack(true);
  if (PLACE.id === "bigaway" && HELM.on) return takenTake();
  stageFade(0, 0.9);
  worldNear("takenship", true);
}
// she is yours again: this chapter's hand on her
function takenTake() {
  const T = TAKEN, H = HELM; // prettier-ignore
  if (typeof AWAY === "object" && AWAY && PLACE.id === "bigaway") AWAY.free = true;
  T.on = PLACE;
  T.k = "breath";
  T.t = 0;
  T.make = takenMake();
  T.pose.yaw = SPACE.ship.yaw;
  T.pose.roll = SPACE.ship.roll;
  if (H.raid) ((H.raid = null), (H.won = 0));
  H.away = { k: "taken", t: 9, said: 99 };
  const draw = PLACE.space.draw || helmDraw;
  PLACE.space.draw = t => ((T.field ? helmDraw : draw)(t), takenDraw(t)); // (the big one is far behind when the first hull comes)
  if (!PLACE.takenTick) {
    const was = PLACE.tick;
    PLACE.takenTick = true;
    PLACE.tick = dt => (was && was(dt), takenTick(dt));
  }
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
  M.box(0, -0.11, -0.11, 1, 0.11, 0.11, [0.5, 0.46, 0.42], { ...st, rim: 1 });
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

// ---------- flying: she isn't yours any more ----------
{
  const fly = departFly;
  departFly = dt => (HELM.away && HELM.away.k === "taken" ? takenFly(dt) : fly(dt));
}
function takenFly(dt) {
  const H = HELM, S = SPACE.ship, T = TAKEN, take = 1 - Math.exp(-FLY.ease * dt), ty = H.mx * take, tp = H.my * take; // prettier-ignore
  H.mx -= ty;
  H.my -= tp;
  H.rate[0] += (H.keyX * 1.4 - H.rate[0]) * (1 - Math.exp(-12 * dt));
  // your eyes are free; when you leave them alone they go where there is something to see
  const back = Math.abs(ty) + Math.abs(tp) > 1e-5 || H.keyX || H.keyY ? ((T.idle = 0), 0) : (T.idle = (T.idle || 0) + dt) > 2.5 ? 0.5 : 0, to = T.eyes || [0, 0]; // prettier-ignore
  const dy = clamp(H.aim[0] - S.yaw + ty + H.rate[0] * dt, -1.7, 1.7), dp = clamp(H.aim[1] - S.pitch + tp + H.keyY * dt, -0.75, 0.75), k = 1 - Math.exp(-back * dt); // prettier-ignore
  T.dy = lerp(dy, to[0], k);
  T.dp = lerp(dp, to[1], k);
  H.aim[0] = S.yaw + T.dy;
  H.aim[1] = S.pitch + T.dp;
  H.boosting = false;
  H.acc.fill(0);
  helmAxes();
}
const takenTurn = (yaw, pitch, roll) => { const S = SPACE.ship, H = HELM, T = TAKEN; S.yaw = yaw; S.pitch = pitch; S.roll = roll; H.aim[0] = yaw + (T.dy || 0); H.aim[1] = pitch + (T.dp || 0); helmAxes(); }; // prettier-ignore

// ---------- the talks in the ship ----------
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
    house: { say: ["Struck off the count. I've signed two of those.", "I never asked where they went."] },
    breath: { say: ["Four. And six.", "...Who taught you that? No. Later. Tell me later."] },
  },
}); // prettier-ignore
// the choice while she has you. It is told, and then it is done
const TAKEN_FIGHT = () => ({
  start: "a",
  nodes: {
    a: {
      say: ["Something has her by the ribs. Whoever is pulling has done this before."],
      opts: [
        ["Burn against it, with all she has left", null, () => (TAKEN.way = "fought")],
        ["Swing her round and shoot the line", null, () => (TAKEN.way = "cut")],
        ["Take your hands off her, before she tears", null, () => (TAKEN.way = "still")],
      ],
    },
  },
}); // prettier-ignore
const takenYou = { name: "You", at: [2.2, 1.2, 0], voice: "mid", id: "you" };

// ---------- pictures from outside: space has a camera of its own; the cabin is not drawn then ----------
{
  const own = chaseCam;
  chaseCam = () => {
    const c = TAKEN.out;
    if (!c) return own();
    const S = SPACE, f = [c[3] - c[0], c[4] - c[1], c[5] - c[2]], l = len3(...f) || 1, k = len2(f[0], f[2]) || 1, a = STAGE.shake * (1 - STAGE.shakeT / STAGE.shakeS) * 0.004 || 0; // prettier-ignore
    for (let i = 0; i < 3; i++) ((S.eye[i] = c[i]), (S.fwd[i] = f[i] / l + a * Math.sin(time * 50 + i * 2)));
    S.right[0] = -f[2] / k;
    S.right[1] = 0;
    S.right[2] = f[0] / k;
    const F = S.fwd, R = S.right; // prettier-ignore
    S.up[0] = R[1] * F[2] - R[2] * F[1];
    S.up[1] = R[2] * F[0] - R[0] * F[2];
    S.up[2] = R[0] * F[1] - R[1] * F[0];
  };
}
// what is written on the glass goes with the power, and is not there from outside
{
  const glass = glassDraw;
  glassDraw = t => { const T = TAKEN; if (T.k === "black" || (T.on && T.on === PLACE && T.k !== "over" && (T.out || (T.dim !== undefined && (T.dim < 0.2 || (T.dim < 0.7 && Math.sin(t * 31) > 0)))))) return; glass(t); }; // prettier-ignore
}
// a shot of space: at(k, t) gives [eye, look] in metres of space, fov
const takenShot = (t, at, fov = 0.9, o = {}) => ({ t, ...o, at: (k, st, C) => { TAKEN.out = at(k, st); CHASE.out = true; C.fov = fov; C.roll = 0; for (let i = 0; i < 3; i++) C.eye[i] = HELM_EYE[i]; } }); // prettier-ignore

// ---------- every frame ----------
function takenTick(dt) {
  const T = TAKEN, S = SPACE.ship, H = HELM; // prettier-ignore
  if (!T.on || PLACE !== T.on || T.k === "over") return;
  T.t += dt;
  if (!(STAGE.on && STAGE.cam && !STAGE.cam.eyes)) T.out = null;
  if (T.make) {
    const t0 = performance.now();
    do { const n = T.make.next(); if (n.done) { T.meshes = n.value; T.make = null; } } while (T.make && performance.now() - t0 < 2.2); // prettier-ignore
  }
  if (H.k < 1 && H.on) H.k = 1;
  if (H.plates > 1) ((H.plates = 1), helmBreak(3));
  const f = { breath: takenBreath, line: takenHook, fight: takenFight, swing: takenSwing, pull: takenPull }[T.k];
  if (f) f(dt);
  if (T.line) ((T.line.shiver *= Math.exp(-1.3 * dt)), (T.line.slack = lerp(T.line.slack, T.taut ? 0 : 0.05, 1 - Math.exp(-2 * dt))));
  if (T.field && PLACE.kit.sun) PLACE.kit.sun.on *= T.sun < 0.5 ? T.sun * 0.6 : T.sun;
  T.sun += clamp(T.sunTo - T.sun, -dt * 0.4, dt * (T.sunV || 0.09));
}
// what you think, low in the picture (never over the glass's own figures)
const takenTell = (text, secs) => stageSub(text, null, secs);
const takenTo = k => ((TAKEN.k = k), (TAKEN.t = 0));
// how the cabin's lamps are: they go down with her
function takenLamps(k) {
  const K = PLACE.kit;
  TAKEN.dim = k;
  for (const l of [K.cabin, K.desk, K.bowl]) if (l) ((l.keep ??= l.on ?? 1), (l.on = l.keep * k));
  if (k < 0.2) for (const m of [K.power, K.shield, ...(K.plates || [])]) if (m) m.hidden = true;
}
// one: safe. For as long as it takes to believe it
function takenBreath(dt) {
  const T = TAKEN, S = SPACE.ship, t = T.t, m = takenMan(); // prettier-ignore
  const v = 14, y = T.pose.yaw + Math.sin(t * 0.13) * 0.05; // prettier-ignore
  takenTurn(y, Math.sin(t * 0.17) * 0.02, T.pose.roll * Math.exp(-t * 0.3) + Math.sin(t * 0.21) * 0.035);
  for (let i = 0; i < 3; i++) ((S.vel[i] = v * [Math.cos(y), 0, Math.sin(y)][i]), (S.at[i] += S.vel[i] * dt));
  if (t > 1.5) takenOnce("none", () => score("none", 3));
  // the alarm is the last thing that still shouts; your hand goes to it
  if (!T.told.hush && t > 2 && Math.floor(t / 1.5) !== Math.floor((t - dt) / 1.5)) sfx("shipalarm", null, 0.16);
  if (t > 5.4) takenOnce("reach", () => handTouch(-1, { at: [1.86, 0.98, -0.42], n: [-0.3, 1, 0], form: "flat" }, 0.6));
  if (t > 6.1) takenOnce("hush", () => (sfx("switch", [1.86, 0.98, -0.42], 0.7), handTouch(-1, helmGrip(PLACE.kit.lever, -1), 0.8)));
  if (t > 7.2) takenOnce("tell", () => {
    if (m) return void talkOpen(m, TAKEN_BREATH(), () => ((T.talk = t), personLook(m, [6, 1.4, 1]), (T.said = TAKEN.t))); // prettier-ignore
    const him = takenFact("man");
    takenTell(takenHome() ? "No berth, they said. So you hang off her lamps, engine cold, and wait for a kinder watch." : him === "dead" ? "The seat beside you is empty. You put your coat on it, so that it isn't." : him === "stayed" ? "The seat beside you is empty. He said he'd be warm there. You hope so." : "The seat beside you is empty. You don't look at it.", 6.5); // prettier-ignore
    T.said = t + 6.5;
  });
  if (T.said && t > T.said + 1.2) takenOnce("still", () => !m && fact("big.package") === "you" && takenTell("The case has stopped humming. It has never done that.", 4));
  // what you hear first: far off, as if somebody drew a chain over a deck
  if (T.said && t > T.said + 2.4 && !T.make) takenOnce("hear", () => ((T.hear = t), sfx("takendrag", null, 0.5), m && personLook(m, [-2, 2.2, 0]))); // prettier-ignore
  if (T.hear && t > T.hear + 2.6) takenOnce("hear2", () => (sfx("takendrag", null, 0.9), m ? say(m, "Is that us?", 1.8) : takenTell("That isn't her.", 1.8)));
  if (T.hear && t > T.hear + 4.6) takenCome();
}
// two: it comes
function takenCome() {
  const T = TAKEN, S = SPACE.ship; // prettier-ignore
  takenTo("line");
  T.from = [...S.at];
  // (the line comes from +x; she looks the other way. The dark is the same everywhere)
  const y0 = S.yaw, d = Math.atan2(Math.sin(Math.PI - 0.25 - y0), Math.cos(Math.PI - 0.25 - y0)); // prettier-ignore
  T.turned = d;
  takenLine();
  const L = T.line, W = () => S.at; // prettier-ignore
  L.on = 1;
  L.fly[0] = 0.01;
  const swing = !takenHome() || Math.abs(d) > 0.4; // (where she comes out of the big one's shadow nothing is ahead: she may be turned)
  if (swing) for (const t of PLACE.space.things) t.turnedBy = 0;
  T.pose.yaw = swing ? Math.PI - 0.25 : y0;
  stagePlay({
    id: "taken-line",
    shots: [
      takenShot(4.6, (k, st) => {
        const a = W(), y = T.pose.yaw, c = Math.cos(y), s = Math.sin(y); // prettier-ignore
        // from beside her: she on the left, and on the right the dark it comes out of
        const f = lerp(-13, -9, k), r = lerp(27, 22, k); // prettier-ignore
        return [a[0] + c * f - s * r, a[1] + 3.5 + k * 1.5, a[2] + s * f + c * r, a[0] + c * lerp(-17, -9, k), a[1] + 1.6, a[2] + s * lerp(-17, -9, k)];
      }, 0.86),
    ],
    beats: [[0.1, () => sfx("takencome", null, 0.8)], [2.5, () => takenBite(0, 1), true]],
    done: () => ((L.fly[0] = 1), (T.out = null), (CHASE.out = false), takenOnce("bite0", () => takenBite(0, 1)), takenTo("line")),
  }); // prettier-ignore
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
  for (let i = 0; i < 6; i++) { const p = takenOut([0, 0, 0], ...TAKEN_GRIP[n]); spBitNew(4, p[0], p[1], p[2], spWild(16), 4 + spWild(8), spWild(16), 0.7, 0.12, 0, 1.6, 0.9, 0.4); } // prettier-ignore
  if (n === 0) scoreHit("blow");
}
function takenHook(dt) {
  const T = TAKEN, L = T.line, S = SPACE.ship, t = T.t, m = takenMan(); // prettier-ignore
  if (L.fly[0] < 1 && STAGE.on) L.fly[0] = Math.min(0.9995, 1 - (1 - clamp(STAGE.t / 2.5, 0, 1)) ** 3);
  // she stops as if she had run into something; everything in her goes on
  const y = T.pose.yaw, k = Math.exp(-dt * 2.4); // prettier-ignore
  const held = T.told.bite0;
  for (let i = 0; i < 3; i++) ((S.vel[i] = held ? S.vel[i] * k : 14 * [Math.cos(y), 0, Math.sin(y)][i]), (S.at[i] += S.vel[i] * dt));
  T.roll = (T.roll || 0) + ((held ? 0.16 : 0) - (T.roll || 0)) * (1 - Math.exp(-1.5 * dt));
  takenTurn(y + (held ? Math.sin(time * 1.1) * 0.02 : 0), held ? 0.05 : 0, T.roll);
  if (STAGE.on || !held) return;
  T.taut = 1;
  if (t > 0.3) takenOnce("dread", () => (score("dread", 2), m && (personLook(m, [-3, 2.4, 0]), say(m, "No. No, no. Not again.", 1.9))));
  if (t > 2.3) takenOnce("ask", () => talkOpen(takenYou, TAKEN_FIGHT(), () => (takenTo("fight"), takenFact("line", T.way ||= "still"))));
  if (Math.floor(t / 1.7) !== Math.floor((t - dt) / 1.7)) (sfx("takencreak", null, 0.5), (L.shiver = 0.4));
}
// three: you fight it
function takenFight(dt) {
  const T = TAKEN, S = SPACE.ship, H = HELM, L = T.line, t = T.t, m = takenMan(), y = T.pose.yaw; // prettier-ignore
  const push = (x, z) => ((S.at[0] += x * dt), (S.at[2] += z * dt));
  if (T.way === "fought") {
    // the drive roars, she goes a little way; the ribs bend; then it is the drive that breaks
    const on = t < 6.2 ? smooth(clamp(t / 0.8, 0, 1)) : 0, w = Math.sin(time * 41) * 0.5 + Math.sin(time * 23) * 0.5; // prettier-ignore
    takenOnce("go", () => (sfx("shipheavy", null, 1), sfx("shipdash", null, 1), takenTell("Forward. Everything forward.", 2.2)));
    CHASE.push = on;
    H.sway[0] += (on - H.sway[0]) * 0.2;
    takenTurn(y + w * 0.006 * on, 0.05 + 0.05 * on + w * 0.006 * on, 0.16 + 0.1 * on * smooth(t / 6) + w * 0.01 * on);
    push(Math.cos(y) * 2.2 * on * (1 - t / 7), Math.sin(y) * 2.2 * on * (1 - t / 7));
    if (on) ((L.shiver = Math.max(L.shiver, 0.35 + t * 0.1)), (H.joltV[0] -= dt * 2.2), stageShake(0.12 + t * 0.05, 0.3));
    if (t > 1.7) takenOnce("sh", () => stagePlay({ id: "taken-burn", shots: [takenShot(3.4, k => { const p = takenOut([0, 0, 0], lerp(-1.4, -2.6, k), 6.3, lerp(5.6, 4.6, k)), q = takenOut([0, 0, 0], -6, 3.9, 0); return [...p, ...q]; }, 0.95)], done: () => ((T.out = null), (CHASE.out = false)) })); // prettier-ignore
    if (t > 3.6) takenOnce("rib", () => (sfx("adtear", null, 1), stageShake(0.7, 0.8), takenSpray(0, 14)));
    if (t > 6.2) takenOnce("dead", () => (sfx("adtear", null, 0.8), sfx("adzap", null, 0.6), (H.lit = 0.9), (H.joltV[0] += 1.1), takenLamps(0.15), PLACE.kit && (PLACE.kit.steamOn = true), score("none", 1.5), m ? say(m, "Stop. You're tearing her apart.", 2.2) : takenTell("The drive coughs twice, and is only metal.", 3.4)));
    if (t > 9.4) takenGive();
  } else if (T.way === "cut") {
    // her nose comes round to it, the guns that are left: it parts. For two breaths you are free
    const r = smooth(clamp(t / 2.6, 0, 1)), to = 0.12, free = T.freeAt ? smooth(clamp((t - T.freeAt) / 1.2, 0, 1)) : 0; // prettier-ignore
    takenOnce("go", () => (sfx("shipdash", null, 0.8), takenTell("Bring her round. There: a line, no thicker than a wrist.", 2.6)));
    takenTurn(lerp(y, to, r) + Math.sin(time * 1.3) * 0.012, lerp(0.05, 0.03, r), lerp(0.16, -0.05, r));
    T.eyes = [0, 0.03];
    if (t > 2.7 && !T.freeAt && (T.fire = (T.fire || 0) - dt) <= 0) {
      T.fire = 0.13;
      T.side = -(T.side || 1);
      const p = takenOut([0, 0, 0], 4.4, 0.46, 1.62 * T.side), a = to + (Math.random() - 0.5) * 0.03, b = 0.045 + (Math.random() - 0.5) * 0.03 + 0.03; // prettier-ignore
      const s = spShotNew(p[0], p[1], p[2], Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a), FLY.cannon.speed, 0.22, SP_MINE, true);
      if (s) s.dmg = 0;
      H.joltV[0] -= 0.05;
      H.lit = Math.max(H.lit, 0.14);
      sfx("shipgun", null, 0.4);
    }
    if (t > 5.1) takenOnce("part", () => ((T.freeAt = t), (L.cut = 1), (T.taut = 0), sfx("takensnap", null, 1), stageShake(0.8, 0.6), (H.joltV[0] -= 1.2), (H.joltV[2] -= 0.7), takenSpray(0, 16), score("none", 0.6)));
    if (T.freeAt && t < 9.6) push(-6 * free, 0);
    if (t > 6.2) takenOnce("free", () => (m ? say(m, "You cut it. You cut it!", 1.6) : takenTell("It lets go.", 1.6)));
    if (t > 8.1) takenOnce("more", () => (sfx("takencome", null, 1), takenTell("Then you see the others.", 1.8), (L.on = 3), (L.fly[1] = L.fly[2] = 0.2)));
    if (t > 8.1) for (const n of [1, 2]) if (L.fly[n] < 1) { L.fly[n] = Math.min(1, L.fly[n] + dt * (n === 1 ? 0.5 : 0.4)); if (L.fly[n] >= 1) (takenBite(n, 1), n === 2 && (score("dread", 1.5), takenLamps(0.15))); } // prettier-ignore
    if (t > 11.6) ((T.taut = 1), (T.pose.yaw = SPACE.ship.yaw), takenGive());
  } else {
    // hands off. The line feels it: it stops pulling so hard. Somebody at the other end is listening
    takenOnce("go", () => (handFree(1, 0.8), handFree(-1, 0.8), sfx("takencreak", null, 0.4)));
    const k = smooth(clamp(t / 4, 0, 1));
    takenTurn(y + Math.sin(time * 0.9) * 0.02 * (1 - k), 0.05 * (1 - k), 0.16 * (1 - k));
    if (t > 2.2) takenOnce("ease", () => (sfx("takenhum", null, 0.7), (T.taut = 0), takenTell("It eases. As if somebody at the other end had felt you let go.", 4.2)));
    if (t > 5) takenOnce("him", () => m && say(m, "It's listening to us.", 2));
    if (t > 7.6) ((T.taut = 1), takenLamps(0.3), takenGive());
  }
}
function takenSpray(n, k) { const p = takenOut([0, 0, 0], ...TAKEN_GRIP[n]); for (let i = 0; i < k; i++) spBitNew(i % 3 ? 4 : 3, p[0], p[1], p[2], spWild(22), 6 + spWild(12), spWild(22), 0.9, i % 3 ? 0.12 : 0.5, i % 3 ? 0 : 2, i % 3 ? 1.6 : 0.2, i % 3 ? 0.9 : 0.2, i % 3 ? 0.4 : 0.22); } // prettier-ignore
// four: you have lost. She comes round, and what was ahead of you slides out of the window
function takenGive() {
  const T = TAKEN;
  takenTo("swing");
  T.swing = [SPACE.ship.yaw, SPACE.ship.pitch, SPACE.ship.roll];
  T.swing[0] = Math.atan2(Math.sin(T.swing[0]), Math.cos(T.swing[0]));
  T.from[0] = SPACE.ship.at[0];
  T.from[1] = SPACE.ship.at[1];
  T.from[2] = SPACE.ship.at[2];
  T.line.shiver = 0.6;
  sfx("takencreak", null, 0.9);
  hudLine("");
}
function takenSwing(dt) {
  const T = TAKEN, S = SPACE.ship, t = T.t, m = takenMan(), W = T.swing, long = Math.abs(W[0]) > 1 ? 7.5 : 3, k = smooth(clamp(t / long, 0, 1)); // prettier-ignore
  takenTurn(lerp(W[0], 0, k), lerp(W[1], 0, k) - Math.sin(k * 3.1416) * 0.06, lerp(W[2], 0, k) + Math.sin(k * 3.1416) * 0.2);
  T.eyes = [0, 0.02];
  T.v = 9 * k;
  S.at[0] += T.v * dt;
  if (t > 1) takenOnce("dark", () => (takenLamps(0.12), sfx("shipwind", null, 0.3)));
  if (t > 2) takenOnce("lose", () => (m ? say(m, takenHome() ? "The lamps. They're going." : "Where is it taking us?", 2) : takenTell(takenHome() ? "The lamps of the row slide out of the window, one by one." : "Whatever way you were going, it isn't this one.", 3.4)));
  if (t > long + 0.8) takenPullOpen();
}

// ---------- five: the long pull. First one hull, then ten, then thousands ----------
const TAKEN_PULL = { one: 0.075, ten: 0.3, flank: 0.325, all: 0.47, lamp: 0.66, near: 0.9 }; // parts of the way
function takenPullOpen() {
  const T = TAKEN, L = PLACE.space; // prettier-ignore
  takenField();
  for (const t of T.old) if (t.mesh !== T.meshes.rope && t.mesh !== T.meshes.claw) t.hidden = true;
  for (const l of L.lights) if (l !== T.yard.light && l.home) l.on = 0;
  T.sun = T.sunTo = 0.03;
  T.sunL = len3(...DEAD_SUN);
  T.reach = 0;
  T.haze = 0;
  T.u = 0;
  T.x0 = SPACE.ship.at[0];
  takenTo("pull");
  T.eyes = [0, 0.03];
  score("dread", 4);
  // one scene from here to the black: your own eyes, and two pictures from outside. Skipped, it is over
  const scene = { id: "taken-pull", secs: 1e4, shots: [{ t: 1e4, get eyes() { return !T.film; }, at: (k, st, C) => { const f = T.film; if (!f) return; TAKEN.out = f.at(clamp(f.st / f.t, 0, 1)); CHASE.out = true; C.fov = f.fov; C.roll = 0; for (let i = 0; i < 3; i++) C.eye[i] = HELM_EYE[i]; } }], done: () => takenBlack() }; // prettier-ignore
  stagePlay(scene);
}
// speed on the way: slow at first, then faster than anything so big should go, then very slow
function takenSpeed(u) {
  const a = smooth(clamp(u / 0.2, 0, 1)), b = smooth(clamp((1 - u) / 0.24, 0, 1)); // prettier-ignore
  return (18 + 118 * a) * b + 7;
}
const takenFilm = (t, at, fov) => (TAKEN.film = { t, st: 0, at, fov });
function takenPull(dt) {
  const T = TAKEN, S = SPACE.ship, P = TAKEN_PULL, m = takenMan(), H = HELM, last = TAKEN_LANE - 560, u = (T.u = clamp((S.at[0] - T.x0) / last, 0, 1)), t = T.t; // prettier-ignore
  if (T.film && (T.film.st += dt) > T.film.t) ((T.film = null), (T.out = null), (CHASE.out = false));
  // (while you two talk she isn't pulled past the picture)
  const want = takenSpeed(u) * (TALK.on && u > P.ten - 0.02 ? clamp((P.all - u) * 12, 0.12, 1) : 1);
  T.v += (want - T.v) * (1 - Math.exp(-0.6 * dt));
  const rough = clamp(T.v / 136, 0, 1);
  S.vel[0] = T.v;
  S.vel[1] = Math.cos(t * 0.19) * 1.5;
  S.vel[2] = Math.sin(t * 0.13) * 5 * (1 - u);
  for (let i = 0; i < 3; i++) S.at[i] += S.vel[i] * dt;
  S.at[1] += (T.from[1] - S.at[1]) * dt * 0.1;
  S.at[2] += (T.from[2] - S.at[2]) * dt * 0.1 * (0.3 + u);
  takenTurn(Math.sin(t * 0.17) * 0.035, Math.sin(t * 0.23) * 0.018 + 0.01, Math.sin(t * 0.11) * 0.09);
  if (Math.random() < dt * 0.25 * (0.3 + rough)) ((T.line.shiver = 0.5), sfx("takencreak", null, 0.2 + 0.25 * rough), (H.joltV[1] -= 0.12));
  if (Math.floor(t / 4.4) !== Math.floor((t - dt) / 4.4)) sfx("takenhum", null, 0.35);
  takenLamps(0.12);
  // one: a black thing that puts the stars out, then an edge of it
  T.reach = u < P.one ? 520 * smooth(clamp(u / 0.05, 0, 1)) : lerp(520, 1500, smooth(clamp((u - P.one - 0.1) / 0.24, 0, 1)));
  if (u > 0.01) T.sunTo = u < P.ten ? 0.05 : 0.1;
  if (u > P.one - 0.045) takenOnce("one", () => ((T.eyes = [0.62, 0.05]), m ? (personLook(m, [3, 1.6, 4]), say(m, "There. That's a ship.", 2)) : takenTell("A ship. No lamps.", 2.6)));
  if (u > P.one + 0.045) takenOnce("one2", () => ((T.eyes = [0, 0.04]), m ? say(m, "Hello?", 1.3) : takenTell("You blink your head lamp at her: two short, one long. Is anybody aboard.", 4)));
  if (u > P.one + 0.075) takenOnce("one3", () => (sfx("takenhum", null, 0.5), !m && takenTell("Nobody is.", 2.4)));
  // ten; and with him the last talk, while they go by
  if (u > P.one + 0.11) takenOnce("ten", () => ((T.haze = Math.max(T.haze, 0.02)), m ? (personLook(m, "you"), talkOpen(m, TAKEN_LAST(), () => personLook(m, [6, 1.6, 1]))) : takenTell("Another. And behind that one, another.", 3.4)));
  if (u > P.ten && !TALK.on) takenOnce("ten2", () => !m && takenTell("Not wrecks. A wreck stays where it died. These go where you go, as fast as you, all of them.", 5.5));
  T.haze += ((u < P.one ? 0 : u < P.all - 0.02 ? 0.05 : u > P.near ? 0.55 : 1.15) - T.haze) * (1 - Math.exp(-0.35 * dt));
  // her flank, from so near that you could touch it: it goes by, and by, and far ahead, small, somebody has a lamp lit
  if (u > P.flank && !TALK.on && u < P.all - 0.085) takenOnce("flank", () => {
    const z = T.wall.z;
    takenFilm(6, k => { const a = S.at; return [a[0] - lerp(62, 48, k), a[1] + lerp(5, 1, k), z + lerp(9, 13, k), a[0] + 170, a[1] + 1, a[2] - 14]; }, 0.95); // prettier-ignore
    sfx("takencreak", null, 0.6);
    m || takenTell("One of them goes by for as long as you can hold your breath.", 4);
  });
  // thousands
  if (u > P.all - 0.035) takenOnce("strike", () => (scoreHit("reveal"), score("wonder", 3), (T.sunV = 0.3)));
  if (u > P.all - 0.02) T.sunTo = 1;
  if (u > P.all) takenOnce("all", () => {
    // from behind and above her, out from under the flank: a ship as long as a street, no bigger than a crumb
    takenFilm(8, k => { const a = S.at, q = smooth(k); return [a[0] - lerp(60, 330, q), a[1] + lerp(12, 74, q), a[2] + lerp(20, 96, q), a[0] + lerp(300, 1400, q), a[1] + lerp(-6, 30, q), a[2] - lerp(30, 40, q)]; }, 0.92); // prettier-ignore
  });
  if (u > P.all + 0.165 && !T.film) takenOnce("many", () => (m ? say(m, "How many is that?", 1.8) : takenTell("You try to count one row of them, and stop.", 4)));
  // the one lamp
  if (u > P.ten) { const k = Math.max(0.5 * clamp((u - P.ten) / 0.03, 0, 1), clamp((u - P.lamp + 0.07) / 0.07, 0, 1)); T.yard.lamp(k * (0.94 + 0.06 * Math.sin(time * 1.3))); } // prettier-ignore
  if (u > P.lamp) takenOnce("lamp", () => (m ? say(m, "One light. I liked it better without.", 2.4) : takenTell("One light. Yellow. Somebody is at home.", 4)));
  if (u > P.lamp + 0.1) takenOnce("side", () => {
    // far off and flat: the thing that has been caught, and the one who has the other end
    const y = T.yard.at;
    takenFilm(6.5, k => { const a = S.at, q = smooth(k); return [a[0] - 74 + q * 16, a[1] + 7 + q * 13, a[2] - 34 + q * 20, y[0], y[1] + 10 + q * 26, lerp(a[2], y[2], 0.94)]; }, 0.5); // prettier-ignore
  });
  // no air: it goes slowly, and it isn't bad
  if (u > P.lamp + 0.19 && !T.film) T.air = Math.max(0, T.air - dt * 0.05);
  if (T.air < 0.9) takenOnce("cold", () => (score("grief", 5), sfx("adhiss", [-3, 1.4, 1], 0.4), m ? say(m, "Is it cold, or is it me?", 2) : takenTell("The scrubber has stopped. You notice it by how little you mind.", 5)));
  if (T.air < 0.55) takenOnce("him2", () => m && (personLook(m, "you"), say(m, { promise: "Say it again.", name: "Ask me again.", nobody: "Cousin.", fear: "I'm not, now.", struck: "I should have asked.", breath: "Four. And six." }[takenFact("last")] || "Don't fall asleep before me.", 2.4))); // prettier-ignore
  STAGE.fadeTo = T.air < 0.75 ? clamp(0.35 + T.air, 0, 1) - (0.5 + 0.5 * Math.sin(t * 1.1)) * 0.3 * (0.75 - T.air) : 1;
  STAGE.fadeV = 0.6;
  if (u > P.near) takenOnce("near", () => (worldNear("gather"), sfx("takencome", null, 0.3)));
  if (u > P.lamp) worldNear("gather");
  if ((T.air <= 0.12 || u >= 0.999) && !T.end) ((T.end = true), stageStop(false));
}
// your eyes shut
function takenBlack(now) {
  const T = TAKEN;
  if (T.k === "black" || T.k === "table") return;
  takenTo("black");
  if (TALK.on) ((TALK.done = null), talkShut());
  stageSub("");
  T.film = T.out = null;
  CHASE.out = false;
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

// ---------- six: the table. You wake on it, in the Gather (Yard's room `table`), and stand up from it ----------
// Three scenes to look on (the waking, the shutting, the helmet) and between them what you do. TABLE.on while it lasts; skipping any of it leaves the same world.
// Facts: taken.act "quiet" "asked" "fought" "looked" "hummed" "pin" · taken.name · taken.rush · taken.ate "yes" "asked" "no" · taken.fork · taken.asked (after him) · taken.label (her words for you)
const TAKENT = { on: false, t: 0, toll: null, ring: null, ringK: 0, ringT: 0, shut: 0, helm: null, bits: null, bowl: null, eat: 0, light: 0, beats: [], amber: 0 }; // prettier-ignore
const TAKEN_EYE = { lie: [18.86, 1.03, 27.88], sit: [19.36, 1.62, 28] };
const TAKEN_VIEW = [19.36, 1.5, 27.66]; // between her face and the lamp
const TAKEN_BOWL = [19.66, 0.86, 27.69]; // beside your knee
const TAKEN_STOOL = [21.6, 0.47, 29.2];
const takenSays = (text, secs) => TAKENT.toll && (STAGE.on ? stageSub(text, TAKENT.toll, secs) : say(TAKENT.toll, text, secs)); // (in a film: low in the picture)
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
  const i = Math.min(TAKEN_RING_AT.length - 2, Math.floor(T.ringK)), k = smooth(clamp(T.ringK - i, 0, 1)), A = TAKEN_RING_AT[i], B = TAKEN_RING_AT[i + 1], mix = (a, b) => a.map((v, j) => lerp(v, b[j], k)); // prettier-ignore
  const p = mix(A.p, B.p), z = takenAx(mix(A.z, B.z)), x = takenAx(takenCross(mix(A.y, B.y), z)), y = takenCross(z, x), a = (1 - T.shut) * 1.15, h = R.hinge; // prettier-ignore
  T.ringAt = p;
  T.ringX = x;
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
const takenMovers = list => { for (const m of list) { const i = PLACE.movers.indexOf(m); if (i >= 0) PLACE.movers.splice(i, 1); } }; // prettier-ignore

function takenTable() {
  const T = TAKENT, U = PLACE.table; // prettier-ignore
  TAKEN.k = "table";
  takenFact("at", "table");
  takenFact("man") || takenFact("man", takenHim());
  // (nobody got up from the helm: you were carried)
  Object.assign(HELM, { on: false, k: 0, away: null, raid: null, plates: 5 });
  helmThumbs();
  CHASE.out = false;
  for (const q of [1, -1]) handFree(q, 0.01);
  if (HANDS.wear === "night") HANDS.wear = "day";
  hudLine("");
  bodyPlace(U.up[0], U.up[1], U.up[2]);
  saveNow(); // (from here on a save wakes you here)
  for (const p of PEOPLE) if (p.id !== "toll") p.hidden = true;
  let toll = PEOPLE.find(p => p.id === "toll" && !p.gone);
  if (!toll) toll = folkPut("toll", 19.42, 27.28, Math.PI / 2 + 0.25);
  Object.assign(T, { on: true, t: 0, toll, ringK: 0, ringT: 0, ringTo: 0, shut: 0, shutTo: 0, glass: null, ringDone: false, hands: false, eat: 0, beats: [], amber: 0, sat: false, blown: false, acts: [], over: false, place: PLACE, lamp: PLACE.L && PLACE.L.t0 ? (PLACE.L.t0.on || 1) * 0.44 : 0.44 }); // prettier-ignore
  delete SCENES.actors.toll;
  if (toll.sitting) personStand(toll);
  toll.hidden = false;
  personPlace(toll, 19.42, 27.28, Math.PI / 2 + 0.25);
  personLook(toll, "you");
  T.ring = takenRingMake();
  T.ring.front.hidden = T.ring.back.hidden = false;
  T.helm = takenHelmMake();
  T.card = takenGives("card");
  T.fork = takenGives("fork");
  T.fork.show = false;
  T.card.show = false;
  T.bowl = takenGives("nbowlfull");
  itemSet(T.bowl, [20.62, 0.8, 25.5], 0.4);
  T.empty = takenGives("nbowl");
  T.empty.show = false;
  if (PLACE.doors.table) ((PLACE.doors.table.want = 0), (PLACE.doors.table.open = 0));
  const e = TAKEN_EYE.lie, flat = [19.5, 0.93, 27.88, 20.36, 0.93, 27.92, 1]; // prettier-ignore
  bodyPose([[0, ...e, 0, 0.92, 0.12], [2, ...e, 0, 0.92, 0.12], [1e6, ...e, 0, 0.92, 0.12]], null);
  BODY.pose.legs = [[0, ...flat], [2, ...flat], [1e6, ...flat]];
  takenWake();
}
// one: light, a sound, hands that aren't yours
function takenWake() {
  const T = TAKENT, toll = T.toll, hand = (i, at, n, dur, grip, f) => armTouch(toll, i, at, n, dur, 0.25, grip || "palm", f); // prettier-ignore
  STAGE.fade = 0;
  stagePlay({
    id: "taken-wake",
    secs: 23,
    shots: [{ t: 23, eyes: true }],
    beats: [
      [0.2, () => ((STAGE.fadeTo = 0), score("none", 1), sfx("folkfork", [19.4, 1.4, 27.2], 0.7))],
      [1.6, () => stageSub("Breathing by itself. Good.", toll)],
      [3.7, () => ((STAGE.fadeTo = 0.3), (STAGE.fadeV = 0.5), sfx("cloth", [19, 1, 28], 0.6))],
      [4.6, () => ((STAGE.fadeTo = 0), (STAGE.fadeV = 1.4))],
      [5.6, () => (T.gaze = { at: TAKEN_VIEW, t: 6, pull: 0.9 })],
      [5.2, () => (hand(0, [19.02, 1.22, 27.93], [-0.3, -0.9, 0.1], 0.9, "palm", [0.2, -0.1, 1]), stageSub("No, stay down there a moment longer. It's better down there.", toll))],
      [7.4, () => ((STAGE.fadeTo = 0.6), (STAGE.fadeV = 0.5))],
      [8.3, () => ((STAGE.fadeTo = 0.15), (STAGE.fadeV = 1.6), hand(0, [19.02, 0.98, 27.92], [0, -1, 0], 0.7, "palm", [0.1, 0, 1]))],
      [9.0, () => ((STAGE.fadeTo = 1), (STAGE.fadeV = 0.7))],
      [10.2, () => (armRest(toll, 0, 0.8), (T.card.show = true), itemTake(T.card, toll, 1), armHold(toll, 1, [-0.06, 0.34, 0.3], [0.25, 0.9, 0.3], [0.8, 0, -0.6], 0.8, 0.55), personLook(toll, [19.1, 1.4, 27.4]))],
      [11.6, () => takenSays("Runner. Forty years old, the ship.", 3)],
      [15.2, () => (personLook(toll, "you"), takenSays("The other one I can't tell yet.", 2.8))],
      [18.2, () => (itemPut(T.card, [19.42, 0.83, 27.74], 0.4), armRest(toll, 1, 0.5))],
      [18.8, () => { T.hands = true; T.ringTo = 1; T.ringV = 0.55; sfx("ironPull", [19.1, 1, 27.8], 0.35); }], // prettier-ignore
      [21, () => takenSays("Chin up. It's only cold for a moment.", 2.4)],
    ],
    done: () => {
      STAGE.fadeTo = 1;
      T.gaze = { at: TAKEN_VIEW, t: 2, pull: 2.5 };
      T.card.show = true;
      if (T.card.by) itemPut(T.card, [19.42, 0.83, 27.74], 0.4);
      T.ringTo = 1;
      T.ringV = 0.9;
      T.hands = true;
      personLook(toll, "you");
      takenAsk();
    },
  }); // prettier-ignore
}
// her hands on the ring's two sides
function takenRingHand(o, i) {
  const p = TAKENT.ringAt || TAKEN_RING_AT[0].p, x = TAKENT.ringX || [0, 0, -1], s = i ? 1 : -1, e = x[0] > 0 ? s : -s; // prettier-ignore
  for (let j = 0; j < 3; j++) o[j] = p[j] - x[j] * 0.115 * e;
  o[1] += 0.01;
}
const TAKEN_HANDS = [0, 1].map(i => o => takenRingHand(o, i));
const takenFrom = id => typeof isFrom === "function" && isFrom(id);
const takenAct = (k, toll = 0, f) => () => (takenFact("act", k), toll && folkToll(toll), f && f());
function takenAsk() {
  const T = TAKENT, toll = T.toll, you = () => { for (const s of [1, -1]) handFree(s, 0.5); }; // prettier-ignore
  const wrist = () => {
    handTouch(-1, { at: () => { const a = T.ringAt; return [a[0] + 0.02, a[1] - 0.07, a[2] - 0.09]; }, n: [0.2, 0.5, -0.8], form: "grip" }, 0.35); // prettier-ignore
    sfx("cloth", null, 1);
    stageShake(0.25, 0.3);
    takenIn(2.6, you);
  };
  talkOpen(
    toll,
    {
      start: "a",
      nodes: {
        a: {
          say: ["You're awake. That's early."],
          opts: [
            ["Lie still", "quiet", takenAct("quiet", 1)],
            ["Where am I?", "asked", takenAct("asked")],
            ["Take hold of her wrist", "fought", takenAct("fought", -1, wrist)],
            ["Look past her, at the door", "looked", takenAct("looked", 0, () => ((T.gaze = { at: [25.7, 1.2, 28], t: 1.8 }), personLook(toll, [25.7, 1.2, 28]), takenIn(2, () => personLook(toll, "you"))))],
            ["Hum the note back at her", "hum", takenAct("hummed", 1, () => (takenFact("fork", true), sfx("folkfork", null, 0.5))), { need: () => takenFrom("choir"), tag: "Choir" }],
            ["Look at how it shuts", "pin", takenAct("pin", 0, () => (T.gaze = { at: () => T.ringAt, t: 1.8 })), { need: () => takenFrom("tinker"), tag: "Tinker" }],
            ["Count what's in the room", "count", takenAct("looked", 0, () => (T.gaze = { at: [24, 1.3, 23], t: 1.8 })), { need: () => takenFrom("guard"), tag: "Guard" }],
            ["Feel your sleeve for the pick", "pick", takenAct("looked", 0, () => (handTouch(1, { at: [19.3, 1.0, 28.1], n: [0, -1, 0], form: "take" }, 0.5), takenIn(2, you))), { need: () => takenFrom("thief"), tag: "Thief" }],
          ],
        },
        quiet: { say: ["Good. The ones who lie still hear how it goes on. The others only remember that it did."] },
        asked: { say: ["On my table. In a little while, at my table. The one with the food is longer."] },
        fought: { say: ["That's a good hand. Hold on, if it helps. It has never once made a difference to the ring."] },
        looked: { say: ["Twelve steps. It isn't locked. By this evening you'll know why it needn't be."] },
        hum: { say: ["...Again.", "More than thirty people have lain there. Not one of them ever gave it back to me in tune."] },
        pin: { say: ["Hinge on the left. Pin on the right. You're allowed to look. I'm proud of the pin."] },
        count: { say: ["Five helmets, one door, one of me. You count before you ask. I'll put that on the card."] },
        pick: { say: ["It's on the small table, third from the left, with a label on it. It's a nice one. You'll have it back the day you don't need it."] },
      },
    },
    takenShut,
  ); // prettier-ignore
}
// two: it shuts. You hear what it is
function takenShut() {
  const T = TAKENT, toll = T.toll; // prettier-ignore
  const shut = () => { if (T.ringDone) return; T.ringTo = T.ringK = 4; T.shut = T.shutTo = 1; T.ringDone = true; ringPut({ quiet: STAGE.on ? false : true }); T.amber = 1; }; // prettier-ignore
  const sit = () => {
    if (T.sat) return;
    T.sat = true;
    const a = [...TAKEN_EYE.lie], b = TAKEN_EYE.sit, y = Math.atan2(Math.sin(BODY.yaw), Math.cos(BODY.yaw)), flat = [19.5, 0.93, 27.88, 20.36, 0.93, 27.92, 1], up = [19.23, 0.93, 28, 20.06, 0.9, 28, 0]; // prettier-ignore
    bodyPose([[0, ...a, y, BODY.pitch, 0.12], [1.1, 18.98, 1.26, 28, y * 0.4, 0.2, 0.05], [2.3, ...b, 0.08, -0.08, 0], [1e6, ...b, 0.08, -0.08, 0]], null);
    BODY.pose.legs = [[0, ...flat], [2.3, ...up], [1e6, ...up]];
    sfx("cloth", null, 0.8);
    handTouch(1, { at: [19.2, 0.815, 28.27], n: [0, 1, 0], form: "flat" }, 0.5);
    takenIn(2.6, () => handFree(1, 0.7));
  };
  const G = T.glass || (T.glass = takenGlass());
  const hold = on => {
    // the plate of polished steel: she holds it before you, and waits until you have looked
    G.m.hidden = !on;
    PLACE.mirrors = on ? [G.M] : (PLACE.mirrors || []).filter(M => M !== G.M);
    if (!on) return void (armRest(toll, 0, 0.7), armRest(toll, 1, 0.7));
    armTouch(toll, 0, [G.M.at[0] + 0.02, G.M.at[1] - 0.1, G.M.at[2] - 0.17], [0, 0, 1], 0.6, 0.5, "hold", [0.4, 0.6, 0.5]);
  };
  const lean = k => (toll.leanWant = k);
  stagePlay({
    id: "taken-shut",
    secs: 24.6,
    shots: [{ t: 24.6, eyes: true }],
    beats: [
      // she bends over you, and it comes
      [0.05, () => (personWalk(toll, [[19.14, 27.27]], 0.5, Math.PI / 2 - 0.05), lean(0.62), score("none", 1.2), sfx("cloth", toll.pos, 0.7), (T.gaze = { at: [19.12, 1.52, 27.42], t: 2.2, pull: 2.4 }))],
      [0.9, () => ((T.ringTo = 2), (T.ringV = 0.62), sfx("ironPull", [19, 1.2, 27.8], 0.3))],
      [2.2, () => ((T.gaze = { at: [18.985, 1.2, 27.72], t: 1.6, pull: 3 }), takenBreathe())],
      // (there it stops. The lens is dark, and looks at you)
      [3.5, () => ((T.ringTo = 4), (T.ringV = 1.5), (T.gaze = { at: [19.15, 1.3, 27.62], t: 9, pull: 1.7 }), sfx("cloth", null, 0.5))],
      [4.9, () => ((T.shutTo = 1), (T.shutV = 2.4), sfx("ironPull", [19, 0.95, 27.9], 0.55))],
      [5.32, () => (shut(), stageShake(0.9, 0.35), sfx("takenring", null, 1))],
      [5.5, () => ((T.gaze = { at: [19.12, 1.5, 27.45], t: 9, pull: 1.4 }), takenBreathe())],
      // once more, to see that it holds: your head goes with it
      [6.7, () => (sfx("rattle", null, 0.45), stageShake(0.45, 0.3), (BODY.pitch -= 0.05))],
      [7.4, () => { T.hands = false; for (const i of [0, 1]) armRest(toll, i, 0.7); lean(0.3); T.fork.show = true; itemTake(T.fork, toll, 1); armHold(toll, 1, [-0.12, 0.34, 0.24], [0.1, 0.95, 0.2], [0.6, 0, 0.6], 0.6, 0.55); }], // prettier-ignore
      [8.4, () => (lean(0.5), armTouch(toll, 1, [19.1, 1.04, 27.8], [0, -0.9, 0.4], 0.5, 0.55, "pinch"))],
      [8.9, () => (scoreHit("toll"), ringTone(1), (T.amber = 1), (RING.blink = 1), stageShake(0.18, 2.4))],
      [9.6, () => (lean(0), armHold(toll, 1, [-0.12, 0.42, 0.2], [0.1, 0.98, 0.1], [0.6, 0, 0.6], 0.7, 0.55))],
      [10.2, () => (takenSays("Hear that? That's how I know where you are.", 3), takenFrom("choir") && takenIn(3.2, () => (takenFact("fork", true), takenTell("Her fork is one note. What answers it in the ring is another, a little lower.", 5))))],
      [13.4, () => (takenSays("Sit up. Slowly.", 1.8), personWalk(toll, [[19.6, 27.0], [20.0, 27.24]], 0.7, 2.3))],
      [14.2, () => sit(), true],
      // your own hand goes to it before you have thought of it; and in the steel you see whose neck it is
      [16.3, () => (armRest(toll, 1, 0.5), hold(true), sfx("clank", toll.pos, 0.2), (T.gaze = { at: [G.M.at[0], G.M.at[1] + 0.02, G.M.at[2]], t: 7, pull: 2.6 }))],
      [17.6, () => handTouch(1, { at: takenThroat, n: [-0.9, 0.1, -0.3], form: "loose", along: [-0.25, 0.75, -0.6] }, 0.9)],
      [18.5, () => (sfx("clank", null, 0.16), (RING.blink = 1), ringTone(0.25))],
      [18.9, () => takenSays("People like to look once.", 2.2)],
      [21.4, () => handFree(1, 1.1)],
      [22, () => hold(false)],
      [22.5, () => personWalk(toll, [[20.2, 27.05], [21.2, 27.0], [21.5, 27.75]], 1.05, Math.PI * 0.94)],
    ],
    done: skipped => { T.hands = false; shut(); sit(); hold(false); lean(0); handFree(1, 0.5); for (const i of [0, 1]) armRest(toll, i, 0.4); T.fork.show = true; if (!T.fork.by) itemTake(T.fork, toll, 1); if (skipped) personPlace(toll, 21.5, 27.75, Math.PI * 0.94); takenHelmet(); }, // prettier-ignore
  }); // prettier-ignore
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
  if (STAGE.on) H.fly.forEach((m, i) => { const a = i * 2.4, v = 2 + 3.5 * hash(i * 3.3); m.hidden = false; m.fly = { p: [s[0], s[1] + 0.14, s[2]], v: i ? [Math.cos(a) * v, 1.4 + 3 * hash(i), Math.sin(a) * v] : [-7.2, 2.6, -3.4], a: a, w: 9 + i }; }); // prettier-ignore
}
// three: what it does, shown on something nobody needs
function takenHelmet() {
  const T = TAKENT, toll = T.toll, st = [TAKEN_STOOL[0], TAKEN_STOOL[1] + 0.13, TAKEN_STOOL[2]]; // prettier-ignore
  const knock = v => (armHold(toll, 1, [-0.1, 0.36, 0.28], [0.1, 0.95, 0.2], [0.6, 0, 0.6], 0.25, 0.55), ringSound("count", v), sfx("folkfork", toll.pos, 0.9), (T.blink = 1));
  stagePlay({
    id: "taken-helmet",
    secs: 18.5,
    shots: [{ t: 18.5, eyes: true }],
    beats: [
      [0.8, () => (personLook(toll, st), (T.gaze = { at: st, t: 9 }), takenSays("That one was a digger's. He went home. I kept the hat.", 3))],
      [4.6, () => (score("none", 1), knock(0.2))],
      [5.9, () => knock(0.5)],
      [6.9, () => knock(0.8)],
      [7.5, () => ringSound("bang")],
      [7.79, () => (takenBlow(), stageShake(1.5, 0.9), (BODY.pitch -= 0.03))],
      [11.4, () => (personLook(toll, "you"), armRest(toll, 1, 0.8), takenSays("I show it once. Then we never have to talk about it.", 3.2))],
      [15.2, () => (score("grief", 5), takenSays("I've never had to show it twice.", 2.4))],
    ],
    done: () => (takenBlow(), personLook(toll, "you"), armRest(toll, 1, 0.5), takenDeal()),
  }); // prettier-ignore
}
const TAKEN_LINE_SAYS = {
  cut: ["Eleven hundred metres of good cable. You cut it with one gun, out of true, upside down.", "It's on your account. It was a very nice shot."],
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
// what she has for you, and what you have for her
function takenDeal() {
  const T = TAKENT, toll = T.toll, him = takenFact("man"), after = him === "never" ? "eatless" : "him"; // prettier-ignore
  const write = () => { const c = T.card; armTouch(toll, 0, [20.36, 0.86, 27.78], [0, -1, 0], 0.6, 0.4, "palm"); sfx("cloth", toll.pos, 0.3); takenIn(2.4, () => armRest(toll, 0, 0.6)); return c; }; // prettier-ignore
  // she talks as others tidy up: what is left of the helmet is set straight on its stool, and then she comes back
  const tidy = () => {
    personWalk(toll, [[21.55, 28.62]], 0.8, Math.PI / 2);
    personLook(toll, TAKEN_STOOL);
    T.gaze = { at: () => [toll.pos[0], 1.25, toll.pos[2]], t: 3, pull: 1.4 };
    takenIn(1.7, () => armTouch(toll, 1, [TAKEN_STOOL[0] - 0.05, TAKEN_STOOL[1] + 0.14, TAKEN_STOOL[2] - 0.12], [0, -0.7, 0.7], 0.6, 0.5, "palm"));
    takenIn(2.5, () => sfx("rattle", TAKEN_STOOL, 0.3));
    takenIn(4.2, () => personLook(toll, "you"));
    takenIn(5.2, () => (armRest(toll, 1, 0.7), personWalk(toll, [[21.5, 27.75]], 0.7, Math.PI * 0.94), (T.gaze = { at: [21.4, 1.35, 27.75], t: 2.5, pull: 1.4 })));
  };
  talkOpen(
    toll,
    {
      start: takenFact("rush") ? "line" : "a",
      nodes: {
        a: {
          say: ["You go into dead ships and bring me pieces. I feed you, I mend you, and I don't lie to you.", "When she is whole, nobody aboard her wears a ring."],
          opts: [
            ["What do you want with pieces?", "want", () => takenFact("deal", "asked")],
            [`I'm not a label. I'm ${youName()}`, "name", () => (takenFact("name", true), takenFact("deal", "name"), folkToll(1), write())],
            ["Go for her", null, () => ((T.rush = true), takenFact("rush", true), takenFact("deal", "rush"), folkToll(-1))],
            ["Say nothing", "nothing", () => takenFact("deal", "nothing")],
          ],
        },
        want: { say: ["What does anybody want with pieces.", "You'll see her when you walk out of that door. You can't not."], next: "line" },
        name: { say: [`${youName()}. With one word, that's all of it?`, "I'll write it on the back. The front is for what you are."], next: "line" },
        nothing: { say: ["No. I wouldn't either."], next: "line" },
        line: { say: TAKEN_LINE_SAYS[takenFact("line")] || TAKEN_LINE_SAYS.still, next: after, run: tidy },
        him: {
          say: him === "sold" ? ["There were two cups in your ship."] : him === "dead" ? ["There's a coat on your second seat. I had them leave it where it is."] : ["There's a second seat in your ship, set for somebody with longer legs than yours."],
          opts: [
            ["Where is he?", him, () => takenFact("asked", true)],
            ["It was only me", "only", () => takenFact("asked", "no")],
          ],
        },
        sold: { say: ["He woke first. He's gone on, with the trader, an hour ago. On his own two feet, and in my best blanket.", "He asked about you. Twice.", TAKEN_LAST_SAYS[takenFact("last")] || "He didn't look back at the door. They do that when they mean to come back."], next: "eat" },
        stayed: { say: ["Then he's warmer than we are. One lamp's still lit on the big one, my mast can see it.", "Somebody trims it. That'll be him."], next: "eat" },
        dead: { say: ["I see.", "Then the coat stays."], next: "eat" },
        only: { say: ["As you like. I write down what I'm told."], next: "eat" },
        eatless: { say: ["One cup in your ship. One spoon. I had them look for a second. That's no way to live either."], next: "eat" },
        eat: { say: ["Have you eaten?"], opts: null, next: null },
      },
    },
    () => (T.rush ? ((T.rush = false), takenRush()) : takenEat()),
  ); // prettier-ignore
}
// you go for her. It counts, she stands where she is, and stops it at two
function takenRush() {
  const T = TAKENT, toll = T.toll, b = TAKEN_EYE.sit, y = Math.atan2(Math.sin(BODY.yaw), Math.cos(BODY.yaw)); // prettier-ignore
  const flat = [19.23, 0.93, 28, 20.06, 0.9, 28, 0], to = Math.atan2(toll.z - 28, toll.x - 20.1); // prettier-ignore
  const count = v => (ringSound("count", v), (RING.blink = 1), (T.amber = 1));
  bodyPose([[0, ...b, y, BODY.pitch, 0], [0.45, 20.2, 1.6, 28, to, 0.04, 0], [1.5, 20.3, 1.62, 27.98, to, 0.08, 0.02], [4.7, 20.28, 1.6, 28, to, 0.02, -0.02], [6.2, ...b, 0.05, -0.05, 0], [1e6, ...b, 0.05, -0.05, 0]], null); // prettier-ignore
  BODY.pose.legs = [[0, ...flat], [0.45, 19.98, 0.95, 28, 20.42, 0.55, 28, 0], [4.7, 19.98, 0.95, 28, 20.42, 0.55, 28, 0], [6.2, ...flat], [1e6, ...flat]];
  const back = () => { if (!BODY.pose || BODY.pose.t < 6) (bodyPose([[0, ...b, 0.05, -0.05, 0], [2, ...b, 0.05, -0.05, 0], [1e6, ...b, 0.05, -0.05, 0]], null), (BODY.pose.legs = [[0, ...flat], [2, ...flat], [1e6, ...flat]])); for (const s of [1, -1]) handFree(s, 0.4); }; // prettier-ignore
  stagePlay({
    id: "taken-rush",
    secs: 9.4,
    shots: [{ t: 9.4, eyes: true }],
    beats: [
      [0.05, () => { sfx("cloth", null, 1.2); score("fight", 0.4); for (const s of [1, -1]) handTouch(s, { at: () => [toll.pos[0] - 0.2, 1.3, toll.pos[2] + s * 0.14 + 0.04], n: [-1, 0, 0], form: "loose" }, 0.45); }], // prettier-ignore
      [0.5, () => (count(0.2), score("none", 0.5))],
      [1.3, () => count(0.45)],
      [2.0, () => count(0.7)],
      [2.2, () => takenSays("I can stand here longer than you can.", 2)],
      [2.55, () => count(0.9)],
      [3.6, () => (armHold(toll, 1, [-0.1, 0.4, 0.24], [0.1, 0.95, 0.2], [0.6, 0, 0.6], 0.25, 0.55), scoreHit("toll"), (T.amber = 0.4))],
      [4.1, () => { for (const s of [1, -1]) handFree(s, 1.4); }], // prettier-ignore
      [5.4, () => (armRest(toll, 1, 0.7), takenSays("Everybody gets one. That was a brave one.", 2.8))],
    ],
    done: () => (back(), armRest(toll, 1, 0.5), takenDeal()),
  }); // prettier-ignore
}
// four: the bowl
function takenEat() {
  const T = TAKENT, toll = T.toll, set = TAKEN_BOWL; // prettier-ignore
  const put = () => { if (T.bowl.by) itemPut(T.bowl, set, 0.3); else itemSet(T.bowl, set, 0.3); }; // prettier-ignore
  stagePlay({
    id: "taken-bowl",
    secs: 9.6,
    bars: false,
    shots: [{ t: 9.6, eyes: true }],
    beats: [
      [0.1, () => (T.fork.by && itemSet(T.fork, [0, -9, 0], 0), (T.fork.show = false), toll.arms.forEach(a => a.holding && a.holding === T.fork && (a.holding = null)), personLook(toll, T.bowl.F.p), personWalk(toll, [[21.3, 26.9], [20.7, 26.32]], 0.95, -Math.PI / 2))],
      [2.7, () => armTouch(toll, 1, [20.62, 0.84, 25.62], [0, -0.3, -1], 0.6, 0.5, "hold")],
      [3.5, () => (itemTake(T.bowl, toll, 1), armHold(toll, 1, [-0.05, 0.1, 0.34], [0.2, 0.2, 0.95], [0.9, 0.2, 0], 0.7, 0.5))],
      [4.2, () => (personLook(toll, "you"), personWalk(toll, [[20.3, 26.9], [20.12, 27.2]], 0.8, 2.25), (T.gaze = { at: () => [toll.pos[0], 1.35, toll.pos[2]], t: 5, pull: 2 }))],
      [6.6, () => armTouch(toll, 1, [set[0] + 0.07, set[1] + 0.02, set[2]], [-1, 0, 0.2], 0.6, 0.5, "hold")],
      [7.35, () => (put(), sfx("clank", set, 0.25), armRest(toll, 1, 0.8))],
    ],
    done: skipped => { if (skipped) personPlace(toll, 20.12, 27.2, 2.25); T.gaze = { at: [19.95, 1.3, 27.45], t: 2, pull: 2.5 }; put(); armRest(toll, 1, 0.4); personLook(toll, "you"); takenBowl(); }, // prettier-ignore
  }); // prettier-ignore
}
function takenBowl() {
  const T = TAKENT, toll = T.toll; // prettier-ignore
  const ate = (k, n) => () => (takenFact("ate", k), n && folkToll(n));
  talkOpen(
    toll,
    {
      start: "a",
      nodes: {
        a: {
          say: ["Beans. There's pepper in it, that's Nell's doing."],
          opts: [
            ["Eat", "yes", () => (ate("yes", 1)(), takenSpoon())],
            ["You first", "first", ate("asked", 0)],
            ["Push it away", "no", () => (ate("no", -1)(), (T.push = 0.001), handTouch(-1, { at: () => [T.bowl.F.p[0] - 0.07, 0.87, T.bowl.F.p[2]], n: [-1, 0, 0], form: "flat" }, 0.35), sfx("rattle", [20.1, 0.8, 28], 0.3), takenIn(1.6, () => handFree(-1, 0.5)))],
          ],
        },
        yes: { say: ["That's right. All of it. You were nineteen hours on that line."] },
        first: {
          say: ["Of course."],
          run: () => (armTouch(toll, 1, [TAKEN_BOWL[0] + 0.02, 0.92, TAKEN_BOWL[2]], [-0.2, -1, 0], 0.5, 0.5, "pinch"), takenIn(1.1, () => armHold(toll, 1, [-0.02, 0.5, 0.2], [0.3, 0.6, -0.4], [0, 0, -1], 0.6, 0.55)), takenIn(2.2, () => armRest(toll, 1, 0.7))),
          next: "first2",
        },
        first2: { say: ["If I wanted you dead I wouldn't waste the pepper."], opts: [["Eat", "yes", () => (ate("yes", 1)(), takenFact("ate", "asked"), takenSpoon())], ["I'm not hungry", "no", ate("no", 0)]] },
        no: { say: ["It'll stand there. It'll be cold in an hour, and you'll eat it cold. I'm not offended."] },
      },
    },
    takenLeave,
  ); // prettier-ignore
}
// both hands round it: it is warm. For that long there is nothing else
const takenSpoon = () => { const T = TAKENT; T.eat = 0.001; for (const s of [1, -1]) handTouch(s, { at: () => { const p = T.bowl.F.p; return [p[0] - 0.02, p[1] + 0.01, p[2] + s * 0.075]; }, n: [0, 0, s], form: "round" }, 0.5); score("warm", 4); }; // prettier-ignore
// what she writes about you: your own doing, in her words
function takenLabel() {
  const act = takenFact("act"), a = { quiet: "Lies still and listens", asked: "Asks", fought: "Has a grip", looked: "Counts doors", hummed: "Gives the note back", pin: "Looks at hinges" }[act] || "Quiet", b = { rush: "goes for the throat", name: "has a name, see back", asked: "wants reasons", nothing: "says nothing" }[takenFact("deal")] || "", c = takenFact("ate") === "no" ? "won't eat" : "eats"; // prettier-ignore
  return `${a}${b ? ", " + b : ""}, ${c}.`;
}
// five: the label is finished, the door is open, and you are on your feet
function takenLeave() {
  const T = TAKENT, toll = T.toll, U = PLACE.table, D = PLACE.doors.table, words = takenLabel(); // prettier-ignore
  takenFact("label", words);
  const open = () => D && doorSet(D, true);
  stagePlay({
    id: "taken-leave",
    secs: 19,
    until: () => !BODY.pose,
    shots: [{ t: 19, eyes: true }],
    beats: [
      [0.1, () => T.eat && T.eat < 6 && takenSays("Slower.", 1.2)],
      [2.4, () => (personLook(toll, [20.2, 1, 27.6]), (T.card.show = true), itemTake(T.card, toll, 0), armHold(toll, 0, [0.06, 0.24, 0.3], [-0.2, 0.7, 0.6], [0, 0.3, -0.9], 0.6, 0.5), armHold(toll, 1, [0.0, 0.26, 0.31], [0.6, 0.4, 0.6], [0, -0.4, 0.9], 0.6, 0.55), sfx("cloth", toll.pos, 0.3))],
      [4.6, () => takenSays(words, 3.4)],
      [8.4, () => (personLook(toll, "you"), itemPut(T.card, [20.42, 0.825, 27.72], 0.9), armRest(toll, 0, 0.6), armRest(toll, 1, 0.6), takenSays("There. Now you're somebody.", 2.2))],
      [10.8, () => (personLook(toll, null), personWalk(toll, [[21.4, 27.3], [24.4, 27.9]], 1, 0))],
      [13.4, () => (open(), handFree(1, 0.4), handFree(-1, 0.4))],
      [14, () => takenUp(), true],
      [15, () => (personLook(toll, "you"), takenSays("It isn't locked. None of them are.", 2.4))],
      [17.2, () => (personLook(toll, null), personWalk(toll, [[25.7, 28], [28.4, 27.6]], 1, null))],
    ],
    done: skipped => { open(); if (skipped || BODY.pose) (bodyPose([[0, U.up[0], WALK.eye, U.up[1], U.up[2], 0, 0], [0.05, U.up[0], WALK.eye, U.up[1], U.up[2], 0, 0]], null), (T.sat = false)); if (T.eat || skipped) T.eat = takenFact("ate") === "no" ? 0 : 99; takenEnd(); }, // prettier-ignore
  }); // prettier-ignore
}
function takenUp() {
  const U = PLACE.table, b = TAKEN_EYE.sit, y = Math.atan2(Math.sin(BODY.yaw), Math.cos(BODY.yaw)), F = SELF.ankle, [X, Z, W] = U.up; // prettier-ignore
  TAKENT.eatStop = true;
  bodyPose([[0, ...b, y, BODY.pitch, 0], [1.1, 19.46, 1.58, 28.22, 1.1, -0.3, 0.02], [2.0, 19.56, 1.46, 28.66, 1.1, -0.35, 0], [2.9, X, WALK.eye - WALK.bob * 2, Z, 0.4, -0.05, 0], [3.4, X, WALK.eye - WALK.bob * 2, Z, W, 0, 0]], null); // prettier-ignore
  BODY.pose.legs = [[0, 19.23, 0.93, 28, 20.06, 0.9, 28, 0], [1.1, 19.44, 0.93, 28.12, 19.7, 0.6, 28.75, 0], [2.0, 19.52, 0.9, 28.44, 19.56, F, 28.86, 0], [2.9, X, 0.94, Z - 0.06, X, F, Z, 0], [3.4, X, 0.94, Z, X, F, Z, 0]]; // prettier-ignore
  sfx("cloth", null, 0.8);
  takenIn(2.1, () => sfx("stepSoft", null, 0.6));
  handTouch(-1, { at: [19.2, 0.815, 28.3], n: [0, 1, 0], form: "flat" }, 0.5);
  takenIn(2.2, () => handFree(-1, 0.5));
}
function takenEnd() {
  const T = TAKENT;
  if (T.over) return;
  T.over = true;
  TAKEN.k = "over";
  takenFact("at", "up");
  ringOn() || ringPut({ quiet: true });
  score("none", 5);
  grandDone("taken");
}
// every frame of the table
function takenTableTick(dt) {
  const T = TAKENT;
  if (!T.on) return;
  if (PLACE !== T.place) return void (T.on = false);
  T.t += dt;
  for (let i = 0; i < T.beats.length; i++) if (T.beats[i][0] <= T.t) callSafe("taken", T.beats.splice(i--, 1)[0][1]);
  T.ringK += clamp((T.ringTo || 0) - T.ringK, 0, dt * (T.ringV || 0.6));
  T.shut += clamp((T.shutTo || 0) - T.shut, 0, dt * (T.shutV || 3));
  takenRingPut();
  // her hands are on it from the moment she takes it up until it is shut (nothing else she does takes them away)
  if (T.hands) for (const i of [0, 1]) if (T.toll.arms[i].at !== TAKEN_HANDS[i] || T.toll.arms[i].kind !== "world") armTouch(T.toll, i, TAKEN_HANDS[i], [i ? 0.6 : -0.6, 0, 0.8], 0.55, 0.55, "hold");
  // your eyes go where the thing is (a pose has no gaze of its own)
  const g = T.gaze;
  if (g && (g.t -= dt) > 0 && BODY.pose) {
    const p = val(g.at), e = [1, 2, 3].map(i => bodyPoseAt(BODY.pose.keys, BODY.pose.t, i)), k = 1 - Math.exp(-(g.pull || 3.4) * dt), y = Math.atan2(p[2] - e[2], p[0] - e[0]) - BODY.yaw; // prettier-ignore
    BODY.yaw += Math.atan2(Math.sin(y), Math.cos(y)) * k;
    BODY.pitch += (Math.atan2(p[1] - e[1], len2(p[0] - e[0], p[2] - e[2])) - BODY.pitch) * k;
  } else T.gaze = null;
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
  if (L) L.on = T.lamp * (T.sat ? 0.72 : 1) * (1 + T.flash * 1.6) * (T.smoke > 0.7 ? 0.8 + 0.2 * Math.sin(T.t * 47) : 1);
  if (T.smoke > 0) T.smoke -= dt * 0.12;
  // the bowl goes up to you, and down again, empty; or away from you
  if (T.push && T.push < 1) ((T.push = Math.min(1, T.push + dt * 1.6)), (T.bowl.F.p[0] = TAKEN_BOWL[0] + 0.36 * smooth(T.push)));
  if (T.eat && T.eat < 99) {
    T.eat += dt;
    const t = T.eat, k = smooth(clamp((t - 0.5) / 1.1, 0, 1)) * (1 - smooth(clamp((t - 9) / 1.1, 0, 1))), sip = smooth(clamp(Math.sin((t - 1.6) * 1.35), 0, 1)) * (t > 1.6 && t < 9 ? 1 : 0), p = T.bowl.F.p; // prettier-ignore
    p[0] = lerp(TAKEN_BOWL[0], 19.36 + 0.4 - 0.1 * sip, k);
    p[1] = lerp(0.86, 1.27 + 0.13 * sip, k);
    p[2] = lerp(TAKEN_BOWL[2], 28.01, k);
    if (sip > 0.9 && !T.sipped) ((T.sipped = true), sfx("cloth", null, 0.25));
    if (sip < 0.1) T.sipped = false;
    if (t > 7 && !T.empty.show) ((T.empty.show = true), (T.bowl.show = false));
    if (T.empty.show) for (let i = 0; i < 3; i++) T.empty.F.p[i] = p[i];
    if (t > 10.1 || T.eatStop) { T.eat = 99; T.eatStop = false; itemSet(T.empty, TAKEN_BOWL, 0.3); T.empty.show = true; T.bowl.show = false; for (const s of [1, -1]) handFree(s, 0.5); } // prettier-ignore
  }
}

// for the tools: straight to a part of it ("fight" "pull" "table")
function takenTry(k, way = "still") {
  grandTry("taken");
  const T = TAKEN;
  if (k === "table") return (stageFade(0, 0.01), takenBlack(true));
  placeStart("takenship");
  takenTake();
  for (const _ of T.make) if (_ && _.x) break;
  T.make = null;
  T.meshes = T.kept;
  T.from = [...SPACE.ship.at];
  T.pose.yaw = Math.PI - 0.25;
  takenLine();
  Object.assign(T.line, { on: 1, fly: [1, 1, 1] });
  T.told = { bite0: true, tell: true, hush: true, reach: true, hear: true };
  T.taut = 1;
  T.way = way;
  takenFact("line", way);
  if (k === "fight") return takenTo("fight");
  takenTurn(0, 0, 0);
  takenLamps(0.12);
  takenPullOpen();
}

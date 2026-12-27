// ===== adrift: the raid on your ship, being left behind, the walk outside, the way back. The place is content/wreck.js =====
// ADR is where it is up to: `step` (ADSTEPS), facts "adrift.*" say what was done (so a save made in any step comes back right).
// Without weight you float (adFloat): push the way you look, she keeps your speed; let go and the suit slowly steadies you; C stops you.
const ADR = {
  on: null, step: "", t: 0, n: 0, float: 0, vac: false, wear: false, air: 1, cabin: 1, black: 1, blackTo: 1, spin: 0, power: 1,
  v: [0, 0, 0], jolt: [0, 0, 0], joltV: [0, 0, 0], lean: 0, hits: 0, swing: -1, foes: [], talked: false, breathT: 0, heartT: 0, jetT: 0, stopT: 0,
  sentry: null, rope: null, visor: null, over: [], told: {}, go: null, open: 0, dim: 0, hide: false, tug: 0, lastBump: 0, from: "",
}; // prettier-ignore
const ADSTEPS = ["quiet", "hook", "dark", "suited", "outside", "spark", "back", "where"];
const ADSET = { push: 2.6, most: 4.6, glide: 0.22, stop: 3.4, r: 0.33, line: 36, cabinSecs: 420, tankSecs: 420, hatch: [-3.3, 1.1, 2.9] };
const adAt = () => ADSTEPS.indexOf(ADR.step);
const adFact = (k, v) => (v === undefined ? fact("adrift." + k) : factSet("adrift." + k, v));
const adHere = () => ADR.on && PLACE === ADR.on;
const adMan = id => PEOPLE.find(p => p.id === id);
const adHelm = () => !adHere() || ADR.step === "quiet" || ADR.step === "where";
const adOnce = (k, f) => ADR.told[k] || ((ADR.told[k] = true), f());
const adKeys = (keys, pad, touch) => (PLAYWITH.now === "touch" ? touch : PLAYWITH.now === "pad" ? pad : keys);
const AD_STEEL = { solid: false, wear: 1 };

// ----- the story: these steps go before the end card -----
const AD_LINES = {
  quiet: "",
  hook: "",
  dark: "She is dead. Wake her: light, then air",
  suited: "The drive's spark is burnt. The wreck out there may have one",
  outside: "Cross to the wreck and find a spark for the drive",
  spark: "Bring the spark back to your ship",
  back: "Put the spark in the drive and throw the switch",
  where: "Take the helm. Go after him, or go home",
};
STORY.splice(
  STORY.findIndex(s => s.id === "end"), 0,
  ...ADSTEPS.map(id => ({
    id: "ad-" + id,
    line: AD_LINES[id],
    mark: () => adMark(),
    begin: () => (id === "quiet" && !adHere() ? adJoin() : adHere() && ADR.step !== id && adGo(id)),
    done: () => adHere() && (adAt() > ADSTEPS.indexOf(id) || ADR.go === "end"),
  })),
); // prettier-ignore
// the ship of the fight becomes the ship of this part, in one frame, while you sit at the helm
function adJoin() {
  worldNear("adrift", true);
  worldJoin("adrift", {});
}
// it is made while the last raider still fights
addEventListener("DOMContentLoaded", () => {
  const t = worldTick;
  worldTick = dt => {
    if (QUEST.on && QUEST.step === "raid" && PLACE.id === "lane" && !WORLD.next && (HELM.won || HELM.dead || HELM.wave > 2)) worldNear("adrift", !!(HELM.won || HELM.dead));
    t(dt);
  };
  const end = MENUS.end;
  MENUS.end = () =>
    !adHere() || adFact("next") === "after" && typeof bigGo === "function" ? end() : [
      [adFact("next") === "after" ? "Behind them" : "Home, almost", adSum().map(([h, all]) => `<b>${h}</b><br>${all.join(".<br>")}.`).join("<br><br>")],
      [["Stay aboard", () => (adHere() && (ADR.go = ""), questStay())], ["Start over", () => openingBegin()]],
      "",
    ]; // prettier-ignore
});
PARTS.push(["Outside", "outside", "WASD push off and drift · Space up · C stop · mouse look · E take hold"]);
// go on to a step: put everything as it is there, and keep it
function adGo(id) {
  const A = ADR;
  if (A.step === id) return;
  A.step = id;
  A.t = 0;
  A.told = {};
  hudLine(AD_LINES[id]);
  adDress();
  if (QUEST.on && QUEST.step !== "ad-" + id && adAt() > 0) questGo("ad-" + id);
}
// where the story points to now
function adMark() {
  const A = ADR, K = PLACE.adrift; // prettier-ignore
  if (!K) return null;
  if (A.step === "dark") return adFact("fuse") !== 3 ? (adFact("fuse") >= 1 ? K.fresh.at : K.burnt.at) : adFact("pump") !== 2 ? K.filter.at : adFact("dead") ? K.suit.at : K.dead.at;
  if (A.step === "suited") return lockInside() ? PLACE.doors.hatch.at : [-3.3, 1.2, 1];
  if (A.step === "outside") return K.spark.at;
  if (A.step === "spark") return ADSET.hatch;
  if (A.step === "back") return adFact("seated") ? K.throw.at : K.dead.at;
  return FALL.docked ? [-3.3, 1.2, 1.4] : A.step === "where" ? [1.0, 1, 0] : null;
}

// ----- the place opens -----
function adReady(from) {
  if (HANDS.wear === "night") HANDS.wear = "day"; // (opened by itself: you are dressed)
  if (PLACE !== SCENES.place) sceneOpen();
  const A = ADR, K = PLACE.adrift, S = SPACE.ship, H = HELM, over = H.on && !from, kit = PLACE.kit; // prettier-ignore
  Object.assign(A, { on: PLACE, step: "", t: 0, float: 0, vac: false, wear: false, air: 1, cabin: 1, black: 1, blackTo: 1, spin: 0, power: 1, hits: 0, swing: -1, talked: false, foes: [], go: null, goT: 0, open: 0, hide: false, rope: null, from });
  // (a second time through starts clean)
  Object.assign(A, { last: null, marks: null, where: null, homeYaw: undefined, asked: false, catching: 0, powerK: undefined, black_: false, dim: 0, draw: null, filling: false, venting: false, waking: false, raising: false, suiting: false, lowering: false, pull: 0, kick: 0, pin: 0, cutT: undefined, leaving: false, won: false, out: 0, loose: false, fog: 0, hot: 0, stopT: 0 }); // prettier-ignore
  A.v.fill(0);
  A.sentry = { on: false, t: 0, k: 0, at: [...HULK.sentry], yaw: -2.2, v: [0, 0, 0], rest: 0, shot: 0, dead: !!adFact("sentry"), wake: 0 };
  WITH.on = false;
  mateStop();
  if (over) {
    // straight from the fight: same seat, same spot in the dark, same damage
    H.kit = kit;
    H.raid = null;
    H.away = null;
    H.dead = 0;
    for (const s of SPSHOTS) s.on = false;
    PLACE.space.draw = helmDraw;
    helmBreak(FLY.plates - H.plates);
    for (const [s, m] of [[1, "stick"], [-1, "lever"]]) handTouch(s, helmGrip(kit[m], s), 0.01); // prettier-ignore
  } else {
    helmReady(kit);
    if (!from) ((H.plates = fallFact("downed") ? 0 : 4), helmBreak(FLY.plates - H.plates));
  }
  helmTick(1 / 120);
  A.told = {};
  for (const l of K.heads) (Object.assign(l, { reach: 26, power: 13, on: 0 }), (l.wide = Math.tan(0.65)));
  // (the great lamp is so far off that its light falls straight: a lens of its own)
  const l = K.sun, d = l.dir, b = d.map(v => -v), k = Math.hypot(b[0], b[2]), r = [b[2] / k, 0, -b[0] / k], u = [b[1] * r[2], b[2] * r[0] - b[0] * r[2], -b[1] * r[0]]; // prettier-ignore
  l.mat = matMul(matLens((44 * Math.PI) / 180, 1, 48, 122), matView(l.at, r, u, b));
  l.stale = true;
  // the dead runner is no longer one who moves
  const gone = PEOPLE.findIndex(p => p.id === "gone");
  if (gone >= 0) PEOPLE.splice(gone, 1);
  adVisor();
  fallReady();
  if (!from && over && adMan("man")) personSeated(adMan("man"), FALL_SEAT);
  if (from) {
    if (!adFact("fuse")) for (const [f, v] of [["man", "taken"], ["parcel", "gone"], ["fuse", 3], ["pump", 2], ["dead", true]]) adFact(f, v);
    adGo("outside");
  } else if (!QUEST.on || over) {
    if (!over) (helmSit(true), adMan("man") && personSeated(adMan("man"), FALL_SEAT));
    adGo("quiet");
  }
}
// put things where they are at the start of this step, from the facts
function adDress() {
  const A = ADR, K = PLACE.adrift, i = adAt(), man = adMan("man"), lead = adMan("lead"), grab = adMan("grab"), S = SPACE.ship, D = PLACE.doors.hatch; // prettier-ignore
  const fuse = adFact("fuse") || 0;
  if (i >= 2) for (const [k, v] of [["man", "taken"], ["parcel", "gone"], ["how", "hide"]]) if (!adFact(k)) adFact(k, v);
  A.power = i < 1 ? 1 : i === 1 ? 0 : i >= 7 ? 1 : fuse >= 3 ? 0.55 : 0;
  K.red.want = i >= 1 && i < 7 ? 1 : 0;
  const adrift = m => K.floats.some(f => f.m === m); // (what you threw into the air stays there)
  K.burnt.hidden = i < 2 || (fuse >= 1 && !adrift(K.burnt));
  K.fresh.hidden = i < 2 && fuse > 0;
  if (fuse >= 2) matAt(K.fresh, -0.37, 1.46, 1.05);
  K.filter.hidden = i >= 2 && (adFact("pump") || 0) >= 1 && !adrift(K.filter);
  K.dead.hidden = !!adFact("dead") && !adrift(K.dead);
  K.spark.hidden = false;
  if (i >= 6 && adFact("seated")) matAt(K.spark, -5.76, 0.95, 0.05);
  const suit = i >= 3 && i < 7;
  K.suit.hidden = K.helmet.hidden = i >= 3;
  adWear(suit, true);
  A.vac = i === 4 || i === 5;
  A.float = i >= 2 && i < 7 ? 1 : 0;
  if (i >= 2) {
    A.spin = 0;
    if (i !== 2 || A.t === 0 || true) {
      for (const [k, v] of [[0, -900], [1, 240], [2, 700]]) S.at[k] = v; // prettier-ignore
      S.vel.fill(0);
    }
    S.yaw = S.pitch = S.roll = 0;
  }
  PLACE.portals = PLACE.portals.filter(p => p !== K.toHulk);
  if (i >= 2) PLACE.portals.push(K.toHulk);
  D.want = D.open = A.vac ? 1 : 0;
  { const L = PLACE.kit.lock.door; L.want = L.open = i >= 2 && !A.vac && i < 7 ? 1 : 0; L.tick(0); } // (the inner door)
  D.tick(0);
  D.speed = 0;
  for (const p of [lead, grab, adMan("third")]) if (p) p.hidden = true;
  if (man) {
    const here = i < 2 || adFact("man") === "here";
    man.hidden = !here;
    if (here && i >= 2 && !man.sitting) (personPlace(man, -4.75, -0.72, Math.PI / 2), personSeated(man, { x: -4.9, z: -1.25, yaw: Math.PI / 2, h: 0.47 }), (man.lines = ["Air first. Then the rest.", "I'll hold on here. Go."]));
  }
  if (i < 2 || i === 7) for (const f of K.floats) if (i < 2) for (let k = 0; k < 3; k++) ((f.p[k] = f.home[k]), (f.v[k] = 0));
  if (i >= 2 && i < 7 && !A.loose) adLoose(true);
  A.loose = i >= 2 && i < 7;
  if (i === 1) fallBoardBegin();
  if (i >= 2) (HELM.on && ((HELM.k = 1), adRise()), (HELM.plates = Math.min(HELM.plates, 1)), helmBreak(4), (FALL.eclipse = 1));
  if (i === 2 && !fuse && FALL.s < 0 && !FALL.gone) (bodyPlace(-1.5, -1.05, 2.0), (BODY.pitch = 0.1), (BODY.y = -0.55), (FALL.panel = FALL.panelTo = 1));
  if (A.float && (i === 4 || i === 5) && A.from === "outside") (bodyPlace(-3.3, 2.0, Math.PI / 2, -0.35), (A.from = "x"));
  A.rope = A.vac ? adRope() : null;
  for (const r of K.rope) r.hidden = !A.vac;
  if (i >= 3) A.air = Math.max(A.air, 0.75);
  if (i === 4 || i === 5) adOnce("howto", () => hudTell(adKeys("Push off with W, A, S, D. Space takes you up. C stops you.", padSay("The left stick pushes you off. {A} takes you up. {X} takes hold. {B} stops you."), "Left thumb pushes you off. Stop holds you still."), 7)); // prettier-ignore
}
// set a mover down at a spot, upright
function matAt(m, x, y, z, yaw = 0, pitch = 0, roll = 0) {
  spacePose(m.mat, x, y, z, yaw, pitch, roll);
  m.at[0] = x;
  m.at[1] = y;
  m.at[2] = z;
}
// out of the seat, whatever the hour
function adRise() {
  const H = HELM;
  if (!H.on) return;
  H.on = false;
  handFree(1, 0.5);
  handFree(-1, 0.5);
  bodyPlace(0.4, 0.95, Math.PI);
  $("dot").style.visibility = "";
  helmThumbs();
}

// ----- the suit: laid over your own arms and legs, and a helmet round your eyes -----
const AD_CLOTH = { a: [0.5, 0.25, 0.12], b: [0.24, 0.22, 0.24], c: [0.72, 0.56, 0.3], g: [0.4, 0.35, 0.31] };
// a mover that lies round another, a finger thicker, and goes where it goes
function adShell(m, grow, c, rings) {
  let lo = [9, 9, 9], hi = [-9, -9, -9]; // prettier-ignore
  for (const b of m.list) (boxTurn(b), (lo = lo.map((v, i) => Math.min(v, b.lo[i]))), (hi = hi.map((v, i) => Math.max(v, b.hi[i]))));
  if (lo[0] > hi[0]) return null;
  const s = Object.assign(new Mover(m.eye ? "suit:arm" : "suit:body", m.room, [0, 0, 0]), { mat: m.mat, eye: m.eye, hidden: true, mine: m, person: !m.eye }), // prettier-ignore
    l = hi.map((v, i) => v - lo[i]), ax = l.indexOf(Math.max(...l)), g = [grow, grow, grow]; // prettier-ignore
  g[ax] = grow * 0.4;
  // in lengths, each as wide as what lies in it; four slabs crossed and lit as one round thing: a padded sleeve, not a plank
  const n = l[ax] > 0.16 ? 6 : l[ax] > 0.07 ? 3 : 1, [i, j] = [0, 1, 2].filter(v => v !== ax), line = [0, 0, 0, 0, 0, 0]; // prettier-ignore
  for (const k of [i, j]) line[k] = line[k + 3] = (lo[k] + hi[k]) / 2;
  line[ax] = lo[ax] - 0.1;
  line[ax + 3] = hi[ax] + 0.1;
  const slabs = (p0, p1, more, col, o) => {
    const a = [9, 9, 9], b = [-9, -9, -9]; // prettier-ignore
    for (const q of m.list) if (q.hi[ax] > p0 && q.lo[ax] < p1) for (const k of [i, j]) ((a[k] = Math.min(a[k], q.lo[k])), (b[k] = Math.max(b[k], q.hi[k])));
    if (a[i] > b[i]) return;
    for (const [p, q] of [[1, 0.42], [0.88, 0.7], [0.7, 0.88], [0.42, 1]]) { // prettier-ignore
      const c0 = [p0, p0, p0], c1 = [p1, p1, p1]; // prettier-ignore
      for (const [k, w] of [[i, p], [j, q]]) { const mid = (a[k] + b[k]) / 2, h = ((b[k] - a[k]) / 2 + g[k] + more) * w; ((c0[k] = mid - h), (c1[k] = mid + h)); } // prettier-ignore
      s.box(...c0, ...c1, col, { solid: false, rim: 0, round: line, ...o });
    }
  };
  const p = v => lo[ax] - g[ax] + (l[ax] + 2 * g[ax]) * v;
  for (let k = 0; k < n; k++) slabs(p(k / n), p((k + 1) / n), n === 6 && k % 2 ? -0.004 : 0, n === 6 && k % 2 ? c.map(v => v * 0.86) : c, { kind: "cloth" });
  for (const [at, w, col] of rings || []) slabs(lo[ax] + l[ax] * at - w, lo[ax] + l[ax] * at + w, 0.004, col, { wear: 1 });
  return s;
}
// a thick glove over one of the carved hands (08b): the same shape, a little fatter
function adGlove(m, c) {
  const s = Object.assign(new Mover("suit:arm", m.room, [0, 0, 0]), { mat: m.mat, eye: true, hidden: true, mine: m }),
    g = 0.004;
  for (const b of m.list) s.box(...b.a.map(v => v - g), ...b.b.map(v => v + g), c, { solid: false, rim: 0, wear: 0.5, kind: "cloth", round: b.round, bend: b.bend }); // prettier-ignore
  return s;
}
function adVisor() {
  const A = ADR, C = AD_CLOTH, room = PLACE.rooms[0]; // prettier-ignore
  A.over = [];
  for (const s of [-1, 1])
    for (const m of HANDS.arms[s].list) {
      const n = m.name.replace("hand:", "");
      if (m.wear && m.wear !== "day") continue; // (in the suit you wear the thin day clothes: see handsPlace below)
      const q = n.startsWith("up") ? adShell(m, 0.014, C.a, [[0.25, 0.012, C.b]]) : n.startsWith("fore") ? adShell(m, 0.012, C.a, [[0.12, 0.02, C.b], [0.55, 0.01, C.c], [0.94, 0.016, [0.62, 0.6, 0.58]]]) : m.shape ? adGlove(m, C.g) : adShell(m, 0.003, C.g); // prettier-ignore
      if (q) A.over.push(q);
    }
  for (const name in SELF.parts) for (const m of SELF.parts[name]) if (m.wear === "day" && name !== "head" && !name.startsWith("fore")) { const q = adShell(m, name === "chest" ? 0.01 : 0.02, name.startsWith("foot") ? C.b : C.a, name.startsWith("shin") || name.startsWith("thigh") ? [[0.6, 0.02, C.b]] : null); if (q) A.over.push(q); } // prettier-ignore
  // the helmet: its rim at the edge of your sight, and ten small lamps that are your air
  const eye = (f, x = 0, y = 0) => { const m = Object.assign(new Mover("visor:rim", room, [0, 0, 0]), { eye: true, hidden: true, mat: matMove(x, y, 0) }); f((...a) => m.box(...a)); return m; }; // prettier-ignore
  const c = [0.085, 0.08, 0.095], e = [0.15, 0.1, 0.085], z0 = -0.2, z1 = -0.192, q0 = { solid: false, wear: 0.6, rim: 0, kind: "rubber" }; // prettier-ignore
  const V = (A.visor = { top: null, low: null, l: null, r: null, lamps: [], k: 0, all: [] });
  // the lower rim swells round the gauge; the corners are cut in three steps, so the opening is round
  V.low = eye(b => { b(-0.4, -0.06, z0, 0.4, 0, z1, c, q0); b(-0.4, -0.001, z0, 0.4, 0.0012, z1 + 0.002, e, q0); b(-0.056, 0, z0, 0.056, 0.0068, z1, c, q0); b(-0.053, 0.0068, z0, 0.053, 0.0074, z1 + 0.002, e, q0); b(-0.05, 0.0012, z0, 0.05, 0.006, z1 + 0.001, [0.03, 0.03, 0.04], q0); }); // prettier-ignore
  V.top = eye(b => (b(-0.4, 0, z0, 0.4, 0.06, z1, c, q0), b(-0.4, -0.0012, z0, 0.4, 0.001, z1 + 0.002, e, q0))); // prettier-ignore
  for (const [k, s] of [["l", -1], ["r", 1]]) V[k] = eye(b => { b(s > 0 ? 0 : -0.1, -0.2, z0, s > 0 ? 0.1 : 0, 0.2, z1, c, q0); b(-0.0012, -0.2, z0, 0.0012, 0.2, z1 + 0.002, e, q0); }); // prettier-ignore
  V.corner = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy]) => Object.assign(eye(b => { for (const [a, d] of [[0.36, 0.0285], [0.785, 0.0245], [1.21, 0.0285]]) b(d, -0.05, z0, d + 0.05, 0.05, z1, c, { ...q0, turn: [0, 0, Math.atan2(Math.sin(a) * sy, Math.cos(a) * sx)], pivot: [0, 0, 0] }); }), { sx, sy })); // prettier-ignore
  for (let i = 0; i < 10; i++) V.lamps.push(eye(b => b(-0.0037, 0.0022, z1, 0.0037, 0.005, z1 + 0.003, i < 2 ? [1, 0.2, 0.08] : i < 4 ? [1, 0.45, 0.14] : [1, 0.74, 0.36], { glow: 0.16, solid: false, lampless: true }))); // prettier-ignore
  V.all = [V.low, V.top, V.l, V.r, ...V.corner, ...V.lamps];
  PLACE.movers.push(...A.over, ...V.all);
}
// put it on, or off
function adWear(on, now) {
  const A = ADR;
  A.wear = on;
  if (A.visor && now) A.visor.k = on ? 1 : 0;
}
// every frame: the helmet's edges at the edges of the picture, the lamps of your air
function adSuitDraw(cam) {
  const A = ADR, V = A.visor; // prettier-ignore
  for (const s of A.over) ((s.hidden = !A.wear || s.mine.hidden), (s.room = s.mine.room));
  if (!V) return;
  const h = Math.tan(cam.fov / 2) * 0.2, w = (h * innerWidth) / innerHeight, k = smooth(V.k), up = (1 - k) * h * 2.3; // prettier-ignore
  const sway = clamp(A.v[1] * 0.0006 + A.jolt[1] * 0.1, -0.004, 0.004); // prettier-ignore
  const put = (m, x, y) => ((m.hidden = k <= 0), (m.mat[12] = x), (m.mat[13] = y));
  const lo = -h * 0.955, hi = h * 0.972, x = w * 0.972; // prettier-ignore
  put(V.low, 0, lo + up + sway);
  put(V.top, 0, hi + up + sway);
  put(V.l, -x, up + sway);
  put(V.r, x, up + sway);
  for (const m of V.corner) put(m, m.sx * (x - 0.024), (m.sy > 0 ? hi - 0.024 : lo + 0.024) + up + sway);
  const n = Math.ceil(A.air * 10 - 0.02), low = A.air < 0.2 && Math.sin(time * 6) < -0.2; // prettier-ignore
  V.lamps.forEach((m, i) => (put(m, (i - 4.5) * 0.0094, lo + up + sway), (m.hidden = k <= 0 || i >= n || low)));
}

// ----- drifting -----
const AD_LOOK = [0, 0, 0];
// one step of floating: jets the way you look, speed that stays, walls that stop you softly
function adFloat(dt) {
  const A = ADR, b = BODY, v = A.v, S = ADSET, cp = Math.cos(b.pitch), f = [Math.cos(b.yaw) * cp, Math.sin(b.pitch), Math.sin(b.yaw) * cp], r = [-Math.sin(b.yaw), 0, Math.cos(b.yaw)]; // prettier-ignore
  b.old[0] = b.x;
  b.old[1] = b.y;
  b.old[2] = b.z;
  Object.assign(b.was, { low: b.low, step: b.step, pace: b.pace, lift: b.lift, poseT: 0 });
  b.fresh = false;
  b.low = b.pace = b.lift = b.vy = 0;
  b.ground = false;
  const to = INPUT.to, up = KEYS.Space || padHeld(0) ? 1 : 0, stop = INPUT.low || A.stopT > 0; // prettier-ignore
  A.stopT = Math.max(0, A.stopT - dt);
  if (to) {
    // a hand is on its way to something: you draw yourself to it
    const at = ACT ? val(ACT.touch.at) : null, y = at ? clamp((clamp(at[1] + 0.12, 0.75, 2.05) - WALK.eye - b.y) * 4, -1.2, 1.2) : 0, k = 1 - Math.exp(-9 * dt); // prettier-ignore
    v[0] += (to[0] - v[0]) * k;
    v[1] += ((A.vac ? clamp((at ? at[1] + 0.12 - WALK.eye - b.y : 0) * 4, -1.2, 1.2) : y) - v[1]) * k;
    v[2] += (to[1] - v[2]) * k;
  } else {
    const n = Math.max(1, len2(INPUT.f, INPUT.s)), go = Math.abs(INPUT.f) + Math.abs(INPUT.s) + up > 0.1, a = (S.push * (A.vac ? 1 : 0.8)) / n; // prettier-ignore
    const most = A.vac ? S.most : 1.5;
    for (let i = 0; i < 3; i++) {
      const w = (f[i] * INPUT.f + r[i] * INPUT.s) * a + (i === 1 ? up * a : 0);
      // (what you push against your way counts more: it is easy to turn a drift round)
      const back = v[i] * w < 0 ? 1.8 : 1;
      v[i] += w * back * dt;
      v[i] *= Math.exp(-(stop ? S.stop : go ? 0.12 : A.vac ? S.glide : 0.75) * dt);
    }
    const l = len3(v[0], v[1], v[2]);
    if (l > most) for (let i = 0; i < 3; i++) v[i] *= 1 - (1 - most / l) * Math.min(1, 6 * dt);
    if (A.vac && (go || (stop && l > 0.15))) A.jetT += dt;
    else A.jetT = 0;
  }
  b.x += v[0] * dt;
  b.y += v[1] * dt;
  b.z += v[2] * dt;
  // the line: it gives a little, then it holds you
  if (A.vac && A.rope) {
    const H = S.hatch, dx = b.x - H[0], dy = b.y + 1.2 - H[1], dz = b.z - H[2], l = len3(dx, dy, dz); // prettier-ignore
    if (l > S.line) {
      const k = (l - S.line) * 2.5 * dt;
      v[0] -= (dx / l) * k;
      v[1] -= (dy / l) * k;
      v[2] -= (dz / l) * k;
      const out = (v[0] * dx + v[1] * dy + v[2] * dz) / l;
      if (out > 0) for (const [i, d] of [[0, dx], [1, dy], [2, dz]]) v[i] -= (d / l) * out * Math.min(1, 5 * dt); // prettier-ignore
      adOnce("line", () => (adSuitSfx("adknock", 0.5), hudTell("That is all the line there is.", 2.6)));
    } else if (l < S.line - 3) A.told.line = false;
  }
  adClear();
  b.vx = v[0];
  b.vz = v[2];
}
// a ball round your chest, pushed out of everything solid
function adClear() {
  const A = ADR, b = BODY, v = A.v, R = ADSET.r; // prettier-ignore
  for (let k = 0; k < 4; k++) {
    let deep = 1e-4, nx = 0, ny = 0, nz = 0; // prettier-ignore
    for (let h = 0; h < 2; h++) {
      const y = b.y + WALK.eye - (h ? 0.5 : 0.08);
      for (const s of solidNear(b.x, b.z, 0.7)) {
        if (s[4] < y - R || s[1] > y + R) continue;
        const dx = b.x - clamp(b.x, s[0], s[3]), dy = y - clamp(y, s[1], s[4]), dz = b.z - clamp(b.z, s[2], s[5]), d = len3(dx, dy, dz); // prettier-ignore
        if (R - d <= deep) continue;
        if (d > 1e-5) ((deep = R - d), (nx = dx / d), (ny = dy / d), (nz = dz / d));
        else {
          const e = [b.x - s[0], s[3] - b.x, y - s[1], s[4] - y, b.z - s[2], s[5] - b.z], m = Math.min(...e), i = e.indexOf(m); // prettier-ignore
          deep = m + R;
          nx = i === 0 ? -1 : i === 1 ? 1 : 0;
          ny = i === 2 ? -1 : i === 3 ? 1 : 0;
          nz = i === 4 ? -1 : i === 5 ? 1 : 0;
        }
      }
    }
    if (!nx && !ny && !nz) return;
    b.x += nx * deep;
    b.y += ny * deep;
    b.z += nz * deep;
    const into = v[0] * nx + v[1] * ny + v[2] * nz;
    if (into < 0) {
      const j = -into * 1.22;
      v[0] += nx * j;
      v[1] += ny * j;
      v[2] += nz * j;
      if (into < -0.7 && time - A.lastBump > 0.35) {
        A.lastBump = time;
        const h = clamp(-into / 4, 0.1, 1);
        A.wear ? adSuitSfx("adknock", h) : sfx("stepSoft", null, h);
        A.joltV[0] += nx * h * 0.7;
        A.joltV[1] += ny * h * 0.7 - 0.1;
        A.joltV[2] += nz * h * 0.7;
        A.hand = [b.x - nx * 0.4, b.y + 1.35 - ny * 0.4, b.z - nz * 0.4, nx, ny, nz, 0.5];
      }
    }
  }
}
// your body stands or floats; your eyes; your legs trailing after you
{
  const step = bodyStep, cam = bodyCam, self = selfPlace, clear = bodyStep; // prettier-ignore
  bodyStep = dt => (adHere() && ADR.float && !BODY.pose ? adFloat(dt) : step(dt));
  bodyCam = t => {
    const C = cam(t);
    if (!adHere()) return C;
    const A = ADR, e = C.eye, k = SET.steady ? 0.3 : 1; // prettier-ignore
    if (A.float && !BODY.pose) {
      const s = BODY.fresh ? 1 : t;
      e[1] = lerp(BODY.old[1], BODY.y, s) + WALK.eye + Math.sin(time * 0.9) * 0.006;
      C.roll = (A.lean + Math.sin(time * 0.43) * 0.008) * k * (SET.bob ?? 1);
    }
    for (let i = 0; i < 3; i++) e[i] += A.jolt[i] * k;
    C.fade = Math.min(C.fade, A.black);
    return C;
  };
  selfPlace = c => (adHere() && ADR.float && !BODY.pose ? adSelf(c) : self(c));
}
// without weight: hips behind and under your eyes, knees a little bent, boots trailing the way you came from
function adSelf(cam) {
  if (!SELF.all) return;
  if (SELF.among !== PLACE.movers) {
    if (!PLACE.movers.includes(SELF.all[0])) PLACE.movers.push(...SELF.all);
    SELF.among = PLACE.movers;
  }
  SELF.on = true;
  const A = ADR, e = cam.eye, room = roomAt(e[0], e[1], e[2]) || PLACE.rooms[0], y = BODY.yaw, c = Math.cos(y), q = Math.sin(y); // prettier-ignore
  const T = (A.trail ||= [0, 0, 0]), dt = clamp(time - (A.trailT || time), 0, 0.1); // prettier-ignore
  A.trailT = time;
  for (let i = 0; i < 3; i++) T[i] += (A.v[i] * 0.16 - T[i]) * (1 - Math.exp(-2.2 * dt));
  const hx = e[0] - c * 0.2 - T[0] * 0.5, hy = e[1] - 0.78 - T[1] * 0.3, hz = e[2] - q * 0.2 - T[2] * 0.5; // prettier-ignore
  selfPut("hips", hx, hy, hz, e[0] - hx - c * 0.12, 0.7, e[2] - hz - q * 0.12, c, 0, q, room);
  selfPut("chest", hx, hy + 0.03, hz, e[0] - c * 0.16 - hx, e[1] - 0.22 - hy, e[2] - q * 0.16 - hz, c, 0, q, room);
  selfPut("head", e[0], e[1], e[2], 0, 1, 0, c, 0, q, room);
  for (let s = -1; s < 2; s += 2) {
    const o = 0.1 * s, w = Math.sin(time * 0.7 + s) * 0.05, x = hx - q * o, z = hz + c * o; // prettier-ignore
    selfLeg(s, x, hy, z, x - c * (0.2 - w * s) - T[0] * 1.4, hy - 0.74 + w - T[1], z - q * (0.2 - w * s) - T[2] * 1.4, c, 0.2, q, c, q, 0.5, room);
  }
}

// ----- the line you hang on: a soft rope of points -----
function adRope() {
  const n = PLACE.adrift.rope.length + 1, H = ADSET.hatch, p = []; // prettier-ignore
  for (let i = 0; i < n; i++) p.push(lerp(-2.28, BODY.x, i / (n - 1)), lerp(0.26, BODY.y + 0.9, i / (n - 1)), lerp(2.75, BODY.z, i / (n - 1)));
  return { n, p: Float64Array.from(p), o: Float64Array.from(p), len: 2 };
}
function adRopeTick(dt) {
  const A = ADR, R = A.rope, K = PLACE.adrift; // prettier-ignore
  if (!R) return;
  const { p, o, n } = R, c = Math.cos(BODY.yaw), q = Math.sin(BODY.yaw), end = (n - 1) * 3; // prettier-ignore
  const ex = BODY.x - c * 0.1 + q * 0.16, ey = BODY.y + 0.84, ez = BODY.z - q * 0.1 - c * 0.16, far = len3(ex + 2.28, ey - 0.26, ez - 2.75); // prettier-ignore
  R.len += (clamp(far * 1.12 + 0.7, 1.5, ADSET.line + 2) - R.len) * Math.min(1, dt * 2.5);
  const rest = Math.max(R.len, far) / (n - 1), k = Math.exp(-0.5 * dt); // prettier-ignore
  for (let i = 3; i < end; i++) { const v = (p[i] - o[i]) * k; o[i] = p[i]; p[i] += v; } // prettier-ignore
  p[0] = -2.28;
  p[1] = 0.26;
  p[2] = 2.75;
  p[end] = ex;
  p[end + 1] = ey;
  p[end + 2] = ez;
  for (let j = 0; j < 14; j++)
    for (let i = 0; i < end; i += 3) {
      const dx = p[i + 3] - p[i], dy = p[i + 4] - p[i + 1], dz = p[i + 5] - p[i + 2], l = len3(dx, dy, dz) || 1e-6, a = i === 0 ? 0 : i + 3 === end ? 1 : 0.5, g = (l - rest) / l; // prettier-ignore
      p[i] += dx * g * a;
      p[i + 1] += dy * g * a;
      p[i + 2] += dz * g * a;
      p[i + 3] -= dx * g * (1 - a) * (i + 3 === end ? 0 : 1);
      p[i + 4] -= dy * g * (1 - a) * (i + 3 === end ? 0 : 1);
      p[i + 5] -= dz * g * (1 - a) * (i + 3 === end ? 0 : 1);
    }
  K.rope.forEach((m, i) => {
    const a = i * 3, dx = p[a + 3] - p[a], dy = p[a + 4] - p[a + 1], dz = p[a + 5] - p[a + 2], l = len3(dx, dy, dz) || 1e-6, z = (p[a + 2] + p[a + 5]) / 2; // prettier-ignore
    spacePose(m.mat, (p[a] + p[a + 3]) / 2, (p[a + 1] + p[a + 4]) / 2, z, Math.atan2(dz, dx), Math.asin(clamp(dy / l, -1, 1)), 0);
    for (let j = 0; j < 3; j++) m.mat[j] *= l * 1.02;
    m.room = z > 14 ? K.hulk : K.out;
  });
}

// ----- things without weight -----
const AD_IN = [[-6.0, 0.06, -1.95, -0.4, 2.2, 1.9]];
function adLoose(on) {
  for (const [i, f] of PLACE.adrift.floats.entries()) {
    f.down = !on;
    if (!on) continue;
    for (let k = 0; k < 3; k++) ((f.v[k] = (hash(i * 5 + k) - 0.5) * 0.16 + (k === 1 ? 0.09 : 0)), (f.w[k] = (hash(i * 9 + k) - 0.5) * 0.9));
    // (you wake after hours: they are all over the hold already)
    f.p[1] = clamp(f.p[1] + 0.35 + 1.3 * hash(i * 3.3), 0.2, 2.1);
    f.p[2] = clamp(f.p[2] * 0.6 + (hash(i * 7.1) - 0.5) * 1.6, -1.7, 1.7);
    f.p[0] = clamp(f.p[0] + (hash(i * 4.9) - 0.5) * 1.5, -5.8, -0.6);
  }
}
function adFloats(dt, now) {
  const A = ADR, L = PLACE.adrift.floats, [B] = AD_IN; // prettier-ignore
  if (adAt() < 2 && !now) {
    for (const f of L) matAt(f.m, f.p[0], f.p[1], f.p[2], f.a[0]);
    return;
  }
  A.fi = ((A.fi || 0) + 1) % L.length;
  const pull = A.pull || 0; // (the open hatch draws them)
  for (let i = 0; i < L.length; i++) {
    const f = L[i], p = f.p, v = f.v; // prettier-ignore
    if (f.held) continue;
    if (f.down) {
      if (f.rest) continue;
      v[1] -= 9 * dt;
    } else if (pull) for (const [k, t] of [[0, -3.3], [1, 1.1], [2, 2.6]]) v[k] += (t - p[k]) * 0.25 * pull * dt;
    for (let k = 0; k < 3; k++) {
      p[k] += v[k] * dt;
      f.a[k] += f.w[k] * dt;
      const lo = B[k] + f.r, hi = B[k + 3] - f.r;
      if (p[k] < lo || p[k] > hi) {
        const hit = Math.abs(v[k]);
        p[k] = clamp(p[k], lo, hi);
        v[k] *= f.down ? -0.25 : -0.7;
        if (f.down && k === 1 && p[1] <= lo + 0.001) adLand(f, hit);
      }
    }
    // your body pushes them away
    const dx = p[0] - BODY.x, dy = p[1] - BODY.y - 1.3, dz = p[2] - BODY.z, d = len3(dx, dy, dz), R = f.r + 0.36; // prettier-ignore
    if (d < R && d > 1e-3 && !f.down) {
      const k = (R - d) / d;
      p[0] += dx * k;
      p[1] += dy * k;
      p[2] += dz * k;
      const s = Math.max(0, (A.v[0] * dx + A.v[1] * dy + A.v[2] * dz) / d - (v[0] * dx + v[1] * dy + v[2] * dz) / d);
      ((v[0] += (dx / d) * s), (v[1] += (dy / d) * s), (v[2] += (dz / d) * s));
      if (s > 0.25 && !A.vac) sfx("stepSoft", p, 0.3);
    }
    // the furniture (one thing a frame, or all while they fall)
    if (i === A.fi || f.down)
      for (const s of solidNear(p[0], p[2], f.r + 0.05)) {
        const x = p[0] - clamp(p[0], s[0], s[3]), y = p[1] - clamp(p[1], s[1], s[4]), z = p[2] - clamp(p[2], s[2], s[5]), l = len3(x, y, z); // prettier-ignore
        if (l >= f.r) continue;
        if (l < 1e-4) {
          p[1] = s[4] + f.r;
          if (f.down) adLand(f, Math.abs(v[1]));
          continue;
        }
        const g = (f.r - l) / l, into = (v[0] * x + v[1] * y + v[2] * z) / l; // prettier-ignore
        p[0] += x * g;
        p[1] += y * g;
        p[2] += z * g;
        if (f.down && y / l > 0.7) adLand(f, Math.abs(v[1]));
        else if (into < 0) ((v[0] -= (x / l) * into * 1.5), (v[1] -= (y / l) * into * 1.5), (v[2] -= (z / l) * into * 1.5));
      }
    matAt(f.m, p[0], p[1], p[2], f.a[0], f.a[1], f.a[2]);
  }
}
// a thing lands: it lies flat and still
function adLand(f, hit) {
  if (hit > 0.8) sfx(f.r > 0.1 ? "land" : "rattle", f.p, clamp(hit * 0.12, 0.05, 0.6));
  f.v[1] = hit > 1.2 ? hit * 0.22 : 0;
  f.v[0] *= 0.4;
  f.v[2] *= 0.4;
  f.w.fill(0);
  f.a[1] = f.a[2] = 0;
  if (!f.v[1]) f.rest = true;
}

// ----- sounds: in the cabin as anywhere; in the suit only your own -----
Object.assign(SFX, {
  adbreath: (k, v) => (k.nz(1.0, 420, 1250, 0.2, "bandpass", 0.9, 0, 0.45), k.nz(1.15, 900, 300, 0.16, "bandpass", 0.8, 1.15, 0.2)),
  adheart: k => (k.tone("sine", 62, 40, 0.13, 0.6), k.tone("sine", 54, 36, 0.15, 0.42, 0.2)),
  adknock: k => (k.tone("sine", 96, 44, 0.24, 0.8), k.nz(0.09, 420, 110, 0.45), k.tone("triangle", 171, 160, 0.3, 0.07)),
  adhiss: k => (k.nz(2.6, 5200, 1100, 0.32, "bandpass", 0.7, 0, 0.1), k.nz(2.2, 900, 200, 0.2, "lowpass", 0.7, 0.1, 0.2)),
  adfill: k => (k.nz(2.8, 700, 4200, 0.24, "bandpass", 0.7, 0, 1.2), k.tone("sine", 60, 92, 2.6, 0.1, 0, 1)),
  adhook: k => (k.tone("sine", 74, 24, 1.1, 1), k.nz(0.3, 3000, 160, 0.8), k.tone("triangle", 233, 224, 1.6, 0.2), k.tone("triangle", 617, 602, 0.9, 0.09), k.nz(0.9, 2600, 500, 0.24, "bandpass", 1.4, 0.18, 0.1)),
  adtear: k => (k.tone("sawtooth", 150, 38, 1.3, 0.18, 0, 0.1, 700), k.nz(1.2, 1900, 200, 0.5, "bandpass", 0.8, 0, 0.05), k.tone("sine", 60, 26, 1.4, 0.7)),
  adcatch: k => { for (const [at, v] of [[0, 0.5], [0.5, 0.6], [1.0, 1]]) (k.tone("sawtooth", 34, 60 + 20 * v, 0.42 + v * 0.8, 0.2 * v, at, 0.06, 320), k.nz(0.3, 700, 120, 0.3 * v, "lowpass", 0.7, at)); k.tone("sine", 41, 62, 2.6, 0.5, 1.1, 0.7); }, // prettier-ignore
  adjet: k => k.nz(0.32, 1500, 700, 0.1, "bandpass", 0.7, 0, 0.05),
  adzap: k => (k.tone("sawtooth", 330, 70, 0.4, 0.2, 0, 0.005, 1200), k.nz(0.3, 2600, 300, 0.4, "bandpass", 1)),
  adhum: k => (k.tone("sine", 88, 210, 1.25, 0.22, 0, 0.6), k.tone("triangle", 176, 420, 1.25, 0.05, 0, 0.7)),
  adgrunt: k => (k.nz(0.14, 700, 260, 0.4, "bandpass", 1.2, 0, 0.02), k.tone("sawtooth", 150, 92, 0.16, 0.12, 0, 0.02, 700)),
}); // prettier-ignore
SFX_TRIM.adhook = 0.5;
{
  const out = sfx;
  sfx = (name, at = null, vol = 1, o = {}) => {
    if (adHere() && ADR.vac && at && !o.graph) return; // (nothing carries a sound out there)
    return out(name, at, vol, o);
  };
}
// a sound inside your suit: past the wall that shuts the world out
function adSuitSfx(name, vol = 1) {
  const g = SOUND.g;
  if (!g || !SFX[name]) return;
  if (!g.suit) {
    g.suit = g.C.createGain();
    g.suit.connect(g.limit);
  }
  g.suit.gain.value = SOUND.vol;
  SFX[name](soundKit(g, g.suit, clamp(vol, 0, 1), g.C.currentTime + 0.005), vol);
}
// shut the world's sound out, or let it in again
function adMuffle(on) {
  const g = SOUND.g;
  if (!g) return;
  if (!g.wall) {
    g.wall = g.C.createBiquadFilter();
    g.wall.type = "lowpass";
    g.wall.frequency.value = 20000;
    g.wallGain = g.C.createGain();
    g.master.disconnect();
    g.master.connect(g.wall).connect(g.wallGain).connect(g.limit);
  }
  if (g.wasOn === on) return;
  g.wasOn = on;
  const t = g.C.currentTime;
  g.wall.frequency.setTargetAtTime(on === 2 ? 110 : on ? 1500 : 20000, t, 0.5);
  g.wallGain.gain.setTargetAtTime(on === 2 ? 0.25 : on ? 0.7 : 1, t, 0.5);
}

// ----- what you can take hold of -----
const adHas = m => !!HANDS.hold && HANDS.hold.mover === m;
// take a thing in your right hand and keep it: it rides low at your side of the view
function adTake(m) {
  handsGrab(1, m);
  sfx("pickup", null, 0.8);
  if (ADR.vac) adSuitSfx("adknock", 0.25);
}
// a hand that carries something is held up in front of you
function adCarry() {
  const h = HANDS.arms[1], A = ADR; // prettier-ignore
  if (!HANDS.hold || HANDS.hold.s !== 1 || (ACT && ACT.s === 1) || A.swing >= 0) return;
  if (h.goal && h.speed > 0) return;
  handTouch(1, { form: "fist", at: () => { const c = Math.cos(USE_CAM.yaw), q = Math.sin(USE_CAM.yaw), p = USE_CAM.pitch, a = 0.42 + p * 0.1, r = 0.2; return [USE_CAM.eye[0] + c * a - q * r, USE_CAM.eye[1] - 0.27 + p * 0.3, USE_CAM.eye[2] + q * a + c * r]; }, n: [0, 1, 0], still: [0.75, -0.35, 0.25] }, 0.35); // prettier-ignore
}
// what is in your hand slides into its place there, and turns straight on the way
function adPut(m, from, x, y, z) {
  HANDS.hold = null;
  matAt(m, x, y, z);
  ADR.put = { m, from, to: [...m.mat], t: 0 };
}
// the way there, every frame
function adPutTick(dt) {
  const P = ADR.put;
  if (!P) return;
  const k = smooth(clamp((P.t += dt / 0.22), 0, 1)), M = P.m.mat; // prettier-ignore
  for (let i = 0; i < 16; i++) M[i] = lerp(P.from[i], P.to[i], k);
  for (let j = 0; j < 12; j += 4) {
    const l = len3(M[j], M[j + 1], M[j + 2]) || 1;
    for (let i = j; i < j + 3; i++) M[i] /= l;
  }
  for (let i = 0; i < 3; i++) P.m.at[i] = M[12 + i];
  if (P.t >= 1) ADR.put = null;
}
const adDrop = () => ((HANDS.hold = null), handFree(1, 0.4));
// the rows of what you can do here (PLACE.uses); each says itself when it is there
function adUses(K, hatch) {
  const A = ADR, at = m => () => m.at, step = (...ids) => () => ids.includes(A.step), fuse = () => adFact("fuse") || 0, pump = () => adFact("pump") || 0; // prettier-ignore
  const row = (m, on, say, go, touch = {}, o = {}) => ({ at: typeof m === "function" || Array.isArray(m) ? m : at(m), near: 2.0, off: () => !adHere() || !on(), say: () => val(say), go, touch: () => ({ at: typeof m === "function" || Array.isArray(m) ? m : at(m), n: [-1, 0, 0], form: "take", hold: 0.3, ...val(touch) }), ...o }); // prettier-ignore
  const person = id => ({ at: () => { const p = adMan(id); return p ? p.head() : [0, -50, 0]; } }); // prettier-ignore
  const throwAway = (f, p) => { // (into the air: it stays there)
    PLACE.adrift.floats.push({ name: "burnt", m: f, r: 0.1, p: [...p], home: [...p], v: [-0.35, 0.12, -0.2], a: [0, 0, 0], w: [0.8, 0.5, 0.3] });
  };
  return [
    { ...person("man"), near: 2.2, off: () => !adHere() || !(adAt() >= 2) || adMan("man").hidden, say: () => (A.vac ? "" : "Talk"), go: () => { const m = adMan("man"), L = m.lines; say(m, L[(m.nth = (m.nth || 0) + 1) % L.length], 2.4); } }, // prettier-ignore
    // light: the burnt cell out, a good one in, the switch
    row(K.burnt, () => A.step === "dark" && fuse() === 0, "Pull out the burnt cell", () => { adTake(K.burnt); K.puff = 1; sfx("spark", K.burnt.at, 0.6); worldAfter(0.7, () => { const p = [...K.burnt.at]; adDrop(); throwAway(K.burnt, p); adFact("fuse", 1); hudTell("Burnt through. There is a good one somewhere in here.", 3); }); }, { s: 1 }), // prettier-ignore
    row(K.fresh, () => A.step === "dark" && fuse() === 1 && !adHas(K.fresh), "Take the cell", () => ((K.freshFree = false), adTake(K.fresh)), () => ({ n: [0, 1, 0], s: 1 })),
    row([-0.35, 1.46, 1.05], () => A.step === "dark" && fuse() === 1 && adHas(K.fresh), "Put the cell in", () => { const was = [...K.fresh.mat]; adFact("fuse", 2); adPut(K.fresh, was, -0.37, 1.46, 1.05); sfx("locked", K.fresh.at, 0.9); }, { s: 1 }, { near: 1.8 }), // prettier-ignore
    row(() => [-0.38, 1.5, 1.34], () => A.step === "dark" && fuse() === 2, "Throw the switch", () => { adFact("fuse", 3); K.leverTo = 1; sfx("switch", K.lever.at, 1); sfx("adcatch", [-3, 1, 0], 0.25); hudTell("Light. Now the air.", 2.4); adKeep(); }, { form: "fist", hold: 0.35, s: 1 }), // prettier-ignore
    // air: the filter that choked it, then the crank, three turns
    row(K.filter, () => A.step === "dark" && fuse() === 3 && pump() === 0, "Tear out the burnt filter", () => { adTake(K.filter); sfx("cloth", K.filter.at, 1); worldAfter(0.6, () => { const p = [...K.filter.at]; adDrop(); throwAway(K.filter, p); adFact("pump", 1); }); }, { n: [0, 0, -1], s: 1 }), // prettier-ignore
    row(() => [-4.28, 1.24, 1.72], () => A.step === "dark" && pump() === 1, () => (K.turning ? "" : "Turn the crank"), () => { K.turns = (K.turns || 0) + 1; K.turning = 1; sfx("lift", K.crank.at, 0.25); sfx("rattle", K.crank.at, 0.4); if (K.turns >= (isFrom("tinker") ? 1 : 3)) { adFact("pump", 2); sfx("adfill", K.crank.at, 1); hudTell(isFrom("tinker") ? "You know this pump. One turn is enough. She breathes." : "She breathes. Now the drive, in the stern.", 3.2); adKeep(); } }, { n: [0, 0, -1], form: "hook", hold: 0.75, s: 1 }), // prettier-ignore
    // the drive: its spark is dead
    row(K.dead, () => A.step === "dark" && pump() === 2 && !adFact("dead"), "Pull the spark out of the drive", () => { adTake(K.dead); sfx("locked", K.dead.at, 1); worldAfter(1.5, () => { const p = [...K.dead.at]; adDrop(); throwAway(K.dead, p); adFact("dead", true); hudTell("Black right through. They made sure. There is a wreck beside us: look for one there.", 5); hudLine("Put on the suit: it hangs by the way to the helm"); adKeep(); }); }, { n: [1, 0, 0], s: 1 }), // prettier-ignore
    row(() => [-0.48, 1.3, -1.11], () => A.step === "dark" && !!adFact("dead") && !A.suiting, "Put on the suit", () => adSuitUp(K), { hold: 0.9, form: "take", s: 1 }),
    // out: the lock, js/39b-fall.js
    { at: () => { const p = BODY.pitch + (BODY.pitch > 0 ? -0.33 : 0.33), c = Math.cos(p); return [BODY.x + Math.cos(BODY.yaw) * c, BODY.y + WALK.eye + Math.sin(p), BODY.z + Math.sin(BODY.yaw) * c]; }, near: 1.5, off: () => !adHere() || !A.vac || !adEdge() || A.kick > 0, say: () => "Kick off", go: adKick }, // prettier-ignore
    // the wreck
    row(K.spark, () => A.step === "outside" && !adHas(K.spark), "Take the spark", () => { adTake(K.spark); K.glow.want = 0; A.sentry.wake = A.sentry.dead ? 0 : isFrom("thief") ? 9 : 1.4; adGo("spark"); if (isFrom("thief") && !A.sentry.dead) hudTell("Quick and soft. Something up there has not noticed yet.", 3); }, { n: [1, 0, 0], s: 1 }), // prettier-ignore
    row(K.bottle, () => A.vac && !adFact("bottle"), "Take their air", () => { adFact("bottle", true); K.bottle.hidden = true; A.air = 1; adSuitSfx("adfill", 0.7); hudTell("Full again.", 2); }, { n: [0, 1, 0] }), // prettier-ignore
    { ...row(K.tin, () => A.vac && !adFact("tin"), "Take their tin", () => { adFact("tin", "taken"); K.tin.hidden = true; adSuitSfx("pickup", 0.5); hudTell("A picture of three people, and a berth number: 12. Somebody may still wait there.", 5); }, { n: [0, 1, 0] }), say2: () => (isFrom("choir") ? "Say the old words" : "Leave it with them"), touch2: () => ({ at: K.tin.at, n: [0, 1, 0], form: "flat", hold: 0.8 }), go2: () => { adFact("tin", "left"); hudTell(isFrom("choir") ? "Long the drift, and short the light. You still know all of it." : "You close their hand round it.", 4); } }, // prettier-ignore
    row(() => K.sentry.at, () => A.vac && A.sentry.on && !A.sentry.dead && (A.sentry.rest > 0 || isFrom("tinker") || adBehind()), "Pull its cell", () => { const S = A.sentry; S.dead = true; adFact("sentry", true); adSuitSfx("adzap", 0.7); S.v = [Math.cos(BODY.yaw) * 0.3, 0.1, Math.sin(BODY.yaw) * 0.3]; hudTell("It lets go of itself, and drifts.", 2.4); }, { n: [0, 1, 0], hold: 0.35 }), // prettier-ignore
    // home
    row(() => (BODY.z < 2.3 ? [-2.72, 1.1, 1.75] : [-2.3, 1.05, 2.8]), () => A.step === "spark" && !A.filling && len3(BODY.x + 3.3, BODY.y + 0.5, BODY.z - 2) < 2.6, "Pull yourself in and shut the hatch", () => adFill(K, hatch), () => ({ n: BODY.z < 2.3 ? [-1, 0, 0] : [0, 0, 1], form: "hook", hold: 0.6, s: -1 }), { near: 2.6 }), // prettier-ignore
    row([-5.76, 0.95, 0.05], () => A.step === "back" && !adFact("seated"), "Put the spark in", () => { handFree(1); const was = [...K.spark.mat]; adFact("seated", true); adPut(K.spark, was, -5.76, 0.95, 0.05); sfx("locked", K.spark.at, 1); sfx("spark", K.spark.at, 0.8); }, { n: [1, 0, 0], s: 1 }), // prettier-ignore
    row(() => [-5.78, 1.55, 0.05], () => A.step === "back" && !!adFact("seated") && !A.waking, "Throw the switch", () => adWake(K), { n: [1, 0, 0], form: "fist", hold: 0.4, s: 1 }), // prettier-ignore
  ];
}
// save now, if there is a story to save (in the middle of a step)
const adKeep = () => QUEST.on && saveNow();
const adEdge = () => len3(ADR.v[0], ADR.v[1], ADR.v[2]) < 0.8 && adNear(1.0);
// is there anything solid within reach to kick against, and nothing before you
function adNear(R) {
  const y = BODY.y + 1.1;
  for (const s of solidNear(BODY.x, BODY.z, R)) if (len3(BODY.x - clamp(BODY.x, s[0], s[3]), y - clamp(y, s[1], s[4]), BODY.z - clamp(BODY.z, s[2], s[5])) < R) return useRay(USE_CAM.eye, [Math.cos(BODY.yaw) * Math.cos(BODY.pitch), Math.sin(BODY.pitch), Math.sin(BODY.yaw) * Math.cos(BODY.pitch)], 2.4) > 2.3; // prettier-ignore
  return false;
}
function adKick() {
  const A = ADR, c = Math.cos(BODY.pitch); // prettier-ignore
  const f = [Math.cos(BODY.yaw) * c, Math.sin(BODY.pitch), Math.sin(BODY.yaw) * c];
  for (let i = 0; i < 3; i++) ((A.v[i] = A.v[i] * 0.2 + f[i] * 3.6), (A.joltV[i] -= f[i] * 0.5));
  A.kick = 1.2;
  adSuitSfx("adknock", 0.7);
}
const adBehind = () => { const S = ADR.sentry, a = Math.atan2(BODY.z - S.at[2], BODY.x - S.at[0]); return Math.abs(turnTo(S.yaw, a)) > 1.7; }; // prettier-ignore
// into the suit: arms, then the helmet comes down over your eyes
function adSuitUp(K) {
  const A = ADR;
  A.suiting = true;
  sfx("cloth", null, 1);
  handsGrab(1, K.suit, true);
  A.dim = 1;
  worldAfter(0.7, () => ((HANDS.hold = null), (K.suit.hidden = true), handFree(1), sfx("cloth", null, 1), adWear(true)));
  worldAfter(1.2, () => adCuff());
  worldAfter(2.6, () => ((K.helmet.hidden = true), (A.lowering = true), sfx("locker", null, 0.5)));
  worldAfter(3.9, () => (sfx("adknock", null, 0.5), adMuffle(1), adSuitSfx("adfill", 0.4)));
  worldAfter(4.6, () => ((A.suiting = false), (A.lowering = false), (A.air = adFact("gift") ? 1 : 0.9), adGo("suited"), adFact("gift") && hudTell("Their bottle, by the hatch. They kept their word. Your tank is full.", 4)));
}
// one hand pulls the other's cuff tight
function adCuff() {
  const view = (f, r, u) => { const c = Math.cos(USE_CAM.yaw), q = Math.sin(USE_CAM.yaw); return [USE_CAM.eye[0] + c * f - q * r, USE_CAM.eye[1] + u, USE_CAM.eye[2] + q * f + c * r]; }; // prettier-ignore
  handTouch(-1, { at: () => view(0.55, -0.07, -0.2), n: [0, 1, 0], form: "loose", still: [0.86, 0.5, 0.1] }, 0.4);
  handTouch(1, { at: () => view(0.45, 0.02, -0.17), n: [0, 1, 0], form: "loose", still: [0.4, -0.9, -0.1] }, 0.6);
  worldAfter(1.1, () => (handFree(1, 0.4), handFree(-1, 0.4), sfx("locker", null, 0.3)));
}
// the valve: the air goes, the hatch lets go
function adVent(K, hatch) {
  const A = ADR;
  A.venting = true;
  K.valveTo = 3;
  sfx("adhiss", hatch.at, 1);
  PLACE.kit.lock.frost.hidden = false;
  worldAfter(2.6, () => ((hatch.want = 1), sfx("doorOpen", hatch.at, 0.5), adMuffle(2)));
  worldAfter(3.6, () => ((A.venting = false), (A.pull = 0), adGo("outside")));
}
// back in: the hatch shuts, the air comes up, the world has sound again
function adFill(K, hatch) {
  const A = ADR;
  A.filling = true;
  A.v.fill(0);
  A.draw = [-3.3, 0.02, 1.5];
  FALL.warn = 8;
  let tries = 0;
  // (the hatch waits until your boots are in, or it would shut on you)
  const shut = () => {
    if (BODY.z > 1.95 && tries++ < 16) return worldAfter(0.25, shut);
    hatch.want = 0;
    adSuitSfx("adknock", 0.6);
    worldAfter(1.5, () => ((A.vac = false), (K.valveTo = 0), adMuffle(1), sfx("adfill", hatch.at, 1)));
    worldAfter(4, full);
  };
  const full = () => ((A.filling = false), (A.draw = null), (A.cabin = 1), (PLACE.kit.lock.door.rate = 0.62), adGo("back"), (PLACE.kit.lock.frost.hidden = false));
  shut();
}
// the drive catches: lamps one after another, and all that floats comes down
function adWake(K) {
  const A = ADR;
  A.waking = true;
  K.throwTo = 1;
  sfx("switch", K.throw.at, 1);
  sfx("adcatch", [-6, 1, 0.6], 1);
  A.joltV[0] += 0.25;
  worldAfter(0.5, () => (A.joltV[0] += 0.35));
  worldAfter(1.1, () => ((A.joltV[0] += 0.7), (A.catching = 0.001)));
  worldAfter(2.3, () => {
    A.loose = false;
    adLoose(false);
    // your own weight as well: you land on your feet
    A.float = 0;
    BODY.vy = Math.min(A.v[1], 0);
    BODY.ground = false;
    BODY.fresh = true;
    BODY.vx = BODY.vz = 0;
    worldAfter(0.45, () => (sfx("land", null, 1), (A.joltV[1] -= 0.8)));
  });
  worldAfter(3.8, () => ((A.raising = true), sfx("locker", null, 0.4), adMuffle(0)));
  worldAfter(5.2, () => ((A.raising = false), (A.waking = false), adGo("where"), hudTell("She lives. The dish shows two lights.", 3.5)));
}

// ----- the sentry in the wreck -----
function adSentryTick(dt) {
  const A = ADR, S = A.sentry, K = PLACE.adrift, bolt = K.bolt; // prettier-ignore
  if (S.wake > 0 && (S.wake -= dt) <= 0 && !S.dead) {
    S.on = true;
    S.k = 0;
    S.rest = 0;
    S.t = 0;
    adSuitSfx("adhum", 0.8);
    hudTell("Something woke up. Out, or behind it.", 3);
  }
  const ex = BODY.x - S.at[0], ey = BODY.y + 1.35 - S.at[1], ez = BODY.z - S.at[2], d = len3(ex, ey, ez) || 1; // prettier-ignore
  if (S.on && !S.dead) {
    const sees = d < 11 && useSees(S.at, [BODY.x, BODY.y + 1.35, BODY.z]);
    S.rest = Math.max(0, S.rest - dt);
    if (sees && !S.rest) {
      S.yaw += clamp(turnTo(S.yaw, Math.atan2(ez, ex)), -1.5 * dt, 1.5 * dt);
      if (Math.abs(turnTo(S.yaw, Math.atan2(ez, ex))) < 0.25) {
        if (S.t === 0) adSuitSfx("adhum", 0.9);
        S.t += dt;
      }
      if (S.t > 1.35) {
        // one slow bright bolt, to where you are now
        S.t = 0;
        S.rest = 2.6;
        adSuitSfx("adzap", 0.6);
        S.bolt = { t: 0, v: [(ex / d) * 6.5, (ey / d) * 6.5, (ez / d) * 6.5] };
        matAt(bolt, S.at[0] + (ex / d) * 0.4, S.at[1] + (ey / d) * 0.4, S.at[2] + (ez / d) * 0.4, Math.atan2(ez, ex), Math.asin(clamp(ey / d, -1, 1)));
        for (let i = 0; i < 3; i++) S.v[i] -= S.bolt.v[i] * 0.04;
      }
    } else S.t = Math.max(0, S.t - dt * 1.5);
    // it comes after you, slowly, and never leaves the bay
    const want = [clamp(BODY.x, -6.6, -1.2), clamp(BODY.y + 1.3, 0, 1.3), clamp(BODY.z, 18.6, 21.4)];
    if (d > 2.4 && !S.rest) for (let i = 0; i < 3; i++) S.v[i] += clamp(want[i] - S.at[i], -1, 1) * 0.35 * dt;
  }
  for (let i = 0; i < 3; i++) ((S.v[i] *= Math.exp(-0.5 * dt)), (S.at[i] += S.v[i] * dt));
  S.at[0] = clamp(S.at[0], -7.2, -0.4);
  S.at[1] = clamp(S.at[1], -0.6, 1.55);
  S.at[2] = clamp(S.at[2], 17.6, 21.9);
  S.k += ((S.on && !S.dead ? 1 : 0) - S.k) * Math.min(1, dt * 3);
  if (S.dead) S.yaw += 0.2 * dt;
  matAt(K.sentry, S.at[0], S.at[1], S.at[2], S.yaw, S.rest > 0 ? -0.35 : 0, S.dead ? Math.sin(time * 0.3) * 0.5 : Math.sin(time * 1.3) * 0.05);
  matAt(K.iris, S.at[0], S.at[1], S.at[2], S.yaw, S.rest > 0 ? -0.35 : 0, 0);
  K.iris.hidden = S.k < 0.1 || (S.t > 0.7 && Math.sin(time * 26) > 0.3);
  K.eye.on = S.k * (S.rest ? 0.15 : 0.45 + S.t * 0.8);
  for (let i = 0; i < 3; i++) K.eye.at[i] = S.at[i] + (i === 0 ? Math.cos(S.yaw) * 0.25 : i === 2 ? Math.sin(S.yaw) * 0.25 : 0);
  K.eye.dir[0] = Math.cos(S.yaw);
  K.eye.dir[1] = 0;
  K.eye.dir[2] = Math.sin(S.yaw);
  const B = S.bolt;
  bolt.hidden = !B;
  K.boltLamp.on = B ? 1 : 0;
  if (!B) return;
  B.t += dt;
  const p = bolt.at;
  for (let i = 0; i < 3; i++) ((p[i] += B.v[i] * dt), (bolt.mat[12 + i] = p[i]), (K.boltLamp.at[i] = p[i]));
  const hit = len3(p[0] - BODY.x, p[1] - BODY.y - 1.3, p[2] - BODY.z) < 0.42;
  if (hit) {
    for (let i = 0; i < 3; i++) ((A.v[i] += B.v[i] * 0.3), (A.joltV[i] += B.v[i] * 0.16));
    A.air = Math.max(0.12, A.air - 0.14);
    adSuitSfx("adzap", 1);
    adSuitSfx("adhiss", 0.5);
    hudTell("A hole in the suit. It closes, but that was air.", 2.6);
    S.bolt = null;
  } else if (B.t > 3 || (B.t > 0.1 && adSolidAt(p))) S.bolt = null;
}
function adSolidAt(p) {
  for (const s of solidNear(p[0], p[2], 0.1)) if (p[0] > s[0] && p[0] < s[3] && p[1] > s[1] && p[1] < s[4] && p[2] > s[2] && p[2] < s[5]) return true;
  return false;
}

// ----- where to: two lights in the dark, and you fly to one of them -----
const AD_HER = -0.95; // (her drives; home lies where homeYaw says)
const adYaw = a => Math.atan2(Math.sin(a), Math.cos(a));
const adHome = () => (ADR.homeYaw ??= Math.atan2(40 - SPACE.ship.at[2], -2790 - SPACE.ship.at[0])); // (the Holdfast lies there)
// "after" or "home", chosen with the stick; drifted: you touched nothing, and the push they gave you decides
function adChoose(to, drifted) {
  const A = ADR;
  if (A.go) return;
  adFact("next", to), factSet("fall.choice", to);
  A.go = "burn";
  A.goT = 0;
  sfx("shipheavy", null, 0.7);
  sfx("shipdash", null, 0.9);
  hudLine(to === "after" ? "Follow the big ship" : "Fly home");
  stageSub(drifted === 1 ? "You touch nothing. The push they gave this ship carries her after them." : drifted ? "Nothing else out here, whichever way you turn. The push they gave this ship carries her after them." : to === "after" ? "One small dead ship. Who would look twice?" : "Somebody knew where you would fly today.", { name: "", id: "you" }, 4.5); // prettier-ignore
}
// the two lights themselves, far out, wherever you look
function adMarks() {
  const A = ADR, S = SPACE.ship, P = PLACE.space; // prettier-ignore
  if (!A.marks) {
    A.marks = [[AD_HER, 0, 3], [AD_HER, 34, 2.2], [AD_HER, -34, 2.2], [adHome(), 0, 1.6]].map(([yaw, side, k], i) => { const l = { at: [0, -9e3, 0], c: i < 3 ? [1, 0.55, 0.22] : [0.75, 0.88, 1], size: 1, reach: 10 }; P.lights.push(l); return { l, yaw, side, k }; }); // prettier-ignore
  }
  const gone = A.go ? clamp(1 - A.goT / 5, 0, 1) : 1;
  for (const m of A.marks) {
    const c = Math.cos(m.yaw), s = Math.sin(m.yaw), d = 1500; // prettier-ignore
    (m.l.at[0] = S.at[0] + c * d - s * m.side), (m.l.at[1] = S.at[1] + 30), (m.l.at[2] = S.at[2] + s * d + c * m.side), (m.l.size = 0.01 + m.k * 3 * gone);
  }
}
function adWhereTick(dt) {
  const A = ADR, H = HELM, S = SPACE.ship; // prettier-ignore
  if (FALL.docked) return;
  if (H.on && !H.away) H.away = { k: "adrift", t: 9, said: 99 };
  if (!H.on || H.k < 1) return;
  if (!FALL.shadow) adMarks();
  if (A.go !== "burn") {
    A.asked = true;
    const w = (A.where ||= { t: 0, idle: 0, on: 0, said: 0 }), y0 = S.yaw, moved = Math.abs(H.mx) + Math.abs(H.my) > 0.002 || H.wish.some(v => v), ring = fact("fall.gave") === "ring", off = a => Math.abs(adYaw(a - S.yaw)); // prettier-ignore
    w.t += dt;
    w.idle = moved ? 0 : w.idle + dt;
    const say = [[1, "Two lights on the glass. One is home."], [5, "One is very large, and going away slowly. He is in there."], [10, ring ? "He stood up straight, so that they wouldn't look in the wall. His ring is still warm." : "He didn't trust you. He still didn't tell them where you were."]][w.said]; // prettier-ignore
    if (say && w.t > say[0]) (w.said++, stageSub(say[1], { name: "", id: "you" }, 4.2));
    if (w.t > 2) hudLine("Her drives, left. Home, behind you. Fly to one of them");
    fallFly(dt, 1, 0.5);
    const at = off(AD_HER) < 0.3 ? "after" : off(adHome()) < 0.3 ? "home" : "";
    if (at !== w.at) ((w.at = at), (w.on = 0), at && sfx("glintick", null, 0.3));
    if (at && H.wish[0] > 0.1) w.on += dt;
    if (w.on > 1.3) adChoose(at);
    else if (w.idle > 24 && w.t > 32) adChoose("after", 1);
    else if (w.t > 46) adChoose("after", 2);
    return;
  }
  // on her way: you have the stick, and feel it in the seat
  A.goT += dt;
  const t = A.goT;
  if (!FALL.shadow) {
    fallFly(dt, 1, 1);
    // (she keeps the way she was put on, whoever sleeps at the stick)
    const v = 90 * smooth(clamp(t / 4, 0, 1)), k = 1 - Math.exp(-0.8 * dt), to = adFact("next") === "after" ? AD_HER : adHome(); // prettier-ignore
    if (!H.wish.some(q => q)) (S.vel[0] += (v * Math.cos(to) - S.vel[0]) * k), (S.vel[2] += (v * Math.sin(to) - S.vel[2]) * k); // prettier-ignore
  }
  A.joltV[0] -= t < 2.4 ? dt * 1.2 : 0;
  if (adFact("next") === "after") return void (t > 5.5 && !FALL.shadow && fallShadowOpen());
  if (t > 5.5 && !A.last) adLastOpen();
  if (A.last) A.last.tick(dt);
  if (A.last && A.last.over > 0 && (A.last.over += dt) > 5) {
    H.hold = 0;
    A.go = "end";
    if (!QUEST.on) ((HUD.end = true), playStop("end"));
  }
}
// the last minute, seen from the seat: a light ahead with your own lamps off, or the row's lamps coming up. Words: AD_LAST in content/meets.js
function adLastOpen() {
  const A = ADR, S = SPACE.ship, P = PLACE.space, W = AD_LAST.home(), L = (A.last = { t: 0, over: 0, lamps: [] }); // prettier-ignore
  const lamp = (c, size, reach = 120) => { const l = { at: [0, -9e3, 0], c, size, reach }; P.lights.push(l); L.lamps.push(l); return l; }; // prettier-ignore
  const dir = [Math.cos(S.yaw), 0, Math.sin(S.yaw)], side = [-dir[2], 0, dir[0]], put = (l, f, r, u) => { for (let i = 0; i < 3; i++) l.at[i] = S.at[i] + dir[i] * f + side[i] * r + (i === 1 ? u : 0); }; // prettier-ignore
  {
    // two rows of berth lamps, lit one pair after another as you come in; they go out again for a ship that is not there
    const row = Array.from({ length: 16 }, (_, i) => lamp(i % 5 === 3 ? [0.5, 0.75, 1] : [1, 0.6, 0.26], 0.01));
    // (the Holdfast itself, across your bow, with her windows lit)
    const old = P.things.find(q => q.mesh === LANE_MESHES.holdfast), hull = spaceThing(LANE_MESHES.holdfast, [0, -9e3, 0], [0, 0, 0], { noShade: true, still: false }); // prettier-ignore
    if (old) old.hidden = true;
    P.things.push(hull);
    if (SPACE.on === P) SPACE.epoch = null;
    L.tick = dt => {
      L.t += dt;
      const f = lerp(2300, 760, smooth(clamp(L.t / 22, 0, 1)));
      spacePose(hull.mat, S.at[0] + dir[0] * f - side[0] * 180, S.at[1] - 30, S.at[2] + dir[2] * f - side[2] * 180, S.yaw + Math.PI / 2 + 0.16, 0, 0);
      const dark = adFact("homeAs") === "nobody" && L.over > 0 ? clamp(L.over * 3.4, 0, 14) : 0;
      row.forEach((l, i) => {
        const n = i >> 1, on = clamp((L.t - 1 - n * 0.7) * 3, 0, 1) * (n < 8 - dark / 2 ? 1 : 0); // prettier-ignore
        put(l, 90 + n * 34 - Math.min(40, L.t * 2.4), (i % 2 ? 1 : -1) * 17, -9 + n * 1.2);
        l.size = 0.01 + 3 * on;
        if (on > 0 && !l.lit) ((l.lit = true), n < 5 && i % 2 && sfx("switch", null, 0.12));
      });
    };
  }
  worldAfter(4.5, () => talkOpen({ ...W.who, at: [2.1, 1.15, 0] }, W.tree, () => (L.over = 0.01)));
}

// ----- every frame -----
function adTick(dt) {
  if (!adHere()) return;
  const A = ADR, K = PLACE.adrift, kit = PLACE.kit, S = SPACE.ship, i = adAt(); // prettier-ignore
  A.t += dt;
  if (i < 0) return;
  A.kick = Math.max(0, (A.kick || 0) - dt);
  if (A.float && PLAYWITH.now !== "keys" && PLAYWITH.low) ((PLAYWITH.low = false), $("tlow").classList.remove("on"), (A.stopT = 1.4)); // (a tap on Stop is a stop, not a posture)
  hudText($("tlow"), A.float ? "Stop" : "Crouch");
  // the head on its neck
  for (let j = 0; j < 3; j++) {
    A.joltV[j] += (-A.jolt[j] * 120 - A.joltV[j] * 13) * Math.min(dt, 0.033);
    A.jolt[j] = clamp(A.jolt[j] + A.joltV[j] * Math.min(dt, 0.033), -0.11, 0.11);
  }
  const side = -Math.sin(BODY.yaw) * A.v[0] + Math.cos(BODY.yaw) * A.v[2];
  A.lean += ((A.float ? clamp(side * 0.03 + INPUT.s * 0.03, -0.09, 0.09) : 0) - A.lean) * (1 - Math.exp(-2.5 * dt));
  A.black += clamp(A.blackTo - A.black, -dt * 0.9, dt * 0.45);
  if (A.visor) A.visor.k = clamp(A.visor.k + (A.wear && !A.raising && (!A.suiting || A.lowering) ? dt : -dt) * 0.9, 0, 1);
  adLights(dt);
  // the parts that turn
  const ease = 1 - Math.exp(-9 * dt), lever = i > 2 || (adFact("fuse") || 0) >= 3 ? 1 : 0; // prettier-ignore
  K.leverK = (K.leverK ?? lever) + (lever - (K.leverK ?? lever)) * ease;
  matAt(K.lever, -0.33, 1.3 + 0.0 * K.leverK, 1.34, 0, 0, 0);
  spacePose(K.lever.mat, -0.33, 1.4, 1.34, 0, 0, K.leverK > 0.5 ? 0 : 0);
  adTurnLever(K.lever, -0.33, 1.42, 1.34, lerp(2.5, 0.35, K.leverK), 1);
  const th = i >= 7 || K.throwTo ? 1 : 0;
  K.throwK = (K.throwK ?? th) + (th - (K.throwK ?? th)) * ease;
  adTurnLever(K.throw, -5.84, 1.42, 0.05, lerp(0.35, -1.0, K.throwK), -1);
  if (K.turning) ((K.turned = (K.turned || 0) + dt * 5.4), (K.turning = K.turning - dt / 1.16 <= 0 ? 0 : K.turning - dt / 1.16));
  spacePose(K.crank.mat, -4.28, 1.16, 1.8, 0, 0, 0);
  adSpinZ(K.crank.mat, K.turned || 0);
  K.valveK = (K.valveK || 0) + ((K.valveTo || 0) - (K.valveK || 0)) * (1 - Math.exp(-2.2 * dt));
  spacePose(K.valve.mat, -2.48, 1.34, 1.9, 0, 0, 0);
  adSpinZ(K.valve.mat, K.valveK * 2);
  adFloats(dt);
  adPutTick(dt);
  adCarry();
  if (i >= 2 && (adFact("fuse") || 0) === 1 && !K.fresh.hidden && !adHas(K.fresh)) {
    // the good cell floats too, slowly, where you can find it: its lamp is lit
    matAt(K.fresh, -1.1 + Math.sin(time * 0.21) * 0.12, 1.32 + Math.sin(time * 0.33) * 0.08, 0.35 + Math.cos(time * 0.27) * 0.15, time * 0.14, time * 0.11, 0.4);
  }
  if (A.draw) for (let j = 0; j < 3; j++) A.v[j] = clamp((A.draw[j] - [BODY.x, BODY.y + 0, BODY.z][j]) * 1.7, -1.6, 1.6); // (hand over hand, inside)
  adAirTick(dt);
  if (i === 0) fallBigTick(dt);
  if (i === 1) fallBoardTick(dt);
  else FALL.tilt *= Math.exp(-2 * dt);
  if (i === 2 && (adFact("fuse") || 0) < 3) {
    K.sparks(dt);
    // she turns slowly on herself, until the light is back
    A.spinA = (A.spinA || 0) + dt * 0.05;
    S.yaw = A.spinA;
    S.roll = Math.sin(A.spinA * 1.3) * 0.3;
    HELM.aim[0] = S.yaw;
  } else if (i >= 2 && i < 7) {
    const k = Math.exp(-0.5 * dt);
    S.yaw = Math.atan2(Math.sin(S.yaw), Math.cos(S.yaw)) * k;
    S.roll *= k;
    if (i >= 3 || A.t < 1) S.yaw = i >= 3 ? 0 : S.yaw;
    if (i >= 3) S.roll = 0;
    HELM.aim[0] = S.yaw;
  }
  if (A.vac) adRopeTick(dt);
  if (i === 4 || i === 5) adSentryTick(dt);
  if (i === 4 && A.t > 2.5 && adFact("man") !== "here") adOnce("alone", () => hudTell("No sound at all. Only you.", 3));
  if (i === 4 && BODY.z > 15.5) adOnce("near", () => hudTell("Dead a long time. Something in her stern still glows.", 3.5));
  if (i === 5 && HANDS.hold === null && !A.filling) handsGrabBack(K.spark); // (after a load: it is in your hand)
  if (i === 6 && !adFact("seated") && !adHas(K.spark)) handsGrabBack(K.spark);
  if (i === 7) adWhereTick(dt);
}
// a thing that must be in your hand is there again
function handsGrabBack(m) {
  const f = HANDS.arms[1].last.f;
  spacePose(m.mat, f.p[0] + f.x[0] * 0.07, f.p[1] + f.x[1] * 0.07 , f.p[2] + f.x[2] * 0.07, 0, 0, 0); // prettier-ignore
  handsGrab(1, m);
}
// turn a lever in the x, y plane; q: which way out of the wall is
function adTurnLever(m, x, y, z, a, q) {
  const M = m.mat, c = Math.cos(a), s = Math.sin(a) * q; // prettier-ignore
  M.set([c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
  if (q > 0) ((M[4] = -Math.abs(s)), (M[1] = Math.abs(s)));
  else ((M[4] = Math.abs(s)), (M[1] = -Math.abs(s)));
  m.at[0] = x;
  m.at[1] = y;
  m.at[2] = z;
}
function adSpinZ(M, a) {
  const c = Math.cos(a), s = Math.sin(a); // prettier-ignore
  M[0] = c;
  M[1] = s;
  M[4] = -s;
  M[5] = c;
}
// lamps: what she still gives, the red one, the one on your helmet
function adLights(dt) {
  const A = ADR, K = PLACE.adrift, kit = PLACE.kit, i = adAt(); // prettier-ignore
  let p = A.power;
  if (i === 2 && adFact("fuse") === 3) p = 0.5;
  if (A.catching) p = Math.max(p, (A.catching = Math.min(1, A.catching + dt * 0.45)));
  A.powerK = i === 1 ? 0 : A.powerK === undefined ? p : A.powerK + (p - A.powerK) * Math.min(1, dt * 2.2);
  const n = K.base.length;
  K.base.forEach(([l, on], j) => {
    if (l === kit.cabin && HELM.plates <= 1) on = 0.4;
    l.on = on * clamp((A.powerK * 1.35 - (j / n) * 0.35) * (A.powerK > 0.02 ? 1 : 0), 0, 1);
  });
  if (i < 6 && i > 0) for (const [l] of K.base) if (l.at[0] < -5.9 && l.at[1] < 1.1) l.on = 0; // (the drive is cold)
  kit.red.on = i > 0 && i < 7 ? 0.75 : 0;
  for (const m of [kit.power, kit.shield, ...kit.plates]) m.hidden = m.hidden || (i > 0 && i < 7);
  K.coldbars.hidden = !(i > 0 && i < 7) || (A.catching || 0) > 0.3;
  const pulse = SET.steady ? 0.8 : 0.72 + 0.28 * Math.sin(time * 2.1);
  K.red.on += ((K.red.want && !A.catching ? pulse : 0) - K.red.on) * Math.min(1, dt * 5);
  K.glow.on = A.step === "outside" || i < 5 ? 0.85 + 0.15 * Math.sin(time * 1.9) : 0;
  const on = A.wear && !A.suiting ? 1 : 0, c = Math.cos(BODY.pitch), d = [Math.cos(BODY.yaw) * c, Math.sin(BODY.pitch) - 0.04, Math.sin(BODY.yaw) * c]; // prettier-ignore
  for (const l of K.heads) {
    l.on = on * (BODY.z < 2.1 ? 0.35 : 1); // (turned down indoors)
    if (!on) continue;
    for (let j = 0; j < 3; j++) ((l.at[j] = USE_CAM.eye[j] + (j === 1 ? 0.14 : 0)), (l.dir[j] = d[j]));
  }
  if (adHas(K.spark)) for (let j = 0; j < 3; j++) K.glow.at[j] = K.spark.at[j];
  if (adHas(K.spark)) K.glow.on = 0.7;
}
// what you breathe: shown on the pump and in your helmet, heard, and never a surprise
function adAirTick(dt) {
  const A = ADR, K = PLACE.adrift, i = adAt(), pump = adFact("pump") === 2, tank = A.wear && !A.suiting && i >= 3 && i <= 5; // prettier-ignore
  const work = Math.min(1, Math.abs(INPUT.f) + Math.abs(INPUT.s));
  if (i === 2) A.cabin = clamp(A.cabin + (pump ? dt / 12 : -dt / ADSET.cabinSecs), 0, 1);
  if (tank && !A.filling) A.air = clamp(A.air - (dt / ADSET.tankSecs) * (0.85 + 0.3 * work), 0, 1);
  const n = Math.ceil((A.vac ? 0 : i === 2 ? A.cabin : 1) * 10 - 0.02);
  K.airs.forEach((m, j) => (m.hidden = i === 1 || j >= n));
  const left = tank ? A.air : i === 2 ? A.cabin : 1; // prettier-ignore
  if (left < 0.4) adOnce("a40", () => hudTell(tank ? "Less than half your air. There may be a bottle in the wreck." : "The air is getting thin. The pump, by the hatch.", 4));
  if (left > 0.45) A.told.a40 = A.told.a20 = false;
  if (left < 0.2) adOnce("a20", () => hudTell("Very little air left.", 3));
  // breath and heart
  const hot = clamp(0.25 + work * 0.35 + (1 - left) * 0.6 + (A.sentry.on && !A.sentry.dead && i === 5 ? 0.3 : 0), 0, 1);
  A.hot = (A.hot || 0) + (hot - (A.hot || 0)) * Math.min(1, dt * 0.4);
  A.breathT -= dt;
  if (i >= 2 && i < 7 && A.breathT <= 0 && !A.black_) {
    A.breathT = lerp(4.6, 2.5, A.hot);
    A.fog = 1;
    (tank ? adSuitSfx : (n, v) => sfx(n, null, v))("adbreath", tank ? 0.24 + 0.4 * A.hot : 0.16);
  }
  A.heartT -= dt;
  if (tank && A.heartT <= 0) ((A.heartT = lerp(1.25, 0.62, A.hot)), A.hot > 0.42 && adSuitSfx("adheart", (A.hot - 0.35) * 1.1));
  if (A.jetT > 0.16) ((A.jetT = 0), adSuitSfx("adjet", 0.32));
  A.fog = Math.max(0, (A.fog || 0) - dt / 2.2);
  adBreathe(dt);
  if (left <= 0) {
    A.blackTo = 0;
    if (A.black < 0.03 && !A.black_) adAgain();
  }
}
// out of air: back to the start of this step, with enough to do it
function adAgain() {
  const A = ADR, id = A.step === "spark" ? "outside" : A.step; // prettier-ignore
  A.step = "";
  A.cabin = 0.6;
  A.air = 1;
  A.v.fill(0);
  A.blackTo = 1;
  A.from = id === "outside" ? "outside" : A.from;
  if (id === "outside") (adDrop(), matAt(PLACE.adrift.spark, ...HULK.spark), (A.sentry = { on: false, t: 0, k: 0, at: [...HULK.sentry], yaw: -2.2, v: [0, 0, 0], rest: 0, wake: 0, dead: !!adFact("sentry") })); // prettier-ignore
  A.sentry.wake = 0;
  adGo(id);
  hudTell("You come round. A little air is left. Once more.", 4);
}
// your breath hangs before you in the cold; in the helmet it mists the glass
function adBreathe() {
  const A = ADR, K = PLACE.adrift, show = adAt() >= 2 && adAt() < 7 && !A.wear && A.fog > 0; // prettier-ignore
  if (A.fog === 1 || !K.puffAt) { const c = Math.cos(BODY.pitch), e = USE_CAM.eye; K.puffAt = [e[0] + Math.cos(BODY.yaw) * c * 0.42, e[1] - 0.13 + Math.sin(BODY.pitch) * 0.42, e[2] + Math.sin(BODY.yaw) * c * 0.42, Math.cos(BODY.yaw), Math.sin(BODY.yaw)]; } // prettier-ignore
  if (adAt() >= 2)
    K.puffs.forEach((m, i) => {
      const t = 1 - A.fog, k = hash(i * 3.1), q = hash(i * 7.7) - 0.5, w = hash(i * 1.9) - 0.5, P = K.puffAt; // prettier-ignore
      m.hidden = !show || t < k * 0.25 || t > 0.45 + k * 0.5;
      if (m.hidden) return;
      const f = (0.1 + 0.32 * k) * Math.sqrt(t), s = 0.05 + t * 0.2; // prettier-ignore
      m.at[0] = P[0] + P[3] * f - P[4] * q * s;
      m.at[1] = P[1] + w * s + t * 0.05;
      m.at[2] = P[2] + P[4] * f + P[3] * q * s;
    });
  let e = $("adfog");
  if (!e) {
    e = document.createElement("div");
    e.id = "adfog";
    e.style.cssText = "inset:0;z-index:-1;pointer-events:none;background:radial-gradient(60% 46% at 50% 104%,rgb(190 205 225/.5),rgb(150 170 200/.16) 55%,transparent 75%),radial-gradient(120% 110% at 50% 50%,transparent 62%,rgb(4 5 9/.75));opacity:0"; // prettier-ignore
    $("hud").prepend(e);
  }
  const o = A.wear && A.visor.k > 0.9 ? 0.16 + 0.34 * Math.sin(Math.min(1, (1 - A.fog) * 3) * Math.PI * 0.5) * A.fog : 0;
  if (Math.abs((e.o || 0) - o) > 0.02 || (o === 0 && e.o)) e.style.opacity = e.o = +o.toFixed(2);
}
// the helmet and the suit are put where your eyes and arms are, last of all
{
  const place = handsPlace;
  handsPlace = cam => {
    if (adHere() && ADR.wear) HANDS.wear = "day";
    place(cam);
    if (adHere() && ADR.over.length) adSuitDraw(cam);
  };
}
// (a thin far tick of glass)
SFX.glintick = k => (k.tone("sine", 1240, 1236, 0.7, 0.035), k.nz(0.03, 2600, 1500, 0.05, "bandpass", 3));

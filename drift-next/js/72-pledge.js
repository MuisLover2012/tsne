// ===== pledge: what happens in the Deep Pledge, the store of pawned things under Tamo's shop (Vault). The place: content/grand/pledge.js =====
// pledgeGo(how) opens the way down (in the Well, or at once in a test); pledgeUp() ends it: you stand in Tamo's back room with the whole gun.
// How far you are is PLEDGE.phase:
//   quiet  you come down; Tamo (if he came) walks you past his shelves to the switch house    river  the rail runs; find ticket 2291 in it
//   bench  put the gun together on his bench; then the lamps go out, floor by floor            dark   three people look for the same gun
//   run    the chain is down: up the galleries while forty years fall past you                 up     the ladder, and black
const PLEDGE = { on: false, phase: "", t: 0, how: "", foes: [], uses: 0, kept: [] };
const PLEDGE_PHASES = ["quiet", "river", "bench", "dark", "run"];
const pledgeHere = () => !!PLACE && PLACE.id === "pledge";
const pledgeOn = () => PLEDGE.on && (pledgeHere() || PWELL.on); // (not when you left it by the menu, or by a save)
const pledgeOver = () => !!fact("pledge.gun");
const pledgeShut = () => { const L = PLACE.id === "well" && PLACE.rooms.find(r => r.name === "pawnback"); return !(L && L.lift && L.lift.shut.to > 0.5); }; // prettier-ignore
const pledgeWith = () => ["bought", "traded", "secret"].includes(PLEDGE.how);
const pledgeHidesTamo = () => pledgeOn() && pledgeWith();
const pledgeMan = () => PEOPLE.find(p => p.id === "tamo");
const pledgeFoe = id => PLEDGE.foes.find(f => f.post.id === id);
const pledgeSay = (who, text, secs = 2.6) => { const p = who === "tamo" ? pledgeMan() : (pledgeFoe(who) || {}).p; if (p) say(p, text, secs); }; // prettier-ignore
const pledgeFar = (who, text, at) => stageSub(text, { name: { tamo: "Tamo", sethe: "Sethe", bren: "Bren", mott: "Mott" }[who], voice: (who === "tamo" ? FOLK.tamo : pledgeLooks(who)).voice, id: who, at: at || null }); // (somebody you hear but don't see) // prettier-ignore
const pledgeLooks = id => ((typeof PLEDGE_LOOKS === "object" && PLEDGE_LOOKS[id]) || FOLK[id] || FOLK.lane2 || FOLK.tamo);
const pledgeIn = (x, z, b) => x > b[0] && z > b[1] && x < b[2] && z < b[3];

// ---------- the thing you bring down, and those you may bring up ----------
if (!THINGS.tackshell) addThing("tackshell", { name: "Tack, no hammer", say: "The coat of a gun. Where the hammer should be there is a hole, and somebody has oiled the hole.", kind: "keep", worth: 2, bulk: 2, grip: ["side", 0.019, 0.05], make: m => { const up = { box: (a, b, c, d, e, f, col, o = {}) => m.box(a, b + 0.1, c, d, e + 0.1, f, col, o.pivot ? { ...o, pivot: [o.pivot[0], o.pivot[1] + 0.1, o.pivot[2]] } : o) }; GUNS.tack.build(() => up); } }); // prettier-ignore

// ---------- who comes for it ----------
FOE_KINDS.pledgesethe = { ...FOE_KINDS.watchman, hp: 7, poise: 2.4, sure: 0.92, looks: null };
FOE_KINDS.pledgebren = { ...FOE_KINDS.hauler, hp: 13, poise: 4, plate: 0.6, looks: null };
FOE_KINDS.pledgemott = { ...FOE_KINDS.watchman, hp: 2.8, pace: 2.6, tool: "clerk", drops: "clerk", shapes: ["pair"], sure: 0.75, rest: [1, 1.9], looks: null };
const PLEDGE_FOOT = [[9.1, 17.0], [10.3, 17.1], [9.6, 16.2]]; // where they step off the stair
const PLEDGE_FOES = [
  { id: "sethe", kind: "pledgesethe", name: "Sethe", x: 9.1, z: 17, yaw: 0, way: [[13.4, 17.0, -1.57, 3], [18.7, 12.8, 3.14, 2], [18.6, 3.4, 2.6, 3], [12.8, 3.4, 1.57, 3], [18.6, 5, 1.57, 1], [18.7, 14.6, 2.6, 2], [9.9, 16.8, -1.57, 5]] },
  { id: "bren", kind: "pledgebren", name: "Bren", x: 10.3, z: 17.1, yaw: 0, way: [[1.3, 10.6, 0, 22], [1.3, 8, -0.6, 9]] },
  { id: "mott", kind: "pledgemott", name: "Mott", x: 9.6, z: 16.2, yaw: 0, way: [[3.6, 14.8, -0.7, 2], [1.4, 6.4, 0, 2], [1.5, 2.2, -1.57, 5], [6.4, 3.4, 1.57, 3], [12.8, 1.4, 1.57, 4], [6.4, 3.4, 1.57, 1], [1.4, 5.6, 0, 3], [3.4, 11.4, 0, 3]] },
]; // prettier-ignore
function* pledgeMake() {
  for (const d of PLEDGE_FOES) {
    const who = pledgeLooks(d.id);
    FOE_KINDS[d.kind].looks = [who.look];
    const w = { ...foeWho(d, 0), id: d.id, name: d.name }, p = yield* personSteps(w), f = foeMake(d, 0, p); // prettier-ignore
    p.voice = who.voice;
    f.post = d;
    foeAway(f);
    PLEDGE.foes.push(f);
    yield;
  }
}
{
  // (these three don't call like a watch does: they have their own few words)
  const call = squadSay, own = { contact: ["mott", "There! Behind the grey one!"], again: ["bren", "It's here! Mind the hook!"], lost: ["mott", "It's all coats. Everything is coats."], hit: ["bren", "Ow. ...Ow."], corner: ["bren", "Not here. Just boots."], nothing: ["bren", "It was a sleeve."], huh: ["mott", "Watch? Something."], down: ["sethe", "Stay down. Stay down, I've got it."] }; // prettier-ignore
  squadSay = (f, key, sure) => {
    if (!f || !f.post || !pledgeHere()) return call(f, key, sure);
    const o = own[key], P = PLEDGE; // prettier-ignore
    if (!o || P.phase !== "dark" || P.peace || P.t < (P.callT || 0) || (P.said[key] || 0) > 1) return false;
    const w = pledgeFoe(o[0]);
    if (!w || w.dead || w.off || w.knee) return false;
    (P.said[key] = (P.said[key] || 0) + 1), (P.callT = P.t + 4);
    say(w.p, o[1], 2);
    return true;
  };
  // Sethe doesn't fall: beaten, she goes down on one knee, and it is over
  const fall = foeFall;
  foeFall = (f, ...a) => (f.post && f.post.id === "sethe" && pledgeHere() && !f.knee ? pledgeKneel(f) : fall(f, ...a));
}

// ---------- the river ----------
const PFLOW = { s: 0, v: 0, to: 0, t: 0, link: 0 };
let pledgeLong = 111; // (all of its way round, set when the place opens)
function pledgeFlow(dt) {
  const L = PLACE.L, F = PFLOW, R = PLEDGE; // prettier-ignore
  F.t += dt;
  if (R.rain) return pledgeRain(dt);
  F.v += clamp(F.to - F.v, -dt * 0.8, dt * 0.3);
  F.s += F.v * dt;
  const near = R.phase === "dark" ? PLEDGE.foes : null;
  for (let i = 0; i < L.river.length; i++) {
    const m = L.river[i], s = (((F.s - i * PLEDGE_STEP) % pledgeLong) + pledgeLong) % pledgeLong; // prettier-ignore
    m.s = s;
    if (R.ride && i === (R.ride.i + 99) % 100) m.s += 0.95 * smooth(Math.min(1, R.ride.t / 0.7)); // (what hangs ahead of you slides on a little: you see where you go)
    if ((m.hidden = s > PLEDGE_WAY.long - 0.7 || s < 0.7 || i === (R.ride ? R.ride.i : -1) || (i === 7 && R.jam) || m.lost)) continue;
    // (nothing hangs right before the glass while it is filmed)
    if (STAGE.out && STAGE.cam && STAGE.cam.from && len3(m.at[0] - STAGE.c.eye[0], m.at[1] - 1 - STAGE.c.eye[1], m.at[2] - STAGE.c.eye[2]) < 1.9) m.hidden = true;
    // aside for whoever stands in its way: coats part round you
    let push = 0;
    if (s > 16) {
      const dx = m.at[0] - BODY.x, dz = m.at[2] - BODY.z, M = m.mat; // prettier-ignore
      if (Math.abs(dx) < 1 && Math.abs(dz) < 1 && BODY.y < 1.5) push = pledgePush(dx, dz, M);
      if (near) for (const f of near) { const x = m.at[0] - f.p.x, z = m.at[2] - f.p.z; if (!f.off && Math.abs(x) < 1 && Math.abs(z) < 1) push = push || pledgePush(x, z, M); } // prettier-ignore
    }
    // (hand over hand along the chain you shove through what hangs there)
    const h = R.hang ? (s < R.hang.s ? (R.hang.s - s) / 2.6 : (s - R.hang.s) / 1.25) : 1; // prettier-ignore
    if (h < 1) push = (i % 2 ? 1 : -1) * 1.3 * smooth(Math.min(1, (1 - h) / 0.4));
    m.a = (m.a || 0) + (push - (m.a || 0)) * Math.min(1, dt * 7);
    pledgeAt(m, PLEDGE_WAY, m.s, m.a + 0.022 * Math.sin(F.t * 1.3 + i * 1.7) * (0.4 + F.v));
  }
  if (F.v || !F.set) {
    F.set = true;
    for (const m of L.rings) pledgeAt(m, m.ring, (((m.s0 + F.s * 0.7 * m.way) % m.ring.long) + m.ring.long) % m.ring.long, 0);
    L.wheels.forEach((w, i) => { const a = (F.s / 1.6) * (i > 2 ? -1 : 1), c = Math.cos(a), s = Math.sin(a), M = w.mat; (M[0] = c), (M[2] = -s), (M[8] = s), (M[10] = c); }); // prettier-ignore
    if (Math.floor(F.s / 0.55) !== F.link && F.v > 0.1) {
      F.link = Math.floor(F.s / 0.55);
      sfx("pledgelink", F.link % 3 ? [4.2, 3, 5.6] : [10, 6, 9], 0.24 + 0.25 * F.v);
      if (!(F.link % 5)) sfx("pledgetick", [10 + 6 * Math.sin(F.link), 5, 9 + 5 * Math.cos(F.link * 1.7)], 0.3);
    }
  }
}
// how far a string swings aside for something dx, dz off its middle
function pledgePush(dx, dz, M) {
  const along = dx * M[0] + dz * M[2], side = dx * M[8] + dz * M[10]; // prettier-ignore
  if (Math.abs(along) > 0.75 || Math.abs(side) > 0.55) return 0;
  return (side >= 0 ? 1 : -1) * (0.55 - Math.abs(side)) * 0.55;
}
// it runs, it stands
const pledgeRun = v => ((PFLOW.to = v), v && !PFLOW.v && sfx("pledgestart", [3, 3, 8], 1));
// where your ticket is now: the string's middle, a little under the chain
const pledgeCradle = () => PLACE.L.river[9];
// how far (x, z) is from the river where it goes at the height of people; the string there
const PNEAR = { d: 9, i: -1, s: 0 };
function pledgeNear() {
  const N = PNEAR;
  N.d = 9;
  N.i = -1;
  if (BODY.y > 1.5 || PLEDGE.rain) return N;
  for (let i = 0; i < PLACE.L.river.length; i++) {
    const m = PLACE.L.river[i], d = m.s < 17.2 || m.s > PLEDGE_WAY.long - 1.6 ? 9 : len2(m.at[0] - BODY.x, m.at[2] - BODY.z); // prettier-ignore
    if (d < N.d) ((N.d = d), (N.i = i), (N.s = m.s));
  }
  return N;
}
// something is taken off string m: only its coats stay
function pledgeOff(m) {
  for (let i = m.list.length; i--; ) if (m.list[i].own) m.list.splice(i, 1);
  m.special = "";
  m.hard = null;
  m.dirty = true;
}
// ---- riding it ----
function pledgeRide() {
  const N = pledgeNear();
  if (N.i < 0) return;
  const m = PLACE.L.river[N.i];
  if (PLEDGE.ride || N.d > 1.7) return;
  PLEDGE.ride = { i: N.i, t: 0, x: BODY.x, z: BODY.z };
  sfx("cloth", null, 1);
  for (const s of [-1, 1]) handTouch(s, { at: () => pledgeBar(s), n: () => [0, -1, 0], form: "grip" }, 0.4); // prettier-ignore
  factSet("pledge.rode", true);
  if (PLEDGE.phase === "dark") PLEDGE.rode = true;
  void m;
}
const PBAR = { 1: [0, 0, 0], "-1": [0, 0, 0] };
const pledgeBar = s => { const M = PLACE.L.rideM.mat, o = PBAR[s], c = Math.cos(BODY.yaw), q = Math.sin(BODY.yaw), k = (M[0] * -q + M[2] * c >= 0 ? 1 : -1) * s * 0.17; return vset(o, M[12] + M[0] * k + c * 0.02, M[13] - 0.6, M[14] + M[2] * k + q * 0.02); }; // prettier-ignore
const pledgeOverVoid = (x = BODY.x, z = BODY.z) => pledgeIn(x, z, [PLEDGE_VOID[0] - 0.15, PLEDGE_VOID[1] - 0.15, PLEDGE_VOID[2] + 0.15, PLEDGE_VOID[3] + 0.15]);
function pledgeRideTick(dt) {
  const R = PLEDGE.ride, L = PLACE.L; // prettier-ignore
  if (!R) return;
  R.t += dt;
  const s = L.river[R.i].s;
  L.rideM.hidden = false;
  pledgeAt(L.rideM, PLEDGE_WAY, s, 0.03 * Math.sin(PFLOW.t * 1.9));
  const k = smooth(Math.min(1, R.t / 0.5)), M = L.rideM.mat; // prettier-ignore
  BODY.x = lerp(R.x, M[12], k);
  BODY.z = lerp(R.z, M[14], k);
  BODY.y = 0.14 * k;
  BODY.vx = BODY.vy = BODY.vz = 0;
  BODY.pace = 0;
  BODY.ground = true;
  vset(BODY.old, BODY.x, BODY.y, BODY.z);
  if (MOVE.kind) MOVE.kind = "";
  if (!pledgeOverVoid()) (vset(MOVE.ok, BODY.x, 0, BODY.z), vset(MOVE.ok2, BODY.x, 0, BODY.z));
  if (PLEDGE.phase === "dark" && !PLEDGE.peace) {
    // over the drop it runs away downhill with you, and once a hook ahead lets go: down there it takes a long time to be heard
    PFLOW.to = pledgeOverVoid() ? 1.35 : 0.85;
    const D = L.river[(R.i + 99) % 100];
    if (s > 39 && s < 43 && !PLEDGE.rodeDrop) ((PLEDGE.rodeDrop = true), (D.lost = true), (PLEDGE.loose = { m: D, v: 0 }), sfx("pledgecreak", D.at, 1), sfx("pledgesnap", D.at, 0.35), stageShake(0.45, 0.6));
  }
  if (s > PLEDGE_WAY.long - 3.2 || FIGHT.down || PLEDGE.rain) pledgeLet();
}
function pledgeLet() {
  const L = PLACE.L;
  if (!PLEDGE.ride) return;
  if (PFLOW.v) PFLOW.to = Math.min(PFLOW.to, 0.85);
  PLEDGE.ride = null;
  L.rideM.hidden = true;
  for (const s of [-1, 1]) handFree(s);
  if (GUN.id && FIGHT.on && GUN.have.length) INPUT.to = null;
  sfx("cloth", null, 0.7);
}

const pledgeThrow = how => {
  const L = PLACE.L;
  L.lever.to = how === "drop" ? -0.75 : 0.25;
  sfx("pledgelever", [0.85, 1, 13.5], 1);
  worldAfter(0.7, () => (pledgeUnjam(how), (L.lever.to = 0.6)));
};
// ---------- it sticks: the mirror of the sixth deck, out over the drop (string 7, right before yours) ----------
// PLEDGE.jam: "" not yet, "stuck" the rail stands, "free" it hangs straight and comes, "down" it is in the lift, "gone" it fell or went round
// Hand over hand: PLEDGE.hang { s where on the line, v, warn, slip, on: the chain has you and runs }
const PJAM = 14.4;
const pledgeKnotS = () => PLACE.L.river[7].s;
function pledgeJam() {
  const P = PLEDGE, F = PFLOW, L = PLACE.L, W = PLEDGE_SAY.walk, with_ = pledgeWith(); // prettier-ignore
  P.jam = "stuck";
  P.jamT = 0;
  F.v = F.to = 0;
  delete SCENES.actors.tamo;
  hudLine("");
  sfx("pledgestrain", L.knot.at, 1);
  sfx("pledgecrash", L.knot.at, 0.8);
  scoreHit("blow");
  score("dread", 2);
  stagePlay({
    id: "pledgejam",
    shots: [{ t: 3.4, eyes: true, look: () => [L.knot.at[0], L.knot.at[1] - 0.9, L.knot.at[2]], pull: 4 }],
    beats: [[0.1, () => stageShake(0.5, 0.9)], [0.5, () => (L.great.on = 0.5)], [0.8, () => (L.great.on = 1), true], [1.1, () => with_ && pledgeFar("tamo", W.jam, [1.3, 1.5, 10.4])]],
    done: () => {
      stageSub("");
      hudLine("The rail is stuck. Get the mirror loose");
      saveNow();
      if (with_) actorRun("tamo", [["look", () => L.knot.at], ["say", W.jam2, 4.6], ["wait", 5], ["look", "you"], ["say", W.jam3, 5], ["wait", 5], ["look", () => L.knot.at], ["wait", 999]]);
      worldAfter(with_ ? 11 : 1.5, () => P.jam === "stuck" && !P.hang && hudTell(`${with_ ? "" : "A mirror as wide as a door hangs crosswise in the rail, ribbons on its frame. "}Go out along the chain over the drop and lift it free, or throw the lever all the way over and let it fall`, 8));
    },
  }); // prettier-ignore
}
// `how`: "hand" you lifted it off, "teeth" backed off at the lever (a tinker), "drop" shaken loose: it falls
function pledgeUnjam(how) {
  const P = PLEDGE, F = PFLOW, L = PLACE.L, K = L.knot, W = PLEDGE_SAY.walk, with_ = pledgeWith(); // prettier-ignore
  if (P.jam !== "stuck") return;
  hudLine("");
  stageShake(0.5, 0.7);
  sfx("pledgesnap", K.at, 0.5);
  sfx("pledgewake", [19, 10, 9], 0.7);
  for (let i = 0; i < 18; i++) fxSpark(K.at[0], K.at[1], K.at[2], (Math.random() - 0.5) * 4, 1.5 * Math.random(), (Math.random() - 0.5) * 4, 1.4, 0.8);
  F.v = how === "drop" ? 0.6 : 1.5;
  F.to = 0.85;
  score("wonder", 3);
  if (how === "drop") {
    P.jam = "gone";
    P.drop = { v: 0, t: 0 };
    factSet("pledge.mirror", "dropped");
    stagePlay({ id: "pledgemirror", shots: [{ t: 3.6, eyes: true, look: () => [K.at[0], Math.max(-9, K.at[1] - 0.8), K.at[2]], pull: 5 }], beats: [], done: () => 0 });
    worldAfter(5.4, () => with_ && pledgeSay("tamo", W.fell, 4));
    worldAfter(11, () => pledgeComes());
    return;
  }
  P.jam = "free";
  scoreHit("win");
  pledgeStrip("tangle"); // (the chair and the coat go their own way, the mirror hangs straight)
  if (P.hang) (P.hang.on = true), with_ && pledgeSay("tamo", W.freed, 3), hudLine("Hold on");
  else with_ && pledgeSay("tamo", W.teeth, 4);
}
function pledgeStrip(what) {
  const K = PLACE.L.knot;
  K.list = K.list.filter(b => !b[what]);
  K.hard = null;
  K.dirty = true;
}
// (crosswise at the back of the car)
function pledgePark() {
  const K = PLACE.L.knot;
  PLEDGE.jam = "down";
  pledgeStrip("tangle"), pledgeStrip("rail");
  K.room = PLACE.rooms.find(q => q.name === "pledgecar") || K.room;
  K.mat.set([0, 0, 1, 0, 0, 1, 0, 0, -1, 0, 0, 0, -1.44, 1.63, 9, 1]);
  vset(K.at, -1.44, 1.63, 9);
}
// what Tamo says when your number is near
const pledgeComes = () => { if (PLEDGE.phase !== "river") return; const W = PLEDGE_SAY.walk; hudLine(`Find number ${PLEDGE_NO} in the river`); if (pledgeWith() && PLEDGE.phase === "river") actorRun("tamo", [["look", () => pledgeCradle().at], ["when", () => pledgeCradle().s > 18 && pledgeCradle().s < 40], ["say", W.comes, 3], ["when", () => PLEDGE.took], ["wait", 99]]); }; // prettier-ignore
// it comes past the lift: lifted down, and in. Up with him, not into the hole
function pledgeStand() {
  const K = PLACE.L.knot;
  sfx("pledgecrash", K.at, 0.3);
  pledgePark();
  factSet("pledge.mirror", "saved");
  PFLOW.to = 0.85;
  hudLine(`Find number ${PLEDGE_NO} in the river`);
  if (pledgeWith()) pledgeSay("tamo", PLEDGE_SAY.walk.stood, 4);
  worldAfter(4.5, pledgeComes);
}
// (the string that let go)
function pledgeLooseTick(dt) {
  const q = PLEDGE.loose;
  if (!q || PLEDGE.rain) return void (PLEDGE.loose = null);
  const M = q.m.mat;
  q.v += 9.8 * dt;
  q.m.hidden = false;
  M[13] -= q.v * dt;
  q.m.at[1] = M[13];
  const a = Math.min(1.4, (q.a = (q.a || 0) + dt * 1.5)), h = len2(M[0], M[2]) || 1, nx = -M[2] / h, nz = M[0] / h, s = Math.sin(a), c = Math.cos(a); // prettier-ignore
  (M[4] = nx * s), (M[5] = c), (M[6] = nz * s), (M[8] = nx * c), (M[9] = -s), (M[10] = nz * c);
  if (M[13] < -12.8) ((q.m.hidden = true), (PLEDGE.loose = null), sfx("pledgecrash", [q.m.at[0], -10, q.m.at[2]], 0.9));
}
function pledgeKnotTick(dt) {
  if (PLEDGE.loose) pledgeLooseTick(dt);
  const P = PLEDGE, F = PFLOW, L = PLACE.L, K = L.knot; // prettier-ignore
  if (P.phase === "river" && !P.jam && !STAGE.on && F.v > 0.3 && pledgeKnotS() > PJAM && pledgeKnotS() < PJAM + 2) pledgeJam();
  if (P.jam === "down") return void (K.hidden = false);
  if (!P.jam) {
    // (it hangs in the river from the start: you may have seen it come)
    const s = pledgeKnotS();
    K.hidden = P.phase !== "river" || P.rain || s < 0.7 || s > 60;
    if (!K.hidden) (pledgeAt(K, PLEDGE_WAY, s, 0.05 * Math.sin(F.t)), (L.river[7].hidden = true));
    return;
  }
  P.jamT += dt;
  if (P.drop) {
    const d = P.drop, M = K.mat; // prettier-ignore
    d.t += dt;
    d.v += 9.8 * dt;
    M[13] -= d.v * dt;
    K.at[1] = M[13];
    const a = d.t * 1.1, c = Math.cos(a), q = Math.sin(a); // prettier-ignore
    (M[4] = 0), (M[5] = c), (M[6] = q), (M[8] = 0), (M[9] = -q), (M[10] = c), (M[0] = -1), (M[1] = M[2] = 0);
    if (M[13] < -12.6) {
      (P.drop = null), (K.hidden = true);
      sfx("pledgemirror", [K.at[0], -9, K.at[2]], 1);
      stageShake(0.2, 0.5);
      for (let i = 0; i < 40; i++) fxSpark(K.at[0], -11.5, K.at[2], (Math.random() - 0.5) * 7, 4 + 5 * Math.random(), (Math.random() - 0.5) * 7, 1, 1.4);
    }
    return;
  }
  if (P.jam === "gone") return void (K.hidden = true);
  const s = pledgeKnotS();
  K.hidden = false;
  P.cock = (P.cock ?? 0.5) + ((P.jam === "stuck" ? 0.5 : 0) - (P.cock ?? 0.5)) * Math.min(1, dt * 3);
  pledgeAt(K, PLEDGE_WAY, s, P.cock * 0.4 + 0.03 * Math.sin(F.t * 1.1));
  // (stuck, it has swung crosswise: from the lift you look straight into it)
  const M = K.mat, y = -2.5 * P.cock + 0.05 * Math.sin(F.t * 0.7) * P.cock, yc = Math.cos(y), ys = Math.sin(y); // prettier-ignore
  for (let j = 0; j < 3; j++) { const a = M[j], b = M[8 + j]; (M[j] = a * yc + b * ys), (M[8 + j] = b * yc - a * ys); } // prettier-ignore
  if (P.jam !== "free") return;
  // it comes down to the lift, slower there, so that there are hands enough
  F.to = s > 20.6 && s < 29.5 ? 0.42 : 0.85;
  if (s > 21) pledgeOnce("mdown", () => (hudLine("Lift the mirror down, into the lift"), pledgeWith() && pledgeSay("tamo", PLEDGE_SAY.walk.down, 4)));
  if (s > 31) ((P.jam = "gone"), factSet("pledge.mirror", "lost"), pledgeWith() && pledgeSay("tamo", PLEDGE_SAY.walk.went, 3.4), worldAfter(3, pledgeComes));
}
// ---- hand over hand ----
function pledgeOut() {
  const P = PLEDGE;
  if (P.hang || P.ride) return;
  P.hang = { s: clamp(20.7, 0, 22), t: 0, v: 0, x: BODY.x, y: BODY.y, z: BODY.z, next: 2.6, warn: 0, slip: 0, go: 0, on: false };
  PLACE.L.barM.hidden = false;
  sfx("rattle", null, 1);
  for (const s of [-1, 1]) handTouch(s, { at: () => pledgeBar(s), n: () => [0, -1, 0], form: "grip" }, 0.4); // prettier-ignore
  hudTell("Walk to go along the chain. When it creaks, hang still", 5);
  if (pledgeWith()) pledgeSay("tamo", PLEDGE_SAY.walk.out, 4.4);
}
function pledgeHangTick(dt) {
  const P = PLEDGE, H = P.hang, L = PLACE.L, F = PFLOW; // prettier-ignore
  if (!H) return;
  H.t += dt;
  const M = L.rideM.mat, b = P.busy && !H.on; // prettier-ignore
  // which way you look says which way is on
  const along = Math.cos(BODY.yaw) * M[0] + Math.sin(BODY.yaw) * M[2], want = H.on || b || H.t < 0.6 || H.slip > 0 ? 0 : INPUT.f * (along >= 0 ? 1 : -1) * (isFrom("thief") ? 1.25 : 0.92); // prettier-ignore
  H.v += clamp(want - H.v, -dt * 5, dt * 5);
  if (H.on) H.s += F.v * dt;
  else {
    H.s = clamp(H.s + H.v * dt, PJAM + 0.95, 22);
    if (Math.floor(H.s / 0.5) !== H.hand) ((H.hand = Math.floor(H.s / 0.5)), H.t > 0.7 && sfx("rattle", null, 0.45));
    // the stuck chain gives by jerks: it creaks first
    if (H.t > 1 && H.s < 19.4 && !b && (H.next -= dt) < 0) {
      if (!H.warn) ((H.warn = 0.95), sfx("pledgecreak", [M[12], M[13], M[14]], 1), stageShake(0.12, 0.9));
      if (Math.random() < 0.6) fxSpark(M[12] - 0.6 * M[0], M[13] + 0.1, M[14], (Math.random() - 0.5) * 2, 0.5, (Math.random() - 0.5) * 2, 0.8, 0.5);
      if ((H.warn -= dt) <= 0) {
        const bad = Math.abs(H.v) > 0.25;
        H.warn = 0;
        H.next = 3.1;
        sfx("pledgelever", [M[12], M[13], M[14]], bad ? 1 : 0.6);
        stageShake(bad ? 0.8 : 0.3, 0.5);
        if (bad) ((H.slip = 0.55), (P.slips = (P.slips || 0) + 1), sfx("cloth", null, 1), pledgeOnce("slip", () => hudTell("One hand off. Hang still when it creaks", 3)));
      }
    }
    if (H.slip > 0) ((H.slip -= dt), (H.s = Math.min(21, H.s + 3.2 * dt)));
  }
  pledgeAt(L.barM, PLEDGE_WAY, H.s, 0.06 * Math.sin(H.t * 2.1) + (H.slip > 0 ? 0.35 : 0));
  L.rideM.mat.set(L.barM.mat);
  const k = smooth(Math.min(1, H.t / 0.7)); // prettier-ignore
  BODY.x = lerp(H.x, M[12], k);
  BODY.z = lerp(H.z, M[14], k);
  BODY.y = lerp(H.y, M[13] - 2.86 - 0.05 * Math.abs(Math.sin(H.s * Math.PI * 2)) - (H.slip > 0 ? 0.3 * smooth(H.slip / 0.55) : 0), k);
  BODY.vx = BODY.vy = BODY.vz = BODY.pace = 0;
  BODY.ground = true;
  vset(BODY.old, BODY.x, BODY.y, BODY.z);
  MOVE.kind = "";
  vset(MOVE.ok, 3.2, 0, 8.6), vset(MOVE.ok2, 3.2, 0, 8.6);
  if (H.on ? H.s > 21.6 : H.t > 1.2 && H.s > 21.2) pledgeDown();
}
function pledgeDown() {
  if (!PLEDGE.hang) return;
  PLEDGE.hang = null;
  PLACE.L.barM.hidden = true;
  for (const s of [-1, 1]) handFree(s);
  sfx("cloth", null, 0.8);
}

// ---------- light ----------
// how bright what comes back off all walls is (1: as built)
function pledgeAmb(k) {
  const r = PLACE.rooms[0], P = PLEDGE; // prettier-ignore
  if (P.amb === k || !PLACE.light) return;
  P.amb = k;
  gl.bindBuffer(gl.UNIFORM_BUFFER, PLACE.light);
  gl.bufferSubData(gl.UNIFORM_BUFFER, r.id * 48, new Float32Array([r.amb[0] * k, r.amb[1] * k, r.amb[2] * (0.35 + 0.65 * k)]));
}
const pledgeLamps = (n, on) => { for (const l of PLACE.L.lv[n]) l.on = on; }; // prettier-ignore
const pledgeTint = (l, c) => ((l.c = c), (l.burn = lampBurn(l)));
function pledgeAim(l, x, y, z, dx, dy, dz) {
  vset(l.at, x, y, z);
  vset(l.dir, dx, dy, dz);
  l.mat = lampMat(l);
}

// ---------- the way up when it falls: points, and how far along it you are ----------
const PLEDGE_UP = [[9.4, 0, 17.1], [3.4, 3.6, 17.1], [1.5, 3.6, 16.6], [1.5, 3.6, 1.3], [7.6, 3.6, 1.0], [12.6, 7.2, 1.0], [18.2, 7.2, 1.3], [18.2, 7.2, 10.8], [19.1, 10.8, 15.9], [18.6, 10.8, 16.8], [1.2, 10.8, 16.8], [1.2, 10.8, 9.1], [-0.7, 10.8, 9]]; // prettier-ignore
const PLEDGE_UPS = PLEDGE_UP.map((p, i) => PLEDGE_UP.slice(1, i + 1).reduce((n, q, k) => n + len3(q[0] - PLEDGE_UP[k][0], q[1] - PLEDGE_UP[k][1], q[2] - PLEDGE_UP[k][2]), 0)); // prettier-ignore
function pledgeWhere(x, y, z) {
  let best = 1e9, at = 0; // prettier-ignore
  for (let i = 1; i < PLEDGE_UP.length; i++) {
    const a = PLEDGE_UP[i - 1], b = PLEDGE_UP[i], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = d[0] * d[0] + d[1] * d[1] + d[2] * d[2]; // prettier-ignore
    const k = clamp(((x - a[0]) * d[0] + (y - a[1]) * d[1] + (z - a[2]) * d[2]) / l, 0, 1), e = len3(a[0] + d[0] * k - x, (a[1] + d[1] * k - y) * 2, a[2] + d[2] * k - z); // prettier-ignore
    if (e < best) ((best = e), (at = PLEDGE_UPS[i - 1] + k * (PLEDGE_UPS[i] - PLEDGE_UPS[i - 1])));
  }
  return at;
}
function pledgeSpot(s) {
  let i = 1;
  while (i < PLEDGE_UPS.length - 1 && PLEDGE_UPS[i] < s) i++;
  const k = clamp((s - PLEDGE_UPS[i - 1]) / (PLEDGE_UPS[i] - PLEDGE_UPS[i - 1]), 0, 1), a = PLEDGE_UP[i - 1], b = PLEDGE_UP[i]; // prettier-ignore
  return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k), Math.atan2(b[2] - a[2], b[0] - a[0])];
}

// ---------- the place opens ----------
function pledgeReady() {
  const P = PLEDGE, L = PLACE.L; // prettier-ignore
  if (PLACE !== SCENES.place) sceneOpen();
  const how = P.how || fact("pledge.how") || "bought";
  pledgeLong = PLEDGE_WAY.long + PLEDGE_HIDE;
  Object.assign(P, { on: true, phase: "", t: 0, how, foes: [], work: null, made: false, ride: null, rain: false, peace: false, way: "", whole: false, took: false, busy: null, amb: 1, said: {}, best: 0, freed: false, pinned: false, killed: false, over: false, dead: 0, rode: false, armed: false, kept: P.kept && P.back ? P.kept : [], lift: 0, deal: "", came: false, torchT: 0, refused: false, dealt: false, loud: false, callT: 0, alone: 0, end: "", hits: 0, near: null, lever: false, jam: "", hang: null, drop: null, cock: 0.5, slips: 0, books: "", heave: 0, rodeDrop: false }); // prettier-ignore
  Object.assign(PFLOW, { s: -14, v: 0, to: 0, t: 0, link: 0, set: false });
  PLACE.uses.length = 0;
  pledgeStops();
  // (where eyes and falling bodies end over the hole; and the pieces' own times)
  for (const f of L.falls) if (f !== L.trap && f !== L.pin && f !== L.after && f !== L.stood) f.p = Math.max(0.5, pledgeWhere(...f.to) - 6.2);
  L.great.on = 0;
  for (const l of L.over) l.on = 0;
  // (his lamps burn low when nobody is here)
  L.lv.forEach((v, i) => v.forEach(l => (l.on = i ? 0.55 : 0.85)));
  for (const l of [...L.over, ...L.lv.flat()]) if (l.fail === "stutter") l.fail = null;
  L.mark.reach = 3.5;
  L.torch.forEach(q => (q.lamp.reach = 14));
  L.deep.on = 1;
  L.house.on = 1;
  L.lift.v = 0;
  pledgeFlow(0);
  pledgeUsesMake();
  if (P.back) (pledgeSet(P.back), (P.back = ""));
  else {
    P.phase = "quiet";
    BODY.x < -0.2 && BODY.x > -1.7 ? pledgeArrive() : (bodyPlace(-0.95, 9.0, 0, 0), pledgeArrive());
  }
}
function pledgeStops() {
  raidStop(PLEDGE_VOID[0], -4.7, PLEDGE_VOID[1], PLEDGE_VOID[2], -4.4, PLEDGE_VOID[3]);
}
// ---- save: how far; you come back to where that part begins ----
const pledgeKeep = () => ({ phase: { break: "run", up: "run" }[PLEDGE.phase] || PLEDGE.phase, how: PLEDGE.how, kept: PLEDGE.kept, whole: PLEDGE.whole, way: PLEDGE.way, best: PLEDGE.best, deal: PLEDGE.deal });
function pledgeBack(v) {
  if (!v || PLEDGE.going || !PLEDGE_PHASES.includes(v.phase)) return; // (going: you come down the lift now; an older time down here doesn't count)
  Object.assign(PLEDGE, { how: v.how, kept: v.kept || [], way: v.way || "", deal: v.deal || "" });
  PLEDGE.keepWhole = v.whole;
  PLEDGE.keepBest = v.best || 0;
  pledgeSet(v.phase);
}
// put everything where phase `id` begins
function pledgeSet(id) {
  const P = PLEDGE, L = PLACE.L, T = pledgeMan(), with_ = pledgeWith(); // prettier-ignore
  P.lift = 0;
  P.said = {};
  hudLine("");
  STAGE.title = 0;
  PFLOW.s = id === "river" ? -20 : 52;
  pledgeDown();
  Object.assign(P, { jam: "", drop: null, books: "", heave: 0 });
  if (id !== "river" && id !== "quiet") {
    P.jam = fact("pledge.mirror") === "saved" ? "free" : "gone";
    if (P.jam === "free") pledgePark();
  }
  L.lift.shut.up = L.lift.shut.to = 0;
  pledgeRibsGone();
  const man = (x, z, yaw) => T && with_ && ((T.hidden = false), delete SCENES.actors.tamo, personPlace(T, x, z, yaw), (T.pos[0] = x), (T.pos[2] = z)); // prettier-ignore
  if (id === "quiet") return void ((P.phase = "quiet"), bodyPlace(1.1, 9, 0, 0), man(1.4, 10.6, -1), pledgeLead());
  P.phase = id;
  P.t = 0;
  if (id === "river") (bodyPlace(1.3, 11.2, -0.8, 0), man(1.3, 9.6, -0.6), pledgeRiverOn(true), hudLine(`Find number ${PLEDGE_NO} in the river`));
  if (id === "bench") (bodyPlace(1.5, 3.4, -1.7, 0), man(0.6, 1.85, -1.2), pledgeRiverOn(true), (P.took = true), pledgeOff(pledgeCradle()), hudLine("Put the gun together on the bench"));
  if (id === "dark") {
    bodyPlace(1.6, 3.4, 1.2, 0);
    pledgeRiverOn(true);
    P.took = true;
    P.whole = !!P.keepWhole;
    if (pledgeCradle().special) pledgeOff(pledgeCradle());
    pledgeNight(0);
    if (T) T.hidden = true;
    P.t = 8.5;
    if (P.whole) pledgeLend();
    L.gunM.hidden = P.whole;
  }
  if (id === "run") {
    P.took = true;
    P.whole = !!P.keepWhole;
    if (P.whole) pledgeLend();
    P.best = P.keepBest || 0;
    pledgeRainStart(true);
    pledgeRunStart(true);
  }
}
function pledgeRibsGone() {
  const L = PLACE.L.lift;
  L.v = 0;
  L.rib.hidden = true;
  L.rib.at[1] = 40;
}

// ---------- 1. down, and quiet ----------
const pledgeOnce = (k, f) => { if (!PLEDGE.said[k]) ((PLEDGE.said[k] = true), f()); }; // prettier-ignore
function pledgeArrive() {
  const P = PLEDGE, L = PLACE.L.lift; // prettier-ignore
  // the car still goes down for some seconds; then the last rib slides up, and there it is
  Object.assign(L, { v: 1.5, s: 0, away: false });
  L.rib.hidden = false;
  P.lift = 0.001;
  score("dread", 5);
  sfx("lift", [-0.9, 1, 9], 0.8);
  const T = pledgeMan();
  if (T && pledgeWith()) ((T.hidden = false), personPlace(T, 1.35, 10.5, -1.0), personLook(T, "you"));
  hudLine("");
}
function pledgeArriveTick(dt) {
  const P = PLEDGE, L = PLACE.L.lift; // prettier-ignore
  if (!P.lift) return;
  P.lift += dt;
  if (P.lift > 3.6 && !L.away) (Object.assign(L, { away: true, s: 0, v: 0.55 }), score("wonder", 6));
  if (L.away) L.v = Math.min(1.5, L.v + dt * 0.4);
  if (P.lift > 7) {
    P.lift = 0;
    pledgeRibsGone();
    sfx("liftStop", [-0.9, 1, 9], 0.9);
    stageTitle("The Deep Pledge", "Forty years of what the Well could not buy back", 4.5);
    pledgeLead();
  }
}
function pledgeLead() {
  PLEDGE.going = false;
  if (!pledgeWith()) return void hudLine("Find what makes the rail go");
  const touch = (at, n) => ["touch", 1, at, n, 0.6, 0.3], rest = ["rest", 1, 0.5]; // prettier-ignore
  hudLine("Go with Tamo");
  const W = PLEDGE_SAY.walk;
  actorRun("tamo", [
    ["look", "you"], ["say", PLEDGE.how === "secret" ? W.squeezed : W.first, 3.2], ["when", () => BODY.x > 0.1, 0.2],
    ["look", [0.4, 1.2, 11]], ["face", Math.PI], ["say", W.shelf, 3.4], touch([0.44, 1.22, 10.9], [-1, 0, 0]), ["wait", 1.4], touch([0.44, 1.0, 10.7], [-1, 0, 0]), ["wait", 1.2],
    ["say", W.coats, 3.6], ["look", "you"], ["wait", 2.6], rest, ["walk", [[1.75, 11.2]], 0.85, 2.0], ["when", () => len2(BODY.x - 1.2, BODY.z - 11.2) < 3], ["look", "you"],
    ["call", () => ((PLEDGE.lever = true), hudLine("Throw the big lever in the switch house"))], ["say", W.lever, 3.2], ["look", [0.85, 1.2, 13.5]], ["wait", 2.4], ["look", "you"], ["wait", 16], ["say", W.wait, 3], ["wait", 999],
  ]); // prettier-ignore
}

// ---------- 2. the river ----------
function pledgeRiverOn(now) {
  const L = PLACE.L;
  L.lever.to = 0.6;
  if (now) ((L.great.on = 1), L.over.forEach(l => (l.on = 1)), (PFLOW.v = PFLOW.to = 0.85), (L.lever.a = 0.6), L.lv.forEach(v => v.forEach(l => (l.on = 0.8))));
}
function pledgeStart() {
  const P = PLEDGE, L = PLACE.L, T = pledgeMan(); // prettier-ignore
  P.phase = "river";
  P.t = 0;
  hudLine("");
  L.lever.to = 0.6;
  sfx("pledgelever", [0.85, 1, 13.5], 1);
  delete SCENES.actors.tamo;
  const light = (l, v) => () => ((l.on = v), sfx("lightsOn", l.at, 0.5)); // prettier-ignore
  PFLOW.s = -22;
  stagePlay({
    id: "pledgeriver",
    shots: [
      { t: 2.5, eyes: true, look: [19, 10, 9], pull: 2.2 },
      { t: 4.6, from: [3.3, 1.15, 11.9, 13, 6.2, 8.7, 1.16], to: [3.0, 1.35, 11.5, 11.4, 6.1, 8.8, 1.1], you: true },
      { t: 5.2, from: [0.62, 1.5, 5.6, 5.2, 3.3, 10.2, 1.12], to: [0.66, 1.55, 5.15, 4.5, 2.6, 9.7, 1.08] },
      { t: 1.2, eyes: true, look: () => [4, 2, 9.4], blend: 0 },
    ],
    beats: [
      [0.5, () => stageShake(0.35, 1.6)],
      [0.7, () => sfx("pledgewake", [19, 10, 9], 1)],
      [1.5, light(L.great, 0.35)], [1.62, light(L.great, 0)], [1.95, light(L.great, 1)],
      [2.0, () => scoreHit("reveal")],
      [2.1, () => pledgeRun(0.85), true],
      [3.4, light(L.over[1], 1)], [4.3, light(L.over[0], 1)],
      [5.2, () => pledgeWith() && pledgeFar("tamo", PLEDGE_SAY.walk.wakes, [0.5, 1.5, 12.5])],
    ],
    done: () => {
      L.great.on = 1;
      L.over.forEach(l => (l.on = 1));
      L.lv.forEach(v => v.forEach(l => (l.on = 0.8)));
      PFLOW.v = Math.max(PFLOW.v, 0.8);
      PFLOW.to = 0.85;
      stageSub("");
      hudLine(`Find number ${PLEDGE_NO} in the river`);
      score("wonder", 4);
      saveNow();
      if (!pledgeWith()) return void worldAfter(1.5, () => hudTell("The ticket on the empty gun says 2291. The tin plates count up as they come", 5));
      if (len2(T.pos[0] - 1.75, T.pos[2] - 11.2) > 1.5) personPlace(T, 1.75, 11.2, 2);
      const W = PLEDGE_SAY.walk;
      actorRun("tamo", [["say", W.number, 3.6], ["walk", [[1.25, 10.4]], 0.85, -0.5], ["look", () => [PLACE.L.river[8].at[0], 1.6, PLACE.L.river[8].at[2]]], ["wait", 4], ["say", W.river, 4], ["wait", 7], ["say", W.river2, 4.4], ["wait", 999]]);
    },
  }); // prettier-ignore
}
// what hangs there, when you put your hand on it
function pledgeRead(m) {
  const S = PLEDGE_SAY.things[m.special], T = pledgeMan(); // prettier-ignore
  if (!S) return;
  sfx("cloth", m.at, 0.7);
  const near = pledgeWith() && T && !T.hidden && ["river", "bench"].includes(PLEDGE.phase) && len2(T.pos[0] - BODY.x, T.pos[2] - BODY.z) < 7;
  near ? pledgeSay("tamo", S[0], 4.4) : hudTell(S[1], 5);
  m.read = true;
}
function pledgeKeepIt(m) {
  PLEDGE.kept.push(m.special);
  const near = pledgeWith() && PLEDGE.phase === "river";
  sfx("pickup", null, 0.8);
  pledgeOff(m);
  near ? pledgeSay("tamo", PLEDGE_SAY.walk.keep, 3) : hudTell("It goes with you. Somebody may still be looking for it", 4);
}
function pledgeWeapon(m) {
  const id = m.special;
  pledgeOff(m);
  sfx("pickup", null, 1);
  armGive(id);
  PLEDGE.armed = true;
  if (pledgeWith() && ["river", "bench"].includes(PLEDGE.phase)) pledgeSay("tamo", PLEDGE_SAY.walk.arm, 3);
}
function pledgeTake() {
  const P = PLEDGE, T = pledgeMan(); // prettier-ignore
  P.took = true;
  P.phase = "bench";
  P.t = 0;
  pledgeOff(pledgeCradle());
  PLACE.L.mark.on = 0;
  sfx("pledgetake", null, 1);
  scoreHit("turn");
  hudTell("A hammer and a slide, in a wire cradle, under ticket 2291. The same number is cut in the steel", 5);
  hudLine("Put the gun together on the bench in the corner");
  saveNow();
  if (!pledgeWith()) return;
  const W = PLEDGE_SAY.walk;
  actorRun("tamo", [["look", "you"], ["say", W.took, 3], ["wait", 1.6], ["walk", [[1.3, 8.6], [1.2, 3.2], [0.62, 1.8]], 1.05, -1.3], ["when", () => len2(BODY.x - 1.2, BODY.z - 1.9) < 1.9], ["say", W.bench, 3.4], ["look", [1.14, 0.9, 0.94]], ["touch", 1, [0.9, 0.9, 0.95], [0, -1, 0], 0.5, 0.4], ["wait", 99]]); // prettier-ignore
}

// ---------- 3. the bench, and the lamps ----------
const PLEDGE_BENCH = [1.14, 0.9, 0.94];
function pledgeFit() {
  // (the first time: the lamps go before it is done)
  if (PLEDGE.phase === "bench") return pledgeLights();
  PLEDGE.whole = true;
  sfx("dryclick" in SFX ? "dryclick" : "switch", PLEDGE_BENCH, 1);
  hudTell("It clicks. Eight in it. The Tack is a gun again", 4);
  PLACE.L.gunM.hidden = true;
  hudLine(pledgeTask());
  pledgeLend();
}
// yours for down here (the thing itself you get above: tamoUp)
function pledgeLend() {
  if (!GUN.have) return;
  if (!GUN.have.includes("tack")) GUN.have.push("tack");
  GUN.load.tack = GUNS.tack.load;
  gunTake("tack");
}
function pledgeLights() {
  const P = PLEDGE, L = PLACE.L, T = pledgeMan(); // prettier-ignore
  P.phase = "dark";
  P.t = 0;
  P.whole = false;
  L.gunM.hidden = false;
  hudLine("");
  score("dread", 2);
  const out = n => () => (pledgeLamps(n, 0), sfx("lightsOut", [10, PLEDGE_LV[n] + 2, 9], 1 - n * 0.12), stageShake(0.12, 0.3)); // prettier-ignore
  const W = PLEDGE_SAY.night;
  if (T && pledgeWith()) delete SCENES.actors.tamo;
  stagePlay({
    id: "pledgelights",
    shots: [{ t: 1.4, eyes: true, look: PLEDGE_BENCH, pull: 5 }, { t: 5.6, from: [3.9, 1.2, 3.8, 12, 9.4, 11, 1.25], to: [3.6, 1.35, 3.5, 11, 6.6, 11.4, 1.2] }, { t: 2.8, eyes: true, look: [6, 1.4, 15], pull: 3.4 }],
    beats: [
      [2.0, () => (out(3)(), (L.over[1].on = 0.1)), true], [3.3, () => (out(2)(), (L.over[0].on = 0.06)), true], [4.6, out(1), true],
      [2.3, () => pledgeWith() && pledgeSay("tamo", W.lamps, 2)],
      [5.0, () => sfx("pledgesteps", [4, 7, 12], 0.9)],
      [5.3, () => pledgeWith() && pledgeSay("tamo", W.key, 2.4)],
      [5.8, () => ((L.great.on = 0.45), sfx("lightsOut", [19, 11, 9], 0.6)), true],
      [6.6, out(0), true],
      [7.6, () => pledgeWith() && pledgeSay("tamo", W.coats, 3.6)],
    ],
    tick: t => t > 5.6 && t < 5.9 && (P.torchT = 0.001),
    done: () => {
      pledgeNight(1);
      stageSub("");
      if (T && pledgeWith()) actorRun("tamo", [["wait", 1.2], ["walk", [[2.4, 1.9], [5.4, 1.1], [13.4, 1.1]], 1.3, 0], ["call", p => (p.hidden = true)]]);
      worldAfter(2.4, () => hudTell("Up the stair behind them is the way out. Ride over with the coats; step out and talk; or fight: a small pistol, a hammer and a guard's stick hang on the rail", 9));
      saveNow();
    },
  }); // prettier-ignore
}
// the dark, as it stays
function pledgeNight(k) {
  const L = PLACE.L;
  for (const n of [0, 1, 2, 3]) pledgeLamps(n, 0);
  L.great.on = 0.45;
  L.over[0].on = 0.34;
  L.over[1].on = 0.5;
  L.bench.on = 0.16;
  // (the pump lamps far down never go out: now you see them. They light what hangs over the drop from under it, and the edges)
  L.deep.on = 2.2;
  L.deep.reach = 20;
  pledgeTint(L.deep, [0.26, 0.66, 0.95]);
  pledgeAim(L.deep, 10, -5, 9, 0, 1, 0.01);
  pledgeAmb(1.3);
  score("hunt", 3);
  hudLine(pledgeTask());
  PFLOW.to = 0.85;
  void k;
}
const pledgeTask = () => (PLEDGE.whole || !PLEDGE.took ? "Get to the stair on the far side" : "Get to the stair on the far side. The gun lies on the bench, half made");

// ---------- 4. three people in the dark ----------
function pledgeCome() {
  const P = PLEDGE;
  P.came = true;
  P.foes.forEach((f, i) => {
    foeBack(f, ...PLEDGE_FOOT[i], -1.57);
    Object.assign(f, { awake: false, wary: false, seen: 0, state: "idle", way0: f.post.way, wayN: 0, stay: 0.4 + i, home: [...PLEDGE_FOOT[i], -1.57], ways: 0, knee: false });
  });
  const S = PLEDGE_SAY.night, line = (t, who, text) => worldAfter(t, () => P.phase === "dark" && !P.peace && !P.foes.some(f => f.awake) && pledgeSay(who, text, 3)); // prettier-ignore
  line(0.8, "sethe", fact("tamo.sethe") === "promised" ? S.promised : S.call), line(6, "sethe", S.number), line(13, "mott", S.move), line(15.6, "sethe", S.always), line(24, "bren", S.bread), line(33, "sethe", S.last);
}
// the torches: on the gallery over you first, coming down; then in their hands
function pledgeTorches(dt) {
  const P = PLEDGE, L = PLACE.L; // prettier-ignore
  if (P.torchT && P.torchT < 90) P.torchT += dt;
  L.torch.forEach((q, i) => {
    const f = P.foes[i], M = q.m.mat; // prettier-ignore
    if (P.phase !== "dark" || (!P.torchT && !P.came)) return void ((q.lamp.on = 0), (q.m.hidden = true));
    if (!P.came) {
      // along the first gallery and down the stair
      const s = clamp((P.torchT - 0.6 - i * 0.8) * 2.1, 0, 99), k = PLEDGE_UPS[3] - 7 - s, at = pledgeSpot(Math.max(0, k)); // prettier-ignore
      q.m.hidden = false;
      q.lamp.on = P.torchT > i * 0.5 ? 1 : 0;
      const a = at[3] + Math.PI + 0.5 * Math.sin(P.torchT * 1.3 + i * 2), y = at[1] + 1.15; // prettier-ignore
      vset(q.m.at, at[0], y, at[2]);
      pledgeAim(q.lamp, at[0], y, at[2], Math.cos(a), -0.28 + 0.1 * Math.sin(P.torchT * 2 + i), Math.sin(a));
    } else {
      const on = f && !f.off && !f.dead && !f.knee; // prettier-ignore
      q.lamp.on = on ? 1 : 0;
      q.m.hidden = !on;
      if (!on) return;
      const p = f.p, a = p.yaw + (f.awake || P.peace ? 0 : 0.35 * Math.sin(PFLOW.t * 0.9 + i * 2)), c = Math.cos(a), s = Math.sin(a), y = 1.32 * p.k; // prettier-ignore
      vset(q.m.at, p.pos[0] + c * 0.2 + s * 0.2, y, p.pos[2] + s * 0.2 - c * 0.2);
      pledgeAim(q.lamp, q.m.at[0], y, q.m.at[2], c, -0.16, s);
    }
    const d = q.lamp.dir, l = len2(d[0], d[2]) || 1; // prettier-ignore
    (M[0] = d[0]), (M[1] = d[1]), (M[2] = d[2]), (M[8] = -d[2] / l), (M[10] = d[0] / l), (M[12] = q.m.at[0]), (M[13] = q.m.at[1]), (M[14] = q.m.at[2]);
  });
}
// what they can make of you
function pledgeNotice(f, d) {
  const P = PLEDGE;
  if (P.phase !== "dark" || P.peace || STAGE.on) return 0;
  const thief = isFrom("thief") ? 0.6 : 1;
  if (P.ride) return d < 1.1 ? 0.35 * thief : 0;
  if (P.near && P.near.d < 0.6) return BODY.low > 0.5 || BODY.pace < 0.25 ? (d < 1.4 ? 1 : 0.04) * thief : 0.45 * thief;
  return thief;
}
{
  // (awake, they lose you too when you go in among the coats)
  const was = bodyHidden;
  bodyHidden = (x, z) => (pledgeHere() && PLEDGE.ride && len2(BODY.x - x, BODY.z - z) > 2.2 ? PLEDGE.ride.t > 1 : was(x, z));
}
function pledgePeace() {
  const P = PLEDGE;
  P.peace = true;
  for (const f of P.foes) if (!f.off && !f.dead) Object.assign(f, { awake: false, seen: 0, state: "idle", blow: null, charge: 0, ways: 0, way0: null, home: [f.p.x, f.p.z, Math.atan2(BODY.z - f.p.z, BODY.x - f.p.x)] }); // prettier-ignore
}
function pledgeWar() {
  const P = PLEDGE;
  P.peace = false;
  P.way = "fight";
  P.refused = true;
  for (const f of P.foes) if (!f.off && !f.dead) ((f.way0 = f.post.way), foeWake(f, true));
  score("fight", 1.5);
  hudLine("They want the gun more than you do. Hold them off");
}
function pledgeCall() {
  const f = pledgeFoe("sethe");
  pledgePeace();
  score("dread", 2);
  PLEDGE.way = "talk";
  talkOpen(f.p, pledgeTalk(), () => PLEDGE.refused || pledgeDeal());
}
// it is settled: she calls the big one to stop the rail, and that is what does it
function pledgeDeal() {
  const P = PLEDGE, S = PLEDGE_SAY.night; // prettier-ignore
  if (P.dealt) return;
  P.dealt = true;
  P.way = "talk";
  hudLine("");
  pledgeSay("sethe", S.stop, 3);
  const b = pledgeFoe("bren");
  if (b && !b.dead) ((b.home = [3.4, 5.6, 0]), navWay(b, 3.4, 5.6));
  worldAfter(3.4, () => pledgeBreak());
}
function pledgeKneel(f) {
  const P = PLEDGE, p = f.p; // prettier-ignore
  Object.assign(f, { knee: true, dead: false, hp: 1, awake: false, state: "idle", blow: null, charge: 0, seen: 0 });
  pledgePeace();
  FOES.list = FOES.list.filter(g => g !== f);
  const i = PEOPLE.indexOf(f.body);
  if (i >= 0) PEOPLE.splice(i, 1);
  PEOPLE.push(p);
  f.tool.hidden = f.tip.hidden = true;
  Object.assign(p, { crouchWant: 1.25, leanWant: 0.3, path: null });
  (armRest(p, 0, 0.3), armHold(p, 1, [0.12, 0.05, 0.16], [0.6, -0.2, 0.7], [0, 0, -1], 0.4, 0.5));
  sfx("toolFall", p.pos, 1);
  P.way = "fight";
  score("dread", 2);
  worldAfter(1.0, () => pledgeSay("sethe", PLEDGE_SAY.night.enough, 3));
  worldAfter(3.6, () => pledgeSay("mott", PLEDGE_SAY.night.leave, 2.6));
  worldAfter(6.4, () => pledgeBreak());
}
function pledgeDark(dt) {
  const P = PLEDGE;
  if (!P.came && P.made && P.t > 9.4 && !STAGE.on) pledgeCome();
  if (P.t > 7 && !P.torchT) P.torchT = 6;
  P.near = pledgeNear();
  if (!P.came || P.dealt || STAGE.on) return;
  const up = P.foes.some(f => f.awake && !f.dead);
  if (up && !P.loud) ((P.loud = true), score("fight", 1.2), pledgeOnce("cut", () => pledgeSay("bren", PLEDGE_SAY.night.see, 2.4)));
  if (!up && P.loud && !P.peace) ((P.loud = false), score("hunt", 3));
  // off up the stair, unseen or not: from there the big one's cutter goes into the chain
  if (BODY.y > 1.5 && !P.peace) return ((P.way = P.refused || P.foes.some(f => f.dead || f.hp < f.K.hp) ? "fight" : "quiet"), pledgeBreak());
  // everybody is down but she never knelt (she is at the far end): then she does
  const s = pledgeFoe("sethe");
  if (P.foes.filter(f => f.dead).length > 1 && !s.knee && !s.dead) {
    P.alone = (P.alone || 0) + dt;
    if (P.alone > 1.5) pledgeKneel(s);
  }
}

// ---------- 5. it breaks ----------
function pledgeBreak() {
  const P = PLEDGE, L = PLACE.L; // prettier-ignore
  if (P.phase !== "dark") return;
  P.phase = "break";
  P.t = 0;
  P.peace = true;
  pledgeLet();
  if (TALK.on) ((TALK.done = null), talkShut());
  factSet("pledge.fell", true);
  hudLine("");
  score("run", 1);
  const at = [18.9, 10.2, 9], spark = n => { for (let i = 0; i < n; i++) fxSpark(at[0] - 0.4, at[1], at[2], -1 - 3 * Math.random(), 1.5 * Math.random(), (Math.random() - 0.5) * 3, 1.4, 0.7); }; // prettier-ignore
  const why = { quiet: PLEDGE_SAY.night.cut, talk: PLEDGE_SAY.night.brake, fight: PLEDGE_SAY.night.cutter }[P.way] || PLEDGE_SAY.night.cutter;
  stagePlay({
    id: "pledgebreak",
    shots: [
      { t: 3.1, from: [15.3, 11.0, 6.0, 19.2, 10.2, 9.2, 0.95], to: [15.7, 10.9, 6.5, 19.0, 10.1, 9.1, 0.8] },
      { t: 4.4, from: [3.3, 1.5, 14.9, 11.5, 6.6, 8.6, 1.22], to: [2.9, 1.4, 15.3, 10.6, 4.4, 8.8, 1.24], shake: 0.35, you: true },
      { t: 1.5, eyes: true, look: () => [BODY.x + 3, 9, 9], shake: 0.4 },
    ],
    beats: [
      [0.1, () => (pledgeFar(...why), (L.great.on = 0.2)), true],
      [0.7, () => (spark(6), sfx("pledgestrain", at, 1))], [1.3, () => spark(8)], [1.8, () => spark(10)],
      // (every lamp in the shaft comes on at once: what held the rail holds the lamps too)
      [3.05, () => (pledgeSurge(), P.foes.forEach(f => f.off || f.dead || f.knee || foeAway(f)), sfx("lightsOn", [10, 8, 9], 1)), true],
      [2.3, () => ((PFLOW.to = PFLOW.v = 0), spark(26), sfx("pledgesnap", at, 1), scoreHit("blow"), stageShake(1, 0.9), pledgeRainStart())],
      [3.6, () => sfx("pledgefall", [10, 4, 9], 1)], [5.0, () => sfx("pledgefall", [6, 2, 9], 1)],
    ],
    done: () => (P.rain || pledgeRainStart(), stageSub(""), pledgeRunStart(false)),
  }); // prettier-ignore
}
function pledgeSurge() {
  const L = PLACE.L;
  L.great.on = 1;
  L.over.forEach((l, i) => Object.assign(l, { on: 0.9, fail: "stutter", failing: i ? 0.35 : 0.6 }));
  L.lv.forEach((v, i) => v.forEach((l, k) => ((l.on = 0.9), k % 2 && Object.assign(l, { fail: "stutter", failing: 0.5 }))));
  pledgeAmb(1.35);
}
// every string lets go when the slack reaches it. now: it all lies there already
function pledgeRainStart(now) {
  const P = PLEDGE, L = PLACE.L; // prettier-ignore
  P.rain = true;
  P.rainT = now ? 60 : 0;
  PFLOW.v = PFLOW.to = 0;
  if (P.jam !== "down") L.knot.hidden = true;
  L.river.forEach((m, i) => {
    m.go = m.hidden || m.lost ? 999 : 0.05 + Math.abs(m.s - 3) / 17 + 0.25 * hash(i * 3.3); // (first a wave down the line; what still holds on lets go later, while you climb)
    if (!m.hidden && m.s > 9 && hash(i * 7.7) < 0.42) m.go += 4 + 24 * hash(i * 5.9);
    Object.assign(m, { vy: 0, vx: (hash(i) - 0.5) * 1.6, vz: (hash(i * 2.1) - 0.5) * 1.6, spin: 0, lies: false });
    if (now) m.hidden = true;
  });
  L.rings.forEach((m, i) => {
    const R = PLEDGE_RINGS.indexOf(m.ring);
    Object.assign(m, { go: [2.6, 16, 1.2][R] + ((i * 0.61) % 1) * [2.5, 9, 1][R], vy: 0, vx: (hash(i) - 0.5) * 1.2, vz: (hash(i * 2.1) - 0.5) * 1.2, spin: 0, lies: false });
    if (now) m.hidden = true;
  });
  if (now) pledgeSurge();
}
function pledgeRain(dt) {
  const P = PLEDGE, L = PLACE.L; // prettier-ignore
  P.rainT += dt;
  for (const list of [L.river, L.rings])
    for (const m of list) {
      if (m.hidden || m.lies || P.rainT < m.go) continue;
      const M = m.mat;
      m.vy -= 9.8 * dt;
      m.spin += dt * 2.4;
      M[12] += m.vx * dt, M[13] += m.vy * dt, M[14] += m.vz * dt; // prettier-ignore
      const y = M[13], x = M[12], z = M[14], hole = pledgeIn(x, z, PLEDGE_VOID), floor = hole ? -13.4 : x > 17.6 && y > 6.6 ? 7.3 : (x < 2.4 || (z < 2.4 && x < 8)) && y > 3.3 ? 3.7 : 0.1; // prettier-ignore
      // it tips over as it falls, and lies on its side
      const a = Math.min(1.5, m.spin * (0.7 + 0.5 * hash(m.go * 9))) * (m.vx > 0 ? 1 : -1), h = len2(M[0], M[2]) || 1, nx = -M[2] / h, nz = M[0] / h, s = Math.sin(a), c = Math.cos(a); // prettier-ignore
      (M[4] = nx * s), (M[5] = c), (M[6] = nz * s), (M[8] = nx * c), (M[9] = -s), (M[10] = nz * c);
      if (y < floor + 0.12) {
        m.lies = true;
        (M[0] /= h), (M[2] /= h), (M[1] = 0);
        M[13] = floor + 0.14;
        if (hole) m.hidden = true;
        else {
          const e = m.vx > 0 ? 1.5 : -1.5, q = Math.sin(e), w = Math.cos(e); // prettier-ignore
          (M[4] = nx * q), (M[5] = w), (M[6] = nz * q), (M[8] = nx * w), (M[9] = -q), (M[10] = nz * w);
        }
        if ((P.hits = (P.hits || 0) + 1) % 4 === 0) sfx("pledgecrash", [x, y, z], 0.5);
      }
      for (let k = 0; k < 3; k++) m.at[k] = M[12 + k];
    }
}

// ---------- 6. up ----------
function pledgeRunStart(again) {
  const P = PLEDGE, L = PLACE.L, T = pledgeMan(), s = pledgeFoe("sethe"); // prettier-ignore
  P.phase = "run";
  P.t = 0;
  P.peace = true;
  for (const f of P.foes) f !== s && !f.off && !f.dead && foeAway(f);
  if (s) (foeAway(s), PEOPLE.includes(s.p) && PEOPLE.splice(PEOPLE.indexOf(s.p), 1));
  pledgeSurge();
  PLACE.rooms[0].haze = 0.006;
  hudLine("Up. The stair, before it all comes down");
  score("run", 1);
  worldNear("well");
  if (again) {
    // (what lay behind you is gone already)
    for (const m of L.slabs) if (m.k < 0 && P.best > m.p) (pledgeSlab(m), (m.k = 9), (m.hidden = true));
    for (const f of L.falls) if (f.k < 0 && f.p >= 0 && P.best > f.p) ((f.k = 1), (f.hidden = false), vset(f.at, ...f.to), f === L.books && P.best > PLEDGE_UPS[7] + 2 && ((f.hidden = true), vset(f.at, 0, -40, 0)));
    const q = pledgeSpot(P.best);
    bodyPlace(q[0], q[2], q[3], q[1]);
  }
  // who is on the way up ahead of you: he under a rack on the first gallery, she with an arm in the chain on the second
  if (T && pledgeWith() && !P.pinned) {
    Object.assign(T, { hidden: false, base: PLEDGE_LV[1], crouchWant: 0, leanWant: 0 });
    delete SCENES.actors.tamo;
    personPlace(T, 0.8, 3.45, Math.PI / 2);
    personSeated(T, { x: 0.8, z: 3.35, h: PLEDGE_LV[1] + 0.06, yaw: Math.PI / 2 });
    for (const i of [0, 1]) armTouch(T, i, [0.8 + (i ? -0.14 : 0.14), PLEDGE_LV[1] + 0.66, 3.86], [0, 0, 1], 0.3, 0.6);
    Object.assign(L.pin, { hidden: false, k: 1 });
    vset(L.pin.at, 0.8, PLEDGE_LV[1] + 0.2, 4.45);
  }
  if (s && !P.freed) {
    const p = s.p;
    p.hidden = false;
    PEOPLE.push(p);
    delete SCENES.actors.sethe;
    Object.assign(p, { base: PLEDGE_LV[2], crouchWant: 0, leanWant: 0.1, dead: false, path: null });
    personPlace(p, 19.15, 4.82, Math.PI / 2);
    personSeated(p, { x: 19.15, z: 4.72, h: PLEDGE_LV[2] + 0.06, yaw: Math.PI / 2 });
    for (const m of p.movers || []) m.hidden = false;
    armTouch(p, 1, [19.0, PLEDGE_LV[2] + 0.62, 5.4], [0, 0, 1], 0.3, 0.9);
    armTouch(p, 0, [19.35, PLEDGE_LV[2] + 0.6, 5.3], [0, 0, 1], 0.3, 0.5);
    Object.assign(L.trap, { hidden: false, k: 1 });
    vset(L.trap.at, 19.15, PLEDGE_LV[2] + 0.02, 5.5);
  }
  if (!STAGE.on) saveNow();
}
// a stretch of gallery goes
function pledgeSlab(m) {
  const r = PLACE.rooms[0];
  m.k = 0;
  m.hidden = false;
  m.vy = 0;
  m.tilt = 0;
  for (const b of PLACE.L.parts[m.part]) boxGone(b, r);
}
// the shelf of ticket books across the last stair: up on its feet (slow, and something comes down on you), or over the edge
function pledgeBooks(how) {
  const P = PLEDGE, m = PLACE.L.books; // prettier-ignore
  P.books = how;
  P.heave = 0;
  factSet("pledge.books", how);
  if (how === "kept") {
    sfx("pledgecrash", m.at, 0.8);
    m.hidden = true;
    vset(m.at, 0, -40, 0);
    Object.assign(PLACE.L.stood, { hidden: false, k: 1 });
    vset(PLACE.L.stood.at, ...PLACE.L.stood.to);
    return hudTell("Forty years of who left what. It stands", 3);
  }
  sfx("pledgestrain", m.at, 0.7);
  m.over = 0.0001;
}
function pledgeBooksTick(dt) {
  const P = PLEDGE, L = PLACE.L, m = L.books, b = P.busy; // prettier-ignore
  if (b && !P.books && m.k >= 1 && len3(b.at[0] - 18.7, 0, b.at[2] - 10.3) < 0.3) {
    P.heave = (P.heave || 0) + dt;
    // (it rises in your hands; and what stood on it, one floor up, comes after it)
    m.at[1] = PLEDGE_LV[2] + 0.12 * smooth(clamp(P.heave / 3, 0, 1));
    if (P.heave > 1.1 && L.after.k < 0) ((L.after.k = 0), (L.after.warn = 1.25), vset(L.after.to, BODY.x, PLEDGE_LV[2], BODY.z), sfx("pledgecreak", [BODY.x, 11, BODY.z], 1), hudTell("Over you! Step back", 1.6));
  }
  if (m.over) {
    m.over += dt;
    m.at[0] = 18.78 - 3.4 * smooth(clamp(m.over / 1.1, 0, 1));
    if (m.over < 0.5) m.at[1] = PLEDGE_LV[2] + 0.95 * smooth(m.over / 0.5);
    else ((m.vy = (m.vy || 0) - 9.8 * dt), (m.at[1] += m.vy * dt));
    if (m.over > 0.5 && !m.told) ((m.told = 1), sfx("pledgefall", [16, 6, 10], 1), stageShake(0.4, 0.6));
    // (books come out of it like birds)
    if (m.over > 0.4 && Math.random() < 0.7) fxSpark(m.at[0], m.at[1] + 1, m.at[2], (Math.random() - 0.5) * 3, 1, (Math.random() - 0.5) * 3, 1.6, 0.9);
    if (m.at[1] < -13) ((m.over = 0), (m.hidden = true), sfx("pledgecrash", [15, -8, 10], 1));
  }
}
function pledgeFalls(dt) {
  pledgeBooksTick(dt);
  const P = PLEDGE, L = PLACE.L, B = BODY, s = pledgeWhere(B.x, B.y, B.z); // prettier-ignore
  if (B.ground && s > P.best && s < P.best + 9 && Math.abs(pledgeSpot(s)[1] - B.y) < 0.9) P.best = s;
  for (const f of L.falls) {
    if (f.k < 0) {
      if (f.p >= 0 && P.best > f.p) ((f.k = 0), (f.warn = 0.55), sfx("pledgecreak", [f.to[0], f.to[1] + 4, f.to[2]], 0.9));
      continue;
    }
    if (f.k >= 1) continue;
    if (f.warn > 0) {
      f.warn -= dt; // (dust and sparks trickle where it will come down)
      if (Math.random() < 0.5) fxSpark(f.to[0] + Math.random() - 0.5, f.to[1] + 3.4, f.to[2] + Math.random() - 0.5, 0, -4, 0, 0.5, 0.6);
      continue;
    }
    f.k = Math.min(1, f.k + dt / 0.8);
    f.hidden = false;
    vset(f.at, f.to[0], f.to[1] + f.high * (1 - f.k * f.k), f.to[2]);
    if (f.k < 1) continue;
    vset(f.at, ...f.to);
    const d = len2(B.x - f.to[0], B.z - f.to[2]); // prettier-ignore
    sfx(f.loud ? "pledgebell" : "pledgecrash", f.to, 1);
    stageShake(clamp(1.1 - d * 0.1, 0.15, 0.9), 0.6);
    for (let i = 0; i < 14; i++) fxSpark(f.to[0] + (Math.random() - 0.5) * 1.2, f.to[1] + 0.2, f.to[2] + (Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 4, 2 + 2 * Math.random(), (Math.random() - 0.5) * 4, 2, 0.6);
    if (d < 0.8 && Math.abs(B.y - f.to[1]) < 1.4) (fightHurt(1, f.to), moveShove((B.x - f.to[0]) * 5, 2, (B.z - f.to[2]) * 5));
  }
  for (const m of L.slabs) {
    if (m.k < 0) {
      // (the one with her on it holds, as long as she is on it; unless you came up here out of a fight)
      if (P.best > m.p && !(m.part === "east" && !P.freed && P.way !== "fight")) {
        pledgeSlab(m);
        sfx("pledgefall", m.mid, 1);
        stageShake(0.7, 0.9);
        if (m.part === "east" && !P.freed) (pledgeGone(), (P.killed = true));
      }
      continue;
    }
    if (m.k >= 9) continue;
    m.vy -= 9.8 * dt;
    m.k += dt;
    m.tilt = Math.min(0.9, m.tilt + dt * 0.7);
    const M = m.mat, c = Math.cos(m.tilt), q = Math.sin(m.tilt); // prettier-ignore
    M[13] += m.vy * dt;
    m.part === "north" || m.part === "south" ? ((M[0] = c), (M[1] = q), (M[4] = -q), (M[5] = c)) : ((M[5] = c), (M[6] = q), (M[9] = -q), (M[10] = c));
    if (M[13] < -16 || m.k > 3) ((m.k = 9), (m.hidden = true), sfx("pledgecrash", [m.mid[0], 0, m.mid[2]], 1));
  }
  if (P.best > PLEDGE_UPS[4]) for (const m of L.rings) if (m.ring === PLEDGE_RINGS[1] && m.go < 900 && !m.lies && P.rainT < m.go) m.go = Math.min(m.go, P.rainT + 2.5 * hash(m.s0));
  // you fell: up again where you were, and it hurt
  const q = pledgeSpot(P.best);
  if (B.y < q[1] - 1.6 && P.best > 4) {
    fightHurt(1, null, true);
    MOVE.fell = 0.9;
    const w = pledgeSpot(P.best + 0.4);
    bodyPlace(w[0], w[2], w[3], w[1]);
    vset(MOVE.ok, w[0], w[1], w[2]), vset(MOVE.ok2, w[0], w[1], w[2]);
    MOVE.kind = "";
  }
  // the great lamp swings on its last bolt
  const a = 0.5 * Math.sin(P.t * 2.1) * Math.exp(-P.t * 0.02);
  if (!(P.lampN = ((P.lampN || 0) + 1) % 3)) pledgeAim(L.great, 19.5, 11.65, 9, -1, -0.45 + a * 0.4, a);
  // rubble that goes by you, all the way
  if ((P.dust = (P.dust || 0) - dt) < 0) ((P.dust = 0.16), fxSpark(B.x + 4 * (Math.random() - 0.5) + Math.cos(B.yaw) * 2.5, B.y + 4, B.z + 4 * (Math.random() - 0.5) + Math.sin(B.yaw) * 2.5, 0, -5, 0, 0.6, 0.9)), Math.random() < 0.12 && sfx("pledgecrash", [10, B.y - 3, 9], 0.45);
  // what they call to you
  const W = PLEDGE_SAY.up;
  if (T_near(1.2, 4.4, PLEDGE_LV[1], 7) && pledgeWith() && !P.pinned) pledgeOnce("pin", () => pledgeSay("tamo", W.pinned, 4));
  if (T_near(18.7, 5, PLEDGE_LV[2], 6.5) && !P.freed) pledgeOnce("arm", () => pledgeSay("sethe", W.arm[P.way === "talk" ? 0 : P.way === "fight" ? 2 : 1], 4));
}
const T_near = (x, z, y, d) => Math.abs(BODY.y - y) < 1.2 && len2(BODY.x - x, BODY.z - z) < d;
// she isn't there any more
function pledgeGone() {
  const s = pledgeFoe("sethe");
  if (!s) return;
  s.p.hidden = true;
  for (const m of s.p.movers || []) m.hidden = true;
  if (PEOPLE.includes(s.p)) PEOPLE.splice(PEOPLE.indexOf(s.p), 1);
  PLACE.L.trap.hidden = true;
}
function pledgeHelp(who) {
  const P = PLEDGE, L = PLACE.L, W = PLEDGE_SAY.up; // prettier-ignore
  if (who === "tamo") {
    const T = pledgeMan();
    P.pinned = true;
    factSet("pledge.tamo", "helped");
    vset(L.pin.at, 2.05, PLEDGE_LV[1] + 0.02, 5.2); // (tipped away against the railing)
    for (const i of [0, 1]) armRest(T, i, 0.4);
    personStand(T);
    pledgeSay("tamo", W.thanks, 3.4);
    sfx("pledgecrash", L.pin.at, 0.7);
    actorRun("tamo", [["wait", 1.4], ["walk", [[1.0, 2.6], [1.1, 1.3], [5.5, 1.0]], 1.5, 0], ["call", p => len2(BODY.x - p.x, BODY.z - p.z) > 3 && (p.hidden = true)], ["wait", 2], ["call", p => (p.hidden = true)]]);
  } else {
    const p = pledgeFoe("sethe").p;
    P.freed = true;
    vset(L.trap.at, 19.2, PLEDGE_LV[2] + 0.02, 6.9);
    for (const i of [0, 1]) armRest(p, i, 0.4);
    personStand(p);
    pledgeSay("sethe", W.free[P.way === "talk" ? 0 : P.way === "fight" ? 2 : 1], 4);
    scoreHit("turn");
    actorRun("sethe", [["wait", 1.6], ["walk", [[18.2, 7.4], [18.2, 10.6]], 1.6, Math.PI / 2], ["wait", 1.2], ["call", () => pledgeGone()]]);
  }
}
// ---- the ladder ----
function pledgeUp() {
  if (pledgeHere()) return pledgeLeave();
  pledgeArrived();
}
function pledgeLeave() {
  const P = PLEDGE;
  if (P.over) return;
  P.over = true;
  P.phase = "up";
  factSet("pledge.fell", true);
  hudLine("");
  score("grief", 2);
  stageFade(0, 0.9);
  sfx("pledgefall", [10, 6, 9], 1);
  // how it ended
  const way = P.way || "quiet";
  if (pledgeWith() && !P.pinned) factSet("pledge.tamo", "left");
  if (!pledgeWith()) factSet("pledge.tamo", "above");
  factSet("pledge.sethe", P.killed ? "dead" : !P.freed ? "caught" : way === "fight" ? "beaten" : way === "talk" && P.deal === "cells" ? "gone" : "friend");
  factSet("pledge.kept", P.kept);
  if (P.deal) factSet("pledge.deal", P.deal);
  P.end = way === "fight" ? "fought" : way === "talk" ? "shared" : P.freed ? "yours" : "fled";
  const W = PLEDGE_SAY.top;
  worldAfter(1.3, () => stageSub(P.whole ? W.whole : W.fit, null, 4));
  worldAfter(5.2, () => (sfx("pledgebell", [10, -8, 9], 0.5), stageSub(W.last, null, 3.2)));
  worldNear("well", true);
  worldWhen(t => t > 8 && worldReady("well"), () => { worldJoin("well", { move: [11.85 - BODY.x, -BODY.y, -13.75 - BODY.z], then: pledgeArrived }); }); // prettier-ignore
}
// in his back room again
function pledgeArrived() {
  const P = PLEDGE;
  P.on = false;
  P.phase = "";
  if (PLACE.id !== "well") return placeStart("well"), bodyPlace(11.85, -13.75, 1.1, 0), pledgeArrived();
  bodyPlace(11.85, -13.75, 1.1, 0);
  gearTake("tackshell");
  if (!gearHas("tack")) gearGive("tack", 1, { quiet: true });
  if (!fact("pledge.fell")) factSet("pledge.fell", true);
  if (!fact("pledge.sethe")) factSet("pledge.sethe", "gone");
  if (!fact("pledge.tamo")) factSet("pledge.tamo", "above");
  factSet("pledge.gun", P.end || "yours");
  const r = PLACE.rooms.find(q => q.name === "pawnback");
  if (r && r.lift) ((r.lift.shut.up = r.lift.shut.to = 0.18), (r.lift.shut.at[1] = 0.37));
  STAGE.fade = 0;
  stageFade(1, 2.2);
  score("none", 8);
  stageSub("");
  worldAfter(2.4, () => hudTell("The Tack, whole. Eight in it. Behind the shutter things are still falling", 5));
  if (typeof tamoUp === "function" && fact("tamo.won")) callSafe("tamoUp", tamoUp);
  saveNow();
}

// ---------- the way down opens (in the Well) ----------
const PWELL = { on: false, t: 0, step: "" };
const pledgeLiftUp = () => { const r = PLACE.id === "well" && PLACE.rooms.find(q => q.name === "pawnback"); return r && r.lift; }; // prettier-ignore
function pledgeGo(how = "bought") {
  const L = pledgeLiftUp(), p = PEOPLE.find(q => q.id === "tamo"); // prettier-ignore
  Object.assign(PLEDGE, { on: true, going: true, how, back: "", kept: [], phase: "" });
  factSet("pledge.how", how);
  if (!L || !SCENES.actors) return pledgeOpen();
  Object.assign(PWELL, { on: true, t: 0, step: pledgeWith() && p && !p.hidden ? "his" : "open", L });
  sfx("rattle", [11.7, 1, -14.8], 1);
  sfx("pledgeshut", [11.7, 1, -14.8], 0.9);
  L.shut.to = 1;
  worldNear("pledge");
  if (PWELL.step === "open") return void hudLine("Go down");
  // it carries one: he goes first
  heistRun([["look", "you"], ["wait", 0.7], ["say", PLEDGE_SAY.shop.one, 3], ["walk", [[11.75, -13.7], [11.7, -15.2]], 0.8, Math.PI / 2], ["look", "you"], ["touch", 1, () => [11.23, 1.2, -15.9], [-1, 0, 0], 0.6, 0.6], ["call", () => (PWELL.step = "shut")], ["wait", 99]], null, { look: true }); // prettier-ignore
}
// straight into it, wherever you are (a test, a part by itself)
function pledgeOpen() {
  PWELL.on = false;
  placeStart("pledge");
  bodyPlace(-0.95, 9, 0, 0);
}
function pledgeWellTick(dt) {
  const W = PWELL, L = W.L, B = BODY; // prettier-ignore
  if (!W.on || PLACE.id !== "well") return;
  W.t += dt;
  const inside = B.x > 11.05 && B.x < 12.35 && B.z < -14.86 && B.z > -16.3 && B.y < 1; // prettier-ignore
  const p = PEOPLE.find(q => q.id === "tamo");
  if (W.step === "his" && W.t > 16) W.step = "shut";
  if (W.step === "shut") ((L.shut.to = 0), (W.step = "gone"), (W.t = 0), sfx("pledgeshut", [11.7, 1, -14.8], 0.9));
  else if (W.step === "gone" && L.shut.up === 0) {
    if (!W.went) ((W.went = true), (W.t = 0), sfx("lift", [11.7, 0, -15.5], 0.9), p && ((p.hidden = true), delete SCENES.actors.tamo));
    if (W.t > 5) ((W.step = "open"), (W.went = false), (L.shut.to = 1), sfx("liftStop", [11.7, 0, -15.5], 0.8), sfx("pledgeshut", [11.7, 1, -14.8], 0.9), hudLine("Get in, and pull the chain"));
  } else if (W.step === "open" && inside && W.pull) ((W.step = "ride"), (W.pull = false), (W.t = 0), (L.shut.to = 0), hudLine(""), sfx("pledgeshut", [11.7, 1, -14.8], 0.9), worldNear("pledge", true));
  else if (W.step === "ride") {
    if (!inside && L.shut.up > 0.3) return void ((W.step = "open"), (L.shut.to = 1));
    if (L.shut.up === 0 && !L.v) ((L.v = 0.3), sfx("lift", [11.7, 0, -15.5], 1), (W.t = 0));
    if (L.v) L.v = Math.min(1.5, L.v + dt * 0.6);
    if (L.v && W.t > 3.4 && worldReady("pledge")) ((W.on = false), worldJoin("pledge", { move: PLEDGE_MOVE }));
  }
}
function pledgeWellUses() {
  PWELL.on = false;
  PLACE.uses.push({ name: "The chain", at: [11.23, 1.2, -15.9], near: 1.5, say: () => (PWELL.on && PWELL.step === "open" && !PWELL.pull && BODY.z < -14.7 ? "Pull the chain" : ""), touch: { at: [11.23, 1.2, -15.88], n: [0, 0, 1], form: "grip" }, go: () => ((PWELL.pull = true), sfx("rattle", [11.2, 1.2, -15.9], 1)) }); // prettier-ignore
}

// ---------- what you can put your hands on ----------
function pledgeUse(at, say, go, more = {}) {
  const u = {
    near: 1.8, ...more, at,
    say: () => (PLEDGE.busy || PLEDGE.over || STAGE.on ? "" : val(say)),
    go: () => {
      const secs = val(more.secs) || 0;
      if (!secs) return go();
      PLEDGE.busy = { t: 0, secs, x: BODY.x, z: BODY.z, go, loud: val(more.loud) || 0, at: [...val(at)] };
      sfx("rattle", PLEDGE.busy.at, 0.6);
    },
  }; // prettier-ignore
  PLACE.uses.push(u);
  return u;
}
function pledgeUsesMake() {
  const L = PLACE.L, P = PLEDGE, is = (...a) => a.includes(P.phase), hand = isFrom("tinker"), strong = isFrom("hauler"); // prettier-ignore
  pledgeUse([0.85, 1.25, 13.5], () => (is("quiet") && !P.lift ? "Throw the lever" : is("river") && P.jam === "stuck" ? "Throw it all the way over. The mirror falls" : ""), () => (is("quiet") ? pledgeStart() : pledgeThrow("drop")), { touch: { at: () => { const a = L.lever.a; return [0.85, 0.16 + Math.cos(a) * 1.1, 13.5 + Math.sin(a) * 1.1]; }, n: [0, 0, 1], form: "grip" }, near: 2, say2: () => (is("river") && P.jam === "stuck" && hand && !STAGE.on ? "Back it off two teeth (Tinker)" : ""), go2: () => pledgeThrow("teeth") }); // prettier-ignore
  const e = [0, 0, 0], knot = () => { const m = L.knot; return m.hidden || P.jam === "down" ? vset(e, 0, -30, 0) : vset(e, m.at[0], m.at[1] - 1.0, m.at[2]); }; // prettier-ignore
  pledgeUse([4.2, 1.9, 8.75], () => (is("river") && P.jam === "stuck" && !P.hang ? "Take the chain, and go out hand over hand" : ""), pledgeOut, { near: 2.3 });
  pledgeUse(knot, () => (P.jam === "stuck" && P.hang && P.hang.s < PJAM + 1.9 ? "Work the hooks apart" : ""), () => pledgeUnjam("hand"), { near: 3.2, secs: () => (hand || strong ? 2.4 : 4) });
  pledgeUse(knot, () => (P.jam === "free" && !P.hang && pledgeKnotS() > 20.4 ? "Lift the mirror down, and into the lift" : ""), pledgeStand, { near: 2.6, secs: 0.9 });
  // the ticket books, on the way up
  const bk = () => is("run") && !P.books && L.books.k >= 1;
  const bu = pledgeUse([18.7, PLEDGE_LV[2] + 1.1, 10.3], () => (bk() ? (P.heave > 0.5 ? "Go on lifting" : "Lift the shelf back on its feet") : ""), () => pledgeBooks("kept"), { near: 2, secs: () => Math.max(0.4, (strong ? 1.9 : 4.6) - (P.heave || 0)) }); // prettier-ignore
  bu.say2 = () => (bk() && !P.busy && !STAGE.on ? "Push it over the railing" : "");
  bu.go2 = () => pledgeBooks("lost");
  const o = [0, 0, 0], at = (m, y) => () => (m.hidden ? vset(o, 0, -30, 0) : vset(o, m.at[0], m.at[1] - y, m.at[2])); // prettier-ignore
  for (const m of L.river) {
    if (!m.special) continue;
    const id = m.special, my = [0, 0, 0], where = () => (m.hidden || !m.special || m.s < 16.5 ? vset(my, 0, -30, 0) : vset(my, m.at[0], m.at[1] - (id === "cradle" ? 1.2 : 1.05), m.at[2])); // prettier-ignore
    if (id === "cradle") pledgeUse(where, () => (is("river") ? `Take ${PLEDGE_NO} off its hook` : ""), pledgeTake, { near: 2.1, touch: { at: where, n: () => [Math.cos(BODY.yaw + 3.14), 0, Math.sin(BODY.yaw + 3.14)], form: "take", d: 0.7 } });
    else if (["clerk", "hammer", "baton"].includes(id)) pledgeUse(where, () => (is("river", "bench", "dark") ? `Take the ${{ clerk: "small pistol", hammer: "wrecker's hammer", baton: "guard's stick" }[id]} off the rail` : ""), () => pledgeWeapon(m), { near: 2 });
    else {
      const u = pledgeUse(where, () => (is("river", "bench") ? (m.read ? "" : "Touch it") : ""), () => pledgeRead(m), { near: 2 });
      u.say2 = () => (is("river", "bench") && m.read && m.special && P.kept.length < 3 && !P.busy ? "Unhook it and keep it" : "");
      u.go2 = () => pledgeKeepIt(m);
    }
  }
  void at;
  pledgeUse(PLEDGE_BENCH, () => (is("bench") ? "Lay both parts on the cloth, and fit them" : is("dark") && P.t > 8 && !P.whole ? "Fit the hammer" : ""), pledgeFit, { near: 1.9, secs: () => (is("bench") ? 2.2 : hand ? 2.6 : 5), loud: () => (is("dark") ? 3.4 : 0), touch: { at: [1.2, 0.88, 1.0], n: [0, 1, 0], form: "press" } });
  // the coats
  const r = [0, 0, 0];
  pledgeUse(() => { if (P.ride) return vset(r, BODY.x + Math.cos(BODY.yaw) * 0.7, BODY.y + 1.6 + 0.7 * Math.tan(clamp(BODY.pitch, -1, 1)), BODY.z + Math.sin(BODY.yaw) * 0.7); const N = P.near || PNEAR, m = L.river[N.i]; return m && N.d < 1.7 ? vset(r, m.at[0], 1.55, m.at[2]) : vset(r, 0, -30, 0); }, () => (P.ride ? (P.ride.t > 0.6 && !pledgeOverVoid() ? "Let go" : "") : is("dark") && PFLOW.v > 0.3 && !P.peace ? "Hang on among the coats" : is("river") && PFLOW.v > 0.3 && P.took ? "Hang on among the coats" : ""), () => (P.ride ? pledgeLet() : pledgeRide()), { near: 2.2 }); // prettier-ignore
  // Sethe
  const s = [0, 0, 0];
  pledgeUse(() => { const f = pledgeFoe("sethe"); return f && !f.off && !f.knee ? vset(s, f.p.pos[0], f.p.neck.p[1], f.p.pos[2]) : vset(s, 0, -30, 0); }, () => (is("dark") && P.came && !P.peace && !P.refused && !P.ride ? (P.loud ? "Shout: enough, let's talk" : "Step out, hands open, and talk to her") : ""), pledgeCall, { near: 8.5 }); // prettier-ignore
  // on the way up
  pledgeUse([0.85, PLEDGE_LV[1] + 0.75, 4.0], () => (is("run") && pledgeWith() && !P.pinned ? "Lift the rack off Tamo" : ""), () => pledgeHelp("tamo"), { near: 2.2, secs: strong ? 0.5 : 2.2 });
  pledgeUse([19.1, PLEDGE_LV[2] + 0.8, 5.2], () => (is("run") && !P.freed && !P.killed ? "Get the chain off her arm" : ""), () => pledgeHelp("sethe"), { near: 2.2, secs: strong ? 0.6 : hand ? 1.2 : 2.4 });
  pledgeUse([-1.5, PLEDGE_LV[3] + 1.4, 9], () => (is("run") ? "Climb" : BODY.y > 9 ? "" : ""), pledgeLeave, { near: 2, touch: { at: [-1.56, PLEDGE_LV[3] + 1.4, 9.05], n: [1, 0, 0], form: "grip" } });
  pledgeUse([-1.42, 1.2, 8.6], () => (is("quiet") && !P.lift ? "Pull the chain" : ""), () => hudTell(pledgeWith() ? "It won't go up. Not before he says so" : "It hangs dead. The counterweight has gone to the top without you", 4), { near: 1.4 });
}

// ---------- every tick ----------
function pledgeTick(dt) {
  const P = PLEDGE, L = PLACE.L; // prettier-ignore
  if (!P.phase) return;
  P.t += dt;
  // (their bodies are made a little a frame while you look at coats)
  if (!P.made && FIGHT.place === PLACE && !P.lift) {
    P.work ||= pledgeMake();
    const t0 = performance.now();
    do if (P.work.next().done) P.made = true;
    while (!P.made && performance.now() - t0 < 1.8);
  }
  if (P.busy) {
    const b = P.busy;
    if (len2(BODY.x - b.x, BODY.z - b.z) > 0.9 || FIGHT.down) P.busy = null;
    else {
      const k = Math.floor((b.t += dt) / 0.7);
      if (k !== b.k) ((b.k = k), sfx("rattle", b.at, 0.4), b.loud && noiseMake(b.at[0], b.at[2], b.loud, 0.4));
      if (b.t >= b.secs) ((P.busy = null), b.go());
    }
  }
  // (back from a save or a fall: the gun you put together is still yours)
  if (P.whole && FIGHT.place === PLACE && GUN.have && !GUN.have.includes("tack")) pledgeLend();
  pledgeArriveTick(dt);
  if (P.phase === "break" && !P.rain) PFLOW.v = PFLOW.v;
  pledgeFlow(dt);
  pledgeKnotTick(dt);
  pledgeRideTick(dt);
  pledgeHangTick(dt);
  const v = L.lever;
  if (v.a !== v.to) { v.a += clamp(v.to - v.a, -dt * 2.4, dt * 2.4); const c = Math.cos(v.a), s = Math.sin(v.a); (v.mat[5] = c), (v.mat[6] = s), (v.mat[9] = -s), (v.mat[10] = c); } // prettier-ignore
  // the ticket you look for has a little light of its own, as things have that you want
  if (P.phase === "river" && P.jam === "stuck") {
    L.mark.on = 2.4;
    L.mark.reach = 4;
    pledgeAim(L.mark, L.knot.at[0] - 1.1, L.knot.at[1] - 0.2, L.knot.at[2] + 0.3, 0.6, -0.8, 0.01);
  } else if (P.phase === "river") {
    P.near = pledgeNear();
    const m = pledgeCradle(), on = !m.hidden && m.s > 6; // prettier-ignore
    L.mark.on = on ? 0.45 : 0;
    if (on) pledgeAim(L.mark, m.at[0] + 0.05, m.at[1] - 0.55, m.at[2] + 0.45, 0, -1, 0.01);
    if (on && m.s > 15) pledgeOnce("see", () => scoreHit("turn"));
    // (missed it? it goes out through the wall and comes round again, sooner than the rest of its life took)
    if (P.said.see && m.s > PLEDGE_WAY.long - 0.8 && m.s < PLEDGE_WAY.long + 4) ((PFLOW.s += pledgeLong - m.s - 6), pledgeWith() && pledgeSay("tamo", PLEDGE_SAY.walk.missed, 3.4));
  } else if (P.phase === "dark" && P.ride) {
    // over the drop the light from below runs along with you
    L.mark.on += ((pledgeOverVoid() ? 1.6 : 0) - L.mark.on) * Math.min(1, dt * 2.5);
    L.mark.reach = 7;
    if (L.mark.c[0] > 0.9) pledgeTint(L.mark, [0.36, 0.78, 1]);
    const M = L.rideM.mat;
    pledgeAim(L.mark, BODY.x + M[0] * 1.5 + 0.9 * M[8], -0.7, BODY.z + M[2] * 1.5 + 0.9 * M[10], 0, 1, 0.01);
  } else if (L.mark.on) L.mark.on = 0;
  if (P.phase === "dark") pledgeDark(dt);
  pledgeTorches(dt);
  if (P.phase === "run") pledgeFalls(dt);
}
// down in there: up again where that part began
function pledgeAgain() {
  const P = PLEDGE, L = PLACE.L; // prettier-ignore
  FIGHT.down = 0;
  FIGHT.hp = FIGHT.max;
  FIGHT.mercy = 2;
  PACES.slow = 0;
  pledgeLet();
  stageFade(0, 0.01), (STAGE.fade = 0), stageFade(1, 1);
  if (P.phase === "run") {
    const q = pledgeSpot(P.best + 0.3);
    return void bodyPlace(q[0], q[2], q[3], q[1]);
  }
  for (const f of P.foes) f.off || foeAway(f);
  FOES.list = [...new Set([...FOES.list, ...P.foes])];
  for (const s of FOES.shots) s.on = false;
  Object.assign(P, { came: false, peace: false, refused: false, dealt: false, loud: false, way: "", alone: 0, torchT: 4, t: 7, phase: "dark" });
  for (const f of P.foes) ((f.knee = false), PEOPLE.includes(f.p) && PEOPLE.splice(PEOPLE.indexOf(f.p), 1), Object.assign(f.p, { crouchWant: 0, leanWant: 0 }));
  bodyPlace(1.6, 3.4, 1.2, 0);
  pledgeNight(0);
  void L;
}

// ---------- how it sounds ----------
Object.assign(SFX, {
  pledgelink: k => (k.tone("triangle", 190, 120, 0.09, 0.2), k.nz(0.06, 1500, 700, 0.14, "bandpass", 2, 0.01), k.tone("triangle", 96, 70, 0.16, 0.16, 0.05)),
  pledgetick: k => (k.tone("sine", 1240, 1236, 0.7, 0.035), k.nz(0.03, 2600, 1500, 0.05, "bandpass", 3)),
  pledgestart: k => (k.tone("sawtooth", 34, 52, 2.6, 0.3, 0, 0.4, 260), k.nz(2.2, 120, 420, 0.3, "lowpass", 0.8, 0, 0.5)),
  pledgelever: k => (k.nz(0.3, 300, 900, 0.2, "bandpass", 2), k.tone("triangle", 120, 52, 0.35, 0.5, 0.26), k.nz(0.1, 900, 260, 0.4, "lowpass", 1, 0.26), k.tone("sine", 60, 38, 0.6, 0.5, 0.28)),
  pledgewake: k => (k.tone("sawtooth", 26, 48, 3.2, 0.4, 0, 0.6, 210), k.nz(3, 90, 380, 0.4, "lowpass", 0.8, 0, 0.8), [0.5, 1.1, 1.5, 1.8, 2.05].forEach(t => (k.tone("triangle", 150, 70, 0.2, 0.32, t), k.nz(0.1, 1100, 400, 0.24, "bandpass", 1.4, t)))),
  pledgetake: k => (k.nz(0.05, 3000, 1600, 0.2, "bandpass", 3), k.tone("sine", 2091, 2085, 0.9, 0.06, 0.03), k.tone("triangle", 700, 640, 0.06, 0.1, 0.02)),
  pledgesteps: k => [0, 0.42, 0.5, 0.86, 1.3, 1.36].forEach((t, i) => (k.tone("triangle", 120 + (i % 3) * 12, 60, 0.12, 0.2, t), k.nz(0.06, 700, 300, 0.16, "bandpass", 1.5, t))),
  pledgeshut: k => (k.nz(1.7, 900, 1300, 0.16, "bandpass", 1.6, 0, 0.1), [0, 0.2, 0.42, 0.62, 0.85, 1.05, 1.3, 1.6].forEach(t => k.tone("triangle", 260, 180, 0.05, 0.1, t))),
  pledgestrain: k => (k.tone("sawtooth", 88, 210, 1.6, 0.2, 0, 0.5, 900), k.tone("sawtooth", 132, 296, 1.6, 0.12, 0.1, 0.6, 1100)),
  pledgesnap: k => (k.nz(0.5, 5200, 200, 0.9, "bandpass", 0.8), k.tone("sine", 140, 28, 1.2, 1), k.tone("triangle", 1900, 240, 0.4, 0.4), k.tone("sine", 610, 600, 2.4, 0.12, 0.05)),
  pledgefall: k => { k.nz(2.4, 260, 70, 0.8, "lowpass", 0.8, 0, 0.1); for (let i = 0; i < 14; i++) { const t = i * 0.15 + 0.08 * Math.random(); k.nz(0.12, 700 + 1900 * Math.random(), 300, 0.26, "bandpass", 1.5, t), k.tone("triangle", 90 + 700 * Math.random(), 70, 0.25, 0.12, t); } k.tone("sine", 52, 26, 2, 0.7, 0.2); }, // prettier-ignore
  pledgecrash: k => (k.nz(0.5, 1300, 140, 0.6, "lowpass", 0.9), k.tone("sine", 82, 34, 0.5, 0.7), [0.03, 0.11, 0.2, 0.34].forEach(t => (k.nz(0.06, 900 + 2200 * Math.random(), 500, 0.24, "bandpass", 2, t), k.tone("triangle", 300 + 900 * Math.random(), 200, 0.14, 0.1, t)))),
  pledgecreak: k => (k.tone("sawtooth", 122, 74, 0.6, 0.18, 0, 0.1, 800), k.tone("sawtooth", 171, 98, 0.5, 0.12, 0.08, 0.1, 900)),
  pledgemirror: k => (k.nz(0.5, 6200, 2400, 0.7, "highpass", 0.7), k.tone("sine", 70, 34, 0.7, 0.6), Array.from({ length: 16 }, (_, i) => k.tone("sine", 1500 + 3600 * Math.random(), 1400, 0.25 + 0.5 * Math.random(), 0.07, 0.03 + i * 0.07 * Math.random() * 2))),
  pledgebell: k => (k.nz(0.3, 900, 200, 0.4, "lowpass"), [[311, 0.3, 3.4], [622, 0.16, 2.6], [742, 0.12, 2.2], [933, 0.08, 1.6], [156, 0.26, 2.8]].forEach(([f, v, l]) => k.tone("sine", f, f * 0.998, l, v))),
}); // prettier-ignore

// ---------- into the game ----------
addEventListener("load", () => {
  const rows = heistRows, mark = questMark, stage = questTick; // prettier-ignore
  heistRows = () => (rows(), pledgeWellUses());
  // (what the story says you should do waits while you are down there)
  questTick = dt => { if (!pledgeHere() || QUEST.step !== "gun") return stage(dt); QUEST.t += dt; }; // prettier-ignore
  questMark = () => (pledgeHere() ? pledgeMark() : PWELL.on && PLACE.id === "well" ? [11.7, 1.3, -14.8] : mark());
  const w = worldTick;
  worldTick = dt => (callSafe("pledgeWell", pledgeWellTick, dt), w(dt));
  onFact("you.from", () => 0);
});
function pledgeMark() {
  const P = PLEDGE;
  if (P.phase === "quiet") { const T = pledgeMan(); return P.lift ? null : pledgeWith() && !P.lever && T ? [T.pos[0], 1.5, T.pos[2]] : [0.85, 1.3, 13.5]; } // prettier-ignore
  if (P.phase === "river" && P.jam === "stuck") return P.hang ? [PLACE.L.knot.at[0], PLACE.L.knot.at[1] - 1, PLACE.L.knot.at[2]] : [4.2, 1.9, 8.75]; // prettier-ignore
  if (P.phase === "river") { const m = pledgeCradle(); return m.hidden || m.s < 15 ? null : [m.at[0], m.at[1] - 1.2, m.at[2]]; } // prettier-ignore
  if (P.phase === "bench") return PLEDGE_BENCH;
  if (P.phase === "dark") return [8.0, 0.8, 17.1];
  if (P.phase === "run") return pledgeSpot(Math.min(P.best + 7, PLEDGE_UPS[PLEDGE_UPS.length - 1])).slice(0, 3).map((v, i) => (i === 1 ? v + 1.1 : v));
  return null;
}
PARTS.push(["The Deep Pledge, under the pawnshop", "pledge", "WASD walk · mouse look · E use · F keep it · C crouch · mouse fight"]);
BEDS.pledge = { tones: [65.4, 98, 146.8], air: 1.2, dark: 200, people: 0, loud: 1 };

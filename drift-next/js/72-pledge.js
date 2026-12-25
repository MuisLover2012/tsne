// ===== pledge: what happens in the Deep Pledge, the store of pawned things under Tamo's shop (Vault). The place: content/grand/pledge.js =====
// pledgeGo(how) opens the way down (in the Well, or at once in a test); pledgeUp() ends it: you stand in Tamo's back room with the whole gun.
// How far you are is PLEDGE.phase:
//   quiet  you come down; Tamo (if he came) walks you past his shelves to the switch house    river  the rail runs; find ticket 2291 in it
//   bench  put the gun together on his bench; then the lamps go out, floor by floor            dark   three people look for the same gun
//   run    the chain is down: up the galleries while they give way under you                    up     the ladder, and out through the shutter of his back room
// Nothing here is watched (LIVED.md): your eyes and your legs are yours in all of it. What holds you is a bar or a chain in your own two hands (pledgeRide, pledgeOut, pledgeHaul, pledgeClimb),
// and what takes time is held (pledgeHold). Every stagePlay here is only a clock.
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
const PFLOW = { s: 0, v: 0, to: 0, t: 0, link: 0, jolt: 0, br: 0 }; // (jolt: how much everything on it still swings from the last jerk)
const h1 = (P, i) => P.ride && P.ride.i === i;
let pledgeLong = 111; // (all of its way round, set when the place opens)
function pledgeFlow(dt) {
  const L = PLACE.L, F = PFLOW, R = PLEDGE; // prettier-ignore
  F.t += dt;
  F.jolt = F.jolt > 0.01 ? F.jolt * Math.exp(-dt * 0.7) : 0;
  if (R.rain) return pledgeRain(dt);
  F.v += clamp(F.to - F.v, -dt * 0.8, dt * 0.3);
  F.s += F.v * dt;
  const near = R.phase === "dark" ? PLEDGE.foes : null;
  for (let i = 0; i < L.river.length; i++) {
    const m = L.river[i], s = (((F.s - i * PLEDGE_STEP) % pledgeLong) + pledgeLong) % pledgeLong; // prettier-ignore
    m.s = s;
    if (R.ride && i === (R.ride.i + 99) % 100) m.s += 0.95 * smooth(Math.min(1, R.ride.t / 0.7)); // (what hangs ahead of you slides on a little: you see where you go)
    if ((m.hidden = s > PLEDGE_WAY.long - 0.7 || s < 0.7 || i === (R.ride ? R.ride.i : -1) || (i === 7 && R.jam) || m.lost)) continue;
    // aside for whoever stands in its way: coats part round you
    let push = 0;
    if (s > 16) {
      const dx = m.at[0] - BODY.x, dz = m.at[2] - BODY.z, M = m.mat; // prettier-ignore
      if (Math.abs(dx) < 1 && Math.abs(dz) < 1 && BODY.y < 1.5) push = pledgePush(dx, dz, M);
      if (push && !m.br && F.v > 0.2) pledgeBrush(m);
      m.br = !!push;
      if (near) for (const f of near) { const x = m.at[0] - f.p.x, z = m.at[2] - f.p.z; if (!f.off && Math.abs(x) < 1 && Math.abs(z) < 1) push = push || pledgePush(x, z, M); } // prettier-ignore
    }
    // (hand over hand along the chain you shove through what hangs there)
    const h = R.hang ? (s < R.hang.s ? (R.hang.s - s) / 2.6 : (s - R.hang.s) / 1.25) : 1; // prettier-ignore
    if (h < 1) push = (i % 2 ? 1 : -1) * 1.3 * smooth(Math.min(1, (1 - h) / 0.4));
    if (s > 36 && s < 46 && !h1(R, i)) for (const g of L.hung) { const d = Math.abs(m.at[2] - g.z); if (d < 1.15) push = -g.side * 0.38 * smooth(Math.min(1, (1.15 - d) / 0.5)); } // prettier-ignore
    m.a = (m.a || 0) + (push - (m.a || 0)) * Math.min(1, dt * 7);
    pledgeAt(m, PLEDGE_WAY, m.s, m.a + 0.022 * Math.sin(F.t * 1.3 + i * 1.7) * (0.4 + F.v) + F.jolt * 0.2 * Math.sin(F.t * 3.3 + i * 0.4));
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
// a sleeve goes over your head
function pledgeBrush(m) {
  if (PFLOW.t - PFLOW.br < 0.7) return;
  PFLOW.br = PFLOW.t;
  sfx("cloth", m.at, 0.35);
  stageShake(0.045, 0.3);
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
// ---- your two hands on a chain, a bar, a rung ----
// each hand has a hold (p) and goes from one to the next, one at a time: pledgeGripStep(dt, (s, out) => where hand s wants to hold, how far that may be before it goes there)
const PGRIP = {};
for (const s of [-1, 1]) PGRIP[s] = { p: [0, 0, 0], from: [0, 0, 0], to: [0, 0, 0], k: 1, n: 0 };
const pledgeBack2 = (up = -0.25) => () => vecOf(-Math.cos(BODY.yaw), up, -Math.sin(BODY.yaw));
// how: what the bar is, for a closed fist: { rod: how thick, axis: () => how it runs, n: s => () => from it to the back of hand s }; none: flat hands on a floor that leans
function pledgeGripTake(where, how, secs = 0.32) {
  for (const s of [-1, 1]) {
    const g = PGRIP[s];
    where(s, g.p);
    (vecTo(g.to, g.p), vecTo(g.from, g.p), (g.k = 1));
    handTouch(s, pledgeGripGoal(s, how), secs);
  }
}
const pledgeGripGoal = (s, how) => (how ? { at: () => PGRIP[s].p, n: how.n(s), along: how.along ? how.along(s) : [0, 1, 0], axis: how.axis, rod: how.rod, mid: true, form: "grip" } : { at: () => PGRIP[s].p, n: pledgeBack2(0.9), form: "flat" });
// a chain overhead: a hand on either side of it when you look along it, both from your side when you look across; a chain that runs up; a bar or a rung before you
const PLEDGE_OVER = { rod: 0.031, axis: () => { const M = PAT.mat; return vecOf(M[0], M[1], M[2]); }, n: s => () => { const M = PAT.mat, c = Math.cos(BODY.yaw), q = Math.sin(BODY.yaw), k = Math.abs(c * M[0] + q * M[2]); return vecOf(-q * s * k - c * (1 - k), 0.12, c * s * k - q * (1 - k)); } }; // prettier-ignore
const PLEDGE_PLUMB = { rod: 0.031, axis: () => vecOf(0, 1, 0), n: s => () => { const c = Math.cos(BODY.yaw), q = Math.sin(BODY.yaw); return vecOf(-q * s * 0.8 - c * 0.5, 0, c * s * 0.8 - q * 0.5); }, along: () => () => vecOf(Math.cos(BODY.yaw), 0.1, Math.sin(BODY.yaw)) }; // prettier-ignore
const PLEDGE_BAR = { rod: 0.016, axis: () => { const M = PLACE.L.rideM.mat; return vecOf(M[8], M[9], M[10]); }, n: () => pledgeBack2(0.15) }; // prettier-ignore
const PLEDGE_RUNG = { rod: 0.0175, axis: () => vecOf(0, 0, 1), n: () => () => vecOf(1, 0.1, 0) };
function pledgeGripStep(dt, where, far) {
  let moved = 0;
  for (const s of [-1, 1]) {
    const g = PGRIP[s], o = PGRIP[-s]; // prettier-ignore
    const w = where(s, vecOf(0, 0, 0));
    if (g.k >= 1 && o.k >= 1 && len3(w[0] - g.to[0], w[1] - g.to[1], w[2] - g.to[2]) > far) (vecTo(g.from, g.p), vecTo(g.to, w), (g.k = 0), (moved = s));
    if (g.k >= 1) continue;
    g.k = Math.min(1, g.k + dt / 0.17);
    const k = smooth(g.k), off = 0.09 * Math.sin(Math.PI * g.k); // prettier-ignore
    for (let i = 0; i < 3; i++) g.p[i] = lerp(g.from[i], g.to[i], k) + (i === 1 ? -off * 0.5 : -(i ? Math.sin(BODY.yaw) : Math.cos(BODY.yaw)) * off);
  }
  return moved;
}
const pledgeGripLet = () => { for (const s of [-1, 1]) handFree(s); }; // prettier-ignore
// your body hangs there: eyes 15 cm under the hold and 40 cm behind it (as far as an arm is long), whichever way you look
const PLEDGE_ARM = 0.4, PLEDGE_UNDER = 0.15;
function pledgeHangAt(x, y, z, k, H, arm = PLEDGE_ARM) {
  const c = Math.cos(BODY.yaw) * arm, q = Math.sin(BODY.yaw) * arm; // prettier-ignore
  BODY.x = lerp(H.x, x - c, k);
  BODY.z = lerp(H.z, z - q, k);
  BODY.y = lerp(H.y, y - WALK.eye, k);
  BODY.vx = BODY.vy = BODY.vz = BODY.pace = 0;
  BODY.ground = true;
  vset(BODY.old, BODY.x, BODY.y, BODY.z);
  if (MOVE.kind) MOVE.kind = "";
}

// ---- riding it: a bar between two coats. A and D swing you, a kick (Space) off whatever is near, E lets go ----
function pledgeRide() {
  const N = pledgeNear();
  if (N.i < 0 || PLEDGE.ride || N.d > 1.7) return;
  PLEDGE.ride = { i: N.i, t: 0, x: BODY.x, y: BODY.y, z: BODY.z, a: 0, v: 0, hits: 0, slip: 0, past: -1 };
  sfx("cloth", null, 1);
  pledgeHeld(false);
  pledgeAt(PLACE.L.rideM, PLEDGE_WAY, PLACE.L.river[N.i].s, 0);
  pledgeGripTake(pledgeBar, PLEDGE_BAR, 0.4);
  factSet("pledge.rode", true);
  if (PLEDGE.phase === "dark") PLEDGE.rode = true;
  pledgeOnce("ride", () => hudTell("A and D swing you. Space kicks off what is near. E lets go", 5));
}
const pledgeBar = (s, o) => { const M = PLACE.L.rideM.mat, c = Math.cos(BODY.yaw), q = Math.sin(BODY.yaw), k = (M[8] * -q + M[10] * c >= 0 ? 1 : -1) * s * 0.19; return vset(o, M[12] - 0.9 * M[4] + M[8] * k, M[13] - 0.9 * M[5] + M[9] * k, M[14] - 0.9 * M[6] + M[10] * k); }; // prettier-ignore
const pledgeOverVoid = (x = BODY.x, z = BODY.z) => pledgeIn(x, z, [PLEDGE_VOID[0] - 0.15, PLEDGE_VOID[1] - 0.15, PLEDGE_VOID[2] + 0.15, PLEDGE_VOID[3] + 0.15]);
function pledgeRideTick(dt) {
  const R = PLEDGE.ride, L = PLACE.L; // prettier-ignore
  if (!R) return;
  R.t += dt;
  const s = L.river[R.i].s, M = L.rideM.mat; // prettier-ignore
  L.rideM.hidden = false;
  // you swing with your whole weight: (dx, dz) is where a positive swing takes your feet
  const dx = -M[8], dz = -M[10], want = INPUT.s * (-Math.sin(BODY.yaw) * dx + Math.cos(BODY.yaw) * dz) * (isFrom("thief") ? 1.3 : 1); // prettier-ignore
  R.v += (-4.9 * Math.sin(R.a) - 0.9 * R.v + 2.9 * clamp(want, -1.3, 1.3)) * dt;
  R.a = clamp(R.a + R.v * dt, -0.72, 0.72);
  pledgeAt(L.rideM, PLEDGE_WAY, s, R.a + 0.03 * Math.sin(PFLOW.t * 1.9));
  for (const h of [-1, 1]) if (h < 0 || R.slip <= 0) pledgeBar(h, PGRIP[h].p);
  if (R.slip > 0 && (R.slip -= dt) <= 0) handTouch(1, pledgeGripGoal(1, PLEDGE_BAR), 0.25);
  pledgeHangAt(M[12] - 0.9 * M[4], M[13] - 0.9 * M[5] - PLEDGE_UNDER, M[14] - 0.9 * M[6], smooth(Math.min(1, R.t / 0.5)), R);
  const over = pledgeOverVoid(L.river[R.i].at[0], L.river[R.i].at[2]);
  if (!over) (vset(MOVE.ok, M[12], 0, M[14]), vset(MOVE.ok2, M[12], 0, M[14]));
  if (PLEDGE.phase === "dark" && !PLEDGE.peace) {
    // over the drop it runs away downhill with you, and once a hook ahead lets go: down there it takes a long time to be heard
    PFLOW.to = over ? 1.35 : 0.85;
    const D = L.river[(R.i + 99) % 100];
    if (s > 39 && s < 43 && !PLEDGE.rodeDrop) ((PLEDGE.rodeDrop = true), (D.lost = true), (PLEDGE.loose = { m: D, v: 0 }), sfx("pledgecreak", D.at, 1), sfx("pledgesnap", D.at, 0.35), stageShake(0.45, 0.6));
  }
  // what hangs beside the way: round it, or into it
  if (over && s > 36 && s < 46) L.hung.forEach((h, i) => {
    const d = L.river[R.i].at[2] - h.z, lat = Math.sin(R.a) * 1.1 * h.side; // prettier-ignore
    if (d > -2.6 && d < -2.4) sfx("pledgecreak", [h.x, 2, h.z], 0.5);
    if (Math.abs(d) > 0.6 || R.past === i || lat < -0.13) return;
    R.past = i;
    pledgeKnock(h, 0.022);
    R.v = -h.side * 2;
    R.hits++;
    R.slip = 0.9;
    handFree(1, 0.25);
    stageShake(0.55, 0.5);
    noiseMake(h.x, h.z, 6, 0.6);
    if (R.hits > 2) return (hudTell("Both hands off", 2), pledgeLet());
    pledgeOnce("bump", () => hudTell("One hand off. Swing round what hangs there", 3));
  }); // prettier-ignore
  if (PLEDGE.ride && (s > PLEDGE_WAY.long - 3.2 || FIGHT.down || PLEDGE.rain)) pledgeLet();
}
// your feet against what is near: a wall, a shelf, the great things over the drop
function pledgeKick() {
  const R = PLEDGE.ride, L = PLACE.L, M = L.rideM.mat, x = BODY.x, z = BODY.z; // prettier-ignore
  if (!R || R.t < 0.5 || (R.kick || 0) > R.t) return;
  let nx = 0, nz = 0, by = null; // (away from it)
  for (const h of L.hung) if (len2(x - h.x, z - h.z) < 1.75) ((nx = -h.side), (nz = 0), (by = h));
  if (!by && pledgeOverVoid()) return;
  if (!by) for (const [d, a, b] of [[x - 0.5, 1, 0], [19.5 - x, -1, 0], [z - 0.5, 0, 1], [17.5 - z, 0, -1]]) if (d < 1.75) ((nx = a), (nz = b), (by = true)); // prettier-ignore
  if (!by) return;
  R.kick = R.t + 0.5;
  R.v = 2.5 * Math.sign(nx * -M[8] + nz * -M[10] || 1);
  PFLOW.v = Math.min(2, PFLOW.v + 0.45); // (and it carries the chain along)
  by.a !== undefined ? pledgeKnock(by, 0.03) : sfx("land" in SFX ? "land" : "pledgecrash", [x - nx, 1, z - nz], 0.6);
  stageShake(0.18, 0.3);
}
// one of the three is struck: it swings, and the bell says so to everybody
function pledgeKnock(h, v) {
  h.v += h.side * v;
  sfx(h.name === "bell" ? "pledgebell" : "pledgecrash", [h.x, 1.6, h.z], h.name === "bell" ? 1 : 0.55);
  for (let i = 0; i < 6; i++) fxSpark(h.x - h.side * 0.5, 1.4 + 0.6 * Math.random(), h.z, -h.side * Math.random(), 1, (Math.random() - 0.5) * 2, 0.7, 0.5);
}
function pledgeHungTick(dt) {
  for (const h of PLACE.L.hung) {
    if (!h.a && !h.v) continue;
    h.v += (-0.8 * h.a - 0.22 * h.v) * dt;
    h.a += h.v * dt;
    if (h.a * h.side < 0) ((h.a = 0), (h.v = Math.abs(h.v) < 0.002 ? 0 : -h.v * 0.35)); // (it never swings into the line)
    const M = h.mat, c = Math.cos(h.a), q = Math.sin(h.a); // prettier-ignore
    ((M[0] = c), (M[1] = q), (M[4] = -q), (M[5] = c));
  }
}
function pledgeLet() {
  const L = PLACE.L, R = PLEDGE.ride; // prettier-ignore
  if (!R) return;
  if (PFLOW.v) PFLOW.to = Math.min(PFLOW.to, 0.85);
  PLEDGE.ride = null;
  L.rideM.hidden = true;
  pledgeGripLet();
  // (you fly on the way you swung)
  const M = L.rideM.mat, v = R.v * 1.1; // prettier-ignore
  BODY.vx = M[0] * PFLOW.v - M[8] * v;
  BODY.vz = M[2] * PFLOW.v - M[10] * v;
  BODY.ground = false;
  if (GUN.id && FIGHT.on && GUN.have.length) INPUT.to = null;
  sfx("cloth", null, 0.7);
}
{
  const leap = moveLeap;
  moveLeap = (...a) => {
    const P = PLEDGE;
    if (pledgeHere() && P.ride) return (pledgeKick(), true);
    if (pledgeHere() && (P.hang || P.haul || P.climb || P.slide)) return true;
    return leap(...a);
  };
}
// what you carry in your hand from the rail to the bench
function pledgeHeld(on) {
  const m = PLACE.L.held;
  if (on === !m.hidden) return;
  m.hidden = !on;
  if (!on) return void (HANDS.hold && HANDS.hold.mover === m && ((HANDS.hold = null), handFree(1)));
  const at = [0, 0, 0], here = () => { const e = USE_CAM.eye, c = Math.cos(BODY.yaw), q = Math.sin(BODY.yaw); return vset(at, e[0] + c * 0.4 - q * 0.13, e[1] - 0.25, e[2] + q * 0.4 + c * 0.13); }; // prettier-ignore
  handTouch(1, { at: here, n: [0, 1, 0], still: [0.9, -0.42, 0.1], form: "offer" }, 0.5);
  HANDS.hold = { s: 1, mover: m, hang: false, off: [0.075, 0.045, 0], axes: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] }; // prettier-ignore
}
// ---- what takes a while: E held down. It goes back when you let go, and is over when you walk off ----
// { near, tick(k, on, dt), loud, keep: it stays where you left it, hands: [[-1 or 1, goal], ...] }
function pledgeHold(at, say, secs, go, o = {}) {
  const P = PLEDGE, q = (P.busy = { at, k: o.k || 0, on: false, idle: 0, beat: 0 }); // prettier-ignore
  q.end = () => {
    if (P.busy === q) P.busy = null;
    if (STAGE.act === q.act) stageActStop();
    for (const [s] of o.hands || []) handFree(s);
  };
  q.act = stageAct({
    say, at, near: o.near || 2.2, secs: 1e6,
    tick: (_, on) => {
      const dt = STAGE.real;
      q.on = on;
      q.k = clamp(q.k + (on ? dt / secs : o.keep ? 0 : -dt / secs / 2), 0, 1);
      q.idle = on ? 0 : q.idle + dt;
      if (on && Math.floor((q.beat += dt) / 0.7) !== q.n) ((q.n = Math.floor(q.beat / 0.7)), sfx("rattle", val(at), 0.4), val(o.loud) && noiseMake(val(at)[0], val(at)[2], val(o.loud), 0.4));
      if (o.tick) o.tick(q.k, on, dt);
      if (P.busy !== q || STAGE.act !== q.act) return;
      q.act.k = q.k;
      if (q.idle > 1.5 && (q.k <= 0 || o.keep || q.idle > 6)) q.end();
    },
    done: ok => (q.end(), ok && go()),
  }); // prettier-ignore
  q.act.up = true; // (the press that began it counts)
  for (const [s, goal] of o.hands || []) handTouch(s, goal, 0.3);
}

const pledgeThrow = how => {
  const L = PLACE.L;
  L.lever.to = how === "drop" ? -0.75 : 0.25;
  sfx("pledgelever", [0.85, 1, 13.5], 1);
  worldAfter(0.7, () => (pledgeUnjam(how), (L.lever.to = 0.6)));
};
const PLEVER = [0, 0, 0];
const pledgeLeverAt = () => { const a = PLACE.L.lever.a; return vset(PLEVER, 0.85, 0.16 + Math.cos(a) * 1.1, 13.5 + Math.sin(a) * 1.1); }; // prettier-ignore
const pledgeLeverHands = () => [-1, 1].map(s => [s, { at: () => { const p = pledgeLeverAt(); const a = PLACE.L.lever.a, k = -0.09 + 0.05 * s; return [p[0], p[1] + k * Math.cos(a), p[2] + k * Math.sin(a)]; }, n: PLEDGE_PLUMB.n(s), axis: () => { const a = PLACE.L.lever.a; return [0, Math.cos(a), Math.sin(a)]; }, along: PLEDGE_PLUMB.along(), rod: 0.022, mid: true, form: "grip" }]); // prettier-ignore
// ---------- it sticks: the mirror of the sixth deck, out over the drop (string 7, right before yours) ----------
// PLEDGE.jam: "" not yet, "stuck" the rail stands, "free" it hangs straight and comes, "down" it is in the lift, "gone" it fell or went round
// Hand over hand: PLEDGE.hang { s where on the line, v, warn, slip, on: the chain has you and runs }
const PJAM = 14.4;
const pledgeKnotS = () => PLACE.L.river[7].s;
function pledgeJam() {
  const P = PLEDGE, F = PFLOW, L = PLACE.L, W = PLEDGE_SAY.walk, with_ = pledgeWith(), K = L.knot; // prettier-ignore
  P.jam = "stuck";
  P.jamT = 0;
  F.v = F.to = 0;
  F.jolt = 1.6; // (every string there is swings on, round you too)
  sfx("pledgestrain", K.at, 1);
  sfx("pledgecrash", K.at, 0.8);
  sfx("pledgesnap", K.at, 0.3);
  scoreHit("blow");
  score("dread", 2);
  for (let i = 0; i < 26; i++) fxSpark(K.at[0], K.at[1], K.at[2], (Math.random() - 0.5) * 3, 1.5 * Math.random(), (Math.random() - 0.5) * 3, 1.6, 0.8);
  stageShake(0.5, 0.9);
  stagePlay({
    id: "pledgejam",
    beats: [
      [0.2, () => (L.great.on = 0.25)], [0.55, () => (L.great.on = 0.7)], [0.7, () => (L.great.on = 0.4)], [1.1, () => (L.great.on = 1), true],
      [2.4, () => sfx("pledgecreak", K.at, 1)],
    ],
    done: () => {
      hudLine("The rail is stuck. Get the mirror loose");
      saveNow();
      worldAfter(with_ ? 9 : 1.5, () => P.jam === "stuck" && !P.hang && hudTell(`${with_ ? "" : "A mirror as wide as a door hangs crosswise in the rail, ribbons on its frame. "}Go out along the chain over the drop and lift it free, or throw the lever all the way over and let it fall`, 8));
    },
  }); // prettier-ignore
  if (with_) actorRun("tamo", [["look", () => K.at], ["say", W.jam, 3.4], ["wait", 3.8], ["say", W.jam2, 4.6], ["wait", 5], ["look", "you"], ["say", W.jam3, 5], ["wait", 5], ["look", () => K.at], ["wait", 999]]);
}
// `how`: "hand" you lifted it off, "teeth" backed off at the lever (a tinker), "drop" shaken loose: it falls
function pledgeUnjam(how) {
  const P = PLEDGE, F = PFLOW, L = PLACE.L, K = L.knot, W = PLEDGE_SAY.walk, with_ = pledgeWith(); // prettier-ignore
  if (P.jam !== "stuck") return;
  hudLine("");
  stageShake(0.5, 0.7);
  sfx("pledgesnap", K.at, 0.5);
  sfx("pledgewake", [19, 10, 9], 0.7);
  F.jolt = 1;
  for (let i = 0; i < 18; i++) fxSpark(K.at[0], K.at[1], K.at[2], (Math.random() - 0.5) * 4, 1.5 * Math.random(), (Math.random() - 0.5) * 4, 1.4, 0.8);
  F.v = how === "drop" ? 0.6 : 1.5;
  F.to = 0.85;
  score("wonder", 3);
  if (how === "drop") {
    P.jam = "gone";
    P.drop = { v: 0, t: 0 };
    factSet("pledge.mirror", "dropped");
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
// ---- lifted down, and carried in: your hands on her frame. Let go, and she stands where you left her ----
const PCARRY = { on: false, k: 0, yaw: 0, from: [0, 0, 0] };
function pledgeCarryAt(k) {
  // down off the hooks and along the way in; through the mouth of the lift edge on; crosswise at the back
  const K = PLACE.L.knot, C = PCARRY, M = K.mat, a = smooth(clamp(k / 0.25, 0, 1)), b = clamp((k - 0.2) / 0.55, 0, 1), c = smooth(clamp((k - 0.75) / 0.25, 0, 1)); // prettier-ignore
  const x = lerp(lerp(C.from[0], -0.95, b), -1.44, c), y = lerp(C.from[1], 1.63, a), z = lerp(C.from[2], 9, smooth(clamp((k - 0.05) / 0.35, 0, 1))), t = lerp(C.yaw * (1 - a), Math.PI / 2, c), q = Math.sin(t), w = Math.cos(t); // prettier-ignore
  M.set([w, 0, q, 0, 0, 1, 0, 0, -q, 0, w, 0, x, y, z, 1]);
  vset(K.at, x, y, z);
}
const PSIDE = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; // prettier-ignore
// where hand s holds the frame (left out: the middle of the glass)
function pledgeFrame(s) {
  const M = PLACE.L.knot.mat, dx = BODY.x - M[12], dz = BODY.z - M[14], side = dx * M[8] + dz * M[10] > 0 ? 1 : -1, l = s ? clamp(dx * M[0] + dz * M[2], -0.33, 0.33) + 0.2 * s * (-Math.sin(BODY.yaw) * M[0] + Math.cos(BODY.yaw) * M[2] > 0 ? 1 : -1) : 0; // prettier-ignore
  return vset(PSIDE[s ? (s + 3) / 2 : 0], M[12] + M[0] * l + M[8] * 0.04 * side, s ? M[13] - 0.98 : Math.min(1.45, M[13] - 0.35), M[14] + M[2] * l + M[10] * 0.04 * side);
}
function pledgeStand() {
  const K = PLACE.L.knot, C = PCARRY, T = pledgeMan(); // prettier-ignore
  if (!C.on) {
    Object.assign(C, { on: true, k: 0, yaw: Math.atan2(K.mat[2], K.mat[0]) });
    vecTo(C.from, K.at);
    if (Math.abs(C.yaw) > Math.PI / 2) C.yaw -= Math.PI * Math.sign(C.yaw); // (either face will do)
    pledgeStrip("rail");
    sfx("pledgecreak", K.at, 0.6);
    if (pledgeWith() && T) actorRun("tamo", [["walk", [[1.5, 10.6]], 0.9, -1.6], ["look", () => K.at], ["wait", 999]]);
  }
  pledgeHold(() => pledgeFrame(0), "Carry her in", 3.6, () => {
    C.on = false;
    sfx("pledgecrash", K.at, 0.25);
    pledgePark();
    factSet("pledge.mirror", "saved");
    PFLOW.to = 0.85;
    hudLine(`Find number ${PLEDGE_NO} in the river`);
    if (pledgeWith()) pledgeSay("tamo", PLEDGE_SAY.walk.stood, 4);
    worldAfter(4.5, pledgeComes);
  }, { near: 1.9, k: C.k, keep: true, hands: [-1, 1].map(s => [s, { at: () => pledgeFrame(s), n: () => { const M = K.mat, d = (BODY.x - M[12]) * M[8] + (BODY.z - M[14]) * M[10] > 0 ? 1 : -1; return vecOf(M[8] * d, 0, M[10] * d); }, form: "flat" }]), tick: (k, on, dt) => {
    C.k = k;
    pledgeCarryAt(k);
    // (she doesn't go through you)
    const M = K.mat, dx = BODY.x - M[12], dz = BODY.z - M[14], u = dx * M[0] + dz * M[2], v = dx * M[8] + dz * M[10]; // prettier-ignore
    if (Math.abs(u) < 0.8 && Math.abs(v) < 0.42) ((BODY.x += M[8] * (v < 0 ? -1 : 1) * dt * 1.4), (BODY.z += M[10] * (v < 0 ? -1 : 1) * dt * 1.4));
  } }); // prettier-ignore
}
// what Tamo says when your number is near
const pledgeComes = () => { if (PLEDGE.phase !== "river" || PLEDGE.took) return; const W = PLEDGE_SAY.walk; hudLine(`Find number ${PLEDGE_NO} in the river`); if (pledgeWith() && PLEDGE.phase === "river") actorRun("tamo", [["look", () => pledgeCradle().at], ["when", () => pledgeCradle().s > 18 && pledgeCradle().s < 40], ["say", W.comes, 3], ["when", () => PLEDGE.took], ["wait", 99]]); }; // prettier-ignore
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
  if (P.phase === "river" && !P.jam && F.v > 0.3 && pledgeKnotS() > PJAM && pledgeKnotS() < PJAM + 2) pledgeJam();
  if (P.jam === "down") return void (K.hidden = false);
  if (!P.jam) {
    // (it hangs in the river from the start: you may have seen it come)
    const s = pledgeKnotS();
    K.hidden = P.phase !== "river" || P.rain || s < 0.7 || s > 60;
    if (!K.hidden) (pledgeAt(K, PLEDGE_WAY, s, 0.05 * Math.sin(F.t)), (L.river[7].hidden = true));
    return;
  }
  P.jamT += dt;
  if (P.jam === "stuck") {
    // it works on: a creak, sparks, the lamp dips. And it does not wait for you for ever
    if (Math.floor(P.jamT / 3.7) !== P.jamN) ((P.jamN = Math.floor(P.jamT / 3.7)), P.jamT > 3 && !P.hang && (sfx("pledgecreak", K.at, 0.8), (F.jolt = Math.max(F.jolt, 0.25)), Array.from({ length: 7 }, () => fxSpark(K.at[0] + Math.random() - 0.5, K.at[1], K.at[2], Math.random() - 0.5, 0.4, Math.random() - 0.5, 1.2, 0.6)))); // prettier-ignore
    if (P.jamT > 75 && !P.hang && !P.busy) pledgeOnce("jamself", () => { if (!pledgeWith()) return pledgeUnjam("drop"); actorRun("tamo", [["say", PLEDGE_SAY.walk.jamself, 3.4], ["walk", [[1.0, 11.6], [0.75, 12.9]], 0.9, Math.PI / 2], ["call", () => P.jam === "stuck" && !P.hang && pledgeThrow("drop")], ["wait", 2.5], ["walk", [[1.0, 11.6], [1.4, 10.8]], 0.9, -0.5], ["wait", 99]]); }); // prettier-ignore
  }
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
  if (PCARRY.on) return void ((K.hidden = false), (F.to = 0.42));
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
// ---- hand over hand: your hands go from link to link ----
const PAT = { at: [0, 0, 0], mat: new Float32Array(16) };
const pledgeLinks = H => (s, out) => { const o = s > 0 ? 0.14 : 0, q = 0.28 * Math.round((H.s + H.v * 0.16 - o) / 0.28) + o; /* (a hand goes ahead of you, not after you) */ pledgeAt(PAT, PLEDGE_WAY, q, 0); return vset(out, PAT.mat[12], PAT.mat[13], PAT.mat[14]); }; // prettier-ignore
function pledgeOut() {
  const P = PLEDGE;
  if (P.hang || P.ride) return;
  P.hang = { s: 20.7, t: 0, v: 0, x: BODY.x, y: BODY.y, z: BODY.z, next: 2.6, warn: 0, slip: 0, on: false };
  P.hang.where = pledgeLinks(P.hang);
  sfx("rattle", null, 1);
  pledgeGripTake(P.hang.where, PLEDGE_OVER, 0.4);
  hudTell("Walk to go along the chain. When it creaks, hang still. C lets go over the floor", 5);
  if (pledgeWith()) pledgeSay("tamo", PLEDGE_SAY.walk.out, 4.4);
}
function pledgeHangTick(dt) {
  const P = PLEDGE, H = P.hang, F = PFLOW; // prettier-ignore
  if (!H) return;
  H.t += dt;
  pledgeAt(PAT, PLEDGE_WAY, H.s, 0);
  const M = PAT.mat, b = P.busy && P.busy.on && !H.on; // prettier-ignore
  // which way you look says which way is on
  const along = Math.cos(BODY.yaw) * M[0] + Math.sin(BODY.yaw) * M[2], want = H.on || b || H.t < 0.6 || H.slip > 0 ? 0 : INPUT.f * (along >= 0 ? 1 : -1) * (isFrom("thief") ? 1.25 : 0.92); // prettier-ignore
  H.v += clamp(want - H.v, -dt * 5, dt * 5);
  if (H.on) {
    // (it carries you now: the hands stay on their links)
    const d = F.v * dt;
    H.s += d;
    for (const s of [-1, 1]) H.where(s, PGRIP[s].p);
    H.hold ??= H.s;
    for (const s of [-1, 1]) (pledgeAt(PAT, PLEDGE_WAY, H.s + 0.09 * s, 0), vset(PGRIP[s].p, PAT.mat[12], PAT.mat[13], PAT.mat[14]));
    pledgeAt(PAT, PLEDGE_WAY, H.s, 0);
  } else {
    H.s = clamp(H.s + H.v * dt, PJAM + 0.95, 22);
    if (H.slip <= 0 && pledgeGripStep(dt, H.where, 0.15)) H.t > 0.7 && sfx("rattle", null, 0.45);
    pledgeAt(PAT, PLEDGE_WAY, H.s, 0);
    // the stuck chain gives by jerks: it creaks first
    if (H.t > 1 && H.s < 19.4 && !b && (H.next -= dt) < 0) {
      if (!H.warn) ((H.warn = 0.95), sfx("pledgecreak", [M[12], M[13], M[14]], 1), stageShake(0.12, 0.9));
      if (Math.random() < 0.6) fxSpark(M[12] - 0.6 * M[0], M[13] + 0.1, M[14], (Math.random() - 0.5) * 2, 0.5, (Math.random() - 0.5) * 2, 0.8, 0.5);
      if ((H.warn -= dt) <= 0) {
        const bad = Math.abs(H.v) > 0.25;
        H.warn = 0;
        H.next = 3.1;
        F.jolt = Math.max(F.jolt, bad ? 0.8 : 0.35);
        sfx("pledgelever", [M[12], M[13], M[14]], bad ? 1 : 0.6);
        stageShake(bad ? 0.8 : 0.3, 0.5);
        if (bad) ((H.slip = 0.6), (H.one = 1), (P.slips = (P.slips || 0) + 1), handFree(1, 0.25), sfx("cloth", null, 1), pledgeOnce("slip", () => hudTell("One hand off. Hang still when it creaks", 3)));
      }
    }
    if (H.slip > 0) {
      ((H.slip -= dt), (H.s = Math.min(21, H.s + 2.6 * dt)));
      H.where(-1, PGRIP[-1].p);
      if (H.slip <= 0) (pledgeGripTake(H.where, PLEDGE_OVER, 0.25));
    }
  }
  const k = smooth(Math.min(1, H.t / 0.7)), dip = H.slip > 0 ? 0.28 * smooth(H.slip / 0.6) : 0, sway = 0.03 * Math.sin(H.t * 2.1); // prettier-ignore
  pledgeHangAt(M[12] - M[8] * sway, M[13] - PLEDGE_UNDER - 0.04 * Math.abs(Math.sin((H.s * Math.PI) / 0.28)) - dip, M[14] - M[10] * sway, k, H, 0.52); // (one hand is always further back than the other)
  vset(MOVE.ok, 3.2, 0, 8.6), vset(MOVE.ok2, 3.2, 0, 8.6);
  if (H.on ? H.s > 21.6 : H.t > 1.2 && (H.s > 21.2 || (INPUT.low && H.s > 20.4))) pledgeDown();
}
function pledgeDown() {
  if (!PLEDGE.hang) return;
  PLEDGE.hang = null;
  pledgeGripLet();
  BODY.ground = false;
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
  Object.assign(PCARRY, { on: false, k: 0 });
  Object.assign(P, { on: true, phase: "", t: 0, how, foes: [], work: null, made: false, ride: null, rain: false, peace: false, way: "", whole: false, took: false, busy: null, amb: 1, said: {}, best: 0, freed: false, pinned: false, killed: false, over: false, dead: 0, rode: false, armed: false, kept: P.kept && P.back ? P.kept : [], lift: 0, deal: "", came: false, torchT: 0, refused: false, dealt: false, loud: false, callT: 0, alone: 0, end: "", hits: 0, near: null, lever: false, jam: "", hang: null, drop: null, cock: 0.5, slips: 0, books: "", heave: 0, rodeDrop: false, haul: null, climb: null, slide: null, meet: null, flee: 0, sethUp: false, idle: 0, passed: 0, leverT: 0 }); // prettier-ignore
  Object.assign(PFLOW, { s: -14, v: 0, to: 0, t: 0, link: 0, set: false, jolt: 0, br: 0 });
  L.held.hidden = false;
  pledgeHeld(false);
  L.whip.hidden = true;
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
  L.torch.forEach(q => (q.lamp.reach = 18));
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
  pledgeHeld(false);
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
  if (id === "bench") (bodyPlace(1.5, 3.4, -1.7, 0), man(0.6, 1.85, -1.2), pledgeRiverOn(true), (P.took = true), pledgeOff(pledgeCradle()), pledgeWalkOff(), hudLine("Put the gun together on the bench"));
  if (id === "dark") {
    bodyPlace(1.6, 3.4, 1.2, 0);
    pledgeRiverOn(true);
    P.took = true;
    P.whole = !!P.keepWhole;
    if (pledgeCradle().special) pledgeOff(pledgeCradle());
    pledgeNight(0);
    if (T) T.hidden = true;
    P.t = 8.5;
    P.torchT = 6;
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
// the lever is over: every lamp sinks, something very far up wakes, deck after deck comes on, and forty years begin to walk. You are where you are
const pledgeFloor = n => { pledgeLamps(n, 0.8); sfx("lightsOn", [10, PLEDGE_LV[n] + 2.4, 9], 0.9); sfx("pledgecrash", [10, PLEDGE_LV[n] + 2.4, 9], 0.25); stageShake(0.12, 0.35); }; // prettier-ignore
function pledgeStart() {
  const P = PLEDGE, L = PLACE.L, T = pledgeMan(), W = PLEDGE_SAY.walk, void_ = [10, 5, 9]; // prettier-ignore
  P.phase = "river";
  P.t = 0;
  hudLine("");
  L.lever.to = 0.6;
  sfx("pledgelever", [0.85, 1, 13.5], 1);
  stageShake(0.3, 0.4);
  if (T && pledgeWith()) {
    actorRun("tamo", [
      ["look", [10, 6, 9]], ["wait", 1.2], ["say", W.wakes, 3.6], ["wait", 3.4], ["say", W.rail, 3.2], ["walk", [[2.6, 11.2], [3.4, 11.5]], 1.0, -0.5], ["look", [9, 5, 9]],
      ["when", () => P.running, 0.2], ["wait", 5], ["look", "you"], ["say", W.number, 3.8], ["look", () => [L.river[8].at[0], 1.6, L.river[8].at[2]]], ["wait", 7], ["say", W.river, 4.6], ["wait", 5], ["call", () => (P.evening = true)], ["wait", 5], ["say", W.river2, 4.4], ["wait", 999],
    ]); // prettier-ignore
  }
  P.running = false;
  stagePlay({
    id: "pledgeriver",
    beats: [
      [0.25, () => { L.lv.forEach(v => v.forEach(l => (l.on = 0.14))); sfx("lightsOut", [10, 4, 9], 0.8); }, true],
      [1.3, () => { sfx("pledgewake", [19, 10, 9], 1); stageShake(0.3, 2.4); for (let i = 0; i < 16; i++) fxSpark(5 + 10 * Math.random(), 7 + 4 * Math.random(), 5 + 8 * Math.random(), 0, -0.4, 0, 1.6, 0.4); }, true, { see: void_, cone: 1.0, most: 7 }],
      [2.6, () => pledgeFloor(0), true], [3.7, () => pledgeFloor(1), true], [4.7, () => pledgeFloor(2), true], [5.6, () => pledgeFloor(3), true],
      [6.4, () => ((L.great.on = 0.35), sfx("lightsOn", L.great.at, 0.6))], [6.52, () => (L.great.on = 0)], [6.9, () => ((L.great.on = 1), sfx("lightsOn", L.great.at, 1), scoreHit("reveal"), stageShake(0.35, 0.8)), true],
      [7.4, () => ((L.over[1].on = 1), sfx("lightsOn", L.over[1].at, 0.5)), true], [7.8, () => ((L.over[0].on = 1), sfx("lightsOn", L.over[0].at, 0.5)), true],
      // it starts with a jerk, and one string that hung by a thread doesn't hold
      [8.3, () => { P.running = true; pledgeRun(0.85); PFLOW.jolt = 1.5; stageShake(0.4, 0.9); const m = L.river.find(m => !m.special && m.s > 11 && m.s < 13.2 && !m.lost); if (m) ((m.lost = true), (P.loose = { m, v: 0 }), sfx("pledgesnap", m.at, 0.4)); }, true, { near: [3.2, 9, 5], most: 9 }],
    ],
    done: () => {
      hudLine(`Find number ${PLEDGE_NO} in the river`);
      score("wonder", 4);
      saveNow();
      if (!pledgeWith()) worldAfter(4, () => hudTell("The ticket on the empty gun says 2291. The tin plates count up as they come", 5));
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
  pledgeWalkOff();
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

// from here you walk with it in your hand, and somewhere on that walk the lamps go (pledgeBenchTick)
function pledgeWalkOff() {
  Object.assign(PLEDGE, { walkAt: [BODY.x, BODY.z], walkT: 0 });
  pledgeHeld(true);
}
function pledgeBenchTick(dt) {
  const P = PLEDGE;
  P.walkT += dt;
  if (P.walkT > 1.6 && (P.walkT > 14 || len2(BODY.x - P.walkAt[0], BODY.z - P.walkAt[1]) > 2.6 || (P.busy && P.busy.k > 0.3))) pledgeLights();
}

// ---------- 3. the bench, and the lamps ----------
const PLEDGE_BENCH = [1.14, 0.9, 0.94];
function pledgeFit() {
  PLEDGE.whole = true;
  pledgeHeld(false);
  sfx("dryclick" in SFX ? "dryclick" : "switch", PLEDGE_BENCH, 1);
  hudTell("It clicks. Eight in it. The Tack is a gun again", 4);
  PLACE.L.gunM.hidden = true;
  if (PLEDGE.phase === "dark") hudLine(pledgeTask());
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
  const P = PLEDGE, L = PLACE.L, T = pledgeMan(), W = PLEDGE_SAY.night, with_ = pledgeWith(); // prettier-ignore
  P.phase = "dark";
  P.t = 0;
  score("dread", 2);
  const out = n => () => (pledgeLamps(n, 0), sfx("lightsOut", [10, PLEDGE_LV[n] + 2, 9], 1 - n * 0.12), stageShake(0.12, 0.3)); // prettier-ignore
  if (T && with_) actorRun("tamo", [["look", [12, 12, 10]], ["wait", 1.3], ["say", W.lamps, 2.2], ["wait", 3], ["say", W.key, 2.4], ["wait", 3.4], ["look", "you"], ["say", W.coats, 3.8], ["wait", 1.4], ["walk", [[2.4, 1.9], [5.4, 1.1], [13.4, 1.1]], 1.4, 0], ["call", p => (p.hidden = true)]]);
  stagePlay({
    id: "pledgelights",
    beats: [
      [0.2, () => sfx("switch", [18, 12, 12], 1)],
      [0.7, () => (out(3)(), (L.over[1].on = 0.1)), true], [2.4, () => (out(2)(), (L.over[0].on = 0.06)), true],
      // (three lamps come in on the far side, two floors up: pledgeTorches)
      [3.4, () => ((P.torchT = 0.001), sfx("pledgesteps", [18, 8, 8], 1)), true],
      [4.2, out(1), true], [5.0, () => ((L.great.on = 0.45), sfx("lightsOut", [19, 11, 9], 0.6)), true], [6.0, () => (out(0)(), pledgeNight(1)), true],
      [7.6, () => pledgeFar(...W.over, [18, 8, 5])], [10.4, () => pledgeFar(...W.over2, [17, 8, 2])], [14.2, () => pledgeFar(...W.over3, [2, 5, 5])],
    ],
    done: () => {
      if (T && with_) worldAfter(6, () => P.phase === "dark" && (T.hidden = true));
      hudTell("Up the stair behind them is the way out. Ride over with the coats; step out and talk; or fight: a small pistol, a hammer and a guard's stick hang on the rail", 9);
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
      // along the far gallery, down, over your head, and down the last stair
      const s = clamp((P.torchT - 0.6 - i * 0.8) * 3.4, 0, 99), k = PLEDGE_UPS[7] - s, at = pledgeSpot(Math.max(0, k)); // prettier-ignore
      q.m.hidden = false;
      q.lamp.on = P.torchT > i * 0.5 ? (at[1] > 5 ? 3 : 1.6) : 0;
      // (they shine out over the drop as they go: what hangs there throws its shadow over to you)
      const mid = Math.atan2(9 - at[2], 10 - at[0]), a = i === 1 && k > 8 ? mid + 0.7 * Math.sin(P.torchT * 0.9) : at[3] + Math.PI + turnTo(at[3] + Math.PI, mid) * (k > 8 ? 0.35 + 0.35 * Math.sin(P.torchT * 1.3 + i * 2) : 0), y = at[1] + 1.15; // prettier-ignore
      vset(q.m.at, at[0], y, at[2]);
      if (!i && Math.floor(P.torchT / 1.5) !== P.stepN && k > 0) ((P.stepN = Math.floor(P.torchT / 1.5)), sfx("pledgesteps", q.m.at, 0.8));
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
  if (P.phase !== "dark" || P.peace) return 0;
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
  P.meet = null;
  for (const f of P.foes) if (!f.off && !f.dead) ((f.way0 = f.post.way), foeWake(f, true));
  score("fight", 1.5);
  hudLine("They want the gun more than you do. Hold them off");
}
// you step out. What follows is done with the hands as much as said: hold the number up to her lamp, let her take the plate; or talk; or walk off
function pledgeCall() {
  const P = PLEDGE, f = pledgeFoe("sethe"), S = PLEDGE_SAY.night, N = fact("tamo.sethe"); // prettier-ignore
  pledgePeace();
  score("dread", 2);
  P.way = "talk";
  P.meet = { step: "open", t: 0, far: Math.max(9.5, len2(f.p.x - BODY.x, f.p.z - BODY.z) + 2.5) };
  personLook(f.p, "you");
  pledgeSay("sethe", S.come[N === "sold" ? 2 : N === "promised" ? 1 : 0], 3.4);
}
const pledgeAsk = () => talkOpen(pledgeFoe("sethe").p, pledgeTalk(PLEDGE.meet && PLEDGE.meet.step === "read"), () => PLEDGE.deal && !PLEDGE.refused && pledgeDeal());
// she has read it, on your hand or by herself
function pledgeShown() {
  const M = PLEDGE.meet, S = PLEDGE_SAY.night; // prettier-ignore
  if (!M || M.step === "read") return;
  Object.assign(M, { step: "read", t: 0, said: 0 });
  factSet("pledge.told", true);
  pledgeHeld(false);
  sfx("pledgetake", null, 0.7);
  pledgeSay("sethe", S.one, 2.4);
}
function pledgeMeetTick(dt) {
  const P = PLEDGE, M = P.meet, f = pledgeFoe("sethe"), S = PLEDGE_SAY.night; // prettier-ignore
  if (!M || P.dealt || P.refused || TALK.on) return;
  M.t += dt;
  const at = (t, fn) => M.t > t && !(M.said & (1 << t)) && ((M.said |= 1 << t), fn()), far = len2(f.p.x - BODY.x, f.p.z - BODY.z) > M.far; // prettier-ignore
  if (M.step === "open") {
    at(4, () => pledgeSay("sethe", S.show, 4.4));
    at(16, () => pledgeSay("sethe", S.wait, 3));
    at(28, () => pledgeSay("sethe", S.self, 3));
    at(31, pledgeShown); // (you only stood there: she leans in with her lamp)
    if (far) (pledgeSay("sethe", S.off, 3), pledgeWar());
    return;
  }
  at(2, () => pledgeSay("sethe", S.one2, 4));
  if (M.t > 6 && (far || M.t > 27)) ((P.deal = "gun"), pledgeSay("sethe", S.by, 3), pledgeDeal());
}
// it is settled: she calls the big one to stop the rail, and that is what does it
function pledgeDeal() {
  const P = PLEDGE, S = PLEDGE_SAY.night; // prettier-ignore
  if (P.dealt) return;
  P.dealt = true;
  P.way = "talk";
  hudLine("");
  pledgeHeld(false);
  worldAfter(P.deal === "cells" ? 0.1 : 2.6, () => pledgeSay("sethe", S.stop, 3));
  const b = pledgeFoe("bren");
  if (b && !b.dead) ((b.home = [3.4, 5.6, 0]), navWay(b, 3.4, 5.6));
  worldAfter(5.4, () => pledgeBreak());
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
  if (!P.came && P.made && P.torchT > 2.2 + PLEDGE_UPS[7] / 3.4) pledgeCome();
  pledgeMeetTick(dt);
  P.near = pledgeNear();
  if (!P.came || P.dealt) return;
  const up = P.foes.some(f => f.awake && !f.dead);
  if (up && !P.loud) ((P.loud = true), score("fight", 1.2), pledgeOnce("cut", () => pledgeSay("bren", PLEDGE_SAY.night.see, 2.4)));
  if (!up && P.loud && !P.peace) ((P.loud = false), score("hunt", 3));
  // off up the stair, unseen or not: from there the big one's cutter goes into the chain
  if (BODY.y > 1.5 && !P.peace && !P.ride) return ((P.way = P.refused || P.foes.some(f => f.dead || f.hp < f.K.hp) ? "fight" : "quiet"), pledgeBreak());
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
  P.meet = null;
  pledgeHeld(false);
  factSet("pledge.fell", true);
  hudLine("");
  score("run", 1);
  const at = [18.9, 10.2, 9], spark = n => { for (let i = 0; i < n; i++) fxSpark(at[0] - 0.4, at[1], at[2], -1 - 3 * Math.random(), 1.5 * Math.random(), (Math.random() - 0.5) * 3, 1.4, 0.7); }; // prettier-ignore
  const why = { quiet: PLEDGE_SAY.night.cut, talk: PLEDGE_SAY.night.brake, fight: PLEDGE_SAY.night.cutter }[P.way] || PLEDGE_SAY.night.cutter;
  pledgeFar(...why);
  stagePlay({
    id: "pledgebreak",
    beats: [
      [0.2, () => ((L.great.on = 0.2), stageShake(0.25, 2)), true],
      [0.7, () => (spark(9), sfx("pledgestrain", at, 1), (PFLOW.jolt = 0.8))], [1.2, () => spark(12)], [1.7, () => (spark(12), sfx("pledgestrain", at, 0.8))], [2.1, () => spark(12)],
      [2.4, () => ((PFLOW.to = PFLOW.v = 0), spark(30), sfx("pledgesnap", at, 1), scoreHit("blow"), stageShake(1, 0.9), pledgeRainStart()), true, { see: at, cone: 0.7, most: 2 }],
      // (every lamp in the shaft comes on at once: what held the rail holds the lamps too)
      [3.1, () => (pledgeSurge(), sfx("lightsOn", [10, 8, 9], 1)), true],
      [3.6, () => (P.flee = 0.001), true], [4.0, () => sfx("pledgefall", [10, 4, 9], 1)], [4.6, () => (stageShake(0.5, 1), sfx("pledgefall", [6, 2, 9], 1))],
    ],
    done: () => (P.rain || pledgeRainStart(), pledgeRunStart(false)),
  }); // prettier-ignore
}
// the three run for the stair before you; who is out of sight is gone
function pledgeFleeTick(dt) {
  const P = PLEDGE, to = [8.9, 17.1]; // prettier-ignore
  P.flee += dt;
  let left = 0;
  for (const f of P.foes) {
    if (f.off || f.dead || (P.sethUp && f.post.id === "sethe")) continue;
    if (f.knee) { if (P.flee > 9 || (P.flee > 2 && !stageSeen(f.p.head()))) (foeAway(f), PEOPLE.includes(f.p) && PEOPLE.splice(PEOPLE.indexOf(f.p), 1)); else left++; continue; } // prettier-ignore
    const d = len2(f.p.x - to[0], f.p.z - to[1]);
    if (d < 1.1 || P.flee > 14 || (P.flee > 3 && !stageSeen(f.p.head(), 0.9))) { foeAway(f); continue; } // prettier-ignore
    left++;
    if (!f.fleeing || (f.fleeing -= dt) < 0) ((f.fleeing = 1.5), Object.assign(f, { awake: false, seen: 0, state: "idle", way0: null, home: [to[0], to[1], 3.14] }), navWay(f, to[0], to[1]));
  }
  if (!left) P.flee = 0;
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
  if (again) for (const f of P.foes) f !== s && !f.off && !f.dead && foeAway(f);
  else P.flee ||= 0.001;
  P.idleAt = [BODY.x, BODY.y, BODY.z];
  P.idle = 0;
  L.whip.hidden = false;
  L.whip.y = PLEDGE_LV[1] + 1.55;
  vset(L.whip.at, 2.86, L.whip.y, 14.2);
  if (again && s) (foeAway(s), PEOPLE.includes(s.p) && PEOPLE.splice(PEOPLE.indexOf(s.p), 1));
  pledgeSurge();
  PLACE.rooms[0].haze = 0.006;
  hudLine("Up. The stair, before it all comes down");
  score("run", 1);
  worldNear("well");
  if (again) {
    // (what lay behind you is gone already)
    for (const m of L.slabs) if (m.k < 0 && P.best > m.range[0] + 0.5 && m.part !== "east") (pledgeSlab(m), pledgeSlabDone(m));
    if (P.best > 51) for (const m of L.slabs) if (m.k < 0 && m.part === "east") (pledgeSlab(m), pledgeSlabDone(m), (P.killed = true), pledgeGone());
    for (const f of L.falls) if (f.k < 0 && f.p >= 0 && P.best > f.p) ((f.k = 1), (f.hidden = false), vset(f.at, ...f.to), f === L.books && P.best > PLEDGE_UPS[7] + 2 && ((f.hidden = true), vset(f.at, 0, -40, 0)));
    const q = pledgeSpot(pledgeFirm(P.best));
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
  if (again) pledgeSetheUp();
  if (!STAGE.on) saveNow();
}
// she, with an arm in the chain on the second gallery (put there when nobody can see it)
function pledgeSetheUp() {
  const P = PLEDGE, L = PLACE.L, s = pledgeFoe("sethe"); // prettier-ignore
  if (P.sethUp || !s) return; // (her body may still be in the making)
  P.sethUp = true;
  if (s && !P.freed && !P.killed) {
    if (!s.off) foeAway(s);
    if (PEOPLE.includes(s.p)) PEOPLE.splice(PEOPLE.indexOf(s.p), 1);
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
}
// ---- a stretch of gallery gives way: a crack, then it swings down on the end that still holds. If you are on it you go down with it, and climb it like a ladder ----
function pledgeSlab(m) {
  const r = PLACE.rooms[0], L = PLACE.L; // prettier-ignore
  Object.assign(m, { k: 0, hidden: false, a: 0, v: 0, vy: 0, dy: 0 });
  for (const b of L.parts[m.part]) boxGone(b, r);
  // (what lay on it goes with it)
  m.load = [...L.falls].filter(f => !f.hidden && f.k >= 0 && pledgeSlabOn(m, f.to[0], f.to[2]) > 0 && Math.abs(f.to[1] - m.hinge[1]) < 0.5);
}
// how far from its hinge (x, z) is, if it is over this stretch
function pledgeSlabOn(m, x, z) {
  const u = (x - m.hinge[0]) * m.e[0] + (z - m.hinge[2]) * m.e[1], w = Math.abs(-(x - m.hinge[0]) * m.e[1] + (z - m.hinge[2]) * m.e[0]); // prettier-ignore
  return w < 1.35 && u > -0.05 && u < m.long * Math.cos(m.a) + 0.1 ? Math.max(0.001, u / Math.cos(m.a)) : 0;
}
function pledgeSlabMat(m) {
  const c = Math.cos(m.a), q = Math.sin(m.a), [ex, ez] = m.e, M = m.mat, S = (i, x, z) => { const u = x * ex + z * ez; M[i] = x + ex * u * (c - 1); M[i + 1] = -u * q; M[i + 2] = z + ez * u * (c - 1); }; // prettier-ignore
  S(0, 1, 0), S(8, 0, 1);
  ((M[4] = ex * q), (M[5] = c), (M[6] = ez * q));
  ((M[12] = m.hinge[0]), (M[13] = m.hinge[1] + m.dy), (M[14] = m.hinge[2]));
  for (const f of m.load || []) {
    const u = (f.to[0] - m.hinge[0]) * ex + (f.to[2] - m.hinge[2]) * ez, side = [f.to[0] - m.hinge[0] - ex * u, f.to[2] - m.hinge[2] - ez * u]; // prettier-ignore
    vset(f.at, m.hinge[0] + side[0] + ex * u * c, m.hinge[1] + m.dy - u * q, m.hinge[2] + side[1] + ez * u * c);
    if (m.k >= 9 && !m.rests) f.hidden = true;
  }
}
function pledgeSlabDone(m) {
  m.k = 9;
  m.a = m.most;
  m.hidden = !m.rests;
  pledgeSlabMat(m);
}
function pledgeSlabTick(dt) {
  const P = PLEDGE, L = PLACE.L, B = BODY; // prettier-ignore
  for (const m of L.slabs) {
    const near = Math.abs(B.y - m.hinge[1]) < 0.5;
    if (m.k < 0) {
      // (the one with her on it holds, as long as she is on it; unless you came up here out of a fight and walked by)
      const go = m.warnT > 0 || (P.best > m.on && P.best < m.on + 25 && (m.part !== "east" || (P.freed ? (P.freeT = (P.freeT || 0) + dt) > 4.4 : P.way === "fight" && P.best > 53)));
      if (!go) continue;
      if (!m.warnT) ((m.warnT = m.warn), sfx("pledgecreak", m.hinge, 1), sfx("pledgestrain", [m.hinge[0] + m.e[0] * m.long, m.hinge[1], m.hinge[2] + m.e[1] * m.long], 0.6), stageShake(0.3, m.warn));
      // the crack runs across it at the far end: dust, and sparks
      if (Math.random() < 0.6) fxSpark(m.hinge[0] + m.e[0] * m.long + (Math.random() - 0.5) * 2, m.hinge[1], m.hinge[2] + m.e[1] * m.long + (Math.random() - 0.5) * 2, 0, 1, 0, 1, 0.6);
      if ((m.warnT -= dt) > 0) continue;
      m.warnT = 0;
      pledgeSlab(m);
      sfx("pledgefall", m.hinge, 1);
      stageShake(0.8, 0.9);
      if (m.part === "east" && !P.freed) (pledgeGone(), (P.killed = true));
      continue;
    }
    if (m.k >= 9 && !m.rests) continue;
    const d = near || P.slide ? pledgeSlabOn(m, B.x, B.z) : 0;
    if (d && !P.slide && !P.haul && !P.climb && (m.k < 9 ? m.k < 0.5 || m.a > 0 : true) && !m.vy && Math.abs(B.y - (m.hinge[1] - d * Math.sin(m.a))) < 0.6) pledgeSlideOn(m, d);
    if (m.k >= 9) continue;
    m.k += dt / 10;
    if (m.a < m.most) {
      m.v += dt * 2.6;
      m.a = Math.min(m.most, m.a + m.v * dt);
      if (m.a >= m.most) (sfx("pledgecrash", [B.x, m.hinge[1] - 2, B.z], 1), stageShake(0.7, 0.6), (m.hung = m.rests ? 0.1 : 1.2));
    } else if (P.slide && P.slide.m === m) m.hung = 1.2;
    else if ((m.hung -= dt) < 0) {
      if (m.rests) pledgeSlabDone(m);
      else ((m.vy -= 9.8 * dt), (m.dy += m.vy * dt), m.told || ((m.told = 1), sfx("pledgefall", m.hinge, 0.8)));
      if (m.dy < -14) (pledgeSlabDone(m), sfx("pledgecrash", [m.hinge[0], 0, m.hinge[2]], 1));
    }
    pledgeSlabMat(m);
  }
}
// you, on a floor that is a slope: up it on hands and feet. Steep, it slides you down
function pledgeSlideOn(m, d) {
  const g = (PLEDGE.slide = { m, d, w: -(BODY.x - m.hinge[0]) * m.e[1] + (BODY.z - m.hinge[2]) * m.e[0], t: 0, hands: false });
  g.where = (s, out) => { const q = Math.max(0.05, 0.42 * Math.round((g.d - 0.45 - (s > 0 ? 0.21 : 0)) / 0.42) + (s > 0 ? 0.21 : 0)), w = g.w - 0.2 * s, c = Math.cos(m.a), n = Math.sin(m.a); return vset(out, m.hinge[0] + m.e[0] * (q * c + n * 0.01) - m.e[1] * w, m.hinge[1] - q * n + 0.01, m.hinge[2] + m.e[1] * q * c + m.e[0] * w); }; // prettier-ignore
}
function pledgeSlideTick(dt) {
  const P = PLEDGE, g = P.slide, B = BODY; // prettier-ignore
  if (!g) return;
  const m = g.m, steep = m.a > 0.3, c = Math.cos(m.a), q = Math.sin(m.a), cy = Math.cos(B.yaw), sy = Math.sin(B.yaw); // prettier-ignore
  g.t += dt;
  const x = INPUT.f * cy - INPUT.s * sy, z = INPUT.f * sy + INPUT.s * cy, up = -(x * m.e[0] + z * m.e[1]), side = -x * m.e[1] + z * m.e[0], held = !!KEYS.KeyE; // prettier-ignore
  const pull = steep ? (held || up > 0.2 ? 0 : 1.9 * q) : 0; // (nothing in your hands: you slide)
  g.d += (pull - up * (steep ? 1.25 : INPUT.run ? 3.4 : 1.8)) * dt;
  g.w = clamp(g.w + side * dt * (steep ? 0.7 : 1.6), -1.05, 1.05);
  if (steep && m.a > 0.2) B.low = Math.min(1, B.low + dt * 5); // (on hands and knees)
  if (steep && m.a >= m.most * 0.7 && !g.hands) ((g.hands = true), pledgeGripTake(g.where, null, 0.25), pledgeOnce("slab", () => hudTell("Climb! It hangs by one end", 3)));
  if (g.hands) pledgeGripStep(dt, g.where, 0.24) && sfx("rattle", null, 0.4);
  const off = g.d < 0.02 || g.d > m.long - 0.1 || FIGHT.down; // prettier-ignore
  B.x = m.hinge[0] + m.e[0] * g.d * c - m.e[1] * g.w;
  B.z = m.hinge[2] + m.e[1] * g.d * c + m.e[0] * g.w;
  B.y = m.hinge[1] - g.d * q;
  // (your eyes are near the floor you climb)
  B.vx = B.vy = B.vz = 0;
  B.ground = true;
  B.pace = Math.min(1, Math.abs(up) + Math.abs(side)) * (steep ? 0.4 : 1);
  vset(B.old, B.x, B.y, B.z);
  if (!off) return;
  P.slide = null;
  if (g.hands) pledgeGripLet();
  if (g.d < 0.1) ((B.x -= m.e[0] * 0.3), (B.z -= m.e[1] * 0.3), (B.y = m.hinge[1]), (P.best = Math.max(P.best, m.range[1])));
}
// a place on the way up that is still there
function pledgeFirm(s) {
  for (const m of PLACE.L.slabs) if (m.k >= 0 && s > m.range[0] - 0.4 && s < m.range[1] + 0.5) return m.range[1] + 0.6;
  return s;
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
// (it rises in your hands; and what stood on it, one floor up, comes after it)
function pledgeHeave(k, on, dt) {
  const P = PLEDGE, L = PLACE.L, m = L.books; // prettier-ignore
  P.heave = k;
  m.at[1] = PLEDGE_LV[2] + 0.14 * smooth(k);
  if (k > 0.25 && L.after.k < 0) ((L.after.k = 0), (L.after.warn = 1.25), vset(L.after.to, BODY.x, PLEDGE_LV[2], BODY.z), sfx("pledgecreak", [BODY.x, 11, BODY.z], 1), hudTell("Over you! Step back", 1.6));
}
function pledgeBooksTick(dt) {
  const L = PLACE.L, m = L.books; // prettier-ignore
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
  if (PLEDGE.best > PLEDGE_UPS[2] || BODY.y > 6) pledgeSetheUp();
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
  pledgeSlabTick(dt);
  pledgeSlideTick(dt);
  // nobody stands still in here for long
  if (len3(B.x - P.idleAt[0], B.y - P.idleAt[1], B.z - P.idleAt[2]) > 1.6 || P.busy || P.slide || P.haul || P.climb) ((P.idle = 0), vset(P.idleAt, B.x, B.y, B.z));
  else if ((P.idle += dt) > 5.5) {
    P.idle = 0;
    const f = L.after.k < 0 || L.after.k >= 1 ? L.after : null;
    if (f) (Object.assign(f, { k: 0, warn: 1.3 }), vset(f.to, B.x + 0.2, B.y, B.z), sfx("pledgecreak", [B.x, B.y + 3, B.z], 1), stageShake(0.2, 1.2));
  }
  if (P.best > PLEDGE_UPS[4]) for (const m of L.rings) if (m.ring === PLEDGE_RINGS[1] && m.go < 900 && !m.lies && P.rainT < m.go) m.go = Math.min(m.go, P.rainT + 2.5 * hash(m.s0));
  // you fell: up again where you were, and it hurt
  const q = pledgeSpot(P.best);
  if (B.y < q[1] - 1.6 && P.best > 4 && !P.slide && !P.haul) {
    fightHurt(1, null, true);
    MOVE.fell = 0.9;
    const w = pledgeSpot(pledgeFirm(P.best + 0.4));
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
// ---- the chain that runs up: an arm in it, and it takes you two floors up past everything and everybody ----
const PHAUL = [2.86, 14.2];
function pledgeHaul() {
  const P = PLEDGE, L = PLACE.L; // prettier-ignore
  P.haul = { t: 0, v: 0.4, x: BODY.x, y: BODY.y, z: BODY.z, from: L.whip.y };
  pledgeGripTake(pledgeHaulAt, PLEDGE_PLUMB, 0.3);
  sfx("pledgestart", [2.8, 5, 14.2], 0.8);
  sfx("rattle", null, 1);
}
const pledgeHaulAt = (s, out) => vset(out, PHAUL[0], PLACE.L.whip.y + 0.12 + (s > 0 ? 0.2 : 0), PHAUL[1]);
function pledgeHaulTick(dt) {
  const P = PLEDGE, H = P.haul, L = PLACE.L, W = L.whip, B = BODY; // prettier-ignore
  if (!H) return;
  H.t += dt;
  const top = PLEDGE_LV[3] + 1.75, on = !!(KEYS.KeyE || KEYS.KeyW || STAGE.key || H.t < 1.2); // prettier-ignore
  H.off = on ? 0 : (H.off || 0) + dt;
  if (H.t > 0.35) ((H.v = Math.min(2.7, H.v + dt * 1.1)), (W.y += H.v * dt), (W.at[1] = W.y));
  for (const s of [-1, 1]) pledgeHaulAt(s, PGRIP[s].p);
  if (Math.floor(W.y / 0.5) !== H.n) ((H.n = Math.floor(W.y / 0.5)), sfx("pledgelink", W.at, 0.5));
  // the other end of it comes down past you
  if (H.t > 1.5 && !H.met) ((H.met = 1), sfx("pledgefall", [4.4, B.y, 14], 1), stageShake(0.7, 1), Array.from({ length: 14 }, () => fxSpark(4.2, B.y + 3, 14 + Math.random() - 0.5, -1 + Math.random(), -5, 0, 1, 1))); // prettier-ignore
  if (B.y > PLEDGE_LV[1] + 1.2 && pledgeWith() && !P.pinned) pledgeOnce("past", () => pledgeSay("tamo", PLEDGE_SAY.up.past, 3.6));
  pledgeHangAt(PHAUL[0], W.y + 0.05, PHAUL[1], smooth(Math.min(1, H.t / 0.45)), H);
  if (H.off > 0.45) {
    // you let go: over the first gallery still a jump, higher it isn't
    P.haul = null;
    pledgeGripLet();
    B.ground = false;
    W.y = -40;
    W.at[1] = -40;
    if (B.y < PLEDGE_LV[1] + 1.2) ((W.y = W.at[1] = H.from), (B.vx = -2.6), (B.vy = 1.2), (B.x = Math.min(B.x, 2.75)));
    return;
  }
  if (W.y < top) return;
  // over the railing of the third
  P.haul = null;
  pledgeGripLet();
  bodyPlaceSoft(1.75, PLEDGE_LV[3], 14.2);
  P.best = Math.max(P.best, pledgeWhere(1.75, PLEDGE_LV[3], 14.2));
  P.hauled = true;
  sfx("land" in SFX ? "land" : "cloth", null, 0.8);
}
// (a stride to where you stand next, your head stays as it is)
function bodyPlaceSoft(x, y, z) {
  const P = PLEDGE;
  P.stride = { t: 0, a: [BODY.x, BODY.y, BODY.z], b: [x, y, z] };
}
function pledgeStrideTick(dt) {
  const P = PLEDGE, q = P.stride; // prettier-ignore
  if (!q) return;
  q.t += dt / 0.55;
  const k = smooth(Math.min(1, q.t));
  BODY.x = lerp(q.a[0], q.b[0], k);
  BODY.z = lerp(q.a[2], q.b[2], k);
  BODY.y = lerp(q.a[1], q.b[1], k) + 0.35 * Math.sin(Math.PI * k);
  BODY.vx = BODY.vy = BODY.vz = 0;
  BODY.ground = true;
  vset(BODY.old, BODY.x, BODY.y, BODY.z);
  if (q.t >= 1) ((BODY.y = q.b[1]), (P.stride = null), vset(MOVE.ok, ...q.b), vset(MOVE.ok2, ...q.b));
}
// ---- the ladder: rung by rung, W up and S down, and what you hear under you ----
function pledgeUp() {
  if (pledgeHere()) return pledgeLeave();
  pledgeArrived();
}
const PLADDER = [-1.47, 9]; // the rungs
function pledgeLeave() {
  const P = PLEDGE;
  if (P.over || P.climb) return;
  P.climb = { t: 0, h: 0, x: BODY.x, y: BODY.y, z: BODY.z };
  P.climb.where = (s, out) => { const h = PLEDGE_LV[3] + 0.267, y = P.climb.h + PLEDGE_LV[3] + 1.62, o = s > 0 ? 0.3 : 0, n = 0.6 * Math.round((y - h - o) / 0.6) + o; return vset(out, PLADDER[0], h + n, PLADDER[1] - 0.13 * s); }; // prettier-ignore
  pledgeGripTake(P.climb.where, PLEDGE_RUNG, 0.3);
  stageNudge([PLADDER[0], BODY.y + 1.75, PLADDER[1]], 0.6);
  hudLine("");
}
function pledgeClimbTick(dt) {
  const P = PLEDGE, C = P.climb, L = PLACE.L, W = PLEDGE_SAY.top; // prettier-ignore
  if (!C) return;
  C.t += dt;
  if (C.t > 0.35 && !C.top) C.h = clamp(C.h + INPUT.f * 0.95 * dt, 0, 2.75);
  if (pledgeGripStep(dt, C.where, 0.32)) sfx("rattle", null, 0.35);
  const k = smooth(Math.min(1, C.t / 0.5));
  BODY.x = lerp(C.x, PLADDER[0] + 0.42, k);
  BODY.z = lerp(C.z, PLADDER[1], k);
  BODY.y = lerp(C.y, PLEDGE_LV[3] + C.h, k);
  BODY.vx = BODY.vy = BODY.vz = BODY.pace = 0;
  BODY.ground = true;
  vset(BODY.old, BODY.x, BODY.y, BODY.z);
  if (C.h > 0.6) pledgeOnce("lad1", () => (sfx("pledgefall", [10, 6, 9], 1), stageShake(0.5, 1.4), hudTell(P.whole ? W.whole : W.fit, 4.5), P.whole || sfx("dryclick" in SFX ? "dryclick" : "switch", null, 0.8)));
  if (C.h > 1.7) pledgeOnce("lad2", () => ((L.ladder.fail = "stutter"), (L.ladder.failing = 0.5), sfx("pledgecreak", [-0.8, 14, 9], 0.8), score("grief", 2)));
  if (C.h > 2.6 && !C.top) ((C.top = 0.001), (L.ladder.fail = null), (L.ladder.on = 0), sfx("lightsOut", [-0.8, 14, 9], 1), sfx("pledgebell", [10, -8, 9], 0.6), stageFade(0, 0.7), pledgeTop());
  // (down again, and off)
  if (C.t > 1 && !C.top && C.h <= 0 && INPUT.f < -0.3) ((P.climb = null), pledgeGripLet(), (P.idle = 0));
}
// you are up: how it ended. The dark up there is the shaft's own, and when it opens you stand in the car behind Tamo's shutter
function pledgeTop() {
  const P = PLEDGE;
  P.over = true;
  P.phase = "up";
  factSet("pledge.fell", true);
  const way = P.way || "quiet";
  if (pledgeWith() && !P.pinned) factSet("pledge.tamo", "left");
  if (!pledgeWith()) factSet("pledge.tamo", "above");
  factSet("pledge.sethe", P.killed ? "dead" : !P.freed ? "caught" : way === "fight" ? "beaten" : way === "talk" && P.deal === "cells" ? "gone" : "friend");
  factSet("pledge.kept", P.kept);
  if (P.deal) factSet("pledge.deal", P.deal);
  P.end = way === "fight" ? "fought" : way === "talk" ? "shared" : P.freed ? "yours" : "fled";
  worldNear("well", true);
  worldWhen(t => t > 1.6 && worldReady("well"), () => { P.climb = null; pledgeGripLet(); worldJoin("well", { move: [PCAGE[0] - BODY.x, -BODY.y, PCAGE[1] - BODY.z], then: pledgeArrived }); }); // prettier-ignore
}
const PCAGE = [11.72, -15.5];
// in his back room again
function pledgeArrived() {
  const P = PLEDGE;
  P.on = false;
  P.phase = "";
  if (PLACE.id !== "well") return placeStart("well"), bodyPlace(11.85, -13.75, 1.1, 0), pledgeArrived();
  gearTake("tackshell");
  if (!gearHas("tack")) gearGive("tack", 1, { quiet: true });
  if (!fact("pledge.fell")) factSet("pledge.fell", true);
  if (!fact("pledge.sethe")) factSet("pledge.sethe", "gone");
  if (!fact("pledge.tamo")) factSet("pledge.tamo", "above");
  factSet("pledge.gun", P.end || "yours");
  STAGE.fade = 0;
  stageFade(1, 1.2);
  score("none", 8);
  stageSub("");
  const r = PLACE.rooms.find(q => q.name === "pawnback"), out = () => { // prettier-ignore
    hudTell("The Tack, whole. Eight in it. Behind the shutter things are still falling", 5);
    if (typeof tamoUp === "function" && fact("tamo.won")) callSafe("tamoUp", tamoUp);
    saveNow();
  };
  if (!r || !r.lift) return (bodyPlace(11.85, -13.75, 1.1, 0), out());
  // behind the shutter of his back room. It is iron, and it is yours to push
  const S = r.lift.shut, at = () => [11.7, clamp(2.08 * S.up + 0.12, 0.95, 1.95), -14.86]; // prettier-ignore
  bodyPlace(PCAGE[0], PCAGE[1], BODY.yaw, 0);
  S.up = S.to = 0;
  S.at[1] = r.lift.d[1];
  stageNudge(at, 1.2);
  const push = () => pledgeHold(at, "Push the shutter up", 1.5, () => ((S.to = 1), sfx("pledgeshut", [11.7, 1, -14.8], 0.9)), { near: 2.2, k: S.up, tick: (k, on) => (S.to = Math.max(0.02, k)), hands: [-1, 1].map(s => [s, { at: () => { const a = at(); return [a[0] + 0.17 * s * (Math.sin(BODY.yaw) > 0 ? -1 : 1), a[1], a[2] - 0.02]; }, n: [0, 0, -1], form: "flat" }]) }); // prettier-ignore
  Object.assign(PWELL, { on: false, up: { t: 0, S, L: r.lift, out, push } });
  push();
}
// out from behind it: then it comes down behind you, and jams a hand over the floor
function pledgeUpTick(dt) {
  const U = PWELL.up;
  if (!U) return;
  if (PLACE.id !== "well") return void (PWELL.up = null);
  U.t += dt;
  if (!PLEDGE.busy && U.S.to < 0.9 && U.t < 12 && BODY.z < -14.7) U.push();
  if (U.t > 12 && U.S.to < 0.9) (PLEDGE.busy && PLEDGE.busy.end(), (U.S.to = 1), sfx("pledgeshut", [11.7, 1, -14.8], 0.9)); // (it gives by itself in the end: half its weight lies at the bottom)
  if (BODY.z < -14.35) return;
  PWELL.up = null;
  U.S.to = 0.18;
  sfx("pledgeshut", [11.7, 1, -14.8], 0.9);
  worldAfter(1.3, () => (sfx("pledgecrash", [11.7, 0, -15], 0.8), stageShake(0.4, 0.6)));
  U.out();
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
  pledgeUpTick(dt);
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
    say: () => (PLEDGE.busy || PLEDGE.over || PLEDGE.climb || PLEDGE.haul || PLEDGE.slide ? "" : val(say)),
    go: () => {
      const secs = val(more.secs) || 0;
      secs ? pledgeHold(at, val(say), secs, go, { near: (more.near || 1.8) + 0.3, loud: more.loud, tick: more.tick, keep: more.keep, k: val(more.k), hands: val(more.hands) }) : go();
    },
  }; // prettier-ignore
  PLACE.uses.push(u);
  return u;
}
// both hands at a rack: at p, and as high as it is now
const pledgeUnder = (p, y) => [-1, 1].map(s => [s, { at: () => [p[0] - 0.22 * s * Math.sin(BODY.yaw), y(), p[2] + 0.22 * s * Math.cos(BODY.yaw)], n: [0, 1, 0], form: "grip", along: () => [Math.cos(BODY.yaw), 0, Math.sin(BODY.yaw)] }]); // prettier-ignore
function pledgeUsesMake() {
  const L = PLACE.L, P = PLEDGE, is = (...a) => a.includes(P.phase), hand = isFrom("tinker"), strong = isFrom("hauler"); // prettier-ignore
  // (heavy: it goes over as far as you have pushed it, and falls back when you let go)
  pledgeUse([0.85, 1.25, 13.5], () => (is("quiet") && !P.lift ? "Throw the lever" : is("river") && P.jam === "stuck" && !P.hang ? "Throw it all the way over. The mirror falls" : ""), () => (is("quiet") ? pledgeStart() : pledgeThrow("drop")), {
    near: 2, secs: () => (strong ? 0.8 : 1.3), hands: pledgeLeverHands, tick: (k, on) => { L.lever.to = is("quiet") ? -0.6 + 1.2 * smooth(k) : 0.6 - 0.6 * smooth(k); if (on && k > 0.4 && !P.said.lev) ((P.said.lev = true), sfx("pledgecreak", [0.85, 1, 13.5], 0.8)); },
    say2: () => (is("river") && P.jam === "stuck" && hand && !P.busy ? "Back it off two teeth (Tinker)" : ""), go2: () => pledgeThrow("teeth"),
  }); // prettier-ignore
  const e = [0, 0, 0], knot = () => { const m = L.knot; return m.hidden || P.jam === "down" ? vset(e, 0, -30, 0) : vset(e, m.at[0], m.at[1] - 1.0, m.at[2]); }; // prettier-ignore
  pledgeUse([4.2, 1.9, 8.75], () => (is("river") && P.jam === "stuck" && !P.hang ? "Take the chain, and go out hand over hand" : ""), pledgeOut, { near: 2.3 });
  pledgeUse(knot, () => (P.jam === "stuck" && P.hang && P.hang.s < PJAM + 1.9 ? "Work the hooks apart" : ""), () => pledgeUnjam("hand"), { near: 3.2, secs: () => (hand || strong ? 2.4 : 4), keep: true, tick: (k, on) => { P.cock = 0.5 - 0.25 * k; if (on && Math.random() < 0.25) fxSpark(L.knot.at[0], L.knot.at[1], L.knot.at[2], Math.random() - 0.5, 0.5, Math.random() - 0.5, 0.9, 0.5); } }); // prettier-ignore
  pledgeUse(knot, () => (PCARRY.on || (P.jam === "free" && !P.hang && pledgeKnotS() > 20.4) ? (PCARRY.on ? "Take her up again" : "Lift the mirror down") : ""), pledgeStand, { near: 2.6 });
  // what he does every evening
  pledgeUse([4.4, 1.05, 11.6], () => (is("river") && P.evening && !P.said.evening && PFLOW.v > 0.3 ? "Say good evening to it" : ""), () => pledgeOnce("evening", () => ((PFLOW.jolt = 0.25), sfx("pledgetick", [6, 2, 9], 0.8), worldAfter(1.2, () => pledgeSay("tamo", PLEDGE_SAY.walk.evening, 3.6)))), { near: 1.7 });
  // the chain that runs up past everybody
  pledgeUse([2.6, PLEDGE_LV[1] + 1.35, 14.2], () => (is("run") && L.whip.y > 0 && BODY.y > 3 && BODY.y < 5 ? "Hang on to the chain. It runs up, past everybody" : ""), pledgeHaul, { near: 1.9 });
  // the ticket books, on the way up
  const bk = () => is("run") && !P.books && L.books.k >= 1;
  const bu = pledgeUse([18.7, PLEDGE_LV[2] + 1.1, 10.3], () => (bk() ? (P.heave > 0.5 ? "Go on lifting" : "Lift the shelf back on its feet") : ""), () => pledgeBooks("kept"), { near: 2, secs: () => (strong ? 1.9 : 4.6), keep: true, k: () => P.heave, tick: pledgeHeave, hands: () => [-1, 1].map(s => [s, { at: () => { const m = L.books.at; return [m[0] + 0.3 * s * (Math.cos(BODY.yaw - Math.PI / 2) > 0 ? -1 : 1), m[1] + 1.0, m[2] - 0.23]; }, n: [0, 0, -1], form: "flat" }]) }); // prettier-ignore
  bu.say2 = () => (bk() && !P.busy ? "Push it over the railing" : "");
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
  pledgeUse(PLEDGE_BENCH, () => ((is("bench") || is("dark")) && !P.whole && !P.peace ? "Lay it on the cloth, and fit the hammer" : ""), pledgeFit, {
    near: 1.9, secs: () => (hand ? 2.6 : 5), keep: true, loud: () => (P.came ? 3.4 : 0), hands: [-1, 1].map(s => [s, { at: [1.13 + 0.09 * s, 0.93, 0.98], n: [0, 1, 0], form: "press" }]), tick: (k, on) => { if (on) (pledgeHeld(false), (L.gunM.hidden = false)); },
  }); // prettier-ignore
  // the coats
  const r = [0, 0, 0];
  pledgeUse(() => { if (P.ride) return vset(r, BODY.x + Math.cos(BODY.yaw) * 0.7, BODY.y + 1.6 + 0.7 * Math.tan(clamp(BODY.pitch, -1, 1)), BODY.z + Math.sin(BODY.yaw) * 0.7); const N = P.near || PNEAR, m = L.river[N.i]; return m && N.d < 1.7 ? vset(r, m.at[0], 1.55, m.at[2]) : vset(r, 0, -30, 0); }, () => (P.ride ? (P.ride.t > 0.6 && !pledgeOverVoid() ? "Let go" : "") : is("dark") && PFLOW.v > 0.3 && !P.peace && P.t > 5 ? "Hang on among the coats" : is("river") && PFLOW.v > 0.3 && P.took ? "Hang on among the coats" : ""), () => (P.ride ? pledgeLet() : pledgeRide()), { near: 2.2 }); // prettier-ignore
  // Sethe
  const s = [0, 0, 0];
  pledgeUse(() => { const f = pledgeFoe("sethe"); return f && !f.off && !f.knee ? vset(s, f.p.pos[0], f.p.neck.p[1], f.p.pos[2]) : vset(s, 0, -30, 0); }, () => (is("dark") && P.came && !P.peace && !P.refused && !P.ride ? (P.loud ? "Shout: enough" : "Step out, hands open") : ""), pledgeCall, { near: 8.5 }); // prettier-ignore
  const sp = () => { const f = pledgeFoe("sethe"); return f && !f.off ? vset(s, f.p.pos[0], f.p.neck.p[1] - 0.25, f.p.pos[2]) : vset(s, 0, -30, 0); }, meet = k => P.meet && P.meet.step === k && !P.dealt && !P.refused; // prettier-ignore
  const up = () => { const e = USE_CAM.eye, c = Math.cos(BODY.yaw), q = Math.sin(BODY.yaw); return [e[0] + c * 0.46 - q * 0.05, e[1] - 0.14, e[2] + q * 0.46 + c * 0.05]; }, lift = () => { if (P.whole || GUN.id) return; pledgeHeld(true); HANDS.arms[1].goal && (HANDS.arms[1].goal.at = up); }; // prettier-ignore
  const su = pledgeUse(sp, () => (meet("open") && P.meet.t > 1.5 ? "Hold the number up to her lamp" : meet("read") && P.meet.t > 4 ? "Let her take the plate off it" : ""), () => { if (meet("open")) return pledgeShown(); P.deal = "gun"; pledgeSay("sethe", PLEDGE_SAY.night.plate, 3.6); sfx("pledgetake", null, 0.8); pledgeDeal(); }, { near: 3.4, secs: () => (meet("open") ? 1.4 : 2.6), tick: (k, on) => on && k < 0.15 && lift() }); // prettier-ignore
  su.say2 = () => (P.busy ? "" : (meet("open") && P.meet.t > 1.5) || (meet("read") && P.meet.t > 4) ? "Say something" : "");
  su.go2 = pledgeAsk;
  // on the way up
  pledgeUse([0.85, PLEDGE_LV[1] + 0.75, 4.0], () => (is("run") && pledgeWith() && !P.pinned ? "Lift the rack off Tamo" : ""), () => pledgeHelp("tamo"), { near: 2.2, secs: strong ? 0.8 : 2.4, tick: k => (L.pin.at[1] = PLEDGE_LV[1] + 0.2 + 0.3 * smooth(k)), hands: pledgeUnder([0.8, PLEDGE_LV[1] + 0.62, 4.0], () => L.pin.at[1] + 0.42) });
  pledgeUse([19.1, PLEDGE_LV[2] + 0.8, 5.2], () => (is("run") && !P.freed && !P.killed ? "Get the chain off her arm" : ""), () => pledgeHelp("sethe"), { near: 2.2, secs: strong ? 0.9 : hand ? 1.2 : 2.6, tick: k => (L.trap.at[1] = PLEDGE_LV[2] + 0.02 + 0.22 * smooth(k)), hands: pledgeUnder([19.0, PLEDGE_LV[2] + 0.66, 5.4], () => L.trap.at[1] + 0.63) });
  pledgeUse([-1.5, PLEDGE_LV[3] + 1.4, 9], () => (is("run") ? "Climb" : ""), pledgeLeave, { near: 2 });
  pledgeUse([-1.42, 1.2, 8.6], () => (is("quiet") && !P.lift ? "Pull the chain" : ""), () => hudTell(pledgeWith() ? "It won't go up. Not before he says so" : "It hangs dead. The counterweight has gone to the top without you", 4), { near: 1.4 });
}

// ---------- every tick ----------
function pledgeTick(dt) {
  const P = PLEDGE, L = PLACE.L; // prettier-ignore
  if (!P.phase) return;
  P.t += dt;
  if (FIGHT.down > 4 && P.phase === "run") return void fightAgain(); // (nobody leaves you lying in there: pledgeAgain)
  // (their bodies are made a little a frame while you look at coats)
  if (!P.made && FIGHT.place === PLACE && !P.lift) {
    P.work ||= pledgeMake();
    const t0 = performance.now();
    do if (P.work.next().done) P.made = true;
    while (!P.made && performance.now() - t0 < 1.8);
  }
  if (P.busy && (STAGE.act !== P.busy.act || FIGHT.down)) P.busy.end(); // (something else took its place)
  // (back from a save or a fall: the gun you put together is still yours)
  if (P.whole && FIGHT.place === PLACE && GUN.have && !GUN.have.includes("tack")) pledgeLend();
  pledgeArriveTick(dt);
  // (you don't throw it? then he does, in the end)
  if (P.phase === "quiet" && pledgeWith() && !P.lift && !P.busy && (P.leverT = (P.leverT || 0) + dt * (P.lever ? 1.6 : 1)) > 95) pledgeOnce("self", () => {
    delete SCENES.actors.tamo;
    actorRun("tamo", [["say", PLEDGE_SAY.walk.self, 3], ["walk", [[1.0, 11.6], [0.75, 12.9]], 0.9, Math.PI / 2], ["call", () => P.phase === "quiet" && pledgeStart()], ["wait", 99]]);
  }); // prettier-ignore
  pledgeFlow(dt);
  pledgeKnotTick(dt);
  pledgeRideTick(dt);
  pledgeHangTick(dt);
  pledgeHungTick(dt);
  pledgeHaulTick(dt);
  pledgeStrideTick(dt);
  pledgeClimbTick(dt);
  if (P.phase === "bench") pledgeBenchTick(dt);
  if (P.flee) pledgeFleeTick(dt);
  const v = L.lever;
  if (v.a !== v.to) { v.a += clamp(v.to - v.a, -dt * 3.2, dt * 3.2); const c = Math.cos(v.a), s = Math.sin(v.a); (v.mat[5] = c), (v.mat[6] = s), (v.mat[9] = -s), (v.mat[10] = c); } // prettier-ignore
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
    // (you let it go by twice: then he takes it down, and gives it to you)
    const T = pledgeMan();
    if (P.passed > 1 && pledgeWith() && T && !T.hidden && m.s > 23 && m.s < 27) pledgeOnce("self2", () => (pledgeSay("tamo", PLEDGE_SAY.walk.self2, 4), pledgeTake()));
    // (missed it? it goes out through the wall and comes round again, sooner than the rest of its life took)
    if (P.said.see && m.s > PLEDGE_WAY.long - 0.8 && m.s < PLEDGE_WAY.long + 4) ((P.passed = (P.passed || 0) + 1), (PFLOW.s += pledgeLong - m.s - 6), pledgeWith() && pledgeSay("tamo", PLEDGE_SAY.walk.missed, 3.4));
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
  pledgeDown();
  pledgeHeld(false);
  if (P.haul || P.slide || P.climb) pledgeGripLet();
  Object.assign(P, { haul: null, slide: null, climb: null, stride: null, meet: null, flee: 0, idle: 0 });
  stageFade(0, 0.01), (STAGE.fade = 0), stageFade(1, 1);
  if (P.phase === "run") {
    // somebody running by had you by the coat, and put you down a stair further up
    const on = [10, 26, 37.5, 59, PLEDGE_UPS[11] - 1].find(v => v > P.best + 1);
    if (!on && P.best > 80) return pledgeTop();
    P.best = Math.max(P.best, on || 0);
    hudTell("Somebody had you by the coat, all the way up here. You only saw the boots", 5);
    const q = pledgeSpot(pledgeFirm(P.best + 0.3));
    return void bodyPlace(q[0], q[2], q[3], q[1]);
  }
  for (const f of P.foes) f.off || foeAway(f);
  FOES.list = [...new Set([...FOES.list, ...P.foes])];
  for (const s of FOES.shots) s.on = false;
  Object.assign(P, { came: false, peace: false, refused: false, dealt: false, loud: false, way: "", alone: 0, torchT: 9, t: 7, phase: "dark" });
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
  // (a slow machine looks at 3 or 4 lamps for a spot. Down here the first four in every list are the ones that go about, mostly dark: it must look past them)
  const most = LEVELS.map(l => l.most);
  let deep = false;
  worldTick = dt => {
    if (deep !== pledgeHere()) ((deep = !deep), LEVELS.forEach((l, i) => (l.most = deep ? 8 : most[i])));
    callSafe("pledgeWell", pledgeWellTick, dt), w(dt); // prettier-ignore
  };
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

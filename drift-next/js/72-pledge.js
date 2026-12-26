// ===== pledge: what happens in the store under Tamo's Exchange (CLEAR.md, scenes 6 and 7). The place: content/grand/pledge.js =====
// pledgeGo(how) opens the way down (in the Well, or at once in a test); pledgeUp() ends it: you stand in Tamo's back room with the gun.
// How far you are is PLEDGE.phase:
//   quiet  the chain has jammed and your gun hangs on it, out over the hole. Hand over hand along the chain, pull the mirror out, ride back in, take the gun
//   river  you have it; the lights are on and everything moves. Back to the lift
//   dark   three people break in at the top: the lamps go, the chain stops, the lift is dead. Hide, talk or fight; the chain is the way up. The big one cuts into what holds it
//   break  it gives                              run    up the last stair, over the top gallery, to the ladder            up     the ladder, and out through the shutter of his back room
// ONE way to hang, everywhere: PLEDGE.hang (pledgeOut, pledgeHangTick, pledgeDown). Your eyes and your legs are yours; what takes time is held (pledgeHold); a stagePlay is only a clock.
const PLEDGE = { on: false, phase: "", t: 0, how: "", foes: [], uses: 0, kept: [] };
const PLEDGE_PHASES = ["quiet", "river", "bench", "dark", "run"]; // (bench: an older save. It is the dark now)
const pledgeHere = () => !!PLACE && PLACE.id === "pledge";
const pledgeOn = () => PLEDGE.on && (pledgeHere() || PWELL.on); // (not when you left it by the menu, or by a save)
const pledgeOver = () => !!fact("pledge.gun");
const pledgeShut = () => { const L = PLACE.id === "well" && PLACE.rooms.find(r => r.name === "pawnback"); return !(L && L.lift && L.lift.shut.to > 0.5); }; // prettier-ignore
const pledgeWith = () => ["bought", "traded", "secret"].includes(PLEDGE.how);
const pledgeHidesTamo = () => pledgeOn() && pledgeWith();
const pledgeMan = () => PEOPLE.find(p => p.id === "tamo");
const pledgeFoe = id => PLEDGE.foes.find(f => f.post.id === id);
const pledgeSay = (who, text, secs = 2.6) => { const p = who === "tamo" ? pledgeMan() : (pledgeFoe(who) || {}).p; if (!p) return; say(p, text, secs); const b = HUD.bubbles[HUD.bubbles.length - 1]; for (const o of HUD.bubbles) if (o !== b) o.t = Math.min(o.t, b.wait + 0.15); }; // prettier-ignore
// (one voice at a time: when the next one begins, the last line goes)
const pledgeFar = (who, text, at) => (HUD.bubbles.forEach(b => (b.t = Math.min(b.t, 0.15))), stageSub(text, { name: { tamo: "Tamo", sethe: "Sethe", bren: "Bren", mott: "Mott" }[who], voice: (who === "tamo" ? FOLK.tamo : pledgeLooks(who)).voice, id: who, at: at || null })); // (somebody you hear but don't see) // prettier-ignore
const pledgeLooks = id => ((typeof PLEDGE_LOOKS === "object" && PLEDGE_LOOKS[id]) || FOLK[id] || FOLK.lane2 || FOLK.tamo);
const pledgeIn = (x, z, b) => x > b[0] && z > b[1] && x < b[2] && z < b[3];

// ---------- (an older save may still carry this: the coat of a gun. It is taken when you come up with the whole one) ----------
if (!THINGS.tackshell) addThing("tackshell", { name: "Tack, no hammer", say: "The coat of a gun. Where the hammer should be there is a hole, and somebody has oiled the hole.", kind: "keep", worth: 2, bulk: 2, grip: ["side", 0.019, 0.05], make: m => { const up = { box: (a, b, c, d, e, f, col, o = {}) => m.box(a, b + 0.1, c, d, e + 0.1, f, col, o.pivot ? { ...o, pivot: [o.pivot[0], o.pivot[1] + 0.1, o.pivot[2]] } : o) }; GUNS.tack.build(() => up); } }); // prettier-ignore

// ---------- who comes for it: Sethe, who was a guard until this gun was taken from her, and two hungry friends ----------
FOE_KINDS.pledgesethe = { ...FOE_KINDS.watchman, hp: 7, poise: 2.4, sure: 0.92, looks: null };
FOE_KINDS.pledgebren = { ...FOE_KINDS.hauler, hp: 13, poise: 4, plate: 0.6, looks: null };
FOE_KINDS.pledgemott = { ...FOE_KINDS.watchman, hp: 2.8, pace: 2.6, tool: "clerk", drops: "clerk", shapes: ["pair"], sure: 0.75, rest: [1, 1.9], looks: null };
const PLEDGE_FOOT = [[9.1, 17.0], [10.3, 17.1], [9.6, 16.2]]; // where they step off the stair
const PLEDGE_FOES = [
  { id: "sethe", kind: "pledgesethe", name: "Sethe", x: 9.1, z: 17, yaw: 0, way: [[13.4, 16.9, -1.57, 2], [18.7, 12.8, 3.14, 3], [18.6, 3.4, 2.6, 3], [12.8, 3.4, 1.57, 4], [18.6, 5, 1.57, 1], [18.7, 14.6, 2.6, 2], [9.9, 16.8, -1.57, 4]] },
  { id: "bren", kind: "pledgebren", name: "Bren", x: 10.3, z: 17.1, yaw: 0, way: [[12.6, 15.0, -1.57, 9]] },
  { id: "mott", kind: "pledgemott", name: "Mott", x: 9.6, z: 16.2, yaw: 0, way: [[3.6, 14.8, -0.7, 2], [1.4, 10.6, -0.6, 3], [1.4, 6.4, 0, 2], [2.1, 2.5, -1.57, 5], [6.4, 3.4, 1.57, 3], [12.8, 1.4, 1.57, 4], [6.4, 3.4, 1.57, 1], [1.2, 5.4, 0, 3], [1.2, 9.8, 0, 3], [3.2, 13.2, 0, 2]] },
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
  const call = squadSay, own = { contact: ["mott", "There! Somebody's there!"], again: ["mott", "Over here!"], lost: ["mott", "I lost them. It's all coats."], hit: ["bren", "Ow!"], nothing: ["mott", "Nobody. Just coats."], huh: ["mott", "Sethe? I heard something."], down: ["sethe", "Stay down, Mott. Stay down."] }; // prettier-ignore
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
// Each of them is one of two things: a foe (js/22 thinks for them: they search, chase, strike), or a person who walks where I say (f.body_: up on the galleries, at the cutter, at your boots)
const pledgeSeen = f => !!f && ((!f.off && !f.dead) || !!f.asMan) && !f.p.hidden;
function pledgeAsMan(f, o = {}) {
  const p = f.p, was = !f.off && !f.dead; // prettier-ignore
  if (!was && !f.knee && o.at) (personPlace(p, o.at[0], o.at[2], o.at[3] || 0), (p.base = o.at[1]));
  if (!f.off) foeAway(f);
  f.asMan = true;
  f.knee = false;
  p.hidden = false;
  for (const m of p.movers || []) m.hidden = false;
  if (!PEOPLE.includes(p)) PEOPLE.push(p);
  Object.assign(p, { dead: false, path: null, look_: null, crouchWant: 0, leanWant: 0, face: p.yaw });
  for (const i of [0, 1]) armRest(p, i, 0.5);
}
function pledgeNoMan(f) {
  f.asMan = false;
  const i = PEOPLE.indexOf(f.p);
  if (i >= 0) PEOPLE.splice(i, 1);
  Object.assign(f.p, { base: 0, path: null, crouchWant: 0, leanWant: 0 });
}
function pledgeAsFoe(f, awake) {
  const p = f.p, x = p.x, z = p.z, yaw = p.yaw; // prettier-ignore
  pledgeNoMan(f);
  foeBack(f, x, z, yaw);
  Object.assign(f, { awake: false, wary: false, seen: 0, state: "idle", way0: f.post.way, wayN: 0, stay: 0.6, home: [x, z, yaw], ways: 0, knee: false });
  if (awake) foeWake(f, false);
}
function pledgeOff(f) {
  if (f.asMan) pledgeNoMan(f);
  if (!f.off) foeAway(f);
  f.p.hidden = true;
  for (const m of f.p.movers || []) m.hidden = true;
}
// they walk along a list of points; how high they are is read off the way up
function pledgeWalkers(dt) {
  for (const f of PLEDGE.foes) {
    if (!f.asMan) continue;
    const p = f.p, c = f.climb; // prettier-ignore
    if (c) {
      const y = pledgeSpot(clamp(pledgeWhere(p.x, p.base, p.z), 0, PLEDGE_UPS[PLEDGE_UPS.length - 1]))[1];
      p.base += clamp(y - p.base, -dt * 3.4, dt * 3.4);
      if (!p.path && p.v < 0.3) ((f.climb = null), c.then && c.then(f));
    }
  }
}
// from the floor to the stair, and on up to `s` metres of the way; `pace` metres a second
function pledgeStairs(f, s, pace, then) {
  const p = f.p, pts = []; // prettier-ignore
  if (p.base < 1) {
    if (navWay(f, 9.3, 17.0)) for (let i = 0; i < f.ways; i++) pts.push([f.way[i * 2], f.way[i * 2 + 1]]);
    else pts.push([9.3, 17.0]);
  }
  pledgeAsMan(f);
  const from = p.base < 1 ? 0 : pledgeWhere(p.x, p.base, p.z), way = s >= from ? 1 : -1; // prettier-ignore
  const mid = PLEDGE_UP.map((q, i) => [PLEDGE_UPS[i], q[0], q[2]]).filter(q => (q[0] - from) * way > 0.3 && (s - q[0]) * way > 0.3);
  if (way < 0) mid.reverse();
  const e = pledgeSpot(s);
  pts.push(...mid.map(q => [q[1], q[2]]), [e[0], e[2]]);
  personWalk(p, pts, pace);
  f.climb = { then };
}

// ---------- the river ----------
const PFLOW = { s: 22.1, v: 0, to: 0, t: 0, link: 0, jolt: 0, br: 0, slow: 0.8 }; // (jolt: how much everything on it still swings from the last jerk; slow: how fast it comes to a stand)
let pledgeLong = 111; // (all of its way round, set when the place opens)
const PKNOT = 7, PGUN = 8; // the string where the mirror sits crosswise, and the one behind it with your gun
function pledgeFlow(dt) {
  const L = PLACE.L, F = PFLOW, R = PLEDGE; // prettier-ignore
  F.t += dt;
  F.jolt = F.jolt > 0.01 ? F.jolt * Math.exp(-dt * 0.7) : 0;
  if (R.rain) return pledgeRain(dt);
  F.v += clamp(F.to - F.v, -dt * F.slow, dt * 0.3);
  F.s += F.v * dt;
  const near = R.phase === "dark" ? PLEDGE.foes : null, h = R.hang; // prettier-ignore
  for (let i = 0; i < L.river.length; i++) {
    const m = L.river[i], s = (((F.s - i * PLEDGE_STEP) % pledgeLong) + pledgeLong) % pledgeLong; // prettier-ignore
    m.s = s;
    if (m.ln) ((m.ln.s = s), (m.ln.hidden = s < 0.7), pledgeAt(m.ln, PLEDGE_WAY, s, 0));
    if ((m.hidden = s > PLEDGE_WAY.long - 0.7 || s < 0.7 || (i === PKNOT && R.jam !== "") || m.lost)) continue;
    // aside for whoever stands in its way: coats part round you
    let push = 0;
    if (s > 16 && i !== PGUN) {
      const dx = m.at[0] - BODY.x, dz = m.at[2] - BODY.z, M = m.mat; // prettier-ignore
      if (Math.abs(dx) < 1.4 && Math.abs(dz) < 1.4 && BODY.y < 0.6) push = pledgePush(dx, dz, M);
      if (push && !m.br && F.v > 0.2) pledgeBrush(m);
      m.br = !!push;
      if (near) for (const f of near) { const x = m.at[0] - f.p.x, z = m.at[2] - f.p.z; if (pledgeSeen(f) && f.p.base < 1 && Math.abs(x) < 1 && Math.abs(z) < 1) push = push || pledgePush(x, z, M); } // prettier-ignore
    }
    // (hand over hand along the chain you shove through what hangs there: it goes aside before you and swings back behind you)
    if (h && i !== PGUN && m.kinds.length) { const d = (s - h.s) * (h.way < 0 ? -1 : 1), k = d > 0 ? d / 2.4 : -d / 1.4; if (k < 1) push = PHANG.off * 1.25 * smooth(Math.min(1, (1 - k) / 0.5)); } // prettier-ignore
    m.a = (m.a || 0) + (push - (m.a || 0)) * Math.min(1, dt * (h ? 4 : 7));
    if (m.shed !== undefined && (m.shed += dt) > 1.7) { m.lost = m.hidden = true; continue; } // prettier-ignore
    pledgeAt(m, PLEDGE_WAY, m.s, m.a + 0.022 * Math.sin(F.t * 1.3 + i * 1.7) * (0.4 + F.v) + F.jolt * 0.2 * Math.sin(F.t * 3.3 + i * 0.4));
    if (m.shed > 0) m.at[1] = m.mat[13] -= 4.9 * m.shed * m.shed;
  }
  if (R.phase === "dark" && !R.shed && F.v < 0.03) pledgeShed();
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
// the jolt as it stops shakes off what hung over the drop: from the gate to the top the chain is bare. You see where you climb, and nothing hangs in your face
function pledgeShed() {
  const P = PLEDGE, late = P.raidT > 20 || P.raidT === 0; // prettier-ignore
  P.shed = true;
  let n = 0;
  PLACE.L.river.forEach((m, i) => {
    if (m.s < 3.6 || m.s > 21.2 || m.ln || !(m.ln = PLACE.L.links[n])) return;
    n++;
    if (m.lost || m.hidden) return;
    (m.list.splice(0, m.links), (m.dirty = true)); // (the chain stays, they fall)
    if (late) m.lost = m.hidden = true;
    else m.shed = -0.1 - 1.6 * hash(i * 3.7);
  });
  if (!late) (sfx("pledgecreak", [10, 7, 9], 0.8), sfx("pledgefall", [10, -4, 9], 0.6), stageShake(0.2, 0.8));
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
  // (what hangs beside your eyes hangs a good 0.7 m from them)
  if (Math.abs(along) > 1.15 || Math.abs(side) > 0.75) return 0;
  return (side >= 0 ? 1 : -1) * Math.atan((0.75 - Math.abs(side)) / 1.05) * smooth(Math.min(1, (1.15 - Math.abs(along)) / 0.45));
}
const pledgeRun = (v, slow = 0.8) => ((PFLOW.to = v), (PFLOW.slow = slow), v && !PFLOW.v && sfx("pledgestart", [3, 3, 8], 1));
const pledgeGunM = () => PLACE.L.river[PGUN];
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
function pledgeBare(m) {
  for (let i = m.list.length; i--; ) if (m.list[i].own) m.list.splice(i, 1);
  m.special = "";
  m.hard = null;
  m.dirty = true;
}
// ---- your two hands on a chain or a rung ----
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

// ---- THE CHAIN: hand over hand along the river's own chain, wherever you hang on it, up or down ----
// PLEDGE.hang: s where you hang (m along PLEDGE_WAY, up is less), v, yaw the way your body hangs (it follows your eyes softly), way 1 or -1 the way you last went, on: the chain carries you
const PAT = { at: [0, 0, 0], mat: new Float32Array(16) };
const PHANG = { gate: 20.35, top: 5.15, knot: 15.5, arm: 0.06, under: -0.05, aside: 0.13, reach: 0.5, step: 0.3, up: 0.6, off: 1 };
const PLEDGE_OVER = { rod: 0.031, axis: () => { const M = PAT.mat; return vecOf(M[0], M[1], M[2]); }, n: s => () => { const M = PAT.mat, y = PLEDGE.hang ? PLEDGE.hang.yaw : BODY.yaw, c = Math.cos(y), q = Math.sin(y), k = Math.abs(c * M[0] + q * M[2]); return vecOf(-q * s * k - c * (1 - k), 0.12, c * s * k - q * (1 - k)); } }; // prettier-ignore
const pledgeOn_ = (s, out) => (pledgeAt(PAT, PLEDGE_WAY, s, 0), vset(out, PAT.mat[12], PAT.mat[13], PAT.mat[14]));
function pledgeOut() {
  const P = PLEDGE;
  if (P.hang) return;
  const H = (P.hang = { s: PHANG.gate, t: 0, v: 0, x: BODY.x, y: BODY.y, z: BODY.z, yaw: BODY.yaw, way: -1, on: false, dip: 0, dipV: 0, q: { "-1": PHANG.gate - PHANG.reach + 0.15, 1: PHANG.gate - PHANG.reach - 0.15 }, move: 0, from: 0, to: 0, k: 1, last: 1 });
  for (const s of [-1, 1]) (pledgeOn_(H.q[s], PGRIP[s].p), handTouch(s, pledgeGripGoal(s, PLEDGE_OVER), PHANG.up * 0.75));
  sfx("rattle", null, 0.8);
  // (both hands: the gun goes down first)
  pledgeStow();
  if (pledgeWith() && P.jam === "stuck") pledgeOnce("out", () => pledgeSay("tamo", PLEDGE_SAY.walk.out, 3));
}
// what the keys do, on the screen for as long as you hang
function pledgeHangSays(H) {
  const P = PLEDGE, w = PLAYWITH.now, k = w === "keys" ? "W" : "Forward", b = w === "keys" ? "S" : "back"; // prettier-ignore
  if (P.grab) return hudTell(`He has your foot! ${w === "keys" ? "Space" : "Jump"}: kick him off`, 0.3);
  if (H.on) return hudTell("Hold on. The chain carries you", 0.3);
  if (P.jam === "stuck") return H.s > PHANG.knot + 0.35 && hudTell(`${k}: hand over hand along the chain. ${b}: back`, 0.3);
  if (P.phase === "break") return hudTell(`${k}: climb! It's going!`, 0.3);
  // (you know it after some three seconds of climbing; it comes back when you hang still for long)
  if (Math.abs(H.v) > 0.2) ((H.went = (H.went || 0) + STAGE.real), (H.idle = 0));
  else H.idle = (H.idle || 0) + STAGE.real;
  if ((H.went || 0) > 3 && H.idle < 6) return;
  hudTell(`${k}: climb up the chain. ${b}: back down${P.spied || P.peace ? "" : ". Hang still, and you are harder to see"}`, 0.3);
}
function pledgeHangTick(dt) {
  const P = PLEDGE, H = P.hang, F = PFLOW; // prettier-ignore
  if (!H || H.land) return;
  H.t += dt;
  pledgeStowTick(dt);
  // (your body turns after your eyes, not with them: a quick look round never throws you about)
  H.yaw += turnTo(H.yaw, BODY.yaw) * (1 - Math.exp(-dt * 4.5));
  // (to look down past your arms you let yourself hang lower: they go up out of the picture)
  H.deep = (H.deep || 0) + (smooth(clamp((-0.18 - BODY.pitch) / 0.35, 0, 1)) - (H.deep || 0)) * (1 - Math.exp(-dt * 5));
  pledgeOn_(H.s, H.p ||= [0, 0, 0]);
  const M = PAT.mat, along = Math.cos(BODY.yaw) * M[0] + Math.sin(BODY.yaw) * M[2]; // prettier-ignore
  // where you look is forward. (M runs down the chain.) Looking across it, forward stays what it was
  if (Math.abs(along) > 0.3) H.look = along > 0 ? 1 : -1;
  const free = !H.on && !P.grab && !(P.busy && P.busy.on) && H.t > PHANG.up, f = INPUT.f || 0, side = Math.abs(along) < 0.3 ? 0 : 1; // prettier-ignore
  const want = free ? f * (H.look || -1) * (side ? 1 : 0.7) * (isFrom("thief") ? 1.1 : 0.92) : 0;
  H.v += clamp(want - H.v, -dt * 3.2, dt * 3.2);
  if (Math.abs(H.v) > 0.05) H.way = H.v > 0 ? 1 : -1;
  if (H.on || F.v > 0.02) {
    // it carries you: the hands stay on the links they hold, and you with them
    const d = F.v * dt;
    (H.s += d), (H.from += d), (H.to += d);
    for (const s of [-1, 1]) H.q[s] += d;
  }
  if (!H.on) {
    const lo = P.jam === "stuck" ? PHANG.knot : PHANG.top - 0.3, hi = P.phase === "break" || P.rain ? Math.max(8.5, H.s) : 20.9; // prettier-ignore
    if (lo === PHANG.knot || H.v > 0) { const r = H.v < 0 ? H.s - lo : hi - H.s; if (r < 0.5 && Math.abs(H.v) > 0.05 + r * 2) H.v *= Math.exp(-dt * 9); } // (you come to a stand, you don't bump)
    H.s = clamp(H.s + H.v * dt * (1 + 0.3 * Math.sin(Math.PI * H.k)), lo, hi);
  }
  // your hands are on the links before your face, whichever way you look along it; looking across it, one to each side of you. One hand at a time, each past the other
  if (H.k >= 1 && !P.grab && H.t > PHANG.up && (BODY.pitch > -0.8 || Math.abs(H.v) > 0.05)) {
    // (a look straight down past your boots leaves the hands where they hold)
    const mid = H.s + along * PHANG.reach * (1 - 0.25 * H.deep), go = Math.abs(H.v) > 0.05 ? H.way : 0; // prettier-ignore
    let best = 0, who = 0, to = 0; // prettier-ignore
    for (const s of [-1, 1]) {
      const ahead = go ? go : (H.q[s] >= H.q[-s] ? 1 : -1), goal = mid + ahead * (go ? PHANG.step * 0.75 + 0.12 : PHANG.step * 0.5), off = go && (H.q[s] - H.q[-s]) * go > 0 ? 0 : Math.abs(goal - H.q[s]); // prettier-ignore
      if (off > best) ((best = off), (who = s), (to = goal));
    }
    if (best > (go ? PHANG.step * 0.9 : 0.16)) Object.assign(H, { move: who, from: H.q[who], to, k: 0, last: who });
  }
  if (H.k < 1) {
    H.k = Math.min(1, H.k + dt / 0.26);
    H.q[H.move] = lerp(H.from, H.to, smooth(H.k));
    if (H.k >= 1) sfx("rattle", null, 0.32), P.phase === "dark" && noiseMake(BODY.x, BODY.z, 3, 0.1);
  }
  for (const s of [-1, 1]) {
    const p = PGRIP[s].p, l = H.k < 1 && H.move === s ? Math.sin(Math.PI * H.k) : 0; // prettier-ignore
    pledgeOn_(H.q[s], p);
    p[1] -= 0.05 * l;
    (p[0] -= Math.cos(H.yaw) * 0.05 * l), (p[2] -= Math.sin(H.yaw) * 0.05 * l);
  }
  // you hang under it: a spring for what jerks you, and your own weight that swings a little as you go
  H.dipV += (-H.dip * 40 - H.dipV * 7) * dt;
  H.dip += H.dipV * dt;
  if (P.grab) H.dip += (0.16 - H.dip) * Math.min(1, dt * 3);
  pledgeOn_(H.s, H.p);
  const k = smooth(Math.min(1, H.t / PHANG.up)), sway = 0.025 * Math.sin(H.t * 1.9), arm = PHANG.arm; // prettier-ignore
  BODY.x = lerp(H.x, H.p[0] - Math.cos(H.yaw) * arm - M[8] * sway, k);
  BODY.z = lerp(H.z, H.p[2] - Math.sin(H.yaw) * arm - M[10] * sway + PHANG.aside + 0.15 * smooth(clamp((H.s - 19.2) / 0.9, 0, 1)), k); // (by the gate the chain bends: further from it)
  BODY.y = lerp(H.y, H.p[1] - PHANG.under - 0.26 * H.deep - WALK.eye - H.dip - 0.018 * (1 - Math.cos(2 * Math.PI * H.k)), k);
  BODY.vx = BODY.vy = BODY.vz = BODY.pace = 0;
  BODY.ground = false; // (what you go over must not lift you)
  BODY.low = 0;
  vset(BODY.old, BODY.x, BODY.y, BODY.z);
  MOVE.kind = "";
  MOVE.air = 0;
  vset(MOVE.ok, 3.1, 0, 9), vset(MOVE.ok2, 3.1, 0, 9);
  pledgeHangSays(H);
  if (H.on) { if (H.s > PHANG.gate) pledgeDown(); return; } // prettier-ignore
  if (H.t < 1 || P.grab) return;
  if (H.s < PHANG.top) return pledgeLand();
  if (H.s > 20.55 && H.v > 0.02) pledgeDown();
}
// your shoulders lie further out and back while you hang by them, so that the upper arms leave your eye free
{
  const at = selfShoulder;
  selfShoulder = (o, s) => {
    const ok = at(o, s), H = PLEDGE.hang; // prettier-ignore
    if (!ok || !H || PLACE.id !== "pledge") return ok;
    const k = smooth(Math.min(1, H.t / PHANG.up)), c = Math.cos(BODY.yaw), q = Math.sin(BODY.yaw); // prettier-ignore
    const w = 0.12 + 0.06 * (H.deep || 0); // prettier-ignore
    (o[0] += (-q * s * w - c * w) * k), (o[1] += (0.36 * (H.deep || 0) - 0.12) * k), (o[2] += (c * s * w - q * w) * k);
    return ok;
  };
}
function pledgeArmsLit() {
  const l = PLACE.L.arms, H = PLEDGE.hang, on = H || PLEDGE.climb; // prettier-ignore
  l.reach = 1.6; // (made with a long reach, so that every spot of the hall has it in its list)
  l.on = clamp(l.on + (on ? 0.05 : -0.05), 0, 1);
  if (l.on > 0) pledgeAim(l, BODY.x - 0.1 * Math.cos(BODY.yaw), BODY.y + WALK.eye + 0.12, BODY.z - 0.1 * Math.sin(BODY.yaw), Math.cos(BODY.yaw), Math.sin(BODY.pitch) - 0.2, Math.sin(BODY.yaw));
}
const pledgeOverFloor = () => !!PLEDGE.hang && PLEDGE.hang.s > 19.7;
// your gun goes down out of the way while both hands hold on, and comes back when they are free
function pledgeStow() {
  const P = PLEDGE;
  if (!GUN.id || !FIGHT.on || P.gunOff) return;
  P.gunOff = { id: GUN.id, t: 0, away: false };
  Object.assign(GUN, { state: "swap", next: GUN.id, t: 0, firing: false });
}
function pledgeStowTick(dt) {
  const q = PLEDGE.gunOff;
  if (q && !q.away && (q.t += dt) > 0.17) ((q.away = true), Object.assign(GUN, { id: null, next: null, state: "ready", t: 0 }));
}
function pledgeGunBack() {
  const q = PLEDGE.gunOff;
  if (!q) return;
  PLEDGE.gunOff = null;
  if (!q.away) Object.assign(GUN, { id: null, next: null, state: "ready" });
  gunTake(q.id);
}
function pledgeDown() {
  if (!PLEDGE.hang) return;
  pledgeGunBack();
  PLEDGE.hang = PLEDGE.grab = null;
  pledgeGripLet();
  HUD.told = Math.min(HUD.told || 0, 0.2);
  BODY.ground = false;
  BODY.vx = -0.9; // (in, not out)
  sfx("cloth", null, 0.6);
}
// at the top: your feet find the edge of the gallery, and then your hands let go
function pledgeLand() {
  const P = PLEDGE;
  P.hang.land = true;
  P.stride = { t: 0, secs: 1.3, lift: 0.06, look: [BODY.yaw, BODY.pitch], a: [BODY.x, BODY.y, BODY.z], b: [18.3, PLEDGE_LV[2], 9.0], half: pledgeGripLet, then: () => { pledgeGunBack(); P.hang = null; P.landed = true; pledgeMouthFalls(); sfx("land" in SFX ? "land" : "cloth", null, 0.6); } }; // prettier-ignore
  HUD.told = 0.1;
}
// (what hung round you at the mouth goes too, now that it holds nobody)
function pledgeMouthFalls() {
  const P = PLEDGE;
  if (P.rain) [...PLACE.L.river, ...PLACE.L.links].forEach((m, i) => m.go === 999 && !m.hidden && !m.lost && m.s > 2 && (m.go = P.rainT + 0.1 + 0.5 * hash(i)));
}
function pledgeStrideTick(dt) {
  const P = PLEDGE, q = P.stride; // prettier-ignore
  if (!q) return;
  q.t += dt / q.secs;
  const k = smooth(Math.min(1, q.t)), y = smooth(clamp((q.t - 0.12) / 0.88, 0, 1)); // prettier-ignore
  BODY.x = lerp(q.a[0], q.b[0], k);
  BODY.z = lerp(q.a[2], q.b[2], k);
  BODY.y = lerp(q.a[1], q.b[1], y) + q.lift * Math.sin(Math.PI * k);
  BODY.vx = BODY.vy = BODY.vz = 0;
  BODY.ground = false; // (or the floor under you would pull you down to it at once)
  MOVE.air = 0;
  vset(BODY.old, BODY.x, BODY.y, BODY.z);
  // (your head turns with your body, to where the way goes on: along the gallery, to the stair)
  if (q.look) {
    const w = smooth(clamp((q.t - 0.15) / 0.85, 0, 1)), d = Math.PI / 2 - q.look[0];
    BODY.yaw = q.look[0] + Math.atan2(Math.sin(d), Math.cos(d)) * w;
    BODY.pitch = lerp(q.look[1], 0.02, w);
  }
  if (q.t > 0.4 && q.half) (q.half(), (q.half = null));
  if (q.t < 1) return;
  P.stride = null;
  BODY.y = q.b[1];
  BODY.ground = true;
  vset(MOVE.ok, ...q.b), vset(MOVE.ok2, ...q.b);
  if (q.then) q.then();
}
{
  const leap = moveLeap;
  moveLeap = (...a) => {
    const P = PLEDGE;
    if (pledgeHere() && P.grab) return (pledgeKick(), true);
    if (pledgeHere() && (P.hang || P.climb || P.stride)) return true;
    return leap(...a);
  };
}
// over the edge (you have to jump the railing for it): the pipes under it catch you, and you are up again where you went over. It costs a little, never your life
function pledgeFellTick() {
  const P = PLEDGE, B = BODY; // prettier-ignore
  if (B.y > -1.3 || P.hang || P.stride || P.phase === "run" || P.phase === "break") return;
  if (FIGHT.hp > 1 && P.phase !== "quiet" && P.phase !== "river") fightHurt(1, null, true);
  const V = PLEDGE_VOID, d = [[B.x - V[0], [V[0] - 1.1, B.z]], [V[2] - B.x, [V[2] + 1.1, B.z]], [B.z - V[1], [B.x, V[1] - 1.1]], [V[3] - B.z, [B.x, V[3] + 1.1]]].sort((a, b) => a[0] - b[0])[0][1], p = B.pitch; // prettier-ignore
  MOVE.kind = "";
  B.falling = 0;
  bodyPlace(d[0], d[1], Math.atan2(9 - d[1], 10 - d[0]), 0);
  B.pitch = Math.min(0.1, p);
  vset(MOVE.ok, d[0], 0, d[1]), vset(MOVE.ok2, d[0], 0, d[1]);
  MOVE.fell = 0.9;
  sfx("pledgecreak", [B.x, 0, B.z], 0.6);
  hudTell("The pipes under the edge caught you. You pull yourself up", 3);
}
// ---- what takes a while: E held down. It goes back when you let go, and is over when you walk off ----
// { near, tick(k, on, dt), loud, keep: it stays where you left it, hands: [[-1 or 1, goal], ...] }
function pledgeHold(at, say, secs, go, o = {}) {
  const P = PLEDGE, q = (P.busy = { at, k: o.k || 0, on: false, idle: 0, beat: 0 }); // prettier-ignore
  q.end = () => {
    if (P.busy === q) P.busy = null;
    if (STAGE.act === q.act) stageActStop();
    for (const [s] of o.hands || []) handFree(s);
    if (o.hands && !P.climb && !P.hang) pledgeGunBack();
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
  if (o.hands) pledgeStow();
  for (const [s, goal] of o.hands || []) handTouch(s, goal, 0.3);
}


// ---------- it sticks: a mirror as wide as a door has turned crosswise in the rail, out over the hole; your gun hangs right behind it ----------
// PLEDGE.jam: "stuck", "gone" (it fell)
function pledgeUnjam() {
  const P = PLEDGE, F = PFLOW, L = PLACE.L, K = L.knot, far = [10, 5, 9]; // prettier-ignore
  if (P.jam !== "stuck") return;
  P.jam = "gone";
  P.drop = { v: 0, t: 0 };
  factSet("pledge.mirror", "dropped");
  stageShake(0.4, 0.6);
  sfx("pledgesnap", K.at, 0.45);
  sfx("pledgewake", [19, 10, 9], 0.8);
  scoreHit("win");
  for (let i = 0; i < 18; i++) fxSpark(K.at[0], K.at[1], K.at[2], (Math.random() - 0.5) * 4, 1.5 * Math.random(), (Math.random() - 0.5) * 4, 1.4, 0.8);
  // it moves again, and takes you in with it; and the whole store wakes round you, floor by floor
  if (P.hang) ((P.hang.on = true), (P.hang.dipV += 0.7));
  F.jolt = 1;
  F.v = 0.25;
  pledgeRun(0.85);
  hudLine("Take your gun off the chain");
  if (pledgeWith()) worldAfter(1.2, () => pledgeSay("tamo", PLEDGE_SAY.walk.freed, 2.4));
  score("wonder", 3);
  stagePlay({
    id: "pledgeriver",
    beats: [
      [1.0, () => pledgeFloor(0), true], [2.1, () => pledgeFloor(1), true], [3.1, () => pledgeFloor(2), true], [4.0, () => pledgeFloor(3), true],
      [4.8, () => ((L.great.on = 1), sfx("lightsOn", L.great.at, 1), scoreHit("reveal"), stageShake(0.2, 0.6)), true],
      [5.3, () => ((L.over[1].on = 1), sfx("lightsOn", L.over[1].at, 0.5)), true], [5.7, () => ((L.over[0].on = 1), sfx("lightsOn", L.over[0].at, 0.5)), true],
    ],
    done: () => void far,
  }); // prettier-ignore
}
function pledgeKnotTick(dt) {
  const P = PLEDGE, L = PLACE.L, K = L.knot, F = PFLOW; // prettier-ignore
  if (P.drop) {
    const d = P.drop, M = K.mat; // prettier-ignore
    d.t += dt;
    d.v += 9.8 * dt;
    M[13] -= d.v * dt;
    K.at[1] = M[13];
    // (it turns as it goes, from how it hung)
    const a = d.t * 1.1, c = Math.cos(a), q = Math.sin(a), h = len2(M[0], M[2]) || 1, nx = -M[2] / h, nz = M[0] / h; // prettier-ignore
    (M[4] = nx * q), (M[5] = c), (M[6] = nz * q), (M[8] = nx * c), (M[9] = -q), (M[10] = nz * c);
    if (M[13] > -12.6) return;
    (P.drop = null), (K.hidden = true);
    sfx("pledgemirror", [K.at[0], -9, K.at[2]], 1);
    stageShake(0.15, 0.5);
    for (let i = 0; i < 40; i++) fxSpark(K.at[0], -11.5, K.at[2], (Math.random() - 0.5) * 7, 4 + 5 * Math.random(), (Math.random() - 0.5) * 7, 1, 1.4);
    return;
  }
  if (P.jam !== "stuck") return void (K.hidden = true);
  K.hidden = false;
  pledgeAt(K, PLEDGE_WAY, L.river[PKNOT].s, (P.cock ?? 0.5) * 0.4 + 0.02 * Math.sin(F.t * 1.1));
  // (crosswise: from the lift you look straight into it)
  const M = K.mat, y = -2.5 * P.cock + 0.04 * Math.sin(F.t * 0.7), yc = Math.cos(y), ys = Math.sin(y); // prettier-ignore
  for (let j = 0; j < 3; j++) { const a = M[j], b = M[8 + j]; (M[j] = a * yc + b * ys), (M[8 + j] = b * yc - a * ys); } // prettier-ignore
  // it strains: a creak, a few sparks
  if (Math.floor(P.t / 6.5) !== P.jamN) ((P.jamN = Math.floor(P.t / 6.5)), P.t > 3 && !P.hang && (sfx("pledgecreak", K.at, 0.6), Array.from({ length: 7 }, () => fxSpark(K.at[0] + Math.random() - 0.5, K.at[1], K.at[2], Math.random() - 0.5, 0.4, Math.random() - 0.5, 1.2, 0.6)))); // prettier-ignore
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
  Object.assign(P, { on: true, phase: "", t: 0, how, foes: [], work: null, made: false, rain: false, peace: false, way: "", took: false, busy: null, amb: 1, said: {}, best: 0, freed: false, pinned: false, killed: false, over: false, kept: [], lift: 0, deal: "", came: false, refused: false, dealt: false, loud: false, callT: 0, alone: 0, end: "", hits: 0, near: null, jam: "stuck", hang: null, grab: null, drop: null, cock: 0.5, climb: null, stride: null, cut: 0, cutK: 0, spy: 0, spied: false, raidT: 0, landed: false, idle: 0, quietT: 0, sethUp: false, cutHard: false, dimmed: false, groan: 0, leave: false, meet: null, rainT: 0, cutN: 0, gunOff: null, shed: false, kick: 0, kickMove: null, shove: null, lends: null, after: false, grace: 0 }); // prettier-ignore
  Object.assign(PFLOW, { s: 22.1, v: 0, to: 0, t: 0, link: 0, set: false, jolt: 0, br: 0, slow: 0.8 });
  PLACE.uses.length = 0;
  pledgeStops();
  for (const f of L.falls) if (f !== L.trap && f !== L.pin) f.p = Math.max(0.5, pledgeWhere(...f.to) - 6.2);
  // (nobody works here at night: his lamps burn low, and one light far up falls on what is stuck)
  L.great.on = 0.62;
  for (const l of L.over) l.on = 0;
  L.lv.forEach((v, i) => v.forEach(l => (l.on = i ? 0.5 : 0.85)));
  for (const l of [...L.over, ...L.lv.flat()]) if (l.fail === "stutter") l.fail = null;
  L.mark.reach = 5;
  L.torch.forEach(q => (q.lamp.reach = 18));
  L.deep.on = 1;
  L.lift.v = 0;
  L.lever.a = L.lever.to = 0.6;
  { const v = L.lever, c = Math.cos(v.a), s = Math.sin(v.a); (v.mat[5] = c), (v.mat[6] = s), (v.mat[9] = -s), (v.mat[10] = c); } // prettier-ignore
  L.torchG.hidden = true;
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
const pledgeKeep = () => ({ phase: { break: "run", up: "run" }[PLEDGE.phase] || PLEDGE.phase, how: PLEDGE.how, way: PLEDGE.way, best: PLEDGE.best, deal: PLEDGE.deal, took: PLEDGE.took });
function pledgeBack(v) {
  if (!v || PLEDGE.going || !PLEDGE_PHASES.includes(v.phase)) return; // (going: you come down the lift now; an older time down here doesn't count)
  Object.assign(PLEDGE, { how: v.how, way: v.way || "", deal: v.deal || "" });
  PLEDGE.keepBest = v.best || 0;
  // (older saves: in the river you had not yet found it)
  pledgeSet(v.phase === "bench" ? "dark" : v.phase === "river" && !v.took ? "quiet" : v.phase);
}
// put everything where phase `id` begins
function pledgeSet(id) {
  const P = PLEDGE, L = PLACE.L, T = pledgeMan(), with_ = pledgeWith(); // prettier-ignore
  P.lift = 0;
  P.said = {};
  hudLine("");
  STAGE.title = 0;
  if (P.hang) pledgeDown();
  L.lift.shut.up = L.lift.shut.to = 0;
  pledgeRibsGone();
  const man = (x, z, yaw) => T && with_ && ((T.hidden = false), delete SCENES.actors.tamo, personPlace(T, x, z, yaw), (T.pos[0] = x), (T.pos[2] = z)); // prettier-ignore
  P.phase = id;
  P.t = 0;
  if (id === "quiet") return void (bodyPlace(1.1, 9, 0, 0), man(1.9, 10.5, -1), pledgeLead());
  Object.assign(P, { jam: "gone", took: true });
  PFLOW.s = 34;
  if (pledgeGunM().special) pledgeBare(pledgeGunM());
  pledgeRiverOn();
  pledgeLend();
  if (id === "river") (bodyPlace(2.0, 9.2, 0, 0), man(1.6, 10.6, -0.6), pledgeAskLift());
  if (id === "dark") {
    bodyPlace(2.6, 6.6, 1.0, 0);
    PFLOW.v = PFLOW.to = 0;
    pledgeNight();
    if (T) T.hidden = true;
    P.raidT = 23;
    P.said.raid = true;
  }
  if (id === "run") {
    P.best = Math.max(P.keepBest || 0, pledgeWhere(18.3, PLEDGE_LV[2], 9));
    PFLOW.v = PFLOW.to = 0;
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

// ---------- 1. down: what is stuck, and where your gun is ----------
const pledgeOnce = (k, f) => { if (!PLEDGE.said[k]) ((PLEDGE.said[k] = true), f()); }; // prettier-ignore
function pledgeArrive() {
  const P = PLEDGE, L = PLACE.L.lift; // prettier-ignore
  // the car still goes down for a few seconds; then the last rib slides up, and there it is
  Object.assign(L, { v: 1.5, s: 0, away: false });
  L.rib.hidden = false;
  P.lift = 0.001;
  score("dread", 5);
  sfx("lift", [-0.9, 1, 9], 0.8);
  const T = pledgeMan();
  if (T && pledgeWith()) ((T.hidden = false), personPlace(T, 1.9, 10.5, -1.0), personLook(T, "you"));
  hudLine(PLEDGE_TASK.quiet);
}
const PLEDGE_TASK = { quiet: "Free the stuck chain and take your gun", gun: "Take your gun off the chain", lift: "Back up with the lift", dark: "Robbers. Get out: up the chain, to the ladder at the top", fight: "Fight them off, or get away up the chain", cut: "They cut the chain. Climb it before it falls", run: "Up the stair, to the ladder. It's coming down" }; // prettier-ignore
function pledgeArriveTick(dt) {
  const P = PLEDGE, L = PLACE.L.lift; // prettier-ignore
  if (!P.lift) return;
  P.lift += dt;
  if (P.lift > 1.6 && !L.away) (Object.assign(L, { away: true, s: 0, v: 0.55 }), score("wonder", 6));
  if (L.away) L.v = Math.min(1.5, L.v + dt * 0.5);
  if (P.lift > 4.6) {
    P.lift = 0;
    pledgeRibsGone();
    sfx("liftStop", [-0.9, 1, 9], 0.9);
    stageTitle("The Store", "Everything the ship could not buy back", 4);
    pledgeLead();
  }
}
function pledgeLead() {
  PLEDGE.going = false;
  PLEDGE.quietT = 0;
  hudLine(PLEDGE_TASK.quiet);
  if (!pledgeWith()) return void worldAfter(3.5, () => PLEDGE.jam === "stuck" && !PLEDGE.hang && hudTell("The chain has stopped: a mirror is stuck in it. Your gun hangs right behind the mirror", 6));
  const W = PLEDGE_SAY.walk, K = PLACE.L.knot; // prettier-ignore
  actorRun("tamo", [
    ["look", "you"], ["say", PLEDGE.how === "secret" ? W.squeezed : W.first, 3.4], ["wait", 3.2],
    ["walk", [[2.9, 10.3]], 0.85, -0.7], ["look", () => K.at], ["say", W.stuck, 4], ["wait", 4.4], ["look", "you"], ["say", W.how, 4], ["wait", 999],
  ]); // prettier-ignore
}

// ---------- 2. it runs again, and your gun comes to you ----------
function pledgeRiverOn() {
  const L = PLACE.L;
  (L.great.on = 1), L.over.forEach(l => (l.on = 1)), (PFLOW.v = PFLOW.to = 0.85), L.lv.forEach(v => v.forEach(l => (l.on = 0.8)));
}
const pledgeFloor = n => { pledgeLamps(n, 0.8); sfx("lightsOn", [10, PLEDGE_LV[n] + 2.4, 9], 0.9); sfx("pledgecrash", [10, PLEDGE_LV[n] + 2.4, 9], 0.25); stageShake(0.12, 0.35); }; // prettier-ignore
// what hangs there, when you look at it
function pledgeRead(m) {
  const S = PLEDGE_SAY.things[m.special], T = pledgeMan(); // prettier-ignore
  if (!S) return;
  sfx("cloth", m.at, 0.7);
  m.read = true;
  const near = pledgeWith() && T && !T.hidden && PLEDGE.phase === "river" && len2(T.pos[0] - BODY.x, T.pos[2] - BODY.z) < 7;
  near ? pledgeSay("tamo", S[0], 4) : hudTell(S[1], 4.5);
}
function pledgeTake() {
  const P = PLEDGE;
  if (P.took) return;
  P.took = true;
  P.phase = "river";
  P.t = 0;
  pledgeBare(pledgeGunM());
  sfx("pledgetake", null, 1);
  scoreHit("turn");
  pledgeLend();
  hudTell("The Tack. Your own gun, whole and loaded. Eight rounds", 4);
  pledgeRun(0.85);
  pledgeAskLift();
  if (!pledgeWith()) return;
  const W = PLEDGE_SAY.walk;
  actorRun("tamo", [["look", "you"], ["say", W.took, 3], ["wait", 3.2], ["walk", [[1.5, 10.4]], 0.9, -1.2], ["look", "you"], ["say", W.up, 3], ["wait", 999]]);
}
const pledgeAskLift = () => (hudLine(PLEDGE_TASK.lift), saveNow());
// the gun comes in along the chain, and at the gate it waits for you
function pledgeGunTick(dt) {
  const P = PLEDGE, L = PLACE.L, m = pledgeGunM(); // prettier-ignore
  if (P.phase === "quiet" && P.jam === "gone" && !P.took) {
    if (m.s > 17.5) PFLOW.to = clamp((20.35 - m.s) * 0.5, 0, 0.6);
    if (m.s > 19.6) pledgeOnce("waits", () => hudTell("There it is. Take it", 3));
  }
  // its own light
  const on = !P.took && P.phase === "quiet" ? 1 : 0;
  L.mark.on = on ? (P.jam === "stuck" ? 1.5 : 0.7) : 0;
  if (on) pledgeAim(L.mark, m.at[0] - 0.25, m.at[1] - 0.45, m.at[2] + 0.5, 0.1, -1, -0.3);
  if (P.phase === "quiet" && P.jam === "stuck" && !P.lift && !P.hang) {
    P.quietT += dt;
    if (P.quietT > 24) (P.quietT = 6), pledgeWith() ? pledgeSay("tamo", PLEDGE_SAY.walk.wait, 3.4) : hudTell("At the gap in the rail the chain hangs low enough to take hold of", 4); // prettier-ignore
  }
  if (P.phase === "river" && !P.said.raid && P.made && ((P.t > 5 && BODY.x < 1.3 && BODY.z > 7.6 && BODY.z < 10.4) || P.t > 40)) pledgeRaid();
}
// yours for down here (the thing itself you get above: tamoUp)
function pledgeLend() {
  if (!GUN.have) return;
  if (!GUN.have.includes("tack")) GUN.have.push("tack");
  GUN.load.tack = GUNS.tack.load;
  gunTake("tack");
}

// ---------- 3. they break in ----------
function pledgeRaid() {
  const P = PLEDGE, L = PLACE.L, T = pledgeMan(), W = PLEDGE_SAY.night, with_ = pledgeWith(), top = [-0.8, 13.6, 9]; // prettier-ignore
  P.said.raid = true;
  P.phase = "dark";
  P.t = 0;
  P.raidT = 0.001;
  score("dread", 1);
  const bang = k => () => { sfx("pledgecrash", top, k); sfx("pledgelever", top, k); stageShake(0.35 * k, 0.5); for (let i = 0; i < 10; i++) fxSpark(-0.8 + Math.random() - 0.5, 2.3, 9 + Math.random() - 0.5, 0.8, -1, 0, 1, 0.8); }; // prettier-ignore
  const out = n => () => (pledgeLamps(n, 0), sfx("lightsOut", [10, PLEDGE_LV[n] + 2, 9], 1 - n * 0.12), stageShake(0.08, 0.3)); // prettier-ignore
  hudLine("Somebody is breaking in, up there");
  if (T && with_) actorRun("tamo", [["wait", 1], ["look", [-0.8, 9, 9]], ["say", W.door, 2.6], ["wait", 8.6], ["look", "you"], ["say", W.hide, 3.4], ["wait", 5], ["say", W.way, 3.4], ["wait", 3.2], ["walk", [[1.4, 6.6], [1.5, 3.2], [2.4, 1.9], [5.4, 1.1], [13.4, 1.1]], 1.5, 0], ["call", p => (p.hidden = true)]]); // prettier-ignore
  else worldAfter(1.6, () => hudTell("Somebody is breaking in at the top of the lift shaft", 3.4));
  stagePlay({
    id: "pledgeraid",
    beats: [
      [0.1, bang(1), true], [1.1, bang(0.7)], [2.3, bang(1)],
      [3.2, () => pledgeFar(...W.open, top)],
      [5.6, () => pledgeFar(...W.fuses, top)],
      [7.6, () => (out(3)(), (L.over[1].on = 0.1), pledgeRun(0, 0.11), sfx("switch", top, 1)), true], [8.3, () => (out(2)(), (L.over[0].on = 0.06)), true], [9.0, () => (out(1)(), (L.great.on = 0.45)), true], [9.7, () => (out(0)(), pledgeNight(), hudLine(PLEDGE_TASK.dark)), true],
      [20.4, () => pledgeFar(...W.want, [4, 12, 16.5])], [23.8, () => pledgeFar(...W.food, [12, 12, 16.5])],
      [26.6, () => pledgeFar(...W.metal, [18, 8.5, 12])], [29.8, () => pledgeFar(...W.notthat, [18, 8.5, 6])],
      [33.4, () => P.phase === "dark" && !P.hang && hudTell("Hide among the coats, talk to them, or fight. The way out is the chain at the gate", 7)],
    ],
    done: () => saveNow(),
  }); // prettier-ignore
}
// the dark, as it stays
function pledgeNight() {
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
  hudLine(PLEDGE_TASK.dark);
}
// along the top gallery, down, over your head, and down the last stair: three people with lamps on their chests
function pledgeComeTick(dt) {
  const P = PLEDGE;
  if (P.raidT <= 0 || P.came || !P.made) return;
  P.raidT += dt;
  P.foes.forEach((f, i) => {
    if (f.come || P.raidT < 8.5 + i * 1.0) return;
    f.come = 1;
    const far = P.raidT > 22 ? 9 - i * 1.5 : PLEDGE_UPS[PLEDGE_UPS.length - 1] - 0.4 - i * 0.2, q = pledgeSpot(far); // (from a save they are nearly down)
    pledgeAsMan(f, { at: [q[0], q[1], q[2], q[3] + Math.PI] });
    pledgeStairs(f, 0, 3.7 - i * 0.12, () => (f.come = 2));
  });
  if (P.foes.every(f => f.come === 2)) pledgeCome();
}
function pledgeCome() {
  const P = PLEDGE, S = PLEDGE_SAY.night; // prettier-ignore
  P.came = true;
  P.comeT = P.t;
  for (const f of P.foes) if (f.post.id !== "bren") pledgeAsFoe(f, false);
  if (P.hang || P.spied) return pledgeSpotted();
  const line = (t, who, text) => worldAfter(t, () => P.phase === "dark" && !P.peace && !P.hang && !P.foes.some(f => f.awake) && pledgeSay(who, text, 3)); // prettier-ignore
  line(0.6, "sethe", fact("tamo.sethe") === "promised" ? S.promised : S.call), line(9, "sethe", S.nocut), line(12.4, "bren", S.onelink), line(22, "mott", S.coats);
  pledgeCutter();
}
// the big one goes to what holds the chain, and cuts. (He is hungry, and metal sells.) It is what will bring it all down, and you see him at it
function pledgeCutter() {
  const P = PLEDGE, f = pledgeFoe("bren"); // prettier-ignore
  if (!f || f.dead && !f.asMan || f.knee || f.cutting) return;
  f.cutting = true;
  f.hpKeep = f.dead ? f.K.hp : f.hp;
  const p = f.p, pts = []; // prettier-ignore
  if (navWay(f, PCUT[0], PCUT[2] + 0.72)) for (let i = 0; i < f.ways; i++) pts.push([f.way[i * 2], f.way[i * 2 + 1]]);
  else pts.push([PCUT[0], PCUT[2] + 0.72]);
  pledgeAsMan(f);
  f.climb = { then: () => {
    if (P.phase !== "dark" || !f.asMan) return;
    P.cut = P.cut || 0.001;
    personLook(p, PCUT);
    p.face = -Math.PI / 2;
    armTouch(p, 1, [PCUT[0] - 0.06, PCUT[1] - 0.04, PCUT[2] + 0.12], [0, 0, -1], 0.7, 0.8), armTouch(p, 0, [PCUT[0] + 0.12, PCUT[1] - 0.12, PCUT[2] + 0.1], [0, 0, -1], 0.7, 0.8);
  } }; // prettier-ignore
  personWalk(p, pts, 1.5, -Math.PI / 2);
}
const PCUT = [12.6, 1.22, 14.35]; // the thick link that holds the rail down (content: L.anchor)
function pledgeCutTick(dt) {
  const P = PLEDGE, L = PLACE.L; // prettier-ignore
  const on = P.cut > 0 && (P.phase === "dark" || P.phase === "break");
  L.torchG.hidden = !on;
  L.red.on = on ? 0.5 + 0.7 * Math.random() * Math.random() + (P.cutHard ? 0.4 : 0) : 0;
  if (!on) return;
  P.cut += dt;
  if (Math.random() < 0.75) for (let i = 0; i < (P.cutHard ? 3 : 1); i++) fxSpark(PCUT[0], PCUT[1], PCUT[2] + 0.05, (Math.random() - 0.5) * 2.4, 1.6 * Math.random(), 0.6 + Math.random(), 1.1, 0.7);
  if (Math.floor(P.cut / 1.3) !== P.cutN) ((P.cutN = Math.floor(P.cut / 1.3)), sfx("pledgecut", PCUT, 0.5));
  // (you hide and hide: in the end the link cracks by itself, and they run. It holds till you are up)
  if (P.phase === "dark" && !P.hang && !P.leave && !P.peace && !P.loud && P.cut > 75) pledgeEverybodyOut();
  // it groans the more the higher you are: you know what is coming
  const deep = P.hang ? clamp((19 - P.hang.s) / 13, 0, 1) : 0, n = Math.floor(deep * 4); // prettier-ignore
  if (n > (P.groan || 0)) {
    P.groan = n;
    sfx("pledgecreak", PCUT, 1), sfx("pledgestrain", PCUT, 0.4 + 0.1 * n);
    stageShake(0.12 + 0.08 * n, 0.8);
    PFLOW.jolt = Math.max(PFLOW.jolt, 0.35 * n);
    if (P.hang) P.hang.dipV += 0.35 + 0.15 * n;
    if (n === 2) pledgeEverybodyOut();
  }
}
// the chain cracks by itself now: they see it too, and run for the stair. She doesn't run away: she comes up to where you come out
function pledgeEverybodyOut() {
  const P = PLEDGE, W = PLEDGE_SAY.night; // prettier-ignore
  if (P.leave) return;
  P.leave = true;
  if (!P.cutHard) pledgeSay("bren", W.crack, 2.4);
  worldAfter(P.cutHard ? 0.4 : 1.8, () => pledgeSay("sethe", W.out, 2.6));
  hudLine(PLEDGE_TASK.cut);
  worldAfter(0.5, () => pledgeSetheClimbs());
  const m = pledgeFoe("mott");
  if (m && pledgeSeen(m) && m.p.base < 1 && !P.grab) pledgeStairs(m, 30, 2.8, () => pledgeOff(m));
  worldAfter(1.2, pledgeBrenRuns);
}
// (he lets go of it at last, and runs after the others)
function pledgeBrenRuns() {
  const f = pledgeFoe("bren");
  if (!f || !f.asMan || f.p.hidden || PLEDGE.phase !== "dark" || f.p.base > 0.5) return;
  f.cutting = false;
  pledgeStairs(f, 26, 2.5, () => pledgeOff(f));
}
function pledgeSetheClimbs() {
  const P = PLEDGE, s = pledgeFoe("sethe"); // prettier-ignore
  if (!s || s.climbing || !pledgeSeen(s) || P.sethUp) return;
  s.climbing = true;
  const slow = s.knee;
  if (slow) FOES.list = FOES.list.filter(g => g !== s);
  pledgeStairs(s, pledgeWhere(18.6, PLEDGE_LV[2], 5.4), slow ? 1.9 : 2.9, () => { if (P.phase === "dark") (personLook(s.p, "you"), !P.peace && pledgeSay("sethe", PLEDGE_SAY.night.stop, 3)); }); // prettier-ignore
}

// ---------- 4. three people in the dark, looking for you ----------
// their lamps, on the chest (and down with it when she kneels): where each stands, and what they look at. Up at the chain too
const pledgeLampAt = (f, o) => { const p = f.p, a = p.yaw, c = Math.cos(a), s = Math.sin(a); const h = p.crouch > 0.02 && p.chest ? smooth(Math.min(1, p.crouch * 2)) : 0; return vset(o, lerp(p.pos[0], p.chest.p[0], h) + c * 0.2, lerp((p.base || 0) + 1.3 * p.k, p.chest.p[1] + 0.17 * p.k, h), lerp(p.pos[2], p.chest.p[2], h) + s * 0.2); }; // prettier-ignore
function pledgeTorches(dt) {
  const P = PLEDGE, L = PLACE.L; // prettier-ignore
  L.torch.forEach((q, i) => {
    const f = P.foes[i], M = q.m.mat, on = pledgeSeen(f) && ["dark", "break", "run"].includes(P.phase) && !P.dimmed; // prettier-ignore
    q.lamp.on = on ? (f.p.base > 5 ? 2.2 : 1.1) : 0;
    q.m.hidden = !on;
    if (!on) return;
    const p = f.p, at = pledgeLampAt(f, q.m.at), awake = f.awake || P.peace, up = f.asMan && p.base > 1.5; // prettier-ignore
    // on the galleries they shine out over the hole as they go; on the floor over the shelves, and now and then up along the chain
    const mid = Math.atan2(9 - p.z, 10 - p.x), look = up ? turnTo(p.yaw, mid) * (0.4 + 0.35 * Math.sin(PFLOW.t * 1.1 + i * 2)) : awake ? 0 : 0.4 * Math.sin(PFLOW.t * 0.9 + i * 2);
    let a = p.yaw + look, y = up ? -0.3 + 0.1 * Math.sin(PFLOW.t * 1.7 + i) : awake ? -0.12 : -0.12 + 0.4 * Math.max(0, Math.sin(PFLOW.t * 0.45 + i * 1.9)); // prettier-ignore
    const you = (P.hang && (P.spy > 0.35 || P.spied)) || (up && f.climb === null && P.phase === "dark");
    if (you) { const dx = BODY.x - at[0], dz = BODY.z - at[2]; a = Math.atan2(dz, dx); y = clamp((BODY.y + 0.9 - at[1]) / (len2(dx, dz) || 1), -1, 1.6); } // prettier-ignore
    f.la = (f.la ?? a) + turnTo(f.la ?? a, a) * Math.min(1, dt * 3.5);
    f.lb = (f.lb ?? y) + (y - (f.lb ?? y)) * Math.min(1, dt * 3.5);
    const c = Math.cos(f.la), s = Math.sin(f.la), l = Math.hypot(1, f.lb); // prettier-ignore
    pledgeAim(q.lamp, at[0], at[1], at[2], c / l, f.lb / l, s / l);
    (M[0] = c / l), (M[1] = f.lb / l), (M[2] = s / l), (M[8] = -s), (M[10] = c), (M[12] = at[0]), (M[13] = at[1]), (M[14] = at[2]);
  });
}
// what they can make of you down on the floor: standing still among the coats you are one of them
function pledgeNotice(f, d) {
  const P = PLEDGE;
  if (P.phase !== "dark" || P.peace || P.grace > 0 || P.hang) return 0; // (on the chain: pledgeSpyTick)
  const thief = isFrom("thief") ? 0.6 : 1;
  if (P.near && P.near.d < 0.6) return BODY.low > 0.5 || BODY.pace < 0.25 ? (d < 0.8 ? 0.6 : 0) * thief : 0.45 * thief;
  return thief;
}
// on the chain: a lamp that falls on you, or eyes close by. It takes them a moment, you hear it coming, and hanging still helps
function pledgeSpyTick(dt) {
  const P = PLEDGE, L = PLACE.L, S = PLEDGE_SAY.night; // prettier-ignore
  if (P.phase !== "dark" || P.peace) return;
  if (!P.hang) return void (P.spy = Math.max(0, P.spy - dt * 0.2));
  let r = 0, who = null; // prettier-ignore
  P.foes.forEach((f, i) => {
    if (!pledgeSeen(f) || f.p.hidden) return;
    const q = L.torch[i].lamp, x = BODY.x - q.at[0], y = BODY.y + 0.9 - q.at[1], z = BODY.z - q.at[2], d = len3(x, y, z) || 1, c = (x * q.dir[0] + y * q.dir[1] + z * q.dir[2]) / d; // prettier-ignore
    const busy = f.cutting && f.asMan ? 0.25 : 1, k = busy * (c > 0.93 && d < 17 ? 0.75 : d < 5 ? 0.4 : Math.abs(P.hang.v) > 0.2 ? 0.06 : 0); // prettier-ignore
    if (k > r) ((r = k), (who = f));
  });
  P.spy = r ? Math.min(1, P.spy + dt * r * (Math.abs(P.hang.v) > 0.2 ? 1 : 0.4) * (isFrom("thief") ? 0.6 : 1)) : Math.max(0, P.spy - dt * 0.12);
  if (P.spy > 0.4 && !P.spied) pledgeOnce("spy", () => (pledgeSay(who ? who.post.id : "mott", S.move, 2), sfx("foeHuh", who && who.p.pos, 0.8)));
  if (P.spy >= 1 && !P.spied) pledgeSpotted(who);
}
// they have you: the young one runs to catch your foot at the gate, she takes the stair, and the big one cuts for all he is worth
function pledgeSpotted(who) {
  const P = PLEDGE, S = PLEDGE_SAY.night; // prettier-ignore
  if (!P.spied) {
    P.spied = true;
    pledgeSay(who ? who.post.id : "mott", S.there, 2);
    sfx("foeCall", (who || P.foes[2]).p.pos, 0.9);
    score("fight", 1.5);
  }
  if (!P.came) return; // (still on the galleries: they hurry down)
  P.cutHard = true;
  pledgeOnce("chase", () => { worldAfter(1.8, () => pledgeSay("sethe", S.mine, 2.8)); worldAfter(4.6, () => P.phase === "dark" && !P.leave && pledgeSay("bren", S.drop, 2.4)); worldAfter(6.8, () => P.phase === "dark" && !P.leave && pledgeSay("sethe", S.nodrop, 2.4)); }); // prettier-ignore
  pledgeSetheClimbs();
  pledgeCutter();
  const m = pledgeFoe("mott");
  if (m && pledgeSeen(m) && !m.after) {
    m.after = true;
    const pts = [], p = m.p; // prettier-ignore
    if (navWay(m, 3.3, 9.0)) for (let i = 0; i < m.ways; i++) pts.push([m.way[i * 2], m.way[i * 2 + 1]]);
    else pts.push([3.3, 9.0]);
    pledgeAsMan(m);
    personWalk(p, pts, 3.2, 0);
    m.climb = null;
  }
}
// he is at the gate under you, and your boots are as low as his hands
function pledgeGrabTick(dt) {
  const P = PLEDGE, m = pledgeFoe("mott"), S = PLEDGE_SAY.night; // prettier-ignore
  if (!m || !m.after || !m.asMan) return;
  const p = m.p, H = P.hang, foot = SELF.feet[1], boots = (s, o) => vset(o, foot.x - 0.02 + 0.07 * s, BODY.y + foot.up + 0.09, foot.z + 0.05 * s); // prettier-ignore
  if (P.phase !== "dark") return;
  m.hurtT = Math.max(0, (m.hurtT || 0) - dt);
  if (P.grab) {
    P.grab.t += dt;
    if (H) (H.dip += (0.12 + 0.04 * Math.sin(P.grab.t * 6) - H.dip) * Math.min(1, dt * 5));
    if (!H) P.grab = null;
    else if (P.grab.t > 3.6) {
      // he has you down. You are on your feet, he sits: a moment to do something with
      pledgeDown();
      sfx("land" in SFX ? "land" : "cloth", null, 1);
      stageShake(0.4, 0.4);
      hudTell("He pulled you down", 2);
    }
    return;
  }
  if (H && !H.land && H.s > 18.95 && H.t > 0.5 && !m.hurtT && len2(p.x - 3.3, p.z - 9) < 0.7 && p.v < 0.6) {
    P.grab = { t: 0, kicks: 0 };
    p.path = null;
    p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x);
    for (const i of [0, 1]) armTouch(p, i, o => boots(i ? -1 : 1, o), [0, 1, 0], 0.25, 0.9);
    // (your eyes go down to him, softly: you see who it is, and your own boot)
    stageNudge(() => [p.x + 0.1, (p.base || 0) + 1.35 * p.k, p.z], 1.4);
    pledgeSay("mott", S.foot, 1.8);
    sfx("cloth", p.pos, 1);
    return;
  }
  if (H && H.s < 18.6 && len2(p.x - 3.3, p.z - 9) < 1.2) pledgeOnce("reach", () => (pledgeSay("mott", S.high, 2), [0, 1].forEach(i => armRest(p, i, 0.6))));
  // you are down again: he comes for you on foot
  if (!H && !m.hurtT && !P.stride && BODY.y < 1.2 && !P.leave) ((m.after = false), pledgeAsFoe(m, true));
}
function pledgeKick() {
  const P = PLEDGE, m = pledgeFoe("mott"), p = m.p; // prettier-ignore
  if (P.grab.t - (P.grab.last ?? -1) < 0.35) return;
  P.grab.last = P.grab.t;
  P.kick = 0.001;
  worldAfter(0.17, pledgeKickLands);
}
// your left leg: drawn up, and down on his face with the heel (the other one he holds)
{
  const hang = selfHang;
  selfHang = (f, S, dt, slide) => {
    const P = PLEDGE, K = f.s < 0 ? P.kickMove : null; // prettier-ignore
    if (K) ((f.x -= K[0]), (f.z -= K[1]), (f.up -= K[2]), (f.pitch += K[3]), (P.kickMove = null));
    hang(f, S, dt, slide);
    if (!P.kick || f.s > 0 || !P.hang) return;
    P.kick += dt;
    const t = P.kick, m = pledgeFoe("mott").p.head(), a = Math.atan2(m[2] - f.z, m[0] - f.x), pull = smooth(clamp(t / 0.12, 0, 1)) * (1 - smooth(clamp((t - 0.12) / 0.08, 0, 1))), out = smooth(clamp((t - 0.11) / 0.08, 0, 1)) * (1 - smooth(clamp((t - 0.27) / 0.22, 0, 1))); // prettier-ignore
    const d = 0.12 * pull + 0.58 * out, c = Math.cos(a), q = Math.sin(a); // prettier-ignore
    f.x += c * d, f.z += q * d; // prettier-ignore
    const u = 0.3 * pull + 0.16 * out;
    (f.up += u), (f.pitch -= 0.7 * out);
    P.kickMove = [c * d, q * d, u, 0.7 * out];
    if (t > 0.5) P.kick = 0;
  };
}
function pledgeKickLands() {
  const P = PLEDGE, m = pledgeFoe("mott"), p = m.p; // prettier-ignore
  if (!P.grab || !P.hang) return;
  P.hang.dipV -= 0.8;
  stageShake(0.25, 0.25);
  sfx("land" in SFX ? "land" : "pledgecrash", p.pos, 0.8);
  if (++P.grab.kicks < 2) return;
  P.grab = null;
  m.hurtT = 5;
  for (const i of [0, 1]) armRest(p, i, 0.35);
  for (const b of HUD.bubbles) b.t = 0; // (a cry waits for nobody)
  pledgeSay("mott", PLEDGE_SAY.night.ow, 1.6);
  personWalk(p, [[2.3, 9.4]], 1.4, 0); // (he staggers back)
  // (and your eyes go back up along the chain, where you have to go)
  worldAfter(0.6, () => P.hang && !P.grab && stageNudge(() => [BODY.x + 4, BODY.y + WALK.eye + 0.2, BODY.z], 1.2));
  worldAfter(3, () => m.asMan && P.phase === "dark" && !P.leave && personWalk(p, [[3.3, 9.0]], 1.8, 0));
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
  for (const f of P.foes) {
    if (f.asMan && f.p.base < 1 && !f.climbing) ((f.cutting = false), pledgeAsFoe(f, true));
    else if (!f.off && !f.dead) ((f.way0 = f.post.way), foeWake(f, true));
  }
  // (his cutter stays where he left it: burning, in the link)
  P.cut = P.cut || 0.001;
  score("fight", 1.5);
  hudLine(PLEDGE_TASK.fight);
}
// you step out with your hands open
function pledgeCall() {
  const P = PLEDGE, f = pledgeFoe("sethe"), S = PLEDGE_SAY.night; // prettier-ignore
  pledgePeace();
  score("dread", 2);
  personLook(f.p, "you");
  // she comes to where she can see your face
  const d = len2(f.p.x - BODY.x, f.p.z - BODY.z), k = Math.min(1, 2.3 / d), x = BODY.x + (f.p.x - BODY.x) * k, z = BODY.z + (f.p.z - BODY.z) * k; // prettier-ignore
  if (d > 2.6 && navOk(x, z)) Object.assign(f, { home: [x, z, Math.atan2(BODY.z - z, BODY.x - x)] }), navWay(f, x, z);
  pledgeSay("sethe", S.come, 2.6);
  P.meet = { t: 0 };
  hudLine("Talk to Sethe");
}
function pledgeMeetTick(dt) {
  const P = PLEDGE, M = P.meet, f = pledgeFoe("sethe"); // prettier-ignore
  if (!M || TALK.on || P.dealt || P.refused) return;
  M.t += dt;
  const d = len2(f.p.x - BODY.x, f.p.z - BODY.z);
  if (d > 9.5) return pledgeWalkOff();
  if (M.t > 2.6 && (d < 3.4 || M.t > 6)) {
    P.meet = null;
    f.ways = 0;
    talkOpen(f.p, pledgeTalk(), () => (P.deal ? pledgeDeal() : P.refused ? pledgeWar() : pledgeWalkOff()));
  }
}
// you say nothing, or walk away: she gives you a few breaths, and then they look for you again
function pledgeWalkOff() {
  const P = PLEDGE;
  P.meet = null;
  P.peace = false;
  P.grace = 7;
  pledgeSay("sethe", PLEDGE_SAY.night.away, 3);
  hudLine(PLEDGE_TASK.dark);
  for (const f of P.foes) if (!f.off && !f.dead) ((f.way0 = f.post.way), (f.wary = true));
}
// it is settled. And then the chain cracks: the big one never stopped cutting
function pledgeDeal() {
  const P = PLEDGE, S = PLEDGE_SAY.night; // prettier-ignore
  if (P.dealt) return;
  P.dealt = true;
  P.way = "talk";
  P.cut = P.cut || 0.001;
  factSet("pledge.told", true);
  hudLine("Now get out, up the chain");
  worldAfter(1.4, () => { sfx("pledgestrain", PCUT, 0.8); sfx("pledgecreak", PCUT, 1); stageShake(0.4, 1.4); PFLOW.jolt = 0.9; pledgeSay("bren", S.oops, 2.6); }); // prettier-ignore
  worldAfter(4.2, () => pledgeSay("sethe", S.together, 3.6));
  worldAfter(5.4, () => { P.leave = true; hudLine(PLEDGE_TASK.cut); const m = pledgeFoe("mott"); if (m && pledgeSeen(m)) pledgeStairs(m, 30, 2.6, () => pledgeOff(m)); worldAfter(1.5, pledgeBrenRuns); }); // prettier-ignore
  worldAfter(7.6, () => pledgeSetheClimbs());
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
  P.dealt = true;
  P.cut = P.cut || 0.001;
  score("dread", 2);
  worldAfter(1.0, () => pledgeSay("sethe", PLEDGE_SAY.night.enough, 3));
  worldAfter(3.8, () => { sfx("pledgestrain", PCUT, 0.8); sfx("pledgecreak", PCUT, 1); stageShake(0.4, 1.4); PFLOW.jolt = 0.9; pledgeSay(pledgeSeen(pledgeFoe("mott")) ? "mott" : "sethe", PLEDGE_SAY.night.burning, 3); hudLine(PLEDGE_TASK.cut); P.leave = true; }); // prettier-ignore
  worldAfter(7, () => { pledgeSetheClimbs(); for (const id of ["mott", "bren"]) { const g = pledgeFoe(id); if (g && pledgeSeen(g) && !g.dead) pledgeStairs(g, 30, 2.4, () => pledgeOff(g)); } }); // prettier-ignore
}
function pledgeDark(dt) {
  const P = PLEDGE;
  P.near = pledgeNear();
  pledgeComeTick(dt);
  pledgeSpyTick(dt);
  pledgeGrabTick(dt);
  pledgeMeetTick(dt);
  if (P.grace > 0) P.grace -= dt;
  // nearly up (or up by the stairs, unseen): then it gives
  if ((P.hang && P.hang.s < 6.9) || P.landed || (BODY.y > 6 && !P.hang)) return pledgeBreak();
  if (!P.came || P.dealt) return;
  pledgeCutterWakes(dt);
  const up = P.foes.some(f => f.awake && !f.dead);
  if (up && !P.loud) ((P.loud = true), score("fight", 1.2), P.refused || hudLine(PLEDGE_TASK.fight));
  if (!up && P.loud && !P.peace) ((P.loud = false), pledgeCutter(), score("hunt", 3), P.spied || hudLine(PLEDGE_TASK.dark));
  if (P.foes.some(f => f.dead && !f.asMan && !f.off) || P.foes.some(f => !f.off && f.hp < f.K.hp)) P.way = "fight";
  // they are after you and you take to the chain
  if (P.hang && (up || P.spied)) pledgeSpotted();
  if (P.near.d < 0.6 && BODY.pace < 0.2 && !up) pledgeOnce("coats", () => hudTell("Among the coats. As long as you stand still they won't see you", 4));
  // everybody is down but she never knelt (she is at the far end): then she does
  const s = pledgeFoe("sethe");
  if (P.foes.filter(f => f.dead && !f.asMan).length > 1 && !s.knee && !s.off && !s.dead) {
    P.alone = (P.alone || 0) + dt;
    if (P.alone > 1.5) pledgeKneel(s);
  }
  // (you don't know how to go on? after a while the gate is said again)
  if (!P.hang && !up && (P.idle += dt) > 40) ((P.idle = 0), hudTell("At the gate you can take hold of the chain. It goes up to the gallery with the last stair", 5));
}

// the one who cuts lets go of it when a shot falls, or when you come right up to him. The cutter stays in the link, and burns on
function pledgeCutterWakes(dt) {
  const P = PLEDGE, f = pledgeFoe("bren"), n = GUN.id && GUN.load ? GUN.load[GUN.id] || 0 : 0, shot = GUN.id && GUN.id === P.gunId && n < P.gunN; // prettier-ignore
  (P.gunId = GUN.id), (P.gunN = n);
  if (!f || !f.cutting || !f.asMan || f.p.base > 0.5 || P.peace || P.hang) return void (f && (f.close = 0));
  f.close = P.grace > 0 || len2(f.p.x - BODY.x, f.p.z - BODY.z) > 1.7 ? 0 : (f.close || 0) + dt;
  if (!shot && f.close < 0.7) return;
  f.cutting = false;
  P.cut = P.cut || 0.001;
  pledgeAsFoe(f, true);
  f.hp = f.hpKeep || f.hp;
}

// ---------- 5. it breaks ----------
function pledgeBreak() {
  const P = PLEDGE, L = PLACE.L; // prettier-ignore
  if (P.phase !== "dark") return;
  P.phase = "break";
  P.t = 0;
  P.peace = true;
  P.grab = null;
  P.way ||= "quiet";
  P.cut = P.cut || 0.001;
  P.cutHard = true;
  if (TALK.on) ((TALK.done = null), talkShut());
  P.meet = null;
  factSet("pledge.fell", true);
  hudLine(PLEDGE_TASK.run);
  score("run", 1);
  const at = PCUT, spark = n => { for (let i = 0; i < n; i++) fxSpark(at[0], at[1], at[2], (Math.random() - 0.5) * 4, 3 * Math.random(), (Math.random() - 0.5) * 3, 1.6, 0.9); }; // prettier-ignore
  pledgeFar(...PLEDGE_SAY.night.going, at);
  stagePlay({
    id: "pledgebreak",
    beats: [
      [0.1, () => (spark(20), sfx("pledgestrain", at, 1), stageShake(0.25, 1.8)), true], [0.9, () => (spark(20), (PFLOW.jolt = 0.8))], [1.5, () => spark(20)],
      [1.9, () => {
        // the link goes; every lamp dies for a breath, and in that breath they are gone, and she lies where it caught her
        spark(40), sfx("pledgesnap", at, 1), scoreHit("blow"), stageShake(0.9, 0.9);
        if (P.hang) P.hang.dipV += 1.6;
        P.dimmed = true;
        L.anchor.hidden = true;
        L.great.on = L.deep.on = 0, L.over.forEach(l => (l.on = 0));
        pledgeRainStart();
      }, true],
      [2.5, () => { for (const f of P.foes) pledgeOff(f); pledgeSetheUp(); }, true],
      [2.7, () => ((P.dimmed = false), (L.deep.on = 1.4), pledgeSurge(), sfx("lightsOn", [10, 8, 9], 1)), true],
      [3.3, () => sfx("pledgefall", [10, 4, 9], 1)], [4.2, () => (stageShake(0.5, 1), sfx("pledgefall", [6, 2, 9], 1))],
    ],
    done: () => (P.rain || pledgeRainStart(), pledgeRunStart(false)),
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
  L.knot.hidden = true;
  L.anchor.hidden = true;
  [...L.river, ...L.links].forEach((m, i) => {
    // (first a wave down the line; what still holds on lets go later. The piece at the top hangs on its own mouth, and holds you)
    m.go = m.hidden || m.lost || (m.s < 9.6 && !now) ? 999 : 0.05 + Math.abs(m.s - 34) / 20 + 0.25 * hash(i * 3.3);
    if (!m.hidden && m.s > 12 && hash(i * 7.7) < 0.42) m.go += 3 + 16 * hash(i * 5.9);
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
  for (const list of [L.river, L.links, L.rings])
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

// ---------- 6. up: a stair, the top gallery, the ladder ----------
function pledgeRunStart(again) {
  const P = PLEDGE, L = PLACE.L, T = pledgeMan(); // prettier-ignore
  P.phase = "run";
  P.t = 0;
  P.peace = true;
  P.raidT = 0;
  pledgeSurge();
  PLACE.rooms[0].haze = 0.006;
  hudLine(PLEDGE_TASK.run);
  score("run", 1);
  worldNear("well");
  if (again) {
    for (const m of L.slabs) if (P.best > m.range[1] + 1.5) (pledgeSlab(m), pledgeSlabDone(m), m.part === "east" && ((P.killed = !P.freed && P.way === "fight"), P.killed && pledgeGone()));
    const q = pledgeSpot(pledgeFirm(P.best));
    bodyPlace(q[0], q[2], q[3], q[1]);
  } else P.best = Math.max(P.best, pledgeWhere(BODY.x, BODY.y, BODY.z));
  // (what lies further down has come down already)
  for (const f of L.falls) if (f.k < 0 && f.p >= 0 && P.best > f.p + 5) ((f.k = 1), (f.hidden = false), vset(f.at, ...f.to));
  // who is on your way: she with an arm under a rack by the edge, he under one before the ladder
  if (T && pledgeWith() && !P.pinned) {
    const Y = PLEDGE_LV[3], x = 0.95, z = 10.35; // prettier-ignore
    Object.assign(T, { hidden: false, base: Y, crouchWant: 0, leanWant: 0 });
    delete SCENES.actors.tamo;
    personPlace(T, x, z + 0.1, Math.PI / 2);
    personSeated(T, { x, z, h: Y + 0.06, yaw: Math.PI / 2 });
    for (const i of [0, 1]) armTouch(T, i, [x + (i ? -0.14 : 0.14), Y + 0.66, z + 0.51], [0, 0, 1], 0.3, 0.6);
    Object.assign(L.pin, { hidden: false, k: 1 });
    vset(L.pin.at, x, Y + 0.2, z + 1.1);
  }
  pledgeSetheUp();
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
    if (m.k >= 9) f.hidden = true;
  }
}
function pledgeSlabDone(m) {
  m.k = 9;
  m.a = m.most;
  m.hidden = true;
  pledgeSlabMat(m);
}
// they go right behind you: the crack comes when you are past, and nobody is ever on one that swings
function pledgeSlabTick(dt) {
  const P = PLEDGE, B = BODY; // prettier-ignore
  for (const m of PLACE.L.slabs) {
    if (m.k >= 9) continue;
    if (m.k < 0) {
      const on = Math.abs(B.y - m.hinge[1]) < 0.6 && pledgeSlabOn(m, B.x, B.z) > 0;
      if (!m.warnT) {
        if (on || P.best < m.range[1] + 1.2 || (m.part === "east" && P.best < PLEDGE_UPS[8] - 1.5)) continue;
        (m.warnT = m.warn), sfx("pledgecreak", m.hinge, 1), sfx("pledgestrain", m.hinge, 0.6), stageShake(0.3, m.warn);
      }
      if (Math.random() < 0.6) fxSpark(m.hinge[0] + m.e[0] * m.long + (Math.random() - 0.5) * 2, m.hinge[1], m.hinge[2] + m.e[1] * m.long + (Math.random() - 0.5) * 2, 0, 1, 0, 1, 0.6);
      if ((m.warnT -= dt) > 0 || on) { m.warnT = Math.max(0.01, m.warnT); continue; } // prettier-ignore
      pledgeSlab(m);
      sfx("pledgefall", m.hinge, 1);
      stageShake(0.7, 0.9);
      if (m.part === "east" && !P.freed) (pledgeGone(), P.way === "fight" && (P.killed = true));
      continue;
    }
    if (m.a < m.most) {
      m.v += dt * 2.6;
      m.a = Math.min(m.most, m.a + m.v * dt);
      if (m.a >= m.most) (sfx("pledgecrash", m.hinge, 1), stageShake(0.5, 0.6), (m.hung = 0.8));
    } else if ((m.hung -= dt) < 0) {
      (m.vy -= 9.8 * dt), (m.dy += m.vy * dt);
      if (!m.told) ((m.told = 1), sfx("pledgefall", m.hinge, 0.8));
      if (m.dy < -14) (pledgeSlabDone(m), sfx("pledgecrash", [m.hinge[0], 0, m.hinge[2]], 1));
    }
    if (m.k < 9) pledgeSlabMat(m);
  }
}
// a place on the way up that is still there
function pledgeFirm(s) {
  for (const m of PLACE.L.slabs) if (m.k >= 0 && s > m.range[0] - 0.4 && s < m.range[1] + 0.5) return m.range[1] + 0.6;
  return s;
}
function pledgeFalls(dt) {
  const P = PLEDGE, L = PLACE.L, B = BODY, s = pledgeWhere(B.x, B.y, B.z); // prettier-ignore
  if (P.hang || P.stride) return;
  if (B.ground && s > P.best && s < P.best + 9 && Math.abs(pledgeSpot(s)[1] - B.y) < 0.9) P.best = s;
  for (const f of L.falls) {
    if (f.k < 0) {
      if (f.p >= 0 && P.best > f.p) ((f.k = 0), (f.warn = 0.8), sfx("pledgecreak", [f.to[0], f.to[1] + 4, f.to[2]], 0.9));
      continue;
    }
    if (f.k >= 1) continue;
    if (f.warn > 0) {
      f.warn -= dt; // (dust and sparks trickle where it will come down)
      if (Math.random() < 0.6) fxSpark(f.to[0] + Math.random() - 0.5, f.to[1] + 3.4, f.to[2] + Math.random() - 0.5, 0, -4, 0, 0.5, 0.6);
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
    if (d < 0.8 && Math.abs(B.y - f.to[1]) < 1.4) (FIGHT.hp > 1 && fightHurt(1, f.to), moveShove((B.x - f.to[0]) * 4, 1, (B.z - f.to[2]) * 4));
  }
  pledgeSlabTick(dt);
  if (P.best > PLEDGE_UPS[7]) for (const m of L.rings) if (m.ring === PLEDGE_RINGS[1] && m.go < 900 && !m.lies && P.rainT < m.go) m.go = Math.min(m.go, P.rainT + 2.5 * hash(m.s0));
  // you fell off a gallery: up again where you were
  if (B.y < pledgeSpot(P.best)[1] - 1.6 && !P.climb) {
    if (FIGHT.hp > 1) fightHurt(1, null, true);
    const w = pledgeSpot(pledgeFirm(P.best + 0.4));
    bodyPlace(w[0], w[2], w[3], w[1]);
    vset(MOVE.ok, w[0], w[1], w[2]), vset(MOVE.ok2, w[0], w[1], w[2]);
    MOVE.kind = "";
    B.falling = 0;
    MOVE.fell = 0.9;
  }
  // the great lamp swings on its last bolt
  const a = 0.5 * Math.sin(P.t * 2.1) * Math.exp(-P.t * 0.02);
  if (!(P.lampN = ((P.lampN || 0) + 1) % 3)) pledgeAim(L.great, 19.5, 11.65, 9, -1, -0.45 + a * 0.4, a);
  // rubble that goes by you, all the way
  if ((P.dust = (P.dust || 0) - dt) < 0) ((P.dust = 0.16), fxSpark(B.x + 4 * (Math.random() - 0.5) + Math.cos(B.yaw) * 2.5, B.y + 4, B.z + 4 * (Math.random() - 0.5) + Math.sin(B.yaw) * 2.5, 0, -5, 0, 0.6, 0.9)), Math.random() < 0.12 && sfx("pledgecrash", [10, B.y - 3, 9], 0.45);
  // what they call to you
  const W = PLEDGE_SAY.up;
  if (T_near(18.7, 6, PLEDGE_LV[2], 6.5) && !P.freed) pledgeOnce("arm", () => pledgeSay("sethe", W.arm, 4));
  if (T_near(1.2, 11, PLEDGE_LV[3], 7.5) && pledgeWith() && !P.pinned) pledgeOnce("pin", () => pledgeSay("tamo", W.pinned, 4));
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
    if (P.lends) ((pledgeFoe("sethe").p.crouchWant = 0), worldAfter(0.6, P.lends), (P.lends = null));
    factSet("pledge.tamo", "helped");
    pledgeShove(L.pin, [2.05, PLEDGE_LV[3] + 0.02, 12.0]); // (over to the railing)
    for (const i of [0, 1]) armRest(T, i, 0.4);
    personStand(T);
    pledgeSay("tamo", W.thanks, 3);
  } else {
    const p = pledgeFoe("sethe").p;
    P.freed = true;
    pledgeShove(L.trap, [19.2, PLEDGE_LV[2] + 0.02, 3.4]);
    for (const i of [0, 1]) armRest(p, i, 0.4);
    personStand(p);
    pledgeSay("sethe", P.way === "talk" ? W.freeTalk : W.free, 3);
    scoreHit("turn");
    // (up the stair and to the ladder on her own legs; the dark of the shaft takes her)
    // (if Tamo lies there, she stops and lends a hand with the rack: it goes twice as fast)
    worldAfter(1.5, () => {
      const f = pledgeFoe("sethe"), top = PLEDGE_UPS[PLEDGE_UPS.length - 1]; // prettier-ignore
      if (P.phase !== "run" || !P.freed) return;
      if (!pledgeWith() || P.pinned) return pledgeStairs(f, top, 2.7, pledgeGone);
      pledgeStairs(f, pledgeWhere(1.7, PLEDGE_LV[3], 12.6), 2.7, () => {
        const on = () => pledgeStairs(f, top, 2.4, pledgeGone);
        if (P.pinned) return on();
        personWalk(f.p, [[1.75, 11.4], [1.65, 9.2]], 1.6, 2.1);
        worldAfter(2.2, () => P.pinned || ((P.lends = on), (f.p.crouchWant = 0.6)));
        P.lends = on;
      });
    });
  }
}
// a rack that is lifted off goes over in an arc and lies there
function pledgeShove(m, to) {
  PLEDGE.shove = { m, t: 0, from: [...m.at], to };
}
function pledgeShoveTick(dt) {
  const q = PLEDGE.shove;
  if (!q) return;
  q.t = Math.min(1, q.t + dt / 0.75);
  const k = q.t * q.t * (3 - 2 * q.t);
  for (let i = 0; i < 3; i++) q.m.at[i] = lerp(q.from[i], q.to[i], k) + (i === 1 ? 0.45 * Math.sin(Math.PI * k) : 0);
  if (q.t >= 1) ((PLEDGE.shove = null), sfx("pledgecrash", q.m.at, 0.5));
}
// ---- the ladder: rung by rung, W up and S down ----
function pledgeUp() {
  if (pledgeHere()) return pledgeLeave();
  pledgeArrived();
}
const PLADDER = [-1.47, 9]; // the rungs
function pledgeLeave() {
  const P = PLEDGE;
  if (P.over || P.climb) return;
  pledgeStow();
  P.climb = { t: 0, h: 0, x: BODY.x, y: BODY.y, z: BODY.z };
  P.climb.where = (s, out) => { const h = PLEDGE_LV[3] + 0.267, y = P.climb.h + PLEDGE_LV[3] + 1.62, o = s > 0 ? 0.3 : 0, n = 0.6 * Math.round((y - h - o) / 0.6) + o; return vset(out, PLADDER[0], h + n, PLADDER[1] - 0.13 * s); }; // prettier-ignore
  pledgeGripTake(P.climb.where, PLEDGE_RUNG, 0.3);
  stageNudge([PLADDER[0], BODY.y + 1.75, PLADDER[1]], 0.6);
  hudLine("Up the ladder, and out");
}
function pledgeClimbTick(dt) {
  const P = PLEDGE, C = P.climb, L = PLACE.L; // prettier-ignore
  if (!C) return;
  C.t += dt;
  pledgeStowTick(dt);
  if (!C.top) hudTell(`${PLAYWITH.now === "keys" ? "W" : "Forward"}: climb`, 0.3);
  if (C.t > 0.35 && !C.top) C.h = clamp(C.h + INPUT.f * 0.95 * dt, 0, 2.75);
  if (pledgeGripStep(dt, C.where, 0.32)) sfx("rattle", null, 0.35);
  const k = smooth(Math.min(1, C.t / 0.5));
  BODY.x = lerp(C.x, PLADDER[0] + 0.42, k);
  BODY.z = lerp(C.z, PLADDER[1], k);
  BODY.y = lerp(C.y, PLEDGE_LV[3] + C.h, k);
  BODY.vx = BODY.vy = BODY.vz = BODY.pace = 0;
  BODY.ground = true;
  vset(BODY.old, BODY.x, BODY.y, BODY.z);
  if (C.h > 0.6) pledgeOnce("lad1", () => (sfx("pledgefall", [10, 6, 9], 1), stageShake(0.5, 1.4)));
  if (C.h > 1.7) pledgeOnce("lad2", () => ((L.ladder.fail = "stutter"), (L.ladder.failing = 0.5), sfx("pledgecreak", [-0.8, 14, 9], 0.8), score("grief", 2)));
  if (C.h > 2.6 && !C.top) ((C.top = 0.001), (L.ladder.fail = null), (L.ladder.on = 0), sfx("lightsOut", [-0.8, 14, 9], 1), sfx("pledgebell", [10, -8, 9], 0.6), stageFade(0, 0.7), pledgeTop());
  // (down again, and off)
  if (C.t > 1 && !C.top && C.h <= 0 && INPUT.f < -0.3) ((P.climb = null), pledgeGripLet(), pledgeGunBack(), (P.idle = 0));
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
  worldWhen(t => t > 1.6 && worldReady("well"), () => { P.climb = null; pledgeGripLet(); pledgeGunBack(); worldJoin("well", { move: [PCAGE[0] - BODY.x, -BODY.y, PCAGE[1] - BODY.z], then: pledgeArrived }); }); // prettier-ignore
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
    hudLine("");
    hudTell("You have your gun. Under the floor things are still falling", 5);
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
  hudLine("Push the shutter up, and get out");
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
  if (PWELL.step === "open") return void hudLine("Get in the lift, and pull the chain");
  // it carries one: he goes first
  hudLine("Wait till Tamo is down, then take the lift");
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
  if (W.step === "his" && W.t > 11) W.step = "shut";
  if (W.step === "shut") ((L.shut.to = 0), (W.step = "gone"), (W.t = 0), sfx("pledgeshut", [11.7, 1, -14.8], 0.9));
  else if (W.step === "gone" && L.shut.up === 0) {
    if (!W.went) ((W.went = true), (W.t = 0), sfx("lift", [11.7, 0, -15.5], 0.9), p && ((p.hidden = true), delete SCENES.actors.tamo));
    if (W.t > 2.6) ((W.step = "open"), (W.went = false), (L.shut.to = 1), sfx("liftStop", [11.7, 0, -15.5], 0.8), sfx("pledgeshut", [11.7, 1, -14.8], 0.9), hudLine("Get in the lift, and pull the chain"));
  } else if (W.step === "open" && inside && W.pull) ((W.step = "ride"), (W.pull = false), (W.t = 0), (L.shut.to = 0), hudLine("Down to the store under the shop"), sfx("pledgeshut", [11.7, 1, -14.8], 0.9), worldNear("pledge", true));
  else if (W.step === "ride") {
    if (!inside && L.shut.up > 0.3) return void ((W.step = "open"), (L.shut.to = 1));
    if (L.shut.up === 0 && !L.v) ((L.v = 0.3), sfx("lift", [11.7, 0, -15.5], 1), (W.t = 0));
    if (L.v) L.v = Math.min(1.5, L.v + dt * 0.6);
    if (L.v && W.t > 1.6 && worldReady("pledge")) ((W.on = false), worldJoin("pledge", { move: PLEDGE_MOVE }));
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
    say: () => (PLEDGE.busy || PLEDGE.over || PLEDGE.climb || PLEDGE.stride ? "" : val(say)),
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
  const L = PLACE.L, P = PLEDGE, is = (...a) => a.includes(P.phase), hand = isFrom("tinker"), strong = isFrom("hauler"), gone = [0, 0, 0], off = () => vset(gone, 0, -30, 0); // prettier-ignore
  // the chain, at the gate
  // (close under it you may look level, up, or a little aside: it is still what you reach for)
  const ga = [0, 0, 0], gate = () => { const c = Math.cos(BODY.yaw), q = Math.sin(BODY.yaw), t = Math.tan(clamp(BODY.pitch, -1.2, 1.2)); return !P.hang && c > 0.55 && BODY.pitch > -0.45 && BODY.y < 1 && BODY.x > 2.5 && BODY.x < 4.4 && Math.abs(BODY.z - 9) < 0.95 ? vset(ga, BODY.x + c * 0.8, BODY.y + 1.62 + t * 0.8, BODY.z + q * 0.8) : vset(ga, 4.0, 2.1, 9.0); }; // prettier-ignore
  pledgeUse(gate, () => (P.hang || P.lift ? "" : is("quiet") && P.jam === "stuck" ? "Take hold of the chain" : is("dark") && P.t > 4 ? (PFLOW.v > 0.05 ? "Wait till the chain stands still" : "Climb up the chain") : ""), () => PFLOW.v < 0.05 && pledgeOut(), { near: 2.5 });
  const ahead = [0, 0, 0];
  pledgeUse(() => (P.hang ? vset(ahead, BODY.x + Math.cos(BODY.yaw) * 0.7, BODY.y + 1.6 + 0.7 * Math.tan(clamp(BODY.pitch, -1, 1)), BODY.z + Math.sin(BODY.yaw) * 0.7) : off()), () => (P.hang && !P.hang.on && !P.grab && P.hang.t > 1 && pledgeOverFloor() ? "Let go" : ""), pledgeDown, { near: 2.2 }); // prettier-ignore
  // what is stuck
  const e = [0, 0, 0], knot = () => (P.jam === "stuck" ? vset(e, L.knot.at[0], L.knot.at[1] - 0.55, L.knot.at[2]) : off()); // prettier-ignore
  pledgeUse(knot, () => (P.hang && P.hang.s < PHANG.knot + 0.35 ? "Pull the mirror loose" : ""), pledgeUnjam, { near: 3.2, secs: () => (hand || strong ? 1.8 : 3), keep: true, tick: (k, on) => { P.cock = 0.5 - 0.22 * k + (on ? 0.012 * Math.sin(P.t * 21) : 0); if (on && P.hang) P.hang.dip = 0.03 * Math.sin(P.t * 7); if (on && Math.random() < 0.25) fxSpark(L.knot.at[0], L.knot.at[1], L.knot.at[2], Math.random() - 0.5, 0.5, Math.random() - 0.5, 0.9, 0.5); } }); // prettier-ignore
  // your gun
  const g = [0, 0, 0], gun = () => { const m = pledgeGunM(); return P.took || m.hidden || P.jam === "stuck" ? off() : vset(g, m.at[0], m.at[1] - 1.45, m.at[2]); }; // prettier-ignore
  pledgeUse(gun, () => (is("quiet") && !P.hang ? "Take your gun" : ""), pledgeTake, { near: 2.2, touch: { at: gun, n: () => [Math.cos(BODY.yaw + 3.14), 0, Math.sin(BODY.yaw + 3.14)], form: "take", d: 0.7 } });
  // what else hangs there: only when you look at it
  for (const m of L.river) {
    if (!m.special || m.special === "gun") continue;
    const my = [0, 0, 0], where = () => (m.hidden || !m.special || m.s < 16.5 ? vset(my, 0, -30, 0) : vset(my, m.at[0], m.at[1] - 1.05, m.at[2])); // prettier-ignore
    pledgeUse(where, () => (is("quiet", "river") && !m.read && !P.hang ? "Look at it" : ""), () => pledgeRead(m), { near: 2 });
  }
  // the lift
  pledgeUse([-1.42, 1.2, 8.6], () => (is("quiet", "river", "dark") && !P.lift ? "Pull the chain" : ""), () => (is("river") && !P.said.raid && P.made ? pledgeRaid() : hudTell(is("dark") ? (P.t < 8 ? "It shakes, and stands still. Somebody is up there" : "The lift is dead. They pulled the fuses") : "Not without your gun", 3)), { near: 1.5 });
  // Sethe
  const s = [0, 0, 0];
  pledgeUse(() => { const f = pledgeFoe("sethe"); return f && !f.off && !f.knee ? vset(s, f.p.pos[0], f.p.neck.p[1], f.p.pos[2]) : off(); }, () => (is("dark") && P.came && !P.peace && !P.refused && !P.hang && !(P.grace > 0) ? (P.loud ? "Shout: stop, let's talk" : "Step out and talk") : ""), pledgeCall, { near: 9 }); // prettier-ignore
  // on the way up
  pledgeUse([19.1, PLEDGE_LV[2] + 0.8, 5.2], () => (is("run") && P.sethUp && !P.freed && !P.killed ? "Pull the rack off her arm" : ""), () => pledgeHelp("sethe"), { near: 2.4, secs: strong ? 0.9 : 2, tick: k => (L.trap.at[1] = PLEDGE_LV[2] + 0.02 + 0.22 * smooth(k)), hands: pledgeUnder([19.0, PLEDGE_LV[2] + 0.66, 5.4], () => L.trap.at[1] + 0.63) });
  pledgeUse([1.0, PLEDGE_LV[3] + 0.8, 11.3], () => (is("run") && pledgeWith() && !P.pinned ? "Lift the rack off Tamo" : ""), () => pledgeHelp("tamo"), { near: 2.4, secs: () => (strong || P.lends ? 0.9 : 2), tick: k => (L.pin.at[1] = PLEDGE_LV[3] + 0.2 + 0.3 * smooth(k)), hands: pledgeUnder([0.95, PLEDGE_LV[3] + 0.62, 11.3], () => L.pin.at[1] + 0.42) });
  pledgeUse([-1.5, PLEDGE_LV[3] + 1.4, 9], () => (is("run") ? "Climb the ladder" : ""), pledgeLeave, { near: 2 });
}

// ---------- every tick ----------
function pledgeTick(dt) {
  const P = PLEDGE;
  if (!P.phase) return;
  P.t += dt;
  if (FIGHT.down > 4 && P.phase === "run") return void fightAgain(); // (nobody leaves you lying in there: pledgeAgain)
  // (their bodies are made a little a frame while you climb)
  if (!P.made && FIGHT.place === PLACE && !P.lift) {
    P.work ||= pledgeMake();
    const t0 = performance.now();
    do if (P.work.next().done) P.made = true;
    while (!P.made && performance.now() - t0 < 1.8);
  }
  if (P.busy && (STAGE.act !== P.busy.act || FIGHT.down)) P.busy.end(); // (something else took its place)
  // (back from a save or a fall: it is still yours)
  if (P.took && FIGHT.place === PLACE && GUN.have && !GUN.have.includes("tack")) pledgeLend();
  pledgeArriveTick(dt);
  pledgeFlow(dt);
  pledgeKnotTick(dt);
  pledgeGunTick(dt);
  pledgeHangTick(dt);
  pledgeStrideTick(dt);
  pledgeClimbTick(dt);
  pledgeArmsLit();
  pledgeWalkers(dt);
  if (P.phase === "dark") pledgeDark(dt);
  pledgeCutTick(dt);
  pledgeTorches(dt);
  if (P.phase === "run") {
    if (!P.sethUp) pledgeSetheUp();
    pledgeFalls(dt);
    pledgeShoveTick(dt);
    // (behind you and out of your sight: she took her own way)
    const f = P.freed && pledgeFoe("sethe");
    if (f && !f.p.hidden && f.climb && pledgeWhere(f.p.x, f.p.base, f.p.z) < P.best - 6 && !pledgeSeen(f)) pledgeGone();
    if (P.climb && P.pinned && !P.after && pledgeWith()) ((P.after = true), personWalk(pledgeMan(), [[1.3, 9.3], [0.3, 9]], 1.3, Math.PI));
  }
  pledgeFellTick();
}
// down in there: up again where that part began
function pledgeAgain() {
  const P = PLEDGE;
  FIGHT.down = 0;
  FIGHT.hp = FIGHT.max;
  FIGHT.mercy = 2;
  PACES.slow = 0;
  pledgeDown();
  if (P.climb) pledgeGripLet();
  Object.assign(P, { climb: null, stride: null, meet: null, idle: 0 });
  stageFade(0, 0.01), (STAGE.fade = 0), stageFade(1, 1);
  if (P.phase === "run") {
    const q = pledgeSpot(pledgeFirm(P.best + 0.3));
    return void bodyPlace(q[0], q[2], q[3], q[1]);
  }
  if (P.phase !== "dark") return;
  for (const f of P.foes) (pledgeOff(f), Object.assign(f, { knee: false, come: 0, cutting: false, climbing: false, after: false, climb: null }), Object.assign(f.p, { crouchWant: 0, leanWant: 0, base: 0 }));
  FOES.list = [...new Set([...FOES.list, ...P.foes])];
  for (const s of FOES.shots) s.on = false;
  Object.assign(P, { came: false, peace: false, refused: false, dealt: false, loud: false, way: "", alone: 0, raidT: 23, t: 7, cut: 0, cutHard: false, groan: 0, leave: false, spy: 0, spied: false, grab: null, deal: "", grace: 0, said: { raid: true } });
  bodyPlace(2.6, 6.6, 1.0, 0);
  pledgeNight();
}

// ---------- how it sounds ----------
Object.assign(SFX, {
  pledgecut: k => (k.nz(1.2, 3600, 2600, 0.16, "bandpass", 1.2, 0, 0.08), k.tone("sawtooth", 96, 104, 1.2, 0.05, 0, 0.1, 1400)),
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
  const P = PLEDGE, L = PLACE.L, gate = [4.0, 2.1, 9]; // prettier-ignore
  if (P.lift) return null;
  if (P.phase === "quiet") {
    if (P.jam === "stuck") return P.hang ? [L.knot.at[0], L.knot.at[1] - 0.6, L.knot.at[2]] : gate;
    const m = pledgeGunM();
    return m.hidden ? null : [m.at[0], m.at[1] - 1.45, m.at[2]];
  }
  if (P.phase === "river") return [-1.0, 1.3, 9];
  if (P.phase === "dark") return P.hang ? [18.0, PLEDGE_LV[2] + 1.4, 9] : P.meet ? null : gate;
  if (P.phase === "run") return P.best > PLEDGE_UPS[11] - 3 ? [-1.4, PLEDGE_LV[3] + 1.4, 9] : pledgeSpot(Math.min(P.best + 7, PLEDGE_UPS[PLEDGE_UPS.length - 1])).slice(0, 3).map((v, i) => (i === 1 ? v + 1.1 : v));
  return null;
}
PARTS.push(["The Deep Pledge, under the pawnshop", "pledge", "WASD walk · mouse look · E use · F keep it · C crouch · mouse fight"]);
BEDS.pledge = { tones: [65.4, 98, 146.8], air: 1.2, dark: 200, people: 0, loud: 1 };

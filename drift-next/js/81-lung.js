// ===== lung: the Old Wind, the ship that still breathes (chapter F). Her rooms: content/grand/lung.js =====
// One breath is twenty seconds: in (everything goes west, to the warm end), still, out (everything is thrown back east), still.
// w is the wind now: -1 in .. 0 .. 1 out. It reaches the east end of the hall later than the west end; so do the lamps that live on it.
const LUNG = {
  on: false, t: 0, n: 0, mode: "breath", // mode: "breath" | "still" (the heart is out, or it holds) | "pull" (the last breath)
  pull: 0, k: 0, hold: null, holdT: 0, told: {}, back: 0, dmg: 0, cloth: 0, G: null, said: 0, live: {},
}; // prettier-ignore
const LUNG_IN = 6.5, LUNG_REST = 9.5, LUNG_OUT = 16, LUNG_ALL = 20; // in until 6.5, still until 9.5, out until 16, still until 20
const lungIs = () => typeof PLACE !== "undefined" && !!PLACE && PLACE.id === "lung";
const lungEnv = a => (a <= 0 || a >= LUNG_IN ? 0 : smooth(clamp(a / 0.9, 0, 1)) * smooth(clamp((LUNG_IN - a) / 0.9, 0, 1)));
// the wind of the breath at moment t of it
function lungWave(t) {
  t = ((t % LUNG_ALL) + LUNG_ALL) % LUNG_ALL;
  return t < LUNG_IN ? -lungEnv(t) : t > LUNG_REST ? lungEnv(t - LUNG_REST) : 0;
}
// how full the warm one is
function lungFull(t) {
  t = ((t % LUNG_ALL) + LUNG_ALL) % LUNG_ALL;
  return t < LUNG_IN ? smooth(t / LUNG_IN) : t < LUNG_REST ? 1 : t < LUNG_OUT ? 1 - smooth((t - LUNG_REST) / LUNG_IN) : 0;
}
const lungLate = x => clamp((x - 40) / 80, 0, 1.3) * 0.9;
// the wind at x, for whoever asks: people, music, rags. 0 when you aren't there
function lungWind(x = BODY.x) {
  if (!lungIs()) return 0;
  if (LUNG.mode === "still") return 0;
  if (LUNG.mode === "pull") return LUNG.pull;
  return lungWave(LUNG.t - lungLate(x));
}
// how much of it gets into each room
const LUNG_IN_ROOM = { hall: 1, mouth: 0.8, throat: 0.8, stair: 0.2, pipes: 0.55, camp: 0.22, shaft: 0.3, valve: 0.5, home: 0.12, garden: 0.1, wash: 0, car: 0 };
const lungRoomK = r => (r ? (LUNG_IN_ROOM[r.name] ?? 0) : 0);
const lungL = () => PLACE.L;

// ---------- what it does to everything you see ----------
function lungHang(m, a) {
  const M = (m.mat ||= matMove(m.x0, m.y0, 0)), s = Math.sin(a), c = Math.cos(a); // prettier-ignore
  M[0] = c, M[1] = s, M[4] = -s, M[5] = c; // prettier-ignore
}
function lungShow(dt) {
  const L = lungL(), T = LUNG.t, pull = LUNG.mode === "pull", still = LUNG.mode === "still", now = lungClock(); // prettier-ignore
  // the two lungs
  const k = still ? LUNG.k : pull ? LUNG.k : lungFull(T);
  LUNG.k = k;
  L.warm.gone || L.warm.set(k), L.cold.gone || L.cold.set(1 - k);
  const w = lungWind(48), wc = lungWind(112); // prettier-ignore
  L.warm.gone || L.warm.leaves.forEach((m, i) => lungLeaf(m, L.warm.front + 0.12, L.warm.y + [-1.05, -0.35, 0.35, 1.05][i], -Math.max(0, -w) * 1.15 + 0.1 * Math.sin(now * 9 + i) * Math.abs(w)));
  L.cold.gone || L.cold.leaves.forEach((m, i) => lungLeaf(m, L.cold.front - 0.12, L.cold.y + [-1.05, -0.35, 0.35, 1.05][i], Math.max(0, wc) * 1.15 + 0.1 * Math.sin(now * 8 + i) * Math.abs(wc)));
  // its light: brighter as the skins are drawn thin
  const dead = LUNG.dark || 0, g = LUNG.roll ? lerp(0.85, 0.3, dead) : (0.16 + 0.84 * k * k) * (1 - dead) + (LUNG.s.open ? 0.14 * dead : 0); // prettier-ignore
  L.glow.on = g, (L.glow2.on = g * 0.9), (L.glow3.on = g * 0.8), (L.valveLight.on = (0.2 + 0.8 * k) * (1 - dead));
  // lamps on their wind wheels
  for (const b of L.breath) {
    const v = still || (dead > 0.98 && !pull) ? 0 : Math.abs(pull ? LUNG.pull * (0.6 + 0.4 * hash(b.l.at[0])) : lungWave(T - b.late * 0.9)), to = (b.base * (1 - dead) + v * b.amp + (dead && LUNG.s.open && !pull ? 0.2 : 0)) * (LUNG.black ? 0 : 1); // prettier-ignore
    b.now = b.now === undefined ? to : b.now + (to - b.now) * (1 - Math.exp(-dt * (to > b.now ? 5 : 1.6)));
    b.l.on = b.now;
  }
  // the last breath: every wheel on her turns once more, and it's bright with what comes in from outside
  const small = LUNG.s.how === "took" && LUNG.dark > 0.92; // (a hand lamp on the floor of the valve house)
  L.hand.at[1] = small ? 0 : -20, (L.handLamp.on += ((small ? 1 : 0) - L.handLamp.on) * Math.min(1, dt * 4));
  const tear = LUNG.s.run && L.cold.gone, film = LUNG.s.open && !L.cold.gone; // prettier-ignore
  L.sky.on += ((tear ? 1 : 0) - L.sky.on) * Math.min(1, dt * 2.2);
  L.tearLamp.on += ((film && !tear ? 0.6 : 0) - L.tearLamp.on) * Math.min(1, dt * 3);
  if (tear) L.hall.haze = Math.max(0.0008, L.hall.haze - dt * 0.0016); // (the air goes first)
  L.stayLamp.on = film && !tear ? 1 : 0;
  // rags, strips, washing: a hanging thing in the wind
  for (const m of L.strips) {
    const r = m.room, W = lungWind(m.x0) * Math.min(1, lungRoomK(r) * (m.washing ? 5.5 : 1.7)), to = clamp(W * (m.washing ? 0.95 : 1.25), -1.4, 1.4); // prettier-ignore
    m.hv += ((to - m.hang) * 22 - m.hv * 3.4) * dt, (m.hang += m.hv * dt);
    if (r.seen && !r.seen.on && m.mat) continue;
    lungHang(m, m.hang + Math.abs(W) * 0.09 * Math.sin(now * 13 + (m.seed || 0)) + 0.012 * Math.sin(now * 1.1 + (m.seed || 0)));
  }
  for (const m of L.plants) { const W = lungWind(20); (m.lean = (m.lean || 0) + (W * 0.3 - (m.lean || 0)) * Math.min(1, dt * 2.6)), ((m.mat ||= matMove(...m.at))[4] = m.lean + 0.015 * Math.sin(now * 2 + m.at[2])); } // prettier-ignore
  for (const q of L.wheels || []) { const W = LUNG.dark > 0.9 ? 0 : lungWind(q.at[0]); q.v = (q.v || 0) + (W * 26 - (q.v || 0)) * Math.min(1, dt * 1.6); q.r = (q.r || 0) + q.v * dt; lungSpin(q); } // prettier-ignore
  lungDust(dt), lungEmbers(dt);
}
const lungClock = () => LUNG.clock;
const lungLeaf = (m, x, y, a) => { const M = (m.mat ||= matMove(x, y, 0)), s = Math.sin(a), c = Math.cos(a); (M[0] = c), (M[1] = s), (M[4] = -s), (M[5] = c), (M[12] = m.at[0] = x), (M[13] = y); }; // prettier-ignore
const lungSpin = q => { const M = (q.mat ||= matMove(...q.at)), s = Math.sin(q.r), c = Math.cos(q.r); q.flat ? ((M[5] = c), (M[6] = s), (M[9] = -s), (M[10] = c)) : ((M[0] = c), (M[1] = s), (M[4] = -s), (M[5] = c)); }; // prettier-ignore
// threads and flakes near you: they lie, they fly, they lie somewhere else
function lungDust(dt) {
  const L = lungL(), w = lungWind(), room = roomAt(BODY.x, BODY.y + 1, BODY.z), K = lungRoomK(room), W = w * 11 * K, live = Math.abs(W) > 1.2; // prettier-ignore
  for (const d of L.dust) {
    if (!d.live) {
      if (!live || Math.random() > dt * 3.4 * Math.abs(w)) continue;
      const e = USE_CAM.eye, far = room && room.name === "hall" ? 1 : 0.3; // prettier-ignore
      Object.assign(d, { live: true, x: e[0] - Math.sign(W) * (2 + 11 * Math.random()) * (0.4 + far), y: e[1] + (Math.random() - 0.45) * 4.4 * far - 0.1, z: e[2] + (Math.random() - 0.5) * 11 * far, t: 0, v: 0.5 * W, long: 1.4 + Math.random() * 1.6 });
      d.m.room = room, (d.m.hidden = false);
    }
    d.t += dt, (d.v += (W * (0.7 + 0.5 * d.k) - d.v) * Math.min(1, dt * 1.7)), (d.x += d.v * dt), (d.y += (Math.sin(d.t * 5 + d.k * 9) * 0.5 - (1 - Math.min(1, Math.abs(w) * 1.5)) * 0.9) * dt), (d.z += Math.cos(d.t * 3.1 + d.k * 20) * 0.5 * dt);
    const E = USE_CAM.eye, by = Math.max(Math.abs(d.x - E[0]) * 0.6, Math.abs(d.y - E[1]), Math.abs(d.z - E[2])); // (a flake in your eye is a white picture)
    if (d.t > d.long || Math.abs(d.v) < 0.25 || by < 0.4) { d.live = false; d.m.hidden = true; continue; } // prettier-ignore
    const M = d.m.mat, a = Math.sin(d.t * 7 + d.k * 30) * 0.5, s = 1 + Math.abs(d.v) * 0.16, q = Math.min(1, d.t * 5, (d.long - d.t) * 5); // prettier-ignore
    (M[0] = Math.cos(a) * s * q), (M[1] = Math.sin(a) * q), (M[4] = -Math.sin(a) * q), (M[5] = Math.cos(a) * q), (M[10] = q), (M[12] = d.m.at[0] = d.x), (M[13] = d.m.at[1] = d.y), (M[14] = d.m.at[2] = d.z);
  }
}
// what the warm one spits when it breathes out: glowing flakes, carried down the hall
function lungEmbers(dt) {
  const L = lungL(), w = lungWind(50); // prettier-ignore
  if (LUNG.dark > 0.5 || !L.hall.seen || !L.hall.seen.on || w < 0.35 || LUNG.mode !== "breath") return;
  LUNG.emb = (LUNG.emb || 0) + dt * 26 * w;
  while (LUNG.emb > 1) { LUNG.emb--; const a = Math.random() * 6.283, r = 1.6 * Math.random(); fxSpark(L.warm.front + 0.4, 3 + Math.cos(a) * r, Math.sin(a) * r, 12 * w, 2.2, 0, 5, 1.7); } // prettier-ignore
}

// ---------- small tools ----------
const lungWho = id => PEOPLE.find(p => p.id === "lung" + id && p.head);
const lungFact = (k, v = true) => factSet("lung." + k, v);
const lungIn = (x0, z0, x1, z1, y = null) => BODY.x > x0 && BODY.x < x1 && BODY.z > z0 && BODY.z < z1 && (y === null || Math.abs(BODY.y - y) < 0.7);
const lungOnce = k => (LUNG.s.told[k] ? false : (LUNG.s.told[k] = true));
const lungToll = key => typeof tollSay === "function" && callSafe("lung toll", () => tollSay(key));
const lungRing = (text, secs) => typeof ringSay === "function" && ringSay(text, secs);
const lungCells = n => ((QUEST.cells = Math.max(0, (QUEST.cells || 0) + n)), (QUEST.showCells = 4));
// how it blows: "in", "out", or nothing (still); still is when the valve can be worked on
const lungStill = () => LUNG.mode !== "breath" || (Math.abs(lungWind()) < 0.12 && !(LUNG.t > 5 && LUNG.t < LUNG_IN + 0.4));
// put your hands to something. more: secs: how long E is held for it (0: a press), loud, near, touch, only: () => it goes on only while this is true, off: what
// is said when it doesn't, hands: () => [where the left one is, where the right one is], tick(k), over(done): however it ends, roam: how far you may go with it, from: k it goes on from
function lungUse(at, say, go, more = {}) {
  const u = {
    near: 1.9, ...more, at,
    say: () => (LUNG.busy || LUNG.first || LUNG.tear ? "" : val(say)),
    go: () => (val(more.secs) ? lungHaul(val(say), at, go, more) : go()),
  }; // prettier-ignore
  PLACE.uses.push(u);
  return u;
}
// your two hands on something (each a point or a function), or off it
const lungHands = (a, b, n = [-1, 0, 0], form = "hook") => { LUNG.hands = true; handTouch(-1, { at: a, n, form }, 0.22), handTouch(1, { at: b, n, form }, 0.26); }; // prettier-ignore
const lungLet = () => { if (LUNG.hands) (handFree(-1), handFree(1)); LUNG.hands = false; }; // prettier-ignore
function lungHaul(say, at, go, more) {
  const secs = val(more.secs), p = [...val(at)], x = BODY.x, z = BODY.z, B = (LUNG.busy = { t: 0, idle: 0 }), h = more.hands && more.hands(); // prettier-ignore
  if (h) lungHands(h[0], h[1], h[2], h[3]);
  sfx("rattle", p, 0.6);
  const stop = done => { if (LUNG.busy !== B) return; LUNG.busy = null; LUNG.leanTo = 0; if (h) lungLet(); if (STAGE.act === a) stageActStop(); if (more.over) more.over(done); }; // prettier-ignore
  const a = stageAct({ say, secs, done: k => (stop(!!k), k && go()), tick: (k, on) => {
    const dt = LUNG.dt || 1 / 60, may = !more.only || more.only(); // prettier-ignore
    B.idle = on ? 0 : B.idle + dt;
    if (on && !may) ((a.k = Math.max(0, a.k - (1.3 * dt) / secs)), B.told || ((B.told = true), more.off && hudTell(more.off, 3)));
    LUNG.leanTo = on && more.lean ? more.lean : 0;
    if (more.tick) more.tick(a.k, on && may);
    const n = Math.floor((B.t += dt) / 0.7);
    if (on && n !== B.n) ((B.n = n), sfx("rattle", p, may ? 0.4 : 0.15), more.loud && noiseMake(p[0], p[2], more.loud, 0.4));
    if (B.idle > 0.45 || len2(BODY.x - x, BODY.z - z) > (more.roam || 0.9) || FIGHT.down) stop(false);
  } }); // prettier-ignore
  a.up = true, (a.k = val(more.from) || 0); // (the press that began it counts)
}
// talk with somebody of the warm end
const lungTalkTo = (id, when, tree, near = 2.3) => {
  const at = [0, 0, 0];
  lungUse(() => { const p = lungWho(id); return p && !p.hidden ? vset(at, p.pos[0], p.neck.p[1], p.pos[2]) : vset(at, 0, -9, 0); }, () => (!lungWho(id) || lungWho(id).hidden ? "" : LUNG.away ? lungOnwaySay(id) : when() ? "Talk" : ""), () => (LUNG.away ? lungOnway(id) : talkOpen(lungWho(id), tree())), { near, name: () => (lungWho(id) || {}).name });
}; // prettier-ignore
// a talk with more than one: a part with `by` is said by that one, and your eyes go there
function lungTree(tree) {
  const first = TALK.person;
  for (const n of Object.values(tree.nodes)) {
    const run = n.run; // prettier-ignore
    n.run = () => {
      const p = n.by ? lungWho(n.by) : null;
      if (p && TALK.person !== p) ((TALK.person = p), bodyGaze(p.head, 1.4, 0, -0.1, 2.4));
      if (run) run();
    };
  }
  return tree;
}
function lungFree(p) {
  delete SCENES.actors[p.id];
  for (const i of [0, 1]) p.sitting || armRest(p, i, 0.4);
  personLook(p, null);
}
function lungPut(p, x, z, yaw, y = 0) {
  delete SCENES.actors[p.id];
  Object.assign(p, { hidden: false, sitting: false, sit: 0, seat: null, leanWant: 0, dropWant: 0, crouchWant: 0, path: null });
  for (const i of [0, 1]) armRest(p, i, 0.3);
  p.base = y;
  personPlace(p, x, z, yaw);
}
const lungSend = (p, way, pace, yaw) => (lungFree(p), p.sitting && personStand(p), personWalk(p, way, pace, yaw));

// ---------- the wind on you ----------
const LUNG_NIL = [0, 0], LUNG_D = v3(), LUNG_O = v3(); // prettier-ignore
// how much of it reaches (x, y, z): less behind something. s: which way it blows
function lungLee(x, y, z, s) {
  vset(LUNG_O, x, y, z), vset(LUNG_D, -s, 0, 0);
  const d = stillRay(LUNG_O, LUNG_D, 3.5);
  return d >= 3.45 ? 1 : lerp(0.06, 0.4, clamp((d - 0.4) / 3, 0, 1));
}
function lungPush(dt) {
  const b = BODY, S = LUNG.s, L = lungL(); // prettier-ignore
  LUNG.force = 0;
  if (!S || b.pose || TALK.on || FIGHT.down || (ACT && ACT.touch.bar)) return;
  if (LUNG.first && LUNG.first.held) return void (LUNG.force = Math.abs(lungWind()));
  if (LUNG.aboard || LUNG.busy) return; // (your hands have hold of something)
  if (S.run && LUNG.mode === "pull" && b.x < 40.4) return lungOut(dt);
  const r = roomAt(b.x, b.y + 1, b.z), K = lungRoomK(r) * (LUNG.mode === "pull" && r && r.name !== "hall" ? 0.62 : 1), w = lungWind(), a = Math.abs(w); // prettier-ignore
  // the shaft: the breath going out goes straight up it, and takes whoever has left the ground
  if (r && r.name === "shaft" && LUNG.mode === "breath" && w > 0.25 && !b.ground && b.z > 11.9) {
    LUNG.force = w;
    b.vy += (14 + clamp((b.y > 6.1 ? 0.4 - (b.y - 6.1) * 1.8 : 5.4 * w) - b.vy, -4, 4) * 4.5) * dt;
    return;
  }
  if (a < 0.05 || !K) return;
  // (where the man lies the wall stands out, and the pull goes by over your back)
  const s = Math.sign(w), W = 11 * K * a, along = b.vx * s, lee = lungLee(b.x, b.y + lerp(1.2, 0.5, b.low), b.z, s) * (S.run && S.hang && !S.freed && b.y < 2.4 && b.x > 92.5 && b.x < 99 ? 0.35 : 1), e = lee * lerp(1, 0.5, b.low); // prettier-ignore
  LUNG.force = a * K * e;
  if (LUNG.force > 0.15) b.stuck = 0; // (slow because of the wind is not stuck at a corner)
  if (b.ground) b.vx += s * 15 * a * K * e * clamp((W - along) / 3, 0, 1) * dt;
  else {
    b.vx += s * Math.min(16, 2.2 * Math.max(0, W - along)) * lerp(0.3, 1, lee) * dt;
    b.vy += 5.5 * a * K * lerp(0.3, 1, lee) * dt;
  }
  // by the torn wall it pulls you out sideways too
  if (LUNG.mode === "pull" && r && r.name === "hall" && b.x > 98) b.vz += 7 * a * e * dt;
  if (LUNG.first) b.vx = clamp(b.vx, -6.4, 6.4); // (you scrabble at the deck)
  if (LUNG.force > 0.45) MOVE.okT = 0; // (where it takes hold of you is no place to be put back on)
}
// ---------- holding on ----------
function lungGrab(b) {
  LUNG.hold = b;
  LUNG.holdT = 0;
  if (lungOnce("hold")) hudTell("You hold on. Walk or leap to let go", 3.4);
}
function lungHoldTick(dt) {
  const h = LUNG.hold;
  if (!h) return;
  LUNG.holdT += dt;
  BODY.vx = BODY.vz = 0;
  const wish = Math.abs(INPUT.f) + Math.abs(INPUT.s) > 0.3 || KEYS.Space;
  LUNG.wish = wish ? (LUNG.wish || 0) + dt : 0;
  if ((LUNG.holdT > 0.35 && LUNG.wish > 0.16) || !ACT || FIGHT.down || BODY.pose) {
    LUNG.hold = null;
    LUNG.held = -1;
    if (ACT && ACT.touch.bar) useStop();
  }
}

// ---------- what flies: the clap doors, drums, plates ----------
function lungFlaps(dt) {
  const L = lungL();
  for (const [i, f] of L.flaps.entries()) {
    const w = lungWind(f.x), held = LUNG.held === i, sticks = i === 1 && LUNG.s.with && LUNG.s.run && !LUNG.s.passed, to = held ? 1.5 : sticks ? 0.2 + 0.1 * Math.abs(w) : w < 0 ? f.most * clamp(-w * 1.6, 0, 1) : 0, was = f.a; // prettier-ignore
    f.v += ((to - f.a) * (w < -0.1 || held ? 26 : 16) - f.v * (to > 0 ? 5 : 1.6)) * dt;
    f.a += f.v * dt;
    if (f.a < 0) {
      if (f.v < -0.7) (sfx("lungClap", [f.x, 1.2, 0], clamp(-f.v / 3, 0.3, 1)), Math.abs(BODY.x - f.x) < 9 && stageShake(0.12, 0.3), noiseMake(f.x, 0, 10, 0.2));
      f.a = 0;
      f.v = Math.max(0, -f.v * 0.18);
    }
    f.a = Math.min(f.a, held ? 1.5 : f.most + 0.12) + (w > 0.3 ? Math.random() * 0.006 : 0);
    const M = f.m.mat, s = Math.sin(-f.a), c = Math.cos(f.a); // prettier-ignore
    (M[0] = c), (M[1] = s), (M[4] = -s), (M[5] = c);
    // it comes down on whoever stands under it
    if (was > 0.72 && f.a <= 0.72 && f.v < -0.4 && Math.abs(BODY.x - f.x) < 0.55 && Math.abs(BODY.z) < 1.1 && !BODY.pose) (fightHurt(1, [f.x + (BODY.x > f.x ? -1 : 1), 1.2, 0]), moveShove(BODY.x > f.x ? 3.4 : -3.4, 1.8, 0), sfx("bodyFall", null, 0.8), lungOnce("clap") && hudTell("It shuts when the breath ends", 3));
    f.stop && f.stop(f.a < 0.72);
  }
}
function lungLooseTick(dt) {
  const L = lungL(), S = LUNG.s; // prettier-ignore
  for (const q of L.loose) {
    const drum = q.k === "drum", w = lungWind(q.x), M = q.m.mat; // prettier-ignore
    if (q.gone) continue;
    if (drum) {
      q.v += (Math.abs(w) > 0.3 ? (w * 6.4 - q.v) * 0.75 : -q.v * 0.5) * dt;
      q.x += q.v * dt;
      if (q.x < 91.3 || q.x > 103.2) (Math.abs(q.v) > 1 && sfx("lungDrum", [q.x, 0.4, q.z], clamp(Math.abs(q.v) / 6, 0.2, 1)), (q.x = clamp(q.x, 91.3, 103.2)), (q.v *= -0.25));
      for (const o of L.loose) if (o !== q && o.k === "drum" && Math.abs(o.x - q.x) < 0.8 && (q.v - o.v) * (o.x - q.x) > 0) { const v = q.v, hit = Math.abs(q.v - o.v); (q.v = o.v * 0.7), (o.v = v * 0.7); if (hit > 1) lungSfx("lungDrum", [q.x, 0.4, q.z], 0.5, 0.2); } // prettier-ignore
      q.a -= (q.v / 0.38) * dt;
      const s = Math.sin(q.a), c = Math.cos(q.a); (M[0] = c), (M[1] = s), (M[4] = -s), (M[5] = c), (M[12] = q.m.at[0] = q.x), (M[13] = 0.38); // prettier-ignore
      if (Math.abs(q.v) > 2.2 && (q.hum = (q.hum || 0) - dt) < 0) ((q.hum = 0.5), sfx("lungRoll", [q.x, 0.4, q.z], clamp(Math.abs(q.v) / 6, 0.3, 1)));
      if (Math.abs(q.v) > 2.2 && Math.abs(BODY.x - q.x) < 0.62 && Math.abs(BODY.z - q.z) < 0.7 && BODY.y < 0.62 && fightHurt(1, [q.x, 0.5, q.z])) (moveShove(q.v * 0.9, 2, 0), (q.v *= 0.4));
    } else if (!q.tied) {
      // a plate on edge, end over end along the south walk; past its end it is gone
      q.v += (Math.abs(w) > 0.25 ? (w * 9 - q.v) * 1.1 : -q.v * 0.4) * dt;
      q.v = Math.min(q.v, 0), (q.x += q.v * dt), (q.a += q.v * 1.1 * dt);
      const s = Math.sin(q.a), c = Math.cos(q.a), y = 0.12 + 0.62 * Math.abs(s) * (Math.abs(q.v) > 0.5 ? 1 : 0.2) - (q.x < 63.6 ? (q.fall = (q.fall || 0) + dt * 5) ** 2 * 0.3 : 0); // prettier-ignore
      (M[0] = c), (M[1] = s), (M[4] = -s), (M[5] = c), (M[12] = q.m.at[0] = q.x), (M[13] = y), (M[14] = q.z);
      if (y < -9) ((q.gone = true), (q.m.hidden = true));
      if ((q.hum = (q.hum || 0) - dt) < 0 && q.v < -2) ((q.hum = 0.28), sfx("lungClap", [q.x, 0.5, q.z], 0.4));
      if (q.v < -2.5) {
        for (const f of FOES.list) if (!f.dead && !f.off && Math.abs(f.p.x - q.x) < 0.8 && Math.abs(f.p.z - q.z) < 0.95) lungBlown(f, -1, 1.2);
        if (Math.abs(BODY.x - q.x) < 0.7 && Math.abs(BODY.z - q.z) < 0.8 && BODY.y < 0.9 && BODY.y > -0.3) fightHurt(1, [q.x, 0.6, q.z]) && moveShove(-3, 2, 0);
      }
    }
  }
}
// ---------- the sail car ----------
function lungSail(dt) {
  const L = lungL(), S = LUNG.s, m = L.sail, aboard = Math.abs(BODY.x - m.at[0]) < 0.95 && Math.abs(BODY.z - 9.65) < 0.9 && Math.abs(BODY.y - LUNG_G) < 0.5; // prettier-ignore
  const w = lungWind(m.at[0]), down = S.sail, M = L.cloth.mat; // prettier-ignore
  LUNG.furl = clamp((LUNG.furl || 0) + (down ? dt : -dt) * 1.6, 0, 1);
  LUNG.aboard = aboard; // (between its posts the wind has no hold of you)
  LUNG.ride = aboard && down && m.at[0] > 44.7;
  const v0 = LUNG.sv || 0;
  if (LUNG.ride && w < -0.1) LUNG.sv = v0 + (w * 5.2 - v0) * dt * 0.9;
  else LUNG.sv = v0 - v0 * Math.min(1, dt * 1.6);
  if (LUNG.ride || Math.abs(LUNG.sv) > 0.02) {
    const x = clamp(m.at[0] + LUNG.sv * dt, 44.58, 60), dx = x - m.at[0]; // prettier-ignore
    m.at[0] = x;
    if (aboard && !BODY.pose) ((BODY.x += dx), (BODY.vx *= Math.exp(-6 * dt)));
    if ((LUNG.wheelT = (LUNG.wheelT || 0) - Math.abs(dx)) < 0) ((LUNG.wheelT = 0.9), sfx("lungRoll", m.at, 0.4));
    if (x <= 44.6 && v0 < -0.3) ((LUNG.sv = 0), sfx("lungClap", m.at, 0.8), stageShake(0.35, 0.4), (S.crossed = true));
  }
  // the cloth: rolled up, or down and full of wind
  const full = clamp(-w, -0.35, 1) * LUNG.furl, k = lerp(0.1, 1, smooth(LUNG.furl)); // prettier-ignore
  (M[0] = 1 + Math.abs(full) * 5), (M[5] = k), (M[4] = full * 0.12 + 0.02 * Math.sin(LUNG.clock * 5) * LUNG.furl), (M[12] = L.cloth.at[0] = m.at[0]);
}

// ---------- the strippers: five who cut what holds her together, and sell it ----------
const LUNG_FOES = [
  { id: "mardu", kind: "trooper", name: "Mardu", x: 81.6, z: -9.5, yaw: 0, way: [[81.6, -9.5, 0, 14], [76, -9.5, Math.PI / 2, 5]] },
  { id: "cut1", kind: "watchman", name: "Stripper", x: 73.4, z: -9.9, yaw: 0, way: [[73.2, -10.2, 0, 6], [79, -9.4, Math.PI / 2, 5]] },
  { id: "cut2", kind: "sprayer", name: "Stripper", x: 79.6, z: 9.6, yaw: -Math.PI / 2, way: [[79.6, 9.6, -Math.PI / 2, 7], [74.4, 9.5, -Math.PI / 2, 5]] },
  { id: "cut3", kind: "hauler", name: "Stripper", x: 72, z: 9.4, yaw: Math.PI, way: [[72, 9.4, Math.PI, 8], [78, 13.4, Math.PI / 2, 7]] },
  { id: "cut4", kind: "watchman", name: "Stripper", x: 66.6, z: 9.4, yaw: 0, way: [[66.6, 9.4, 0, 6], [69.6, 9, -Math.PI / 2, 5]] },
]; // prettier-ignore
const lungFoe = id => LUNG.foes.find(f => f.post.id === id);
function* lungMake() {
  const n = {};
  for (const d of LUNG_FOES) {
    const i = (n[d.kind] = (n[d.kind] ?? -1) + 1), p = yield* personSteps(foeWho(d, i)), f = foeMake(d, i, p); // prettier-ignore
    f.post = d;
    if (LUNG.s.gone.includes(d.id) || LUNG.s.end) foeAway(f);
    LUNG.foes.push(f);
    yield;
  }
}
// do they mind you? Not before somebody has asked whose you are; and in the wind they look at their boots
function lungNotice(f, d) {
  const S = LUNG.s;
  if (S.strip === "paid" || S.strip === "warned" || S.strip === "count") return 0;
  if (S.strip === "fight") return Math.abs(lungWind(f.p.x)) > 0.5 ? 0.35 : 1;
  if (f.see && d < 13 && BODY.y < 1 && !TALK.on && (LUNG.seenT = (LUNG.seenT || 0) + lungDt()) > 0.8 && Math.abs(lungWind()) < 0.35) lungHail(f);
  return 0;
}
const lungDt = () => 1 / 60;
function lungHail(f) {
  if (LUNG.s.strip || TALK.on || LUNG.first) return;
  LUNG.s.strip = "asked";
  f.state = "idle";
  talkOpen(f.p, lungStripTalk(), () => LUNG.s.strip === "asked" && lungFight());
}
function lungFight() {
  LUNG.s.strip = "fight";
  lungFact("strip", "fight");
  score("fight");
  for (const f of LUNG.foes) if (!f.dead && !f.off && len2(f.p.x - BODY.x, f.p.z - BODY.z) < 14) foeWake(f, false);
}
function lungStripTalk() {
  const from = x => ({ need: () => isFrom(x), tag: { hauler: "Hauler", guard: "Guard", thief: "Thief", tinker: "Tinker" }[x] }), peace = how => () => ((LUNG.s.strip = how), lungFact("strip", how), LUNG.foes.forEach(f => f.dead || Object.assign(f, { awake: false, seen: 0, state: "idle", blow: null, charge: 0 }))); // prettier-ignore
  return {
    start: "a",
    nodes: {
      a: { say: ["Hold it there. It's between breaths, so talk quickly.", "Whose are you?"], opts: [["(show them the ring) Toll's", "ring"], ["Nobody's. I'm passing through", "through"], ["You've cut four stays. Is the fifth the last one?", "stay", null, from("hauler")], ["She counts every head on this line. She's counting yours now", "count", null, from("guard")], ["(reach for your belt)", "no"]] },
      ring: { say: ["So she's sending them in with a collar on.", "Then you're after the heart. We're after what holds it up. We were here first, and we're behind."], next: "terms" },
      through: { say: ["Nobody passes through this. It's a dead end that breathes.", "There's a thing on your neck. I've seen one before. All right. Toll's."], next: "terms" },
      terms: { say: ["Six cells, and you never saw what we carry."], opts: [["Six cells. Here", "paid", () => (lungCells(-6), peace("paid")()), { need: () => (QUEST.cells || 0) >= 6 }], ["Your last stay is holding a wall. Take it and the hall goes with you in it", "stay2"], ["I'm not paying", "no"]] },
      stay: { say: ["...It's the last. Why?"], opts: [["I've lashed loads for years. That one isn't holding the lung. It's holding the wall", "warned", peace("warned")], ["Go on, then. Cut it", "no2"]] },
      stay2: { say: ["That's what the old one says as well. From behind that door, down the end. Through the pipe.", "We thought it was only talk."], opts: [["Look at the wall when it breathes out. It moves", "warned", peace("warned")], ["Suit yourselves", "terms2"]] },
      terms2: { say: ["We will. Six cells."], opts: [["Here", "paid", () => (lungCells(-6), peace("paid")()), { need: () => (QUEST.cells || 0) >= 6 }], ["No", "no"]] },
      count: { say: ["Now? She can hear this?", "...We were leaving. Tell her we were leaving. You never saw us."], next: "way", run: peace("count") },
      paid: { say: ["Good. Nobody saw anybody."], next: "way" },
      warned: { say: ["(looks at the wall for one whole breath)", "...Pack up. All of you. Slowly, and nobody touch that stay."], next: "way" },
      way: { say: ["The door at the end is bolted from inside. There's a shaft behind our camp. Jump when it blows out.", "Up there somebody has rigged a sail. We don't touch that one. It came back once with nobody in it."] },
      no: { say: ["Then we'll do it the slow way."], run: lungFight },
      no2: { say: ["You've a mouth on you."], run: lungFight },
    },
  }; // prettier-ignore
}
// blown off: the wind takes whoever has lost their feet
function lungBlown(f, s, push = 1) {
  if (f.dead || f.off || f.state === "held") return;
  foeFall(f, [s, 0, f.p.z < 0 ? 0.5 : -0.5], 3.4 * push, true);
  f.blown = { s, sink: 0, v: 0 };
  sfx("lungGone", f.p.pos, 1);
  if (!LUNG.s.gone.includes(f.post.id)) LUNG.s.gone.push(f.post.id);
  if (lungOnce("blown")) lungToll("lung.breath");
}
// their steps in the wind: they lean on it, hold their fire; who staggers is taken
function lungFoeWind(f, dt) {
  if (f.dead || f.off || f.state === "held" || LUNG.mode !== "breath") return;
  const w = lungWind(f.p.x), a = Math.abs(w), out = Math.abs(f.p.z) < 11.2; // prettier-ignore
  const braced = out && a > 0.45;
  f.p.crouchWant = braced ? 0.55 : 0;
  f.p.leanWant = braced ? 0.25 : 0;
  if (!braced) return;
  if ((f.state === "stagger" || f.hurt > 0.5) && a > 0.5 && lungLee(f.p.x, 1.1, f.p.z, Math.sign(w)) > 0.5) return lungBlown(f, Math.sign(w));
  if (f.awake && f.state !== "attack") ((f.wait = Math.max(f.wait, f.t + 0.3)), (f.vx *= Math.exp(-5 * dt)), (f.vz *= Math.exp(-5 * dt)));
}
function lungRagWind(f, dt, step) {
  const R = f.rag, B = f.blown;
  if (!R || !B) {
    // (who lies on a walk in the hall slides a little with it)
    return step(f, dt);
  }
  if (B.done) return;
  const w = lungWind(f.p.x);
  for (let n = 0; n < 13; n++) {
    R.b[n * 3] -= (Math.abs(w) > 0.1 ? w * 13 : 0) * dt * dt * 0.5;
    if (B.sink < 0.2) (R.b[n * 3 + 1] -= 7 * dt * dt * 0.5), (R.b[n * 3 + 2] -= (f.p.z < 0 ? 9 : -9) * dt * dt * 0.5);
  }
  const over = Math.abs(R.a[2]) < 7.9;
  if (over) ((B.v += 9.8 * dt), (B.sink += B.v * dt));
  R.t = Math.min(R.t, 3), (R.still = 0);
  for (let n = 0; n < 13; n++) ((R.a[n * 3 + 1] += B.sink), (R.b[n * 3 + 1] += B.sink));
  step(f, dt);
  for (let n = 0; n < 13; n++) ((R.a[n * 3 + 1] -= B.sink), (R.b[n * 3 + 1] -= B.sink));
  ragPose(f);
  if (B.sink > 9.3) ((B.done = true), sfx("bodyFall", [f.p.x, -9, 0], 0.8));
}
function lungFoesTick(dt) {
  if (LUNG.made) return;
  LUNG.work ||= lungMake();
  const t0 = performance.now();
  do if (LUNG.work.next().done) LUNG.made = true;
  while (!LUNG.made && performance.now() - t0 < 2.4);
}

// ---------- the last good place ----------
// [box, feet at, where you stand again]
const LUNG_BACK = [
  [[142, -3, 149.6, 3], 0, [148.2, 0.6, Math.PI]],
  [[121, -7, 127.5, 2], 0, [126.2, 0, Math.PI]],
  [[112, -11, 120, -8.3], 6, [118.4, -9.8, Math.PI]],
  [[93.4, -11, 97, -8.3], 0, [95.4, -10.3, Math.PI]],
  [[82, -21.5, 93.5, -11.5], 0, [92, -12.8, -2]],
  [[79, -11, 84, -8.3], 0, [81.6, -10.3, Math.PI]],
  [[64, 8.3, 83, 11], 0, [80.4, 10.3, Math.PI]],
  [[60.6, 8.3, 73, 11], 6, [65.4, 10.3, Math.PI]],
  [[33, 8.4, 39.4, 11], 6, [38, 9.8, Math.PI]],
  [[24.2, -11, 39, 8], 0, [27, 0.8, 0]],
  [[1, -9, 23.4, 9], 0, [21.6, 0, Math.PI]],
];
function lungSnap(z) {
  LUNG.s.zone = z;
  LUNG.s.hp = FIGHT.hp;
  typeof ringSafe === "function" && ringSafe();
  if (QUEST.on) saveNow();
}
function lungZone() {
  if (FIGHT.down || !BODY.ground || BODY.pose || LUNG.first || LUNG.tear || FOES.list.some(f => !f.dead && !f.off && f.awake) || Math.abs(lungWind()) > 0.3) return;
  const z = LUNG_BACK.findIndex(q => lungIn(...q[0], q[1]));
  if (z >= 0 && z !== LUNG.s.zone && !LUNG.s.run) lungSnap(z);
}
function lungAgain() {
  const S = LUNG.s;
  if (GRAB.f) grabEnd();
  LUNG.busy = LUNG.hold = null;
  stageActStop(), lungLet();
  if (ACT) useStop();
  for (const s of FOES.shots) s.on = false;
  for (const f of LUNG.foes) {
    if (S.gone.includes(f.post.id) || (f.dead && !f.off)) { S.gone.includes(f.post.id) || S.gone.push(f.post.id); continue; } // prettier-ignore
    if (f.off) continue;
    foeBack(f, f.post.x, f.post.z, f.post.yaw);
    Object.assign(f, { awake: false, wary: false, state: "idle", hp: f.K.hp, wayN: 0, stay: 1.5, lx: f.post.x, lz: f.post.z, asked: false });
    f.p.look_ = null;
  }
  Object.assign(FIGHT, { hp: FIGHT.max, breath: FIGHT.most, down: 0, mercy: 1.4, hurt: 0 });
  for (const id of GUN.have || []) if (GUNS[id] && GUNS[id].load) GUN.load[id] = GUNS[id].load;
  GUN.state = "ready";
  KEYS.Mouse0 = GUN.firing = false;
  let [, y, at] = LUNG_BACK[S.zone] || LUNG_BACK[0]; // prettier-ignore
  if (S.run) (lungDragged(), ([y, at] = lungRunBack()));
  bodyPlace(at[0], at[1], at[2], y);
  vset(MOVE.ok, at[0], y, at[1]), vset(MOVE.ok2, at[0], y, at[1]);
  if (LUNG.mode === "breath") LUNG.t = 17; // (you stand up in the still)
}

// ---------- what your body does in it: thrown over on one side, off your feet or down on the deck, leaning back on what you pull ----------
function lungBody(dt) {
  if (!LUNG.first && !LUNG.away) LUNG.tiltTo = LUNG.riseTo = 0;
  for (const k of ["tilt", "rise", "lean"]) LUNG[k] += ((LUNG[k + "To"] || 0) - LUNG[k]) * (1 - Math.exp(-dt * 5));
}
// something that flies: where it is, how it is turned
function lungFly(M, x, y, z, a, b) {
  const s = Math.sin(a), c = Math.cos(a), S = Math.sin(b), C = Math.cos(b); // prettier-ignore
  (M[0] = c * C), (M[1] = S), (M[2] = -s * C), (M[4] = -c * S), (M[5] = C), (M[6] = s * S), (M[8] = s), (M[9] = 0), (M[10] = c), (M[12] = x), (M[13] = y), (M[14] = z);
}
// ---------- one: you step out on the gallery, and the hall breathes in ----------
// It waits for you to come out. Then it takes your feet. E holds you to the rail for as long as you hold E; without it you go along the
// gallery on your back till the last post stops you. It stands still, all of it alight; and then the same again the other way
const lungOnG = () => BODY.x > 103.4 && BODY.x < 120.2 && BODY.y > 4.6 && BODY.z < -7.6;
function lungFirstTick(dt) {
  const F = LUNG.first, S = LUNG.s, b = BODY; // prettier-ignore
  if (!F) return;
  F.t += dt;
  const up = lungOnG();
  if (!F.on) {
    LUNG.t = Math.min(LUNG.t > 16.6 ? LUNG.t : 17.4, 17.4);
    if (lungOnce("firstcreak")) (sfx("lungCreak", [62, 5, 0], 0.9), score("dread", 1));
    if (b.x > 115.4 && F.t < 5 && up) return;
    Object.assign(F, { on: true });
    LUNG.t = 17.9;
    score("wonder", 2);
    sfx("lungCreak", [66, 9, 0], 0.7);
  }
  const T = LUNG.t > 17.2 ? LUNG.t - 20 : LUNG.t, w = lungWind(), a = Math.abs(w), s = Math.sign(w); // prettier-ignore
  // your hands and the rail
  if (up && !F.act) (F.act = stageAct({ say: () => (F.held ? "Hold on" : "Grab the rail"), secs: 1e4, tick: (k, on) => (F.want = on) })), (F.act.up = true); // prettier-ignore
  if (!up && F.act) (F.act === STAGE.act && stageActStop(), (F.act = null), (F.want = false));
  if (F.act && STAGE.act !== F.act) F.act = null;
  const end = up && a > 0.25 && (w < 0 ? b.x < 105 : b.x > 118.9); // (where the gallery ends there is a post, or a wall)
  if (end && !F.pin && !F.held) {
    F.pin = s, (F.x = w < 0 ? 104.7 : 119); // prettier-ignore
    sfx("bodyFall", null, 1), stageShake(0.5, 0.5);
    if (Math.abs(b.vx) > 2.5 && F.hurt < 2) (F.hurt++, FIGHT.hp > 1 && fightHurt(1, [b.x + s, 7, b.z], true));
  }
  if (F.pin && (F.pin !== s || a < 0.16)) F.pin = 0;
  const hold = up && (F.want || F.pin);
  if (hold && !F.held) {
    if (!F.pin) F.x = clamp(b.x + b.vx * 0.12, 104.5, 118.9);
    F.held = true;
    F.along = Math.abs(Math.sin(BODY.yaw)) < 0.6;
    const ahead = d => () => [clamp(F.x + (F.along ? 0.68 : 0.46) * Math.cos(BODY.yaw) + d, 104, 119.3), 7.03, -8.34]; // (before you, whichever way you look)
    if (F.along) ((LUNG.hands = true), handTouch(BODY.yaw && Math.cos(BODY.yaw) < 0 ? -1 : 1, { at: ahead(0), n: [0, 1, 0], form: "hook" }, 0.2)); // (you look along it: one hand)
    else Math.sin(BODY.yaw) > 0 ? lungHands(ahead(0.17), ahead(-0.17), [0, 1, 0]) : lungHands(ahead(-0.17), ahead(0.17), [0, 1, 0]);
    sfx("lungClap", [F.x, 7, -8.3], 0.3);
  } else if (!hold && F.held) ((F.held = false), lungLet());
  if (F.held) {
    const k = Math.min(1, dt * 8), swing = a * (0.16 + 0.05 * Math.sin(F.t * 7)); // prettier-ignore
    (b.x += (F.x + s * swing - b.x) * k), (b.z += ((F.along ? -8.7 : -8.86) - b.z) * k), (b.vx = b.vz = 0);
    if (a > 0.5 && (F.shT = (F.shT || 0) - dt) < 0) ((F.shT = 0.45), stageShake(0.16 * a, 0.6));
  } else if (up && a > 0.55 && b.ground && (F.hop = (F.hop || 0) - dt) < 0) ((F.hop = 0.55), (b.vy = 1.5), (b.ground = false), sfx("cloth", null, 0.8)); // (your feet find nothing)
  LUNG.tiltTo = up ? a * ((F.held ? 0.2 : 0.36) * s * Math.sin(b.yaw) + 0.09 + 0.05 * Math.sin(F.t * 5)) : 0;
  LUNG.riseTo = up ? (F.held ? (F.along ? -0.42 : -0.34) * a : a > 0.3 ? -0.85 * a : 0) : 0; // (held, you hang from the rail along the wind; else you are down on the deck)
  lungFlies(T, dt);
  // what is to be seen: it fills, and the whole hall is alight; then its name, in the quiet
  if (T > 2.6 && !F.hit) ((F.hit = true), scoreHit("reveal"));
  if (T > 6.9 && !F.name) ((F.name = true), stageTitle("The Old Wind", "She still breathes", 3));
  if (T > 8.6 && !F.back) ((F.back = true), sfx("lungCreak", [66, 9, 0], 0.8), up && hudTell("Now the other way", 2));
  if (T < 16.7) return;
  if (F.act) stageActStop();
  lungLet();
  LUNG.first = null;
  S.hall = true;
  for (const q of lungL().flies) q.m.hidden = true;
  S.cap = "lies", lungCapLies(b.x > 111 ? 107.6 : 114.9); // prettier-ignore
  hudLine("Get to the warm end. Move when it's still, or let it carry you");
  worldAfter(2.5, () => lungToll("lung.breath"));
  lungSnap(2);
}
// everything that isn't tied: west past you on the in, and what is left of it back again on the out
function lungFlies(T, dt) {
  for (const q of lungL().flies) {
    const h = hash(q.i * 3.1 + 1), back = T > 9, t = T - (back ? 10.1 + q.i * 0.37 : 0.7 + q.i * 0.43), cap = q.k === "cap"; // prettier-ignore
    const v = cap ? 6 : 8 + 5 * h, M = q.m.mat; // prettier-ignore
    let x = back ? 66 + v * 1.5 * t : 120.4 - v * t;
    if (t < 0 || x < 58 || x > 119.6 || (back && q.i % 3 === 2)) { q.m.hidden = true; continue; } // prettier-ignore
    // (somebody's cap catches on the rail in front of you, thinks about it, and goes)
    if (cap && !back) { const stop = clamp(BODY.x - 1.6, 105, 117), at = (120.4 - stop) / v; x = t < at ? x : t < at + 1.5 ? stop : stop - v * (t - at - 1.5); } // prettier-ignore
    const on = clamp((120.4 - x) / 4, 0, 1), still = cap && !back && Math.abs(x - clamp(BODY.x - 1.6, 105, 117)) < 0.01; // prettier-ignore
    const y = still ? 7.1 : 7.75 + (cap ? 0 : 0.9 * h * on) + 0.22 * Math.sin(t * 4 + q.i), z = cap ? lerp(-9.4, -8.3, on) : lerp(-9.5, -7.5 + 3 * hash(q.i * 5.3), smooth(on)); // prettier-ignore
    q.m.hidden = false;
    vset(q.m.at, x, y, z);
    lungFly(M, x, y, z, still ? 0.3 + 0.1 * Math.sin(t * 30) : t * (1.4 + 3 * h) * (q.k === "sheet" ? 0.35 : 1), still ? 0 : t * (2 + 4 * h) * (q.k === "sheet" ? 0.5 : 1));
    if (!q.past && Math.abs(x - BODY.x) < 0.8) ((q.past = true), sfx(q.k === "sheet" ? "lungFlap" : "lungDrum", [x, y, z], 0.35));
    if (T > 8 && T < 9) q.past = false;
  }
}
function lungCapLies(x = 114.9) {
  const m = lungL().flies[0].m;
  m.hidden = false;
  vset(m.at, x, LUNG_G + 0.065, -8.75), lungFly(m.mat, x, LUNG_G + 0.065, -8.75, 0.7, 0);
}
function lungCapBack(p) {
  const S = LUNG.s;
  S.cap = "back";
  lungFact("cap");
  lungL().capOn.hidden = false;
  personLook(p, "you");
  say(p, "That's my cap. That's my... it went on the in, in the spring. I'd made my peace with it.", 4);
  worldAfter(5, () => personLook(p, null));
}
// ---------- two: you open their door, and the table goes quiet ----------
function lungWelcome() {
  const S = LUNG.s, D = PLACE.doors, all = PEOPLE.filter(p => p.id.startsWith("lung") && !p.hidden && p.pos[0] < 23.6 && p.pos[2] > -9 && p.pos[2] < 9); // prettier-ignore
  S.home = true;
  score("warm", 2);
  hudLine("People live here");
  // one after the other they see you, those by the door first
  all.sort((p, q) => q.pos[0] - p.pos[0]).forEach((p, i) => (worldAfter(0.5 + i * 0.22, () => personLook(p, "you")), worldAfter(9 + i * 0.4, () => p.id !== "lungsefa" && !TALK.on && personLook(p, null))));
  worldAfter(1.5, () => sfx("lungPot", [19.6, 1, 2.9], 1));
  worldAfter(3.2, () => lungToll("lung.people"));
  const k = lungWho("mika"), m = lungWho("miri"), s = lungWho("sefa"), at = d => [clamp(BODY.x - d, 13.5, 21), clamp(BODY.z, -2.6, 2)]; // prettier-ignore
  if (m && m.pos[0] > 23) lungSend(m, [[21, 0], [16.6, -2.4]], 2.4, 0);
  if (k) worldAfter(1.2, () => (lungSend(k, [[7, -2.9], [16, -2.9], at(1.5)], 2.2, 0), personLook(k, "you"), worldWhen(t => !k.path || t > 9, () => say(k, "You don't lean.", 2.2)), worldAfter(11, () => S.run || lungSend(k, [[16, -2.9], [7, -2.9], [4.6, -3.4]], 1.7, 0)))); // prettier-ignore
  if (s) worldAfter(4, () => (lungSend(s, [[19.4, 0.5]], 0.8, 0), personLook(s, "you"), worldWhen(t => t > 7 || !s.path, () => S.told.sefa || TALK.on || say(s, "You came down the hall. With it blowing. Sit, if your legs want to.", 4.2)))); // prettier-ignore
  worldAfter(13, () => { const i = lungWho("ikka"); if (i && !S.fed && !TALK.on && !S.run) say(i, "There's a bowl for you, on the corner. Don't argue, it's already in the bowl.", 3.8); }); // prettier-ignore
  lungSnap(10);
}
// the bowl in your hands: up to your mouth and down again
function lungBowl(k) {
  const L = lungL(), S = LUNG.s, e = USE_CAM.eye, u = smooth(clamp(k * 5, 0, 1)), y = USE_CAM.yaw, f = 0.36; // prettier-ignore
  const x = lerp(18.95, e[0] + Math.cos(y) * f, u), z = lerp(2.35, e[2] + Math.sin(y) * f, u), h = lerp(0.95, e[1] - 0.27 + 0.05 * Math.sin(k * 26), u); // prettier-ignore
  vset(L.bowl.at, x, h, z), vset(L.soup.at, x, h - 0.03 * k, z);
  L.soup.hidden = S.fed || k > 0.9;
}

// ---------- what they say ----------
// the nine without a part in it: at the table and about it. They go the low way first, before you see anybody go
const LUNG_TABLE = ["oda", "wim", "tass", "koro", "fen", "hild", "sol", "jun", "mika"];
const lungSupper = () => LUNG_TABLE.forEach(id => { const p = lungWho(id); if (p) p.hidden = !!LUNG.s.run; }); // prettier-ignore
const lungHeard = () => !!LUNG.s.told.wash; // you know the other ways
function lungSefaTalk() {
  const S = LUNG.s, first = lungOnce("sefa"); // prettier-ignore
  const ask = [
    ["What is this place?", "place"],
    ["I've come for the valve", "valve"],
    ["The wind out there. What is it?", "wind"],
    ["(point at the ring) She hears all of this", "ring", null, { need: () => !S.told.ring }],
    ["The strippers have cut your stays", "stays", null, { need: () => !!S.strip }],
    ["I'll look round", ""],
  ]; // prettier-ignore
  return lungTree({
    start: S.end ? "after" : first ? "hello" : "again",
    nodes: {
      hello: { by: "sefa", say: ["You came down the hall. With it blowing.", "Sit, if your legs want to. Nobody has come through that door since I had brown hair."], opts: ask },
      again: { by: "sefa", say: ["Well?"], opts: ask },
      place: { by: "sefa", say: ["It's where we live. Nineteen of us. I was born by that stove. It was a different stove.", "My mother's mother stayed when the others went. The wind hadn't stopped, she said, so why would she."], opts: ask },
      wind: { by: "sefa", say: ["It goes in and it comes out. What else would it do?", "You people keep asking me what it is. It's the wind. It dries the wash and turns the lamps, and it's in the leaves. Is there no wind where you live?"], opts: ask },
      valve: { by: "sefa", say: ["The clapper.", "I grease that. Every fourth day since I was twelve. So say it properly. You've come to stop the wind."], opts: [["I've come to stop the wind", "stop"], ["I don't have a choice. I wear this", "neck"], ["What happens to you if it stops?", "if"]] },
      stop: { by: "sefa", say: ["There. That's a thing you can say to somebody's face. Good.", "Now go and look at what it does before you do it. Then do what you do."], opts: ask },
      neck: { by: "sefa", say: ["No. I can see that.", "You're the third neck with one of those. The other two didn't get as far as the door. I'd have given them soup."], opts: ask },
      if: { by: "sefa", say: ["The lamps go. Then the leaves. Then the air gets thick at the floor, where the small ones sleep.", "Nine days, Dan says. He worked it out for something to do. I didn't thank him."], opts: ask },
      ring: { by: "sefa", say: ["Does she. Good evening, then.", "Your hands are cold. The wash is through there, it's all steam. Go and get your hands warm. I'll come along."], run: () => ((S.told.ring = true), lungToWash()), next: "" },
      stays: { by: "sefa", say: ["I know. I hear them at it, through the pipe. I told them what it holds up.", "When that hall goes it'll go in one breath. This end has its own wall. My people built it to be left with."], opts: ask },
      after: { by: "sefa", say: [() => (S.end === "left" ? "You left it where it was. I heard you stand there." : S.how === "took" ? "It's very quiet. I keep waiting to breathe." : S.how === "half" ? "It limps. So do I. We'll get along." : "It hums. It doesn't go in or out. The leaves don't know what to do. They'll learn."), "The north door by the clapper. The bolts are on our side. Go with it when it blows, not against it."] },
    },
  });
}
// what can be said where the ring hears nothing
function lungToWash() {
  const s = lungWho("sefa"), d = lungWho("dan"); // prettier-ignore
  doorSet(PLACE.doors.wash, true);
  if (s) lungSend(s, [[14, 5], [12, 7.6], [12, 11]], 0.95, Math.PI / 2);
  if (d) lungSend(d, [[6, 5.8], [11.6, 7.4], [10.8, 11.4]], 1.05, 0);
  LUNG.s.wash = true;
  hudLine("Go into the wash house. The steam covers what is said");
}
function lungWashTalk() {
  const S = LUNG.s;
  return lungTree({
    start: S.told.wash ? "again" : "a",
    nodes: {
      a: { by: "sefa", say: ["Does she want the whole of it, or does she want it to work?"], next: "b", run: () => ((S.told.wash = true), typeof ringLearn === "function" && ringLearn("steam")) },
      b: { by: "dan", say: ["The clapper has two leaves. She'll limp along on one. Thin air, short lamps. We'd live. Your lady gets half a valve, and she'll know it's half."], next: "c" },
      c: { by: "dan", say: ["Or give me something that moves air without breathing. Anything off a ship that flies. Then you can have both leaves."], next: "d" },
      d: { by: "dan", say: ["There's a crate standing where you came in. I've been out there by the low way, under the deck. I looked. I didn't touch."], opts: [["That's my own ship's air plant. She's holding it for my wages", "mine"], ["And if you all came with me?", "come"], ["And this ring? What does it listen to?", "mast", null, { need: () => !fact("lead.look") }], ["I'll think about it", "think"]] },
      mast: { by: "sefa", say: ["Bend down. ...I know that note. Every big ship had a mast, and everything aboard listened to it. When it fell quiet, the lamps let go, and the doors.", "So hers falls quiet, and you're all out. If there's only the one."], next: "mast2" },
      mast2: { by: "dan", say: ["Ours had two. The second came on by itself. Nobody had written it down. If hers does that, everybody with a ring starts counting.", "You'd have to see her roof. From the Long Look you could. That glass saw everybody."], run: () => factSet("lead.look"), opts: [["That's my own ship's air plant, in the crate", "mine"], ["And if you all came with me?", "come"], ["I'll think about it", "think"]] },
      mine: { by: "dan", say: ["Then I didn't say anything."], opts: [["Without it my ship never goes far again", "far"], ["Fetch it, Dan", "fetch"], ["Leave it where it is", "think"]] },
      far: { by: "sefa", say: ["No. I don't suppose it does.", "I'm not going to ask you for that. I'm only going to be here while you think."], opts: [["Fetch it, Dan", "fetch"], ["I can't give you that", "think"]] },
      fetch: { by: "dan", say: ["The low way comes up under the clapper. It'll be standing there when you've got your sleeves up.", "...I've never mended a thing that had a maker's plate on it. Thank you."], run: () => ((S.crate = "home"), lungCrate(), hudLine("The crate stands by the valve. Your choice")) },
      come: { by: "sefa", say: ["Out of the wind? All nineteen, with the pots?", "If it stops, we'd have to. If it doesn't, I wouldn't know what to tell them."], next: "think" },
      think: { by: "sefa", say: ["Do it with your eyes open, whichever it is. I've greased that thing for sixty years. I'd like it done by somebody who looked."], run: () => S.end || hudLine("The valve. Take it, leave it, or find another way") },
      again: { by: "dan", say: ["One leaf, and we limp. Or something that moves air. Or you leave it be."], opts: [["Fetch the crate, Dan", "fetch", null, { need: () => !S.crate }], ["And this ring? What does it listen to?", "mast", null, { need: () => !fact("lead.look") }], ["I'll think about it", "think"]] },
    },
  });
}
function lungMiriTalk() {
  const S = LUNG.s, a = [["What are you counting?", "count"], ["What's outside, do you think?", "out"], ["Bye, Miri", ""]]; // prettier-ignore
  return lungTree({ start: S.how === "took" ? "dark" : lungOnce("miri") ? "a" : "b", nodes: {
    a: { by: "miri", say: ["You're the one who came down the hall. I said so and nobody believed me.", "You walk funny. You don't lean."], opts: a },
    b: { by: "miri", say: ["You're learning. You leaned a bit just then."], opts: a },
    count: { by: "miri", say: ["The in. If you count the in you know when to put your cup down.", "I do the children as well. There's three. I count as one."], opts: a },
    out: { by: "miri", say: ["More hall. And then a wall. And then where they keep the wind when it's out.", "Dan says there's nothing. How would he know? He's only been as far as the crate."], opts: a },
    dark: { by: "miri", say: ["Is it holding its breath?"], opts: [["Yes", "yes"], ["No. It's stopped", "no"]] },
    yes: { by: "miri", say: ["I can do a whole in and half the still. ...It's better than me."] },
    no: { by: "miri", say: ["Oh.", "Then I'll count something else."] },
  } }); // prettier-ignore
}
function lungIkkaTalk() {
  const S = LUNG.s;
  return lungTree({ start: S.fed ? "b" : "a", nodes: {
    a: { by: "ikka", say: ["There's a bowl for you, on the corner there. Don't argue, it's already in the bowl."], opts: [["Thank you", ""], ["You don't know what I'm here for", "know"]] },
    know: { by: "ikka", say: ["I know you're thin. The rest you can tell me with your mouth empty."] },
    b: { by: "ikka", say: [() => (S.how === "took" ? "It'll stay hot till morning. After that it's soup from yesterday." : "Nineteen bowls and one. I had to use a jug.")] },
  } }); // prettier-ignore
}

// ---------- the valve ----------
function lungCrate() {
  const L = lungL(), S = LUNG.s, at = S.crate ? L.crateAt : L.box.at; // prettier-ignore
  L.plant.mat = null;
  vset(L.plant.at, S.crate === "in" ? 35.1 : at[0], at[1], at[2]);
  L.plantStop && L.plantStop(!S.crate);
}
// What your hands have done to it so far: the dogs, each leaf off its pin or on it, your own air plant under it or not. Until the bolts are
// drawn all of it can be put back. how: "" nothing, "half" one leaf off, "took" both, "plant" both, and your own plant breathes for them
function lungNow() {
  const S = LUNG.s, n = S.off[0] + S.off[1], how = n > 1 ? (S.crate === "in" ? "plant" : "took") : n ? "half" : "", was = S.how; // prettier-ignore
  if (how === was) return;
  S.how = how;
  const still = how === "took" || how === "plant";
  if (still) LUNG.mode = "still";
  else if (LUNG.mode === "still") ((LUNG.mode = "breath"), (LUNG.t = 18.2));
  if (how === "took") {
    sfx("lungStop", [36, 3, 0], 1);
    stageShake(0.5, 2.4);
    score("grief", 4);
    hudLine("It has stopped");
    worldAfter(3, () => S.how === "took" && lungToll("lung.took"));
    if (lungOnce("dark")) lungDark();
  } else if (how === "plant") (sfx("lungHum", [35, 1, -2], 1), score("warm", 3), hudLine("It hums. The north door, beside the valve"));
  else if (was === "took" || was === "plant") {
    // you have hung it back, and it catches
    sfx("lungDraw", [36, 3, 0], 1), stageShake(0.4, 1.6), score("warm", 3);
    hudLine("The valve");
    const m = lungWho("miri"), s = lungWho("sefa"); // prettier-ignore
    if (S.told.came && m) worldAfter(1.6, () => (say(m, "In. It's going in!", 2.4), worldAfter(3, () => s && say(s, "So you looked. Good.", 2.4))));
  } else if (how === "half") (sfx("lungCreak", [36, 3, 0], 0.8), hudLine("One leaf off. She limps"));
  else hudLine("The valve");
}
// a leaf comes off its pin, or goes back on it
function lungLeafSet(i, off) {
  const S = LUNG.s;
  S.off[i] = off;
  LUNG.leafK[i] = 0;
  sfx(off ? "lungTear" : "lungClap", [36.4, 2, i ? 1.4 : -1.4], off ? 0.6 : 0.8);
  stageShake(off ? 0.6 : 0.3, 0.7);
  lungNow();
  lungSnap(9);
}
// the lamps go. Two of them come with the last one and stand there. Nobody asks you anything
function lungDark() {
  const S = LUNG.s, s = lungWho("sefa"), m = lungWho("miri"), go = () => S.how === "took" && !S.run && !S.with; // prettier-ignore
  doorSet(PLACE.doors.warm, true);
  if (s) (lungPut(s, 22, 0.3, 0), lungSend(s, [[25, 0.3], [32.6, 0.6]], 1.1, 0));
  if (m) (lungPut(m, 21, -0.4, 0), lungSend(m, [[25, -0.3], [31.4, -1]], 1.1, 0));
  const line = (t, p, words, secs) => worldAfter(t, () => go() && p && say(p, words, secs)); // prettier-ignore
  worldAfter(9, () => { S.told.came = true; for (const p of [s, m]) p && personLook(p, "you"); if (go() && m) armTouch(m, 0, o => lungReach(m, o), [0, 1, 0], 0.9, 0.3, "palm"); }); // prettier-ignore
  line(9.4, m, "Is it holding its breath?", 2.6);
  line(12.6, s, "No, love.", 1.8);
  line(15.4, s, "It's a small thing, isn't it, once it's out. I always thought it would be heavier.", 4.4);
  line(21, s, "Nine days, if we sit still. We'll sit still.", 3.6);
  line(26, m, "Is there a wind where you live?", 2.8);
  worldAfter(29, () => go() && hudTell("There is room in the car. Or a leaf goes back on its pin. Or the bolts", 5));
  // (you stand there and do nothing about it: then it is she who takes yours)
  worldAfter(58, () => {
    if (!go() || S.end || !m || BODY.x < 24 || BODY.y > 2 || Math.abs(BODY.z) > 6) return;
    const x = BODY.x - m.x, z = BODY.z - m.z, l = len2(x, z); // prettier-ignore
    if (l > 1) lungSend(m, [[BODY.x - (x / l) * 0.8, BODY.z - (z / l) * 0.8]], 1.2, Math.atan2(z, x));
    worldWhen(t => !m.path || t > 9, () => { if (!go() || S.end) return; personLook(m, "you"); armTouch(m, 0, o => lungReach(m, o), [0, 1, 0], 0.8, 0.3, "palm"); lungBring(); }); // prettier-ignore
  });
}
const LUNG_REACH = [0, 0, 0];
const lungReach = (p, out = LUNG_REACH) => { const x = BODY.x - p.x, z = BODY.z - p.z, l = len2(x, z) || 1, f = Math.min(0.36, l * 0.5) ; return vset(out, p.x + (x / l) * f, Math.min(0.92, p.neck.p[1] * 0.7), p.z + (z / l) * f), out; }; // prettier-ignore
// you take her hand: all of them come
function lungBring() {
  const S = LUNG.s, s = lungWho("sefa"), m = lungWho("miri"); // prettier-ignore
  S.with = true;
  lungFact("folk", "out");
  if (m) say(m, "Your hand's cold. You can have half of mine.", 2.8);
  if (s) (worldAfter(3, () => say(s, "Where does it go? ...No. Tell me in the car.", 2.8)), worldAfter(6.4, () => (say(s, "Dan! The low way. The small ones first, then the pots!", 3), lungSend(s, [[26, 0.4], [20, 0.3]], 1.3, Math.PI))));
  if (m) worldAfter(6.8, () => (say(m, "There's a clap door that sticks. Hold it up for us. You're long.", 3.4), lungSend(m, [[26, -0.3], [20, -0.4]], 1.6, Math.PI)));
  hudLine("They go the low way and come up in the narrow part. You go by the hall: the north door");
  lungSnap(9);
}
// the bolts are drawn: what your hands have done is what you did
function lungEnd() {
  const S = LUNG.s;
  if (S.end) return;
  const how = (S.how ||= "left");
  S.end = { took: "took", half: "third", plant: "third", left: "left" }[how];
  lungFact("end", S.end);
  if (S.end === "third") lungFact("third", how);
  S.folk = how === "took" ? (S.with ? "out" : "lost") : how === "half" ? "thin" : "stay";
  lungFact("folk", S.folk), lungFact("saved", S.folk === "out" ? 19 : 0);
  if (how === "half" || how === "left") factSet("ring.debt", (fact("ring.debt") || 0) + 1);
  if (how === "left") factSet("folk.toll", (fact("folk.toll") || 0) - 1);
  if (how !== "left" && typeof gearGive === "function") gearGive(how === "half" ? "lungleaf" : "lungvalve", 1, { quiet: true });
  if (S.end === "third") worldAfter(1.5, () => lungToll("lung.third"));
  S.open = true;
  LUNG.openT = 0;
  lungL().bolts.hidden = true;
  doorSet(PLACE.doors.north, true);
  sfx("lungClap", [39.4, 1, -9.7], 0.8);
  hudLine("Through the hall, to the car");
  lungSnap(9);
}
// how the leaves hang, whatever you do to them; and one that is off stands beside the ring
function lungValve() {
  const L = lungL(), S = LUNG.s, w = lungWind(38), dt = LUNG.dt || 1 / 60; // prettier-ignore
  L.leaf.forEach((m, i) => {
    const s = i ? 1 : -1, k = LUNG.leafK[i], M = m.mat; // prettier-ignore
    m.o = clamp((m.o || 0) + clamp(S.off[i] - (m.o || 0), -dt * 1.2, dt * 1.2), 0, 1);
    const a = clamp(0.06 + Math.max(0, w) * 0.42 + (w < -0.2 ? Math.random() * 0.012 : 0), 0, 0.5) * (1 - m.o), to = (m.a = (m.a || 0) + (a - (m.a || 0)) * 0.12), u = smooth(m.o), jerk = k ? 0.012 * Math.sin(LUNG.clock * 47) : 0; // prettier-ignore
    (M[0] = Math.cos(to)), (M[2] = Math.sin(to) * s), (M[8] = -Math.sin(to) * s), (M[10] = Math.cos(to));
    (M[12] = m.at[0] = 36.75 - 0.2 * k - 0.74 * u + jerk), (M[13] = m.at[1] = 2.75 - 0.48 * u + 0.1 * Math.sin(u * 3.14)), (M[14] = m.at[2] = s * (2.5 * u + 0.05 * k));
  });
  L.dogs.forEach((m, i) => { const p = i > 1 ? 1 : 0; m.at[0] = 36.3 - 0.22 * (S.dogs > p ? 1 : S.dogs === p ? LUNG.dogK : 0); }); // prettier-ignore
}
addThing("lungvalve", { name: "The Old Wind's valve", say: "Two leaves of dark metal on one pin. They still move a little when you breathe on them.", kind: "want", worth: 60, grip: ["rod", 0.05, 0], make: m => { for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = -0.2 + i * 0.066, z = Math.sqrt(Math.max(0.004, 0.044 - (y + 0.033) ** 2)); m.box(-0.012, y + 0.2, s * 0.012, 0.012, y + 0.264, s * z, [0.2, 0.21, 0.26], { wear: 1 }); } m.box(-0.02, 0, -0.012, 0.02, 0.4, 0.012, [0.6, 0.5, 0.3], { wear: 1 }); } }); // prettier-ignore
addThing("lungleaf", { name: "One leaf of a valve", say: "Half of what she sent you for.", kind: "want", worth: 24, grip: ["rod", 0.05, 0], make: m => { for (let i = 0; i < 6; i++) { const y = -0.2 + i * 0.066, z = Math.sqrt(Math.max(0.004, 0.044 - (y + 0.033) ** 2)); m.box(-0.012, y + 0.2, 0.012, 0.012, y + 0.264, z, [0.2, 0.21, 0.26], { wear: 1 }); } m.box(-0.02, 0, -0.012, 0.02, 0.4, 0.012, [0.6, 0.5, 0.3], { wear: 1 }); } }); // prettier-ignore

// ---------- the last breath ----------
// what pulls now: everything goes to the hole in the wall at x 109. A steady pull, and every six seconds a hard one you can hear coming
const LUNG_SURGE = 6, LUNG_HOLE = 109;
const lungSurge = () => { const t = LUNG.pt % LUNG_SURGE; return t < 1.4 ? 0 : t < 4 ? smooth(clamp((t - 1.4) / 0.5, 0, 1)) * smooth(clamp((4 - t) / 0.5, 0, 1)) : 0; }; // prettier-ignore
function lungRunBack() {
  const k = LUNG.s.at;
  return [
    [0, [41.6, -9.8, 0]],
    [0, [80.4, -10.2, 0]],
    [0, [95.4, -10.3, 0]],
    [LUNG_G, [106.2, -10.2, 0]],
    [LUNG_G, [122.4, -11, 0.8]],
    [0, [128.6, 0, 0]],
  ][k];
}
const lungSnapRun = k => { LUNG.s.at = k; LUNG.s.hp = FIGHT.hp; if (QUEST.on) saveNow(); };
// Mardu went back for the last load. A plate lies on his legs
function lungHang2() {
  const p = lungWho("mardu"), L = lungL(); // prettier-ignore
  if (!p || LUNG.s.freed) return;
  lungPut(p, 95.1, -10.35, 0);
  p.seat = { x: 95.1, z: -10.35, h: 0.1, yaw: 0 };
  p.sitting = true, (p.sit = 1), (p.dropWant = 0.1);
  vset(L.fallen.at, 95.75, 0.24, -10.2);
}
// ---------- three: you are out on the walk, and the last stay goes. Nobody holds your head: it is at the far end, and very loud ----------
function lungBreak() {
  const S = LUNG.s, L = lungL(), D = PLACE.doors; // prettier-ignore
  if (S.run) return;
  Object.assign(S, { run: true, at: 0, hang: !S.gone.includes("mardu") });
  LUNG.pt = 0;
  LUNG.hold = null;
  typeof ringCalm === "function" && ringCalm();
  doorSet(D.north, true), doorSet(D.warm, false);
  L.bolts.hidden = true;
  lungSupper();
  for (const f of LUNG.foes) f.off || foeAway(f);
  if (LUNG.mode === "breath") LUNG.t = 17.4;
  score("dread", 0.8);
  if (S.hang) lungHang2();
  lungLennAt();
  sfx("lungCreak", [112, 12, -7], 1);
  LUNG.tear = { t: 0, st: "sing" };
}
function lungTearTick(dt) {
  const E = LUNG.tear, L = lungL(), S = LUNG.s; // prettier-ignore
  if (!E) return;
  if (LUNG.mode === "breath" && E.st !== "gone") LUNG.t = Math.min(LUNG.t, 18.2);
  E.t += dt;
  // the stay sings until you look that way, or for five seconds
  if (E.st === "sing" && E.t > 1.4 && (E.t > 5 || stageSeen([112, 8, -4], 0.6, 90))) {
    Object.assign(E, { st: "snap", t: 0 });
    L.stays[0].hidden = true;
    sfx("lungSnap", [112, 12, -7], 1), stageShake(0.4, 0.8);
  } else if (E.st === "snap" && E.t > 1.2) {
    Object.assign(E, { st: "gone", t: 0 });
    lungColdGo();
    ringRun();
  } else if (E.st === "gone" && E.t > 2.6 && (BODY.x > 42.6 || E.t > 9)) {
    LUNG.tear = null;
    lungRollGo();
    lungSnapRun(0);
  }
}
const ringRun = () => typeof ringSay === "function" && worldAfter(1.5, () => ringSay("Run. Whatever you did in there, run."));
// the cold one goes out through the wall, turning, and takes the wall along
function lungColdGo() {
  const L = lungL(), cold = [L.cold.skin, ...L.cold.ribs, ...L.cold.leaves], from = cold.map(q => [...(q.mat ? [q.mat[12], q.mat[13], q.mat[14]] : q.at)]), skin = L.cold.skin.mat ? L.cold.skin.mat[0] : 1; // prettier-ignore
  LUNG.mode = "pull";
  LUNG.pt = 0;
  L.cold.gone = true;
  for (const i of [1, 2, 3, 4]) L.stays[i].hidden = true; // (what was left of the others goes with it)
  scoreHit("blow");
  score("run", 0.6);
  sfx("lungTear", [104, 4, 4], 1);
  stageShake(1, 2.6);
  hudLine("Get back to the car");
  let u = 0;
  LUNG.fly = dt => {
    u += dt;
    const y = -0.5 * u * u, z = 3.2 * u * u + 1.4 * u, a = 0.16 * u; // prettier-ignore
    cold.forEach((q, i) => { const [x0, y0, z0] = from[i], dx = x0 - 116, M = (q.mat ||= matMove(x0, y0, z0)), cs = Math.cos(a), sn = Math.sin(a), sc = i ? 1 : skin; (M[0] = cs * sc), (M[2] = sn * sc), (M[8] = -sn), (M[10] = cs), (M[12] = q.at[0] = 116 + dx * cs - z0 * sn), (M[13] = y0 + y * 0.6), (M[14] = q.at[2] = z0 * cs + dx * sn + z); }); // prettier-ignore
    const w = Math.max(0, u - 0.7), M = L.tear.mat, b = 0.35 * w; // prettier-ignore
    if (w > 0) ((M[5] = Math.cos(b)), (M[6] = Math.sin(b)), (M[9] = -Math.sin(b)), (M[10] = Math.cos(b)), (M[13] = -1.6 * w * w * 0.3), (M[14] = 5 * w * w + 2 * w), (M[12] = 1.2 * w * w));
    if (u > 7) ((L.tear.hidden = true), cold.forEach(q => (q.hidden = true)), (LUNG.fly = null));
  };
}
// still in the valve house: what pulls takes you out by the door, whether you like it or not
function lungOut(dt) {
  const b = BODY, z = -9.7 - b.z, at = Math.abs(z) < 0.45; // prettier-ignore
  if (b.x < 24) return;
  LUNG.force = 0.6;
  const x = at ? 1 : b.x > 38.3 ? -0.4 : 0.6, n = 9 * (0.6 + 0.4 * lungSurge()); // prettier-ignore
  (b.vx += clamp(x * 4.5 - b.vx, -1, 1) * n * dt * 2), (b.vz += clamp(clamp(z * 2, -4.5, 4.5) - b.vz, -1, 1) * n * dt * 2);
  // (a corner holds you: you come to on the walk outside)
  if ((LUNG.outT = (LUNG.outT || 0) + dt) > 14) ((LUNG.outT = 0), stageFade(0, 0.01), bodyPlace(42.4, -9.8, 0), fightHurt(1, null, true), worldAfter(0.4, () => stageFade(1, 1)));
}
// ---------- the warm one comes after you: off its ring, over on its side, along the pit, as high as five men ----------
const LUNG_ROLL = 7.7; // (its own radius: so far from the keel its middle goes)
const LUNG_STOPS = [[59, () => BODY.x > 62, 6], [70.4, () => BODY.x > 88 || (BODY.z < -12 && BODY.x > 82), 15], [84.4, () => BODY.x > 103 && BODY.y > 4, 19], [100.6, () => BODY.x > 120.6, 13]]; // where it sticks: [x, when it comes free, or after so many seconds]
function lungRollMake() {
  const L = lungL(), W = L.warm; // prettier-ignore
  W.set(0), (W.gone = true);
  const parts = [W.skin, ...W.ribs, ...W.leaves];
  return (LUNG.roll = { x: 46, y: 3, z: 0, v: 0, yaw: 0, phi: 0, t: 0, n: 0, wait: 0, mercy: 4, plug: 0, parts, from: parts.map(q => (q.mat ? new Float32Array(q.mat) : matMove(...q.at))) });
}
function lungRollGo() {
  if (LUNG.roll) return;
  sfx("lungTear", [42, 4, 0], 1), sfx("lungSnap", [40, 6, 0], 1), scoreHit("blow"), stageShake(1, 2);
  lungRollMake();
  LUNG.roll.fold = 0;
}
// out of a save, or when you stand up again: a good way behind you
function lungRollAt() {
  const S = LUNG.s, R = LUNG.roll || lungRollMake(), x = [46, 60, 74, 84.4, 100.6, 100.6][S.at]; // prettier-ignore
  Object.assign(R, { x, y: S.at ? LUNG_ROLL - 9.6 : R.y, yaw: S.at ? Math.PI / 2 : R.yaw, v: 0, wait: 0, mercy: 2.5, t: S.at ? 9 : R.t, n: LUNG_STOPS.filter(q => q[0] < x - 0.1).length });
  if (S.at > 1) lungMast(true);
  if (S.at > 3) Object.assign(R, { n: 4, plug: 1, x: 108, z: 5.4 });
  lungRollPlace(R);
}
const LUNG_M = [new Float32Array(16), new Float32Array(16), new Float32Array(16)];
function lungRollPlace(R) {
  const [A, B, C] = LUNG_M, w = 0.09 * Math.sin(R.phi * 1.3) * (R.plug ? 0 : 1), c = Math.cos(R.phi), s = Math.sin(R.phi), cy = Math.cos(R.yaw), sy = Math.sin(R.yaw), cw = Math.cos(w), sw = Math.sin(w); // prettier-ignore
  // (its own axis across the hall: turned by yaw, rolled round z, a little askew, where it is; before that its middle to nought)
  A.set([cy, 0, sy, 0, 0, 1, 0, 0, -sy, 0, cy, 0, -46 * cy, -3, -46 * sy, 1]);
  B.set([c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), matMul(B, A, C);
  B.set([cw, 0, sw, 0, 0, 1, 0, 0, -sw, 0, cw, 0, R.x, R.y, R.z, 1]), matMul(B, C, A);
  R.parts.forEach((q, i) => (matMul(A, R.from[i], (q.mat ||= new Float32Array(16))), vset(q.at, q.mat[12], q.mat[13], q.mat[14])));
  const L = lungL(), g = L.glow; // prettier-ignore
  vset(g.at, R.x + 9.5, 2.4, R.z), vset(L.glow2.at, R.x + 2, 9, R.z), vset(L.glow3.at, R.x + 9, -6, R.z);
}
function lungMast(now) {
  const L = lungL();
  if (LUNG.mast) return;
  LUNG.mast = { t: now ? 9 : 0 };
  L.bridgeStops.forEach(f => f(false));
  if (now) return void (L.bridge.hidden = L.mastpost.hidden = true);
  sfx("lungTear", [78, 2, 0], 1), sfx("lungSnap", [78, 0, 0], 1), stageShake(0.9, 1.6), scoreHit("blow");
}
function lungMastTick(dt) {
  const Q = LUNG.mast, L = lungL(); // prettier-ignore
  if (!Q || Q.t > 4) return;
  Q.t += dt;
  // the bridge goes down under it, the mast over before it
  const M = (L.bridge.mat ||= matMove(0, 0, 0)), a = 0.25 * Q.t; // prettier-ignore
  (M[0] = Math.cos(a)), (M[1] = -Math.sin(a)), (M[4] = Math.sin(a)), (M[5] = Math.cos(a)), (M[12] = 78 - 78 * Math.cos(a)), (M[13] = 78 * Math.sin(a) - 5.4 * Q.t * Q.t);
  const N = (L.mastpost.mat ||= matMove(0, 0, 0)), b = Math.min(1.5, 0.34 * Q.t * Q.t), c = Math.cos(b), s = Math.sin(b); // prettier-ignore
  (N[0] = c), (N[1] = -s), (N[4] = s), (N[5] = c), (N[12] = 78 - 78 * c + 9 * s), (N[13] = -9 + 78 * s + 9 * c);
  if (Q.t > 1.6) L.bridge.hidden = true;
  if (b >= 1.5 && !Q.down) ((Q.down = true), sfx("lungDrum", [88, -8, 0], 1), stageShake(0.6, 0.8));
}
function lungRollTick(dt) {
  const R = LUNG.roll, S = LUNG.s, b = BODY; // prettier-ignore
  if (!R || R.plug >= 1) return;
  R.t += dt;
  R.mercy -= dt;
  // it folds together, comes down on its side, and rolls: slowly, and hard with every pull
  R.yaw += clamp(Math.PI / 2 - R.yaw, 0, dt * 0.9);
  R.y += clamp(LUNG_ROLL - 9.6 - R.y, -dt * (1 + 3 * R.t), 0);
  if (R.y < -1.85 && !R.down) ((R.down = true), sfx("lungDrum", [R.x, -8, 0], 1), stageShake(0.8, 0.9));
  const Q = LUNG_STOPS[R.n], far = b.x - R.x; // prettier-ignore
  let to = R.t < 1 ? 0.6 : 2.5 + 4.4 * lungSurge() + clamp((far - 24) * 0.12, 0, 3);
  if (Q && R.x > Q[0] - 0.4) {
    to = 0;
    R.wait += dt;
    if (R.wait < dt * 1.5) (sfx("lungDrum", [R.x + 7, 0, -4], 1), stageShake(0.6, 0.7));
    if ((R.grT = (R.grT || 0) - dt) < 0) ((R.grT = 1.1), sfx("lungCreak", [R.x + 6, 2, -4], 0.9), stageShake(0.25, 0.8));
    if ((R.wait > 1.6 && Q[1]()) || R.wait > Q[2]) ((R.n++, (R.wait = 0)), R.n === 2 && lungMast());
  }
  R.v += (to - R.v) * Math.min(1, dt * (to ? 1.3 : 7));
  // the last stop: it goes for the hole in the wall, and it fits
  if (R.n === 4) {
    R.v = Math.max(R.v, 4);
    R.x = Math.min(108, R.x + R.v * dt), (R.z = Math.min(5.4, R.z + 3.4 * dt)), (R.phi += (R.v * dt) / LUNG_ROLL);
    if (R.x >= 108 && R.z >= 5.4) ((R.plug = 1), sfx("lungTear", [108, 0, 9], 1), sfx("lungStop", [108, 0, 9], 0.8), stageShake(1, 1.6), score("grief", 5), hudTell("Behind you it is suddenly quiet", 3));
  } else (R.x += R.v * dt), (R.phi += (R.v * dt) / LUNG_ROLL);
  lungRollPlace(R);
  if (R.v > 1) lungSfx("lungRoll", [R.x, -4, 0], 1, 0.4), (R.shT = (R.shT || 0) - dt) < 0 && ((R.shT = 0.5), stageShake(clamp(0.5 - Math.abs(far) * 0.016, 0.05, 0.4), 0.6));
  // it has you: it doesn't crush you, it is skin and air. It bowls you along before it
  if (R.mercy < 0 && b.x > 40 && b.z < 0 && b.z > -11.3 && b.y < 5.4 && far < 7.3 && far > -4 && !FIGHT.down) {
    R.mercy = 2.2;
    R.v = 0.4;
    sfx("lungFlap", null, 1), sfx("bodyFall", null, 1), stageShake(0.9, 0.8);
    LUNG.hold = LUNG.busy = null;
    if (ACT) useStop();
    // (along the walk, not over its rail)
    b.vx = b.vz = 0;
    b.x < 91 && b.x > 76 ? moveShove(12, 5.4, clamp(-9.8 - b.z, -1, 1)) : moveShove(b.x > 88 ? 5 : 9, 3.2, clamp(-9.8 - b.z, -1, 1) * 1.6);
    if (FIGHT.hp > 1 || S.falls) fightHurt(1, [b.x - 1, 1, b.z], true);
  }
}
// you went down: somebody has you by the collar of your coat, and you come to further on
function lungDragged() {
  const S = LUNG.s;
  if (++S.falls < 2) return void lungRollAt();
  S.falls = 0;
  if (S.at < 5) S.at++;
  lungRollAt();
  worldAfter(1, () => hudTell("Somebody has dragged you. You don't see who", 3.6));
}
// ---------- the youngest of the strippers: hands round a bar, and no more use to anybody ----------
function lungLennAt() {
  const S = LUNG.s, p = lungWho("lenn"); // prettier-ignore
  if (!p) return;
  if (S.lenn === "" && S.at < 1) (lungPut(p, 60.62, -10.2, -2.6), (p.crouchWant = 0.35), armTouch(p, 0, [60, 1.3, -10.8], [0, 0, 1], 0.1, 0.9, "palm"), armTouch(p, 1, [60, 1.1, -10.8], [0, 0, 1], 0.1, 0.9, "palm"), (S.lennBar = true));
  else if (S.lenn === "with" || S.lenn === "pipes" || S.lenn === "there") (S.freed || !S.hang ? ((p.hidden = true), (S.lenn = "saved")) : lungLennThere());
  else p.hidden = true;
}
function lungLennThere() {
  const p = lungWho("lenn");
  LUNG.s.lenn = "there";
  lungPut(p, 94.7, -9.4, 1.4), (p.crouchWant = 0.3);
}
function lungTakeLenn() {
  const p = lungWho("lenn");
  LUNG.s.lenn = "with";
  for (const i of [0, 1]) armRest(p, i, 0.2);
  p.crouchWant = 0;
  say(p, "I couldn't let go. I couldn't make them let go.", 2.4);
  armTouch(p, 0, o => lungReach(p, o), [0, 1, 0], 0.25, 0.4, "palm");
  handTouch(-1, { at: () => lungReach(p), n: [0, 1, 0], form: "loose" }, 0.25);
  worldAfter(1.5, () => (handFree(-1), p.arms && armRest(p, 0, 0.4)));
}
function lungLennTick(dt) {
  const S = LUNG.s, R = LUNG.roll, p = lungWho("lenn"); // prettier-ignore
  if (!p || p.hidden) return;
  if (S.lenn === "") {
    if (BODY.x > 50 && lungOnce("lenn")) say(p, "Don't leave me! Please. Please!", 3);
    if (R && R.x + 6.6 > p.x) ((S.lenn = "lost"), lungFact("lenn", "lost"), sfx("lungGone", p.pos, 1), (p.hidden = true));
  } else if (S.lenn === "with") {
    // a step behind you, and by the pipes in front of you: they know the way round
    if (p.x > 79.5 || BODY.x > 82) (S.lenn = "pipes"), say(p, "Here! Through the wall! It comes out on the other side!", 3), lungSend(p, [[81, -10], [83, -10.2], [83, -13], [85.8, -14.7], [89, -14.6], [91.9, -13], [91.9, -10]], 4.4, 0);
    else if ((LUNG.lennT = (LUNG.lennT || 0) - dt) < 0) ((LUNG.lennT = 0.35), lungSend(p, [[Math.min(81, Math.max(p.x + 0.4, BODY.x - 0.2)), clamp(BODY.z < -9.7 ? BODY.z + 0.85 : BODY.z - 0.85, -10.3, -8.9)]], 4.5, 0));
    LUNG.lennW = 0;
  } else if (S.lenn === "pipes" && (!p.path || (LUNG.lennW = (LUNG.lennW || 0) + dt) > 9)) {
    if (S.hang && !S.freed) (lungSend(p, [[94.6, -9.2]], 3.6, 1.4), say(p, "Mardu! It's on his legs. Help me. HELP me!", 3), (S.lenn = "there"));
    else lungHatch(p, 0);
  }
}
// behind the pipes there's a hatch, and their own boat
function lungHatch(p, wait) {
  if (p.id === "lunglenn") ((LUNG.s.lenn = "saved"), lungFact("lenn", "saved"));
  worldAfter(wait, () => (lungSend(p, [[92.4, -10.1], [91.9, -12.4], [90, -15.4]], p.id === "lunglenn" ? 3.4 : 1.9, Math.PI), worldAfter(7, () => (p.hidden = true))));
}
function lungFreed() {
  const S = LUNG.s, L = lungL(), p = lungWho("mardu"), l = lungWho("lenn"); // prettier-ignore
  S.freed = true;
  lungFact("mardu", "saved");
  vset(L.fallen.at, 97.4, 0, -9.0);
  sfx("lungClap", [96, 0.2, -10], 0.8);
  say(p, S.lenn === "there" ? "Lenn. You were in the boat. I put you in the boat myself. ...Six cells, friend. I owe you." : "There's a hatch behind the pipes. My people are through it. ...Six cells, I owe you.", 4.4);
  lungCells(6);
  p.sitting = false;
  worldAfter(1.1, () => (lungPut(p, 94.6, -9.9, 0), lungHatch(p, 0)));
  if (S.lenn === "there" && l) lungHatch(l, 1.6);
}
function lungRun(dt) {
  const S = LUNG.s, L = lungL(), x = BODY.x, R = LUNG.roll; // prettier-ignore
  if (LUNG.mode !== "pull") return;
  LUNG.pt += dt;
  const t = LUNG.pt % LUNG_SURGE, side = clamp((LUNG_HOLE - x) / 3, -1, 1), shut = R && R.plug ? (x < 122 ? 0.15 : 0.7) : 1; // prettier-ignore
  LUNG.pull = (0.42 + 0.58 * lungSurge()) * side * shut;
  LUNG.k += ((S.how === "took" ? 0 : 0.35 + 0.25 * lungSurge()) - LUNG.k) * Math.min(1, dt);
  const n = Math.floor(LUNG.pt / LUNG_SURGE);
  if (n !== LUNG.surged && t > 0.2) ((LUNG.surged = n), sfx("lungDraw", null, 0.9 * shut), stageShake(0.2 * shut, 1.2));
  if (t > 1.6 && t < 3.6) (LUNG.shT = (LUNG.shT || 0) - dt) < 0 && ((LUNG.shT = 0.5), stageShake((0.16 + 0.2 * lungSurge()) * shut, 0.6));
  if (S.at >= 3 && !fact("grand.lung") && PLACES.gather) worldNear("gather"); // (her yard is made while you still have the hall behind you, a little a frame)
  lungRollTick(dt), lungMastTick(dt), lungLennTick(dt);
  // the walk goes under it, piece by piece
  for (const d of L.decks) {
    if (d.fall) {
      d.v += 9.8 * dt, (d.fall += d.v * dt);
      const M = (d.m.mat ||= matMove(...d.m.at)), a = d.tilt * Math.min(1.2, d.fall * 0.25); // prettier-ignore
      (M[0] = Math.cos(a)), (M[1] = Math.sin(a)), (M[4] = -Math.sin(a)), (M[5] = Math.cos(a)), (M[13] = -d.fall);
      if (d.fall > 9) ((d.m.hidden = true), (d.fall = 0), (d.gone = true));
      continue;
    }
    if (!d.gone && R && R.x + 3.4 > d.x1 && (d.x1 < 85 || S.at > 2)) lungDrop(d);
  }
  // where you are; once there, that is where you begin again
  const at = x > 127.8 ? 5 : x > 120.4 ? 4 : x > 104 && BODY.y > 5 ? 3 : x > 93 && x < 104 && BODY.y > -0.3 ? 2 : x > 79.5 && x < 84 && BODY.ground ? 1 : 0; // prettier-ignore
  if (at > S.at && BODY.ground) ((S.falls = 0), lungSnapRun(at));
  if (S.at >= 3 && !LUNG.railGone && x > 107 && t > 1.6) ((LUNG.railGone = true), sfx("lungTear", [112, 6, -8], 0.6), stageShake(0.6, 0.8));
  if (S.with && x > 126 && !S.passed) lungPassTick(dt);
}
function lungDrop(d) {
  d.fall = 0.001;
  d.v = 0.4;
  d.tilt = (hash(d.x0) > 0.5 ? 1 : -1) * 0.5;
  d.stops.forEach(f => f(false));
  sfx("lungTear", [d.m.at[0], 0, -9.6], 0.5);
  stageShake(clamp(0.5 - Math.abs(BODY.x - d.m.at[0]) * 0.03, 0.05, 0.4), 0.5);
  if (MOVE.ok[0] < d.x1 + 0.6) { const n = lungL().decks.find(q => !q.fall && !q.gone && q.x0 >= d.x1 - 0.1 && q.x1 < 85), nx = n ? n.x0 + 0.8 : d.x0 > 85 ? 106 : 80.4; for (const v of [MOVE.ok, MOVE.ok2]) vset(v, nx, 0, -10); } // prettier-ignore
}
// ---- the ones who came along: you hold the clap door, they go by under it, and somebody counts ----
const LUNG_PASS = ["nahla", "teo", "ikka", "abe", "pell", "rue", "bo", "dan", "miri", "sefa"], LUNG_COUNT = ["", "Two.", "Three. Mind the pot.", "Seven.", "Nine.", "Eleven.", "Fourteen.", "Sixteen.", "Eighteen.", "Nineteen."]; // prettier-ignore
const LUNG_STAND = [[146.6, -2.4], [146.2, 2.4], [145.7, -2.4], [144.6, 2.4], [144.8, -2.4], [143.8, 2.4], [143.9, -2.4], [143, 2.4], [143, -2.3], [142.9, 1.6]]; // (along the walls: the middle is yours)
function lungPassReady() {
  const S = LUNG.s;
  if (!S.with || LUNG.pass) return;
  LUNG.pass = { t: 0, n: 0, out: 0 };
  LUNG_PASS.forEach((id, i) => { const p = lungWho(id); if (p) lungPut(p, 130.95 + (i % 3) * 0.72, i % 2 ? 2.3 : i < 5 ? -2.4 : 2.7, i % 2 ? -Math.PI / 2 : Math.PI / 2); }); // prettier-ignore
}
function lungPassTick(dt) {
  const S = LUNG.s, L = lungL(), Q = LUNG.pass; // prettier-ignore
  if (!Q) return lungPassReady();
  if (LUNG.held !== 1) return;
  Q.t += dt;
  if (Q.t > 0.5 + Q.n * 0.95 && Q.n < LUNG_PASS.length) {
    const i = Q.n++, p = lungWho(LUNG_PASS[i]), m = lungWho("miri"); // prettier-ignore
    if (p) (p.crouchWant = 0.15), lungSend(p, [[132.6, 0.35 * (i % 2 ? 1 : -1)], [135.6, 0.1], [141, 0], [142.7, LUNG_STAND[i][1] < 0 ? -0.5 : 0.5], LUNG_STAND[i]], 1.7, 0);
    if (LUNG_COUNT[i] && m) say(m, LUNG_COUNT[i], 1.1);
  }
  if (Q.n >= LUNG_PASS.length && Q.t > 0.5 + Q.n * 0.95 + 2.6) {
    S.passed = true;
    LUNG.held = -1;
    LUNG.hold = null;
    if (ACT && ACT.touch.bar) useStop();
    lungFact("saved", 19);
    hudLine("The car");
    lungToll("lung.people");
  }
}
// ---------- home ----------
// ---------- four: the ride home. You shut the door, and whoever came along stands in it with you. You walk about in it, look out, talk ----------
const LUNG_RIDERS = [["miri", 151.95, -0.75], ["sefa", 152.0, 0.72], ["dan", 150.95, 0.85]];
// what each says when you turn to them on the way
const LUNG_ONWAY = {
  sefa: ["The others come with the next one. The small ones first, I said, and then the small ones wouldn't let go of Nahla.", "I brought the grease. I don't know what I thought I'd grease.", "Does she shout, your lady? No. They never do."],
  dan: ["Somebody has to know how it ends. ...It doesn't, does it.", "I'd like to go back once and tell my uncle's hook on the wall."],
};
// you turn to one of them on the way: a line, no picture taken from you. The little one gives you her hand, till you walk off with it
const lungOnwaySay = id => (id === "miri" ? (LUNG.hers || LUNG.away.st !== "go" || len2(BODY.x - lungWho(id).x, BODY.z - lungWho(id).z) > 1.4 ? "" : "Take her hand") : LUNG_ONWAY[id] ? "Talk" : "");
function lungOnway(id) {
  const p = lungWho(id), T = LUNG_ONWAY[id]; // prettier-ignore
  personLook(p, "you");
  if (T) return (p.on = ((p.on ?? -1) + 1) % T.length), say(p, T[p.on], 3.4);
  LUNG.hers = p;
  // (she comes up to you first: her arm is short)
  const x = p.x - BODY.x, z = p.z - BODY.z, l = len2(x, z) || 1; // prettier-ignore
  if (l > 0.85) lungSend(p, [[BODY.x + (x / l) * 0.78, BODY.z + (z / l) * 0.78]], 1, Math.atan2(-z, -x)), personLook(p, "you");
  armTouch(p, 0, o => lungReach(p, o), [0, 1, 0], 0.6, 0.3, "palm");
  worldAfter(0.75, () => LUNG.hers === p && handTouch(-1, { at: () => [lungReach(p)[0], LUNG_REACH[1] + 0.05, LUNG_REACH[2]], n: [0, 1, 0], form: "loose" }, 0.35)); // (the press lets go of its own hand first)
  say(p, "You didn't let go. In the hall. I counted.", 2.8);
}
function lungHome2() {
  const S = LUNG.s, L = lungL(); // prettier-ignore
  if (S.home2) return;
  S.home2 = true;
  lungFact("folk", S.folk), lungFact("saved", S.with ? 19 : 0), lungFact("end", S.end);
  hudLine("");
  score(S.with ? "warm" : "grief", 3);
  typeof ringCalm === "function" && ringCalm();
  if (S.with) for (const [id, x, z] of LUNG_RIDERS) { const p = lungWho(id); p && lungPut(p, x, z, Math.PI); } // prettier-ignore
  lungAway();
}
// they come in behind you, as long as the door is open
function lungAboard() {
  if (!LUNG.s.with || LUNG.s.boarded) return;
  LUNG.s.boarded = true;
  LUNG_RIDERS.forEach(([id, x, z], i) => { const p = lungWho(id); if (p) worldAfter(i * 1.1, () => LUNG.s.home2 || lungSend(p, [[148.4, 0], [150.7, 0], [x, z]], 1.2, Math.PI)); }); // prettier-ignore
}
// the car goes; when her yard is there to come home to, you are in it: the same car, the same step (also out of a save made just then)
function lungAway() {
  const S = LUNG.s, L = lungL(), car = L.car, home = PLACES.gather, who = id => lungWho(id), A = (LUNG.away = { t: 0, st: "shut", said: 0 }); // prettier-ignore
  if (home) worldNear("gather", true);
  if (S.with) for (const id of LUNG_PASS) { const p = who(id); if (p && !LUNG_RIDERS.some(q => q[0] === id)) p.hidden = p.pos[0] > 149.6; } // prettier-ignore
  if (car && car.door) doorSet(car.door, false);
  for (const m of [L.sky2, L.hulls, L.yard]) m.hidden = false;
  A.say = S.with
    ? [[2.5, "miri", "It goes the wrong way. It only goes out.", 2.8], [7, "sefa", "Nineteen. I counted at the door, and she counted at the door.", 3.2], [12.5, "dan", "There's lights. Past the glass. ...They aren't on a wall.", 3.4], [18, "miri", "Who's blowing?", 2], [21, "sefa", "Nobody, love. This is what quiet is.", 3], [26, "dan", "That one's yellow. Is that a stove?", 2.8]]
    : [[4, "", { lost: "You're quiet. I can hear it in your bag. It's still moving. Put your hand on it till it stops.", thin: "You're breathing with her. In, and in. You'll lose that by morning.", stay: S.end === "left" ? "Empty hands have a sound as well." : "All of it. And the crate hasn't come back with you. ...I'll think about what I think of that." }[S.folk], 4], [13, "", "There's my lamp. Can you see it? I leave it on.", 3]]; // prettier-ignore
  A.long = S.with ? 31 : 18;
  worldAfter(1.8, () => stageTitle("", { out: "Nineteen, by her count", lost: "Behind you it is quiet", thin: "Behind you it breathes, shorter", stay: S.end === "left" ? "Behind you it breathes" : "Behind you something hums" }[S.folk], 3)); // prettier-ignore
}
function lungAwayTick(dt) {
  const A = LUNG.away, L = lungL(), S = LUNG.s, car = L.car, home = PLACES.gather; // prettier-ignore
  if (S.passed && !S.home2) lungAboard();
  if (!A || A.st === "over") return;
  A.t += dt;
  if (A.st === "shut") {
    if (car && car.door && car.door.open > 0.02 && A.t < 8) return;
    Object.assign(A, { st: "go", t: 0 });
    sfx("gatcar", null, 0.8), stageShake(0.4, 1);
    if (BODY.x < 150.3) (bodyPlace(151, 0, 0), stageFade(0, 0.01), stageFade(1, 0.8)); // (nobody is left on the sill)
  }
  const H = LUNG.hers;
  if (H && (len2(BODY.x - H.x, BODY.z - H.z) > 1.5 || A.t > A.long - 0.6)) ((LUNG.hers = null), handFree(-1), armRest(H, 0, 0.4));
  LUNG.riseTo = LUNG.hers ? -0.22 : 0; // (you bend down to her a little)
  // it swings on its line; outside the lights slide by, and hers comes nearer
  const k = clamp(A.t / A.long, 0, 1);
  LUNG.tiltTo = 0.018 * Math.sin(A.t * 1.1) + 0.008 * Math.sin(A.t * 2.7);
  if ((A.shT = (A.shT || 0) - dt) < 0) ((A.shT = 1.1 + hash(A.t)), stageShake(0.07 + 0.06 * hash(A.t * 3), 0.9), sfx("lungRoll", null, 0.15));
  if (car && car.lamp) car.lamp.on = 0.8 + 0.2 * Math.sin(A.t * 9) * Math.sin(A.t * 2.3);
  L.sky2.at[2] = -9 + 18 * k, (L.hulls.at[2] = -46 + 92 * k), vset(L.yard.at, lerp(225, 172, smooth(k)), -6 + 5 * k, lerp(-30, 4, smooth(k)));
  for (; A.said < A.say.length && A.t > A.say[A.said][0]; A.said++) {
    const [, id, words, secs] = A.say[A.said], p = id && lungWho(id); // prettier-ignore
    p ? (say(p, words, secs), personLook(p, id === "dan" || id === "miri" ? [170, 1.4, 0] : "you")) : lungRing(words, secs);
  }
  if (A.t < A.long || (home && A.t < A.long + 16 && !worldReady("gather"))) return;
  A.st = "over";
  const end = () => (score("none", 4), typeof grandDone === "function" && grandDone("lung"));
  if (!home || !worldReady("gather")) return end();
  // the same floor under you: only what is outside the door is another
  const with_ = S.with ? LUNG_RIDERS.map(([id]) => [id, lungWho(id)]).filter(q => q[1]).map(([id, p]) => [id, p.x - 85, p.z + 14, p.yaw]) : []; // prettier-ignore
  worldJoin("gather", { move: [-85, 0, 14], then: () => {
    BODY.fresh = true; // (no picture on the way from there to here)
    end();
    sfx("gatseat", null, 0.7), stageShake(0.5, 1);
    const put = () => with_.forEach(([id, x, z, yaw]) => { const p = typeof gatherTake === "function" && gatherTake("lung" + id); if (p) (personStand(p), (p.sitting = false), (p.sit = 0), personPlace(p, x, z, yaw), personLook(p, "you")); }); // prettier-ignore
    callSafe("lung folk", put), worldAfter(0.1, put); // (her day puts them elsewhere once, as you come in)
    worldAfter(1.6, () => PLACE.doors.car && doorSet(PLACE.doors.car, true));
    with_.forEach(([id], i) => worldAfter(3 + i * 1.2, () => { const p = gatherWho("lung" + id); if (p) personWalk(p, [[65.6, 14], [63, 14], [59.6, 13.4 + i * 0.9]], 1.1, Math.PI); })); // prettier-ignore
    if (with_.length) worldAfter(16, () => GATHER.shown || with_.forEach(([id]) => gatherBack("lung" + id)));
  } }); // prettier-ignore
}

// ---------- how the place begins ----------
const lungNew = () => ({ told: {}, gone: [], strip: "", zone: 0, dogs: 0, end: "", how: "", folk: "", with: false, crate: "", hall: false, home: false, gate: false, lift: false, strap: false, sail: false, run: false, at: 0, shut: [0, 0, 0], off: [0, 0], open: false, cap: "", lenn: "", falls: 0 });
function lungReady() {
  const P = PLACE, L = P.L, D = P.doors, S = (LUNG.s = lungNew()); // prettier-ignore
  Object.assign(LUNG, { t: 4, n: 0, mode: "breath", pull: 0, dark: 0, black: false, hold: null, busy: null, first: null, tear: null, roll: null, away: null, hers: null, come: null, hands: false, tilt: 0, tiltTo: 0, rise: 0, riseTo: 0, lean: 0, leanTo: 0, dogK: 0, leafK: [0, 0], ride: false, sv: 0, furl: 0, made: false, work: null, foes: [], fly: null, runT: 0, pt: 0, surged: -1, held: -1, pass: null, seenT: 0, cue: "", snd: null, clock: 0, amp: 1, railGone: false }); // prettier-ignore
  // what is solid and can go
  const stop = (...a) => raidStop(...a);
  for (const f of L.flaps) f.stop = f.x < 131 ? stop(f.x - 0.05, 0, -0.95, f.x + 0.05, 1.12, 0.95) : stop(f.x - 0.05, 0, -0.95, f.x + 0.05, 2.2, 0.95);
  stop(129.4, 1.2, -0.95, 129.9, 2.3, 0.95);
  stop(40, -5, -11, 120, -4.9, 11); // (who falls is caught long before this; without a floor the engine holds you in the air)
  for (const d of L.decks) d.stops = [stop(d.x0, -0.3, d.z0, d.x1, 0, d.z1), ...(d.rail ? [stop(d.x0, 0, d.z1 - 0.1, d.x1, 1.02, d.z1)] : [])];
  L.bridgeStops = [stop(76.9, -0.32, -8.2, 79.1, 0, 8.2), stop(77.7, 0, -0.3, 78.3, 13.5, 0.3), stop(77.55, 0, -0.42, 78.45, 1.35, 0.42)];
  L.liftStop = stop(86.96, 0, -15.6, 87.14, 2.35, -13.8);
  L.gateStop = stop(70.92, 0, -11, 71.08, 2.5, -8.2);
  L.strapStop = stop(81.4, 0, 8.6, 82.6, 0.75, 10.1);
  L.plantStop = stop(147.64, 0, -2.58, 148.76, 0.8, -1.82);
  // ---- things to hold on to ----
  for (const b of LUNG_BARS) {
    const u = lungUse(b.at, () => (Math.abs(BODY.y - b.y) < 0.8 && !LUNG.hold ? "Hold on" : ""), () => lungGrab(b), { near: 1.7, touch: { at: b.at, n: b.n, form: "hook", hold: 1e9, time: 0.22, stand: b.stand, bar: true } }); // prettier-ignore
    u.bar = b;
  }
  // ---- the mouth ----
  lungUse([148.2, 0.7, -1.85], () => (!S.crate ? "Read the lid" : ""), () => { hudTell("Air plant, one, from your own ship. In Toll's hand: \"Paid beforehand. Yours when I have the valve.\"", 5.5); S.told.crate = true; }, { near: 1.7, touch: { at: [148.2, 0.8, -1.86], n: [0, 1, 0], form: "flat", hold: 0.8 } }); // prettier-ignore
  lungUse([143.6, 1.5, 2.95], () => "Look at the strokes", () => hudTell("Six and a half, three, six and a half, four. Somebody stood here and counted.", 4.5), { near: 1.5 });
  // ---- the hall ----
  lungUse([70.55, 1.15, -10.6], () => (S.gate || BODY.x > 71 ? "" : "Turn the wheel"), () => ((S.gate = true), sfx("rattle", [71, 1, -9.6], 1), hudTell("The gate goes up. This way is open now", 3)), { near: 1.8, secs: 1.6, loud: 9 });
  lungUse([71.4, 1.2, -9.6], () => (S.gate || BODY.x < 71 ? "" : "Try the gate"), () => hudTell("Its wheel is on the other side", 2.6), { near: 1.6 });
  lungUse([82, 0.8, 9.2], () => (S.strap ? "" : "Cut the strap"), () => { S.strap = true; L.strap.hidden = true; L.strapStop(false); for (const q of L.loose) q.tied = false; hudTell("Nothing holds the plates now but the still", 3.4); }, { near: 1.8, secs: 1.4, loud: 5 }); // prettier-ignore
  lungUse(() => [L.sail.at[0], LUNG_G + 1.4, 10.4], () => (S.sail || BODY.y < 5 ? "" : "Let the sail down"), () => ((S.sail = true), sfx("lungFlap", L.sail.at, 1), hudTell("It goes when the breath goes in. Stay on it", 3.4)), { near: 1.7, secs: 0.8 }); // prettier-ignore
  // ---- the pipes ----
  L.pipes.forEach((q, i) => lungUse([q.x, 2.0, q.z], () => (S.lift ? "" : S.shut[i] ? "Open the plate" : "Shut the plate"), () => { S.shut[i] ^= 1; sfx("lungClap", [q.x, 1.6, q.z], 0.4); S.shut[0] + S.shut[1] + S.shut[2] === 3 ? hudTell("Only one way left for it to go", 3) : lungOnce("pipe") && hudTell("The breath looks for another pipe", 3); }, { near: 1.7, touch: { at: [q.x, 1.98, q.z + 0.08], n: [0, 0, 1], form: "flat", hold: 0.3 } })); // prettier-ignore
  lungUse([87.2, 1.2, -14.7], () => (S.lift ? "" : "Lift it"), () => hudTell(isFrom("tinker") ? "Too heavy for hands. The pipe above it lifts it, when enough breath comes that way" : "Too heavy. A pipe comes down to it from the wall", 3.6), { near: 1.6 });
  // ---- the valve ----
  const atRing = () => !S.end && BODY.x > 31 && Math.abs(BODY.z) < 5.5 && BODY.y < 2;
  lungUse([36.2, 0.85, 0], () => (atRing() && S.dogs < 2 ? (S.dogs ? "Throw off the upper dogs" : "Throw off the lower dogs") : ""), () => { LUNG.dogK = 0; S.dogs = isFrom("tinker") ? 2 : S.dogs + 1; sfx("lungSnap", [36.3, 0.8, 0], 0.5); if (S.dogs > 1) (lungToll("lung.heart"), hudLine("The leaves hang free. What you do with them is up to you")); }, { near: 2.3, secs: () => (isFrom("tinker") ? 1.3 : 1.9), only: lungStill, off: "It breathes on them. They sit fast until it's still", lean: 0.5, hands: () => { const y = S.dogs ? 1.02 : 0.62; return [() => [L.dogs[0].at[0] - 0.08, y + 0.06, -0.5], () => [L.dogs[1].at[0] - 0.08, y + 0.06, 0.5]]; }, tick: k => (LUNG.dogK = k), over: () => (LUNG.dogK = 0) }); // prettier-ignore
  for (const i of [0, 1]) {
    const s2 = i ? 1 : -1, m = L.leaf[i]; // prettier-ignore
    lungUse([36.5, 1.7, s2 * 0.95], () => (atRing() && S.dogs > 1 && !S.off[i] && !S.with ? (S.off[1 - i] ? "Pull the last leaf. It stops" : "Pull this leaf off its pin") : ""), () => lungLeafSet(i, 1), { near: 2.5, secs: 2.6, loud: 6, only: lungStill, off: "It breathes against you. Wait until it's still", lean: 1, hands: () => [() => [m.at[0] - 0.12, 1.5, s2 * 0.5 - 0.2], () => [m.at[0] - 0.12, 1.5, s2 * 0.5 + 0.25]], tick: (k, on) => { LUNG.leafK[i] = k; if (on && Math.random() < 0.03) sfx("lungCreak", [36.5, 2, s2], 0.3); }, over: () => (LUNG.leafK[i] = 0) }); // prettier-ignore
    lungUse([35.95, 1.4, s2 * 3.5], () => (atRing() && S.off[i] && !S.with ? "Lift the leaf back on its pin" : ""), () => lungLeafSet(i, 0), { near: 2.3, secs: 2.4, lean: -0.4, hands: () => [[35.9, 1.2, s2 * 3.5 - 0.25], [35.9, 1.2, s2 * 3.5 + 0.25]] }); // prettier-ignore
  }
  lungUse(() => [L.plant.at[0] - 0.4, 0.7, L.plant.at[2]], () => (atRing() && S.crate === "home" ? "Push your own air plant under the ring" : ""), () => { S.crate = "in"; lungCrate(); LUNG.crateK = 0; sfx("lungClap", [35, 0.5, -2.6], 0.6); S.told.plant = true; hudTell("Its pipes find the ring by themselves. Your ship won't go far again", 4.6); lungNow(); lungSnap(9); }, { near: 2.3, secs: 3.4, roam: 2.6, lean: -0.8, from: () => LUNG.crateK || 0, hands: () => [() => [L.plant.at[0] - 0.62, 0.55, L.plant.at[2] - 0.2], () => [L.plant.at[0] - 0.62, 0.55, L.plant.at[2] + 0.2]], tick: (k, on) => { const x = L.crateAt[0] + 1.5 * Math.max(k, LUNG.crateK || 0), d = x - L.plant.at[0]; LUNG.crateK = Math.max(k, LUNG.crateK || 0); if (on && d > 0) ((L.plant.at[0] = x), BODY.x < x - 0.5 && (BODY.x += d), lungSfx("lungRoll", L.plant.at, 0.4, 0.4)); } }); // prettier-ignore
  lungUse(() => { const p = lungWho("miri"); return p && !p.hidden ? [p.pos[0], 0.95, p.pos[2]] : [0, -9, 0]; }, () => (S.how === "took" && S.told.came && !S.with && !S.end ? "Take her hand. There's room in the car" : ""), lungBring, { near: 2.2, secs: 0.8, hands: () => { const p = lungWho("miri"); return [() => lungReach(p), () => [USE_CAM.eye[0] + Math.cos(BODY.yaw) * 0.3 - Math.sin(BODY.yaw) * 0.25, BODY.y + 0.95, USE_CAM.eye[2] + Math.sin(BODY.yaw) * 0.3 + Math.cos(BODY.yaw) * 0.25], [0, 1, 0], "loose"]; } }); // prettier-ignore
  lungUse([39.3, 1.2, -9.5], () => (S.open || S.run ? "" : S.how ? "Draw the bolts" : "Draw the bolts, and leave the valve where it is"), lungEnd, { near: 2.0, secs: () => (S.how ? 1.8 : 3.8), loud: 5, lean: 0.4, hands: () => [() => [39.08, 0.78, L.bolts.at[2] + 0.36], () => [39.08, 1.58, L.bolts.at[2] + 0.36]], tick: k => { L.bolts.at[2] = -9.7 + 0.55 * k; if (!S.how && k > 0.12 && lungOnce("leaving")) lungToll("lung.left"); }, over: () => (L.bolts.at[2] = -9.7) }); // prettier-ignore
  lungUse([24.05, 1.1, 0], () => (D.warm.want ? "" : "Open the door"), () => doorSet(D.warm, true), { near: 1.9 });
  lungUse([12, 1.1, 9.05], () => (D.wash.want ? "" : "Open the door"), () => doorSet(D.wash, true), { near: 1.8 });
  // ---- people ----
  lungTalkTo("sefa", () => S.home && !(S.wash && !S.told.wash && !lungIn(7, 9.5, 17, 15.5)), () => (S.wash && lungIn(7, 9.5, 17, 15.5) ? lungWashTalk() : lungSefaTalk()));
  lungTalkTo("dan", () => S.home, () => (S.wash && lungIn(7, 9.5, 17, 15.5) ? lungWashTalk() : lungTree({ start: "a", nodes: { a: { by: "dan", say: [lungOnce("dan") ? "This'll be a sail. For the car up in the hall. My uncle rode it. He was going to come back and tell us." : "Is it true there's a dark outside the wall with nothing holding it up?"], opts: [["What's past the hall, do you think?", "b"], ["I'll let you work", ""]] }, b: { by: "dan", say: ["Somebody has to know how it ends. I'd go. I'd want to come back, though. Is that a thing people do?"] } } })));
  lungTalkTo("miri", () => S.home && !(S.how === "took" && !S.with), lungMiriTalk);
  lungTalkTo("ikka", () => S.home, lungIkkaTalk, 2.6);
  const abe = () => LUNG.s.cap === "have"; // (it blew past you in the hall)
  for (const id of ["bo", "nahla", "teo", "pell", "rue", "abe", ...LUNG_TABLE]) {
    const L2 = FOLK["lung" + id].lines;
    lungUse(() => { const p = lungWho(id); return p && !p.hidden ? [p.pos[0], p.neck.p[1], p.pos[2]] : [0, -9, 0]; }, () => (S.home && !S.end ? (id === "abe" && abe() ? "Give him his cap" : "Talk") : ""), () => { const p = lungWho(id); if (id === "abe" && abe()) return lungCapBack(p); p.ln = ((p.ln ?? -1) + 1) % L2.length; personLook(p, "you"); say(p, L2[p.ln], 3.6); worldAfter(5, () => personLook(p, null)); }, { near: 2.2 }); // prettier-ignore
  }
  // ---- the way out ----
  lungUse([95.75, 0.45, -10.2], () => (S.run && S.hang && !S.freed ? "Lift the plate off him" : ""), lungFreed, { near: 2.6, secs: () => (S.lenn === "there" ? 1.3 : 2.5), lean: 0.5, hands: () => [() => [95.6, L.fallen.at[1] + 0.1, -9.7], () => [96.2, L.fallen.at[1] + 0.1, -9.7], [0, 1, 0]], tick: k => (L.fallen.at[1] = 0.24 + 0.4 * k), over: done => done || (L.fallen.at[1] = 0.24) }); // prettier-ignore
  lungUse(() => { const p = lungWho("lenn"); return p && !p.hidden ? [p.pos[0], 1.1, p.pos[2]] : [0, -9, 0]; }, () => (S.run && S.lenn === "" ? "Take the hand" : ""), lungTakeLenn, { near: 2.4 }); // prettier-ignore
  lungUse([133.7, 1.35, 0.9], () => (S.with && S.run && !S.passed && LUNG.pass && LUNG.held !== 1 ? "Hold the clap door up" : ""), () => ((LUNG.held = 1), (LUNG.hold = LUNG_BARS[0]), (LUNG.holdT = 0), hudTell("Hold it. They're coming through. Walk, and it drops", 3)), { near: 2.2, touch: { at: [133.55, 1.62, 0.9], n: [0, 0, 1], form: "flat", hold: 1e9, time: 0.25, stand: [133.5, 1.5], bar: true } }); // prettier-ignore
  lungUse(() => [L.car.at[0] + 0.3, 1.2, -0.62], () => (S.run && !S.home2 && BODY.x > 150.15 ? (S.with && !S.passed ? "" : "Shut the door") : ""), lungHome2, { near: 2.4 });
  lungUse([19.0, 1, 2.35], () => (S.home && !S.fed && !S.run ? "Eat" : ""), () => { S.fed = true; FIGHT.hp = FIGHT.max; const k = lungWho("ikka"); if (k) say(k, S.how === "took" ? "It's still hot." : "Put the bowl down before the in. There. Now you've eaten here.", 3.4); }, { near: 1.9, secs: 2.6, hands: () => [() => [L.bowl.at[0], L.bowl.at[1] + 0.03, L.bowl.at[2] - 0.1], () => [L.bowl.at[0], L.bowl.at[1] + 0.03, L.bowl.at[2] + 0.1], [1, 0, 0], "hook"], tick: lungBowl, over: () => lungBowl(0) }); // prettier-ignore
  lungUse(() => (S.cap === "lies" ? L.flies[0].m.at : [0, -30, 0]), () => (S.cap === "lies" ? "Pick up the cap" : ""), () => { S.cap = "have"; L.flies[0].m.hidden = true; hudTell("Sewn out of sail. Somebody's warm head was in it", 3.4); }, { near: 2.2 }); // prettier-ignore
  if (L.car && L.car.door) worldAfter(1.4, () => doorSet(L.car.door, true));
  lungCrate();
}
// ---------- the clock of the place ----------
function lungTick(dt) {
  const L = PLACE.L, S = LUNG.s, D = PLACE.doors; // prettier-ignore
  if (!S) return;
  LUNG.dt = dt;
  LUNG.clock += dt;
  if (LUNG.mode === "breath") {
    LUNG.t += dt;
    // (as you come out into the hall for the first time it is between two breaths, and it waits for you)
    if (!S.hall && !LUNG.first && LUNG.t > 16.6 && lungIn(103, -11, 122, -8, LUNG_G)) LUNG.t = Math.min(LUNG.t, 17.4);
    if (LUNG.t >= LUNG_ALL) ((LUNG.t -= LUNG_ALL), LUNG.n++);
    const cue = LUNG.t > LUNG_ALL - 1.7 ? "in" : LUNG.t > LUNG_REST - 1.6 && LUNG.t < LUNG_REST ? "out" : "";
    if (cue !== LUNG.cue) { LUNG.cue = cue; if (cue && LUNG.n + LUNG.t / 20 > 0.3) lungCue(cue); } // prettier-ignore
  }
  // its light goes out when its heart does, lamp by lamp; one leaf: half of it
  const dark = S.how === "took" ? 1 : 0;
  LUNG.dark = clamp(LUNG.dark + clamp(dark - LUNG.dark, -dt, dt * 0.22), 0, 1);
  lungShow(dt), lungFlaps(dt), lungLooseTick(dt), lungSail(dt), lungValve(), lungFirstTick(dt), lungTearTick(dt), lungRun(dt), lungAwayTick(dt), lungBreathSound(dt);
  lungBody(dt);
  if (LUNG.fly) LUNG.fly(dt);
  // dampers, the plate, the gate
  L.pipes.forEach((q, i) => ((q.k += clamp(S.shut[i] - q.k, -dt * 3, dt * 3)), (q.m.at[1] = 2.1 - 0.56 * q.k)));
  const all = S.shut[0] + S.shut[1] + S.shut[2] === 3, w = lungWind(88); // prettier-ignore
  if (all && w > 0.4 && !S.lift) ((LUNG.liftK = (LUNG.liftK || 0) + dt * 0.7 * w), lungSfx("lungWhistle", [87, 3, -15], 0.7, 0.9), LUNG.liftK > 0.95 && ((S.lift = true), sfx("lungSnap", [87, 2.4, -14.7], 0.6), hudTell("It catches at the top", 2.4)));
  else if (!S.lift) LUNG.liftK = Math.max(0, (LUNG.liftK || 0) - dt * 1.4);
  L.lift.at[1] = 2.3 * smooth(S.lift ? 1 : LUNG.liftK || 0);
  L.liftStop((S.lift ? 1 : LUNG.liftK || 0) < 0.8);
  L.gate.at[1] += clamp((S.gate || S.run ? 2.42 : 0) - L.gate.at[1], -dt, dt * 1.7);
  L.gateStop(L.gate.at[1] < 1.9);
  if (S.run && L.gate.at[1] < 2) L.gate.at[1] = 2.42;
  if (FIGHT.place !== PLACE) return;
  // nobody walks about with a gun up among people at their table, or while he only looks
  const calm = (LUNG.first || LUNG.tear || LUNG.hands || LUNG.away || S.how === "took" && !S.run || LUNG.hold || (BODY.x < 39 && !S.run)) && !GUN.held && !GUN.firing; // prettier-ignore
  LUNG.low = clamp((LUNG.low || 0) + (calm ? dt : -dt * 3) / 0.6, 0, 1);
  if (LUNG.low > 0) GUN.up = Math.min(GUN.up, 1 - LUNG.low);
  lungFoesTick(dt), lungZone(), lungStory(dt);
  if (LUNG.force > 0.55 && !LUNG.hold && (LUNG.shT = (LUNG.shT || 0) - dt) < 0) ((LUNG.shT = 0.5), stageShake(0.05 + 0.1 * LUNG.force, 0.6));
}
const lungSfx = (name, at, v, every) => { const k = "_" + name; if ((LUNG[k] || 0) > LUNG.clock) return; LUNG[k] = LUNG.clock + every; sfx(name, at, v); }; // prettier-ignore
// what happens where
function lungStory(dt) {
  const S = LUNG.s, D = PLACE.doors, L = PLACE.L; // prettier-ignore
  if (LUNG.first || TALK.on || FIGHT.down || S.run) return;
  if (S.open && !LUNG.tear && ((LUNG.openT = (LUNG.openT || 0) + dt) > 20 || BODY.x > 40.7) && BODY.x > 24) return lungBreak();
  // the mouth: she speaks, and you see what the breath is before it can hurt you
  if (!S.told.start && LUNG.clock > 2.2) {
    S.told.start = true;
    lungToll("lung.in");
    if (typeof ringRule === "function") ringRule({ id: "lung", secs: 1800, spare: () => lungAgain() });
    hudLine("The clap door opens when it breathes in");
  }
  if (!S.told.breath && lungIn(142, -3, 149, 3) && LUNG.t > 17.8) (lungOnce("breath"), hudTell("It draws. Hold a bar, get behind the plate, or keep low", 4.5));
  if (!S.told.third && lungIn(130.4, -2, 133.6, 2)) (lungOnce("third"), hudTell("This one is bent. Under it, low", 3.4));
  if (!S.hall && lungIn(103, -11, 118.8, -8.3, LUNG_G)) return void (LUNG.first = { t: 0, on: false, hurt: 0, x: 0 });
  if (S.hall && !S.told.hole && lungIn(90, -11, 95, -8.3, 0)) (lungOnce("hole"), hudTell("Too far to leap. Unless something carries you", 4));
  if (!S.told.pipes && lungIn(82, -21.5, 93.5, -11.6, 0)) (lungOnce("pipes"), hudTell("The breath has seven ways through this wall", 3.6));
  if (!S.told.shaft && lungIn(65.5, 11.6, 71, 16.5, 0)) (lungOnce("shaft"), hudTell("The rags on the grating go up when it breathes out", 3.8));
  if (!S.told.valve && lungIn(24, -11, 39.4, 11.1)) {
    lungOnce("valve");
    const m = lungWho("miri");
    hudLine("The valve. And there's somebody here");
    if (m && !S.home) (personLook(m, "you"), say(m, "You're standing where the wind goes.", 3), worldAfter(3.2, () => { if (S.home) return; say(m, "Sefa! There's a new one!", 2); doorSet(D.warm, true); lungSend(m, [[26, 0.4], [21, 0], [14.6, -2.3]], 2.6, 0); })); // prettier-ignore
  }
  if (!S.home && lungIn(12, -9, 23.2, 9, 0)) return lungWelcome();
  if (S.home && S.wash && !S.told.wash && lungIn(7, 9.6, 17, 15.5) && !S.told.steam && lungWho("sefa") && len2(lungWho("sefa").pos[0] - BODY.x, lungWho("sefa").pos[2] - BODY.z) < 4) (lungOnce("steam"), say(lungWho("sefa"), "Come and stand in it. In here a voice gets no further than the tub.", 3.6));
  if (S.strip === "fight" && LUNG.made && !S.told.won && LUNG.foes.every(f => f.dead)) (lungOnce("won"), score("dread", 4));
  // moods
  const calm = BODY.x < 23.8 ? "warm" : S.strip === "fight" && FOES.list.some(f => !f.dead && !f.off && f.awake) ? "fight" : BODY.x < 119 && S.hall ? "wonder" : "dread"; // prettier-ignore
  if (!S.end && (LUNG.moodT = (LUNG.moodT || 0) - dt) < 0) ((LUNG.moodT = 2), score(calm, 4));
}
// ---------- save ----------
function lungSave() {
  const S = LUNG.s;
  for (const f of LUNG.foes || []) if (f.dead && !f.off && !S.gone.includes(f.post.id)) S.gone.push(f.post.id);
  return JSON.parse(JSON.stringify({ ...S, sailAt: PLACE.L.sail ? PLACE.L.sail.at[0] : 60, t: LUNG.t }));
}
function lungLoad(v) {
  if (!v || !LUNG.s) return;
  const S = Object.assign(LUNG.s, v), L = lungL(), D = PLACE.doors; // prettier-ignore
  LUNG.t = v.t || 0;
  S.off ||= [0, 0];
  if (S.cap === "lies") lungCapLies();
  if (S.how === "took") ((LUNG.mode = "still"), (LUNG.dark = 1));
  if (S.how === "plant") LUNG.mode = "still";
  L.sail.at[0] = v.sailAt || 60;
  L.strap.hidden = !!S.strap, L.strapStop(!S.strap);
  if (S.strap) for (const q of L.loose) if (!(q.k === "drum")) ((q.tied = false), (q.gone = true), (q.m.hidden = true));
  if (S.home) (doorSet(D.warm, true), lungWho("miri") && lungPut(lungWho("miri"), 14.6, -2.3, 0));
  if (S.wash) for (const [id, x, z, y] of [["sefa", 12, 11, 1.57], ["dan", 10.8, 11.4, 0]]) lungWho(id) && lungPut(lungWho(id), x, z, y); // prettier-ignore
  if (S.wash) doorSet(D.wash, true);
  lungCrate(), lungValve();
  if (S.open) (doorSet(D.north, true), (L.bolts.hidden = true));
  lungSupper();
  if (S.home2) lungAway();
  if (S.run) {
    LUNG.mode = "pull";
    LUNG.pt = 0;
    L.cold.gone = true;
    for (const q of [L.cold.skin, ...L.cold.ribs, ...L.cold.leaves, L.tear, ...L.stays]) q.hidden = true;
    doorSet(D.north, true), doorSet(D.warm, false), (L.bolts.hidden = true);
    for (const f of LUNG.foes) f.off || foeAway(f);
    lungRollAt(), lungLennAt();
    if (S.hang && !S.freed) lungHang2();
    if (S.at > 0) for (const d of L.decks) if (d.x1 < 78) ((d.gone = true), (d.m.hidden = true), d.stops.forEach(f => f(false)));
    const [y, at] = S.home2 ? [0, [151.2, 0, Math.PI]] : lungRunBack(); // prettier-ignore
    bodyPlace(at[0], at[1], at[2], y), vset(MOVE.ok, at[0], y, at[1]), vset(MOVE.ok2, at[0], y, at[1]);
    score("run");
    hudLine(S.home2 ? "" : S.with && !S.passed ? "Hold the clap door for them" : "Get back to the car");
  } else hudLine(S.open ? "Through the hall, to the car" : S.home ? "The valve. Take it, leave it, or find another way" : S.hall ? "Get to the warm end. Move when it's still, or let it carry you" : "The clap door opens when it breathes in"); // prettier-ignore
}

// ---------- sound ----------
Object.assign(SFX, {
  // the breath coming: you hear it a second and a half before you feel it
  lungDraw: (k, v = 1) => { k.nz(2.2, 90, 520, 0.5 * v, "bandpass", 0.8, 0, 1.5); k.tone("sine", 38, 61, 2.1, 0.5 * v, 0, 1.4); k.tone("sawtooth", 92, 71, 1.4, 0.05 * v, 0.3, 0.8, 500); },
  lungPush: (k, v = 1) => { k.nz(2.0, 420, 120, 0.5 * v, "bandpass", 0.7, 0.2, 1.1); k.tone("sine", 66, 41, 2, 0.5 * v, 0, 1.2); },
  lungCreak: (k, v = 1) => { for (let i = 0; i < 6; i++) k.tone("sawtooth", 210 - i * 14, 150 - i * 9, 0.22, 0.07 * v, i * 0.19 + 0.05 * Math.random(), 0.03, 1100); k.tone("sine", 52, 44, 1.3, 0.3 * v, 0, 0.2); },
  lungClap: (k, v = 1) => { k.nz(0.09, 1800, 300, 0.6 * v, "lowpass", 0.8); k.tone("sine", 88, 47, 0.42, 0.7 * v); k.tone("triangle", 311, 296, 0.6, 0.12 * v, 0.01); k.nz(0.5, 900, 260, 0.1 * v, "bandpass", 1.6, 0.05); },
  lungDrum: (k, v = 1) => { k.tone("sine", 96, 62, 0.5, 0.6 * v); k.tone("triangle", 187, 171, 0.7, 0.2 * v); k.nz(0.12, 900, 200, 0.35 * v); },
  lungRoll: (k, v = 1) => { k.nz(0.55, 190, 150, 0.4 * v, "bandpass", 1.4, 0, 0.12); k.tone("sine", 58, 55, 0.5, 0.22 * v, 0, 0.1); },
  lungFlap: (k, v = 1) => { for (let i = 0; i < 4; i++) k.nz(0.12, 700, 260, 0.35 * v, "lowpass", 0.8, i * 0.13, 0.02); },
  lungGone: (k, v = 1) => { k.tone("sawtooth", 260, 120, 0.8, 0.12 * v, 0, 0.05, 900); k.nz(0.9, 800, 200, 0.12 * v, "bandpass", 1, 0, 0.1); },
  lungWhistle: (k, v = 1) => { k.tone("sine", 610, 740, 1.1, 0.14 * v, 0, 0.3); k.tone("sine", 917, 1108, 1.1, 0.06 * v, 0.05, 0.3); k.nz(1.1, 900, 1500, 0.16 * v, "bandpass", 2, 0, 0.3); },
  lungSnap: (k, v = 1) => { k.nz(0.06, 5200, 1400, 0.8 * v, "highpass", 0.7); k.tone("sine", 140, 38, 0.9, 0.9 * v); k.tone("triangle", 740, 330, 1.2, 0.14 * v, 0.02); k.nz(1.2, 1200, 160, 0.2 * v, "bandpass", 1.2, 0.05); },
  lungTear: (k, v = 1) => { k.nz(3.2, 1600, 90, 0.9 * v, "lowpass", 0.7, 0, 0.1); k.tone("sine", 64, 24, 3, 0.9 * v, 0, 0.03); for (let i = 0; i < 9; i++) (k.nz(0.1, 3000, 500, 0.35 * v, "bandpass", 1.5, 0.1 + i * 0.21 * (0.6 + Math.random() * 0.6)), k.tone("sawtooth", 190 - i * 9, 70, 0.5, 0.08 * v, 0.15 + i * 0.23, 0.05, 900)); },
  lungStop: (k, v = 1) => { k.nz(4, 420, 60, 0.6 * v, "bandpass", 0.7, 0, 0.3); k.tone("sine", 61, 26, 4.2, 0.7 * v, 0, 0.2); k.tone("triangle", 123, 58, 3.6, 0.12 * v, 0.2, 0.3); k.nz(0.1, 900, 200, 0.5 * v, "lowpass", 0.8, 3.9); },
  lungHum: (k, v = 1) => { k.tone("sine", 60, 118, 2.6, 0.3 * v, 0, 1); k.tone("triangle", 120, 236, 2.8, 0.1 * v, 0, 1.2); k.nz(2.8, 300, 1400, 0.1 * v, "bandpass", 1, 0, 1.4); },
  lungPot: (k, v = 1) => { k.tone("triangle", 830, 790, 0.7, 0.2 * v); k.tone("sine", 1310, 1290, 0.5, 0.12 * v, 0.004); k.tone("sine", 2210, 2180, 0.3, 0.05 * v); k.nz(0.05, 2400, 700, 0.3 * v); },
}); // prettier-ignore
BEDS.lung = { tones: [36.7, 55, 73.4], air: 0.7, dark: 210, people: 0, loud: 0.8 };
function lungCue(c) {
  const r = roomAt(BODY.x, BODY.y + 1, BODY.z), K = Math.max(0.12, lungRoomK(r)); // prettier-ignore
  sfx(c === "in" ? "lungDraw" : "lungPush", null, Math.min(1, 0.25 + K));
}
// the wind itself: one long noise that goes up and down with it, and a low note under it
function lungBreathSound(dt) {
  const g = SOUND.g;
  if (!g || !g.C || g.C.state !== "running") return;
  const N = (LUNG.snd ||= lungWindMake(g)), t = g.C.currentTime, K = lungRoomK(roomAt(BODY.x, BODY.y + 1, BODY.z)), a = Math.abs(lungWind()), o = LUNG.first ? 1 : 0.35 + 0.65 * Math.min(1, LUNG.force * 1.4); // prettier-ignore
  if ((LUNG.sndT = (LUNG.sndT || 0) - dt) > 0) return;
  LUNG.sndT = 0.06;
  N.gain.gain.setTargetAtTime(0.34 * a * Math.max(0.12, K) * (0.5 + 0.5 * o), t, 0.12);
  N.f.frequency.setTargetAtTime(180 + 720 * a * o + 60 * Math.sin(LUNG.clock * 3.1), t, 0.15);
  N.low.gain.setTargetAtTime(0.16 * a * Math.max(0.2, K), t, 0.2);
}
function lungWindMake(g) {
  const C = g.C, src = C.createBufferSource(), f = C.createBiquadFilter(), gain = C.createGain(), osc = C.createOscillator(), low = C.createGain(); // prettier-ignore
  (src.buffer = g.noise), (src.loop = true), (f.type = "bandpass"), (f.Q.value = 0.6), (f.frequency.value = 200), (gain.gain.value = 0), (osc.frequency.value = 41), (low.gain.value = 0);
  src.connect(f), f.connect(gain), gain.connect(g.master), osc.connect(low), low.connect(g.master), src.start(), osc.start();
  const N = { f, gain, low, stop() { src.stop(), osc.stop(), gain.disconnect(), low.disconnect(); } };
  // (it belongs to this place: another one, and it is gone)
  const id = setInterval(() => lungIs() && LUNG.snd === N || (clearInterval(id), N.stop()), 700);
  return N;
}

// ---------- coming in ----------
function lungGo() {
  const begin = () => { hudLine(""); LUNG.clock = 0; }; // prettier-ignore
  if (lungIs() || (WORLD.next && WORLD.next.id === "lung" && WORLD.next.wait)) return; // (out of a save made in her, or on the way: lungLoad has put you where you were)
  if (typeof gatherRide === "function" && typeof gatherIn === "function" && gatherIn() && len2(BODY.x - 66.3, BODY.z - 14) < 2.2) return void gatherRide(null, "lung", 150, 0, begin);
  stageFade(0, 0.8);
  worldNear("lung", true);
  worldJoin("lung", { then: () => (bodyPlace(151.2, 0, Math.PI), stageFade(1, 1.4), begin()) });
}
// the wind has a hand in what others work out: your body, their steps, shots, and what carries to an ear
addEventListener("DOMContentLoaded", () => {
  const moves = movesStep, foe = foeStep, rag = ragStep, aim = gunAim, noise = noiseMake, hear = foesHear, shots = foeShotsTick; // prettier-ignore
  movesStep = dt => { if (lungIs() && LUNG.s) (lungHoldTick(dt), lungPush(dt)); moves(dt); if (lungIs() && (LUNG.hold || (LUNG.first && LUNG.first.held))) INPUT.to = LUNG_NIL; else if (INPUT.to === LUNG_NIL) INPUT.to = null; }; // prettier-ignore
  foeStep = (f, dt) => { foe(f, dt); if (lungIs() && LUNG.s) lungFoeWind(f, dt); }; // prettier-ignore
  ragStep = (f, dt) => (lungIs() && f.blown ? lungRagWind(f, dt, rag) : rag(f, dt));
  const cam = movesCam;
  movesCam = C => { cam(C); if (lungIs()) ((C.roll += LUNG.tilt || 0), (C.eye[1] += (LUNG.rise || 0) - 0.16 * (LUNG.lean || 0)), (C.eye[0] -= Math.cos(C.yaw) * 0.2 * (LUNG.lean || 0)), (C.eye[2] -= Math.sin(C.yaw) * 0.2 * (LUNG.lean || 0))); }; // prettier-ignore
  gunAim = () => { const d = aim(); if (lungIs()) { const w = lungWind() * lungRoomK(roomAt(BODY.x, BODY.y + 1, BODY.z)); if (Math.abs(w) > 0.1) ((d[0] += w * 0.07), lungNorm(d)); } return d; }; // prettier-ignore
  noiseMake = (x, z, far, how) => noise(x, z, lungIs() ? far * (1 - 0.8 * Math.abs(lungWind())) : far, how);
  foesHear = (x, z, far) => hear(x, z, lungIs() ? far * (1 - 0.6 * Math.abs(lungWind())) : far);
  foeShotsTick = dt => { if (lungIs()) { const w = lungWind(76); for (const s of FOES.shots) if (s.on && !s.mine) s.vx += w * 9 * dt; } shots(dt); }; // prettier-ignore
  PARTS.push(["The Old Wind, from the hall", "lung", "The hall of the two lungs: hold on when it draws"]);
});
const lungNorm = d => { const l = Math.hypot(d[0], d[1], d[2]) || 1; (d[0] /= l), (d[1] /= l), (d[2] /= l); }; // prettier-ignore

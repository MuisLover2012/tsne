// ===== 53-tail-trouble: air, and what is wrong with a ship. Each trouble changes how you move, and warns before it harms (never under half a second). How to use it: NOTES-5.md, "Maker" =====
// TAIL.air, the one state of your breath, for whoever shows it (55: the wrist). Seconds are seconds of quiet walking.
//   left, most  what is in the tank and what it holds;  here 0..1 how good the air is where you stand (over 0.5 the tank rests);  use  seconds a second it runs down now (running 1.6, still 0.75, a hole in the hull 4)
//   low  true under a minute;  gone 0..1 the tank is empty and this is how far gone you are (1: you fall);  warm 1..0 and cold: true on a ship that is cold;  pull 0..1 how hard a hole draws at you;  gust 0..1 it is about to
//   shown  set this true when you show the air yourself: then the plain bar of this file stays away
TAIL.air = { left: 300, most: 300, here: 1, use: 0, low: false, gone: 0, warm: 1, cold: false, pull: 0, gust: 0, shown: false };
const TAIL_AIR = { most: 300, low: 60, goes: 14, rest: 120, back: 3, near: 14 };
const TAILV = { slip: 1, slow: 1, el: null, was: -1, beat: 0, told: {}, hurtT: 0, foeT: 0 };

// ---------- air: which rooms still hold some ----------
// said in the plan (51 calls it last): room.air. Rooms joined by open ways share it. The lock's room and every place of rest hold air, always
function tailAirPlan(D, rnd, run) {
  const by = Object.fromEntries(D.rooms.map(q => [q.id, q])), seen = {}, hull = TAIL.hulls[tailHullAt(run, run.decks.indexOf(D))] || {}, thin = run.troubles.includes("thin"), groups = []; // prettier-ignore
  for (const q of D.rooms) {
    if (seen[q.id]) continue;
    const g = [q];
    seen[q.id] = 1;
    for (let i = 0; i < g.length; i++)
      for (const d of D.doors) {
        if (d.kind !== "arch" && d.kind !== "breach" && !d.open) continue;
        const o = d.a === g[i].id ? d.b : d.b === g[i].id ? d.a : null;
        if (o && !seen[o]) ((seen[o] = 1), g.push(by[o]));
      }
    groups.push(g);
  }
  for (const g of rnd.mix(groups)) {
    const holds =
        g.some(q => q.id === D.entry || q.role === "rest" || q.air === "yes" || tailKind(q.kind).air) ||
        (hull.air && !g.some(q => q.torn || q.out)),
      torn = g.some(q => q.torn || q.out);
    const air = torn ? false : holds || g.every(q => q.role === "duct") || !rnd.odds(thin ? 0.86 : 0.34);
    for (const q of g) q.air = air;
  }
  // never a whole deck without a stretch where the tank runs, except where things grow
  if (!hull.air && !D.rooms.some(q => !q.air)) for (const g of groups) if (!g.some(q => q.id === D.entry || q.role === "rest") && g.some(q => q.role === "side" || q.role === "way")) { for (const q of g) q.air = false; break; } // prettier-ignore
}
// how good the air of a room is now, 0..1
const tailAirOf = (W, q) => (!q ? 1 : W.airs ? (W.airs[q.id] ?? 1) : q.air ? 1 : 0);
// the signs by the doors: a small upright light. Green-blue: there is air behind this door. Dull red: there is none
function* tailAirBuild(W) {
  W.airs = {};
  W.airSigns = [];
  for (const q of W.plan.rooms) W.airs[q.id] = q.air ? 1 : 0;
  for (const d of W.plan.doors) {
    const a = W.plan.rooms.find(q => q.id === d.a), b = W.plan.rooms.find(q => q.id === d.b); // prettier-ignore
    if (!!a.air === !!b.air || a.role === "duct" || b.role === "duct") continue;
    for (const [q, o] of [
      [a, b],
      [b, a],
    ]) {
      const side = tailSide(q, d), x = side === "N" || side === "S", line = { N: q.z0, S: q.z1, W: q.x0, E: q.x1 }[side], lo = x ? q.x0 : q.z0, hi = x ? q.x1 : q.z1, low = d.kind === "crawl"; // prettier-ignore
      let u = d.at + d.w / 2 + 0.24;
      if (u > hi - 0.12) u = d.at - d.w / 2 - 0.24;
      if (u < lo + 0.12) continue;
      const v = low ? 0.55 : 1.32, all = new Mover("airplate", W.rooms[q.id], [0, 0, 0]), p = wallFace(all, side, line); // prettier-ignore
      p(u - 0.05, v - 0.19, 0.02, u + 0.05, v + 0.19, 0.075, [0.1, 0.1, 0.12], SOFT);
      (p(u - 0.065, v + 0.19, 0.02, u + 0.065, v + 0.22, 0.11, WORN, SOFT),
        p(u - 0.065, v - 0.22, 0.02, u + 0.065, v - 0.19, 0.095, WORN, SOFT));
      const lamp = [[0.25, 1, 0.78], [0.9, 0.12, 0.07]].map((c, i) => { const m = new Mover("airlamp", W.rooms[q.id], [0, 0, 0]), f = wallFace(m, side, line); f(u - 0.03, v - (i ? 0.06 : 0.165), 0.076, u + 0.03, v + (i ? 0.06 : 0.165), 0.088, c, { glow: i ? 0.07 : 0.2, solid: false, lampless: true }); return m; }); // prettier-ignore
      W.movers.push(all, ...lamp);
      W.airSigns.push({ of: o.id, lamp });
    }
    yield;
  }
  tailAirSigns(W);
}
function tailAirSigns(W) {
  for (const s of W.airSigns || []) ((s.lamp[0].hidden = W.airs[s.of] < 0.3), (s.lamp[1].hidden = !s.lamp[0].hidden));
}
// seconds more in the tank (a bottle)
function tailAirAdd(n) {
  const A = TAIL.air;
  A.left = Math.min(A.most, A.left + n);
  A.gone = 0;
  sfx("adfill", null, 0.7);
  tailEmit("air", { left: A.left });
}
// the tank is full (home, or wound in)
function tailAirFull() {
  Object.assign(TAIL.air, { left: TAIL.air.most, gone: 0, warm: 1, low: false, use: 0, pull: 0, gust: 0, here: 1 });
  if (TAIL.run) TAIL.run.air = TAIL.air.left;
}
// a new run starts with a full tank; a loaded one with what was in it
tailOn("deck", ({ n }) => {
  const run = TAIL.run;
  TAILV.told = run.told ||= {};
  if (run.air === undefined) tailAirFull();
  else TAIL.air.left = run.air;
  Object.assign(TAIL.air, { cold: run.troubles.includes("cold"), warm: run.warm ?? 1, gone: 0, pull: 0, gust: 0 });
});
function tailAirTick(dt, W) {
  const A = TAIL.air, q = TAIL.at, go = len2(BODY.vx, BODY.vz), safe = TALK.on || FIGHT.down || BODY.pose; // prettier-ignore
  if (W.leaks) tailAirLeaks(dt, W);
  A.here += clamp(tailAirOf(W, q) - A.here, -dt * 1.4, dt * 1.4);
  const none = A.here < 0.5;
  A.use = none && !safe ? (go > 2.6 ? 1.6 : go > 0.4 ? 1 : 0.75) * (1 + 3 * A.pull * A.pull) * (TAIL.airK || 1) : 0;
  if (none !== TAILV.none) {
    TAILV.none = none;
    sfx(none ? "adhiss" : "breathOut", null, none ? 0.35 : 0.5);
    if (none && !TAILV.told.none) ((TAILV.told.none = 1), hudTell("No air in here. Your tank runs.", 3.4));
  }
  if (A.use) {
    const was = A.left;
    A.left = Math.max(0, A.left - A.use * dt);
    for (const n of [120, 60, 30, 10])
      if (was > n && A.left <= n)
        (sfx("locked", null, 0.35), tailEmit("air", { left: n }), n === 60 && hudTell("One minute in the tank. Find air.", 3));
  } else if (A.left < TAIL_AIR.rest && !safe) A.left = Math.min(TAIL_AIR.rest, A.left + TAIL_AIR.back * dt); // (good air fills the tank a little, by itself)
  A.low = A.left < TAIL_AIR.low;
  // empty: fourteen seconds, and legs like lead
  if (none && A.left <= 0 && !safe) A.gone = Math.min(1, A.gone + dt / TAIL_AIR.goes);
  else A.gone = Math.max(0, A.gone - dt / 3);
  if ((A.low && none) || A.gone > 0) {
    if ((TAILV.beat -= dt) <= 0) ((TAILV.beat = A.gone > 0 ? lerp(1, 0.5, A.gone) : lerp(1.6, 3, A.left / 60)), sfx(A.gone > 0 ? "adheart" : "adbreath", null, A.gone > 0 ? 0.5 + 0.5 * A.gone : 0.35)); // prettier-ignore
  }
  W.run.air = A.left;
  if (A.gone >= 1 && !W.fell) {
    W.fell = true;
    worldAfter(3, () => (W.fell = false));
    A.gone = 0;
    if (typeof tailFell === "function") tailFell("air");
    else (tailAirFull(), tailAgain(W));
  }
}
// thin air: what a room holds goes out by an open door to one that holds none
function tailAirLeaks(dt, W) {
  let news = false;
  for (const id in W.doors) {
    const { d, m, kind, D = W.doors[id] } = W.doors[id];
    if (kind === "arch" || kind === "breach" || kind === "duct" || !m) continue;
    const a = W.airs[d.a] >= W.airs[d.b] ? d.a : d.b, b = a === d.a ? d.b : d.a; // prettier-ignore
    if (W.airs[a] < 0.05 || W.airs[b] > 0.4 || a === W.plan.entry || !(m.open > 0.3)) continue;
    const q = W.plan.rooms.find(v => v.id === a);
    if (q.role === "duct") continue;
    const v = W.airs[a];
    W.airs[a] = Math.max(0, v - dt / TAIL_AIR.near);
    if ((D.hissT = (D.hissT || 0) - dt) <= 0) ((D.hissT = 1.3), sfx("adhiss", [D.x, 1.1, D.z], 0.6));
    if (TAIL.at === q && !TAILV.told.leak)
      ((TAILV.told.leak = 1), hudTell("The air goes out by the open door. Shut it behind you.", 4));
    if (W.airs[a] < 0.3 && v >= 0.3) news = true;
  }
  if (news) (tailAirSigns(W), tailEmit("airless", {}));
}

// ---------- what they share ----------
// chance of its own for one trouble in one room
const tailTroubleRnd = (W, word) => W.seed.fork("trouble:" + word);
// is anybody near enough to the room to see or hear it?
const tailNearRoom = (W, q) =>
  TAIL.at === q ||
  W.plan.doors.some(d => TAIL.at && ((d.a === q.id && d.b === TAIL.at.id) || (d.b === q.id && d.a === TAIL.at.id)));
// a switch box with a lever: brings a section's power up or cuts it. Loud. False when the room has no wall for it
function tailBreaker(W, q, sec) {
  const K = W.kits[q.id],
    s = K.along(0.75, 0.42, { reach: true });
  if (!s || !s.put) return false;
  const u = (s.a + s.b) / 2, at = tailAlongAt(s, u, 1.35, 0.3), way = tailAlongAt(s, u, 0, 1); // prettier-ignore
  K.ways.push([way[0], way[2]]); // (nothing may come to stand before it)
  fuseBox(s.put, u, 1.12, Math.min(q.h - 0.12, 2.5), { open: false });
  (s.put(u - 0.34, 0.95, 0.02, u - 0.26, 1.75, 0.05, [0.72, 0.42, 0.12], SOFT),
    s.put(u + 0.26, 0.95, 0.02, u + 0.34, 1.75, 0.05, [0.72, 0.42, 0.12], SOFT));
  // the lever: up is on
  const up = [1, 0].map(on => { const m = new Mover("lever", K.r, [0, 0, 0]), f = wallFace(m, s.side, s.put.line), v = on ? 1.44 : 1.16; f(u + 0.2, 1.36, 0.06, u + 0.25, 1.42, 0.17, WORN, SOFT), f(u + 0.205, Math.min(1.39, v), 0.13, u + 0.245, Math.max(1.39, v + 0.22), 0.16, WORN, SOFT), f(u + 0.19, on ? 1.62 : 1.16, 0.12, u + 0.26, on ? 1.7 : 1.24, 0.19, [0.8, 0.22, 0.1], SOFT); if (on) f(u - 0.09, 1.54, 0.13, u + 0.03, 1.58, 0.142, [0.3, 1, 0.6], { glow: 0.12, solid: false, lampless: true }); return m; }); // prettier-ignore
  W.movers.push(...up);
  const set = () => ((up[0].hidden = !(W.power[sec] > 0.5)), (up[1].hidden = !up[0].hidden));
  set();
  W.ticks.push(set);
  // (its own little light, so that you find it in the dark)
  K.light(K.r.lamp(...tailAlongAt(s, u, 1.9, 0.4), { power: 1.2, reach: 2.4, c: [1, 0.62, 0.25], fill: 0.3 }), { own: true });
  s.put(u - 0.05, 1.86, 0.02, u + 0.05, 1.93, 0.1, [1, 0.7, 0.35], { glow: 0.14, solid: false, lampless: true });
  W.uses.push({
    at: () => at, near: 1.8,
    say: () => (TAILB.busy ? "" : W.power[sec] > 0.5 ? "Cut the power here" : "Bring the power up"),
    go: () => tailBusy(1.4, at, 5, () => { tailPower(sec, !(W.power[sec] > 0.5)); noiseMake(at[0], at[2], W.power[sec] ? 15 : 7, 0.6); }, { sound: "locker", every: 0.7 }),
  }); // prettier-ignore
  return true;
}
// a point by a wall: u along it, y up, out from it
function tailAlongAt(s, u, y, out) {
  const l = s.put.line;
  return s.side === "N" ? [u, y, l + out] : s.side === "S" ? [u, y, l - out] : s.side === "W" ? [l + out, y, u] : [l - out, y, u];
}
// one breaker for every section, in a room of it that is not on everybody's way
function tailBreakers(W, secs) {
  W.breakers = {};
  for (const sec of secs) {
    const list = W.plan.rooms
      .filter(q => q.power === sec && q.role !== "duct" && !(tailKind(q.kind).shell === "own"))
      .sort((a, b) => (a.role === "side" ? 0 : 1) - (b.role === "side" ? 0 : 1) || a.dist - b.dist);
    for (const q of list) if (!W.breakers[sec] && tailBreaker(W, q, sec)) W.breakers[sec] = q.id;
  }
}
// what the body feels: slippery floor, slow legs. The numbers of WALK stay whose they are; here they are only read through a factor, and only in a deck
for (const [k, f] of [
  ["speed", () => TAILV.slow],
  ["run", () => TAILV.slow],
  ["start", () => TAILV.slip],
  ["stop", () => TAILV.slip],
]) {
  let v = WALK[k];
  Object.defineProperty(WALK, k, {
    get: () => (TAIL.W && PLACE && PLACE.tailW === TAIL.W ? v * f() : v),
    set: n => (v = n),
    enumerable: true,
    configurable: true,
  });
}
// the edges of your sight: dark when the air goes, white when you freeze
// (dazzle: burnt out altogether, by a lamp you looked into)
function tailTroubleVeil(dark, white, dazzle = 0) {
  const key = Math.round(dark * 40) * 10000 + Math.round(white * 40) * 100 + Math.round(dazzle * 40);
  if (key === TAILV.was) return;
  TAILV.was = key;
  if (!TAILV.el) {
    TAILV.el = document.createElement("div");
    TAILV.el.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:3";
    TAILV.el.innerHTML =
      '<div style="position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 12%,rgb(3 4 9) 82%)"></div><div style="position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 46%,rgb(196 220 238 / .85) 108%)"></div><div style="position:absolute;inset:0;background:rgb(255 246 226);opacity:0"></div>';
    document.body.appendChild(TAILV.el);
  }
  TAILV.el.children[0].style.opacity = dark.toFixed(2);
  TAILV.el.children[1].style.opacity = white.toFixed(2);
  TAILV.el.children[2].style.opacity = dazzle.toFixed(2);
}
// a plain bar at the lower right, only as long as nobody shows the air better
function tailAirBar() {
  const A = TAIL.air;
  if (A.shown) return void (TAILV.bar && (TAILV.bar.style.display = "none"));
  if (!TAILV.bar) {
    TAILV.bar = document.createElement("div");
    TAILV.bar.style.cssText =
      "position:fixed;right:3.2vmin;bottom:3.2vmin;width:120px;height:7px;background:rgb(12 12 18 / .72);box-shadow:0 0 0 1px #000c;transform:skewX(-18deg);z-index:4";
    TAILV.bar.innerHTML = '<b style="display:block;height:100%;transform-origin:0 50%"></b>';
    document.body.appendChild(TAILV.bar);
  }
  const b = TAILV.bar.firstChild;
  TAILV.bar.style.display = PLACE.tailW ? "" : "none";
  b.style.transform = `scaleX(${(A.left / A.most).toFixed(3)})`;
  b.style.background = A.low ? "rgb(226 74 44)" : A.use ? "rgb(120 214 190)" : "rgb(96 112 116)";
}

// ---------- thin air: hardly a room still holds any, and the few that do lose it by an open door ----------
addTrouble("thin", {
  name: "Thin air",
  say: "Most of her rooms are empty of air. Shut the doors behind you.",
  hulls: ["hauler", "crank", "choir", "lockup", "lamp"],
  not: ["leak", "seized"],
  plan(D, rnd) {
    // where the tank runs so long there is more to find: two bottles more, off the way
    const list = rnd
      .mix(D.rooms.filter(q => (q.role === "side" || q.role === "hall") && !q.put.some(p => p.what === "bottle")))
      .slice(0, 2);
    for (const q of list) q.put.push({ what: "bottle", id: "bt" + D.n + "_" + q.id });
  },
  build: W => void (W.leaks = true),
});

// ---------- dead dark: no power. A battery lamp here and there; the breakers bring it back, a section at a time, and everybody hears it ----------
addTrouble("dark", {
  name: "Dead dark",
  say: "No light in any window. Her power is down.",
  hulls: ["hauler", "choir", "green", "lockup", "lamp"], // (the crank ship has its own dark: she must be wound)
  not: ["live"],
  *build(W) {
    for (let i = 0; i < W.power.length; i++)
      if (tailIsDone("power:" + W.n + ":" + i) === false && (W.run.done || {})["power:" + W.n + ":" + i] === undefined)
        W.power[i] = 0;
    tailBreakers(
      W,
      W.power.map((_, i) => i),
    );
    yield;
    for (const q of W.plan.rooms) {
      if (q.role === "duct") continue;
      // rest and the lock's room have lamps of their own
      if (q.role === "rest" || q.id === W.plan.entry) W.lamps = W.lamps.filter(v => v.l.room !== W.rooms[q.id]);
      else {
        const K = W.kits[q.id], d = K.doors[Math.floor(K.rnd() * K.doors.length)], side = d && d.side, put = side && K.wall[side]; // prettier-ignore
        if (!put || Object.values(W.rooms).reduce((n, r) => n + r.lamps.length, 0) > 86) continue; // (96 lamps is all there is)
        const u = clamp(
            d.at,
            (side === "N" || side === "S" ? q.x0 : q.z0) + 0.4,
            (side === "N" || side === "S" ? q.x1 : q.z1) - 0.4,
          ),
          v = Math.min(q.h - 0.22, 2.62);
        (put(u - 0.16, v - 0.07, 0.03, u + 0.16, v + 0.07, 0.12, [0.13, 0.12, 0.13], SOFT),
          put(u - 0.12, v - 0.04, 0.12, u + 0.12, v + 0.03, 0.135, [1, 0.3, 0.12], { glow: 0.16, solid: false, lampless: true }));
        K.light(
          K.r.lamp(...tailAlongAt({ side, put }, u, v - 0.12, 0.35), { power: 3, reach: 5.6, c: [1, 0.32, 0.14], fill: 0.3 }),
          { own: true },
        );
      }
      yield;
    }
  },
});

// ---------- live deck: current runs through plates of the floor, one after the other. They hum and glow, then they strike ----------
const TAILZ = { wide: 1.15, gap: 0.55, step: 0.42, warn: 0.85, on: 0.45, rest: 2.0 };
addTrouble("live", {
  name: "Live deck",
  say: "Something arcs in her passages, over and over, like a slow clock.",
  not: ["dark"],
  plan(D, rnd) {
    const list = rnd
      .mix(
        D.rooms.filter(
          q =>
            q.id !== D.entry &&
            q.role !== "duct" &&
            q.role !== "rest" &&
            q.role !== "goal" &&
            Math.max(q.x1 - q.x0, q.z1 - q.z0) >= 5 &&
            tailKind(q.kind).shell !== "own",
        ),
      )
      .sort((a, b) => (b.role === "way" || b.role === "hall" ? 1 : 0) - (a.role === "way" || a.role === "hall" ? 1 : 0));
    for (const q of list.slice(0, clampT(Math.round(D.rooms.length / 4), 2, 4))) q.live = rnd.pick([1, -1]);
  },
  *build(W) {
    W.shocks = [];
    const secs = new Set();
    for (const q of W.plan.rooms) {
      if (!q.live) continue;
      const K = W.kits[q.id], r = K.r, x = K.w >= K.d, a = (x ? q.x0 : q.z0) + 0.9, b = (x ? q.x1 : q.z1) - 0.9, n = Math.floor((b - a + TAILZ.gap) / (TAILZ.wide + TAILZ.gap)), s0 = (a + b - n * (TAILZ.wide + TAILZ.gap) + TAILZ.gap) / 2, c0 = (x ? q.z0 : q.x0) + 0.1, c1 = (x ? q.z1 : q.x1) - 0.1, rnd = tailTroubleRnd(W, q.id), box = (m, u0, y0, v0, u1, y1, v1, c, o) => (x ? m.box(u0, y0, v0, u1, y1, v1, c, o) : m.box(v0, y0, u0, v1, y1, u1, c, o)); // prettier-ignore
      const bands = [];
      for (let i = 0; i < n; i++) {
        const u0 = s0 + i * (TAILZ.wide + TAILZ.gap), u1 = u0 + TAILZ.wide; // prettier-ignore
        // burnt copper between two rails, black where it strikes
        box(r, u0, 0.002, c0, u1, 0.012, c1, [0.2, 0.12, 0.08], { solid: false, wear: 1, rim: 0.3 });
        for (const u of [u0, u1 - 0.07]) box(r, u, 0.012, c0, u + 0.07, 0.022, c1, [0.5, 0.29, 0.13], SOFT);
        for (let j = 0; j < 3; j++) { const v = lerp(c0 + 0.2, c1 - 0.8, rnd()), u = lerp(u0 + 0.1, u1 - 0.5, rnd()); box(r, u, 0.012, v, u + 0.25 + 0.2 * rnd(), 0.0135, v + 0.3 + 0.3 * rnd(), [0.035, 0.03, 0.03], { solid: false, rim: 0 }); } // prettier-ignore
        const hum = new Mover("hum", r, [0, 0, 0]), arc = [new Mover("arc", r, [0, 0, 0]), new Mover("arc", r, [0, 0, 0])]; // prettier-ignore
        for (const u of [u0 + 0.012, u1 - 0.058])
          box(hum, u, 0.023, c0, u + 0.046, 0.027, c1, [1, 0.52, 0.16], { glow: 0.32, solid: false, lampless: true });
        // the arcs: a crooked line from wall to wall, twice, shown by turns
        for (const m of arc) {
          let v = c0, u = lerp(u0 + 0.15, u1 - 0.15, rnd()), y = 0.1; // prettier-ignore
          while (v < c1 - 0.05) {
            const l = Math.min(c1 - v, 0.14 + 0.2 * rnd()), t = clamp(u + (rnd() - 0.5) * 0.5, u0 + 0.06, u1 - 0.06), h = 0.03 + 0.34 * rnd(); // prettier-ignore
            box(m, u - 0.011, y - 0.011, v, u + 0.011, y + 0.011, v + l, [0.62, 0.82, 1], {
              glow: 1.1,
              solid: false,
              lampless: true,
            });
            box(m, Math.min(u, t) - 0.011, y - 0.011, v + l - 0.02, Math.max(u, t) + 0.011, y + 0.011, v + l, [0.62, 0.82, 1], {
              glow: 1.1,
              solid: false,
              lampless: true,
            });
            box(m, t - 0.011, Math.min(y, h) - 0.011, v + l - 0.02, t + 0.011, Math.max(y, h) + 0.011, v + l, [0.62, 0.82, 1], {
              glow: 1.1,
              solid: false,
              lampless: true,
            });
            ((v += l), (u = t), (y = h));
          }
        }
        for (const m of [hum, ...arc]) ((m.hidden = true), W.movers.push(m));
        bands.push({ u0, u1, hum, arc, lit: 0 });
      }
      if (!n) continue;
      const lamp = r.lamp((q.x0 + q.x1) / 2, 0.55, (q.z0 + q.z1) / 2, {
        power: 9,
        reach: 6,
        c: [0.5, 0.74, 1],
        on: 0,
        shadow: false,
        dir: [0, 1, 0],
        cone: 178,
        fill: 0.5,
      });
      lamp.own = true;
      K.light(lamp, { own: true });
      W.shocks.push({
        q,
        x,
        bands,
        lamp,
        way: q.live,
        t: rnd() * 3,
        T: Math.max(n * TAILZ.step + 0.9, TAILZ.warn + TAILZ.on + TAILZ.rest),
        at: [(q.x0 + q.x1) / 2, 0.1, (q.z0 + q.z1) / 2],
      });
      secs.add(q.power);
      yield;
    }
    tailBreakers(W, secs);
  },
  tick(dt, W) {
    for (const L of W.shocks) {
      const on = W.power[L.q.power] > 0.5 && tailNearRoom(W, L.q);
      if (!on) {
        if (L.lamp.on || L.any) { L.lamp.on = 0; L.any = false; for (const b of L.bands) (b.hum.hidden = b.arc[0].hidden = b.arc[1].hidden = true), (b.lit = 0); } // prettier-ignore
        continue;
      }
      L.t += dt;
      L.any = true;
      let light = 0;
      const n = L.bands.length;
      L.bands.forEach((b, i) => {
        const k = (((L.t - (L.way > 0 ? i : n - 1 - i) * TAILZ.step) % L.T) + L.T) % L.T, warn = k < TAILZ.warn, live = !warn && k < TAILZ.warn + TAILZ.on, m = (b.u0 + b.u1) / 2; // prettier-ignore
        // (the hum quickens towards the strike)
        b.hum.hidden = !(warn && (k > 0.5 || Math.sin(k * 40) > -0.2)) && !live;
        const f = Math.floor(L.t * 24) & 1;
        b.arc[0].hidden = !live || !!f;
        b.arc[1].hidden = !live || !f;
        if (live && !b.lit) {
          const at = L.x ? [m, 0.1, L.at[2]] : [L.at[0], 0.1, m];
          sfx("spark", at, 0.75);
          for (let j = 0; j < 3; j++)
            fxSpark(
              at[0] + (L.x ? 0 : (Math.random() - 0.5) * 2),
              0.08,
              at[2] + (L.x ? (Math.random() - 0.5) * 2 : 0),
              0,
              1.6,
              0,
              2.4,
              0.35,
            );
        }
        if (warn && b.lit !== 2) sfx("hum", L.x ? [m, 0.1, L.at[2]] : [L.at[0], 0.1, m], 0.3);
        b.lit = live ? 1 : warn ? 2 : 0;
        if (!live) return;
        light = 1;
        const p = L.x ? BODY.x : BODY.z;
        if (
          TAIL.at === L.q &&
          p > b.u0 - 0.08 &&
          p < b.u1 + 0.08 &&
          BODY.y < 0.14 &&
          k > TAILZ.warn + 0.06 &&
          fightHurt(1, [BODY.x, 0, BODY.z])
        )
          ((MOVE.dipV -= 0.5), sfx("adzap", null, 0.8));
        for (const e of FOES.list) if (!e.dead && !e.off && e.awake && (L.x ? e.p.x : e.p.z) > b.u0 && (L.x ? e.p.x : e.p.z) < b.u1 && tailRoomOf(e.p.x, e.p.z) === L.q && !(e.zapT > W.t)) ((e.zapT = W.t + 2.5), vset(FA, 0, 0, 0), foeStagger(e, FA, 0.4)); // prettier-ignore
      });
      L.lamp.on = light * (0.6 + 0.4 * Math.random());
    }
  },
});

// ---------- burst mains: steam blows across the way and rests, by turns. It burns where it leaves the pipe, and hides you behind it. Low down you pass under it; a wheel shuts it off ----------
const TAILJ = { warn: 0.8, on: 2.1, off: 2.3 };
addTrouble("burst", {
  name: "Burst mains",
  say: "White plumes along her flank. Her mains have burst.",
  not: ["cold"],
  plan(D, rnd) {
    const list = rnd
      .mix(
        D.rooms.filter(
          q =>
            q.id !== D.entry &&
            q.role !== "duct" &&
            q.role !== "rest" &&
            Math.min(q.x1 - q.x0, q.z1 - q.z0) >= 2 &&
            tailKind(q.kind).shell !== "own",
        ),
      )
      .sort((a, b) => (b.role === "way" ? 1 : 0) - (a.role === "way" ? 1 : 0));
    for (const q of list.slice(0, clampT(Math.round(D.rooms.length / 3), 3, 5))) q.burst = true;
  },
  *build(W) {
    W.jets = [];
    for (const q of W.plan.rooms) {
      if (!q.burst) continue;
      const K = W.kits[q.id], rnd = tailTroubleRnd(W, q.id), long = K.w >= K.d, l = long ? K.w : K.d, n = l > 9 ? 2 : 1, wide = long ? K.d : K.w, group = { q, jets: [], shut: !!tailIsDone("valve:" + q.id) }; // prettier-ignore
      for (const side of rnd.mix(long ? ["N", "S"] : ["W", "E"]).concat(wide > 4 ? (long ? ["W", "E"] : ["N", "S"]) : [])) {
        const put = K.wall[side], x = side === "N" || side === "S", lo = x ? q.x0 : q.z0, hi = x ? q.x1 : q.z1; // prettier-ignore
        if (!put) continue;
        for (let t = 0; t < 14 && group.jets.length < n; t++) {
          const u = lerp(lo + 0.9, hi - 0.9, rnd());
          if (
            K.doors.some(d => d.side === side && Math.abs(d.at - u) < d.w / 2 + 0.7) ||
            group.jets.some(j => j.side === side && Math.abs(j.u - u) < 3)
          )
            continue;
          // (nothing may stand right before the split)
          const p = tailAlongAt({ side, put }, u, 1, 0.5);
          if (K.taken.some(v => p[0] > v[0] - 0.4 && p[0] < v[2] + 0.4 && p[2] > v[1] - 0.4 && p[2] < v[3] + 0.4)) continue;
          group.jets.push(tailJetBuild(W, K, side, put, u, Math.min(3.4, (x ? K.d : K.w) - 0.3), rnd));
        }
      }
      if (!group.jets.length) continue;
      const s = K.along(0.6, 0.45);
      if (s && s.put) {
        const u = (s.a + s.b) / 2, at = tailAlongAt(s, u, 1.1, 0.35); // prettier-ignore
        valvePipe(s.put, u, Math.min(q.h - 0.1, 2.6), { wheel: [0.8, 0.3, 0.1] });
        W.uses.push({ at: () => at, near: 1.8, say: () => (TAILB.busy || group.shut ? "" : "Turn the wheel shut"), go: () => tailBusy(2.4, at, 6, () => { group.shut = true; tailSetDone("valve:" + q.id); hudTell("The pipes knock, and are quiet."); }, { every: 0.6 }) }); // prettier-ignore
      }
      W.jets.push(group);
      yield;
    }
  },
  tick(dt, W) {
    const T = TAILJ.warn + TAILJ.on + TAILJ.off;
    for (const G of W.jets) {
      const near = tailNearRoom(W, G.q);
      for (const j of G.jets) {
        if (!near || G.shut) { if (j.thick) { j.thick = Math.max(0, j.thick - dt * 1.4); j.puffs.forEach(s => (s.thick = j.thick)); } j.state = 0; continue; } // prettier-ignore
        j.t = (j.t + dt) % T;
        const state = j.t < TAILJ.warn ? 1 : j.t < TAILJ.warn + TAILJ.on ? 2 : 0;
        if (state !== j.state) {
          j.state = state;
          if (state === 1) sfx("adhiss", j.at, 0.45);
          if (state === 2) sfx("cloud", j.at, 0.8);
        }
        if (state && (j.hiss = (j.hiss || 0) - dt) <= 0)
          ((j.hiss = state === 1 ? 0.3 : 0.55), sfx("adhiss", j.at, state === 1 ? 0.3 : 0.6));
        // a thread of steam first, right at the split; then all of it
        j.thick += clamp((state === 2 ? 1 : 0) - j.thick, -dt * 0.8, dt * 5);
        j.puffs[0].thick = state === 1 ? Math.max(j.thick, 0.5) : j.thick;
        j.puffs[0].r = state === 1 ? 0.3 : 0.55;
        j.puffs[1].thick = j.thick;
        if (j.thick > 0.05 && Math.random() < dt * 24) { const v = 5 + Math.random() * 3; fxSpark(j.at[0], j.at[1], j.at[2], j.dir[0] * v, 0.6, j.dir[1] * v, 0.7, 0.22); } // prettier-ignore
        if (state !== 2 || j.t < TAILJ.warn + 0.15) continue;
        const ex = BODY.x - j.at[0], ez = BODY.z - j.at[2], a = ex * j.dir[0] + ez * j.dir[1], o = Math.abs(ex * j.dir[1] - ez * j.dir[0]); // prettier-ignore
        if (a > -0.2 && a < j.len * 0.6 && o < 0.3 + a * 0.06 && BODY.low < 0.6 && MOVE.kind !== "slide") fightHurt(1, j.at);
        for (const e of FOES.list) {
          if (e.dead || e.off || !e.awake || e.zapT > W.t) continue;
          const fx = e.p.x - j.at[0], fz = e.p.z - j.at[2], fa = fx * j.dir[0] + fz * j.dir[1]; // prettier-ignore
          if (fa > 0 && fa < j.len * 0.6 && Math.abs(fx * j.dir[1] - fz * j.dir[0]) < 0.4)
            ((e.zapT = W.t + 3), vset(FA, j.dir[0], 0, j.dir[1]), foeStagger(e, FA, 1.4));
        }
      }
    }
  },
});
// a pipe up a wall with its side blown out at the height of your chest, and a burnt streak where it blows
function tailJetBuild(W, K, side, put, u, len, rnd) {
  const c = [0.46, 0.28, 0.17], top = K.h - 0.05, p = y => tailAlongAt({ side, put }, u, y, 0.2), dir = [TAIL_OUT[side][0], TAIL_OUT[side][2]]; // prettier-ignore
  (pipe(K.r, p(0), p(1.12), 0.1, c), pipe(K.r, p(1.38), p(top), 0.1, c));
  for (const [a, b] of [
    [0.98, 1.1],
    [1.4, 1.5],
  ])
    put(u - 0.14, a, 0.06, u + 0.14, b, 0.34, [0.3, 0.2, 0.14], SOFT);
  for (let i = 0; i < 5; i++) { const s = i % 2 ? 1 : -1, y = 1.12 + rnd() * 0.2; put(u + s * (0.06 + 0.05 * rnd()), y, 0.18, u + s * 0.16, y + 0.05 + 0.05 * rnd(), 0.28 + 0.08 * rnd(), [0.55, 0.34, 0.2], SOFT); } // prettier-ignore
  put(u - 0.06, 1.12, 0.14, u + 0.06, 1.38, 0.2, BLACK, SOFT);
  // yellow and black round its foot, and the floor bleached along the jet
  put(u - 0.24, 0.002, 0.02, u + 0.24, 0.02, 0.5, [0.72, 0.45, 0.12], SOFT);
  for (let i = 0; i < 3; i++) put(u - 0.24 + i * 0.18, 0.02, 0.02, u - 0.16 + i * 0.18, 0.023, 0.5, BLACK, SOFT);
  for (let i = 0; i < 6; i++) { const a = 0.55 + (i / 6) * len * 0.62, w = 0.16 + 0.05 * i; put(u - w * (0.7 + 0.5 * rnd()), 0.002, a, u + w * (0.7 + 0.5 * rnd()), 0.005 + i * 0.0004, a + (len * 0.62) / 6 + 0.02, [0.52, 0.5, 0.47], { kind: "cloth", solid: false }); } // prettier-ignore
  const at = tailAlongAt({ side, put }, u, 1.24, 0.3), puffs = [0.5, 1.75].map((d, i) => { const q = tailAlongAt({ side, put }, u, 0, 0.3 + (d * len) / 3); q[1] = i ? 0.25 : 0.5; const s = { at: q, r: i ? 1.15 : 0.55 }; W.steams.push(s); return s; }); // prettier-ignore
  return { side, u, at, dir, len, puffs, thick: 0, t: rnd() * 5, state: 0 };
}

// ---------- seized doors: many of them must be cranked, and that is slow and loud ----------
addTrouble("seized", {
  name: "Seized doors",
  say: "Her doors have rusted into their frames. Bring your arms.",
  not: ["thin"],
  plan(D, rnd) {
    const at = Object.fromEntries(D.rooms.map(q => [q.id, q])),
      list = rnd.mix(D.doors.filter(d => d.kind === "door" && !d.lock && d.a !== D.entry && d.b !== D.entry)),
      n = Math.round(list.length * 0.42);
    // (never two one after the other: no room with more than one of them)
    const has = {};
    let left = n;
    for (const d of list) {
      if (!left || (has[d.a] || 0) + (has[d.b] || 0) > 1) continue;
      d.lock = { by: "jam", other: "force" };
      d.near = at[d.a].dist <= at[d.b].dist ? d.a : d.b;
      ((has[d.a] = (has[d.a] || 0) + 1), (has[d.b] = (has[d.b] || 0) + 1), left--);
    }
  },
});

// ---------- a leak to the outside: a tear in the hull that draws at you in gusts. Behind something solid, or low, it hardly has you ----------
addTrouble("leak", {
  name: "Torn hull",
  say: "Her side is open in places. Things drift out of her.",
  not: ["thin"],
  hulls: ["hauler", "crank", "choir", "lockup", "lamp"],
  plan(D, rnd) {
    let n = 0;
    for (const q of rnd.mix(D.rooms)) {
      if (
        n >= 3 ||
        q.role === "duct" ||
        q.role === "rest" ||
        q.role === "entry" ||
        q.id === D.goal ||
        q.id === D.exit ||
        q.put.some(p => p.what === "beat") ||
        Math.min(q.x1 - q.x0, q.z1 - q.z0) < 2.4 ||
        tailKind(q.kind).shell === "own"
      )
        continue;
      for (const side of rnd.mix(["N", "S", "W", "E"])) {
        const x = side === "N" || side === "S", lo = x ? q.x0 : q.z0, hi = x ? q.x1 : q.z1, line = { N: q.z0, S: q.z1, W: q.x0, E: q.x1 }[side], out = side === "N" || side === "W" ? -1 : 1; // prettier-ignore
        if (hi - lo < 3) continue;
        const at = Math.round(lerp(lo + 1.2, hi - 1.2, rnd()) * 4) / 4, far = line + out * 2.2, z = x ? [at - 1.3, Math.min(line, far), at + 1.3, Math.max(line, far)] : [Math.min(line, far), at - 1.3, Math.max(line, far), at + 1.3]; // prettier-ignore
        if (D.rooms.some(o => o !== q && o.x0 < z[2] + 0.3 && o.x1 > z[0] - 0.3 && o.z0 < z[3] + 0.3 && o.z1 > z[1] - 0.3))
          continue;
        if (z[0] < 1 && z[1] < 4 && z[3] > -4) continue; // (the lock's windows)
        if (D.link && Math.abs(z[0] - D.link.x - 1) < 4.5 && Math.abs((z[1] + z[3]) / 2 - D.link.z) < 4) continue;
        if (
          D.doors.some(
            d =>
              (d.a === q.id || d.b === q.id) &&
              !!d.ax === !x &&
              Math.abs(d.line - line) < 0.6 &&
              Math.abs(d.at - at) < d.w / 2 + 1.1,
          )
        )
          continue;
        // (and the floor before it, that 52 keeps free, is not the floor before a door)
        const f = side === "N" ? [at - 1.1, q.z0, at + 1.1, q.z0 + 1.6] : side === "S" ? [at - 1.1, q.z1 - 1.6, at + 1.1, q.z1] : side === "W" ? [q.x0, at - 1.1, q.x0 + 1.6, at + 1.1] : [q.x1 - 1.6, at - 1.1, q.x1, at + 1.1]; // prettier-ignore
        if (D.doors.some(d => { if (d.a !== q.id && d.b !== q.id) return false; const u = d.ax ? (d.line < (q.x0 + q.x1) / 2 ? q.x0 + 0.9 : q.x1 - 0.9) : d.at, v = d.ax ? d.at : d.line < (q.z0 + q.z1) / 2 ? q.z0 + 0.9 : q.z1 - 0.9; return u > f[0] - 0.75 && u < f[2] + 0.75 && v > f[1] - 0.75 && v < f[3] + 0.75; })) continue; // prettier-ignore
        q.torn = { side, at, w: 1.5, top: 1.95 };
        q.air = false;
        n++;
        break;
      }
    }
  },
  *build(W) {
    W.holes = [];
    for (const q of W.plan.rooms) {
      if (!q.torn) continue;
      const K = W.kits[q.id], T = q.torn, line = { N: q.z0, S: q.z1, W: q.x0, E: q.x1 }[T.side], put = wallFace(K.r, T.side, line), rnd = tailTroubleRnd(W, q.id), c = W.pal.trim, h = T.w / 2, back = -1.5; // prettier-ignore
      // outside: black, a few far lights, the hull's own ribs torn off
      put(T.at - 1.3, -0.1, back - 0.05, T.at + 1.3, 2.7, back, BLACK, { solid: false, rim: 0, kind: "rubber" });
      for (const s of [-1, 1])
        put(T.at + s * 1.3 - 0.03, -0.1, back, T.at + s * 1.3 + 0.03, 2.7, -0.2, [0.01, 0.011, 0.016], { solid: false, rim: 0 });
      (put(T.at - 1.3, 2.6, back, T.at + 1.3, 2.7, -0.2, [0.01, 0.011, 0.016], { solid: false, rim: 0 }),
        put(T.at - 1.3, -0.14, back, T.at + 1.3, -0.1, -0.2, [0.01, 0.011, 0.016], { solid: false, rim: 0 }));
      for (let i = 0; i < 26; i++) { const u = T.at + (rnd() - 0.5) * 2.4, v = 0.05 + rnd() * 2.4, s = 0.003 + 0.006 * rnd() ** 3; put(u - s, v - s, back, u + s, v + s, back + 0.004, rnd.odds(0.3) ? [1, 0.8, 0.6] : [0.8, 0.9, 1], { glow: 0.12 + 0.4 * rnd(), solid: false, lampless: true }); } // prettier-ignore
      // two ribs still stand in it: nobody falls out
      for (const u of [-0.26, 0.24])
        put(
          T.at + u - 0.035,
          0,
          -0.17,
          T.at + u + 0.035,
          T.top,
          -0.06,
          c.map(v => v * 0.7),
          { wear: 1 },
        );
      put(
        T.at - h,
        0.92,
        -0.14,
        T.at + h,
        0.98,
        -0.1,
        c.map(v => v * 0.6),
        { wear: 1 },
      );
      // the plates bent outward all round
      for (let i = 0; i < 26; i++) {
        const side = i % 3 - 1, l = 0.1 + 0.3 * rnd(), n = c.map(v => v * (0.55 + 0.7 * rnd())), o = { wear: 1, solid: false }; // prettier-ignore
        // (thin sheet, curled out of the frame, and teeth of it that still reach into the hole)
        if (side) {
          const u = T.at + side * h, v = rnd() * (T.top - 0.3), t = 0.1 + 0.3 * rnd(), in_ = 0.04 + 0.13 * rnd(); // prettier-ignore
          put(u - 0.009, v, -0.2 - l, u + 0.009, v + t, -0.1, n, { ...o, turn: [0, side * (0.2 + 0.6 * rnd()), 0] });
          put(
            Math.min(u, u - side * in_),
            v + t * 0.3,
            -0.13,
            Math.max(u, u - side * in_),
            v + t * 0.3 + 0.05 + 0.06 * rnd(),
            -0.118,
            n,
            { ...o, turn: [0, 0, 0.5 * (rnd() - 0.5)] },
          );
        } else {
          const u = T.at + (rnd() - 0.5) * (T.w - 0.3), t = 0.08 + 0.12 * rnd(), d = 0.05 + 0.16 * rnd(); // prettier-ignore
          put(u - t, T.top - 0.01, -0.2 - l, u + t, T.top + 0.008, -0.1, n, o);
          put(u - t * 0.6, T.top - d, -0.135, u + t * 0.5, T.top, -0.122, n, o);
        }
      }
      // scratches in the floor, all one way
      for (let i = 0; i < 9; i++) { const u = T.at + (rnd() - 0.5) * 1.6, a = 0.1 + rnd() * 1.4; put(u, 0.002, a, u + 0.02 + 0.03 * rnd(), 0.004, a + 0.5 + rnd(), [0.62, 0.6, 0.58], { kind: "cloth", solid: false }); } // prettier-ignore
      K.light(
        K.r.lamp(...tailAlongAt({ side: T.side, put }, T.at, 1.7, -1.0), {
          dir: [TAIL_OUT[T.side][0] * 0.9, -0.42, TAIL_OUT[T.side][2] * 0.9],
          cone: 110,
          power: 10,
          reach: 9,
          c: [0.62, 0.8, 1],
          fill: 0.12,
        }),
        { own: true },
      );
      W.holes.push({ q, at: tailAlongAt({ side: T.side, put }, T.at, 1, 0), t: rnd() * 5 });
      yield;
    }
  },
  tick(dt, W) {
    const A = TAIL.air;
    let pull = 0, gust = 0; // prettier-ignore
    for (const h of W.holes) {
      if (TAIL.at !== h.q) { h.t = Math.min(h.t, 0.2); continue; } // prettier-ignore
      // a moan, then two seconds of it, then it lets go
      h.t = (h.t + dt) % 5;
      const k = h.t < 1.1 ? 0.12 : h.t < 3.3 ? 1 : 0.22;
      h.k = (h.k || 0) + clamp(k - (h.k || 0), -dt * 1.6, dt * 2.6);
      if (h.t < 1.1) gust = Math.max(gust, h.t / 1.1);
      if (h.t < dt * 1.5) (sfx("shipwind", h.at, 0.5), sfx("adhiss", h.at, 0.7));
      const dx = h.at[0] - BODY.x, dz = h.at[2] - BODY.z, d = len2(dx, dz) || 1, near = clamp(1 - (d - 0.6) / 8, 0, 1); // prettier-ignore
      let f = h.k * (0.35 + 0.65 * near);
      // out of the draught behind anything as high as your belt
      if ((h.askT = (h.askT || 0) - dt) <= 0) ((h.askT = 0.12), (h.lee = tailLee(h.at, d)));
      f *= h.lee ? 0.2 : 1;
      f *= 1 - 0.62 * BODY.low;
      pull = Math.max(pull, f);
      if (d > 0.62 && BODY.ground && !BODY.pose && !TALK.on && !TAILB.busy)
        ((BODY.x += (dx / d) * f * 2.5 * dt), (BODY.z += (dz / d) * f * 2.5 * dt));
      if (Math.random() < dt * (3 + 22 * h.k)) {
        const a = Math.random() * 6.28, r = 1 + Math.random() * 4, x = clamp(h.at[0] + Math.cos(a) * r, h.q.x0 + 0.2, h.q.x1 - 0.2), z = clamp(h.at[2] + Math.sin(a) * r, h.q.z0 + 0.2, h.q.z1 - 0.2), v = 2 + 4 * h.k, e = len2(h.at[0] - x, h.at[2] - z) || 1; // prettier-ignore
        fxSpark(x, 0.3 + Math.random() * 1.4, z, ((h.at[0] - x) / e) * v, 0.8, ((h.at[2] - z) / e) * v, 0.3, 0.4);
      }
      if (h.k > 0.7 && !TAILV.told.pull) ((TAILV.told.pull = 1), hudTell("It draws you out. Get low, or behind something.", 4));
    }
    A.pull += (pull - A.pull) * (1 - Math.exp(-8 * dt));
    A.gust = gust;
  },
});
// does something solid stand between you and the hole?
function tailLee(at, d) {
  const dx = (at[0] - BODY.x) / d, dz = (at[2] - BODY.z) / d; // prettier-ignore
  for (let a = 0.35; a < Math.min(2.2, d - 0.5); a += 0.2) {
    const x = BODY.x + dx * a, z = BODY.z + dz * a; // prettier-ignore
    for (const s of solidNear(x, z, 0.05))
      if (x > s[0] && x < s[3] && z > s[2] && z < s[5] && s[1] < 0.5 && s[4] > 0.7) return true;
  }
  return false;
}

// ---------- cold: ice on the floors, and you go stiff. Stoves and warm pipes keep you going ----------
addTrouble("cold", {
  name: "Frozen through",
  say: "She shines. That is frost, all of it.",
  hulls: ["hauler", "crank", "choir", "lockup", "lamp"],
  not: ["burst"],
  plan(D, rnd) {
    for (const q of D.rooms)
      if (
        q.role !== "duct" &&
        q.role !== "rest" &&
        q.id !== D.entry &&
        rnd.odds(q.role === "way" || q.role === "hall" ? 0.85 : 0.6)
      )
        q.cold = true;
  },
  *build(W) {
    W.ice = [];
    W.warm = [];
    for (const q of W.plan.rooms) {
      if (q.role === "duct") continue;
      const K = W.kits[q.id], r = K.r, rnd = tailTroubleRnd(W, q.id); // prettier-ignore
      if (!q.cold) {
        // a stove that somebody left burning, or a fat warm pipe: you see its glow from the door
        const s = K.along(0.95, 0.65);
        if (s) tailStove(W, K, s);
        yield;
        continue;
      }
      r.amb = r.amb.map((v, i) => v * [0.7, 0.95, 1.35][i]);
      // sheets of ice, some right across the way
      const n = clampT(Math.round((K.w * K.d) / 14), 1, 4);
      for (let i = 0; i < n; i++) {
        const w = Math.min(K.w - 0.3, 1.6 + rnd() * 2.6), d = Math.min(K.d - 0.3, 1.5 + rnd() * 2), x = lerp(q.x0 + 0.1, q.x1 - 0.1 - w, rnd()), z = lerp(q.z0 + 0.1, q.z1 - 0.1 - d, rnd()); // prettier-ignore
        W.ice.push([x + 0.1, z + 0.1, x + w - 0.1, z + d - 0.1, q.id]);
        // (three plates over each other with ragged ends: no straight edge)
        for (let j = 0; j < 7; j++) { const a = j / 7, m = 0.35 * Math.sin((a + 0.07) * Math.PI) ** 0.5 + 0.15, c = x + w / 2 + (rnd() - 0.5) * 0.24; r.box(c - w * m, 0.001, z + a * d, c + w * m, 0.009, z + (a + 1 / 7) * d, [0.2, 0.3, 0.39], { solid: false, wet: 1, wear: 0, rim: 0 }); } // prettier-ignore
        for (let j = 0; j < 5; j++) { const a = x + rnd() * w * 0.8 + 0.1 * w, b = z + rnd() * d * 0.8 + 0.1 * d, l = 0.2 + rnd() * 0.6; r.box(a, 0.009, b, a + (j % 2 ? l : 0.009), 0.0105, b + (j % 2 ? 0.009 : l), [0.45, 0.58, 0.68], { solid: false, rim: 0 }); } // prettier-ignore
      }
      yield;
      // frost climbs the walls, and hangs from the pipes
      for (const side of ["N", "S", "W", "E"]) {
        const put = K.wall[side], x = side === "N" || side === "S", a = x ? q.x0 : q.z0, b = x ? q.x1 : q.z1; // prettier-ignore
        if (!put) continue;
        for (let u = a + 0.05; u < b - 0.25; u += 0.17) {
          if (K.doors.some(d => d.side === side && Math.abs(d.at - u - 0.08) < d.w / 2 + 0.24)) continue;
          const f = 0.12 + 0.5 * hash(u * 3.1 + a) ** 2 + 0.16 * Math.sin(u * 0.9 + a) + 0.1 * rnd();
          if (f > 0.1)
            put(u, 0, 0.05, u + 0.175, f, 0.062 + 0.012 * rnd(), [0.6, 0.7, 0.78], { kind: "cloth", solid: false, rim: 0.4 });
          if (rnd.odds(0.17) && q.h < 3.4) { const l = 0.1 + 0.35 * rnd() ** 2, o = 0.12 + rnd() * 0.25; put(u, q.h - l * 0.6, o, u + 0.035, q.h - 0.02, o + 0.035, [0.62, 0.76, 0.86], SOFT), put(u + 0.008, q.h - l, o + 0.008, u + 0.026, q.h - l * 0.6, o + 0.026, [0.7, 0.84, 0.94], SOFT); } // prettier-ignore
        }
        yield;
      }
    }
  },
  tick(dt, W) {
    const A = TAIL.air, q = TAIL.at, go = len2(BODY.vx, BODY.vz); // prettier-ignore
    const on =
      BODY.ground &&
      BODY.y < 0.1 &&
      W.ice.some(v => v[4] === (q && q.id) && BODY.x > v[0] && BODY.x < v[2] && BODY.z > v[1] && BODY.z < v[3]);
    TAILV.slip = on ? 0.13 : 1;
    if (on && !TAILV.ice && go > 1)
      (sfx("slide", null, 0.4), TAILV.told.ice || ((TAILV.told.ice = 1), hudTell("Ice. You go where you were going.", 3)));
    TAILV.ice = on;
    const fire = W.warm.some(v => len2(BODY.x - v[0], BODY.z - v[2]) < 2.4);
    A.warm = clamp(
      A.warm + dt * (fire ? 1 / 5 : q && q.cold ? (go > 2.6 ? -1 / 150 : go > 0.4 ? -1 / 95 : -1 / 60) : 1 / 40),
      0,
      1,
    );
    W.run.warm = A.warm;
    if (A.warm < 0.4 && !TAILV.told.stiff) ((TAILV.told.stiff = 1), hudTell("Your legs go stiff. Find something warm.", 4));
    if (A.warm < 0.35 && (TAILV.shiver = (TAILV.shiver || 0) - dt) <= 0)
      ((TAILV.shiver = 2.6 + 2 * Math.random()), sfx("adbreath", null, 0.4));
    if (A.warm <= 0 && (TAILV.hurtT += dt) > 9) ((TAILV.hurtT = 0), FIGHT.hp > 1 && fightHurt(1, null));
    else if (A.warm > 0) TAILV.hurtT = 0;
  },
});
// a small iron stove with a grate that glows
function tailStove(W, K, s) {
  const u = (s.a + s.b) / 2, p = s.put || wallFace(K.r, s.side, { N: K.z0, S: K.z1, W: K.x0, E: K.x1 }[s.side]), c = [0.16, 0.15, 0.16], at = tailAlongAt({ side: s.side, put: p }, u, 0.6, 0.75); // prettier-ignore
  (p(u - 0.3, 0.12, 0.08, u + 0.3, 0.82, 0.52, c, { wear: 1 }),
    p(u - 0.34, 0.82, 0.05, u + 0.34, 0.87, 0.56, [0.22, 0.2, 0.2], { wear: 1 }));
  for (const a of [-0.28, 0.22]) for (const d of [0.1, 0.44]) p(u + a, 0, d, u + a + 0.06, 0.12, d + 0.06, c, SOFT);
  p(u - 0.21, 0.3, 0.52, u + 0.21, 0.62, 0.524, [1, 0.42, 0.12], { glow: 0.42, solid: false, lampless: true });
  for (let i = 0; i < 5; i++) p(u - 0.2 + i * 0.092, 0.29, 0.524, u - 0.17 + i * 0.092, 0.63, 0.545, BLACK, SOFT);
  pipe(
    K.r,
    tailAlongAt({ side: s.side, put: p }, u, 0.87, 0.2),
    tailAlongAt({ side: s.side, put: p }, u, K.h - 0.02, 0.2),
    0.06,
    [0.24, 0.2, 0.2],
  );
  K.light(
    K.r.lamp(...at, {
      power: 5,
      reach: 5,
      c: [1, 0.46, 0.17],
      fill: 0.35,
      dir: [TAIL_OUT[s.side][0], 0.1, TAIL_OUT[s.side][2]],
      cone: 170,
      fail: "dip",
      failing: 0.3,
    }),
    { own: true },
  );
  W.warm.push(at);
}

// ---------- every frame in a deck (called by 52) ----------
function tailTroubleTick(dt, W) {
  const A = TAIL.air;
  TAILV.slip = 1;
  if (FIGHT.down || TAIL.quiet) return;
  for (const id of W.run.troubles) { const T = TAIL.troubles[id]; if (T && T.tick) callSafe("trouble " + id, T.tick, dt, W); } // prettier-ignore
  tailAirTick(dt, W);
  TAILV.slow = (1 - 0.5 * A.gone) * (A.cold ? 0.78 + 0.22 * smooth(clamp(A.warm / 0.4, 0, 1)) : 1);
  if (W.keeper) callSafe("keeper", tailKeeperTick, dt, W);
  tailTroubleVeil(A.gone * 0.94, A.cold ? 0.9 * smooth(clamp(1 - A.warm / 0.45, 0, 1)) : 0, 0.94 * smooth(TAILV.dazzle || 0));
  tailAirBar();
}
// nothing of it stays on when you are out of there
tailOn("leave", () => (tailTroubleVeil(0, 0), TAILV.bar && (TAILV.bar.style.display = "none")));

// ---------- somebody behind a door: a lock that a person opens (planned by tailKeeper, 51) ----------
// Four ways past them: give back what is theirs, talk (air, or the truth), knock and step aside, and slip in when they come out to look; or wait until they go out by themselves. And always the low way or force
const TAIL_KEEPERS = {
  strippers: {
    name: "Pim", voice: "mid", look: { h: 1.72, fat: -0.3, broad: 1, skin: 7, hair: [0.24, 0.15, 0.1], style: "short", beard: "stubble", gaunt: 0.4, chin: "long", nose: "broad", top: "jersey", suit: [0.42, 0.3, 0.2], patch: [0.24, 0.27, 0.3], dark: [0.2, 0.18, 0.2], side: 1, tools: true },
    first: ["I'm not coming out. You can tell them that.", "...You're not one of them. You knocked."],
    why: ["I was number six. I put my cutter down, two days ago. You don't put your cutter down.", "They still count. I hear them stop, before six."],
    in_: "Sit where you like. If they ask, there's no number six.",
  },
  holdouts: {
    name: "Little Ansa", voice: "woman", look: { h: 1.6, fat: -0.4, broad: 0.92, fem: true, build: 0, skin: 9, hair: [0.12, 0.1, 0.1], style: "bun", gaunt: 0.4, chin: "round", nose: "straight", top: "coat", suit: [0.34, 0.27, 0.36], patch: [0.42, 0.34, 0.2], under: [0.4, 0.36, 0.3], dark: [0.2, 0.18, 0.2], side: -1, scarf: [0.44, 0.4, 0.3], wraps: true },
    first: ["This is the door, and I'm who keeps it.", "I've kept it since I was six. You're the first who came to it."],
    why: ["Because it's a door. If anybody can come through, it's a hole.", "I drew the bolt this morning, to see if I would. Then I put it back."],
    in_: "So that's what it's like when somebody comes in.",
  },
  rival: {
    name: "Wick", voice: "high", look: { h: 1.75, fat: -0.2, broad: 0.98, skin: 2, hair: [0.5, 0.36, 0.2], style: "short", beard: "", chin: "round", nose: "straight", top: "vest", suit: [0.18, 0.3, 0.34], under: [0.5, 0.42, 0.28], patch: [0.24, 0.24, 0.27], dark: [0.2, 0.2, 0.23], side: 1, knees: true, strap: true, glove: "open" },
    first: ["Tove? ... You're not Tove.", "She said: shut it, and open it for nobody. She was very clear about nobody."],
    why: ["It's my first ship. I had two things to do, and the other one was carrying the cup.", "She said there'd be a second tug. She said you'd be charming."],
    in_: "If she asks, you were very strong.",
  },
}; // prettier-ignore
// they are made with their room
function tailKeeperMake(K, put) {
  const C = TAIL_KEEPERS[K.W.run.company], [x, z, yaw] = put.spot || [(K.x0 + K.x1) / 2, (K.z0 + K.z1) / 2, 0]; // prettier-ignore
  K.who({ id: put.id, name: C.name, voice: C.voice, look: { ...C.look }, x, z, yaw });
  const Q = (K.W.keeper = {
    C,
    id: put.id,
    room: K.room.id,
    door: put.data.door,
    home: [x, z, yaw],
    do: "in",
    t: 0,
    need: 75 + 40 * K.rnd(),
    cross: 0,
    face: [0, 0, 0],
    in_: null,
    out: null,
    far: 0, // how much farther than the spot before their door they go to look
    corner: null, // the room they look into, when there is no room to step aside before their door
    p: null,
  });
  K.use({ who: put.id, near: 2.1, at: () => (Q.p ? vset(Q.face, Q.p.neck.p[0], Q.p.neck.p[1] + 0.1, Q.p.neck.p[2]) : [0, -50, 0]), say: () => (TALK.on || !Q.p || Q.do !== "in" || Q.D.lock ? "" : "Talk"), go: () => tailKeeperTalk(Q, "inside") }); // prettier-ignore
}
// what the door says, from either side
function tailKeeperWord(D) {
  const Q = TAIL.W.keeper;
  return TALK.on || (Q && Q.do !== "in" && Q.do !== "wait") ? "" : tailNearSide(D) ? "Knock" : "Draw the bolt";
}
// you knock (from inside: you open it)
function tailKeeperKnock(D) {
  const Q = TAIL.W.keeper, at = [D.x, 1.2, D.z]; // prettier-ignore
  if (!tailNearSide(D)) return tailBusy(0.7, at, 3, () => tailUnlock(D, "person"));
  for (const t of [0, 0.22, 0.5]) worldAfter(t, () => sfx("knock", at, 0.7));
  noiseMake(D.x, D.z, 6, 0.3);
  tailEmit("knock", { door: D.d });
  if (!Q || !Q.p) return hudTell("Nobody answers.", 2.4);
  if (Q.do === "wait") return void (Q.t = 0);
  tailKeeperGo(Q, "come", Q.in_, 1.1);
}
// they walk somewhere; there they do the next thing. False: no way there
function tailKeeperGo(Q, what, to, pace = 1, yaw = null) {
  Q.do = what;
  Q.t = 0;
  Q.there = false;
  return tailWalk(Q.id, to[0], to[1], pace, () => (Q.there = true), yaw);
}
// is one of the others about, on your side of the door (they hear them through it)
const tailKeeperHears = Q => FOES.list.some(f => !f.dead && !f.off && f.state !== "held" && !/^hold/.test(f.id || "") && len2(f.p.x - Q.D.x, f.p.z - Q.D.z) < 13); // prettier-ignore
// the talk, through the door or, later, without one
function tailKeeperTalk(Q, start) {
  const C = Q.C, D = Q.D, has = tailHasKey(D), foes = tailKeeperHears(Q), crew = TAIL.run.company === "strippers"; // prettier-ignore
  const yes = () => (Q.yes = true), back = { say: ["Mm?"] }; // prettier-ignore
  const ask = [
    ...(has ? [["I found a cup. There's a name in it.", "cup"]] : []),
    ["Why is it shut?", "why"],
    [foes ? "There's nobody out here but me." : "Listen. It's quiet. There's only me out here.", foes ? "lie" : crew ? "true" : "alone"],
    ["I'll put some of my air in your tank. A minute's worth.", "air", () => { TAIL.air.left -= 60; sfx("adhiss", null, 0.5); }, { need: () => TAIL.air.left > 90 }],
    ["Never mind.", null],
  ]; // prettier-ignore
  back.opts = ask;
  personLook(Q.p, "you");
  talkOpen(Q.p, { start, nodes: {
    a: { say: C.first, opts: ask },
    b: { say: [Q.cross > 0 ? "Knock, and then nobody. That was you. I'm not simple." : "Still you. Still me."], opts: ask },
    why: { say: [...C.why, "And don't knock and run off. I always have to go and look."], opts: ask },
    cup: { say: ["...Hold it up to the slot. Turn it.", "That's my name. All right. All right, stand back, it sticks."], run: yes, next: null },
    lie: { say: ["I can hear one of them walking from here.", "Come back when that's true."], opts: ask },
    alone: { say: ["That's what I'd say, too, if I were you, and there were four of you."], opts: ask },
    true: { say: ["...", "It is quiet. It hasn't been quiet since we came.", "Quick, then."], run: yes, next: null },
    air: { say: ["That's yours. You need that.", "...People don't do that. Wait, I'll get the bolt."], run: yes, next: null },
    inside: { say: [C.in_], next: null },
  } }, () => {
    personLook(Q.p, null);
    if (start === "inside") return;
    if (Q.yes) return void (tailUnlock(D, "person"), tailKeeperGo(Q, "home", Q.home, 1, Q.home[2]));
    tailKeeperGo(Q, "home", Q.home, 1, Q.home[2]);
  }); // prettier-ignore
}
// what they do, every frame
function tailKeeperTick(dt, W) {
  const Q = W.keeper;
  if (!Q.p) {
    if (!W.navOk || !(Q.p = tailWho(Q.id))) return;
    const D = (Q.D = W.doors[Q.door]), d = D.d, s = tailKeeperSide(W, Q); // prettier-ignore
    const at = (n, u) => (d.ax ? [d.line + s * n, d.at + u] : [d.at + u, d.line + s * n]);
    Q.in_ = [0.85, 1.1, 1.4].map(n => at(n, 0)).find(c => navOk(...c)) || Q.home;
    // (no room to step aside before their door: then they look round the next corner, and that is where you stand aside)
    const c = tailKeeperCorner(W, Q);
    if (c) Object.assign(Q, c);
    for (const n of [-3.4, -2.9, -2.4, -1.9, -1.5]) for (const u of [0, 1, -1]) Q.out ||= navOk(...at(n, u)) && useSees([D.x - (d.ax ? s * 0.4 : 0), 1.4, D.z - (d.ax ? 0 : s * 0.4)], [at(n, u)[0], 1.4, at(n, u)[1]]) ? at(n, u) : null; // prettier-ignore
  }
  const D = Q.D, p = Q.p, far = len2(BODY.x - D.x, BODY.z - D.z); // prettier-ignore
  Q.t += dt;
  Q.cross = Math.max(0, Q.cross - dt);
  if (TALK.on) return;
  const inside = TAIL.at && TAIL.at.id === Q.room;
  if (!D.lock) {
    // (open for good: they keep to their place)
    if (Q.do !== "in" && Q.do !== "home") tailKeeperGo(Q, "home", Q.home, 1, Q.home[2]);
    if (Q.do === "home" && (Q.there || Q.t > 12)) Q.do = "in";
    return;
  }
  if (Q.do === "in") {
    // (you have come in by the low way)
    if (inside && !Q.met && len2(BODY.x - p.x, BODY.z - p.z) < 4 && useSees([p.x, 1.6, p.z], [BODY.x, 1.3, BODY.z]))
      ((Q.met = true), say(p, "How did you... No. Don't tell me. The bolt is on this side.", 3.5));
    // now and then they have to go out: for water, for a look
    if (
      !inside &&
      Q.out &&
      TAIL.at &&
      (TAIL.at.id === D.near || TAIL.at.id === Q.corner) &&
      (Q.need -= dt) < 0 &&
      !tailKeeperHears(Q)
    )
      tailKeeperGo(Q, "look", Q.in_, 1);
  } else if (Q.do === "come") {
    if (!Q.there && Q.t < 9) return;
    ((Q.do = "wait"), (Q.t = 0));
  } else if (Q.do === "wait") {
    // (they speak to who stands before the door, not beside it)
    if (
      far < 2.3 &&
      Math.abs(D.d.ax ? BODY.z - D.z : BODY.x - D.x) < 1.05 &&
      !inside &&
      !FOES.list.some(f => f.awake && !f.dead && !f.off)
    )
      return void (tailKeeperTalk(Q, Q.told ? "b" : "a"), (Q.told = true));
    if (Q.t < 0.4 || inside) return void (inside && tailKeeperGo(Q, "home", Q.home, 1, Q.home[2]));
    if (!Q.asked) return void ((Q.asked = true), say(p, Q.cross > 0 ? "Not again." : "Yes? ... Hello?", 2));
    if (Q.t < 3) return;
    Q.asked = false;
    if (Q.cross > 0 || !Q.out || tailKeeperHears(Q))
      return void (tailKeeperHears(Q) && say(p, "No. I can hear you out there. Go away.", 2.5),
      tailKeeperGo(Q, "home", Q.home, 1, Q.home[2]));
    Q.do = "look";
    Q.there = true;
  } else if (Q.do === "look") {
    if (!Q.there && Q.t < 9) return;
    // the bolt, heard; then the door
    if (!Q.bolt) return void ((Q.bolt = true), (Q.t = 0), (Q.there = true), sfx("locker", [D.x, 1.1, D.z], 0.8));
    if (Q.t < 0.7) return;
    doorSet(D.m, true);
    if (D.m.open < 0.6) return;
    Q.bolt = false;
    if (Q.corner) say(p, "You're down by the corner, are you? I can hear the plates.", 3);
    tailKeeperGo(Q, "out", Q.out, 0.95);
  } else if (Q.do === "out" || Q.do === "stand") {
    if (Q.do === "out" && (Q.there || Q.t > 8 + Q.far)) ((Q.do = "stand"), (Q.t = 0));
    // do they see you: in front of them, near, and not in the dark
    const d = len2(BODY.x - p.x, BODY.z - p.z), off = Math.abs(turnTo(p.yaw, Math.atan2(BODY.z - p.z, BODY.x - p.x))); // prettier-ignore
    if (
      !inside &&
      d < lerp(1.6, 6, SNEAK.light) * lerp(1, 0.6, BODY.low) &&
      off < (Q.do === "out" ? 0.7 : 1.1) &&
      useSees([p.x, 1.6, p.z], [BODY.x, 1.3 - 0.5 * BODY.low, BODY.z])
    ) {
      Q.cross = 70;
      say(p, "Ha! I knew it. I knew somebody was there.", 2.5);
      return void tailKeeperGo(Q, "back", Q.in_, 1.9);
    }
    if (Q.do === "stand" && Q.t > 5) (say(p, "...Nobody. Of course nobody.", 2.2), tailKeeperGo(Q, "back", Q.in_, 1));
  } else if (Q.do === "back") {
    if (!Q.there && Q.t < 12 + Q.far && !(inside && len2(BODY.x - p.x, BODY.z - p.z) < 2.6)) return;
    if (inside)
      return void (say(p, "Oh. ... Well. You're in, then. Leave it open, it's done now.", 3.5), tailUnlock(D, "person"));
    doorSet(D.m, false);
    Q.need = 80;
    sfx("locker", [D.x, 1.1, D.z], 0.5);
    tailKeeperGo(Q, "home", Q.home, 1, Q.home[2]);
  } else if (Q.do === "home" && (Q.there || Q.t > 12)) Q.do = "in";
}
// on which side of their door they live: -1 or 1 along its axis
function tailKeeperSide(W, Q) {
  const q = W.plan.rooms.find(v => v.id === Q.room), d = Q.D.d; // prettier-ignore
  return (d.ax ? (q.x0 + q.x1) / 2 : (q.z0 + q.z1) / 2) > d.line ? 1 : -1;
}
// a narrow way before their door: the nearest doorway on from there where you can stand beside it. { out: where they stand to look, corner: that room, far, hide }, or null when you can step aside at the door itself
function tailKeeperCorner(W, Q) {
  if (tailRoomBeside(W.plan, Q.D.d.near, Q.D.d)) return null;
  for (const c of tailCorners(W.plan, Q.D.d, Q.room)) {
    const { d, s } = c,
      at = (n, u) => (d.ax ? [d.line + s * n, d.at + u] : [d.at + u, d.line + s * n]),
      u = d.w / 2 + 0.95, // prettier-ignore
      stand = [2.6, 2.2, 1.8, 1.5].map(n => at(n, 0)).filter(p => navOk(...p)),
      // (not with their nose to a crate: where they have the room before them)
      out = stand.find(p => useRay([p[0], 1.6, p[1]], d.ax ? [s, 0, 0] : [0, 0, s], 2) > 1.5) || stand.at(-1),
      hide = [0.6, 0.85].flatMap(n => [at(n, u), at(n, -u)]).find(p => navOk(...p));
    if (out && hide) return { out, corner: c.id, far: c.far, hide };
  }
  return null;
}

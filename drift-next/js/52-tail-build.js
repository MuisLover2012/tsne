// ===== 52-tail-build: from a plan (51) to a place that stands, is lit and plays, in small steps. The places are "tailA" and "tailB", by turns. How to use it: NOTES-5.md, "Maker" =====
// W, one per deck that stands: { plan (a copy: marks made on it are gone when the deck is made again), run, n, hull, pal, kits: { roomId: K }, rooms: { roomId: Room }, place, movers, doors: { doorId: D },
//   uses, ticks, lamps, power: [0..1 per section], notices: [fn(foe, d)], people, been: { roomId: true }, t }
// D, a door that stands: { id, d (its DOOR), m (its Mover or null for an open way), kind, lock (as it is now), stop }
Object.assign(TAIL, { asked: {}, made: {}, at: null, W: null, foesTo: [], guns: null });
const TAILB = { top: 2.17, crawl: 1.22, reach: 0.42, cell: 0.25, busy: null, hurry: 3.2 };
const tailIsDone = key => !!(TAIL.run && TAIL.run.done && TAIL.run.done[key]);
const tailSetDone = (key, v = true) => (typeof tailDone === "function" ? tailDone(key, v) : ((TAIL.run.done ||= {})[key] = v));

// ---------- starting ----------
// which of the two places is free for the next deck
const tailFreePlace = () => (PLACE && PLACE.id === "tailA" ? "tailB" : "tailA");
// open a deck at once (scripts, the address line, loading). Returns the place's id
function tailGo(run, deck = 0) {
  const id = tailFreePlace();
  TAIL.asked[id] = { run, deck };
  TAIL.run = run;
  placeStart(id);
  return id;
}
// begin to make a deck while you go on where you are; when worldReady(id), worldJoin(id, { move }) takes you over. Returns the id
function tailNear(run, deck = 0, fast = false) {
  const id = tailFreePlace(),
    a = TAIL.asked[id];
  if (WORLD.next && WORLD.next.id === id && a && a.run === run && a.deck === deck) return ((a.fast ||= fast), id);
  worldDrop();
  TAIL.asked[id] = { run, deck, fast };
  worldNear(id);
  if (WORLD.next) WORLD.next.work = tailNearWork(WORLD.next.work, TAIL.asked[id]);
  return id;
}
// what the hulls keep about the one deck you are in (its pipes, its cranks, its growth, its chains): the deck that is being made has its own, or making it would empty them under your feet
const tailHullKeeps = () => [[TAIL_AIRS, { W: null, open: [] }], [TAIL_TURNS, { W: null, sec: 0, left: 0, spin: 0, push: 0, wheel: null, first: null, n: 0 }], [TAIL_GROWN, { W: null, list: [], hid: 0 }], [TAIL_CHAINS, { W: null, pairs: [], boards: [] }]]; // prettier-ignore
// change them over: what was in the hulls' hands comes back in `k`
function tailHullTurn(k) {
  for (const [o, f] of k) for (const n in f) { const v = o[n]; o[n] = f[n]; f[n] = v; } // prettier-ignore
}
// the making of a deck while you are in another: with its own hands (see above), and at the end all that can be done before you are there: the dead are laid down now, while nobody sees it
function* tailNearWork(work, ask) {
  if (typeof TAIL_CHAINS === "undefined") return yield* work;
  const mine = (ask.hulls = tailHullKeeps());
  let r, t0; // prettier-ignore
  do {
    t0 = performance.now();
    tailHullTurn(mine);
    // (when you wait for it more goes into a frame, but it stops in time: the world's own `hurry` is 5 ms and one step more, too much for one frame)
    try {
      do r = work.next();
      while (!r.done && ask.fast && performance.now() - t0 < TAILB.hurry);
    } finally {
      tailHullTurn(mine);
    }
    if (!r.done) yield;
  } while (!r.done);
  for (; typeof tailLay === "function"; ) {
    const i = TAILT.deads.findIndex(d => PEOPLE.some(p => p.id === d.id && p.feet));
    if (i < 0) return;
    const d = TAILT.deads.splice(i, 1)[0];
    yield* tailLay(
      d,
      PEOPLE.find(p => p.id === d.id && p.feet),
    );
  }
}
for (const id of ["tailA", "tailB"]) {
  addPlaceSteps(id, () => tailMake(id));
  addLife(id, () => {
    const W = TAIL.made[id],
      scenes = {};
    for (const d of W ? W.people : [])
      if (d.acts && d.acts.length) scenes["does_" + d.id] = { auto: true, loop: true, acts: { [d.id]: d.acts } };
    return { people: W ? W.people.map(({ acts, ...d }) => d) : [], items: [], furniture: [], scenes };
  });
}

// ---------- one deck ----------
function* tailMake(id) {
  let ask = TAIL.asked[id];
  if (!ask) {
    // (after loading a save: the run is in the ledger)
    const now = tailKept().now;
    ask = TAIL.asked[id] = TAIL.run
      ? { run: TAIL.run, deck: TAIL.run.deck || 0 }
      : now && now.run
        ? { run: now.run, deck: now.run.deck || 0 }
        : { run: tailRunMake(1, { hull: Object.keys(TAIL.hulls)[0] || "hauler" }), deck: 0 };
    TAIL.run ||= ask.run;
  }
  // (made at once, in the place of the last one: the hulls' hands are emptied first, so that all is numbered as it was)
  if (!ask.hulls && typeof TAIL_CHAINS !== "undefined") tailHullTurn(tailHullKeeps());
  const run = ask.run,
    n = clamp(ask.deck, 0, run.decks.length - 1),
    plan = JSON.parse(JSON.stringify(run.decks[n])),
    hull = TAIL.hulls[tailHullAt(run, n)] || { id: run.hull, pal: {} },
    pal = {
      wall: [0.35, 0.33, 0.37],
      trim: [0.29, 0.28, 0.34],
      paint: [0.7, 0.42, 0.16],
      dark: DARK,
      lamp: [1, 0.66, 0.36],
      amb: [0.07, 0.062, 0.08],
      ...(hull.pal || {}),
    },
    W = (TAIL.made[id] = {
      id,
      plan,
      run,
      n,
      hull,
      pal,
      kits: {},
      rooms: {},
      movers: [],
      doors: {},
      uses: [],
      ticks: [],
      enters: {},
      lamps: [],
      steams: [],
      notices: [],
      people: [],
      been: {},
      power: [],
      at: {},
      t: 0,
      seed: tailRnd(run.seed).fork("build" + n),
    }),
    amb = hull.amb || pal.amb,
    b = plan.bounds,
    all = new Room("all", [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, -90, -89], amb), // (no room at all: what a fight brings along belongs to it, and every room is lit by it)
    portals = (W.portals = []),
    rooms = [];
  for (let i = 0; i < (plan.parts || 1); i++)
    W.power[i] = run.done && run.done["power:" + n + ":" + i] !== undefined ? run.done["power:" + n + ":" + i] : 1;
  W.all = all;
  for (const q of plan.rooms) {
    const r = new Room(q.id, [q.x0 - 0.25, q.z0 - 0.25, q.x1 + 0.25, q.z1 + 0.25], [...(q.amb || amb)]);
    r.haze = q.role === "duct" ? 0 : hull.haze || 0.003;
    r.plan = q;
    r.sees.push(all);
    W.rooms[q.id] = r;
    rooms.push(r);
  }
  const by = Object.fromEntries(plan.rooms.map(q => [q.id, q]));
  // ---- the lock or the lift at both ends ----
  const lockDoors = {},
    entry = W.rooms[plan.entry];
  let lock = null, cab = null; // prettier-ignore
  if (n === 0 && typeof tailLock === "function") lock = tailLock({ ship: null, tail: entry }, W.movers, lockDoors);
  else lock = tailCab(W, -3, 0, null, entry, lockDoors, n === 0 ? ["ship", "tail"] : ["up0", "down0"]);
  W.lock = lock;
  if (plan.link) cab = W.cab = tailCab(W, plan.link.x, plan.link.z, W.rooms[plan.exit], null, lockDoors, ["up1", "down1"]);
  yield;
  for (const [r, to, d] of [
    [lock, entry, lockDoors.tail || lockDoors.down0],
    [cab, cab && W.rooms[plan.exit], lockDoors.up1],
  ]) {
    // prettier-ignore
    if (!r) continue;
    (r.sees.push(to, all), to.sees.push(r));
    const x = d.at[0], z = d.shut; // prettier-ignore
    portals.push({ rooms: [r, to], box: [x - 0.25, 0, z - 0.5, x + 0.25, 2.05, z + 0.5], door: d });
    rooms.push(r);
  }
  // ---- what sees what ----
  for (const d of plan.doors) {
    const a = W.rooms[d.a], c = W.rooms[d.b]; // prettier-ignore
    if (!a.sees.includes(c)) (a.sees.push(c), c.sees.push(a));
  }
  // ---- shells: floor, roof, four walls with their holes ----
  for (const q of plan.rooms) yield* tailShell(W, q);
  for (const d of plan.doors) {
    tailDoorBuild(W, d);
    const D = W.doors[d.id], w = d.w / 2, t = tailTop(W, d), box = d.ax ? [d.line - 0.25, 0, d.at - w, d.line + 0.25, t, d.at + w] : [d.at - w, 0, d.line - 0.25, d.at + w, t, d.line + 0.25]; // prettier-ignore
    portals.push({ rooms: [W.rooms[d.a], W.rooms[d.b]], box, door: D.m && D.kind !== "gate" ? D.m : undefined });
    yield;
  }
  // ---- what stands in them. First the floor that a tale has asked for, then the room itself, then what lies there ----
  for (const q of plan.rooms) {
    const K = W.kits[q.id];
    if (q.role === "duct") continue;
    if (q.torn) { const t = q.torn, a = t.at - 1.1, b = t.at + 1.1; t.side === "N" ? K.take(a, q.z0, b, q.z0 + 1.6) : t.side === "S" ? K.take(a, q.z1 - 1.6, b, q.z1) : t.side === "W" ? K.take(q.x0, a, q.x0 + 1.6, b) : K.take(q.x1 - 1.6, a, q.x1, b); } // prettier-ignore
    tailHoldFloor(K);
    yield;
    const kind = tailKind(q.kind),
      build = kind.build || tailPlainBuild;
    yield* tailRun(build, K);
    yield;
    for (const p of q.put) {
      // (the room has closed the way to it: then it lies where you can come)
      if (/^(key|bottle|loot|kit|cut|keeper)$/.test(p.what) && p.spot && !p.placed && !K.near(p)) { const at = K.anywhere(); if (at) ((p.spot = [...at, 0]), (p.held = null), (p.back = null)); } // prettier-ignore
      if (typeof tailPut === "function") yield* tailRun(tailPut, K, p);
      if (p.what === "key" || p.what === "bottle") tailThing(K, p);
      if (p.what === "keeper") tailKeeperMake(K, p);
      yield;
    }
    // a lamp for whoever forgot it, and the ship's hand on every lamp
    if (!K.r.lamps.length && kind.lit !== false) tailPlainLamp(K);
    for (const l of K.r.lamps) if (!l.own && !W.lamps.some(v => v.l === l)) W.lamps.push({ l, sec: q.power, base: l.on });
    yield;
  }
  // ---- the troubles dress it, the hull has the last word ----
  for (const t of run.troubles) if (TAIL.troubles[t] && TAIL.troubles[t].build) yield* tailRun(TAIL.troubles[t].build, W);
  if (typeof tailAirBuild === "function") yield* tailAirBuild(W);
  tailPowerSet(W, true);
  yield;
  const P = {
    name: run.ship,
    rooms: [all, ...rooms],
    movers: W.movers,
    doors: lockDoors,
    uses: W.uses,
    portals,
    lift: cab || lock,
    tailW: W,
    spawn: n === 0 ? [-1.5, 0, 0] : [-1.5, 0, 0],
    nav: [b[0], b[1], b[0] + 1, b[1] + 1], // (the true net is made in steps, see tailNavSteps)
    shout: 9,
    ground: () => 0,
    steams: W.steams,
    guns: TAIL.guns || ["tack"],
    foes: [],
    notice: (f, d) => W.notices.reduce((k, fn) => k * fn(f, d), 1),
    again: () => tailAgain(W),
    ready: () => tailReady(W),
    tick: dt => tailBuildTick(dt, W),
  };
  if (hull.notice) W.notices.push(hull.notice);
  if ((n === 0 || plan.rooms.some(q => q.out)) && typeof tailSpace === "function") P.space = yield* tailRun(tailSpace); // (what is behind the lock's glass)
  W.place = P;
  yield;
  if (hull.built) yield* tailRun(hull.built, W);
  yield;
  if (typeof tailHazardBuild === "function") yield* tailRun(tailHazardBuild, W); // (the danger of this hull: 58)
  yield;
  // (the card takes 96 lamps with the fight's own: on a deck with more the weakest go, as it would let them)
  const every = Object.values(W.rooms).flatMap(r => r.lamps), over = every.length + (W.lock ? W.lock.lamps.length : 0) + (W.cab ? W.cab.lamps.length : 0) - 92; // prettier-ignore
  if (over > 0) for (const l of every.filter(l => !W.shocks || !W.shocks.some(s => s.lamp === l)).sort((a, b) => a.power * a.reach - b.power * b.reach).slice(0, over)) l.room.lamps.splice(l.room.lamps.indexOf(l), 1); // prettier-ignore
  // what a fight needs, without taking it from the place you are still in
  const mine = tailFightTake();
  fightReady(P);
  for (const l of [FOES.tip, FOES.glow]) l.shadow = true; // (so that every room keeps a place for them; they throw none: see tailReady)
  W.fight = tailFightTake();
  tailFightGive(mine);
  yield;
  if (typeof tailBuilt === "function") yield* tailRun(tailBuilt, W);
  yield* tailNavSteps(W);
  return P;
}
// call something that may be a generator, or not
function* tailRun(fn, ...a) {
  const it = fn(...a);
  return it && typeof it.next === "function" ? yield* it : it;
}
// what the fight's files keep about the one place that has the fight
function tailFightTake() {
  const { m, line, state, foe, down } = IRON;
  return {
    kits: GUN.kits,
    light: GUN.light,
    tracers: [...FX.tracers],
    sparks: [...FX.sparks],
    drops: [...FX.drops],
    shots: [...FOES.shots],
    tip: FOES.tip,
    glow: FOES.glow,
    steam: STEAM.all,
    iron: { m, line, state, foe, down },
    next: FIGHT.next,
  };
}
function tailFightGive(k) {
  GUN.kits = k.kits;
  GUN.light = k.light;
  for (const n of ["tracers", "sparks", "drops"]) FX[n].splice(0, FX[n].length, ...k[n]);
  FOES.shots.splice(0, FOES.shots.length, ...k.shots);
  FOES.tip = k.tip;
  FOES.glow = k.glow;
  STEAM.all = k.steam;
  Object.assign(IRON, k.iron);
  FIGHT.next = k.next;
}

// ---------- the shell ----------
const tailTop = (W, d) =>
  d.kind === "crawl"
    ? TAILB.crawl
    : d.kind === "arch" || d.kind === "breach"
      ? (d.top ||= Math.min(
          W.hull.top || 2.3,
          Math.min(...W.plan.rooms.filter(q => q.id === d.a || q.id === d.b).map(q => q.h)) - 0.12,
        ))
      : TAILB.top;
// which wall of room q a door is in
const tailSide = (q, d) => (d.ax ? (d.line < q.x0 ? "W" : "E") : d.line < q.z0 ? "N" : "S");
function* tailShell(W, q) {
  const r = W.rooms[q.id],
    holes = { N: [], S: [], W: [], E: [] },
    mine = W.plan.doors.filter(d => d.a === q.id || d.b === q.id);
  for (const d of mine) {
    const half = d.kind === "crawl" || d.kind === "arch" || d.kind === "breach" ? d.w / 2 : d.w / 2 + 0.14;
    holes[tailSide(q, d)].push([d.at - half, d.at + half, tailTop(W, d)]);
  }
  if (q.id === W.plan.entry) holes.W.push([-0.64, 0.64, TAILB.top]);
  if (q.torn) holes[q.torn.side].push([q.torn.at - q.torn.w / 2, q.torn.at + q.torn.w / 2, q.torn.top]); // (a tear to the outside: 53)
  if (W.plan.link && q.id === W.plan.exit) holes.E.push([W.plan.link.z - 0.64, W.plan.link.z + 0.64, TAILB.top]);
  const K = (W.kits[q.id] = tailKit(W, q, holes));
  if (q.role === "duct") return tailDuct(K, holes);
  if (tailKind(q.kind).shell === "own") return;
  const o = { room: q, rnd: K.rnd },
    H = W.hull;
  if (H.deck)
    yield* tailRun((...v) => H.deck(...v), r, q.x0, q.z0, q.x1, q.z1, q.h, o); // (a hull may lay it in steps)
  else deckAndRoof(r, q.x0, q.z0, q.x1, q.z1, q.h, { plate: q.h > 4 ? 1.5 : 1.25, worn: 0.85 });
  yield;
  for (const side of ["N", "S", "W", "E"]) {
    const x = side === "N" || side === "S",
      line = { N: q.z0, S: q.z1, W: q.x0, E: q.x1 }[side],
      a = x ? q.x0 : q.z0,
      b = x ? q.x1 : q.z1;
    K.wall[side] = H.wall
      ? H.wall(r, side, line, a, b, q.h, holes[side], o) || wallFace(r, side, line)
      : tailWallPlain(r, side, line, a, b, q.h, holes[side], W.pal);
    yield;
  }
}
// a wall when the hull has none of its own
function tailWallPlain(r, side, line, a, b, h, holes, pal) {
  const low = h > 3.4 ? 2.75 : h,
    put = hullWall(r, side, line, a, b, low, holes, {
      c: pal.wall,
      worn: 0.32,
      mix: 0.3,
      plate: h > 4 ? 1.6 : 1.4,
      top: Math.min(low - 0.2, 2.34),
    });
  if (h > low) raidHigh(put, a, b, low, h, [], line * 3.1 + a);
  return put;
}
// a crawlway: 1.22 high, bare plate, ribs, a faint lamp of its own
function tailDuct(K, holes) {
  const { r, room: q } = K,
    c = [0.23, 0.21, 0.23],
    T = TAILB.crawl,
    o = { wear: 1 },
    s = { wear: 1, solid: false },
    long = q.x1 - q.x0 > q.z1 - q.z0;
  r.box(q.x0, -0.3, q.z0, q.x1, 0, q.z1, c, { kind: "deck", wear: 1 });
  r.box(q.x0, T + 0.004, q.z0, q.x1, T + 0.2, q.z1, c, o);
  for (const side of ["N", "S", "W", "E"]) {
    const x = side === "N" || side === "S",
      put = (K.wall[side] = wallFace(r, side, { N: q.z0, S: q.z1, W: q.x0, E: q.x1 }[side])),
      cuts = holes[side].sort((p, v) => p[0] - v[0]);
    let u = x ? q.x0 : q.z0;
    for (const [p, v] of [...cuts, [x ? q.x1 : q.z1, 99]]) {
      if (p - u > 0.01)
        put(
          u,
          -0.1,
          -0.2,
          p,
          T + 0.1,
          0,
          c.map(k => k * 0.9),
          o,
        );
      u = v;
    }
  }
  const [a, b] = long ? [q.x0, q.x1] : [q.z0, q.z1];
  for (let u = a + 0.6; u < b - 0.4; u += 1.2) for (const e of [0, 1]) long ? r.box(u, 0, e ? q.z1 - 0.04 : q.z0, u + 0.08, T, e ? q.z1 : q.z0 + 0.04, K.pal.trim, s) : r.box(e ? q.x1 - 0.04 : q.x0, 0, u, e ? q.x1 : q.x0 + 0.04, T, u + 0.08, K.pal.trim, s); // prettier-ignore
  long
    ? pipe(r, [a, 1.1, q.z0 + 0.1], [b, 1.1, q.z0 + 0.1], 0.05, [0.42, 0.25, 0.17], { joints: 1.4 })
    : pipe(r, [q.x0 + 0.1, 1.1, a], [q.x0 + 0.1, 1.1, b], 0.05, [0.42, 0.25, 0.17], { joints: 1.4 });
  const x = (q.x0 + q.x1) / 2,
    z = (q.z0 + q.z1) / 2,
    f = r.box(x - 0.13, 1.17, z - 0.09, x + 0.13, 1.215, z + 0.09, [1, 0.5, 0.2], { glow: 0.12, solid: false });
  r.lamp(x, 1.13, z, { power: 2.6, reach: 5, c: [1, 0.45, 0.16], cone: 178, face: f, fill: 0.8, shadow: false, own: true });
}
// ---------- outside: a gangway where a piece of the ship is gone. Under it and over it there is nothing ----------
// how far the broken end of the ship goes on beside such a walk: from u along the side at `line`, one way (dir), as far as rooms stand behind it; up to half way to the next gangway
function tailOutReach(W, q, x, line, back, u, dir) {
  const rooms = W.plan.rooms.filter(o => o !== q), lo = o => (x ? o.x0 : o.z0), hi = o => (x ? o.x1 : o.z1), a = o => (x ? o.z0 : o.x0), b = o => (x ? o.z1 : o.x1); // prettier-ignore
  let end = u;
  for (const o of rooms) if (!o.out && (back < 0 ? b(o) < line && b(o) > line - 9 : a(o) > line && a(o) < line + 9)) end = dir > 0 ? Math.max(end, hi(o) + 0.8) : Math.min(end, lo(o) - 0.8); // prettier-ignore
  for (const o of rooms) {
    const near = dir > 0 ? lo(o) : hi(o);
    if ((near - u) * dir < 0 || a(o) > line + 0.3 || b(o) < line - 0.3) continue;
    const stop = o.out ? (near + u) / 2 : near - dir * 0.3;
    end = dir > 0 ? Math.min(end, stop) : Math.max(end, stop);
  }
  return dir > 0 ? Math.max(u, Math.min(end, u + 16)) : Math.min(u, Math.max(end, u - 16));
}
// the walk itself: a floor of plates on two girders, ribs over it that held a skin once, cables to hold on to, the torn ends of the ship before and behind you
function* tailOutBuild(K) {
  const { r, room: q, W, rnd, pal } = K, shut = K.doors.map(d => d.side), x = shut.length ? shut[0] === "W" || shut[0] === "E" : K.w > K.d; // prettier-ignore
  // (x: you walk along x. Two sides have the ship behind them, the others nothing, or the flank of a room that stands there)
  const c = pal.wall.map(v => v * 0.8), iron = [0.23, 0.2, 0.2], O = { wear: 1 }, S2 = { wear: 1, solid: false, rim: 0.3 }, dim = (col, a, e) => { const k = a + e * rnd(); return col.map(v => v * k); }; // prettier-ignore
  const beside = side => W.plan.rooms.some(o => o !== q && (side === "N" ? Math.abs(o.z1 + 0.5 - q.z0) < 0.6 : side === "S" ? Math.abs(o.z0 - 0.5 - q.z1) < 0.6 : side === "W" ? Math.abs(o.x1 + 0.5 - q.x0) < 0.6 : Math.abs(o.x0 - 0.5 - q.x1) < 0.6) && (side === "N" || side === "S" ? o.x0 < q.x1 - 0.5 && o.x1 > q.x0 + 0.5 : o.z0 < q.z1 - 0.5 && o.z1 > q.z0 + 0.5)); // prettier-ignore
  // ---- the floor: plates, some of them lifted a little, and what carries them
  const L = x ? K.w : K.d, B = x ? K.d : K.w, at = (u0, v0, w0, u1, v1, w1, col, o) => (x ? r.box(q.x0 + u0, v0, q.z0 + w0, q.x0 + u1, v1, q.z0 + w1, col, o) : r.box(q.x0 + w0, v0, q.z0 + u0, q.x0 + w1, v1, q.z0 + u1, col, o)); // prettier-ignore
  at(-0.25, -0.12, 0, L + 0.25, 0, B, iron, { kind: "deck", wear: 1 });
  for (let u = -0.2, i = 0; u < L + 0.1; i++) { const l = Math.min(0.9 + 0.5 * rnd(), L + 0.2 - u); at(u + 0.012, 0, 0.1, u + l - 0.012, 0.004 + 0.003 * (i % 2), B - 0.1, dim([0.3, 0.29, 0.31], 0.7, 0.5), { kind: "deck", solid: false, wear: 1 }); u += l; } // prettier-ignore
  for (const w of [0.02, B - 0.24])
    (at(-0.25, -0.55, w, L + 0.25, -0.12, w + 0.22, iron, S2),
      at(-0.25, 0, w + 0.06, L + 0.25, 0.07, w + 0.13, [0.62, 0.42, 0.14], { kind: "hazard", wear: 1 }));
  for (let u = 0.7; u < L; u += 1.4) at(u, -0.45, 0.2, u + 0.12, -0.14, B - 0.2, iron, S2);
  yield;
  // ---- the open sides: ribs with nothing between them, and cables
  for (const side of ["N", "S", "W", "E"]) {
    const n = side === "N" || side === "S", put = K.wall[side], a = n ? q.x0 : q.z0, b = n ? q.x1 : q.z1, line = { N: q.z0, S: q.z1, W: q.x0, E: q.x1 }[side], back = side === "N" || side === "W" ? -1 : 1; // prettier-ignore
    const mine = K.doors.filter(d => d.side === side), hull = mine.length || beside(side); // prettier-ignore
    if (!hull) {
      for (const h of [0.42, 0.8, 1.16, 1.6, 2.04])
        put(a - 0.2, h - 0.011, 0.05, b + 0.2, h + 0.011, 0.072, [0.5, 0.47, 0.42], { wear: 0.8 });
      const m = Math.max(1, Math.round((b - a) / 1.7)), rib = u => put(u - 0.05, -0.5, -0.02, u + 0.05, 2.55, 0.1, c, O); // prettier-ignore
      for (let i = 0; i <= m; i++) rib(lerp(a + 0.12, b - 0.12, i / m));
      // (rags of the skin, on the ribs)
      for (let i = 0; i < 5; i++) { const u = lerp(a + 0.2, b - 0.6, rnd()), v = 0.1 + 1.9 * rnd(); put(u, v, -0.05, u + 0.2 + 0.5 * rnd(), v + 0.15 + 0.4 * rnd(), -0.035, dim(pal.wall, 0.5, 0.4), { ...S2, turn: [0, 0, (rnd() - 0.5) * 0.3] }); } // prettier-ignore
      continue;
    }
    // ---- the torn end of the ship: plates of skin from far below to over your head, a ragged edge, dark decks between them
    const u0 = tailOutReach(W, q, n, line, back, a, -1), u1 = tailOutReach(W, q, n, line, back, b, 1), holes = mine.map(d => [d.at - d.w / 2 - 0.14, d.at + d.w / 2 + 0.14]); // prettier-ignore
    put(u0, -4.4, -0.25, u1, -0.13, -0.2, [0.035, 0.034, 0.045], { ...S2, rim: 0 });
    const cuts = [u0]; // (columns of plate, cut where a door is)
    for (let u = u0; u < u1; ) { const in_ = holes.find(h => u >= h[0] - 0.01 && u < h[1] - 0.01), next = holes.map(h => h[0]).filter(v => v > u + 0.01).sort((p, v) => p - v)[0] ?? 1e9; u = in_ ? in_[1] : Math.min(u + 0.9 + 0.8 * rnd(), next, u1); cuts.push(u); } // prettier-ignore
    for (let i = 1; i < cuts.length; i++) {
      const p = cuts[i - 1], e = cuts[i], door = holes.some(h => (p + e) / 2 > h[0] && (p + e) / 2 < h[1]), top = 2.9 + 1.9 * rnd(); // prettier-ignore
      if (e - p < 0.02) continue;
      put(p, door ? TAILB.top : 0, -0.25, e, top, -0.02, dim(c, 0.75, 0.45), { wear: 1 });
      for (let v = -0.13; v > -3.4 + rnd(); ) { const l = 0.7 + rnd(); rnd.odds(0.85) && put(p + 0.01, v - l, -0.2, e - 0.01, v - 0.02, -0.06 - 0.08 * rnd(), dim(c, 0.4, 0.5), S2); v -= l; } // prettier-ignore
      // seams, a pipe end or a cut beam here and there
      if (!door && rnd.odds(0.6))
        put(
          p + 0.1,
          1.3,
          -0.03,
          e - 0.1,
          1.42,
          -0.012,
          pal.trim.map(v => v * 0.6),
          S2,
        );
      if (!door && rnd.odds(0.35) && (p < a - 0.5 || p > b + 0.5)) { const v = rnd() * 3 - 1.2, l = 0.4 + 1.1 * rnd(), w = 0.08 + 0.1 * rnd(); put((p + e) / 2 - w, v, -0.1, (p + e) / 2 + w, v + w * 1.6, l, iron, { ...S2, turn: [0, 0, 0] }); } // prettier-ignore
      yield;
    }
    // a red lamp over each door: that is where the ship goes on
    for (const d of mine)
      put(d.at - 0.09, 2.36, -0.02, d.at + 0.09, 2.42, 0.05, [1, 0.16, 0.08], { glow: 0.5, solid: false, lampless: true });
  }
  // ribs over your head
  const m = Math.max(1, Math.round(L / 1.7));
  for (let i = 0; i <= m; i++) { const u = lerp(0.12, L - 0.12, i / m); if (i === m >> 1 && m > 2) continue; at(u - 0.05, 2.5, 0, u + 0.05, 2.62, B, c, S2); } // prettier-ignore
  // what light there is: the far lamps of the fleet, from one side
  const dir = rnd.pick([-1, 1]);
  r.amb = [0.05, 0.058, 0.085];
  K.light(r.lamp((q.x0 + q.x1) / 2, 5.2, (q.z0 + q.z1) / 2, { dir: x ? [0.2, -0.9, 0.45 * dir] : [0.45 * dir, -0.9, 0.2], cone: 178, power: 26, reach: 19, c: [0.66, 0.8, 1], fill: 0.45, pure: true }), { own: true }); // prettier-ignore
  // from one gangway you see the other
  for (const o of W.plan.rooms) {
    if (!o.out || o === q || o.id > q.id) continue;
    const b = [Math.max(q.x0, o.x0), Math.max(q.z0, o.z0), Math.min(q.x1, o.x1), Math.min(q.z1, o.z1)];
    if (b[2] - b[0] > 1 || b[3] - b[1] > 1) W.portals.push({ rooms: [r, W.rooms[o.id]], box: [Math.min(b[0], b[2]), -1, Math.min(b[1], b[3]), Math.max(b[0], b[2]), 4, Math.max(b[1], b[3])] }); // prettier-ignore
  }
}

// the lift between two decks: the same car wherever it stops. (x, z): its west wall, its middle. west, east: the rooms outside its doors (null: nothing there)
function tailCab(W, x, z, west, east, doors, names) {
  const r = new Room("cab", [x - 0.25, z - 1.75, x + 3.25, z + 1.75, -0.5, 2.95], [0.07, 0.06, 0.066]),
    q = { bounds: [-3.25, -1.75, 0.25, 1.75], name: "cab", box: (a, b, c, d, e, f, col, o) => r.box(a + x + 3, b, c + z, d + x + 3, e, f + z, col, o && o.pivot ? { ...o, pivot: [o.pivot[0] + x + 3, o.pivot[1], o.pivot[2] + z] } : o), lamp: (a, y, b, o) => r.lamp(a + x + 3, y, b + z, o) }, // prettier-ignore
    way = [[-0.64, 0.64, 2.17]],
    w = { c: [0.33, 0.3, 0.28], worn: 0.3, mix: 0, top: 2.21, plate: 1 },
    h = 2.5;
  deckAndRoof(q, -3, -1.5, 0, 1.5, h, { plate: 1.5, worn: 0.9, c: [0.27, 0.25, 0.27] });
  const n = hullWall(q, "N", -1.5, -3, 0, h, [], { ...w, plain: [[-3, 0]] }),
    s = hullWall(q, "S", 1.5, -3, 0, h, [], w);
  (hullWall(q, "W", -3, -1.5, 1.5, h, way, w), hullWall(q, "E", 0, -1.5, 1.5, h, way, w));
  ceilingLamp(q, -1.5, 0, h, { w: 0.9, d: 0.4, power: 4, reach: 5, c: [1, 0.66, 0.36], fail: "dip", failing: 0.3 });
  for (const put of [n, s]) {
    put(-2.8, 0.98, 0.075, -0.2, 1.02, 0.115, 13, { solid: false, wear: 1 });
    for (const u of [-2.7, -1.5, -0.3]) put(u - 0.02, 0.96, 0, u + 0.02, 1.0, 0.09, 15, SOFT);
  }
  // its panel: two buttons, up and down
  n(-1.68, 1.16, 0.045, -1.32, 1.62, 0.07, [0.6, 0.6, 0.62], { solid: false, wear: 0.8 });
  for (const v of [1.28, 1.45])
    n(-1.54, v, 0.07, -1.46, v + 0.08, 0.085, [1, 0.6, 0.24], { glow: 0.05, solid: false, lampless: true });
  (hazardStrip(q, -2.95, -0.62, -2.7, 0.62), hazardStrip(q, -0.3, -0.62, -0.05, 0.62));
  streaks(s, -2.2, 2.1, 0.5, 1, 0.05);
  doors[names[0]] = slideDoorZ(west ? [west, r] : [r], W.movers, x - 0.25, z, { name: names[0], c: [0.4, 0.36, 0.33], bare: 15 });
  doors[names[1]] = slideDoorZ(east ? [r, east] : [r], W.movers, x + 3.25, z, { name: names[1], c: [0.4, 0.36, 0.33], bare: 15 });
  return r;
}

// ---------- doors ----------
// what a door is called and coloured by, and the piece that moves
function tailDoorBuild(W, d) {
  const P = W.plan,
    A = W.rooms[d.a],
    B = W.rooms[d.b],
    q = P.rooms.find(v => v.id === d.a),
    first = d.ax ? q.x0 < d.line : q.z0 < d.line, // (is a on the west or north side?)
    rooms = first ? [A, B] : [B, A],
    r0 = rooms[0],
    x = d.ax ? d.line : d.at,
    z = d.ax ? d.at : d.line,
    D = (W.doors[d.id] = {
      id: d.id,
      W,
      d,
      kind: d.kind,
      m: null,
      lock: d.lock && !tailIsDone("door:" + d.id) ? { ...d.lock } : null,
      near: d.near,
      x,
      z,
    }),
    rnd = W.seed.fork("door" + d.id),
    top = tailTop(W, d),
    H = W.hull,
    across = (r, u0, v0, d0, u1, v1, d1, c, o) =>
      d.ax ? r.box(d.line + d0, v0, u0, d.line + d1, v1, u1, c, o) : r.box(u0, v0, d.line + d0, u1, v1, d.line + d1, c, o);
  if (d.kind === "arch" || d.kind === "breach") {
    if (H.arch) H.arch(r0, d.ax, d.line, d.at - d.w / 2, d.at + d.w / 2, top);
    else raidArch(r0, d.ax, d.line, d.at - d.w / 2, d.at + d.w / 2, top);
    if (d.kind === "breach") tailTorn(W, r0, d, top, rnd);
  } else if (d.kind === "crawl") {
    // the sleeve through both walls, and the loose plate before it
    across(r0, d.at - d.w / 2, -0.3, -0.25, d.at + d.w / 2, 0.004, 0.25, [0.28, 0.25, 0.25], { kind: "deck", wear: 1 });
    for (const s of [-1, 1])
      across(r0, d.at + s * (d.w / 2) - 0.02, 0, -0.2, d.at + s * (d.w / 2) + 0.02, top, 0.2, [0.24, 0.21, 0.21], {
        wear: 1,
        solid: false,
      });
    across(r0, d.at - d.w / 2, top - 0.03, -0.2, d.at + d.w / 2, top + 0.01, 0.2, [0.24, 0.21, 0.21], { wear: 1, solid: false });
    if (d.open) return;
    // it hangs on the side you come from (the room that is not a duct)
    const aDuct = tailRoleOf(P, d.a) === "duct", side = (aDuct ? d.b : d.a) === (first ? d.a : d.b) ? -1 : 1, room = side < 0 ? rooms[0] : rooms[1], // prettier-ignore
      m = new Mover("plate" + d.id, room, [x, 0, z]), k = W.hull.pal || {}, c = rnd.odds(0.5) ? [0.38, 0.26, 0.18] : [0.3, 0.29, 0.32], w = d.w / 2 + 0.05, grid = rnd.odds(0.5); // prettier-ignore
    const put = (u0, v0, d0, u1, v1, d1, col, o) =>
      d.ax ? m.box(side * d0, v0, u0, side * d1, v1, u1, col, o) : m.box(u0, v0, side * d0, u1, v1, side * d1, col, o);
    if (grid) {
      for (const [a, b, e, f] of [[-w, 0.02, w, 0.1], [-w, 1.14, w, 1.24], [-w, 0.1, -w + 0.08, 1.14], [w - 0.08, 0.1, w, 1.14]]) put(a, b, 0.25, e, f, 0.345, c, { wear: 1 }); // prettier-ignore
      for (let u = -w + 0.16; u < w - 0.1; u += 0.13) put(u - 0.018, 0.1, 0.26, u + 0.018, 1.14, 0.3, WORN, { wear: 1 });
    } else {
      put(-w, 0.01, 0.25, w, 1.25, 0.33, c, { wear: 1 });
      put(
        -w + 0.15,
        0.2,
        0.33,
        w - 0.15,
        1.05,
        0.342,
        c.map(v => v * 0.8),
        { wear: 1, solid: false },
      );
    }
    for (const [u, v] of [[-w + 0.05, 0.07], [w - 0.09, 0.07], [-w + 0.05, 1.13], [w - 0.09, 1.13]]) put(u, v, 0.342, u + 0.045, v + 0.045, 0.362, RIM, SOFT); // prettier-ignore
    Object.assign(m, { plate: true, side });
    D.m = m;
    m.open = 0; // (the portal asks this)
    W.movers.push(m);
    if (tailIsDone("door:" + d.id)) tailPlateOff(D, true);
  } else {
    const hurt = Math.round(9 + rnd() * 9),
      c = tailPaint(H.leaf || [0.6, 0.36, 0.18], rnd),
      o = { name: "door" + d.id, c, bare: hurt, slide: d.slide || 1, main: 0 };
    if (d.kind === "gate") {
      // bars you see through, in the same frame
      const list = [],
        w = d.w,
        wide = { box: (...a) => across(r0, a[0], a[1], a[2], a[3], a[4], a[5], a[6], a[7]) };
      for (const [i, r] of rooms.entries()) {
        const s = i ? 1 : -1, b = (u0, v0, d0, u1, v1, d1, col, p) => across(r, d.at + u0, v0, d0 * s, d.at + u1, v1, d1 * s, col, p); // prettier-ignore
        for (const g of [-1, 1])
          (b((g * w) / 2, 0, 0.05, g * (w / 2 + 0.14), 2.17, 0.29, 14, { wear: 0.8 }),
            b((g * w) / 2, 0, 0.035, g * (w / 2 + 0.14), 2.17, 0.05, BLACK));
        b(-w / 2, 2.05, 0.035, w / 2, 2.17, 0.29, 14, { wear: 0.8 });
        b(-w / 2 - 0.14, 2.17, 0.05, w / 2 + 0.14, 2.2, 0.3, RIM, { wear: 1 });
        b(-w / 2, -0.05, 0, w / 2, 0.004, 0.29, 15, { kind: "deck" });
      }
      const m = new Mover(o.name, r0, [x, 0, z]),
        leaf = d.ax ? { box: (a, b, e, f, g, h, col, p) => m.box(e, b, a, h, g, f, col, p) } : m;
      if (H.gate) H.gate(leaf, w - 0.02, 2.04);
      else tailGateLeaf(leaf, w - 0.02, 2.04, W.pal);
      Object.assign(m, {
        axis: d.ax,
        shut: d.at,
        open: 0,
        want: 0,
        locked: false,
        wide: (d.slide || 1) * (w - 0.08),
        half: w / 2 + 0.28,
        bars: true,
        rate: 1,
      });
      m.touch = d.ax ? [[0.05, 1.08, 0, 1, 0, 0], [-0.05, 1.08, 0, -1, 0, 0]] : [[0, 1.08, 0.05, 0, 0, 1], [0, 1.08, -0.05, 0, 0, -1]]; // prettier-ignore
      m.tick = dt => doorTick(m, dt);
      doorTick(m, 0);
      W.movers.push(m);
      D.m = m;
    } else if (d.ax) {
      D.m = slideDoorZ(rooms, W.movers, x, z, o);
      D.m.wide = (d.slide || 1) * 0.94;
    } else D.m = slideDoor(rooms, W.movers, x, z, o);
    const m = D.m;
    m.tailDoor = D;
    m.locked = !!D.lock;
    // some stand open: whoever went last did not shut them
    if (!D.lock && (tailIsDone("open:" + d.id) || (rnd() < 0.3 && !tailIsDone("shut:" + d.id)))) m.want = m.open = 1;
    doorTick(m, 0);
    if (D.lock) tailLockSign(W, D, rooms, rnd);
  }
}
const tailRoleOf = (P, id) => P.rooms.find(q => q.id === id).role;
// a paint a little off, for each door its own
const tailPaint = (c, r) => { const k = 0.8 + 0.4 * r(); return c.map(v => clamp(v * k * (0.94 + 0.12 * r()), 0, 1)); }; // prettier-ignore
// a leaf of bars for hulls without their own
function tailGateLeaf(d, w, top, pal) {
  const o = { wear: 1 };
  for (const y of [0.03, 1.02, top - 0.1]) d.box(-w / 2, y, -0.03, w / 2, y + 0.08, 0.03, pal.trim, o);
  for (const x of [-w / 2, w / 2 - 0.07]) d.box(x, 0.11, -0.03, x + 0.07, top - 0.1, 0.03, pal.trim, o);
  for (let x = -w / 2 + 0.2; x < w / 2 - 0.12; x += 0.14) d.box(x - 0.014, 0.11, -0.014, x + 0.014, top - 0.1, 0.014, WORN, o);
}
// a small lamp over a locked door, on both sides: its colour says what sort of lock. Red: shut, wants a key; dark: no power; yellow blinking slowly: jammed; none: only from beyond
const TAIL_SIGNS = { key: [1, 0.22, 0.1], power: [0.12, 0.12, 0.14], jam: [1, 0.62, 0.16], person: [0.4, 0.7, 1], far: null };
function tailLockSign(W, D, rooms, rnd) {
  const { d } = D, c = TAIL_SIGNS[D.lock.by]; // prettier-ignore
  D.signs = [];
  rooms.forEach((r, i) => {
    const s = i ? 1 : -1, y = 2.26, q = W.plan.rooms.find(v => v.id === r.name), put = (m, u0, v0, d0, u1, v1, d1, col, o) => (d.ax ? m.box(s * d0, v0, u0, s * d1, v1, u1, col, o) : m.box(u0, v0, s * d0, u1, v1, s * d1, col, o)); // prettier-ignore
    if (!c || q.h < 2.45) return;
    const at = d.ax ? [d.line, y, d.at] : [d.at, y, d.line], off = new Mover("sign", r, at), on = new Mover("sign", r, at); // prettier-ignore
    for (const [m, col, o] of [[off, [0.12, 0.12, 0.14], SOFT], [on, D.lock.by === "power" ? [1, 0.6, 0.24] : c, { glow: 0.14, solid: false, lampless: true }]]) (put(m, -0.13, -0.05, 0.3, 0.13, 0.05, 0.36, 15, SOFT), put(m, -0.09, -0.026, 0.36, 0.09, 0.026, 0.37, col, o)); // prettier-ignore
    const lit = D.lock.by !== "power";
    ((on.hidden = !lit), (off.hidden = lit));
    W.movers.push(on, off);
    D.signs.push({ on, off });
  });
}
// a way torn open: plates bent out of it, all round
function tailTorn(W, r, d, top, rnd) {
  const c = W.pal.trim;
  for (let i = 0; i < 9; i++) {
    const s = i % 2 ? 1 : -1, side = rnd.pick([-1, 1]), y = 0.35 + rnd() * (top - 0.6), u = d.at + side * (d.w / 2 + 0.02), l = 0.14 + 0.2 * rnd(), h = 0.12 + 0.2 * rnd(), a = side * s * (0.3 + 0.5 * rnd()); // prettier-ignore
    const p = d.ax ? [d.line + s * 0.27, y, u] : [u, y, d.line + s * 0.27], e = [0.012, h / 2, l / 2], q = d.ax ? e : [e[2], e[1], e[0]]; // prettier-ignore
    r.box(
      p[0] - q[0],
      p[1] - q[1],
      p[2] - q[2],
      p[0] + q[0],
      p[1] + q[1],
      p[2] + q[2],
      c.map(v => v * (0.7 + 0.5 * rnd())),
      { wear: 1, solid: false, turn: [rnd() * 0.4 - 0.2, a, rnd() * 0.4 - 0.2] },
    );
  }
}
// the plate of a crawlway goes aside and leans on the wall next to it
function tailPlateOff(D, quiet) {
  const m = D.m, d = D.d, W = D.W; // prettier-ignore
  if (!m || m.aside) return;
  const q = W.plan.rooms.find(v => W.rooms[v.id] === m.room),
    lo = d.ax ? q.z0 : q.x0,
    hi = d.ax ? q.z1 : q.x1,
    s = hi - d.at > d.at - lo ? 1 : -1,
    to = d.at + s * Math.min(d.w + 0.16, Math.abs((s > 0 ? hi : lo) - d.at) - d.w / 2 - 0.05);
  // (no wall beside it: it lies flat on the floor inside)
  if (Math.abs(to - d.at) > d.w * 0.9) m.at[d.ax ? 2 : 0] = to;
  else m.hidden = true;
  m.aside = true;
  m.open = 1;
  if (!quiet) sfx("toolFall", m.at, 0.5);
}

// ---------- the still stand-in for a shut door: neither eyes nor shots go through it, and nobody walks there. on: is it there; way: may they walk ----------
function tailDoorStop(W, D) {
  const { d } = D,
    w = d.w / 2,
    t = tailTop(W, d),
    S = SOLID, // prettier-ignore
    box = d.ax
      ? [d.line - 0.03, 0, d.at - w, d.line + 0.03, t, d.at + w]
      : [d.at - w, 0, d.line - 0.03, d.at + w, t, d.line + 0.03],
    s = new Float64Array([...box, 0]);
  if (D.kind !== "gate")
    for (let i = Math.floor(box[0] / S.cell); i <= Math.floor(box[3] / S.cell); i++)
      for (let j = Math.floor(box[2] / S.cell); j <= Math.floor(box[5] / S.cell); j++) {
        const k = i * 4096 + j;
        S.still.has(k) ? S.still.get(k).push(s) : S.still.set(k, [s]);
      }
  let was = null, wasWay = null; // prettier-ignore
  return (on, way) => {
    if (on !== was) ((was = on), (s[1] = on ? box[1] : 900), (s[4] = on ? box[4] : 901));
    // (only on a net that is whole: what is laid while its rows are still being made is written over by them)
    if (W.navOk && (way !== wasWay || D.navOld !== W.nav)) ((wasWay = way), (D.navOld = W.nav), tailNavDoor(W, D, way));
  };
}
// ---------- where the others may walk ----------
// the net of 22 (navBuild), made a little at a time
function* tailNavSteps(W) {
  const b = W.plan.bounds,
    w = Math.floor((b[2] - b[0]) / NAV_S),
    h = Math.floor((b[3] - b[1]) / NAV_S);
  W.nav = { x: b[0], z: b[1], w, h, ok: new Uint8Array(w * h), far: new Int16Array(w * h), q: new Int32Array(w * h) };
  W.navLeft = 0;
}
// some squares of it each frame, once the place's solids are there; true when it is done
function tailNavGo(W, ms) {
  const N = W.nav, end = N.w * N.h, t0 = performance.now(); // prettier-ignore
  while (W.navLeft < end) {
    for (let n = Math.min(end, W.navLeft + 24); W.navLeft < n; W.navLeft++) {
      const x = N.x + ((W.navLeft % N.w) + 0.5) * NAV_S, z = N.z + (((W.navLeft / N.w) | 0) + 0.5) * NAV_S; // prettier-ignore
      N.ok[W.navLeft] = tailInside(W, x, z) && standAt(x, z, 0.3) ? 1 : 0;
    }
    if (performance.now() - t0 > ms) return false;
  }
  return true;
}
// a room whose doors do not hang together on the net (a narrow way fell between two of its squares): looked at once more, finer. One room a frame; true when all are done
function tailNavMend(W) {
  const list = (W.mend ||= W.plan.rooms.filter(q => q.role !== "duct")), q = list.pop(), N = W.nav; // prettier-ignore
  if (!q) return true;
  const ends = W.kits[q.id].doors.filter(d => d.door.kind !== "crawl" && d.door.kind !== "duct"),
    joined = () => { const on = tailNavOf(W, q), near = d => { const u = Math.floor((d.inX - N.x) / NAV_S), v = Math.floor((d.inZ - N.z) / NAV_S); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (on.has((v + b) * N.w + u + a)) return true; return false; }; return ends.every(near); }; // prettier-ignore
  for (const r of [0.25, 0.2]) {
    if (joined()) return false;
    for (let j = Math.floor((q.z0 - N.z) / NAV_S); j <= (q.z1 - N.z) / NAV_S; j++)
      for (let i = Math.floor((q.x0 - N.x) / NAV_S); i <= (q.x1 - N.x) / NAV_S; i++) {
        const n = j * N.w + i, x = N.x + (i + 0.5) * NAV_S, z = N.z + (j + 0.5) * NAV_S; // prettier-ignore
        if (i < 0 || j < 0 || i >= N.w || j >= N.h || N.ok[n] || !tailInside(W, x, z)) continue;
        if (
          [
            [0, 0],
            [0.13, 0],
            [-0.13, 0],
            [0, 0.13],
            [0, -0.13],
          ].some(e => tailInside(W, x + e[0], z + e[1]) && standAt(x + e[0], z + e[1], r))
        )
          N.ok[n] = 1;
      }
    delete W.navRooms[q.id];
  }
  return false;
}
const tailInside = (W, x, z) => W.plan.rooms.some(q => q.role !== "duct" && x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1);
// every doorway laid on a net that is new: the open ways here, those with a door by their own stop (tailDoorStop), which knows if it is locked
function tailNavDoors(W) {
  for (const id in W.doors) { const D = W.doors[id]; D.stop ? (D.navOld = null) : tailNavDoor(W, D, true); } // prettier-ignore
}
// the line through a doorway is free, or not (a doorway is as wide as one square of the net, so it is laid by hand)
function tailNavDoor(W, D, way) {
  const N = W.nav, { d } = D; // prettier-ignore
  if (d.kind === "crawl" || !N) return;
  for (let t = -0.95; t < 1; t += 0.1) {
    const x = d.ax ? d.line + t : d.at, z = d.ax ? d.at : d.line + t, i = Math.floor((x - N.x) / NAV_S), j = Math.floor((z - N.z) / NAV_S); // prettier-ignore
    if (i >= 0 && j >= 0 && i < N.w && j < N.h && (way || Math.abs(t) < 0.4)) N.ok[j * N.w + i] = way ? 1 : 0;
  }
}

// ---------- K: what a room is built with (the list is in 50-tail.js) ----------
function tailKit(W, q, holes) {
  const r = W.rooms[q.id],
    K = { r, room: q, x0: q.x0, z0: q.z0, x1: q.x1, z1: q.z1, h: q.h, w: q.x1 - q.x0, d: q.z1 - q.z0, hull: W.hull, pal: W.pal, plan: W.plan, run: W.run, W, rnd: W.seed.fork("room" + q.id), wall: {}, taken: [], doors: [], ways: [] }; // prettier-ignore
  for (const side in { N: 1, S: 1, W: 1, E: 1 }) K.wall[side] = wallFace(r, side, { N: q.z0, S: q.z1, W: q.x0, E: q.x1 }[side]);
  const doorAt = (door, side, at, w) => {
    const x = side === "W" ? q.x0 : side === "E" ? q.x1 : at, z = side === "N" ? q.z0 : side === "S" ? q.z1 : at, inX = x + (side === "W" ? 0.9 : side === "E" ? -0.9 : 0), inZ = z + (side === "N" ? 0.9 : side === "S" ? -0.9 : 0); // prettier-ignore
    K.doors.push({ door, side, at, w, x, z, inX, inZ });
  };
  for (const d of W.plan.doors) if (d.a === q.id || d.b === q.id) doorAt(d, tailSide(q, d), d.at, d.w);
  if (q.id === W.plan.entry) doorAt({ id: "lock", kind: "door", a: "lock", b: q.id }, "W", 0, 1);
  if (W.plan.link && q.id === W.plan.exit) doorAt({ id: "lift", kind: "door", a: q.id, b: "lift" }, "E", W.plan.link.z, 1);
  // ---- floor that is free: a net of quarter metres, 1 where the middle of a body may be ----
  const S = TAILB.cell, nx = Math.max(1, Math.floor(K.w / S)), nz = Math.max(1, Math.floor(K.d / S)), edge = 0.36, base = new Uint8Array(nx * nz), test = new Uint8Array(nx * nz), queue = new Int32Array(nx * nz); // prettier-ignore
  const px = i => q.x0 + ((i + 0.5) * K.w) / nx, pz = j => q.z0 + ((j + 0.5) * K.d) / nz; // prettier-ignore
  for (let j = 0; j < nz; j++)
    for (let i = 0; i < nx; i++)
      base[j * nx + i] = px(i) > q.x0 + edge && px(i) < q.x1 - edge && pz(j) > q.z0 + edge && pz(j) < q.z1 - edge ? 1 : 0;
  const block = (net, x0, z0, x1, z1, R = TAILB.reach) => {
    for (
      let j = Math.max(0, Math.floor(((z0 - R - q.z0) / K.d) * nz));
      j < Math.min(nz, Math.ceil(((z1 + R - q.z0) / K.d) * nz));
      j++
    )
      for (
        let i = Math.max(0, Math.floor(((x0 - R - q.x0) / K.w) * nx));
        i < Math.min(nx, Math.ceil(((x1 + R - q.x0) / K.w) * nx));
        i++
      )
        if (len2(px(i) - clamp(px(i), x0, x1), pz(j) - clamp(pz(j), z0, z1)) < R) net[j * nx + i] = 0;
  };
  const cellAt = (x, z) =>
    clamp(Math.floor(((z - q.z0) / K.d) * nz), 0, nz - 1) * nx + clamp(Math.floor(((x - q.x0) / K.w) * nx), 0, nx - 1);
  // where you stand to reach what the plan put here: the first free floor before it (the net is coarse: right before it may count as part of it)
  const front = p => {
    for (let k = 0; k < 4; k++) {
      const n = (p.front ?? 0.75) + k * 0.16, c = cellAt(p.spot[0] + Math.cos(p.spot[2] || 0) * n, p.spot[1] + Math.sin(p.spot[2] || 0) * n); // prettier-ignore
      if (base[c]) return c;
    }
    return -1;
  };
  const fronts = () =>
    q.put
      .filter(p => p.spot)
      .map(front)
      .filter(c => c >= 0);
  // is all that must hang together still together? net is eaten up by asking
  const whole = (net, least) => {
    const from = K.doors
        .map(d => cellAt(d.inX, d.inZ))
        .concat(
          K.ways.map(p => cellAt(p[0], p[1])),
          fronts(),
        ),
      start = from.length ? (from.find(c => net[c]) ?? from[0]) : cellAt((q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2);
    if (!net[start]) return false;
    let a = 0, b = 0; // prettier-ignore
    queue[b++] = start;
    net[start] = 2;
    while (a < b) {
      const c = queue[a++], i = c % nx, j = (c / nx) | 0; // prettier-ignore
      if (i && net[c - 1] === 1) ((net[c - 1] = 2), (queue[b++] = c - 1));
      if (i < nx - 1 && net[c + 1] === 1) ((net[c + 1] = 2), (queue[b++] = c + 1));
      if (j && net[c - nx] === 1) ((net[c - nx] = 2), (queue[b++] = c - nx));
      if (j < nz - 1 && net[c + nx] === 1) ((net[c + nx] = 2), (queue[b++] = c + nx));
    }
    return b >= least && from.every(c => net[c] === 2);
  };
  // the floor right before a door is nobody's
  const atDoor = (x0, z0, x1, z1) =>
    K.doors.some(d => {
      const w = d.w / 2 + 0.12, e = 1.0, b = d.side === "N" ? [d.at - w, q.z0, d.at + w, q.z0 + e] : d.side === "S" ? [d.at - w, q.z1 - e, d.at + w, q.z1] : d.side === "W" ? [q.x0, d.at - w, q.x0 + e, d.at + w] : [q.x1 - e, d.at - w, q.x1, d.at + w]; // prettier-ignore
      return x0 < b[2] && x1 > b[0] && z0 < b[3] && z1 > b[1];
    });
  const free0 = base.reduce((n, v) => n + v, 0);
  K.fits = (x0, z0, x1, z1) =>
    x0 >= q.x0 - 0.01 &&
    z0 >= q.z0 - 0.01 &&
    x1 <= q.x1 + 0.01 &&
    z1 <= q.z1 + 0.01 &&
    !K.taken.some(t => x0 < t[2] - 0.01 && x1 > t[0] + 0.01 && z0 < t[3] - 0.01 && z1 > t[1] + 0.01) &&
    !atDoor(x0, z0, x1, z1);
  K.clear = (x0, z0, x1, z1) => {
    if (x1 < x0) [x0, x1] = [x1, x0];
    if (z1 < z0) [z0, z1] = [z1, z0];
    if (!K.fits(x0, z0, x1, z1)) return false;
    test.set(base);
    block(test, x0, z0, x1, z1);
    return whole(test, free0 * 0.28);
  };
  K.take = (x0, z0, x1, z1) => {
    const t = [Math.min(x0, x1), Math.min(z0, z1), Math.max(x0, x1), Math.max(z0, z1)];
    K.taken.push(t);
    block(base, ...t);
    return t;
  };
  // give a piece of floor back
  K.free = t => {
    const i = K.taken.indexOf(t);
    if (i < 0) return;
    K.taken.splice(i, 1);
    for (let j = 0; j < nz; j++)
      for (let i = 0; i < nx; i++)
        base[j * nx + i] = px(i) > q.x0 + edge && px(i) < q.x1 - edge && pz(j) > q.z0 + edge && pz(j) < q.z1 - edge ? 1 : 0;
    for (const v of K.taken) block(base, ...v);
  };
  const yaws = { N: Math.PI / 2, S: -Math.PI / 2, W: 0, E: Math.PI };
  K.along = (len, deep, o = {}) => {
    const sides = o.side ? [].concat(o.side) : K.rnd.mix(["N", "S", "W", "E"]).filter(s => !(o.not || []).includes(s)),
      tries = [];
    for (const s of sides) {
      const x = s === "N" || s === "S", a = x ? q.x0 : q.z0, b = x ? q.x1 : q.z1, m = 0.1; // prettier-ignore
      if (b - a < len + m * 2) continue;
      const n = Math.max(1, Math.ceil((b - a - len) / 0.5));
      for (let i = 0; i <= n; i++) tries.push([s, lerp(a + m, b - m - len, i / n), K.rnd()]);
    }
    const here = (side, a, b, z) => ({
      side,
      a,
      b,
      put: K.wall[side],
      x0: z[0],
      z0: z[1],
      x1: z[2],
      z1: z[3],
      yaw: yaws[side],
      took: K.take(...z),
    });
    const far = t => { const x = t[0] === "N" || t[0] === "S", u = t[1] + len / 2, p = x ? [u, t[0] === "N" ? q.z0 : q.z1] : [t[0] === "W" ? q.x0 : q.x1, u]; return Math.min(9, ...K.doors.map(d => len2(d.x - p[0], d.z - p[1]))); }; // prettier-ignore
    tries.sort(o.far ? (p, v) => far(v) - far(p) + (v[2] - p[2]) : (p, v) => p[2] - v[2]);
    let asked = 0, shut = null; // prettier-ignore
    for (const [side, a] of tries) {
      const b = a + len,
        z =
          side === "N"
            ? [a, q.z0, b, q.z0 + deep]
            : side === "S"
              ? [a, q.z1 - deep, b, q.z1]
              : side === "W"
                ? [q.x0, a, q.x0 + deep, b]
                : [q.x1 - deep, a, q.x1, b];
      if (!K.fits(...z)) continue;
      if (asked++ > 14) break;
      if (!K.clear(...z)) continue;
      // (you can walk up to it: else only when there is no other wall left for it)
      const o2 = TAIL_OUT[side], c = [0.44, 0.6, 0.76].map(n => test[cellAt((z[0] + z[2]) / 2 + (o2[0] * (z[2] - z[0])) / 2 + o2[0] * n, (z[1] + z[3]) / 2 + (o2[2] * (z[3] - z[1])) / 2 + o2[2] * n)]); // prettier-ignore
      if (c.includes(2)) return here(side, a, b, z);
      shut ||= [side, a, b, z];
    }
    return shut && !o.reach ? { ...here(...shut), shut: true } : null;
  };
  K.spot = (w, d, o = {}) => {
    const m = o.edge ?? 0.12;
    if (K.w < w + m * 2 || K.d < d + m * 2) return null;
    let asked = 0;
    for (let i = 0; i < 40 && asked < 14; i++) {
      const x = lerp(q.x0 + m + w / 2, q.x1 - m - w / 2, o.mid && !i ? 0.5 : K.rnd()), z = lerp(q.z0 + m + d / 2, q.z1 - m - d / 2, o.mid && !i ? 0.5 : K.rnd()), b = [x - w / 2, z - d / 2, x + w / 2, z + d / 2]; // prettier-ignore
      if (!K.fits(...b)) continue;
      asked++;
      if (K.clear(...b))
        return { x, z, yaw: K.rnd.int(0, 3) * (Math.PI / 2), x0: b[0], z0: b[1], x1: b[2], z1: b[3], took: K.take(...b) };
    }
    return null;
  };
  // a free piece of floor the farthest from the doors, whatever it is: [x, z] or null. Nothing is taken
  K.anywhere = () => {
    let best = null, most = -1; // prettier-ignore
    (test.set(base), whole(test, 0));
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (test[j * nx + i] === 2) { const n = Math.min(3, ...K.doors.map(d => len2(d.inX - px(i), d.inZ - pz(j)))) + K.rnd() * 0.4 - (q.put.some(p => p.spot && len2(p.spot[0] - px(i), p.spot[1] - pz(j)) < 0.8) ? 2 : 0); if (n > most) ((most = n), (best = [px(i), pz(j)])); } // prettier-ignore
    return best;
  };
  // can you walk to within 0.9 m of the thing p?
  K.near = p => {
    (test.set(base), whole(test, 0));
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (test[j * nx + i] === 2 && len2(px(i) - p.spot[0], pz(j) - p.spot[1]) < 0.9) return true; // prettier-ignore
    return false;
  };
  K.mover = m => (W.movers.push(m), m);
  K.use = u => (W.uses.push(u), u);
  K.tick = fn => void W.ticks.push(fn);
  K.onEnter = fn => void (W.enters[q.id] ||= []).push(fn);
  K.light = (l, o = {}) => {
    if (!l) return null;
    if (Array.isArray(l)) l = r.lamp(...l, { power: 4, reach: 5, c: W.pal.lamp, ...o });
    if (o.own || l.own) l.own = true;
    else if (!W.lamps.some(v => v.l === l)) W.lamps.push({ l, sec: o.power2 ?? q.power, base: o.on ?? l.on });
    return l;
  };
  K.puts = what => q.put.filter(p => p.what === what);
  K.place = (p, x, z, yaw = 0, y = 0) => {
    if (p.held) (K.free(p.held), (p.held = null));
    p.spot = [x, z, yaw];
    p.y = y;
    p.placed = true;
    return p;
  };
  K.say = (id, words, at, ask = "Look") => {
    const u = { at: () => { if (at) return at; const p = q.put.find(v => v.id === id); return p && p.spot ? [p.spot[0], (p.y || 0) + 0.6, p.spot[1]] : [0, -50, 0]; }, near: 1.9, say: () => (typeof TALK !== "undefined" && TALK.on ? "" : ask), go: () => (tailEmit("read", { id }), hudTell(val(words), Math.min(9, 2.4 + val(words).length * 0.055))) }; // prettier-ignore
    W.uses.push(u);
    return u;
  };
  K.steam = (x, z, rr = 1.4) => { const s = { at: [x, 0.1, z], r: rr }; W.steams.push(s); return s; }; // prettier-ignore
  K.who = d => (W.people.push(d), d);
  return K;
}
// keep floor for what a tale and the plan put here, the biggest first, before the room fills up
function tailHoldFloor(K) {
  const size = p =>
    p.what === "beat" ? [...(p.need || [1.2, 1]), p.floor] : p.what === "aside" && TAIL.asides[p.id] ? [...TAIL.asides[p.id].size, TAIL.asides[p.id].floor] : p.what === "kit" ? [1.5, 1.2] : p.what === "loot" ? [0.8, 0.6] : p.what === "cut" ? [1.3, 0.5] : p.what === "key" ? [0.5, 0.42] : p.what === "bottle" ? [0.42, 0.4] : p.what === "keeper" ? [0.7, 0.7, true] : null; // prettier-ignore
  const list = K.room.put.map(p => [p, size(p)]).filter(v => v[1] && !v[0].spot);
  list.sort((a, b) => b[1][0] * b[1][1] - a[1][0] * a[1][1]);
  // (the plan has already looked for a place for each beat, with the same measures as here)
  for (const [p] of list) {
    const t = p.place;
    if (!t || !K.clear(t[0], t[1], t[2], t[3])) continue;
    p.spot = [(t[0] + t[2]) / 2, (t[1] + t[3]) / 2, t[5]];
    ((p.back = t[4]), (p.front = t[6]), (p.held = K.take(t[0], t[1], t[2], t[3])));
  }
  for (const [p, [w, d, floor]] of list) {
    if (p.spot) continue;
    const a = floor ? null : (p.what === "beat" && K.along(w + 0.2, d + 0.15)) || K.along(w, d) || null,
      s =
        a ||
        (p.what === "beat" && K.spot(w + 0.2, d + 0.3, { edge: 0.6 })) ||
        K.spot(w, d, { edge: 0.5 }) ||
        K.spot(d, w, { edge: 0.4 });
    if (!s) {
      // (no wall left for it: then somewhere on the floor that is free, away from the doors. A key must always lie somewhere)
      const at = (p.what === "key" || p.what === "bottle" || p.what === "loot" || p.what === "keeper") && K.anywhere();
      if (at) ((p.spot = [...at, K.rnd() * 6.28]), (p.front = 0.6));
      continue;
    }
    p.spot = [(s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, s.yaw];
    p.back = a ? a.side : null;
    p.held = s.took;
    p.front = (a ? d / 2 : Math.max(w, d) / 2) + 0.46;
  }
}

// ---------- things of the plan that are ours: keys and bottles ----------
const TAILB_KEYS = {
  key: {
    name: "key",
    take: "Take the key",
    has: "Unlock it",
    wants: "Locked. It wants a key, and somebody had one.",
    got: "A key. It will fit a door here, not far on.",
  },
  card: {
    name: "card",
    take: "Take the pass",
    has: "Hold the pass to it",
    wants: "Locked. The slot wants a pass.",
    got: "A crew pass, its corner bitten. It still opens something.",
  },
  spark: {
    name: "spare cell",
    take: "Take the spare cell",
    has: "Put the cell in",
    wants: "Dead. There is an empty place for a cell beside it.",
    got: "A cell with something left in it. Enough for one door.",
  },
  cup: {
    name: "tin cup",
    take: "Take the cup",
    has: "Knock",
    wants: "Shut. Somebody is behind it.",
    got: "A tin cup with a name scratched into it, worn from use. Somebody will want it back.",
  },
  fuse: {
    name: "fuse",
    take: "Take the fuse",
    has: "Put the fuse in",
    wants: "No power. Its fuse is burnt out.",
    got: "A good fuse. Some door here has a burnt one.",
  },
};
function tailThing(K, p) {
  if (tailIsDone("put:" + p.id) || !p.spot) return;
  const [x, z, yaw] = p.spot,
    W = K.W,
    c = Math.cos(yaw), s = Math.sin(yaw), // prettier-ignore
    bx = x - c * 0.06, bz = z - s * 0.06; // prettier-ignore
  if (p.what === "bottle") {
    const m = new Mover("bottle", K.r, [bx, p.y || 0, bz]), C = [0.62, 0.36, 0.16]; // prettier-ignore
    for (const [a, b] of [[0.1, 0.045], [0.074, 0.082], [0.045, 0.1]]) m.box(-a, 0.02, -b, a, 0.6, b, C, { wear: 1, solid: false }); // prettier-ignore
    for (const y of [0.0, 0.5]) for (const [a, b] of [[0.106, 0.05], [0.08, 0.088], [0.05, 0.106]]) m.box(-a, y, -b, a, y + 0.035, b, 15, SOFT); // prettier-ignore
    (m.box(-0.055, 0.6, -0.055, 0.055, 0.64, 0.055, C, SOFT),
      m.box(-0.02, 0.64, -0.02, 0.02, 0.73, 0.02, WORN, SOFT),
      m.box(-0.06, 0.69, -0.014, 0.06, 0.715, 0.014, [0.7, 0.26, 0.12], SOFT));
    m.box(c * 0.1 - 0.015, 0.3, s * 0.1 - 0.015, c * 0.1 + 0.015, 0.36, s * 0.1 + 0.015, [0.4, 0.9, 0.8], {
      glow: 0.12,
      solid: false,
      lampless: true,
    });
    W.movers.push(m);
    W.uses.push({
      put: p,
      at: [bx, 0.62, bz],
      near: 1.9,
      say: () => (m.hidden ? "" : "Take the air bottle"),
      go: () => (
        (m.hidden = true),
        tailSetDone("put:" + p.id),
        sfx("pickup", null, 1),
        tailEmit("take", { put: p }),
        typeof tailAirAdd === "function" && tailAirAdd(90)
      ),
    });
    return;
  }
  // a key: on a narrow stand with a weak light over it, so that you see it from the door
  const T = TAILB_KEYS[p.data.sort] || TAILB_KEYS.key, y = p.y || 0.86, wood = [0.33, 0.24, 0.17]; // prettier-ignore
  if (!p.y) {
    K.r.box(x - 0.2, 0, z - 0.17, x + 0.2, 0.06, z + 0.17, 15, { wear: 1 });
    K.r.box(x - 0.17, 0.06, z - 0.14, x + 0.17, 0.82, z + 0.14, [0.28, 0.27, 0.3], { wear: 1 });
    K.r.box(x - 0.21, 0.82, z - 0.18, x + 0.21, 0.86, z + 0.18, wood, { wear: 1 });
    for (const v of [0.26, 0.52]) K.r.box(x - 0.175, v, z - 0.145, x + 0.175, v + 0.012, z + 0.145, BLACK, SOFT);
  }
  const m = new Mover("key", K.r, [x, y, z]), o = { solid: false, wear: 1 }, B = [0.78, 0.52, 0.2]; // prettier-ignore
  if (p.data.sort === "key")
    (m.box(-0.045, 0, -0.03, 0.02, 0.012, -0.018, B, o),
      m.box(-0.045, 0, 0.018, 0.02, 0.012, 0.03, B, o),
      m.box(-0.045, 0, -0.018, -0.033, 0.012, 0.018, B, o),
      m.box(0.008, 0, -0.018, 0.02, 0.012, 0.018, B, o),
      m.box(0.02, 0, -0.006, 0.12, 0.01, 0.006, B, o),
      m.box(0.09, 0, 0.006, 0.1, 0.01, 0.028, B, o),
      m.box(0.11, 0, 0.006, 0.12, 0.01, 0.022, B, o),
      m.box(-0.11, 0, -0.03, -0.05, 0.006, 0.03, [0.72, 0.3, 0.14], o));
  else if (p.data.sort === "card")
    (m.box(-0.055, 0, -0.036, 0.055, 0.005, 0.036, [0.68, 0.64, 0.55], o),
      m.box(-0.055, 0.005, -0.036, 0.055, 0.006, -0.018, [0.75, 0.32, 0.14], o),
      m.box(-0.04, 0.005, -0.006, -0.012, 0.0062, 0.026, [0.3, 0.3, 0.34], o));
  else if (p.data.sort === "spark")
    (m.box(-0.045, 0, -0.045, 0.045, 0.13, 0.045, [0.26, 0.27, 0.32], o),
      m.box(-0.05, 0.13, -0.05, 0.05, 0.15, 0.05, B, o),
      m.box(-0.046, 0.03, -0.02, 0.046, 0.1, 0.02, [1, 0.62, 0.24], { glow: 0.14, solid: false, lampless: true }));
  else if (p.data.sort === "cup") {
    // (six sides, a lip, a handle; dented on one side)
    for (const [a, b] of [[0.044, 0.026], [0.036, 0.037], [0.026, 0.044]]) (m.box(-a, 0, -b, a, 0.092, b, [0.5, 0.53, 0.55], o), m.box(-a - 0.003, 0.088, -b - 0.003, a + 0.003, 0.096, b + 0.003, WORN, SOFT), m.box(-a + 0.007, 0.0962, -b + 0.007, a - 0.007, 0.0966, b - 0.007, BLACK, SOFT)); // prettier-ignore
    (m.box(0.044, 0.066, -0.006, 0.072, 0.075, 0.006, WORN, SOFT),
      m.box(0.064, 0.026, -0.006, 0.072, 0.066, 0.006, WORN, SOFT),
      m.box(0.044, 0.02, -0.006, 0.072, 0.029, 0.006, WORN, SOFT));
    m.box(-0.045, 0.03, -0.014, -0.0435, 0.05, 0.016, [0.2, 0.22, 0.24], SOFT);
  } else
    (m.box(-0.055, 0.0, -0.018, 0.055, 0.036, 0.018, [0.75, 0.72, 0.64], o),
      m.box(-0.075, 0.004, -0.014, -0.055, 0.032, 0.014, B, o),
      m.box(0.055, 0.004, -0.014, 0.075, 0.032, 0.014, B, o));
  W.movers.push(m);
  K.light([x, y + 0.75, z], { own: true, power: 1.5, reach: 2.2, c: [1, 0.72, 0.4], cone: 110, shadow: false, fill: 0.3 });
  W.uses.push({ put: p, at: [x, y + 0.05, z], near: 1.9, say: () => (m.hidden ? "" : T.take), go: () => {
    m.hidden = true;
    tailSetDone("put:" + p.id);
    (TAIL.run.keys ||= {})[p.id] = p.data.sort;
    sfx("pickup", null, 1);
    hudTell(T.got, 4);
    tailEmit("take", { put: p });
  } }); // prettier-ignore
}

// ---------- plain rooms: what stands in one that no hull has furnished. Each set is a small list of things tried in turn, so no two come out alike ----------
// a model with its back to a wall
function tailSet(K, name, w, d, o = {}) {
  const m = tailModelSize(name, o),
    deep = m[3] - m[1] + 0.07,
    s = K.along(Math.max(m[2] - m[0], 0.3), deep, o);
  if (!s) return null;
  const x = s.side === "N" || s.side === "S", turn = s.side === "S" || s.side === "W" ? -1 : 1, off = (m[0] + m[2]) / 2, u = (s.a + s.b) / 2 - off * turn, back = 0.05 - m[1], l = s.put.line; // prettier-ignore
  modelAt(
    K.r,
    name,
    x ? u : l + (s.side === "W" ? back : -back),
    o.y || 0,
    x ? l + (s.side === "N" ? back : -back) : u,
    s.side,
    o,
  );
  return s;
}
// how much floor a model really wants: [x0, z0, x1, z1] about its foot, its back to the north. Measured once
const TAILB_SIZE = {};
function tailModelSize(name, o = {}) {
  const key = name + (o.scale || 1);
  if (TAILB_SIZE[key]) return TAILB_SIZE[key];
  const b = [9, 9, -9, -9],
    room = new Proxy(
      {
        box: (x0, y0, z0, x1, y1, z1) => (
          (b[0] = Math.min(b[0], x0, x1)),
          (b[1] = Math.min(b[1], z0, z1)),
          (b[2] = Math.max(b[2], x0, x1)),
          (b[3] = Math.max(b[3], z0, z1)),
          {}
        ),
      },
      { get: (t, k) => t[k] || (() => ({})) },
    );
  modelAt(room, name, 0, 0, 0, "N", { ...o, y: 0 });
  return (TAILB_SIZE[key] = b);
}
const TAIL_COLS = [[0.42, 0.25, 0.17], [0.2, 0.27, 0.36], [0.2, 0.31, 0.32], [0.44, 0.38, 0.29], [0.34, 0.27, 0.25], [0.3, 0.2, 0.26]]; // prettier-ignore
// a crate somewhere on the floor, or a small stack. big: how large they come
function tailCrates(K, n, big = 1) {
  const R = K.rnd;
  for (let i = 0; i < n; i++) {
    const w = tailHalf(0.9 + R() * big) + 0.05, d = tailHalf(0.9 + R() * big * 0.8) + 0.05, h = 0.75 + R() * 0.45 + (big > 1.4 && R.odds(0.35) ? 1.1 : 0), s = R.odds(0.55) ? K.along(w, d, { far: R.odds(0.5) }) : K.spot(w, d, { edge: 0.9 }); // prettier-ignore
    if (!s) continue;
    const c = R.pick(TAIL_COLS);
    raidCrate(K.r, s.x0, s.z0, s.x1 - s.x0, s.z1 - s.z0, h, c, 0, R.odds(0.2) ? R.int(2, 99) : undefined);
    if (R.odds(0.4) && h < 1.3)
      raidCrate(
        K.r,
        s.x0 + 0.08 + R() * 0.1,
        s.z0 + 0.08 + R() * 0.1,
        Math.min(0.85, s.x1 - s.x0 - 0.2),
        Math.min(0.8, s.z1 - s.z0 - 0.2),
        0.6 + R() * 0.3,
        R.pick(TAIL_COLS),
        h,
      );
  }
}
// what years leave on floors, walls and ceilings
function tailWear(K, much = 1) {
  const { r, x0, z0, x1, z1, h } = K, R = K.rnd, P = () => [lerp(x0 + 0.7, x1 - 0.7, R()), lerp(z0 + 0.7, z1 - 0.7, R())]; // prettier-ignore
  const n = Math.max(1, Math.round((K.w * K.d * much) / 22));
  for (let i = 0; i < n; i++) {
    const [x, z] = P(), k = R(); // prettier-ignore
    if (k < 0.3) puddle(r, x, z, 0.7 + R() * 0.8, 0.5 + R() * 0.5);
    else if (k < 0.55) floorPatch(r, x - 0.5, z - 0.4, x + 0.1 + R() * 0.5, z + 0.3 + R() * 0.3);
    else if (k < 0.75) floorGrate(r, x - 0.6, z - 0.4, x + 0.6, z + 0.4);
    else dampStain(r, x, z, 1.2, 0.9, h - 0.045);
  }
  for (const d of K.doors.slice(0, 2)) footDirt(r, d.x, d.z, d.inX + (d.inX - d.x) * 0.4, d.inZ + (d.inZ - d.z) * 0.4, 0, 5);
  for (const side of ["N", "S", "W", "E"]) if (R.odds(0.5)) { const x = side === "N" || side === "S", a = x ? x0 : z0, b = x ? x1 : z1, u = lerp(a + 0.5, b - 0.5, R()); if (!K.doors.some(d => d.side === side && Math.abs(d.at - u) < d.w)) handDirt(K.wall[side], u, 1.15, 0.3, 0.5, 0.06); } // prettier-ignore
}
// pipes that run the length of the room under its ceiling, along one wall
function tailPipes(K, n = 2) {
  const { r, x0, z0, x1, z1, h } = K, R = K.rnd, long = K.w > K.d, s = R.odds(0.5), y = Math.min(h - 0.3, 2.95); // prettier-ignore
  for (let i = 0; i < n; i++) {
    const q = 0.24 + i * 0.3, rr = i ? 0.06 : 0.11, c = R.pick([[0.42, 0.25, 0.17], STEEL, [0.2, 0.31, 0.32]]), v = y + (i ? 0.08 : 0); // prettier-ignore
    long
      ? pipeRun(
          r,
          [
            [x0, v, s ? z0 + q : z1 - q],
            [x1, v, s ? z0 + q : z1 - q],
          ],
          rr,
          c,
          { joints: 1.9 + R() },
        )
      : pipeRun(
          r,
          [
            [s ? x0 + q : x1 - q, v, z0],
            [s ? x0 + q : x1 - q, v, z1],
          ],
          rr,
          c,
          { joints: 1.9 + R() },
        );
  }
}
// lamps under the ceiling so that no corner is quite black, one of them failing or dead
function tailLamps(K, o = {}) {
  const { h } = K, R = K.rnd, c = K.pal.lamp, nx = Math.max(1, Math.round(K.w / 6.5)), nz = Math.max(1, Math.round(K.d / 6.5)); // prettier-ignore
  let live = 0;
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const x = lerp(K.x0, K.x1, (i + 0.5) / nx) + (R() - 0.5) * 0.8, z = lerp(K.z0, K.z1, (j + 0.5) / nz) + (R() - 0.5) * 0.8, dead = nx * nz > 1 && live > 0 && R.odds(0.25), fail = live > 0 && R.odds(0.4) ? { fail: R.pick(["dip", "stutter", "start"]), failing: 0.3 + 0.3 * R() } : {}; // prettier-ignore
      if (h > 3.6 && !dead)
        K.light(raidHang(K.r, x, z, Math.min(h - 0.9, 3.1), h, { power: 27 * (o.k || 1), reach: 11, c, ...fail }));
      else
        K.light(
          ceilingLamp(K.r, x, z, h, {
            w: K.w > K.d ? 1.1 : 0.4,
            d: K.w > K.d ? 0.36 : 1.1,
            power: (9.5 + 0.14 * K.w * K.d) * (o.k || 1),
            reach: 7.6,
            c,
            dead,
            ...fail,
          }),
        );
      live += !dead;
    }
}
const TAIL_SETS = {
  // racks with goods, crates before them
  store(K) {
    const R = K.rnd;
    for (let i = 0; i < 3; i++) { const l = 1.6 + R() * 1.6, s = K.along(l, 0.44); if (s) raidRack(K.r, s.side, s.put.line, s.a, s.b, R() * 40); } // prettier-ignore
    tailCrates(K, 3, 0.5);
  },
  // where they slept
  bunks(K) {
    const R = K.rnd;
    for (let i = 0; i < R.int(2, 3); i++) tailSet(K, "bed", 2.1, 1.0, {});
    for (let i = 0; i < 2; i++) tailSet(K, "locker", 0.7, 0.6);
    if (R.odds(0.7)) tailSet(K, "chest", 1.95, 0.95, { scale: 0.7 });
    const s = K.spot(0.7, 0.7);
    if (s) modelAt(K.r, "stool", s.x, 0, s.z, "N"); // prettier-ignore
  },
  // a place to mend things
  work(K) {
    const R = K.rnd;
    for (let i = 0; i < 2; i++) { const s = tailSet(K, "desk", 1.7, 0.85); if (s && !i) { const c = tailSetFront(s, 0.95); if (K.clear(c[0] - 0.25, c[1] - 0.25, c[0] + 0.25, c[1] + 0.25)) modelAt(K.r, "stool", c[0], 0, c[1], s.side, { solid: false }); } } // prettier-ignore
    (tailSet(K, "toolTray", 0.8, 0.6), tailSet(K, "shelf", 1.3, 0.45), tailCrates(K, 2, 0.4));
    const w = K.wall[R.pick(["N", "S", "W", "E"])];
    if (R.odds(0.5)) { const s = K.along(0.5, 0.3); if (s) fuseBox(s.put, (s.a + s.b) / 2, 1.2, Math.min(K.h - 0.1, 2.5), { open: R.odds(0.6) }); } // prettier-ignore
  },
  // water, once
  wash(K) {
    for (const [n, w, d] of [["basin", 0.8, 0.6], ["mirror", 0.6, 0.2], ["toilet", 0.7, 0.75], ["basin", 0.8, 0.6], ["towel", 0.7, 0.2], ["bucket", 0.5, 0.5]]) tailSet(K, n, w, d, n === "mirror" || n === "towel" ? { y: 0 } : {}); // prettier-ignore
    const s = K.along(0.6, 0.35);
    if (s) valvePipe(s.put, (s.a + s.b) / 2, Math.min(K.h - 0.2, 2.4), { r: 0.06 }); // prettier-ignore
    puddle(K.r, (K.x0 + K.x1) / 2, (K.z0 + K.z1) / 2, 1.4, 1);
  },
  // tanks in a row, pipes out of them
  tanks(K) {
    const R = K.rnd, n = R.int(2, 4), c = R.pick(TAIL_COLS); // prettier-ignore
    for (let i = 0; i < n; i++) {
      const s = K.along(1.2, 1.1);
      if (!s) break;
      tailTankBuild(K, (s.x0 + s.x1) / 2, (s.z0 + s.z1) / 2, 0.5, Math.min(K.h - 0.5, 2.0 + R() * 0.3), c);
    }
    const s = K.along(0.7, 0.35);
    if (s) valvePipe(s.put, (s.a + s.b) / 2, Math.min(K.h - 0.2, 2.6), { r: 0.07, c: [0.42, 0.25, 0.17] }); // prettier-ignore
    tailCrates(K, 1, 0.3);
  },
  // a place to sit: a round table, a stove, a bench
  mess(K) {
    const R = K.rnd, s = K.spot(2.0, 2.0, { mid: true, edge: 0.7 }); // prettier-ignore
    if (s) {
      modelAt(K.r, "roundTable", s.x, 0, s.z, "N");
      for (let i = 0; i < 3; i++) { const a = R() * 0.7 + i * 2.1; modelAt(K.r, "stool", s.x + Math.cos(a) * 0.82, 0, s.z + Math.sin(a) * 0.82, "N", { solid: false }); } // prettier-ignore
      modelAt(K.r, "mug", s.x + 0.15, 0.74, s.z - 0.1, "N", { solid: false });
    }
    (tailSet(K, "potStove", 1.2, 0.6),
      tailSet(K, "bench", 1.7, 0.6),
      tailSet(K, "shelf", 1.3, 0.45),
      tailSet(K, "bin", 0.6, 0.5));
  },
};
// the floor before a thing that stands against a wall, d out from it
const tailSetFront = (s, d) =>
  ({
    N: [(s.a + s.b) / 2, s.put.line + d],
    S: [(s.a + s.b) / 2, s.put.line - d],
    W: [s.put.line + d, (s.a + s.b) / 2],
    E: [s.put.line - d, (s.a + s.b) / 2],
  })[s.side];
// an upright tank, round enough, with bands and a gauge
function tailTankBuild(K, x, z, rr, h, c) {
  for (const [a, b] of [[1, 0.42], [0.84, 0.72], [0.6, 0.92], [0.3, 1]]) K.r.box(x - rr * a, 0.12, z - rr * b, x + rr * a, h, z + rr * b, c, { wear: 1, solid: a > 0.8 }); // prettier-ignore
  for (const y of [0.3, h * 0.55, h - 0.14]) for (const [a, b] of [[1.05, 0.45], [0.88, 0.76], [0.64, 0.96], [0.34, 1.05]]) K.r.box(x - rr * a, y, z - rr * b, x + rr * a, y + 0.06, z + rr * b, [0.27, 0.25, 0.28], { wear: 1, solid: false }); // prettier-ignore
  K.r.box(x - rr * 0.8, 0, z - rr * 0.8, x + rr * 0.8, 0.12, z + rr * 0.8, 15, { wear: 1 });
  K.r.box(
    x - rr * 0.6,
    h,
    z - rr * 0.6,
    x + rr * 0.6,
    h + 0.08,
    z + rr * 0.6,
    c.map(v => v * 0.8),
    { wear: 1, solid: false },
  );
  pipe(K.r, [x, h + 0.05, z], [x, K.h, z], 0.07, [0.42, 0.25, 0.17], { joints: 0.8 });
}
// a plain room, by its role
function* tailPlainBuild(K) {
  const R = K.rnd, role = K.room.role; // prettier-ignore
  if (role === "way") {
    const long = K.w > K.d, l = Math.max(K.w, K.d); // prettier-ignore
    tailPipes(K, R.int(1, 3));
    yield;
    const n = Math.max(1, Math.round(l / 5));
    let was = 1;
    for (let i = 0; i < n; i++) {
      const u = lerp(long ? K.x0 : K.z0, long ? K.x1 : K.z1, (i + 0.5) / n), dead = n > 1 && i && !was && R.odds(0.4); // prettier-ignore
      was = dead;
      K.light(
        ceilingLamp(K.r, long ? u : (K.x0 + K.x1) / 2, long ? (K.z0 + K.z1) / 2 : u, K.h, {
          w: long ? 1 : 0.32,
          d: long ? 0.32 : 1,
          power: 9,
          reach: 6.6,
          c: K.pal.lamp,
          dead,
          fail: R.odds(0.4) ? R.pick(["dip", "stutter"]) : undefined,
          failing: 0.4,
        }),
      );
    }
    yield;
    if (Math.min(K.w, K.d) > 2.3) { const s = K.along(0.5, 0.3); if (s) R.odds(0.5) ? hoseCase(s.put, (s.a + s.b) / 2, 1.0) : fuseBox(s.put, (s.a + s.b) / 2, 1.2, Math.min(2.4, K.h - 0.1), { open: R.odds(0.5) }); } // prettier-ignore
    if (Math.min(K.w, K.d) > 2.6) (tailCrates(K, 1, 0.1), R.odds(0.5) && tailSet(K, "scrapHeap", 1.5, 1.1, { scale: 0.7 }));
    tailWear(K, 1.6);
    return;
  }
  if (role === "hall" || role === "heart" || role === "set" || role === "goal") {
    tailLamps(K);
    yield;
    if (R.odds(0.6)) tailPipes(K, 2);
    if (role === "set" || role === "goal") {
      // one big thing in the middle
      const s = K.spot(2.6, 2.6, { mid: true, edge: 1.3 });
      if (s)
        (raidCrate(K.r, s.x0, s.z0, 2.6, 2.6, 0.4, [0.28, 0.26, 0.28]),
          tailTankBuild(K, s.x, s.z, 1.05, Math.min(K.h - 0.6, 2.6), R.pick(TAIL_COLS)));
      yield;
      TAIL_SETS.tanks(K);
    }
    yield;
    tailCrates(K, Math.round((K.w * K.d) / 16), K.h > 3.6 ? 1.6 : 0.8);
    yield;
    if (R.odds(0.7)) TAIL_SETS.store(K);
  } else {
    tailLamps(K, { k: role === "rest" ? 0.9 : 1 });
    yield;
    const set =
      role === "rest"
        ? R.pick(["mess", "bunks"])
        : role === "entry"
          ? "store"
          : R.pick(["store", "bunks", "work", "wash", "tanks"]);
    TAIL_SETS[set](K);
    if (R.odds(0.5)) tailPipes(K, 1);
  }
  yield;
  tailWear(K);
}
// the one lamp a room gets when nobody gave it any
const tailPlainLamp = K => tailLamps(K, { k: 0.8 });

// ---------- at run time ----------
// the ROOM of the plan at (x, z), or null (in the lock)
const tailRoomOf = (x, z) =>
  TAIL.plan ? TAIL.plan.rooms.find(q => x > q.x0 - 0.25 && x < q.x1 + 0.25 && z > q.z0 - 0.25 && z < q.z1 + 0.25) || null : null;
const tailNoise = (x, z, m, how) => noiseMake(x, z, m, how);
// the place has been opened, or you have just come over into it
function tailReady(W) {
  const run = W.run,
    was = TAIL.W && TAIL.W !== W ? TAIL.W : null;
  Object.assign(TAIL, { W, run, plan: W.plan, deck: W.n, at: null });
  run.deck = W.n;
  W.live = true;
  const ask = TAIL.asked[W.id];
  if (ask && ask.hulls)
    (typeof tailMuffle === "function" && TAIL_AIRS.was && tailMuffle(1), tailHullTurn(ask.hulls), (ask.hulls = null)); // (its own pipes, cranks, growth, chains)
  // health, guns and what is in them come along from the last deck
  W.carry = was && was.run === run && FIGHT.on && !FIGHT.down ? tailCarry() : W.t ? null : run.carry || null;
  tailFightGive(W.fight);
  for (const l of [FOES.tip, FOES.glow]) l.map = -1;
  for (const id in W.doors) {
    const D = W.doors[id];
    D.stop = null;
    if (D.kind !== "arch" && D.kind !== "breach" && !(D.kind === "crawl" && !D.m)) D.stop = tailDoorStop(W, D);
    if (D.m) tailDoorUses(W, D);
  }
  W.loose = W.place.rooms.filter(r => r.loose && r.loose.length).map(r => { const list = r.loose; r.loose = null; return { r, list, i: 0 }; }); // prettier-ignore
  if (W.cab) tailRide(W, W.place.doors.down1, W.place.doors.up1, W.cab, W.n + 1);
  if (W.n > 0) tailRide(W, W.place.doors.up0, W.place.doors.down0, W.lock, W.n - 1);
  tailKeepRun();
  tailEmit("deck", { n: W.n });
  // (the fight opens here, in the frame of the change-over, and not in the next one, where everybody takes their first step)
  if (WORLD.scrap && PLACE.tailW === W && FIGHT.place !== PLACE) (fightOpen(), fightHud());
}
// the small things that lie about in the rooms, a few a frame (38 lays out a whole place at once, 3 to 8 ms: here it finds none, and is told of them after)
function tailLooseLay(W) {
  if (GEAR.place !== PLACE) return;
  const t0 = performance.now(), got = gearData().got[PLACE.id] || []; // prettier-ignore
  while (W.loose.length && performance.now() - t0 < 1) {
    const L = W.loose[W.loose.length - 1], q = L.list[L.i], key = q && `${q[0]}@${L.r.name}:${L.i}`; // prettier-ignore
    if (q) (got.includes(key) || gearLie(q, key), L.i++);
    else ((L.r.loose = L.list), W.loose.pop());
  }
}
// what you have, as plain data
const tailCarry = () => ({ hp: FIGHT.hp, breath: FIGHT.breath, id: GUN.id, have: [...(GUN.have || [])], load: { ...GUN.load } });
function tailCarryGive(c) {
  if (!c) return;
  if (c.hp > 0) FIGHT.hp = Math.min(FIGHT.max, c.hp);
  FIGHT.breath = c.breath ?? FIGHT.breath;
  if (c.have && c.have.length) GUN.have = [...c.have];
  Object.assign(GUN.load, c.load || {});
  if (c.id && GUNS[c.id]) GUN.id = c.id;
}
// the run goes into the ledger, and so into the save
function tailKeepRun() {
  if (!TAIL.run) return;
  if (FIGHT.on && FIGHT.place === PLACE && !FIGHT.down) TAIL.run.carry = tailCarry();
  tailKept().now = { run: TAIL.run };
}
// every frame in a deck
function tailBuildTick(dt, W) {
  W.t += dt;
  const P = PLACE,
    n = (W.frames = (W.frames || 0) + 1);
  if (P.tailW !== W) return;
  // ---- the first frames: the fight has opened, the net for the others is made ----
  if (FIGHT.place === P && !W.open) {
    W.open = true;
    tailCarryGive(W.carry);
    P.nav = W.plan.bounds;
  }
  if (n < 2) return; // (in this frame everybody takes their first step: the ship begins in the next)
  if (W.open && W.t > 0.09 && !W.navOk && tailNavGo(W, 2) && tailNavMend(W)) {
    W.navOk = true;
    tailNavDoors(W);
    FOES.nav = W.nav;
    TAIL.foesTo = [];
    for (const q of W.plan.rooms)
      for (const p of q.put) if (p.what === "foe" && !tailIsDone("foe:" + p.id)) TAIL.foesTo.push({ put: p, room: q });
  }
  if (W.navOk && FOES.nav && FOES.nav !== W.nav) ((W.nav = FOES.nav), (W.navRooms = null), tailNavDoors(W)); // (somebody made it again)
  // ---- doors ----
  for (const id in W.doors) {
    const D = W.doors[id];
    if (!D.stop) continue;
    const open = D.kind === "crawl" ? !!D.m.aside : D.m.open > 0.5;
    D.stop(!open, (!D.lock && !(D.held > 0)) || open);
  }
  // ---- which room you are in ----
  const at = tailRoomOf(BODY.x, BODY.z);
  if (at && at !== TAIL.at) {
    const first = !W.been[at.id];
    TAIL.at = at;
    W.been[at.id] = true;
    if (first) for (const fn of W.enters[at.id] || []) callSafe("enter", fn);
    tailEmit("enter", { room: at, first });
    // what a fight brings along (sparks, lines of light) shows in the room you are in
    for (const m of P.movers) if (m.fx) m.room = W.rooms[at.id];
  }
  tailBusyTick(dt);
  if (W.open) tailFoesMake(W);
  tailFoesTick(dt, W);
  tailPowerTick(dt, W);
  for (const fn of W.ticks) callSafe("tail", fn, dt);
  // (the first frames have the opening of the fight in them: the rest begins one after the other)
  if (n > 1 && W.loose.length) callSafe("loose", tailLooseLay, W);
  if (n > 2 && W.hull.tick) callSafe("hull", W.hull.tick, dt, W);
  if (n > 3 && typeof tailTroubleTick === "function") callSafe("trouble", tailTroubleTick, dt, W);
  if (n > 3 && typeof tailHazardTick === "function") callSafe("hazard", tailHazardTick, dt, W);
  if (n > 4 && typeof tailTick === "function") callSafe("tailTick", tailTick, dt, W);
  tailAhead(dt, W);
  if ((W.keep = (W.keep || 0) + dt) > 3) ((W.keep = 0), tailKeepRun());
}
// the deck you are likely to go to next is made while you walk this one
function tailAhead(dt, W) {
  if ((W.aheadT = (W.aheadT ?? 4) - dt) > 0 || W.run.decks.length < 2 || W.noAhead) return;
  W.aheadT = 1;
  const at = TAIL.at;
  if (!at || LOCK.on || !W.navOk || TAIL.foesTo.length) return;
  const exit = W.plan.rooms.find(q => q.id === W.plan.exit),
    up = W.n > 0 && (!W.plan.link || W.been[W.plan.goal]) && at.dist <= 1,
    down = W.plan.link && at.dist >= exit.dist - 4 && !up;
  if (up || down) tailNear(W.run, W.n + (down ? 1 : -1));
}

// ---------- your hands are busy for a while: { secs, loud, at, go }. Walking off ends it. Noise is heard ----------
function tailBusy(secs, at, loud, go, o = {}) {
  TAILB.busy = {
    t: 0,
    k: -1,
    secs,
    at: [...at],
    loud,
    go,
    x: BODY.x,
    z: BODY.z,
    sound: o.sound || "rattle",
    every: o.every || 0.7,
  };
}
function tailBusyTick(dt) {
  const b = TAILB.busy;
  if (!b) return;
  if (len2(BODY.x - b.x, BODY.z - b.z) > 0.8 || FIGHT.down) return void (TAILB.busy = null);
  const k = Math.floor((b.t += dt) / b.every);
  if (k !== b.k) ((b.k = k), sfx(b.sound, b.at, clamp(b.loud / 14, 0.25, 1)), b.loud && noiseMake(b.at[0], b.at[2], b.loud, 0.4));
  if (b.t >= b.secs) ((TAILB.busy = null), b.go());
}

// ---------- doors you use, unlock, force ----------
function tailDoorUses(W, D) {
  const U = PLACE.uses,
    { d, m } = D;
  if (D.kind === "crawl") {
    const s = m.side;
    U.push({
      door: D, at: () => (d.ax ? [d.line + s * 0.28, 0.75, d.at] : [d.at, 0.75, d.line + s * 0.28]), near: 1.8,
      say: () => (m.aside || TAILB.busy ? "" : tailOn2(D, s) ? "Take the plate off" : "Push the plate out"),
      go: () => tailBusy(tailOn2(D, s) ? 1.8 : 0.8, [D.x, 0.7, D.z], 2.8, () => (tailPlateOff(D), tailSetDone("door:" + D.id), tailEmit("unlock", { door: d }))),
    }); // prettier-ignore
    return;
  }
  doorUse(m);
  const u = U[U.length - 1], say0 = u.say, go0 = u.go; // prettier-ignore
  u.tail = D;
  Object.assign(u, {
    say: () =>
      TAILB.busy || D.seal > 0
        ? ""
        : D.held > 0
          ? "Heave it open (loud)"
          : D.lock
            ? tailLockWord(D)
            : m.want
              ? "Close"
              : D.kind === "gate"
                ? "Slide the gate open"
                : "Open",
    go: () =>
      D.held > 0
        ? tailBusy(3.2, [D.x, 1.1, D.z], 13, () => (tailSealOff(D), doorSet(m, true)), { sound: "slam", every: 0.9 })
        : D.lock
          ? tailLockTry(D, go0)
          : (go0(),
            tailSetDone((m.want ? "open:" : "shut:") + D.id),
            tailSetDone((m.want ? "shut:" : "open:") + D.id, false),
            noiseMake(D.x, D.z, 2.2, 0.15)),
    say2: () =>
      D.lock && !TAILB.busy && !(D.held > 0) && D.lock.other === "force" && D.lock.by !== "jam" ? "Force it (loud)" : "",
    touch2: () => doorTouch(m, "flat"),
    go2: () => tailBusy(4.6, [D.x, 1.1, D.z], 14, () => tailUnlock(D, "force"), { sound: "slam", every: 1.1 }),
  });
}
// do you stand on this side (-1 west or north, 1 east or south) of the door
const tailOn2 = (D, s) => ((D.d.ax ? BODY.x - D.d.line : BODY.z - D.d.line) > 0 ? 1 : -1) === s;
// the side a lock is worked from: true when you are where you come from first
function tailNearSide(D) {
  const q = TAIL.plan.rooms.find(v => v.id === D.near);
  return !q || (D.d.ax ? BODY.x < D.d.line === q.x0 < D.d.line : BODY.z < D.d.line === q.z0 < D.d.line);
}
const tailKeySort = D => { for (const q of TAIL.plan.rooms) for (const p of q.put) if (p.what === "key" && p.id === D.lock.key) return p.data.sort; return "key"; }; // prettier-ignore
const tailHasKey = D => !!(D.lock && D.lock.key && TAIL.run.keys && TAIL.run.keys[D.lock.key]);
function tailLockWord(D) {
  const L = D.lock;
  if (L.by === "far") return tailNearSide(D) ? "Try the door" : "Draw the bolt";
  if (L.by === "jam") return "Crank it open by hand";
  if (L.by === "person") return tailKeeperWord(D);
  if (tailHasKey(D)) return TAILB_KEYS[tailKeySort(D)].has;
  return "Try the door";
}
function tailLockTry(D, rattle) {
  const L = D.lock,
    at = [D.x, 1.1, D.z];
  if (L.by === "far" && !tailNearSide(D)) return tailBusy(0.7, at, 3, () => tailUnlock(D, "far"));
  if (L.by === "person") return tailKeeperKnock(D);
  if (L.by === "jam") return tailBusy(TAIL.crankSecs || 5.5, at, 8, () => tailUnlock(D, "jam"), { every: 0.62 });
  if (tailHasKey(D)) return tailBusy(0.6, at, 2, () => tailUnlock(D, "key"));
  rattle();
  tailEmit("knock", { door: D.d });
  hudTell(
    L.by === "far"
      ? "Bolted, from the other side."
      : L.by === "person"
        ? "Shut. Somebody is behind it."
        : TAILB_KEYS[tailKeySort(D)].wants,
    3.6,
  );
}
// a lock is open for good. how: "key", "force", "jam", "far", "call"
function tailUnlock(D, how = "call", quiet) {
  if (!D.lock) return;
  D.lock = null;
  if (D.m) D.m.locked = false;
  for (const s of D.signs || []) ((s.on.hidden = how !== "key"), (s.off.hidden = how === "key"));
  tailSetDone("door:" + D.id);
  if (!quiet) (sfx("locker", [D.x, 1.1, D.z], 0.8), D.m && doorSet(D.m, true));
  tailEmit("unlock", { door: D.d, how });
}
// for everybody: open or shut a door by its id, whatever its lock
function tailOpen(id) {
  const D = TAIL.W && TAIL.W.doors[id];
  if (!D) return void tailSetDone("door:" + id); // (on another deck: it will be open)
  if (D.kind === "crawl") return void (D.m && !D.m.aside && (tailPlateOff(D), tailSetDone("door:" + id)));
  if (D.lock) tailUnlock(D);
  if (D.m) doorSet(D.m, true);
}
function tailShut(id) {
  const D = TAIL.W && TAIL.W.doors[id];
  if (D && D.m && D.kind !== "crawl") doorSet(D.m, false);
}

// ---------- the ship's power, by sections ----------
function tailPower(sec, on = true) {
  const W = TAIL.W;
  if (!W || (sec !== undefined && sec !== null && W.power[sec] === undefined)) return;
  for (let i = 0; i < W.power.length; i++)
    if (sec === undefined || sec === null || i === sec) ((W.power[i] = +on), tailSetDone("power:" + W.n + ":" + i, +on));
  sfx(on ? "lightsOn" : "lightsOut", null, 0.6);
  tailEmit("power", { section: sec, on: !!on });
}
// lamps follow it softly
function tailPowerTick(dt, W) {
  let news = false;
  W.pow ||= [...W.power];
  for (let i = 0; i < W.power.length; i++)
    if (W.pow[i] !== W.power[i]) ((W.pow[i] += clamp(W.power[i] - W.pow[i], -dt * 3, dt * 1.6)), (news = true));
  if (news) tailPowerSet(W);
}
function tailPowerSet(W, now) {
  if (now) W.pow = [...W.power];
  for (const v of W.lamps) if (!v.l.shot) v.l.on = v.base * (W.pow[v.sec] ?? 1);
}

// ---------- the others ----------
// their bodies are made a little a frame (30 ms a person at once would show)
function tailFoesMake(W) {
  if (!W.navOk || (!TAIL.foesTo.length && !W.making)) return;
  const t0 = performance.now();
  do {
    W.making ||= tailFoeSteps(W, TAIL.foesTo.shift());
    if (W.making.next().done) W.making = null;
  } while ((W.making || TAIL.foesTo.length) && performance.now() - t0 < 1.8);
}
// the squares of the net in a room from which you can get to its doors (what lies shut in behind furniture is nobody's)
function tailNavOf(W, q) {
  const all = (W.navRooms ||= {}), N = W.nav; // prettier-ignore
  if (all[q.id]) return all[q.id];
  const i0 = Math.max(0, Math.floor((q.x0 - N.x) / NAV_S)), i1 = Math.min(N.w - 1, Math.floor((q.x1 - N.x) / NAV_S)), j0 = Math.max(0, Math.floor((q.z0 - N.z) / NAV_S)), j1 = Math.min(N.h - 1, Math.floor((q.z1 - N.z) / NAV_S)); // prettier-ignore
  let most = new Set();
  const seen = new Set();
  for (const d of W.kits[q.id].doors) {
    const u = Math.floor((d.inX - N.x) / NAV_S), v = Math.floor((d.inZ - N.z) / NAV_S), list = []; // prettier-ignore
    for (let a = -1; a < 2; a++)
      for (let b = -1; b < 2; b++)
        if (N.ok[(v + b) * N.w + u + a] && !seen.has((v + b) * N.w + u + a)) list.push((v + b) * N.w + u + a);
    const set = new Set(list);
    for (const c of set) {
      const i = c % N.w, j = (c / N.w) | 0; // prettier-ignore
      for (const [x, z] of [
        [i + 1, j],
        [i - 1, j],
        [i, j + 1],
        [i, j - 1],
      ])
        if (x >= i0 && x <= i1 && z >= j0 && z <= j1 && N.ok[z * N.w + x]) set.add(z * N.w + x);
    }
    for (const c of set) seen.add(c);
    if (set.size > most.size) most = set;
  }
  return (all[q.id] = most);
}
// a free spot in a room for somebody to stand: on the net, off the walls, away from the doors
function tailStandSpot(W, q, rnd = Math.random) {
  const N = W.nav, on = tailNavOf(W, q); // prettier-ignore
  let best = [(q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2], most = -1; // prettier-ignore
  for (let i = 0; i < 40; i++) {
    const x = lerp(q.x0 + 0.7, q.x1 - 0.7, rnd()), z = lerp(q.z0 + 0.7, q.z1 - 0.7, rnd()), u = Math.floor((x - N.x) / NAV_S), v = Math.floor((z - N.z) / NAV_S); // prettier-ignore
    let n = 0;
    for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) n += N.ok[(v + b) * N.w + u + a] ? 1 : 0;
    if (!on.has(v * N.w + u)) continue;
    if (n > most) ((most = n), (best = [N.x + (u + 0.5) * NAV_S, N.z + (v + 0.5) * NAV_S]));
    if (n > 21) break;
  }
  return best;
}
function* tailFoeSteps(W, T) {
  const { put: p, room: q } = T, D = p.data || {}, rnd = W.seed.fork("foe" + p.id), kind = D.kind === "gunner" && !T.now && !T.then ? foePlain(hash(p.id.length * 7.3 + p.id.charCodeAt(p.id.length - 1) * 1.7 + (W.nth || 0) * 3.1)) : FOE_KINDS[D.kind] ? D.kind : "gunner"; // prettier-ignore
  const spot = p.spot ? [p.spot[0], p.spot[1]] : tailStandSpot(W, q, rnd),
    way = [[...spot, p.spot && p.spot[2] !== undefined ? p.spot[2] : rnd() * 6.28]];
  for (const s of D.round || []) {
    const to = typeof s === "string" ? W.plan.rooms.find(v => v.id === s) : null,
      at = Array.isArray(s) ? s : to ? tailStandSpot(W, to, rnd) : null;
    if (at && len2(at[0] - way[way.length - 1][0], at[1] - way[way.length - 1][1]) > 1.2)
      way.push([at[0], at[1], at[2] ?? rnd() * 6.28, 2 + rnd() * 4]);
  }
  const d = { ...D, kind, x: spot[0], z: spot[1], yaw: way[0][2], way: way.length > 1 ? way : null },
    nth = (W.nth = (W.nth ?? -1) + 1),
    body = yield* personSteps(foeWho(d, nth));
  yield;
  const f = foeMake(d, nth, body);
  Object.assign(f, { put: p, id: p.id, post: d, inRoom: q.id });
  T.f = f;
  if (D.later && !T.now) foeAway(f);
  else if (T.now) foeWake(f, false);
  if (T.then) T.then(f);
  tailEmit("foe", { foe: f, put: p });
}
// somebody more, now: comes into being in that room, awake. then(foe) when they stand there
function tailFoeAt(roomId, kind = "gunner", o = {}) {
  const W = TAIL.W, q = W && W.plan.rooms.find(v => v.id === roomId); // prettier-ignore
  if (!q) return null;
  const T = {
    put: { what: "foe", id: o.id || "more" + (W.more = (W.more || 0) + 1), spot: o.spot, data: { kind, round: o.round || null } },
    room: q,
    now: !o.calm,
    then: o.then,
  };
  TAIL.foesTo.push(T);
  return T;
}
// those who were put away (`later: true`) come in: one by its id, or all. at: [x, z] another place than their own
function tailFoeIn(id, at) {
  for (const f of FOES.list)
    if (f.off && f.put && (!id || f.id === id) && !tailIsDone("foe:" + f.id))
      foeBack(f, ...(at || [f.post.x, f.post.z]), f.post.yaw);
}
// who has fallen stays fallen; who hunts you opens doors; who goes their round too
function tailFoesTick(dt, W) {
  for (const f of FOES.list) {
    if (f.dead) {
      if (!f.off && !f.told) ((f.told = true), f.put && tailSetDone("foe:" + f.id), tailEmit("foeDown", { foe: f, put: f.put }));
      continue;
    }
    // somebody on his round who gets no further (two in one doorway): on to the next place of it
    if (f.way0 && f.state === "idle" && !f.awake) {
      const m = (f.tailM ||= { x: f.p.x, z: f.p.z, t: 0 });
      if (len2(f.p.x - m.x, f.p.z - m.z) > 0.4) ((m.x = f.p.x), (m.z = f.p.z), (m.t = 0));
      else if ((m.t += 1 / 60) > 11) ((m.t = 0), f.wayN++, (f.stay = Math.random()), (f.ways = 0));
    }
    // (no way to the next place of the round, a door is locked or held: they wait a little before they look for one again)
    if (f.way0 && !f.ways && !f.awake && f.state === "idle" && f.stay < -0.05) f.stay = 1.5;
    if (!f.ways || f.state === "held") continue;
    for (const id in W.doors) {
      const D = W.doors[id];
      if (!D.m || D.lock || D.held > 0 || D.kind === "crawl" || D.m.want || len2(D.x - f.p.x, D.z - f.p.z) > 1.5) continue;
      // (only the door their way goes through)
      for (let i = f.wayI; i < Math.min(f.ways, f.wayI + 6); i++) if (len2(f.way[i * 2] - D.x, f.way[i * 2 + 1] - D.z) < 0.75) { doorSet(D.m, true); D.by = f; break; } // prettier-ignore
    }
  }
  // (a round shuts the door behind it)
  for (const id in W.doors) { const D = W.doors[id]; if (D.by && D.m.want && (D.by.dead || D.by.awake || len2(D.x - D.by.p.x, D.z - D.by.p.z) > 2.2)) (D.by.dead || D.by.awake || doorSet(D.m, false), (D.by = null)); } // prettier-ignore
}
// down in a fight: the Teller's say (tailFell), else up again at the way in, the others back at their posts
function tailAgain(W) {
  if (typeof tailFell === "function") return tailFell("fight");
  if (GRAB.f) grabEnd();
  for (const s of FOES.shots) s.on = false;
  for (const f of FOES.list)
    if (!f.dead && f.post)
      (foeBack(f, f.post.x, f.post.z, f.post.yaw),
        Object.assign(f, { awake: false, wary: false, state: "idle" }),
        f.post.later && foeAway(f));
  Object.assign(FIGHT, { hp: FIGHT.max, breath: FIGHT.most, down: 0, mercy: 1, hurt: 0 });
  bodyPlace(-1.5, 0, 0);
}

// ---------- the lift between decks. d leads on, other is the door to this deck, room its car, n the deck it goes to ----------
function tailRide(W, d, other, room, n) {
  doorUse(other);
  other.press = true;
  doorUse(d);
  d.leads = true;
  const u = PLACE.uses[PLACE.uses.length - 1], inside = () => roomAt(BODY.x, BODY.y + 1, BODY.z) === room, down = n > W.n; // prettier-ignore
  LOCK.on = false;
  u.say = () => (LOCK.on || !inside() ? "" : down ? "Go down a deck" : "Go up a deck");
  u.say2 = null;
  u.go = () => {
    if (LOCK.on || !inside()) return;
    if (FOES.list.some(f => !f.dead && !f.off && f.awake && f.see)) return void hudTell("Not with somebody in the door.", 2.5);
    LOCK.on = true;
    doorSet(other, false);
    sfx("lift", d.at, 1);
    const id = tailNear(W.run, n, true),
      to = down ? W.plan.link : null,
      from = down ? null : W.run.decks[n].link;
    worldWhen(
      t => !inside() || (t > 2.2 && other.open === 0 && other.want === 0 && worldReady(id)),
      () => {
        LOCK.on = false;
        if (!inside()) return;
        sfx("liftStop", d.at, 1);
        tailKeepRun();
        const dx = down ? -3 - to.x : from.x + 3, dz = down ? -to.z : from.z; // prettier-ignore
        worldJoin(id, { move: [dx, 0, dz], then: () => doorSet(PLACE.doors[down ? "down0" : "up1"], true) });
      },
    );
  };
}

// ---------- the address line: index.html#tail=SEED,HULL[,deck[,trouble+trouble]] ----------
if (typeof addEventListener === "function")
  addEventListener("load", () => {
    const m = location.hash.match(/^#tail=(\d+)(?:,(\w+))?(?:,(\d))?(?:,([\w+]+))?/);
    if (!m || typeof gl === "undefined" || !gl) return;
    const run = tailRunMake(+m[1], {
      ...(m[2] && { hull: m[2] }),
      ...(m[3] && { decks: Math.max(1, +m[3] + 1), reach: +m[3] }),
      ...(m[4] && { troubles: m[4] === "none" ? [] : m[4].split("+") }),
    });
    if (typeof tailFill === "function") tailFill(run);
    tailGo(run, +(m[3] || 0));
  });

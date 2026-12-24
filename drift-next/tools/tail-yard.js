// The rooms of the Scrap Tail one by one, without the generator: node drift-next/tools/tail-yard.js OUT kind[:seed[:w:d]] ... (--shots 2: how many views of each; --run "code" run before the pictures; --size 640x360)
//   --proof SEEDS [DECK]: the water works of these seeds (1,2,3 or 1-20), walked on the real solids with the game's own rules in all three states of the water, while anybody may turn a wheel at any moment:
//       from every spot a body can come to there is a way back to the way in, and every door is reached in every state without going down into a pit.
//   --wade SEEDS: the water works played: you walk down the stairs, turn a wheel, wade, are taken by a full basin, ride the tower; somebody wades after you, turns a wheel on you, is struck by the feed as you are
//   --deck SEED,HULL[,DECK] (instead of kinds): a really built deck, one view from a doorway of every room, with what is lit as numbers: b = share of the picture you cannot read (under 28 of 255), p = how bright its brighter fifth is.
//       Every doorway of every room is measured (small); those with b over 0.6 or p under 45 are listed. --off: without the ship's power. --lamp: with the suit lamp. --only kind,kind
// Makes a tiny stand-in for K (js/50-tail.js) and puts all views on one sheet. Also `--list hauler`: every room kind of a hull.
const { chromium } = require("playwright");
const path = require("path");
const args = process.argv.slice(2),
  take = (k, d) => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : d),
  views = +take("--shots", 2),
  code = take("--run", ""),
  cols = +take("--cols", 2),
  cam = take("--cam", ""),
  water = take("--water", ""), // (which basin of the water works is full: 0 the hall, 1 the settling basin, 2 the low ring)
  list = take("--list", ""),
  size = take("--size", "640x360").split("x").map(Number),
  deck = take("--deck", ""),
  only = take("--only", ""),
  pair = take("--pair", ""), // (for the room between two ships: from,into)
  proof = take("--proof", ""),
  wade = take("--wade", ""),
  flag = k => args.includes(k) && !!args.splice(args.indexOf(k), 1),
  off = flag("--off"),
  lampOn = flag("--lamp"),
  [out, ...kinds] = args;
// ---- runs in the page ----
function yardSetup() {
  window.yardK = function (r, room, hull, rnd, doors, movers, rooms) {
    const K = { r, room, ...room, w: room.x1 - room.x0, d: room.z1 - room.z0, hull, pal: hull.pal, rnd, doors, plan: { rooms: [room], doors: doors.map(d => d.door) }, run: { hull: hull.id, seed: 1 }, taken: [], ticks: [], enters: [], uses: [], lights: [], walls: {} };
    const S = 0.25, nx = Math.round(K.w / S), nz = Math.round(K.d / S), grid = new Uint8Array(nx * nz), way = new Uint8Array(nx * nz);
    const each = (x0, z0, x1, z1, fn) => { for (let i = Math.max(0, Math.floor((x0 - K.x0) / S + 1e-6)); i < Math.min(nx, Math.ceil((x1 - K.x0) / S - 1e-6)); i++) for (let j = Math.max(0, Math.floor((z0 - K.z0) / S + 1e-6)); j < Math.min(nz, Math.ceil((z1 - K.z0) / S - 1e-6)); j++) if (fn(j * nx + i, i, j) === false) return false; return true; };
    for (const d of doors) each(d.inX - 0.75, d.inZ - 0.75, d.inX + 0.75, d.inZ + 0.75, k => void (way[k] = 1));
    // are all doors still joined, for a body 0.35 wide each way
    const joined = () => {
      const ok = k => { const i = k % nx, j = (k / nx) | 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (i + a < 0 || j + b < 0 || i + a >= nx || j + b >= nz || grid[(j + b) * nx + i + a] === 1) return false; return true; };
      const at = d => Math.floor((d.inZ - K.z0) / S) * nx + Math.floor((d.inX - K.x0) / S);
      const seen = new Set([at(doors[0])]), q = [at(doors[0])];
      while (q.length) { const k = q.pop(); for (const n of [k - 1, k + 1, k - nx, k + nx]) if (n >= 0 && n < nx * nz && !seen.has(n) && ok(n)) seen.add(n), q.push(n); }
      return doors.every(d => seen.has(at(d)));
    };
    K.clear = (x0, z0, x1, z1) => {
      if (x0 < K.x0 - 1e-6 || z0 < K.z0 - 1e-6 || x1 > K.x1 + 1e-6 || z1 > K.z1 + 1e-6) return false;
      if (!each(x0, z0, x1, z1, k => !grid[k] && !way[k])) return false;
      each(x0, z0, x1, z1, k => void (grid[k] = 1));
      const ok = joined();
      each(x0, z0, x1, z1, k => void (grid[k] = 0));
      return ok;
    };
    K.take = (x0, z0, x1, z1) => { const t = [x0, z0, x1, z1]; K.taken.push(t), each(...t, k => void (grid[k] = 1)); return t; };
    K.free = t => { K.taken.splice(K.taken.indexOf(t), 1), grid.fill(0); for (const v of K.taken) each(...v, k => void (grid[k] = 1)); };
    K.along = (len, deep, o = {}) => {
      const tries = [];
      for (const side of ["N", "S", "W", "E"]) {
        if ((o.side && o.side !== side) || (o.not || []).includes(side)) continue;
        const ax = side === "N" || side === "S", [a, b] = ax ? [K.x0, K.x1] : [K.z0, K.z1];
        for (let u = a; u + len <= b + 1e-6; u += 0.25) tries.push([side, u]);
      }
      let pick = rnd.mix(tries);
      if (o.far) { const f = ([s, u]) => { const x = s === "W" ? K.x0 : s === "E" ? K.x1 : u, z = s === "N" ? K.z0 : s === "S" ? K.z1 : u; return Math.hypot(x - doors[0].x, z - doors[0].z); }; pick.sort((p, q) => f(q) - f(p)); }
      for (const [side, a] of pick) {
        const b = a + len, box = { N: [a, K.z0, b, K.z0 + deep], S: [a, K.z1 - deep, b, K.z1], W: [K.x0, a, K.x0 + deep, b], E: [K.x1 - deep, a, K.x1, b] }[side];
        if (!K.clear(...box)) continue;
        const took = K.take(...box);
        return { took, side, a, b, put: K.wall[side], x0: box[0], z0: box[1], x1: box[2], z1: box[3], yaw: TAIL_YAW[side] };
      }
      return null;
    };
    K.spot = (w, d, o = {}) => {
      for (let i = 0; i < 60; i++) {
        const x = K.x0 + w / 2 + Math.floor(rnd() * ((K.w - w) / 0.25 + 1)) * 0.25, z = K.z0 + d / 2 + Math.floor(rnd() * ((K.d - d) / 0.25 + 1)) * 0.25;
        if (!K.clear(x - w / 2, z - d / 2, x + w / 2, z + d / 2)) continue;
        const took = K.take(x - w / 2, z - d / 2, x + w / 2, z + d / 2);
        return { x, z, x0: x - w / 2, z0: z - d / 2, x1: x + w / 2, z1: z + d / 2, took, yaw: rnd.int(0, 3) * 1.5708 };
      }
      return null;
    };
    K.ways = { push: (...l) => { for (const [x, z] of l) each(x - 0.4, z - 0.4, x + 0.4, z + 0.4, k => void (way[k] = 1)); } };
    K.mover = m => (movers.push(m), m);
    K.use = u => (K.uses.push(u), u);
    K.tick = f => K.ticks.push(f);
    K.onEnter = f => K.enters.push(f);
    K.light = (l, o = {}) => (l && K.lights.push(l), l);
    K.puts = w => room.put.filter(p => p.what === w);
    K.placed = [];
    K.place = (p, x, z, yaw, y = 0) => { p.spot = [x, z, yaw]; K.placed.push(p); const [a, b] = p.need || [1.2, 0.8], f = Math.abs(Math.sin(yaw)) > 0.5 ? [a / 2, b / 2] : [b / 2, a / 2]; if (!window.yardClean) for (const s of [-1, 1]) for (const q of [-1, 1]) r.box(x + s * f[0] - 0.05, 0, z + q * f[1] - 0.05, x + s * f[0] + 0.05, 0.02, z + q * f[1] + 0.05, [1, 0, 1], { solid: false }); };
    K.say = (id, words) => K.uses.push({ id, words });
    K.steam = (x, z, rr) => (window.yardSteams.push({ at: [x, 0.1, z], r: rr }), null);
    return K;
  };
  window.yardPlace = function (kind, seed, w, d) {
    const T = TAIL.rooms[kind], hull = TAIL.hulls[T.hulls[0]] || TAIL.hulls[window.yardHull || "cistern"], rnd = tailRnd(kind + seed), q = rnd.fork("size"),
      half = v => Math.round(v * 2) / 2;
    w = w || half(lerp(T.w[0], T.w[1], q())), d = d || half(lerp(T.d[0], T.d[1], q()));
    if (q() < 0.5 && !T.straight) [w, d] = [d, w];
    const h = Array.isArray(T.h) ? half(lerp(T.h[0], T.h[1], q())) : T.h || half(lerp(hull.h[0], hull.h[1], q()) * 2) / 2,
      room = { id: "r1", kind, role: [].concat(T.role)[0], x0: 0, z0: 0, x1: w, z1: d, h, dist: 1, heat: 0.4, air: true, power: 1, tags: [], put: T.role === "way" || T.role === "entry" ? [{ what: "kit", id: "kit0" }] : [{ what: "beat", id: "beatA", need: [2.2, 1.5] }, { what: "aside", id: "asideA", need: [1.5, 1] }, { what: "loot", id: "loot0" }].slice(0, T.role === "side" || T.role === "rest" ? 2 : 3) };
    window.yardSteams = [];
    const rooms = [], movers = [], doors = [], sides = q.mix(["N", "S", "W", "E"]).slice(0, T.role === "side" || T.role === "goal" ? 1 + q.int(0, 1) : 2 + q.int(0, 1)), holes = { N: [], S: [], W: [], E: [] };
    sides.forEach((side, i) => {
      const ax = side === "N" || side === "S", l = ax ? w : d, hw = i === 1 ? 1.8 : 1.28, at = half(1.25 + q() * (l - 2.5)), top = i === 1 ? hull.top || 2.25 : 2.17, line = { N: -0.25, S: d + 0.25, W: -0.25, E: w + 0.25 }[side];
      holes[side].push([at - hw / 2, at + hw / 2, top]);
      const x = ax ? at : line, z = ax ? line : at, o = TAIL_OUT[side];
      doors.push({ door: { id: "d" + i, kind: i === 1 ? "arch" : "door", ax: ax ? 0 : 2, line, at, w: i === 1 ? 1.8 : 1 }, side, at, w: hw, x, z, inX: x + o[0] * 1.15, inZ: z + o[2] * 1.15, top });
    });
    const r = new Room("yard", [-0.25, -0.25, w + 0.25, d + 0.25], hull.amb);
    r.haze = hull.haze;
    rooms.push(r);
    const K = yardK(r, room, hull, rnd.fork("furnish"), doors, movers, rooms);
    K.wall = {};
    // (the water works ask their deck for the basins: a deck of one room)
    if (hull.id === "cistern") TAIL.made.yard = { yard: true, n: 0, plan: { rooms: [room], doors: doors.map(o => ({ ...o.door, a: "r1", b: "x", w: o.door.w })) }, kits: { r1: K }, rooms: { r1: r }, run: { seed, hull: "cistern", done: { "water:0": window.yardWater ?? 2 } }, seed: tailRnd(seed), movers, ticks: K.ticks, power: [1, 1, 1], place: null };
    else delete TAIL.made.yard;
    if (T.shell !== "own") {
      hull.deck(r, 0, 0, w, d, h, { room, rnd });
      for (const [s, line, a, b] of [["N", 0, 0, w], ["S", d, 0, w], ["W", 0, 0, d], ["E", w, 0, d]]) K.wall[s] = hull.wall(r, s, line, a, b, h, holes[s], { room, rnd });
    }
    K.holes = holes;
    doors.forEach((o, i) => {
      if (i === 1) {
        hull.arch(r, o.door.ax, o.door.line, o.at - o.w / 2, o.at + o.w / 2, o.top);
        // a stub behind it
        const t = TAIL_OUT[o.side], x = o.x - t[0] * 1.75, z = o.z - t[2] * 1.75, b = [x - 1.5, z - 1.5, x + 1.5, z + 1.5], n = new Room("stub", [b[0] - 0.25, b[1] - 0.25, b[2] + 0.25, b[3] + 0.25], hull.amb), back = { N: "S", S: "N", W: "E", E: "W" }[o.side], hs = Math.min(h, hull.h[1]);
        hull.deck(n, ...b, hs, {});
        for (const [s, line, p, q2] of [["N", b[1], b[0], b[2]], ["S", b[3], b[0], b[2]], ["W", b[0], b[1], b[3]], ["E", b[2], b[1], b[3]]]) hull.wall(n, s, line, p, q2, hs, s === back ? [[o.at - o.w / 2, o.at + o.w / 2, o.top]] : [], {});
        n.sees.push(r), r.sees.push(n), rooms.push(n);
      } else {
        const f = o.door.ax ? slideDoorZ : slideDoor;
        f([r], movers, o.x, o.z, { name: o.door.id, c: hull.leaf });
      }
    });
    tailHoldFloor(K);
    if (T.build) { const it = T.build(K); if (it && it.next) runAll(it); }
    for (const p of room.put) if (p.spot) K.place(p, ...p.spot);
    window.YK = K;
    if (hull.id === "cistern") K.ticks.unshift(dt => tailWaterFlow(dt, TAIL.made.yard));
    return { rooms, movers, spawn: [doors[0].inX, doors[0].inZ, 0], uses: [], steams: window.yardSteams, tick: dt => K.ticks.forEach(f => f(dt)), yard: K };
  };
}
// ---- can the water shut anybody in? ----
function yardProof([seed, n]) {
  const run = tailRunMake(seed, { hull: "cistern", reach: seed % 3, ...(n ? { decks: n + 1 } : {}) });
  if (typeof tailFill === "function") tailFill(run);
  tailGo(run, n);
  document.getElementById("start").hidden = true;
  PLAYING = UI.playing = true;
  const W = TAIL.W, Q = W.water, bad = [], [bx, bz, ex, ez] = W.plan.bounds, C = 0.2, nx = Math.ceil((ex - bx) / C) + 2, nz = Math.ceil((ez - bz) / C) + 2; // prettier-ignore
  if (!Q) return { seed, bad: ["no water"] };
  bodyPlace(-1.5, 0, 0);
  for (let i = 0; i < 40; i++) tick(1 / 30);
  FOES.list.forEach(f => (f.off = true)), (PEOPLE.length = 0);
  const spot = (i, j) => [bx + (i - 0.5) * C, bz + (j - 0.5) * C], key = (i, j, y) => (j * nx + i) * 256 + Math.round((y + 4) / 0.05), of = k => { const c = Math.floor(k / 256); return [c % nx, Math.floor(c / nx), (k % 256) * 0.05 - 4]; }; // prettier-ignore
  const st = [0, 1, 2].map(at => {
    // the water stands: all that swims or shuts is where it belongs
    Object.assign(Q, { at, from: at, k: 1, warn: 0 });
    bodyPlace(-1.5, 0, 0);
    for (let i = 0; i < 90; i++) tailWaterFlow(0.1, W);
    const near = new Map(); for (const m of PLACE.movers) if (!["swimGate", "tower", "raft", "sluiceShut"].includes(m.name)) m.hidden = true; // (doors stand open)
    const solids = (x, z) => { const k = Math.floor(x) * 4096 + Math.floor(z); if (!near.has(k)) near.set(k, solidNear(Math.floor(x) + 0.5, Math.floor(z) + 0.5, 1.3).map(s => [...s])); return near.get(k); }; // prettier-ignore
    for (let x = Math.floor(bx) - 1; x <= ex + 1; x++) for (let z = Math.floor(bz) - 1; z <= ez + 1; z++) solids(x, z); // (now, while the water stands so)
    const open = (x, z, y) => y < 0.5 && y > -0.6 && W.plan.doors.some(d => Math.abs((d.ax ? x : z) - d.line) < 0.5 && Math.abs((d.ax ? z : x) - d.at) < d.w / 2 - 0.05);
    // stand at (i, j) coming from height y: the height you stand at then, or null
    const go = (i, j, y) => {
      const [x, z] = spot(i, j), S = solids(x, z); // prettier-ignore
      Object.assign(BODY, { x, z, y, low: 1 });
      const f = bodyFloor(S);
      if (f < -5) return open(x, z, y) ? y : null;
      BODY.y = Math.min(y, f);
      if (bodyHits(S, x, z) && !open(x, z, y)) return null; // (into it from where you come: too high to step on)
      BODY.y = f;
      return bodyHits(S, x, z) && !open(x, z, y) ? null : f;
    };
    const out = new Map(), i0 = Math.round((-1.5 - bx) / C + 0.5), j0 = Math.round((0 - bz) / C + 0.5); // prettier-ignore
    const flood = from => { const q = [...from]; for (const k of q) { if (out.has(k)) continue; const L = [], [i, j, y] = of(k); out.set(k, L); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (i + a < 0 || j + b < 0 || i + a >= nx || j + b >= nz) continue; const f = go(i + a, j + b, y); if (f === null) continue; const m = haul(i + a, j + b, f); L.push(m); if (!out.has(m)) q.push(m); } } }; // prettier-ignore
    // the square of the net next to where tailHaulOut puts you
    const rim = (q, x, z) => { const c = tailRimSpot(W, q, x, z), a = Math.round((c[0] - bx) / C + 0.5), b = Math.round((c[1] - bz) / C + 0.5); for (const [u, v] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const f = go(a + u, b + v, 0); if (f !== null && f > -0.1) return key(a + u, b + v, f); } return null; }; // prettier-ignore
    // (who steps into a full basin is taken by it and comes up at its edge: tailHaulOut)
    const haul = (i, j, y) => { const [x, z] = spot(i, j), q = y < TAILAQ.full - 1.2 && tailZoneAt(W, x, z); if (!q || !q.pit || q.b !== at) return key(i, j, y); return rim(q, x, z) ?? key(i, j, y); }; // prettier-ignore
    const lift = [...Q.zones].filter(z => z.float || z.raft).map(z => ({ z, y: z.float ? z.float.m.at[1] : z.raft.m.at[1] + 0.0 }));
    return { at, flood, out, go, haul, rim, home: key(i0, j0, 0), lift };
  });
  // where a body at k is after the next turn of a wheel
  const after = (s, k) => {
    const [i, j, y] = of(k), [x, z] = spot(i, j), t = st[(s + 1) % 3], q = tailZoneAt(W, x, z), l = q && st[s].lift.find(v => v.z === q), R = q && (q.float ? q.float.R : q.raft && q.raft.R); // prettier-ignore
    let h = y;
    if (l && R && x > R[0] - 0.2 && x < R[2] + 0.2 && z > R[1] - 0.2 && z < R[3] + 0.2 && Math.abs(y - l.y) < 0.12) h = t.lift.find(v => v.z === q).y + 0.02;
    else if (q && q.pit && q.b === t.at && y < TAILAQ.full - 1.2) { return t.rim(q, x, z); } // prettier-ignore
    // (what has moved into you pushes you aside)
    for (let r = 0; r < 3; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r) { const [u, v] = spot(i + a, j + b); if (tailZoneAt(W, u, v) !== q || (y < -0.6 && !q && !tailInCulvert(Q.cul, u, y, v))) continue; const f = t.go(i + a, j + b, h); if (f !== null) return t.haul(i + a, j + b, f); } // prettier-ignore
    return null;
  };
  for (const s of st) s.flood([s.home]);
  const alone = st.map(s => s.out.size);
  // anybody may turn a wheel while you are anywhere
  const lost = [], turns = st.map(() => new Map()); // prettier-ignore
  for (let more = true, n = 0; more && n < 12; n++) { more = false; for (let s = 0; s < 3; s++) for (const k of [...st[s].out.keys()]) if (!turns[s].has(k)) { const m = after(s, k); turns[s].set(k, m); if (m === null) lost.push([s, k]); else if (!st[(s + 1) % 3].out.has(m)) ((more = true), st[(s + 1) % 3].flood([m])); } } // prettier-ignore
  // and back: from where can you come home by your own feet and hands
  const wheels = Q.wheels.map(v => v.at), back = st.map(() => new Map()), good = st.map(() => new Set()), q = []; // prettier-ignore
  const atWheel = k => { const [i, j, y] = of(k), [x, z] = spot(i, j); return wheels.some(a => len2(a[0] - x, a[2] - z) < 1.2 && a[1] - y > 0.6 && a[1] - y < 1.7); }; // prettier-ignore
  for (let s = 0; s < 3; s++) for (const [k, L] of st[s].out) { for (const m of L) (back[s].get(m) || back[s].set(m, []).get(m)).push([s, k]); const m = turns[s].get(k); if (m != null && atWheel(k)) { const t = (s + 1) % 3; (back[t].get(m) || back[t].set(m, []).get(m)).push([s, k]); } } // prettier-ignore
  st.forEach((s, i) => (good[i].add(s.home), q.push([i, s.home])));
  for (const [s, k] of q) for (const [t, m] of back[s].get(k) || []) if (!good[t].has(m)) (good[t].add(m), q.push([t, m]));
  const shut = []; for (let s = 0; s < 3; s++) for (const k of st[s].out.keys()) if (!good[s].has(k)) shut.push([s, ...spot(...of(k)).map(v => +v.toFixed(1)), +of(k)[2].toFixed(2)]); // prettier-ignore
  if (shut.length) bad.push(shut.length + " spots with no way home, like " + JSON.stringify(shut.filter((v, i) => i % Math.ceil(shut.length / 5) === 0)));
  if (lost.length) bad.push(lost.length + " spots where the turn leaves you nowhere, like " + JSON.stringify([lost[0][0], ...spot(...of(lost[0][1])), of(lost[0][1])[2]]));
  // every door in every state, without the pits: walking only where the floor is not lower than a trough
  st.forEach((s, i) => {
    const seen = new Set([s.home]), l = [s.home]; // prettier-ignore
    for (const k of l) for (const m of s.out.get(k) || []) if (!seen.has(m) && of(m)[2] > -0.6 && of(m)[2] < 0.32) (seen.add(m), l.push(m));
    const cells = new Set([...seen].map(k => Math.floor(k / 256)));
    for (const r of W.plan.rooms) if (r.role !== "duct") for (const d of W.kits[r.id].doors) if (d.door.kind !== "crawl" && d.door.kind !== "duct") { const a = Math.round((d.inX - bx) / C + 0.5), b = Math.round((d.inZ - bz) / C + 0.5); let ok = false; for (let u = -2; u < 3; u++) for (let v = -2; v < 3; v++) ok ||= cells.has((b + v) * nx + a + u); if (!ok) bad.push(`water ${i}: door ${d.door.id} of ${r.kind} is not reached`); } // prettier-ignore
  });
  // what the water opens and shuts: the bottom of each pit, the low way, the gallery
  const has = (i, f) => { for (const k of st[i].out.keys()) { const [a, b, y] = of(k), [x, z] = spot(a, b); if (f(x, y, z)) return 1; } return 0; }, say = {}; // prettier-ignore
  const pits = Q.zones.filter(z => z.pit);
  for (const z of pits) say[z.b ? "settling" : "hall"] = [0, 1, 2].map(i => has(i, (x, y, w) => y < z.floor + 0.2 && x > z.x0 && x < z.x1 && w > z.z0 && w < z.z1)).join("");
  if (Q.cul) say.culvert = [0, 1, 2].map(i => has(i, (x, y, z) => tailInCulvert(Q.cul, x, y, z) && Math.abs((Q.cul.x ? x : z) - (Q.cul.a + Q.cul.b) / 2) < 0.3)).join("");
  if (pits.some(z => z.float)) say.gallery = [0, 1, 2].map(i => has(i, (x, y) => y > 2.6)).join("");
  if (pits.length) for (const z of pits) if (z.dead) bad.push("a pit without stairs");
  return { seed, rooms: W.plan.rooms.length, basins: [...new Set(Q.zones.map(z => z.b))].join(""), wheels: Q.wheels.length, spots: alone.join(), all: st.map(s => s.out.size).join(), ...say, bad }; // prettier-ignore
}
// ---- the water played, for real: your legs, their legs, the feed ----
function yardWade(seed) {
  const ok = [], bad = [], say = (what, yes, more = "") => (yes ? ok : bad).push(what + (more === "" ? "" : ` (${more})`)); // prettier-ignore
  const heard = [], sfx0 = window.sfx, noise = []; // prettier-ignore
  sfx = (n, ...a) => (heard.push(n), sfx0(n, ...a));
  const noise0 = noiseMake; noiseMake = (x, z, r, ...a) => (noise.push(r), noise0(x, z, r, ...a)); // prettier-ignore
  const run = tailRunMake(seed, { hull: "cistern", troubles: [], company: "nobody", tale: null, size: "middle" });
  tailFill(run), tailGo(run, 0), (document.getElementById("start").hidden = true), (PLAYING = UI.playing = true);
  const W = TAIL.W, Q = W.water, step = (secs, each) => { for (let i = 0; i < secs * 60; i++) { TAIL.air.left = 300; tick(1 / 60); if (each && each()) return i / 60; } return -1; }, heal = () => Object.assign(FIGHT, { hp: FIGHT.max, down: 0, mercy: 0 }); // prettier-ignore
  const put = (x, z, yaw = 0, y) => { bodyPlace(x, z, yaw, y); TAILWET.lastY = BODY.y; BODY.falling = 0; }, free = (q, x, z) => { let b = null, m = 9; for (const c of tailNavOf(W, q)) { const u = W.nav.x + ((c % W.nav.w) + 0.5) * NAV_S, v = W.nav.z + (((c / W.nav.w) | 0) + 0.5) * NAV_S, d = len2(u - x, v - z); if (d < m) ((m = d), (b = [u, v])); } return b || [x, z]; }; // prettier-ignore
  const foe = (q, x, z, calm = true) => { let f = null; tailFoeAt(q.id, "gunner", { calm, spot: [...free(q, x, z), 0], then: g => (f = g) }); step(4, () => f); if (f) (f.hp = 3); return f; }; // prettier-ignore
  // walk to (x, z) by your own legs; what came of it
  const walk = (x, z, secs, runs = false) => { const t = step(secs, () => { const d = len2(x - BODY.x, z - BODY.z); BODY.yaw = Math.atan2(z - BODY.z, x - BODY.x); KEYS.KeyW = true; KEYS.ShiftLeft = runs; return d < 0.25; }); KEYS.KeyW = KEYS.ShiftLeft = false; return t; }; // prettier-ignore
  const set = n => { Object.assign(Q, { at: n, from: n, k: 1, warn: 0 }); for (let i = 0; i < 90; i++) tailWaterFlow(0.05, W); }; // prettier-ignore
  put(-1.5, 0), step(3, () => W.navOk), step(0.3);
  const H = Q.zones.find(z => z.b === 0 && z.pit), S = Q.zones.find(z => z.b === 1), T = Q.zones.filter(z => !z.pit).sort((a, b) => Math.max(b.x1 - b.x0, b.z1 - b.z0) - Math.max(a.x1 - a.x0, a.z1 - a.z0))[0]; // prettier-ignore
  if (!H || !S || !T) return { ok: ["a smaller works, not all three basins: not played"], bad };
  const mid = z => [(z.x0 + z.x1) / 2, (z.z0 + z.z1) / 2], foot = z => { const s = z.stair, l = s.n * s.run + 0.5; return s.x ? [s.from + s.dir * l, (s.z0 + s.z1) / 2] : [(s.x0 + s.x1) / 2, s.from + s.dir * l]; }; // prettier-ignore
  // down the stairs of the dry hall and up again
  set(2), heal(), put(...H.stair.head);
  const down = walk(...foot(H), 9), hp = FIGHT.hp; // prettier-ignore
  say("down the stairs", down > 0 && BODY.y < -2.4 && hp === FIGHT.max, `${down.toFixed(1)} s, y ${BODY.y.toFixed(2)}, hp ${hp}`);
  const up = walk(...H.stair.head, 9);
  say("and up", up > 0 && BODY.y > -0.05, `${up.toFixed(1)} s, y ${BODY.y.toFixed(2)}`);
  // through the low way
  if (Q.cul) { const C = Q.cul, A = C.x ? [C.a - 0.7, C.u] : [C.u, C.a - 0.7], B = C.x ? [C.b + 0.7, C.u] : [C.u, C.b + 0.7]; put(...A, 0, TAILAQ.deep); const t = walk(...B, 14); say("through the low way", t > 0 && FIGHT.hp === FIGHT.max, `${t.toFixed(1)} s, at ${(C.x ? BODY.x : BODY.z).toFixed(1)} of ${C.b.toFixed(1)}`); } // prettier-ignore
  // a wheel, with your hand; the bell; the time you have; you are taken, and live
  const V = Q.wheels.find(v => !v.high), U = V && PLACE.uses.find(u => val(u.at) === V.at); // prettier-ignore
  heal(), set(2), put(...V.front, Math.atan2(V.at[2] - V.front[1], V.at[0] - V.front[0])), step(0.2);
  say("a wheel by hand", !!U && !!U.say());
  heard.length = 0; U.go(); // prettier-ignore
  say("it tells before", Q.warn > 2 && heard.includes("tailBell"), Q.warn.toFixed(1) + " s");
  say("kept in the save", run.done["water:" + W.n] === Q.at, "at " + Q.at);
  put(...mid(H), 0, TAILAQ.deep), heal();
  const T0 = step(20, () => FIGHT.hp < FIGHT.max || BODY.pose), y0 = H.y; // prettier-ignore
  say("a rising basin takes you", T0 > 3, `after ${T0.toFixed(1)} s, water ${(y0 - H.floor).toFixed(1)} deep, hp ${FIGHT.hp}`);
  step(4);
  say("you come up at the edge", BODY.y > -0.05 && !tailZoneAt(W, BODY.x, BODY.z) && FIGHT.hp === FIGHT.max - 1 && !BODY.pose, `y ${BODY.y.toFixed(2)} hp ${FIGHT.hp}`);
  // the tower
  if (H.float) { set(2); heal(); const F = H.float.R; put((F[0] + F[2]) / 2, (F[1] + F[3]) / 2, 0, 0.32); step(0.3); tailSluiceGo(W); step(20, () => Q.k >= 1 && Q.warn <= 0); say("the tower carries you up", Math.abs(BODY.y - 2.7) < 0.1 && FIGHT.hp === FIGHT.max, `y ${BODY.y.toFixed(2)}`); const g = K_gal(); say("onto the gallery", walk(...g, 4) > 0 && BODY.y > 2.6, `y ${BODY.y.toFixed(2)}`); } // prettier-ignore
  function K_gal() { const f = H.float, o = TAIL_OUT[f.side], q = H.room, l = { N: q.z0 + 0.5, S: q.z1 - 0.5, W: q.x0 + 0.5, E: q.x1 - 0.5 }[f.side]; void o; return f.x ? [f.u, l] : [l, f.u]; } // prettier-ignore
  // wading: slower, heard
  const e = T.x ? [[T.x0 - 0.3, mid(T)[1]], [T.x1 + 0.3, mid(T)[1]]] : [[mid(T)[0], T.z0 - 0.3], [mid(T)[0], T.z1 + 0.3]]; // prettier-ignore
  const L = Q.live; Q.live = null; // prettier-ignore
  set(1), heal(), put(...e[0]);
  const dry = walk(...e[1], 12);
  set(2), put(...e[0]), (noise.length = 0), (heard.length = 0);
  const wet = walk(...e[1], 20);
  say("wading is slower", dry > 0 && wet > dry * 1.25, `${dry.toFixed(1)} s dry, ${wet.toFixed(1)} s wet`), say("and heard", heard.filter(n => n === "tailWade").length > 2 && Math.max(0, ...noise) > 7, "as far as " + Math.max(0, ...noise));
  // somebody in it: the way goes through, they are slow too
  set(1), put(-1.5, 0);
  const f = foe(T.room, ...e[0]);
  if (f) {
    const go = () => { Object.assign(f.p, { x: e[0][0], z: e[0][1] }); f.vx = f.vz = 0; const w = navWay(f, ...e[1]); f.state = "go"; f.t = 0; return w ? step(25, () => len2(f.p.x - e[1][0], f.p.z - e[1][1]) < 0.8) : -2; }; // prettier-ignore
    const a = go(); set(2); heard.length = 0; const b = go(); // prettier-ignore
    say("they go through it", a > 0 && b > 0, `${a.toFixed(1)} s dry, ${b.toFixed(1)} s wet`), say("and are heard", heard.includes("tailWade"));
    f.off = true;
  } else bad.push("nobody came to wade");
  // one who hunts you while you stand on the bottom goes to a wheel
  { const v = Q.wheels.find(v => !v.high && v.room === H.room) || V, g = foe(v.room, ...v.front, false); set(2), heal(), put(...mid(H), 0, TAILAQ.deep), (Q.foeT = 0); if (g) { Object.assign(g, { awake: true, state: "go", hp: 9 }); const t = step(20, () => (heal(), (BODY.vx = BODY.vz = 0), Q.warn > 0)); say("they turn a wheel on you", t >= 0, t >= 0 ? t.toFixed(1) + " s" : g.state); g.off = true; } else bad.push("nobody came to the wheel"); } // prettier-ignore
  // the feed
  Q.live = L;
  if (L) {
    set(2), heal(), put(...mid(L.z)), (L.t = 0), (heard.length = 0);
    const h = foe(L.z.room, ...mid(L.z)); // prettier-ignore
    (L.t = 0), (L.was = 0), heal(), put(...mid(L.z), 0);
    if (h) Object.assign(h.p, { x: mid(L.z)[0] + 0.6, z: mid(L.z)[1] });
    const was = h && h.hp, t = step(9, () => (h && ((h.vx = h.vz = 0), (h.state = "idle")), FIGHT.hp < FIGHT.max)); // prettier-ignore
    say("the feed hums, then bites", t > 1 && heard.includes("tailLiveHum"), t.toFixed(2) + " s"), step(0.3), say("them too", h && h.hp < was, h ? `${was} to ${h.hp}` : "nobody");
    if (h) h.off = true;
    set(1), heal(), put(...mid(L.z)), step(7), say("dry, it does nothing", FIGHT.hp === FIGHT.max);
    set(2), W.power.fill(0), heal(), put(...mid(L.z)), step(7), say("without power neither", FIGHT.hp === FIGHT.max);
  } else ok.push("no feed in this one");
  return { ok, bad };
}
// ---- a built deck, seen from its doorways ----
function yardDeck([seed, hull, n, off, lampOn, only, code]) {
  const run = tailRunMake(+seed, { hull });
  if (typeof tailFill === "function") tailFill(run);
  tailGo(run, +n || 0);
  document.getElementById("start").hidden = true;
  PLAYING = UI.playing = true;
  const W = TAIL.W;
  if (off) (W.power.fill(0), tailPowerSet(W, true));
  if (code) (0, eval)(code);
  bodyPlace(-1.5, 0, 0);
  for (let i = 0; i < 90; i++) tick(1 / 30);
  if (lampOn) tailLampSet(true);
  const small = Object.assign(document.createElement("canvas"), { width: 160, height: 90 }), g = small.getContext("2d", { willReadFrequently: true }), out = [];
  for (const q of W.plan.rooms) {
    if (q.role === "duct" || (only && !only.split(",").some(k => q.kind.startsWith(k)))) continue;
    const views = W.kits[q.id].doors.map(d => {
      const x = d.x + (d.inX - d.x) * 0.45, z = d.z + (d.inZ - d.z) * 0.45, yaw = Math.atan2((q.z0 + q.z1) / 2 - z, (q.x0 + q.x1) / 2 - x);
      bodyPlace(x, z, yaw), (FIGHT.hp = FIGHT.max);
      for (let i = 0; i < 6; i++) (tick(1 / 30), bodyPlace(x, z, yaw));
      BODY.pitch = q.h > 4 ? 0.06 : -0.06;
      drawNow(), drawNow();
      g.drawImage(cv, 0, 0, 160, 90);
      // (the middle of the picture: not the marks at its edges, not your hands)
      const px = g.getImageData(16, 8, 128, 60).data, L = new Float32Array(px.length / 4);
      for (let i = 0; i < L.length; i++) L[i] = px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11;
      L.sort();
      return { door: d.door.id, b: +(L.findIndex(v => v >= 28) < 0 ? 1 : L.findIndex(v => v >= 28) / L.length).toFixed(2), p: Math.round(L[Math.floor(L.length * 0.8)]), url: cv.toDataURL("image/jpeg", 0.85) };
    });
    views.forEach((v, i) => i && (v.url = null));
    out.push({ id: q.id, kind: q.kind, role: q.role, air: q.air, views });
  }
  return { ship: run.ship, tale: run.tale, troubles: run.troubles, rooms: out, lamps: PLACE.rooms.reduce((a, r) => a + r.lamps.length, 0), shadows: DRAW.lamps.filter(l => l.map >= 0).length, boxes: PLACE.rooms.reduce((a, r) => a + r.list.length, 0) };
}
async function yardDecks(p, b) {
  const [seed, hull, n] = deck.split(","),
    R = await p.evaluate(yardDeck, [seed, hull, n, off, lampOn, only, code]);
  console.log(`${hull} ${seed} ${R.ship}, ${R.tale}, ${R.troubles}: lamps ${R.lamps} (shadows ${R.shadows}), boxes ${R.boxes}`);
  let dark = 0, all = 0;
  for (const q of R.rooms) {
    const bad = q.views.filter(v => v.b > 0.6 || v.p < 45);
    (dark += bad.length), (all += q.views.length);
    console.log(`  ${q.role.padEnd(6)} ${q.kind.padEnd(14)} ${q.views.map(v => `${v.b}/${v.p}`).join("  ")}${bad.length ? "   DARK" : ""}`);
  }
  console.log(`  dark from ${dark} of ${all} doorways`);
  const url = await p.evaluate(async ([rooms, cols, w, h]) => {
    const c = document.createElement("canvas"), g = c.getContext("2d");
    (c.width = w * cols), (c.height = h * Math.ceil(rooms.length / cols));
    g.font = "bold 13px monospace";
    for (let i = 0; i < rooms.length; i++) {
      const im = new Image(), v = rooms[i].views[0], x = (i % cols) * w, y = Math.floor(i / cols) * h;
      if (!v) continue;
      (im.src = v.url), await im.decode(), g.drawImage(im, x, y, w, h);
      (g.fillStyle = "#0a0"), g.fillText(`${rooms[i].role} ${rooms[i].kind} ${v.b}/${v.p}`, x + 5, y + 14);
    }
    return c.toDataURL("image/jpeg", 0.88);
  }, [R.rooms, cols, ...size]);
  require("fs").writeFileSync(out, Buffer.from(url.split(",")[1], "base64"));
  await b.close();
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
  p.on("pageerror", e => console.log("ERR", e.message));
  p.on("console", m => ["error", "warning"].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && console.log(m.text().slice(0, 600)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  await p.evaluate(yardSetup);
  if (pair) await p.evaluate(l => (([window.yardMate, window.yardHull] = l), 0), pair.split(","));
  if (water) await p.evaluate(n => void (window.yardWater = n), +water);
  if (process.env.YARD_PRE) await p.addScriptTag({ path: process.env.YARD_PRE });
  if (wade) {
    let bad = 0;
    for (const s of wade.split(",").map(Number)) { const r = await p.evaluate(yardWade, s).catch(e => ({ ok: [], bad: [e.message.slice(0, 700)] })); (bad += r.bad.length), console.log(`${s}: ${r.bad.length ? "BAD: " + r.bad.join("; ") + "\n   " : ""}ok: ${r.ok.join("; ")}`); await p.reload(), await p.evaluate(yardSetup); } // prettier-ignore
    console.log(bad ? bad + " FAULTS" : "the water works"), (process.exitCode = bad ? 1 : 0);
    return void (await b.close());
  }
  if (proof) {
    const [a, z] = proof.split("-").map(Number), seeds = z ? Array.from({ length: z - a + 1 }, (_, i) => a + i) : proof.split(",").map(Number); // prettier-ignore
    let bad = 0;
    for (const s of seeds) { const r = await p.evaluate(yardProof, [s, +(out || 0)]).catch(e => ({ seed: s, bad: [e.message.slice(0, 600)] })); (bad += r.bad.length), console.log(JSON.stringify(r)); } // prettier-ignore
    console.log(bad ? bad + " FAULTS" : "nobody can be shut in"), (process.exitCode = bad ? 1 : 0);
    return void (await b.close());
  }
  if (deck) return void (await yardDecks(p, b));
  let todo = kinds;
  if (list) todo = (await p.evaluate(h => Object.values(TAIL.rooms).filter(r => r.hulls.includes(h)).map(r => r.id), list)).concat(kinds);
  const pics = [];
  for (const k of todo) {
    const [kind, seed = "1", w, d] = k.split(":");
    const got = await p.evaluate(
      ([kind, seed, w, d, views, code, cam]) => {
        const pics = [];
        try {
          document.getElementById("start").hidden = true;
          if (kind.startsWith("@")) placeOpen(kind.slice(1)); // (a whole place)
          else (addPlace("yard", () => yardPlace(kind, seed, w, d)), placeOpen("yard"));
          if (PLACE.ready) PLACE.ready();
          const K = PLACE.yard;
          if (typeof stealthOpen === "function") STEAM.all = (PLACE.steams || []).map(s => Object.assign(s, { thick: 1, life: Infinity, seed: s.at[0], lit: [] }));
          if (PLACE.tick) for (let i = 0; i < 6; i++) PLACE.tick(1 / 30);
          if (code) (0, eval)(code);
          const at = [];
          if (cam) for (const c of cam.split(";")) at.push(c.split(",").map(Number));
          else {
            const mx = K.w / 2, mz = K.d / 2, S = K.doors.map(o => [o.inX, o.inZ]), f = [[0.5, 0.5], [K.w - 0.5, 0.5], [0.5, K.d - 0.5], [K.w - 0.5, K.d - 0.5]].sort((a, b) => Math.hypot(b[0] - S[0][0], b[1] - S[0][1]) - Math.hypot(a[0] - S[0][0], a[1] - S[0][1]));
            for (const [x, z] of [S[0], ...f].slice(0, views)) at.push([x, z, (Math.atan2(mz - z, mx - x) * 180) / Math.PI, K.h > 4 ? 6 : -5]);
          }
          for (const v of at) {
            bodyPlace(v[0], v[1], (v[2] * Math.PI) / 180);
            BODY.pitch = ((v[3] || 0) * Math.PI) / 180;
            BODY.low = v[4] || 0;
            const c = bodyCam(1);
            useLook(c);
            drawFrame(c, 0);
            pics.push(cv.toDataURL("image/png"));
          }
          return { pics, say: `${kind}:${seed} ${K ? K.w + "x" + K.d + "x" + K.h : ""} boxes ${PLACE.rooms.reduce((a, r) => a + r.list.length, 0)} lamps ${PLACE.rooms.reduce((a, r) => a + r.lamps.length, 0)} movers ${PLACE.movers.length} uses ${PLACE.uses.length + (K ? K.uses.length : 0)} homeless ${K ? K.room.put.filter(q => !q.spot).map(q => q.id) : ""}` };
        } catch (e) {
          return { pics, say: "FAULT " + kind + ": " + e.message + "\n" + (e.stack || "").split("\n").slice(1, 5).join("\n") };
        }
      },
      [kind, seed, +w || 0, +d || 0, views, code, cam],
    );
    console.log(got.say);
    pics.push(...got.pics);
  }
  // one sheet
  if (pics.length) {
    const sheet = await p.evaluate(
      async ([pics, cols, w, h]) => {
        const c = document.createElement("canvas"), rows = Math.ceil(pics.length / cols);
        c.width = w * cols, c.height = h * rows;
        const g = c.getContext("2d");
        for (let i = 0; i < pics.length; i++) { const im = new Image(); im.src = pics[i]; await im.decode(); g.drawImage(im, (i % cols) * w, Math.floor(i / cols) * h, w, h); }
        return c.toDataURL("image/png");
      },
      [pics, Math.min(cols, pics.length), ...size],
    );
    require("fs").writeFileSync(out, Buffer.from(sheet.split(",")[1], "base64"));
  }
  await b.close();
})();

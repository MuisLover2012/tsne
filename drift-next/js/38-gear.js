// ===== gear: what you carry. Things you pick up, look at, pocket, put down, throw, wear and use. The things themselves: content/things.js =====
// A thing in THINGS: { name, say, kind, worth, make(m), grip, use, slot, looks, big } (NOTES-3.md, "Gear"). It is built standing on y = 0.
// What is yours is one fact of the ledger, so it is saved with everything else: gearData().
const THINGS = {};
const addThing = (id, d) => (THINGS[id] = Object.assign(d, { id }));
const GEAR = { hand: null, laid: [], fly: [], place: null, rows: {}, near: 0, turn: [0, 0], duck: 0, warm: 0, spot: null, model: {}, wear: "", sip: 0, fall: [] };
// yours: have [{ id, n, hot }], worn { slot: id }, got { place: [keys] } taken from where they first lay, lay { place: [[id, x, y, z, yaw, owner, hot]] } what you left
const gearData = () => (LEDGER.facts.gear ||= { have: [], worn: {}, got: {}, lay: {}, debt: {}, hand: null, clock: 0 });
const thingName = id => THINGS[id].name.toLowerCase();
const gearCount = n => (n === 1 ? "1 cell" : n + " cells");

// ---------- what others call ----------
// a thing (or n) into your pockets. o: { hot: stolen from whom, quiet }
function gearGive(id, n = 1, o = {}) {
  if (!THINGS[id]) return console.warn("no such thing: " + id);
  const D = gearData(),
    hot = o.hot || "",
    r = D.have.find(q => q.id === id && (q.hot || "") === hot);
  r ? (r.n += n) : D.have.push({ id, n, hot });
  if (!o.quiet && typeof uiFound === "function") uiFound(THINGS[id].name, THINGS[id].make, n, "Yours now");
}
// how many of it you have: pockets and bag, in your hand, on you
function gearHas(id) {
  const D = gearData();
  return D.have.reduce((n, r) => n + (r.id === id ? r.n : 0), 0) + (D.hand && D.hand.id === id ? 1 : 0) + (Object.values(D.worn).includes(id) ? 1 : 0);
}
// n of it are gone; false when you have too few (then nothing is taken). From the pockets first, then your hand, then off your body
function gearTake(id, n = 1) {
  if (gearHas(id) < n) return false;
  for (; n > 0; n--) if (!gearOut(id)) gearHeld() === id ? gearDrop() : gearWearOff(id);
  return true;
}
// one of it out of your pockets: gives its row ({ id, hot }), or null
function gearOut(id, hot) {
  const D = gearData(),
    r = D.have.find(q => q.id === id && (hot === undefined || (q.hot || "") === hot));
  if (!r) return null;
  if (!--r.n) D.have.splice(D.have.indexOf(r), 1);
  return { id, hot: r.hot || "" };
}
const gearOn = slot => gearData().worn[slot] || "";
const gearHeld = () => (gearData().hand || { id: "" }).id;
const gearHot = id => gearData().have.some(r => r.id === id && r.hot) || !!(gearHeld() === id && gearData().hand.hot);
// do you pass for one? The coat does it from afar; close: the cap as well
function gearLooks(who, close) {
  const is = slot => (THINGS[gearOn(slot)] || {}).looks === who;
  return is("body") && (!close || is("head"));
}

// ---------- boxes: what a look or a falling thing meets, on everything that is drawn (also what you walk through) ----------
const GRAY = { t: 0, n: [0, 0, 0], box: null, m: null };
// one box, in its own axes when it is turned; t0: how near something was already
function gearBox(b, o, d, most) {
  if (!b.lo) boxTurn(b);
  let t0 = 0,
    t1 = most,
    ax = -1;
  for (let i = 0; i < 3; i++) {
    const k = 1 / (Math.abs(d[i]) < 1e-7 ? 1e-7 : d[i]),
      p = (b.lo[i] - o[i]) * k,
      q = (b.hi[i] - o[i]) * k,
      a = Math.min(p, q);
    if (a > t0) ((t0 = a), (ax = i));
    t1 = Math.min(t1, Math.max(p, q));
    if (t0 >= t1) return -1;
  }
  if (!b.quat) return (vecTo(GRAY.n, [0, 0, 0]), ax >= 0 && (GRAY.n[ax] = -Math.sign(d[ax])), t0);
  const back = [-b.quat[0], -b.quat[1], -b.quat[2], b.quat[3]],
    mid = b.a.map((v, i) => (v + b.b[i]) / 2),
    O = quatPut(back, o.map((v, i) => v - mid[i])),
    D = quatPut(back, d);
  t0 = 0;
  t1 = most;
  ax = -1;
  for (let i = 0; i < 3; i++) {
    const h = (b.b[i] - b.a[i]) / 2,
      k = 1 / (Math.abs(D[i]) < 1e-7 ? 1e-7 : D[i]),
      p = (-h - O[i]) * k,
      q = (h - O[i]) * k,
      a = Math.min(p, q);
    if (a > t0) ((t0 = a), (ax = i));
    t1 = Math.min(t1, Math.max(p, q));
    if (t0 >= t1) return -1;
  }
  const n = [0, 0, 0];
  if (ax >= 0) n[ax] = -Math.sign(D[ax]);
  vecTo(GRAY.n, quatPut(b.quat, n));
  return t0;
}
// the boxes of the rooms round a point, gathered once and used until you are somewhere else: a look for a spot asks some thirty rays
const GEAR_NEAR = { place: null, at: [0, 0, 0], r: 0, n: -1, list: [] };
function gearNear(o, max) {
  const N = GEAR_NEAR;
  let n = 0;
  for (const r of PLACE.rooms) n += r.list.length;
  if (N.place === PLACE && N.n === n && Math.max(Math.abs(o[0] - N.at[0]), Math.abs(o[1] - N.at[1]), Math.abs(o[2] - N.at[2])) + max <= N.r) return N.list;
  if (max > 8) return null; // (a long way: room by room)
  Object.assign(N, { place: PLACE, at: [...o], r: Math.max(max, 2.7) + 0.7, n, list: [] });
  const R = N.r;
  for (const r of PLACE.rooms) {
    const b = r.bounds;
    if (o[0] < b[0] - R || o[0] > b[2] + R || o[2] < b[1] - R || o[2] > b[3] + R || (b.length > 5 && (o[1] < b[4] - R || o[1] > b[5] + R))) continue;
    for (const q of r.list) {
      if (!q.lo && q.turn) boxTurn(q);
      const lo = q.lo || q.a,
        hi = q.hi || q.b;
      if (lo[0] > o[0] + R || hi[0] < o[0] - R || lo[2] > o[2] + R || hi[2] < o[2] - R || lo[1] > o[1] + R || hi[1] < o[1] - R) continue;
      if (!gearThin(q)) N.list.push(q);
    }
  }
  return N.list;
}
// too small to carry or stop anything, or glass
const gearThin = b => b.kind === "glass" || (b.b[0] - b.a[0]) * (b.b[1] - b.a[1]) + (b.b[2] - b.a[2]) < 0.004;
// the first thing a ray from o along d meets: { t, n, box, m }, or null. skip: a mover to look through
function gearRay(o, d, max, skip) {
  let best = max,
    hit = null;
  const take = (b, m, O, turn) => {
    const t = gearBox(b, O, turn || d, best);
    if (t < 0) return;
    best = t;
    hit = { t, n: [...GRAY.n], box: b, m };
  };
  // (where the ray goes: from lo to hi)
  const x0 = Math.min(o[0], o[0] + d[0] * max),
    x1 = Math.max(o[0], o[0] + d[0] * max),
    y0 = Math.min(o[1], o[1] + d[1] * max),
    y1 = Math.max(o[1], o[1] + d[1] * max),
    z0 = Math.min(o[2], o[2] + d[2] * max),
    z1 = Math.max(o[2], o[2] + d[2] * max),
    all = q => {
      const lo = q.lo || q.a,
        hi = q.hi || q.b;
      if (lo[0] <= x1 && hi[0] >= x0 && lo[2] <= z1 && hi[2] >= z0 && lo[1] <= y1 && hi[1] >= y0) take(q, null, o);
    },
    near = gearNear(o, max);
  if (near) for (let i = 0; i < near.length; i++) all(near[i]);
  else for (const r of PLACE.rooms) {
    const b = r.bounds;
    if (o[0] < b[0] - max || o[0] > b[2] + max || o[2] < b[1] - max || o[2] > b[3] + max || (b.length > 5 && (o[1] < b[4] - max || o[1] > b[5] + max))) continue;
    for (const q of r.list) {
      if (!q.lo && q.turn) boxTurn(q);
      if (!gearThin(q)) all(q);
    }
  }
  for (const m of PLACE.movers) {
    if (m === skip || m.eye || m.hidden || m.self || m.fx || (m.person && !m.name.startsWith("thing:"))) continue;
    if (!m.mat) {
      if (Math.abs(m.at[0] - o[0]) > max + 3 || Math.abs(m.at[2] - o[2]) > max + 3) continue;
      const O = [o[0] - m.at[0], o[1] - m.at[1], o[2] - m.at[2]];
      for (const b of m.list) if (!gearThin(b)) take(b, m, O);
      continue;
    }
    const M = m.mat;
    if (Math.abs(M[12] - o[0]) > max + 1.5 || Math.abs(M[14] - o[2]) > max + 1.5) continue;
    const w = [o[0] - M[12], o[1] - M[13], o[2] - M[14]],
      own = v => [0, 4, 8].map(i => M[i] * v[0] + M[i + 1] * v[1] + M[i + 2] * v[2]),
      O = own(w),
      D = own(d);
    for (const b of m.list) {
      const was = hit;
      if (!gearThin(b)) take(b, m, O, D);
      if (hit !== was) hit.n = [0, 1, 2].map(i => M[i] * hit.n[0] + M[4 + i] * hit.n[1] + M[8 + i] * hit.n[2]);
    }
  }
  return hit;
}
const GEAR_DOWN = [0, -1, 0];
// how big a thing is: { w, d: half its width and depth, h }
function gearSize(id) {
  const T = THINGS[id];
  if (T.size) return T.size;
  const m = new Boxes();
  T.make(m);
  const S = { w: 0, d: 0, h: 0 };
  for (const b of m.list) {
    boxTurn(b);
    S.w = Math.max(S.w, -b.lo[0], b.hi[0]);
    S.d = Math.max(S.d, -b.lo[2], b.hi[2]);
    S.h = Math.max(S.h, b.hi[1]);
  }
  return (T.size = S);
}
// can the thing stand with its middle at `at` (a surface there)? It is moved in from an edge. Gives where it rests, or null
function gearFits(id, at, yaw, skip) {
  const S = gearSize(id),
    c = Math.cos(yaw),
    q = Math.sin(yaw),
    p = [...at],
    up = Math.max(0.12, S.h);
  for (let n = 0; n < 7; n++) {
    let dx = 0,
      dz = 0,
      bad = 0;
    for (const [a, b] of [[-0.92, -0.92], [0.92, -0.92], [-0.92, 0.92], [0.92, 0.92], [0, 0]]) {
      const x = c * a * S.w - q * b * S.d, // (its x lies along yaw, its z to the right of that)
        z = q * a * S.w + c * b * S.d,
        hit = gearRay([p[0] + x, p[1] + up, p[2] + z], GEAR_DOWN, up + 0.02, skip);
      if (hit && Math.abs(hit.t - up) < 0.012) continue;
      bad++;
      dx -= Math.sign(x) * (a ? 1 : 0);
      dz -= Math.sign(z) * (a ? 1 : 0);
    }
    if (!bad) return p;
    if (!dx && !dz) return null;
    p[0] += Math.sign(dx) * 0.025;
    p[2] += Math.sign(dz) * 0.025;
  }
  return null;
}
// where what you hold can be put down: the spot you look at, or what is under it
function gearSpot(id, cam = USE_CAM) {
  const cp = Math.cos(cam.pitch),
    d = [Math.cos(cam.yaw) * cp, Math.sin(cam.pitch), Math.sin(cam.yaw) * cp],
    hit = gearRay(cam.eye, d, 2.7),
    S = gearSize(id);
  if (!hit || (hit.m && hit.m.want !== undefined)) return null;
  let p = vec.add(cam.eye, d, hit.t);
  if (hit.n[1] < 0.95) {
    if (hit.n[1] < -0.3) return null;
    p = vec.add(p, hit.n, S.w + 0.02);
    const low = gearRay([p[0], p[1] + 0.05, p[2]], GEAR_DOWN, 1.7);
    if (!low || low.n[1] < 0.95) return null;
    p[1] += 0.05 - low.t;
  }
  let far = len2(p[0] - cam.eye[0], p[2] - cam.eye[2]);
  if (far > 1.05 && far < 2.2 && p[1] - BODY.y < 0.3) {
    // (on the deck, a little further than you can reach: right before you)
    p = [cam.eye[0] + ((p[0] - cam.eye[0]) / far) * 1, p[1] + 0.3, cam.eye[2] + ((p[2] - cam.eye[2]) / far) * 1];
    const low = gearRay(p, GEAR_DOWN, 0.6);
    if (!low || low.n[1] < 0.95) return null;
    p[1] -= low.t;
    far = 1;
  }
  if (far > 1.15 || far < 0.2 || cam.eye[1] - p[1] < 0.12) return null;
  const room = roomAt(p[0], p[1] + 0.1, p[2]);
  if (!room || /^(car|lift|shaft)/.test(room.name)) return null; // (what stands in a lift would stay behind)
  return gearFits(id, p, gearLieYaw(id, cam.yaw));
}
// a tool lies across you as your hand lays it down; the rest faces as you do
const gearLieYaw = (id, yaw) => (gearGrip(id)[0] === "rod" ? yaw - Math.PI / 2 : yaw);

// ---------- things that lie in a place ----------
// the mover of a thing out in the world
function gearMake(id) {
  const m = new Mover("gear:" + id, PLACE.rooms[0], [0, 0, 0]);
  THINGS[id].make(m);
  for (const b of m.list) b.solid = false;
  m.solo = true; // (a call of its own: so nothing else is packed again when it comes and goes)
  m.mat = new Float32Array(16);
  m.mat[15] = 1;
  return m;
}
// put mover m at p with x along `yaw`; tilt: turned over by so much (as it tumbles)
function gearSet(m, p, yaw, tilt = 0) {
  const c = Math.cos(yaw),
    q = Math.sin(yaw),
    a = Math.cos(tilt),
    b = Math.sin(tilt);
  m.mat.set([c * a, b, q * a, 0, -c * b, a, -q * b, 0, -q, 0, c, 0, p[0], p[1], p[2], 1]);
  for (let i = 0; i < 3; i++) m.at[i] = p[i];
  m.room = roomAt(p[0], p[1] + 0.05, p[2]) || m.room;
}
// what lies in a place from the start: rows [id, x, y, z, yaw, owner]; `y` a little over what it lies on
function gearLay(place, rows) {
  (GEAR.rows[place] ||= []).push(...rows);
  if (GEAR.place && GEAR.place.id === place) GEAR.place = null;
}
// a thing comes to lie at `at` now, and is remembered there
function gearLeave(id, at, yaw = 0, owner = "", hot = "") {
  const row = [id, ...at.map(v => +v.toFixed(3)), +yaw.toFixed(2), owner, hot];
  (gearData().lay[PLACE.id] ||= []).push(row);
  return gearLie(row, "");
}
// a ware for sale says nothing while its keeper leads you down to your gun
const wareRests = L => !!L.ware && !!fact("tamo.won") && !fact("tamo.up");
// one row, as a thing you can take
function gearLie(row, key) {
  const [id, x, y, z, yaw = 0, owner = "", hot = ""] = row;
  if (!THINGS[id]) return console.warn("no such thing: " + id);
  const L = { id, key, row, owner, hot, yaw, at: [x, y, z], m: gearMake(id), T: THINGS[id] };
  gearSet(L.m, L.at, yaw);
  if (key) {
    // it settles on what is under it
    const low = gearRay([x, y + 0.05, z], GEAR_DOWN, 1.4, L.m);
    if (low) L.at[1] = y + 0.05 - low.t;
    gearSet(L.m, L.at, yaw);
  }
  PLACE.movers.push(L.m);
  GEAR.laid.push(L);
  const S = gearSize(id),
    mid = v3(),
    use = {
      gear: L,
      name: L.T.name,
      at: () => ((mid[0] = L.at[0]), (mid[1] = L.at[1] + S.h * 0.6), (mid[2] = L.at[2]), mid),
      near: 2.15,
      say: () => (GEAR.hand || L.flying || wareRests(L) ? "" : L.ware ? "Ask the price" : owner ? "Steal it" : L.T.big ? "Lift it" : "Take it"),
      say2: () => (GEAR.hand || L.flying || L.T.big || wareRests(L) ? "" : L.ware ? "Slip it in your pocket" : owner ? "" : "Pocket it"),
      go: () => (L.ware ? shopAsk(L) : gearGrab(L)),
      go2: () => gearGrab(L, true),
    };
  use.touch = () => (L.ware ? null : gearReach(L));
  use.touch2 = () => gearReach(L);
  L.use = use;
  PLACE.uses.push(use);
  return L;
}
// it no longer lies there
function gearAway(L) {
  const drop = (list, v) => list.includes(v) && list.splice(list.indexOf(v), 1),
    D = gearData();
  drop(PLACE.movers, L.m);
  drop(GEAR.laid, L);
  drop(PLACE.uses, L.use);
  if (USE === L.use) USE = null;
  if (L.key) (D.got[PLACE.id] ||= []).push(L.key);
  else drop(D.lay[PLACE.id] || [], L.row);
  GEAR.fall.push(0.02); // (what stood on it comes down)
}
// the things of a place that is still being made (17), one at a time: gearOpen finds them lying there. PLACE.gear: { data, laid }
function* gearSteps() {
  const P = PLACE,
    D = gearData(),
    got = D.got[P.id] || [],
    laid = [],
    rows = (GEAR.rows[P.id] || []).map((r, i) => [r, r[0] + "@" + i]);
  for (const r of P.rooms) (r.loose || []).forEach((q, i) => rows.push([q, `${q[0]}@${r.name}:${i}`]));
  for (const [row, key] of rows) {
    if (got.includes(key)) continue;
    const mine = GEAR.laid;
    GEAR.laid = laid;
    try {
      const L = gearLie(row, key);
      if (L) P.uses.splice(P.uses.indexOf(L.use), 1); // (to be used only once you are there: gearOpen)
    } finally {
      GEAR.laid = mine;
    }
    yield;
  }
  if (typeof shopSteps === "function") yield* shopSteps(laid); // (and the wares on its counters)
  P.gear = { data: D, laid, got: got.length };
}
// a place is new (or the save was loaded): lay out what belongs there
function gearOpen() {
  const D = gearData(),
    id = PLACE.id;
  for (const L of GEAR.laid) if (PLACE.movers.includes(L.m)) (PLACE.movers.splice(PLACE.movers.indexOf(L.m), 1), PLACE.uses.splice(PLACE.uses.indexOf(L.use), 1));
  Object.assign(GEAR, { place: PLACE, data: D, laid: [], fly: [], spot: null });
  const G = PLACE.gear;
  PLACE.gear = null;
  if (G && G.data === D && G.got === (D.got[id] || []).length) GEAR.laid = G.laid;
  else {
    if (G) for (const L of G.laid) PLACE.movers.splice(PLACE.movers.indexOf(L.m), 1);
    const all = gearSteps();
    GEAR.laid = [];
    for (const _ of all);
    GEAR.laid = PLACE.gear.laid;
    PLACE.gear = null;
  }
  for (const L of GEAR.laid) PLACE.uses.push(L.use);
  for (const r of D.lay[id] || []) {
    // (saved while it was in the air: it comes down now)
    const L = gearLie(r, "");
    if (L && !gearRay([r[1], r[2] + 0.05, r[3]], GEAR_DOWN, 0.09, L.m)) gearFling(L, [...L.at], [0, 0, 0]);
  }
  if (typeof shopsOpen === "function") shopsOpen();
}
// what stood on a thing that was taken comes down
function gearSettle() {
  for (const L of GEAR.laid) {
    if (L.flying) continue;
    const low = gearRay([L.at[0], L.at[1] + 0.03, L.at[2]], GEAR_DOWN, 2.5, L.m);
    if (low && low.t > 0.045) gearFling(L, [...L.at], [0, 0, 0]);
  }
}

// the small loose models of a room become things you can take: GEAR_LOOSE[model] = (o) => the thing's id, or null to leave it as it is.
// o.fixed: leave this one. They get their place in `room.loose` while the room is built, and are laid out when you come in
const GEAR_LOOSE = {};
{
  const put = modelAt,
    YAW = { N: 0, S: Math.PI, W: -Math.PI / 2, E: Math.PI / 2 };
  modelAt = (room, name, x, y, z, side = "N", o = {}) => {
    const like = GEAR_LOOSE[name],
      rows = like && room instanceof Room && !o.fixed && like(o, y);
    if (!rows) return put(room, name, x, y, z, side, o);
    const [c, q] = [Math.round(Math.cos(YAW[side])), Math.round(Math.sin(YAW[side]))];
    if (name === "shelf") put(room, name, x, y, z, side, { ...o, things: "empty" });
    // (each: its id, and where its middle is before the model's own back: u along it, v out from the wall)
    for (const [id, u, v, turn = 0] of rows) (room.loose ||= []).push([id, x + c * u - q * v, y + 0.01, z + q * u + c * v, YAW[side] + turn + (o.yaw || 0)]);
  };
}

// ---------- in your hand ----------
const gearGrip = id => THINGS[id].grip || ["side", 0.035];
const gearSide = () => (typeof FIGHT !== "undefined" && FIGHT.on ? -1 : 1); // (with a gun out, the other hand)
const WRAPS = new Map();
// how the fingers lie round something r thick: each part closes until it touches
function gearWrap(r) {
  const key = Math.round(r * 500);
  if (WRAPS.has(key)) return WRAPS.get(key);
  const T = ARM.thick / 2,
    cx = 0.066 + r * 0.25,
    cy = -(0.0216 + r),
    off = (x, y, a, l) => {
      const dx = Math.cos(a),
        dy = -Math.sin(a),
        t = clamp((cx - x) * dx + (cy - y) * dy, 0, l);
      return len2(x + dx * t - cx, y + dy * t - cy) - r - T;
    },
    curl = FINGERS.map(([, , l1, l2]) => {
      const x = ARM.palm - 0.004;
      let a = 1.55,
        b = 1.6;
      while (a > 0.05 && off(x, 0.001, a, l1) < 0) a -= 0.03;
      const X = x + Math.cos(a) * l1,
        Y = 0.001 - Math.sin(a) * l1;
      while (b > 0.05 && off(X, Y, a + b, l2) < 0) b -= 0.03;
      return [a, b];
    }),
    out = { curl, thumb: [clamp(0.15 + r * 5, 0.2, 0.55), clamp(1.15 - r * 16, 0.35, 0.95)], hold: [cx, cy, 0] };
  WRAPS.set(key, out);
  return out;
}
// how a thing sits in a hand: its three axes and the point g of it that is at `hold`, in the hand's own axes
function gearSit(id, s) {
  const G = gearGrip(id),
    S = gearSize(id);
  if (G[0] === "rod") {
    const w = gearWrap(G[1]);
    return { x: [0, 0, -s], y: [0, 1, 0], z: [s, 0, 0], g: [G[2] || 0, G[1], 0], hold: w.hold, curl: w.curl, thumb: w.thumb };
  }
  if (G[0] === "palm") return { x: [1, 0, 0], y: [0, -1, 0], z: [0, 0, -1], g: [0, 0, 0], hold: [0.078, -0.0216, 0], curl: [[0.12, 0.16], [0.08, 0.14], [0.1, 0.16], [0.18, 0.2]], thumb: [0.95, 0.1] }; // prettier-ignore
  const w = gearWrap(G[1]);
  return { x: [1, 0, 0], y: [0, 0, -s], z: [0, s, 0], g: [0, G[2] ?? Math.max(0.045, S.h * 0.45), 0], hold: w.hold, curl: w.curl, thumb: w.thumb };
}
// the frame of a thing from the frame of the hand that holds it, and the other way round; both written into `o`
function gearFrame(o, f, S) {
  const ax = v => [0, 1, 2].map(i => f.x[i] * v[0] + f.y[i] * v[1] + f.z[i] * v[2]),
    x = ax(S.x),
    y = ax(S.y),
    z = ax(S.z),
    h = ax(S.hold);
  for (let i = 0; i < 3; i++) o.p[i] = f.p[i] + h[i] - x[i] * S.g[0] - y[i] * S.g[1] - z[i] * S.g[2];
  return (vecTo(o.x, x), vecTo(o.y, y), vecTo(o.z, z), o);
}
function gearHandFor(o, F, S) {
  const own = i => [0, 1, 2].map(k => F.x[k] * S.x[i] + F.y[k] * S.y[i] + F.z[k] * S.z[i]),
    x = own(0),
    y = own(1),
    z = own(2);
  for (let i = 0; i < 3; i++)
    o.p[i] = F.p[i] + F.x[i] * S.g[0] + F.y[i] * S.g[1] + F.z[i] * S.g[2] - x[i] * S.hold[0] - y[i] * S.hold[1] - z[i] * S.hold[2];
  return (vecTo(o.x, x), vecTo(o.y, y), vecTo(o.z, z), o);
}
// a frame that stands upright at p, x along yaw
const gearStand = (p, yaw) => ({ p: [...p], x: [Math.cos(yaw), 0, Math.sin(yaw)], y: [0, 1, 0], z: [-Math.sin(yaw), 0, Math.cos(yaw)] });
// where your hand goes to take a thing that lies there: as it will hold it
function gearReach(L) {
  const s = gearSide(),
    S = gearSize(L.id),
    grip = gearGrip(L.id)[0],
    low = L.at[1] - BODY.y < 0.72,
    out = { lean: true, hold: 0.1, time: 0.4, d: low ? 0.4 : 0.6, s, look: [L.at[0], L.at[1] + S.h / 2, L.at[2]], lookFor: 0.9, within: 0.25 };
  if (low) GEAR.duck = 1.7;
  const n = [0, 1, 0],
    top = [L.at[0], L.at[1] + S.h, L.at[2]];
  if (grip === "palm" || grip === "both") return { ...out, at: top, n, form: "take" };
  // round it, from the side (a bottle), or over it (a tool): the way it will sit in your hand
  const F = gearStand(L.at, gearLieYaw(L.id, Math.atan2(L.at[2] - BODY.z, L.at[0] - BODY.x))),
    W = gearSit(L.id, s),
    f = gearHandFor(frameKept(), F, W);
  return { ...out, at: [L.at[0], L.at[1] + W.g[1], L.at[2]], n, form: "take", pose: { f, curl: W.curl.map(c => [...c]), thumb: [...W.thumb, 0], at: L.at, n: [0, 0.6, 0] } };
}
// your hand has it. pocket: straight away with it
function gearGrab(L, pocket) {
  if (!GEAR.laid.includes(L)) return;
  let hot = L.hot;
  if (L.owner) {
    if (!gearSteal(L)) return;
    hot = L.owner;
  }
  const F = gearFrameOf(L.m);
  gearAway(L);
  sfx("pickup", null, 0.6);
  gearHold(L.id, hot, F);
  if (pocket) GEAR.hand.then = "pocket";
}
const gearFrameOf = m => ({ p: [m.mat[12], m.mat[13], m.mat[14]], x: [...m.mat.slice(0, 3)], y: [...m.mat.slice(4, 7)], z: [...m.mat.slice(8, 11)] });
// something is in your hand from now on; F: where it was, so that it comes along from there
function gearHold(id, hot = "", F = null) {
  if (GEAR.hand) gearPocket(true);
  if (ACT) ((ACT = null), (INPUT.to = null));
  const s = gearSide(),
    big = !!THINGS[id].big;
  let m = GEAR.model[id];
  if (!m) {
    m = GEAR.model[id] = new Mover("gear-" + id + ":hand", PLACE.rooms[0], [0, -9, 0]);
    THINGS[id].make(m);
    Object.assign(m, { eye: true, mat: matMove(0, -9, 0) });
  }
  const pose = () => ({ f: frameKept(), curl: [[0, 0], [0, 0], [0, 0], [0, 0]], thumb: [0, 0, 0], at: [0, 0, 0], n: [0, 0, 0] }); // prettier-ignore
  GEAR.hand = { id, hot, s, big, m, t: 0, k: 0, stage: "carry", from: F, F: frameKept(), to: null, goals: { [s]: { pose: pose() }, ...(big ? { [-s]: { pose: pose() } } : {}) } };
  gearData().hand = { id, hot };
  gearData().holds = (gearData().holds || 0) + 1;
  m.hidden = false;
  GEAR.turn = [0, 0];
}
// your hand is empty again
function gearFree() {
  const h = GEAR.hand;
  if (!h) return;
  h.m.hidden = true;
  GEAR.hand = null;
  gearData().hand = null;
  GEAR.near = 0;
  for (const s in h.goals) if (HANDS.arms[s] && HANDS.arms[s].goal === h.goals[s]) handFree(+s, 0.3);
}
const gearDrop = () => gearFree();
// from your hand into your coat
function gearPocket(now) {
  const h = GEAR.hand;
  if (!h) return;
  const slung = !!THINGS[h.id].arm; // (a gun hangs from your shoulder under the coat)
  if (h.big && !slung && !now) return hudTell("Too big for any pocket");
  if (h.big && !slung) return gearLetFall();
  if (!now && !bagRoom(h.id, h.hot)) return hudTell("No room in your bag");
  if (now) (gearGive(h.id, 1, { hot: h.hot, quiet: true }), gearFree());
  else ((h.stage = "pocket"), (h.t = 0));
}
// a thing out of your pocket into your hand
function gearShow(id, hot) {
  if (GEAR.hand && GEAR.hand.big) return hudTell("Your arms are full"), false;
  const r = gearOut(id, hot);
  if (!r) return false;
  gearHold(id, r.hot);
  sfx("cloth", null, 0.4);
  return true;
}
// put it down where you point
function gearPut(p = GEAR.spot) {
  const h = GEAR.hand;
  if (!h || !p || h.stage !== "carry") return;
  Object.assign(h, { stage: "put", t: 0, to: [...p], yaw: gearLieYaw(h.id, BODY.yaw) });
  if (p[1] - BODY.y < 0.72) GEAR.duck = 1.2;
  bodyGaze(p, 0.7, 0.4);
}
// throw it where you look
function gearThrow() {
  const h = GEAR.hand;
  if (h && h.stage === "carry") ((h.stage = "throw"), (h.t = 0));
}
function gearLetFall() {
  const h = GEAR.hand,
    L = gearLeave(h.id, h.F.p, BODY.yaw, "", h.hot);
  gearFree();
  gearFling(L, L.at, [0, 0, 0]);
}

// ---------- in the air ----------
function gearFling(L, at, v) {
  L.at = [...at];
  L.flying = { v: [...v], spin: 0, n: 0, still: 0 };
  if (!GEAR.fly.includes(L)) GEAR.fly.push(L);
}
function gearFlight(dt) {
  for (let i = GEAR.fly.length; i--; ) {
    const L = GEAR.fly[i],
      f = L.flying;
    let left = dt;
    f.v[1] -= 9.8 * dt;
    f.spin += dt * Math.min(9, len2(f.v[0], f.v[2]) * 1.6);
    for (let n = 0; n < 2 && left > 1e-4; n++) {
      const l = vec.len(f.v);
      if (l < 1e-3) break;
      const d = vec.scale(f.v, 1 / l),
        hit = gearRay(L.at, d, l * left + 0.03, L.m);
      if (!hit) {
        L.at = vec.add(L.at, f.v, left);
        break;
      }
      const go = Math.max(0, hit.t - 0.03),
        into = vec.dot(f.v, hit.n);
      L.at = vec.add(L.at, d, go);
      left -= go / l;
      f.v = vec.scale(vec.add(f.v, hit.n, -1.32 * into), hit.n[1] > 0.7 ? 0.5 : 0.7);
      if (-into > 1.2) {
        sfx(L.T.kind === "clothes" ? "cloth" : "rattle", L.at, clamp(-into / 7, 0.2, 1));
        gearNoise(L.at, L.T.kind === "clothes" ? 2 : L.T.big ? 14 : 10);
      }
      if (hit.n[1] > 0.7 && vec.len(f.v) < 0.9) f.still = 1;
    }
    if (typeof PEOPLE !== "undefined" && !f.hit && len2(f.v[0], f.v[2]) > 3)
      for (const p of PEOPLE) {
        if (!p.feet || p.hidden || len2(p.pos[0] - L.at[0], p.pos[2] - L.at[2]) > 0.28 || Math.abs(L.at[1] - (p.base || 0) - 1) > 0.9) continue;
        f.hit = true;
        f.v = [-f.v[0] * 0.15, 0, -f.v[2] * 0.15];
        mindDid("insulted", p.id);
        say(p, "Hey! What was that for?", 2);
      }
    f.n += dt;
    if (f.still || f.n > 6) gearLand(L);
    else gearSet(L.m, L.at, L.yaw, f.spin);
  }
}
// it lies: upright on what is under it, moved off an edge, or on the deck below
function gearLand(L) {
  let p = null;
  const at = [...L.at];
  for (let n = 0; n < 12 && !p; n++) {
    const a = n * 2.4,
      r = n * 0.03,
      o = [at[0] + Math.cos(a) * r, at[1] + 0.08, at[2] + Math.sin(a) * r],
      low = gearRay(o, GEAR_DOWN, 30, L.m);
    if (low && low.n[1] > 0.9) p = gearFits(L.id, [o[0], o[1] - low.t, o[2]], L.yaw, L.m);
  }
  const low = p || gearRay([at[0], at[1] + 0.08, at[2]], GEAR_DOWN, 30, L.m);
  if (!low) gearAway(L); // (over an edge, gone)
  else {
    L.at = p || [at[0], at[1] + 0.08 - low.t, at[2]];
    gearSet(L.m, L.at, L.yaw);
    for (let i = 0; i < 3; i++) L.row[1 + i] = +L.at[i].toFixed(3);
    if (L.key) ((gearData().got[PLACE.id] ||= []).push(L.key), (L.key = ""), (gearData().lay[PLACE.id] ||= []).push(L.row));
    if (L.at[1] < at[1] - 0.25) gearNoise(L.at, 6);
  }
  L.flying = null;
  GEAR.fly.splice(GEAR.fly.indexOf(L), 1);
}
// something falls or clatters at `at`: foes hear it, people turn to it
function gearNoise(at, far = 8) {
  if (typeof noiseMake === "function") noiseMake(at[0], at[2], far, 0.5);
  if (typeof PEOPLE === "undefined") return;
  for (const p of PEOPLE) if (p.feet && !p.hidden && Math.abs(p.pos[1] - at[1]) < 3 && len2(p.pos[0] - at[0], p.pos[2] - at[2]) < far * 0.7) mindGlance(p, [...at], 3.2);
}

// ---------- stealing ----------
// does this one see your hands? Watch their eyes: who looks at you, or near you, does. The way to do it is while they look elsewhere
function gearSeen(id) {
  const p = mindBody(id);
  if (!p) return false;
  const e = p.head(),
    to = vec.unit(vec.sub(USE_CAM.eye, e)),
    far = vec.len(vec.sub(USE_CAM.eye, e));
  if (far > 7 || !useSees([...e], USE_CAM.eye)) return false;
  if (p.look_ === "you" || p.letting || (p.G && p.G[GZ.noticed] > 0)) return true;
  const at = typeof p.look_ === "function" ? p.look_() : p.look_,
    dir = at ? vec.unit(vec.sub(at, e)) : [Math.cos(p.yaw), 0, Math.sin(p.yaw)];
  return Math.acos(clamp(vec.dot(dir, to), -1, 1)) < (isFrom("thief") ? 0.75 : 0.6) * (BODY.low > 0.5 ? 0.75 : 1);
}
// your hand on what is not yours: true when you have it
function gearSteal(L) {
  const p = mindBody(L.owner);
  if (p && gearSeen(L.owner)) {
    mindDid("caught", L.owner);
    mindGlance(p, "you", 4);
    factAdd("gear.caught." + L.owner);
    say(p, typeof shopCaught === "function" ? shopCaught(L.owner) : "Hey. Leave that.", 2.6);
    return false;
  }
  const told = mindDid("robbed", L.owner, { unseen: true });
  factAdd("gear.stolen." + L.owner);
  if (told.length) hudTell("Somebody saw that");
  return true;
}

// ---------- each frame ----------
// a point and a way as your eyes have them: right, up, ahead
const gearView = (E, r, u, a) => [0, 1, 2].map(i => E.x[i] * r + E.y[i] * u - E.z[i] * a);
const gearSpin = (v, k, a) => {
  const c = Math.cos(a),
    d = vec.dot(v, k) * (1 - c),
    x = vec.cross(k, v);
  return [0, 1, 2].map(i => v[i] * c + x[i] * Math.sin(a) + k[i] * d);
};
// where the hand (or both) and the thing in it are this frame, before the arms are placed
function gearPlace(cam) {
  const h = GEAR.hand;
  if (!h) return;
  const E = handEyeAxes(cam),
    s = h.s,
    yaw = cam.yaw,
    lean = cam.pitch * 0.4,
    ahead = [Math.cos(yaw) * Math.cos(lean), Math.sin(lean), Math.sin(yaw) * Math.cos(lean)],
    right = [-Math.sin(yaw), 0, Math.cos(yaw)],
    up = vec.cross(right, ahead),
    walk = Math.sin(BODY.see.step * Math.PI) * 0.012 * Math.min(1.5, BODY.see.pace) * SET.bob + FEEL.now[FE.GY] * SET.bob,
    near = smooth(GEAR.near),
    P = h.goals[s].pose,
    W = h.big ? null : gearSit(h.id, s),
    mixFrame = (a, b, k) => ({ p: vec.mix(a.p, b.p, k), ...(f => ({ x: f.x, y: f.y, z: f.z }))(handFrame(a.p, vec.mix(a.x, b.x, k), vec.mix(a.y, b.y, k))) }),
    U = smooth(clamp(h.k, 0, 1));
  let k = 0; // (how far it is on its way to the spot)
  if (h.stage === "put") k = smooth(clamp(h.t / 0.42, 0, 1));
  if (h.big) {
    // before your belly, on both arms: it goes where you walk, not where you nod
    const S = gearSize(h.id),
      c = Math.cos(yaw),
      q = Math.sin(yaw);
    let F = { p: [cam.eye[0] + c * (0.34 + S.d), cam.eye[1] - 0.3 - S.h + walk, cam.eye[2] + q * (0.34 + S.d)], x: [-q, 0, c], y: [0, 1, 0], z: [-c, 0, -q] };
    // (pointed at somebody: up before you, its mouth ahead; 69b)
    if (townRaise() > 0) {
      const a = Math.cos(cam.pitch), f = [c * a, Math.sin(cam.pitch), q * a], u = [-c * Math.sin(cam.pitch), a, -q * Math.sin(cam.pitch)]; // prettier-ignore
      F = mixFrame(F, { p: vec.add(vec.add(vec.add(cam.eye, f, 0.3 + S.w), u, -0.27), right, 0.1), x: f, y: vec.scale(right, 1), z: vec.cross(f, right) }, smooth(townRaise()));
    }
    if (h.from) F = mixFrame(h.from, F, U);
    if (h.to) F = mixFrame(F, gearStand(h.to, h.yaw + Math.PI / 2), k);
    frameTo(h.F, F);
    for (const t of [s, -s]) {
      const Q = h.goals[t].pose,
        side = vec.scale(F.x, vec.dot(F.x, right) * t),
        fwd = vec.unit([c, 0.25, q]),
        at = vec.add(vec.add(F.p, side, S.w), [0, 1, 0], S.h * 0.42);
      frameTo(Q.f, handFrame(vec.add(vec.add(at, side, 0.0225), fwd, -0.075), fwd, side));
      FORMS.flat.curl.forEach((v, i) => vecTo2(Q.curl[i], v));
      Q.thumb[0] = 0.5;
    }
    return gearTakeHands(h);
  }
  // held out before you; close to your eyes when you look at it; back over the shoulder in a throw; to the mouth; into the coat
  let o = [lerp(0.215 * s, 0.075 * s, near), lerp(-0.17, -0.06, near) + walk, lerp(0.35, 0.27, near)],
    // (looked at, it lies in your palm turned to your eyes, your arm coming in from the side)
    X = gearView({ x: right, y: up, z: vec.scale(ahead, -1) }, lerp(-0.12, -0.9, near) * s, lerp(0.12, 0.3, near), lerp(1, 0.2, near)),
    Y = gearView({ x: right, y: up, z: vec.scale(ahead, -1) }, lerp(1, 0.25, near) * s, gearGrip(h.id)[0] === "rod" ? 0.25 : 0.06, lerp(0.1, 1, near));
  if (gearGrip(h.id)[0] === "palm") ((X = gearView({ x: right, y: up, z: vec.scale(ahead, -1) }, -0.45 * s, lerp(0.05, 0.42, near), 1)), (Y = vec.scale(vec.add(up, ahead, lerp(-0.1, -0.5, near)), -1)), (o[1] += 0.02));
  if (townRaise() > 0) o = vec.mix(o, [0.03 * s, -0.105, 0.44], smooth(townRaise())); // (69b)
  if (h.stage === "throw") {
    const t = h.t / 0.3,
      b = t < 0.5 ? smooth(t * 2) : 1 - smooth((t - 0.5) * 2) * 1.5;
    o = [o[0] + 0.06 * s * b, o[1] + 0.24 * Math.max(b, 0) + 0.1, o[2] - 0.2 * b];
  }
  if (h.stage === "mouth") {
    const b = smooth(clamp(Math.min(h.t / 0.35, (h.for - h.t) / 0.3), 0, 1));
    o = vec.mix(o, [0.06 * s, -0.13 + 0.012 * Math.sin(h.t * 9) * b, 0.25], b);
    X = vec.mix(X, gearView(E, -0.8 * s, 0.35, 0.5), b);
  }
  if (h.stage === "pocket") {
    const b = smooth(clamp(h.t / 0.34, 0, 1));
    o = vec.mix(o, [0.13 * s, -0.62, 0.16], b);
  }
  if (h.stage === "out") {
    const b = smooth(clamp(h.t / 0.4, 0, 1));
    o = vec.mix(o, [0.02 * s, -0.2, 0.46], b);
  }
  if (near > 0) {
    // your wrist turns it for you
    const a = GEAR.turn[0] * near,
      b = GEAR.turn[1] * near;
    ((X = gearSpin(gearSpin(X, up, a), right, b)), (Y = gearSpin(gearSpin(Y, up, a), right, b)));
  }
  let f = handFrame(vec.add(cam.eye, gearView(E, o[0], o[1], o[2])), X, Y);
  if (near > 0) {
    // (it turns round the thing, not round your wrist)
    const c = [0, 1, 2].map(i => f.x[i] * W.hold[0] + f.y[i] * W.hold[1]),
      m = vec.add(cam.eye, gearView(E, 0.02 * s, -0.04, 0.38));
    f.p = vec.mix(f.p, vec.sub(m, c), near);
  }
  gearFrame(h.F, f, W);
  if (h.from && U < 1) frameTo(h.F, mixFrame(h.from, h.F, U));
  if (h.to) frameTo(h.F, mixFrame(h.F, gearStand(h.to, h.yaw), k));
  gearHandFor(P.f, h.F, W);
  if (gearGrip(h.id)[0] === "palm") {
    // what lies on your open hand is taken and laid down from above: the hand goes over it while it is on the table
    const S = gearSize(h.id),
      over = h.to ? smooth(clamp(h.t / 0.3, 0, 1)) : h.from ? 1 - smooth(clamp(h.k * 1.3, 0, 1)) : 0;
    if (over > 0) {
      const A = vec.add(h.F.p, h.F.y, S.h + 0.024),
        c = Math.cos(yaw),
        q = Math.sin(yaw),
        g = handFrame(vec.add(A, [c, 0, q], -0.07), [c, 0, q], [0, 1, 0]);
      frameTo(P.f, over >= 1 ? g : handFrame(vec.add(vec.mix(P.f.p, g.p, over), right, 0.1 * s * Math.sin(Math.PI * over)), vec.mix(P.f.x, g.x, over), vec.mix(P.f.y, g.y, over)));
    }
  }
  const open = h.to ? smooth(clamp((h.t - 0.4) / 0.14, 0, 1)) : 0;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) P.curl[i][j] = lerp(W.curl[i][j], 0.18, open);
  P.thumb[0] = lerp(W.thumb[0], 0.7, open);
  P.thumb[1] = lerp(W.thumb[1], 0.1, open);
  P.thumb[2] = 0.7;
  const kind = gearGrip(h.id)[0];
  h.goals[s].carved = !open && kind !== "palm" ? carvedFor(gearGrip(h.id)[1]) : ""; // (08b: a hand closed round something that thick)
  gearTakeHands(h);
}
const vecTo2 = (o, a) => ((o[0] = a[0]), (o[1] = a[1]));
// the hands that hold it are busy with that
function gearTakeHands(h) {
  for (const t in h.goals) {
    const a = HANDS.arms[t];
    if (!a || a.goal === h.goals[t]) continue;
    if (ACT && ACT.s === +t) continue;
    const was = a.goal;
    handTouch(+t, h.goals[t], h.from ? 0.02 : 0.28);
    if (h.from && was) a.k = 1;
  }
}
// the thing goes where the hand really came (an arm never stretches)
function gearDraw(cam) {
  const h = GEAR.hand;
  if (!h) return;
  if (!PLACE.movers.includes(h.m)) PLACE.movers.push(h.m);
  const a = HANDS.arms[h.s],
    F = h.F;
  if (a && !h.big && !(h.from && h.k < 1) && !h.to && gearGrip(h.id)[0] !== "none") gearFrame(F, a.last.f, gearSit(h.id, h.s));
  h.m.hidden = false;
  h.m.frame ||= frameKept();
  frameTo(h.m.frame, F);
  handEyeMat(h.m.frame, handEyeAxes(cam), h.m.mat);
}
// the clocks: what your hand does with the thing, what flies, what you wear, how warm you are
function gearTick(dt) {
  const D = gearData();
  D.clock += dt;
  if (GEAR.place !== PLACE || GEAR.data !== D) {
    if (GEAR.data && GEAR.data !== D && GEAR.hand) ((GEAR.hand.m.hidden = true), (GEAR.hand = null)); // (another game was loaded)
    gearOpen();
  }
  if (D.hand && !GEAR.hand && THINGS[D.hand.id] && !BODY.pose) gearHold(D.hand.id, D.hand.hot);
  GEAR.lean ??= HANDS.lean;
  // (you bend over a table for it; with the table or a stool against your legs, further)
  const lean = ACT && ACT.touch.lean ? 0.4 + 0.28 * clamp((ACT.t - 0.5) * 2, 0, 1) * (ACT.stage === "reach") : GEAR.hand && (GEAR.hand.from || GEAR.hand.to) ? 0.4 : GEAR.lean; // prettier-ignore
  HANDS.lean = Math.max(lean, HANDS.lean - dt * 0.7);
  if (GEAR.duck > 0) GEAR.duck -= dt;
  if (GEAR.warm > 0) GEAR.warm -= dt;
  for (let i = GEAR.fall.length; i--; ) if ((GEAR.fall[i] -= dt) <= 0) (GEAR.fall.splice(i, 1), gearSettle());
  gearFlight(dt);
  gearWear();
  if (!D.started && HANDS.wear !== "night" && !BODY.pose) {
    // what you had on you all along: one or two things from the life before
    D.started = true;
    for (const id of ["bandage", ...(GEAR_FROM[fact("you.from")] || ["letter"])]) gearGive(id, 1, { quiet: true });
  }
  if (typeof shopTick === "function") shopTick(dt);
  bagTick(dt);
  boxesTick(dt);
  const h = GEAR.hand;
  if (GEAR.button) hudShow(GEAR.button, !!h && h.stage === "carry" && !TALK.on && PLAYWITH.now === "touch");
  if (!h) return;
  if ((BODY.pose || HELM.on) && h.stage === "carry") return void gearPocket(true); // (you need your hands)
  h.t += dt;
  h.k = Math.min(1, h.k + dt / 0.28);
  if (h.k >= 1) h.from = null;
  GEAR.near = clamp(GEAR.near + ((KEYS.KeyR || (!FIGHT.on && padHeld(6))) && !h.big && h.stage === "carry" ? dt : -dt) / 0.22, 0, 1);
  if (h.then === "pocket" && h.k >= 0.9) ((h.then = null), gearPocket());
  if (h.stage === "pocket" && h.t > 0.34) {
    sfx("cloth", null, 0.4);
    gearGive(h.id, 1, { hot: h.hot, quiet: true });
    if (typeof uiFound === "function" && !h.quiet) uiFound(THINGS[h.id].name, THINGS[h.id].make, 1, "Pocket");
    gearFree();
  } else if (h.stage === "put" && h.t > 0.42 && !h.lies) {
    h.lies = gearLeave(h.id, h.to, h.yaw + (h.big ? Math.PI / 2 : 0), "", h.hot);
    h.m.hidden = true;
    sfx(THINGS[h.id].kind === "clothes" ? "cloth" : "cell", h.to, h.big ? 0.9 : 0.4);
  } else if (h.stage === "put" && h.t > 0.55) {
    const L = h.lies,
      f = h.after;
    gearFree();
    if (f) f(L);
  } else if (h.stage === "throw" && h.t > 0.2) {
    const C = USE_CAM,
      v = THINGS[h.id].big ? 3.4 : 8.5,
      c = Math.cos(C.pitch),
      at = [...h.F.p],
      L = gearLeave(h.id, at, BODY.yaw, "", h.hot);
    gearFling(L, at, [Math.cos(C.yaw) * c * v + BODY.vx, Math.sin(C.pitch) * v + 1.6, Math.sin(C.yaw) * c * v + BODY.vz]);
    sfx("cloth", null, 0.7);
    gearFree();
  } else if (h.stage === "mouth" && h.t > h.for) {
    const f = h.after;
    gearFree();
    if (f) f();
  } else if (h.stage === "out" && h.t > 0.55) {
    const f = h.after;
    gearFree();
    if (f) f();
  }
}

// ---------- using ----------
// what can be done with a thing now: [{ say, go, keep, how }]
const gearUses = id => (THINGS[id].use || []).filter(u => !u.when || u.when());
// use what is in your hand. how "mouth": it goes to your mouth first
function gearUse(u) {
  const h = GEAR.hand;
  if (!h || h.stage !== "carry" || !u) return;
  if (u.how === "mouth") {
    Object.assign(h, { stage: "mouth", t: 0, for: u.for || 1.5, after: () => u.go() });
    if (u.sound) sfx(u.sound, null, 0.5);
    return;
  }
  if (!u.keep) gearFree();
  u.go();
}
// warm from inside: your breath comes back, and in a fight you stand a little more
function gearEat(heal, words) {
  GEAR.warm = 90;
  if (typeof FIGHT !== "undefined") ((FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + heal)), (FIGHT.breath = FIGHT.most));
  hudTell(words);
}
// give what you hold to somebody. GEAR.gifts[person id] = (thing id) => true when they take it (and say something themselves)
GEAR.gifts = {};
function gearGift(p) {
  const h = GEAR.hand;
  if (!h || h.big) return;
  const own = GEAR.gifts[p.id],
    T = THINGS[h.id],
    hot = h.hot === p.id;
  if (own ? !own(h.id) : mindMood(p.id) === "angry" && T.worth < 4) return own || say(p, "Keep it.", 1.8);
  h.stage = "out";
  h.t = 0;
  h.after = () => {
    if (!own || hot) {
      mindDid(hot ? "returned" : T.worth > 2 ? "helped" : "tip", p.id);
      say(p, hot ? "That's mine. So you had it." : T.worth > 4 ? "This is worth something. What do you want?" : ["Hm. Thanks.", "For me? All right.", "That'll do me good."][Math.floor(3 * mindNumber(p.id, h.id))], 2.4);
      p.nod = 1;
    }
    factAdd("gear.gave." + p.id);
  };
}

// ---------- on you ----------
// put it on, take it off
function gearWearOn(id) {
  const D = gearData(),
    slot = THINGS[id].slot;
  if (!gearOut(id) && !(gearHeld() === id && (gearFree(), true))) return;
  if (D.worn[slot]) gearGive(D.worn[slot], 1, { quiet: true });
  D.worn[slot] = id;
  sfx("cloth", null, 0.9);
}
function gearWearOff(id) {
  const D = gearData();
  for (const s in D.worn) if (D.worn[s] === id) return (delete D.worn[s], sfx("cloth", null, 0.7), true);
}
// your sleeves, your gloves and what your body shows follow what you wear
function gearWear() {
  const w = THINGS[gearOn("body")],
    want = (w && WEARS[w.wear] && w.wear) || "day";
  if (HANDS.wear !== "night" && HANDS.wear !== want) HANDS.wear = want;
  const g = HANDS.wear === "night" ? "" : gearOn("hands"),
    arms = HANDS.arms[1];
  if (!arms || (GEAR.gloved === arms && GEAR.glove === g)) return;
  if (GEAR.gloved !== arms && !g) return void ((GEAR.gloved = arms), (GEAR.glove = ""));
  Object.assign(GEAR, { gloved: arms, glove: g });
  for (const s of [-1, 1])
    for (const m of HANDS.arms[s].list) {
      if (m.wear) continue;
      for (const b of m.list) ((b.own ||= [b.c, b.kind]), (b.c = g ? b.own[0].map((v, i) => THINGS[g].glove[i] * (0.8 + v * 0.3)) : b.own[0]), (b.kind = g ? "cloth" : b.own[1]));
      m.gpu = null; // (packed again, once)
    }
}
// how full you are: what you see of the bag at your hip
const gearFull = () => gearData().have.reduce((n, r) => n + r.n * (THINGS[r.id].bulk ?? 1), 0);
// the bag at your left hip with its strap, the flaps of your coat's pockets, and a cap for your shadow and for who sees you from outside
function gearBody(room) {
  if (!SELF.parts.hips) return;
  const add = (part, up, tag, fill) => {
    for (const w in WEARS) {
      if (w === "night") continue;
      const m = new Mover("self:" + part, room, [0, -9, 0]);
      Object.assign(m, { person: true, self: true, hidden: true, mat: matMove(0, -9, 0), wear: w, up, gearTag: tag });
      fill(m, w);
      for (const b of m.list) b.solid = false; // (or your own bag pushes you out of the way: Jobs)
      SELF.parts[part].push(m);
      SELF.all.push(m);
    }
  };
  const leather = [0.34, 0.23, 0.15],
    dark = [0.2, 0.15, 0.12],
    soft = { kind: "cloth", wear: 0.8 };
  for (const [tag, d] of [["bag0", 0.04], ["bag1", 0.07], ["bag2", 0.1]])
    add("hips", 0, tag, m => {
      const x = girthAt(selfLook("day"), SELF.w, -0.12)[0] * SELF.k * 0.98 + 0.008;
      const c = [-0.17, 0.06],
        low = -0.2 - d * 0.5;
      m.box(x, low + 0.03, c[0], x + d, -0.01, c[1], leather, soft);
      m.box(x + 0.004, low, c[0] + 0.02, x + d - 0.006, low + 0.03, c[1] - 0.02, leather, soft); // it sags as it fills
      m.box(x - 0.004, -0.1, c[0] - 0.006, x + d + 0.007, 0.0, c[1] + 0.006, [0.4, 0.28, 0.18], soft); // the flap
      m.box(x + d + 0.005, -0.13, -0.07, x + d + 0.012, -0.075, -0.04, [0.5, 0.37, 0.18], { wear: 1 }); // its buckle
      m.box(x + 0.006, -0.01, -0.075, x + 0.026, 0.13, -0.03, dark, soft);
      if (d > 0.09) m.box(x + 0.015, -0.02, -0.13, x + d - 0.02, 0.026, -0.04, [0.42, 0.38, 0.3], soft); // something looks out of it
    });
  add("chest", SELF.parts.chest[0].up, "strap", m => {
    // (close on the front of your chest, whatever its shape: 12a's girth)
    const o = selfLook("day"),
      k = SELF.k;
    for (let i = 0; i < 20; i++) {
      const y = 0.0 + i * 0.0145,
        x = 0.17 - i * 0.0135,
        G = girthAt(o, SELF.w, y),
        z = G[1] * (1 - Math.min(0.97, Math.abs(x) / G[0]) ** 2.4) ** (1 / 2.4) - (y > 0.27 ? (y - 0.27) * 0.3 : 0);
      m.box((x - 0.021) * k, (y - 0.012) * k, (z - 0.012) * k, (x + 0.021) * k, (y + 0.012) * k, (z + 0.019) * k, dark, soft);
    }
  });
  for (const id in THINGS) if (THINGS[id].slot === "head") add("head", 0, "head:" + id, m => THINGS[id].cap(m));
}
// after your body is placed: hide what you do not have
function gearBodyShow() {
  if (!SELF.all) return;
  const f = gearFull(),
    bag = f > 9 ? "bag2" : f > 4 ? "bag1" : "bag0",
    cap = "head:" + gearOn("head");
  for (const m of SELF.all) if (m.gearTag && m.gearTag !== bag && m.gearTag !== "strap" && m.gearTag !== cap) m.hidden = true;
}

// ---------- the page of what you carry ----------
const GEAR_KINDS = { food: "Food", care: "Care", tools: "Tool", parts: "Part", keep: "Keepsake", relic: "Relic", hot: "Contraband", clothes: "Clothes" };
if (typeof uiPage === "function")
  uiPage("items", {
    tab: "Items",
    title: "What you carry",
    say: () => (gearFull() > 9 ? "Your bag is heavy." : gearFull() > 4 ? "Pockets full, the rest in your bag." : "All in your pockets."),
    empty: "Your pockets are empty.",
    foot: "",
    rows: () => {
      const D = gearData(),
        again = () => menuOpen("items", 1),
        out = [];
      if (D.hand) out.push({ id: D.hand.id, hot: D.hand.hot, tag: "In your hand", acts: [["Go on", () => playGo()], ...(THINGS[D.hand.id].big ? [] : [["Pocket it", () => (gearPocket(true), again())]])] });
      for (const s of ["body", "head", "hands"]) if (D.worn[s]) out.push({ id: D.worn[s], tag: "On you", acts: [["Take it off", () => ((id => (gearWearOff(id), gearGive(id, 1, { quiet: true })))(D.worn[s]), again())]] });
      for (const r of D.have) {
        const T = THINGS[r.id],
          hold = () => gearShow(r.id, r.hot || "") && playGo(),
          uses = gearUses(r.id).map(u => [u.say, () => (gearShow(r.id, r.hot || "") && playGo(), (GEAR.next = u))]);
        out.push({ id: r.id, hot: r.hot, n: r.n, tag: "", acts: [...(T.slot ? [["Put it on", () => (gearWearOn(r.id), again())]] : uses), ["Hold it", hold]] });
      }
      const plain = [{ name: "Cells", count: QUEST.cells, note: Object.values(D.debt).some(n => n > 0) ? "You owe some" : "", text: "Old power cells. Everybody down here takes them, so they are money.", thing: uiCell }];
      if (QUEST.on) plain.push({ name: "Key to Berth 31", note: "", text: "Yours as long as the rent is paid.", thing: uiKey });
      const list = out.map(r => ({
        name: THINGS[r.id].name,
        count: r.n > 1 ? r.n : undefined,
        tag: r.tag || undefined,
        note: r.hot ? "Stolen" : GEAR_KINDS[THINGS[r.id].kind],
        text: THINGS[r.id].say + (r.hot ? " It isn't yours." : ""),
        thing: THINGS[r.id].make,
        acts: r.acts,
      }));
      return [...list, ...plain];
    },
  });

// ---------- keys, and the words at the dot while your hand is full ----------
// what E and F do with the thing in your hand, when nothing else is in reach
const HELD_USE = {
  held: true,
  name: () => THINGS[gearHeld()].name,
  info: () => ((gearData().holds || 0) > 8 || PLAYWITH.now === "touch" ? "" : PLAYWITH.now === "pad" ? padSay(FIGHT.on ? "D-pad down: throw" : GEAR.hand.big ? "{RT} throw" : "{RT} throw · hold {LT} look") : GEAR.hand.big ? "T throw" : "T throw · hold R look"),
  at: () => USE_CAM.eye,
  say: () => (GEAR.hand.stage !== "carry" ? "" : GEAR.spot ? "Put it down" : (gearUses(gearHeld())[0] || {}).say || ""),
  say2: () => (GEAR.hand.stage !== "carry" || (GEAR.hand.big && !THINGS[gearHeld()].arm) ? "" : GEAR.hand.big ? "Sling it under your coat" : "Pocket it"),
  go: () => (GEAR.spot ? gearPut() : gearUse(gearUses(gearHeld())[0])),
  go2: () => gearPocket(),
};
// do you look right at it?
function gearRight(u, cam) {
  const d = vec.unit(vec.sub(val(u.at), cam.eye)),
    c = Math.cos(cam.pitch);
  return d[0] * Math.cos(cam.yaw) * c + d[1] * Math.sin(cam.pitch) + d[2] * Math.sin(cam.yaw) * c > 0.994;
}
// somebody you look at, near enough to give them something
function gearWho() {
  const c = USE_CAM;
  let who = null,
    best = 0.93;
  for (const p of PEOPLE) {
    if (!p.feet || p.hidden || len2(p.pos[0] - c.eye[0], p.pos[2] - c.eye[2]) > 1.9) continue;
    const h = p.head(),
      d = [h[0] - c.eye[0], h[1] - 0.15 - c.eye[1], h[2] - c.eye[2]],
      l = vec.len(d);
    const on = (d[0] * Math.cos(c.yaw) * Math.cos(c.pitch) + d[1] * Math.sin(c.pitch) + d[2] * Math.sin(c.yaw) * Math.cos(c.pitch)) / l;
    if (Math.abs(d[1]) < 1.2 && on > best && useSees(c.eye, h)) ((who = p), (best = on));
  }
  return who;
}
{
  const look = useLook,
    touch = useTouch,
    place = handsPlace,
    tick = sceneTick,
    self = selfPlace,
    build = selfBuild,
    uses = sceneUses;
  useLook = cam => {
    look(cam);
    const h = GEAR.hand;
    if (!h) return;
    if (ACT || BODY.pose || TALK.on || !PLAYING) return void (GEAR.spot = null);
    if (h.stage !== "carry" || GEAR.near) GEAR.spot = null;
    else if (Math.abs(time - (GEAR.looked || 0)) > 0.08) ((GEAR.looked = time), (GEAR.spot = gearSpot(h.id, cam))); // (twelve times a second is enough)
    const p = gearWho(),
      deal = p && typeof shopOf === "function" && shopOf(p.id);
    if (p && h.stage === "carry") USE = { at: p.head_ || p.head(), name: p.name, say: deal ? () => "Offer it" : () => (USE_WAS(p) ? "Talk" : ""), go: deal ? () => shopOffer(p.id) : () => USE_WAS(p).go(), say2: () => (h.big ? "" : "Give it"), go2: () => gearGift(p) };
    else if (!USE || (GEAR.spot && (USE.gear || !gearRight(USE, cam)))) USE = HELD_USE;
    else if (h.big && USE.touch) USE = { ...USE, say: USE.say, say2: null, touch: null, go: () => hudTell("Your arms are full") };
    hudAsk(USE);
  };
  useTouch = (t, go) => {
    if (GEAR.hand && !t.s) t = { ...t, s: -GEAR.hand.s };
    touch(t, go);
    if (t.pose && ACT) ACT.goal.pose = t.pose;
    if (t.lean && ACT) ACT.lean = true;
  };
  handsPlace = cam => {
    gearPlace(cam);
    place(cam);
    gearDraw(cam);
  };
  sceneTick = dt => (tick(dt), callSafe("gearTick", gearTick, dt));
  selfPlace = cam => (self(cam), gearBodyShow());
  selfBuild = room => (build(room), gearBody(room));
  if (typeof whoWear === "function") {
    const wear = whoWear;
    whoWear = me => {
      wear(me); // (me: a look you are still choosing, 36-who)
      for (const w of ["coat", "docker", "guard"]) if (WEARS[w]) for (const k of ["skin", "fat", "hair", "dark", "acc", "knees"]) if (k in WEARS.day) WEARS[w][k] = WEARS.day[k];
    };
  }
  sceneUses = () => {
    if (typeof shopUses === "function") shopUses(); // (shopkeepers have their own talk)
    uses();
  };
}
// the row "Talk" a person has of themselves
const USE_WAS = p => PLACE.uses.find(u => u.at && !u.gear && !u.door && p.useAt && val(u.at) === p.useAt);
addEventListener("load", () => {
  const read = inputRead,
    turn = lookBy;
  inputRead = () => {
    read();
    const h = GEAR.hand;
    if (GEAR.duck > 0) INPUT.low = true;
    if (GEAR.next && h && h.k > 0.7 && h.stage === "carry") (gearUse(GEAR.next), (GEAR.next = null));
    if (h && h.big) ((INPUT.run = false), (INPUT.f *= 0.7), (INPUT.s *= 0.7)); // (it is heavy)
  };
  lookBy = (x, y) => {
    if (!GEAR.near || !GEAR.hand) return turn(x, y);
    GEAR.turn[0] = clamp(GEAR.turn[0] - x * 1.6, -1.9, 1.5);
    GEAR.turn[1] = clamp(GEAR.turn[1] - y * 1.6, -1.2, 1.2);
  };
  // a pad's right trigger throws it; in a fight the trigger is the gun's: down on the cross throws
  const pad = padRead;
  padRead = dt => {
    const was = PLAYWITH.pad.down || [];
    pad(dt);
    const down = PLAYWITH.pad.down || [],
      n = FIGHT.on ? 13 : 7;
    if (GEAR.hand && PLAYING && !HUD.menu && !TALK.on && !WHO.on && !HELM.on && down[n] && !was[n]) gearThrow();
  };
  // buttons for thumbs
  const box = $("thumbs");
  if (box) {
    const b = document.createElement("button");
    Object.assign(b, { id: "tthrow", hidden: true, textContent: "Throw" });
    b.onclick = () => gearThrow();
    box.appendChild(b);
    GEAR.button = b;
  }
});
addEventListener("keydown", e => {
  if (e.repeat || e.metaKey || e.ctrlKey || e.altKey || !PLAYING || HUD.menu || TALK.on) return;
  if (e.code === "KeyT" && GEAR.hand) gearThrow();
});

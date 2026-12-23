// ===== everything out there is solid: ships, rocks, wrecks and hulls push you off, and you slide along them =====
// A ship is tried as a handful of balls laid along its boxes (shipBalls), anything solid as its own boxes, turned the way it is
// drawn (solidsNear). Where a ball sinks into a box the ship is pushed out along the shortest way and loses only the speed that
// went into the plate (shipPushOut), so you scrape along a hull and round a corner instead of stopping or bouncing. Your runner moves
// in short steps (moveSolid), so no speed carries her through a thin wall. The chase camera keeps out of things too (camClear).
const SOLID = {
  step: 0.6, // cells: a frame's way is cut into steps no longer than this
  skin: 0.08, // how far off a plate you are left
  give: 1.12, // 1: slide dead along it, 2: a full bounce
  ram: 17, // cells a second into a rock or a hull before it costs a plate
  shove: 0.6, // how much of your speed into a ship it takes over
  every: 0.5, // seconds between two scrape sounds
  cam: [0.7, 14, 3, 5], // the camera: its size, how fast it pulls in and eases back out, the reach of a thing worth moving for
};
// a model's balls [x, y, z, r], in its own frame: rows along its length, out to its sides where it is wide
function shipBalls(M) {
  if (M.balls) return M.balls;
  const lim = [0, 1, 2, 3, 4, 5].map(i => Math[i % 2 ? "max" : "min"](...M.boxes.map(b => b[i]))),
    r = Math.max(0.35, (lim[5] - lim[4]) / 2),
    z = (lim[5] + lim[4]) / 2,
    n = Math.max(2, Math.ceil((lim[1] - lim[0]) / (r * 1.7)));
  M.balls = [];
  for (let i = 0; i < n; i++) {
    const x = lim[0] + r * 0.6 + ((lim[1] - lim[0] - r * 1.2) * i) / (n - 1),
      here = M.boxes.filter(b => b[0] < x + r * 0.5 && b[1] > x - r * 0.5), // how wide it is just here
      y0 = Math.min(0, ...here.map(b => b[2])) + r * 0.6,
      y1 = Math.max(0, ...here.map(b => b[3])) - r * 0.6;
    M.balls.push([x, 0, z, r]);
    if (y1 > r * 0.5) M.balls.push([x, y1, z, r * 0.6]);
    if (y0 < -r * 0.5) M.balls.push([x, y0, z, r * 0.6]);
  }
  return M.balls;
}
// how far a model reaches from its middle
const modelReach = M =>
  (M.reach ??= Math.max(...M.boxes.map(b => Math.hypot(...[0, 2, 4].map(k => Math.max(-b[k], b[k + 1], 0))))));
const STILL = [0, 0, 0],
  STATION = { boxes: null, n: 0 };
// the station's boxes as a model (made again when it is built again)
function stationModel() {
  if (!STATION.boxes || STATION.n !== EVA_BOXES.length)
    Object.assign(STATION, {
      n: EVA_BOXES.length,
      reach: null,
      boxes: EVA_BOXES.map(b => [b.a[0], b.b[0], b.a[1], b.b[1], b.a[2], b.b[2], b.c]),
    });
  return STATION;
}
// every solid thing within `far` of a place: { M, p, B, v (its speed), e (the ship it is) }, but for `skip`
function solidsNear(at, far, skip) {
  const out = [],
    add = (M, p, B, v = STILL, e = null) => {
      const r = modelReach(M) + far;
      if ((p[0] - at[0]) ** 2 + (p[1] - at[1]) ** 2 + (p[2] - at[2]) ** 2 < r * r)
        out.push({ M, p, B: typeof B === "function" ? B() : B, v, e });
    },
    level = basis3(0, 0);
  if (berthShut()) return out; // (in her hall the hall's own walls hold her, 17q)
  if (laneAhead() === 0) {
    if (!BIG.on && !bigDue()) add(stationModel(), STILL, level);
    for (const o of fieldSolids()) add(o.M, o.p, () => fieldTurn(o));
    for (const b of FD.buoys) add(BUOY_M, b.p, level);
    for (const l of FD.traffic) {
      const d = norm3([0, 1, 2].map(i => l.to[i] - l.from[i]));
      add(
        l.M,
        lanePos(l),
        () => squareUp({ f: d, u: [0, 0, 1], r: [0, 0, 0] }),
        d.map(v => v * l.speed),
      );
    }
  }
  if (BIG.on && BIG.st !== "take") add(bigSolid(), bigP(), BIG.B, BIG.v);
  if (!BIG.on && !LANE.on) for (const h of fleetLayout(spaceWorld()).hulls) add(h.M, h.p, h.B); // the old hulls of the fleet
  if (LANE.on && laneOf() && (!BTH.on || BTH.st === "out")) add(LANE.M, holdPlace(), holdBasis());
  for (const e of SF.foes)
    if (e !== skip && (!e.dead || e.hulk) && !(e.wait > 0)) add(e.M, [e.x, e.y, e.z], e.B, [e.vx, e.vy, e.vz], e);
  return out;
}
// how deep a ball (centre c in the thing's own frame, radius r) sinks into its boxes at the worst: [depth, way out] or null
function ballIn(boxes, c, r) {
  let deep = 0,
    n = null;
  for (const b of boxes) {
    if (c[0] < b[0] - r || c[0] > b[1] + r || c[1] < b[2] - r || c[1] > b[3] + r || c[2] < b[4] - r || c[2] > b[5] + r) continue;
    const q = [c[0] - clamp(c[0], b[0], b[1]), c[1] - clamp(c[1], b[2], b[3]), c[2] - clamp(c[2], b[4], b[5])],
      d = Math.hypot(...q);
    if (d > 1e-6) {
      if (r - d > deep) [deep, n] = [r - d, q.map(v => v / d)];
      continue;
    }
    const out = [c[0] - b[0], b[1] - c[0], c[1] - b[2], b[3] - c[1], c[2] - b[4], b[5] - c[2]], // its middle is inside: the nearest face
      i = out.indexOf(Math.min(...out));
    if (out[i] + r > deep) [deep, n] = [out[i] + r, [0, 1, 2].map(k => (k === i >> 1 ? (i & 1 ? 1 : -1) : 0))];
  }
  return n && [deep, n];
}
// push a ship s (x, y, z, vx, vy, vz, turned as B, model M) out of the solids it is in, taking off the speed that went into them.
// Returns the hardest touch: { v: how fast, n: the way out, o: the thing, stuck: no way out found } or null
function shipPushOut(s, B, M, solids) {
  let hit = null;
  for (let go = 0; go < 8; go++) {
    let best = null;
    for (const o of solids)
      for (const k of shipBalls(M)) {
        const w = [0, 1, 2].map(i => [s.x, s.y, s.z][i] + B.f[i] * k[0] + B.r[i] * k[1] + B.u[i] * k[2] - o.p[i]),
          h = ballIn(o.M.boxes, [dot3(w, o.B.f), dot3(w, o.B.r), dot3(w, o.B.u)], k[3]);
        if (h && (!best || h[0] > best.d))
          best = { d: h[0], n: [0, 1, 2].map(i => o.B.f[i] * h[1][0] + o.B.r[i] * h[1][1] + o.B.u[i] * h[1][2]), o };
      }
    if (!best) break;
    const { d, n, o } = best,
      out = d + SOLID.skin,
      vn = (s.vx - o.v[0]) * n[0] + (s.vy - o.v[1]) * n[1] + (s.vz - o.v[2]) * n[2];
    s.x += n[0] * out;
    s.y += n[1] * out;
    s.z += n[2] * out;
    if (vn < 0) {
      s.vx -= n[0] * vn * SOLID.give;
      s.vy -= n[1] * vn * SOLID.give;
      s.vz -= n[2] * vn * SOLID.give;
      if (o.e) for (const [i, v] of ["vx", "vy", "vz"].entries()) o.e[v] += n[i] * vn * SOLID.shove; // a ship gives way
    }
    if (!hit || -vn > hit.v) hit = { v: Math.max(0, -vn), n, o, stuck: hit && hit.stuck };
    if (go === 7 && d > 0.05) hit.stuck = true;
  }
  return hit;
}
// move your runner a frame on, in short steps, out of whatever she meets
function moveSolid(dt) {
  const way = Math.hypot(SH.vx, SH.vy, SH.vz) * dt,
    n = clamp(Math.ceil(way / SOLID.step), 1, 12),
    solids = solidsNear([SH.x, SH.y, SH.z], way + modelReach(SHIPS.runner) + 2);
  let hit = null;
  for (let i = 0; i < n; i++) {
    SH.x += (SH.vx * dt) / n;
    SH.y += (SH.vy * dt) / n;
    SH.z += (SH.vz * dt) / n;
    const h = solids.length && shipPushOut(SH, SH.B, SHIPS.runner, solids);
    if (h && h.stuck) {
      // wedged in a corner with no way out of it: back to where she last fitted, at rest
      if (SH.fits) [SH.x, SH.y, SH.z] = SH.fits;
      SH.vx = SH.vy = SH.vz = 0;
    } else SH.fits = posOf(SH);
    if (h && (!hit || h.v > hit.v)) hit = h;
  }
  if (hit) touched(hit);
}
// what a touch does: sparks and a scrape along the plate; a plate lost only if you ram something still, hard, and
// never mid-roll (another ship just shoves you: the bullets are the danger, not the bumping)
function touched({ v, n, o }) {
  const at = [SH.x - n[0] * 1.5, SH.y - n[1] * 1.5, SH.z - n[2] * 1.5];
  if (Math.hypot(SH.vx, SH.vy, SH.vz) > 6) sparkAt(...at, v > 5 ? 12 : 2, 19, 4, 0.4, [SH.vx, SH.vy, SH.vz]);
  if (v > 2.5 && TIME > (SH.scrapeT || 0)) {
    SH.scrapeT = TIME + SOLID.every;
    sfx("impact", Math.min(0.8, 0.15 + v * 0.03));
    rumble(80, 0.3, 0.4);
  }
  if (v > SOLID.ram && !o.e && !(SH.evT > 0) && TIME >= (SH.mercyT || 0))
    shipHit(
      null,
      SHIP.hitDmg,
      false,
      n.map(k => -k),
    );
}
// a cutter kept out of rocks, hulls and other ships (one just launched is let clear of its own big ship first)
function foeSolid(e, dt) {
  if ((e.clearT = (e.clearT || 0) - dt) > 0) return;
  const solids = solidsNear([e.x, e.y, e.z], modelReach(e.M) + 1, e);
  if (solids.length) shipPushOut(e, e.B, e.M, solids);
}
// the chase camera's place `at`, brought in toward the runner when something stands between them (eased, so it never jumps)
function camClear(at, dt) {
  const from = [SH.x, SH.y, SH.z],
    way = [0, 1, 2].map(i => at[i] - from[i]),
    d = Math.hypot(...way) || 1,
    dir = way.map(v => v / d),
    [size, inK, outK, big] = SOLID.cam;
  let t = d;
  for (const o of solidsNear(from, d + 1))
    if (!o.e && modelReach(o.M) > big) t = Math.min(t, (modelRay(o.M, o.p, o.B, from, dir, d, size) || { t: d }).t);
  const want = clamp(t / d, 0.25, 1),
    was = SF.camK ?? want; // a new flight starts where it should be
  SF.camK = was + (want - was) * (1 - Math.exp(-dt * (want < was ? inK : outK)));
  return [0, 1, 2].map(i => from[i] + way[i] * SF.camK);
}

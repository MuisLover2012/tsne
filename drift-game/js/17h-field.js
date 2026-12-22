// ===== the space round the station: a rock field, a dead freighter, traffic, nav buoys =====
// Drawn in flight and on spacewalks (17-eva, 17c). The rocks and the wreck are solid: rounds and bolts spark off them,
// seekers burst on them, a ship that hits one is thrown off it and hurt, and they block a lock (clearLine, 17a), so
// you can break a cutter's lock by putting a rock between you. Cutters steer round them. Some rocks carry veins of
// raw fuel crystal that glow blue. Everything turns slowly, the wreck tumbles and spits sparks, haulers cross far off
// on their lanes with their engines lit, and a line of blinking buoys marks the way out from the dock.
// The layout is made once from a fixed seed; numbers in FIELD. A big ship's data (17s) may put it somewhere else (`field`: how
// far it is moved, and where the wreck lies then): the same rocks, but nothing that is lit or on its way.
const FIELD = {
  seed: 7177,
  rocks: 46, // how many
  box: [130, 560, -230, 230, -90, 90], // where they lie: x0, x1, y0, y1, z0, z1 (the dock is at 62, 16, 1)
  size: [1.4, 9], // smallest and largest radius
  fuel: 0.2, // share with glowing fuel veins
  far: 900, // drawn out to this far
  hurt: 2.5, // hull lost per m/s you hit a rock at, above 6 m/s
  wreck: { at: [300, -140, 26], spin: 0.04 },
  lanes: [
    { from: [-500, 700, 160], to: [1400, 640, 120], speed: 9, ship: "hauler" },
    { from: [1500, -760, -140], to: [-600, -700, -90], speed: 7, ship: "hauler" },
  ],
  buoys: { from: [80, 16, 4], step: 55, n: 5 },
};
const FD = { rocks: [], wreck: [], solids: [], traffic: [], buoys: [], at: null };
// where the field lies now: null round the station, or a big ship's own { by: [x, y, z], wreck: [x, y, z] }
const fieldAt = () => (BIG.on ? BIG.on.field : bigDue() ? SF.on.big.field : null) || null;
// a seeded random number in [0, 1)
function fieldRand() {
  FD.s = (FD.s * 16807) % 2147483647;
  return FD.s / 2147483647;
}
// a lumpy rock of radius r: a heart and a ring of boxes stuck round it, dark grey and blue-black, maybe fuel veins
function rockModel(r, fuel) {
  const R = fieldRand,
    col = () => [14, 14, 13, 15, 7][(R() * 5) | 0],
    boxes = [[-r * 0.7, r * 0.7, -r * 0.6, r * 0.6, -r * 0.55, r * 0.55, col()]];
  for (let i = 0; i < 6; i++) {
    const c = [(R() - 0.5) * r, (R() - 0.5) * r, (R() - 0.5) * r * 0.9],
      h = [r * (0.25 + R() * 0.35), r * (0.25 + R() * 0.35), r * (0.2 + R() * 0.3)];
    boxes.push([c[0] - h[0], c[0] + h[0], c[1] - h[1], c[1] + h[1], c[2] - h[2], c[2] + h[2], col()]);
  }
  if (fuel)
    for (let i = 0; i < 3; i++) {
      const a = R() * 6.28,
        z = (R() - 0.5) * r * 0.6,
        x = Math.cos(a) * r * 0.72,
        y = Math.sin(a) * r * 0.62,
        w = r * 0.12;
      boxes.push([x - w, x + w, y - w, y + w, z - r * 0.3, z + r * 0.3, 26]);
    }
  return { boxes };
}
// a basis turned about an axis by an angle (for things that spin)
function spunBasis(B, ax, a) {
  const c = Math.cos(a),
    s = Math.sin(a);
  return { f: turnAbout(B.f, null, ax, c, s), r: turnAbout(B.r, null, ax, c, s), u: turnAbout(B.u, null, ax, c, s) };
}
// lay the field out, once
function buildField() {
  FD.s = FIELD.seed;
  FD.at = fieldAt();
  const R = fieldRand,
    by = FD.at ? FD.at.by : [0, 0, 0],
    [x0, x1, y0, y1, z0, z1] = FIELD.box;
  FD.rocks = [];
  for (let i = 0; i < FIELD.rocks; i++) {
    const r = FIELD.size[0] + (FIELD.size[1] - FIELD.size[0]) * R() ** 2.2,
      fuel = R() < FIELD.fuel;
    FD.rocks.push({
      p: [by[0] + x0 + (x1 - x0) * R(), by[1] + y0 + (y1 - y0) * R(), by[2] + z0 + (z1 - z0) * R()],
      r,
      M: rockModel(r, fuel),
      B0: basis3(R() * 6.28, (R() - 0.5) * 3),
      ax: norm3([R() - 0.5, R() - 0.5, R() - 0.5]),
      spin: (0.05 + R() * 0.35) / Math.sqrt(r),
    });
  }
  // the wreck: a hauler broken in three, the pieces drifting a little apart, dark, a few lights still blinking
  const H = SHIPS.hauler.boxes,
    cut = [
      [H.filter(b => b[1] <= -4), [-6, -2, 1], 0.3],
      [H.filter(b => b[0] > -4 && b[1] <= 9), [0, 0, 0], -0.15],
      [H.filter(b => b[0] > 9), [7, 3, -2], 0.5],
    ];
  FD.wreck = cut
    .map(([bs, off, tilt], i) => {
      // each piece turns about its own middle
      const c = [0, 2, 4].map(k => bs.reduce((n, b) => n + (b[k] + b[k + 1]) / 2, 0) / bs.length),
        boxes = bs.map(b => [
          b[0] - c[0],
          b[1] - c[0],
          b[2] - c[1],
          b[3] - c[1],
          b[4] - c[2],
          b[5] - c[2],
          b[6] >= 16 ? 15 : b[6],
        ]); // its lights dead
      return { boxes, off: off.map((v, k) => v + c[k]), tilt, i };
    })
    .map(({ boxes, off, tilt, i }) => ({
      M: { boxes: [...boxes, [-0.3, 0.3, -0.3, 0.3, 1.2, 1.5, 18, "blink"]] },
      off,
      r: 9,
      B0: basis3(0.6 + tilt, tilt * 0.6, tilt),
      ax: norm3([0.3, 1, 0.2 + i * 0.3]),
      phase: i * 2.1,
    }));
  for (const o of FD.wreck) o.p = (FD.at ? FD.at.wreck : FIELD.wreck.at).map((v, i) => v + o.off[i]);
  FD.solids = [...FD.rocks, ...FD.wreck];
  FD.traffic = FD.at ? [] : FIELD.lanes.map(l => ({ ...l, M: SHIPS[l.ship], t: R() }));
  const b = FIELD.buoys;
  FD.buoys = FD.at
    ? []
    : Array.from({ length: b.n }, (_, i) => ({ p: [b.from[0] + i * b.step, b.from[1], b.from[2]], phase: i * 0.7 }));
}
const BUOY_M = {
  boxes: [
    [-0.15, 0.15, -0.15, 0.15, -0.8, 0.6, 14],
    [-0.35, 0.35, -0.35, 0.35, -0.2, 0.2, 15],
    [-0.12, 0.12, -0.12, 0.12, 0.6, 0.85, 19, "blink"],
  ],
};
// how a rock or a piece of the wreck is turned now (they spin in place)
const fieldTurn = o => spunBasis(o.B0, o.ax, TIME * (o.spin ?? FIELD.wreck.spin) + (o.phase || 0));
// every solid thing out here as a sphere (centre p, radius r): rocks, and the wreck's pieces
function fieldSolids() {
  if (!FD.solids.length || FD.at !== fieldAt()) buildField();
  return FD.solids;
}
// where a traffic ship is on its lane now (it goes back to the start once it's crossed)
function lanePos(l) {
  const L = Math.hypot(l.to[0] - l.from[0], l.to[1] - l.from[1], l.to[2] - l.from[2]),
    k = (l.t + (TIME * l.speed) / L) % 1;
  return [0, 1, 2].map(i => l.from[i] + (l.to[i] - l.from[i]) * k);
}
// is it near enough to the view to be worth drawing (and on the screen side of the camera)
function fieldSeen(p, r) {
  const dx = p[0] - EC.x,
    dy = p[1] - EC.y,
    dz = p[2] - EC.z,
    cz = dx * EC.f[0] + dy * EC.f[1] + dz * EC.f[2];
  if (cz < -r || dx * dx + dy * dy + dz * dz > FIELD.far * FIELD.far) return 0;
  return Math.max(0.01, cz);
}
// draw it all; returns halos for the bloom (fuel veins, buoy lamps, traffic engines)
function drawField(dt) {
  const halos = [];
  for (const o of fieldSolids()) {
    const p = o.p,
      cz = fieldSeen(p, o.r);
    if (!cz) continue;
    if ((o.r * EC.fv) / cz < 1.2) {
      const q = evaProj(...p);
      if (q) px(q[0], q[1], shade(14, 1.5, 0, 0));
      continue;
    }
    drawModel(o.M, p, fieldTurn(o), { dark: o.off ? 0.3 : -0.25, phase: o.phase || 0 });
  }
  // sparks from the wreck's torn edges, now and then
  if (dt && Math.random() < dt * 3) {
    const w = FD.wreck[(Math.random() * 3) | 0],
      p = w.p;
    sparkAt(p[0] + (Math.random() - 0.5) * 6, p[1] + (Math.random() - 0.5) * 3, p[2] + (Math.random() - 0.5) * 3, 6, 19, 3, 0.7);
  }
  for (const b of FD.buoys) {
    if (!fieldSeen(b.p, 1)) continue;
    drawModel(BUOY_M, b.p, basis3(0, 0), { phase: b.phase });
    const q = evaProj(b.p[0], b.p[1], b.p[2] + 0.75);
    if (q && Math.sin(TIME * 4 + b.phase) >= 0.2) halos.push({ x: q[0], y: q[1], z: 0, r: 5 * RS, i: 1, c: [255, 170, 80] });
  }
  for (const l of FD.traffic) {
    const p = lanePos(l),
      dir = norm3([l.to[0] - l.from[0], l.to[1] - l.from[1], l.to[2] - l.from[2]]);
    if (!fieldSeen(p, 20)) continue;
    const B = squareUp({ f: dir, u: [0, 0, 1], r: [0, 0, 0] });
    drawModel(l.M, p, B, { phase: l.t * 9 });
    if (dt)
      shipPlume(
        l,
        l.M,
        p,
        B,
        dir.map(v => v * l.speed),
        0.5,
        dt,
      );
  }
  return halos;
}
// does a line from a (unit direction d, length l) pass through a rock or the wreck
function fieldBlocks(a, d, l) {
  for (const o of fieldSolids()) if (raySphere(a, d, o.p, o.r * 0.8) < l) return true;
  return false;
}
// a round's step into a rock or the wreck: sparks and chips off it, and the round is spent
function fieldHit(s, d, step) {
  for (const o of fieldSolids()) {
    const p = o.p;
    if (Math.abs(p[0] - s.x) > o.r + step || Math.abs(p[1] - s.y) > o.r + step) continue;
    const t = raySphere([s.x, s.y, s.z], d, p, o.r * 0.8);
    if (t > step) continue;
    const at = [s.x + d[0] * t, s.y + d[1] * t, s.z + d[2] * t];
    sparkAt(...at, s.big ? 8 : 4, 19, 4, 0.35);
    fxBurst(chipKind(14), ...at, 4, 4, 1.2, { dir: norm3([at[0] - p[0], at[1] - p[1], at[2] - p[2]]), spread: 0.8 });
    return true;
  }
  return false;
}
// a ship (or anything with x, y, z, vx, vy, vz) touching a rock: pushed out and bounced off; returns how hard it hit
function fieldBump(s, pad) {
  for (const o of fieldSolids()) {
    const p = o.p,
      dx = s.x - p[0],
      dy = s.y - p[1],
      dz = s.z - p[2],
      d = Math.hypot(dx, dy, dz),
      R = o.r * 0.85 + pad;
    if (d >= R || d < 0.01) continue;
    const n = [dx / d, dy / d, dz / d],
      vn = s.vx * n[0] + s.vy * n[1] + s.vz * n[2];
    s.x += n[0] * (R - d);
    s.y += n[1] * (R - d);
    s.z += n[2] * (R - d);
    if (vn >= 0) return 0;
    s.vx -= n[0] * vn * 1.5;
    s.vy -= n[1] * vn * 1.5;
    s.vz -= n[2] * vn * 1.5;
    return -vn;
  }
  return 0;
}
// your runner against the rocks: a scrape, or a real hit if you come in fast
function shipBumpField() {
  const v = fieldBump(SH, 1.6);
  if (v < 1) return;
  sparkAt(SH.x, SH.y, SH.z, 10 + v, 19, 5, 0.6, [SH.vx, SH.vy, SH.vz]);
  sfx("impact", Math.min(1, 0.3 + v * 0.04));
  if (v > 6) shipHit([0, (Math.random() - 0.5) * 2, -0.35], (v - 6) * FIELD.hurt);
}
// a cutter's heading bent away from a rock in its way ahead
function steerClear(e, want) {
  const f = e.B.f;
  for (const o of fieldSolids()) {
    const p = o.p,
      to = [p[0] - e.x, p[1] - e.y, p[2] - e.z],
      ahead = dot3(to, f);
    if (ahead < 0 || ahead > o.r + 30) continue;
    const side = [to[0] - f[0] * ahead, to[1] - f[1] * ahead, to[2] - f[2] * ahead],
      miss = Math.hypot(...side);
    if (miss > o.r + 5) continue;
    const away = miss > 0.01 ? side.map(v => -v / miss) : e.B.u;
    return norm3([want[0] + away[0] * 1.5, want[1] + away[1] * 1.5, want[2] + away[2] * 1.5]);
  }
  return bigClear(e, want); // and its own big ship (17s)
}
// the seekers against the rocks: they burst on whatever they meet
function seekersVsField() {
  for (const s of SF.seekers)
    if (s.l > 0 && fieldNear(s)) {
      s.l = 0;
      shipBoom(s.x, s.y, s.z, [0, 0, 0], 0.4);
    }
}
// is a point inside a rock or the wreck
function fieldNear(s) {
  return fieldSolids().some(o => {
    const p = o.p;
    return Math.hypot(s.x - p[0], s.y - p[1], s.z - p[2]) < o.r * 0.85 + 0.4;
  });
}

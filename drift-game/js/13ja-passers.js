// ===== passers: the many who only go about, near and far down a great hall (level key `passers`) =====
// Someone carries a bundle along a gallery, stands a while, comes back for the next. Real bodies (the gaits of 03-voxels, one footfall a tread on
// the stairs), no scene, no talk: a dozen cost less than one life scene. When their place comes apart (`passersRun`) they drop what they do and
// run to the end of their way, the last ones to the last place, and stay there.
//   passers: { looks: [LOOK parts], list: [{ look, way: [[x, y], ...], speed, rest: [min, max], load, at, stay }] }
// way: from the place they fetch things to the place they bring them (and flee to); load: they carry a bundle on the way there; at: how far along
// they start (0 to 1); stay: they only stand (one spot, `fa`), until they run. Tuned in PASSER.
const PASSER = { list: [], run: false, sets: {}, speed: 0.95, flee: 2.3, turn: 6, room: 0.55, aside: 0.8 };
// everybody at the start of their day (after every room reset)
function passersPut() {
  const D = LEVEL.passers;
  PASSER.run = false;
  PASSER.list = [];
  if (!D) return;
  for (const [i, e] of D.list.entries()) {
    const d = { ...e, way: e.way.map(p => [p[0] + (hsh(i, 5, 73) - 0.5) * 0.4, p[1] + (hsh(i, 6, 73) - 0.5) * 0.4]) }, // (not all on one line)
      legs = d.way.slice(1).map((p, k) => Math.hypot(p[0] - d.way[k][0], p[1] - d.way[k][1])),
      long = legs.reduce((a, b) => a + b, 0),
      key = LEVEL.id + d.look;
    PASSER.sets[key] = PASSER.sets[key] || { look: { ...LOOK, belt: 14, cy: {}, ...D.looks[d.look] } };
    const o = { ...d, i, legs, long, set: PASSER.sets[key], s: (d.at || 0) * long, dir: d.load === false ? -1 : 1, wait: d.stay ? 1e9 : hsh(i, 1, 71) * 3, ph: i * 0.37, mv: false, fa: d.fa || 0, vx: 0, vy: 0 }; // prettier-ignore
    passerAt(o);
    PASSER.list.push(o);
  }
}
on("reset", passersPut);
// where they are: `s` cells along their way; true when that moved them
function passerAt(o) {
  let s = o.s,
    k = 0;
  while (k < o.legs.length - 1 && s > o.legs[k]) s -= o.legs[k++];
  const a = o.way[k],
    b = o.way[k + 1] || a,
    u = o.legs[k] ? clamp(s / o.legs[k], 0, 1) : 0;
  o.x = a[0] + (b[0] - a[0]) * u + (o.ax || 0);
  o.y = a[1] + (b[1] - a[1]) * u + (o.ay || 0);
  o.to = o.legs[k] ? Math.atan2(b[1] - a[1], b[0] - a[0]) : o.fa;
}
// you stand in their way: they step out round you (ax, ay: how far off their way they are), to the side with room; past you they
// come back to it. No room on either side: they wait, as before
function passerAside(o, d, dt) {
  const ux = Math.cos(o.to) * (o.dir < 0 ? -1 : 1),
    uy = Math.sin(o.to) * (o.dir < 0 ? -1 : 1),
    dx = P.x - o.x + (o.ax || 0),
    dy = P.y - o.y + (o.ay || 0), // you, from their place on the way
    on = dx * ux + dy * uy,
    off = dy * ux - dx * uy;
  let want = 0;
  if (o.wait <= 0 && !o.stay && on > -0.35 && on < 1.5 && Math.abs(off) < PASSER.room) {
    const k = [off > 0 ? -1 : 1, off > 0 ? 1 : -1].map(q => off + q * PASSER.room);
    const [bx, by] = [o.x - (o.ax || 0), o.y - (o.ay || 0)],
      free = w =>
        [0.2, 1].every(
          q =>
            spotFree(bx + ux * on * q - uy * w, by + uy * on * q + ux * w, 0.2) &&
            Math.abs(cellRise(bx - uy * w, by + ux * w) - cellRise(bx, by)) < 0.2,
        );
    want = k.find(free) ?? 0;
  }
  const now = (o.ay || 0) * ux - (o.ax || 0) * uy,
    v = clamp(want - now, -PASSER.aside * dt, PASSER.aside * dt);
  o.ax = -uy * (now + v);
  o.ay = ux * (now + v);
  o.clear = want !== 0;
}
// it is time to go: all of them run for the end of their way
const passersRun = () => (PASSER.run = true);
// a frame of all of them: along their way, round its corners, a wait at each end; they stop for you, and you for them (BLOCKERS)
on("tick", ({ dt }) => {
  for (const o of PASSER.list) {
    const x = o.x,
      y = o.y;
    const d = Math.hypot(o.x - P.x, o.y - P.y),
      last = PASSER.run && o.s >= o.long;
    if (PASSER.run && o.dir < 0) o.dir = 1;
    passerAside(o, d, dt);
    if (d < 2.4) BLOCKERS.push({ x: o.x, y: o.y, r: 0.2 });
    if (o.wait > 0 && !(PASSER.run && o.wait > 1.6)) o.wait -= dt;
    else if (PASSER.run && o.wait > 1.6)
      o.wait = hsh(o.i, 2, 71) * 1.6; // (each looks up in their own time)
    else if (
      !last &&
      o.long &&
      !(!o.clear && d < PASSER.room + 0.2 && Math.cos(Math.atan2(P.y - o.y, P.x - o.x) - o.to - (o.dir < 0 ? Math.PI : 0)) > 0.3)
    ) {
      const want = o.to + (o.dir < 0 ? Math.PI : 0),
        off = Math.atan2(Math.sin(want - o.fa), Math.cos(want - o.fa)),
        v = (PASSER.run ? PASSER.flee * (0.85 + hsh(o.i, 3, 71) * 0.3) : (o.speed || 1) * PASSER.speed) * dt;
      o.fa += clamp(off, -PASSER.turn * dt, PASSER.turn * dt);
      if (Math.abs(off) < 1.1) {
        // (a big turn is made on the spot, then they go)
        o.s = clamp(o.s + v * o.dir, 0, o.long);
        passerAt(o);
      }
      if ((o.s <= 0 && o.dir < 0) || (o.s >= o.long && o.dir > 0)) {
        const [a, b] = o.rest || [2, 7];
        o.wait = PASSER.run ? 0 : a + Math.random() * (b - a);
        o.dir = -o.dir;
        if (PASSER.run) ((o.dir = 1), (o.fa = o.to));
      }
    }
    // the feet: by the ground covered (03d), a footfall a tread on a flight
    const dx = o.x - x,
      dy = o.y - y;
    walkPhase(
      o,
      dx,
      dy,
      Math.hypot(dx, dy),
      gaitAdvance(o, dx, dy, dt, o.ph, { fa: o.fa, kind: PASSER.run ? "run" : null, r: 0.22 }),
    );
  }
});
// they are drawn with everybody else (13-walkview drawBodies)
function passersDraw() {
  for (const o of PASSER.list) {
    if (!voxSeen(o.x, o.y, 0.8) || yardHidesBody(o.x, o.y)) continue;
    const bag = o.dir > 0 && o.load !== false && !o.stay && !(PASSER.run && o.i % 3),
      low = PASSER.run && !o.mv && o.s >= o.long && o.i % 2,
      settle = low || bag ? null : gaitSettle(o),
      pace = o.gait === "run" || o.gait === "brisk" ? o.gait : null,
      b = settle
        ? { m: poseModel(o.set, settle), oz: 0 }
        : bodyPose(o.set, o.ph, o.mv, false, low ? 1 : 0, stairMode(o) || pace, bag ? "package" : null),
      [ox, oy] = gaitOffset(o, o.ph);
    drawVox(b.m, o.x + ox, o.y + oy, o.fa, false, b.oz, [0, 0], personLight(o.x, o.y));
    if (bag) drawVox(STAGE_ITEMS.bundle, o.x + Math.cos(o.fa) * 0.17, o.y + Math.sin(o.fa) * 0.17, o.fa, false, 0.5 + b.oz);
  }
}

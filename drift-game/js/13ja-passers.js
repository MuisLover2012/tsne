// ===== passers: the many who only go about, near and far down a great hall (level key `passers`) =====
// Someone carries a bundle along a gallery, stands a while, comes back for the next. Real bodies (the gaits of 03-voxels, one footfall a tread on
// the stairs), no scene, no talk: a dozen cost less than one life scene. When their place comes apart (`passersRun`) they drop what they do and
// run to the end of their way, the last ones to the last place, and stay there.
//   passers: { looks: [LOOK parts], list: [{ look, way: [[x, y], ...], speed, rest: [min, max], load, at, stay }] }
// way: from the place they fetch things to the place they bring them (and flee to); load: they carry a bundle on the way there; at: how far along
// they start (0 to 1); stay: they only stand (one spot, `fa`), until they run. Tuned in PASSER.
const PASSER = { list: [], run: false, sets: {}, speed: 0.95, flee: 2.3, turn: 6, room: 0.55 };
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
  o.x = a[0] + (b[0] - a[0]) * u;
  o.y = a[1] + (b[1] - a[1]) * u;
  o.to = o.legs[k] ? Math.atan2(b[1] - a[1], b[0] - a[0]) : o.fa;
}
// it is time to go: all of them run for the end of their way
const passersRun = () => (PASSER.run = true);
// a frame of all of them: along their way, round its corners, a wait at each end; they stop for you, and you for them (BLOCKERS)
on("tick", ({ dt }) => {
  for (const o of PASSER.list) {
    const d = Math.hypot(o.x - P.x, o.y - P.y),
      last = PASSER.run && o.s >= o.long;
    if (PASSER.run && o.dir < 0) o.dir = 1;
    o.mv = false;
    if (d < 2.4) BLOCKERS.push({ x: o.x, y: o.y, r: 0.2 });
    if (o.wait > 0 && !(PASSER.run && o.wait > 1.6)) o.wait -= dt;
    else if (PASSER.run && o.wait > 1.6)
      o.wait = hsh(o.i, 2, 71) * 1.6; // (each looks up in their own time)
    else if (
      !last &&
      o.long &&
      !(d < PASSER.room + 0.2 && Math.cos(Math.atan2(P.y - o.y, P.x - o.x) - o.to - (o.dir < 0 ? Math.PI : 0)) > 0.3)
    ) {
      const want = o.to + (o.dir < 0 ? Math.PI : 0),
        off = Math.atan2(Math.sin(want - o.fa), Math.cos(want - o.fa)),
        v = (PASSER.run ? PASSER.flee * (0.85 + hsh(o.i, 3, 71) * 0.3) : (o.speed || 1) * PASSER.speed) * dt,
        [x, y] = [o.x, o.y];
      o.fa += clamp(off, -PASSER.turn * dt, PASSER.turn * dt);
      if (Math.abs(off) < 1.1) {
        // (a big turn is made on the spot, then they go)
        o.s = clamp(o.s + v * o.dir, 0, o.long);
        passerAt(o);
        const m = Math.hypot(o.x - x, o.y - y);
        o.mv = true;
        walkPhase(o, o.x - x, o.y - y, m, m * stepsPerMetre(m / dt));
      }
      if ((o.s <= 0 && o.dir < 0) || (o.s >= o.long && o.dir > 0)) {
        const [a, b] = o.rest || [2, 7];
        o.wait = PASSER.run ? 0 : a + Math.random() * (b - a);
        o.dir = -o.dir;
        if (PASSER.run) ((o.dir = 1), (o.fa = o.to));
      }
    }
  }
});
// they are drawn with everybody else (13-walkview drawBodies)
function passersDraw() {
  for (const o of PASSER.list) {
    if (!voxSeen(o.x, o.y, 0.8) || yardHidesBody(o.x, o.y)) continue;
    const bag = o.dir > 0 && o.load !== false && !o.stay && !(PASSER.run && o.i % 3),
      run = PASSER.run && o.mv,
      low = PASSER.run && !o.mv && o.s >= o.long && o.i % 2,
      b = bodyPose(o.set, o.ph, o.mv, false, low ? 1 : 0, run ? "run" : stairMode(o), bag ? "package" : null);
    drawVox(b.m, o.x, o.y, o.fa, false, b.oz, [0, 0], personLight(o.x, o.y));
    if (bag) drawVox(STAGE_ITEMS.bundle, o.x + Math.cos(o.fa) * 0.17, o.y + Math.sin(o.fa) * 0.17, o.fa, false, 0.5 + b.oz);
  }
}

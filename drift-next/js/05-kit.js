// ===== kit: the parts places are built from. Every part is laid against what holds it, so nothing hangs in the air =====
// A wall face: `side` says which way the wall looks ("N": it stands north of you and looks south, and so on), `line` where its face
// is, from a to b along it. put(u0, v0, d0, u1, v1, d1, colour, o): u along the wall, v up, d out of the wall into the room.
function wallFace(room, side, line) {
  const out = { N: 1, S: -1, W: 1, E: -1 }[side],
    alongX = side === "N" || side === "S";
  return (u0, v0, d0, u1, v1, d1, c, o) =>
    alongX
      ? room.box(u0, v0, line + out * d0, u1, v1, line + out * d1, c, o)
      : room.box(line + out * d0, v0, u0, line + out * d1, v1, u1, c, o);
}
const STEEL = [0.36, 0.36, 0.42],
  DARK = [0.13, 0.15, 0.24],
  RIM = [0.62, 0.45, 0.28];
// a hull wall between a and b, h high, `holes` [[a, b, top]] left open for doors: a dark core with two rows of plates standing proud
function hullWall(room, side, line, a, b, h, holes = [], o = {}) {
  const put = wallFace(room, side, line),
    parts = [];
  let u = a;
  for (const [p, q, top] of [...holes].sort((m, n) => m[0] - n[0])) {
    if (p > u) parts.push([u, p, 0]);
    parts.push([p, q, top]);
    u = q;
  }
  if (b > u) parts.push([u, b, 0]);
  for (const [p, q, top] of parts) {
    put(p, top, -0.2, q, h, 0, DARK, { wear: 0.4 }); // the core
    if (top) continue;
    put(p, 0, 0, q, 0.16, 0.05, 15, { wear: 0.8 }); // the skirting
    const n = Math.max(1, Math.round((q - p) / (o.plate || 1.5))),
      w = (q - p) / n;
    for (let i = 0; i < n; i++)
      for (const [v0, v1] of [
        [0.2, 1.16],
        [1.22, 2.12],
      ]) {
        const u0 = p + i * w + 0.03,
          u1 = p + (i + 1) * w - 0.03;
        put(u0, v0, 0, u1, v1, 0.035, o.c || STEEL, { wear: 0.6 });
        for (const x of [u0 + 0.06, u1 - 0.11])
          for (const v of [v0 + 0.07, v1 - 0.12]) put(x, v, 0.035, x + 0.05, v + 0.05, 0.047, RIM, { solid: false }); // bolts
      }
  }
  put(a, 2.18, 0, b, 2.3, 0.09, 15, { wear: 0.7, solid: false }); // the rail the ceiling's edge sits on
  put(a, 2.3, 0, b, 2.33, 0.07, RIM, { solid: false });
  return put;
}
// a floor of deck plates and a ceiling of dark ones, over the cells x0..x1, z0..z1
function deckAndRoof(room, x0, z0, x1, z1, h, o = {}) {
  const s = o.plate || 1.2,
    nx = Math.max(1, Math.round((x1 - x0) / s)),
    nz = Math.max(1, Math.round((z1 - z0) / s));
  room.box(x0, -0.3, z0, x1, -0.012, z1, 0, { wear: 0.2 });
  room.box(x0, h, z0, x1, h + 0.25, z1, [0.09, 0.1, 0.17], { wear: 0.2 });
  for (let i = 0; i < nx; i++)
    for (let j = 0; j < nz; j++) {
      const a = lerp(x0, x1, i / nx),
        b = lerp(x0, x1, (i + 1) / nx),
        c = lerp(z0, z1, j / nz),
        d = lerp(z0, z1, (j + 1) / nz);
      room.box(a + 0.012, -0.05, c + 0.012, b - 0.012, 0, d - 0.012, o.c || [0.27, 0.28, 0.35], { kind: "deck", wear: 0.7 });
      room.box(a + 0.03, h - 0.04, c + 0.03, b - 0.03, h, d - 0.03, [0.17, 0.18, 0.26], { wear: 0.5, solid: false });
    }
}
// a lamp panel in the ceiling, with its light
function ceilingLamp(room, x, z, h, o = {}) {
  const w = o.w || 0.9,
    d = o.d || 0.36,
    c = o.c || [1, 0.74, 0.46];
  room.box(x - w / 2 - 0.06, h - 0.09, z - d / 2 - 0.06, x + w / 2 + 0.06, h - 0.03, z + d / 2 + 0.06, 15, { solid: false });
  const face = room.box(
    x - w / 2,
    h - 0.105,
    z - d / 2,
    x + w / 2,
    h - 0.08,
    z + d / 2,
    c.map(v => 0.6 + v * 0.4),
    { glow: 0.3, solid: false },
  );
  return room.lamp(x, h - 0.13, z, { ...o, c, face });
}
// a sliding door in a wall that runs along x: the frame in `room`, the leaf a mover that slides into the wall
function slideDoor(rooms, movers, x, z, o = {}) {
  const w = 1,
    top = 2.05,
    f = rooms[0];
  for (const [a, b] of [
    [x - w / 2 - 0.14, x - w / 2],
    [x + w / 2, x + w / 2 + 0.14],
  ])
    f.box(a, 0, z - 0.27, b, top + 0.12, z + 0.27, 14, { wear: 0.8 });
  f.box(x - w / 2, top, z - 0.27, x + w / 2, top + 0.12, z + 0.27, 14, { wear: 0.8 });
  f.box(x - w / 2, -0.05, z - 0.27, x + w / 2, 0.004, z + 0.27, 15, { kind: "deck" }); // the sill
  const d = new Mover(o.name || "door", f, [x, 0, z]);
  const c = o.c || [0.8, 0.41, 0.2];
  d.box(-w / 2, 0.006, -0.03, w / 2, top - 0.005, 0.03, c, { wear: 0.8 });
  for (const s of [-1, 1]) {
    d.box(-0.28, 1.5, 0.03 * s, 0.28, 1.72, 0.045 * s, 0, { kind: "rubber", solid: false });
    d.box(-0.38, 0.9, 0.03 * s, -0.31, 1.25, 0.07 * s, 13, { solid: false });
    d.box(-0.42, 0.12, 0.03 * s, 0.42, 0.3, 0.04 * s, 4, { kind: "hazard", solid: false });
  }
  Object.assign(d, { shut: x, open: 0, want: o.open ? 1 : 0, locked: !!o.locked, wide: w - 0.06 });
  d.open = d.want;
  d.tick = dt => doorTick(d, dt);
  doorTick(d, 0);
  movers.push(d);
  return d;
}

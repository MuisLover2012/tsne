// ===== kit: the parts places are built from. Every part is laid against what holds it, so nothing hangs in the air =====
// A wall face: `side` says which way the wall looks ("N": it stands north of you and looks south, and so on), `line` where its face
// is, from a to b along it. put(u0, v0, d0, u1, v1, d1, colour, o): u along the wall (east or south), v up, d out of the wall into the
// room. put.dir: 1 when u runs to the right as you look at the wall, -1 when it runs to the left (writing needs to know)
function wallFace(room, side, line) {
  const out = { N: 1, S: -1, W: 1, E: -1 }[side],
    alongX = side === "N" || side === "S",
    put = (u0, v0, d0, u1, v1, d1, c, o) => {
      if (c === BLACK && (!o || o.rim === undefined)) o = { ...o, rim: 0 }; // (a hollow has no worn edge)
      return alongX
        ? room.box(u0, v0, line + out * d0, u1, v1, line + out * d1, c, o)
        : room.box(line + out * d0, v0, u0, line + out * d1, v1, u1, c, o);
    };
  return Object.assign(put, { side, line, room, dir: side === "N" || side === "E" ? 1 : -1 });
}
const STEEL = [0.36, 0.36, 0.42],
  DARK = [0.13, 0.15, 0.24],
  RIM = [0.62, 0.45, 0.28],
  BLACK = [0.06, 0.065, 0.1],
  WORN = [0.44, 0.42, 0.44],
  AMBER = [1, 0.62, 0.26],
  SOFT = { solid: false };
// the frame of four bars round a panel, `w` wide, standing out to d
function panelFrame(put, u0, v0, u1, v1, w, d, c, o = SOFT) {
  put(u0, v0, 0, u1, v0 + w, d, c, o);
  put(u0, v1 - w, 0, u1, v1, d, c, o);
  put(u0, v0 + w, 0, u0 + w, v1 - w, d, c, o);
  put(u1 - w, v0 + w, 0, u1, v1 - w, d, c, o);
}
// four bolts in the corners of a panel whose face stands at d
function panelBolts(put, u0, v0, u1, v1, d, c = RIM) {
  if (u1 - u0 < 0.3) return;
  for (const u of [u0 + 0.05, u1 - 0.09])
    for (const v of [v0 + 0.06, v1 - 0.1]) put(u, v, d, u + 0.04, v + 0.04, d + 0.012, c, SOFT);
}
// the kinds of panel a wall is filled with
const PANELS = {
  // a thick plate with bolts
  plate(put, a, b, u, v, c) {
    put(a, b, 0, u, v, 0.045, c, { wear: 0.6 });
    panelBolts(put, a, b, u, v, 0.045);
  },
  // two thinner plates, one over the other, with a pressed middle
  pressed(put, a, b, u, v, c) {
    put(a, b, 0, u, v, 0.03, c, { wear: 0.7 });
    put(a + 0.14, b + 0.14, 0.03, u - 0.14, v - 0.14, 0.05, c, { wear: 0.7, solid: false });
    panelBolts(put, a, b, u, v, 0.03);
  },
  // a deep vent with slats
  louvre(put, a, b, u, v, c) {
    panelFrame(put, a, b, u, v, 0.07, 0.06, c);
    put(a + 0.07, b + 0.07, 0, u - 0.07, v - 0.07, 0.004, BLACK, SOFT);
    for (let q = b + 0.11; q < v - 0.1; q += 0.085) put(a + 0.07, q, 0.004, u - 0.07, q + 0.035, 0.05, WORN, SOFT);
  },
  // upright bars before a dark hollow
  bars(put, a, b, u, v, c) {
    panelFrame(put, a, b, u, v, 0.06, 0.065, c);
    put(a + 0.06, b + 0.06, 0, u - 0.06, v - 0.06, 0.004, BLACK, SOFT);
    const n = Math.max(2, Math.round((u - a) / 0.16));
    for (let i = 1; i < n; i++) {
      const q = lerp(a + 0.06, u - 0.06, i / n);
      put(q - 0.025, b + 0.06, 0.004, q + 0.025, v - 0.06, 0.05, WORN, SOFT);
    }
  },
  // an access hatch: a smaller door in a frame, two hinges and a pull
  hatch(put, a, b, u, v, c) {
    put(a, b, 0, u, v, 0.025, c, { wear: 0.6 });
    const m = [a + 0.16, b + 0.12, u - 0.16, v - 0.12];
    panelFrame(put, ...m, 0.035, 0.055, 15);
    put(m[0] + 0.05, m[1] + 0.05, 0.025, m[2] - 0.05, m[3] - 0.05, 0.05, WORN, { solid: false, wear: 0.9 });
    for (const q of [m[1] + 0.12, m[3] - 0.2]) put(m[0] + 0.02, q, 0.05, m[0] + 0.09, q + 0.08, 0.07, RIM, SOFT);
    const y = (m[1] + m[3]) / 2;
    put(m[2] - 0.13, y - 0.09, 0.05, m[2] - 0.1, y + 0.09, 0.085, RIM, SOFT);
  },
};
// a hull wall between a and b, h high, `holes` [[a, b, top, foot]] left open for doors (foot 0) and windows: a dark core, a skirting, two
// rows of panels standing proud, a rail, and a band under the ceiling. o.plate: a panel's width; o.c: its colour; o.mix: how many
// panels are something else than a plate (0 to 1), o.plain [[a, b]]: where they must be plates because something hangs there; o.top: where the rail sits; o.core: how thick the wall is behind its face
function hullWall(room, side, line, a, b, h, holes = [], o = {}) {
  const put = wallFace(room, side, line),
    top = o.top || 2.18,
    core = o.core ?? 0.2,
    cut = side === "E" || side === "W" ? 0.09 : 0, // (the rails of walls along z stop at the rails of the others)
    inA = p => (p === a ? p + cut : p),
    inB = q => (q === b ? q - cut : q),
    parts = [];
  let u = a;
  for (const [p, q, t, f] of [...holes].sort((m, n) => m[0] - n[0])) {
    if (p > u) parts.push([u, p, 0]);
    parts.push([p, q, t, f || 0]);
    u = q;
  }
  if (b > u) parts.push([u, b, 0]);
  for (const [p, q, t, f] of parts) {
    put(p, t || -0.1, -core, q, h, 0, DARK, { wear: 0.4 });
    if (f) put(p, -0.1, -core, q, f, 0, DARK, { wear: 0.4 });
    if (t && !f) continue;
    if (f && top - t > 0.25) PANELS.plate(put, p + 0.03, t + 0.08, q - 0.03, top - 0.06, o.c || STEEL); // over a window
    put(inA(p), 0, 0, inB(q), 0.16, 0.06, 15, { wear: 0.8 });
    const p0 = p === a && cut ? p + 0.05 : p,
      q0 = q === b && cut ? q - 0.05 : q,
      n = Math.max(1, Math.round((q0 - p0) / (o.plate || 1.4))),
      w = (q0 - p0) / n;
    if (q - p < 0.12) continue;
    const rows = f ? [[0.2, Math.min(1.12, f - 0.04)]] : [[0.2, 1.12], [1.2, top - 0.06]]; // prettier-ignore
    for (let i = 0; i < n; i++)
      rows.forEach(([v0, v1], row) => {
        const r = hash(line * 7.3 + p + i * 3.7 + row * 1.9 + (alongKey[side] || 0)),
          odd = r < (o.mix ?? 0.3) && !(o.plain || []).some(z => p0 + (i + 1) * w > z[0] && p0 + i * w < z[1]),
          kind =
            o.kind || (!odd || w < 0.5 ? (r > 0.7 ? "pressed" : "plate") : ["louvre", "bars", "hatch"][Math.floor(r * 97) % 3]);
        PANELS[kind](put, p0 + i * w + 0.03, v0, p0 + (i + 1) * w - 0.03, v1, o.c || STEEL);
      });
    if (!f) put(inA(p), 1.14, 0, inB(q), 1.18, 0.021, BLACK, SOFT); // the groove between the rows, with a cable in it
  }
  put(a + cut, top, 0, b - cut, top + 0.12, 0.09, 15, { wear: 0.7, solid: false });
  put(a + cut, top + 0.12, 0, b - cut, top + 0.15, 0.07, RIM, SOFT);
  if (h - top > 0.3) {
    const n = Math.max(1, Math.round((b - a) / 1.1));
    for (let i = 0; i < n; i++) {
      const p = lerp(a, b, i / n) + 0.02,
        q = lerp(a, b, (i + 1) / n) - 0.02;
      put(i || !cut ? p : p + 0.03, top + 0.18, 0, q, h - 0.03, 0.025, [0.2, 0.21, 0.29], SOFT);
    }
  }
  return put;
}
const alongKey = { N: 0, S: 11, W: 23, E: 37 };
// a floor of deck plates and a ceiling of dark ones, over the cells x0..x1, z0..z1. o.roof: its ceiling plates' colour; o.kind: "deck" or "steel"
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
        d = lerp(z0, z1, (j + 1) / nz),
        r = hash(a * 3.3 + c * 5.1);
      const col = (o.c || [0.27, 0.28, 0.35]).map(v => v * (0.9 + 0.2 * r));
      room.box(a + 0.012, -0.05, c + 0.012, b - 0.012, 0, d - 0.012, col, { kind: o.kind || "deck", wear: 0.7 });
      room.box(a + 0.03, h - 0.04, c + 0.03, b - 0.03, h, d - 0.03, o.roof || [0.17, 0.18, 0.26], { wear: 0.5, solid: false });
      if (o.vents && r < o.vents) roofGrille(room, (a + b) / 2, (c + d) / 2, h - 0.04);
    }
}
// a grille in the ceiling
function roofGrille(room, x, z, y, w = 0.7, d = 0.4) {
  room.box(x - w / 2, y - 0.02, z - d / 2, x + w / 2, y, z + d / 2, BLACK, SOFT);
  for (let q = -w / 2 + 0.03; q < w / 2 - 0.02; q += 0.09) room.box(x + q, y - 0.05, z - d / 2 + 0.03, x + q + 0.04, y - 0.02, z + d / 2 - 0.03, STEEL, SOFT); // prettier-ignore
  room.box(x - w / 2, y - 0.05, z - d / 2, x + w / 2, y - 0.02, z - d / 2 + 0.03, STEEL, SOFT);
  room.box(x - w / 2, y - 0.05, z + d / 2 - 0.03, x + w / 2, y - 0.02, z + d / 2, STEEL, SOFT);
}
// a floor grating: bars in a frame, a finger thick, lying on the plates
function floorGrate(room, x0, z0, x1, z1) {
  const f = [0.3, 0.27, 0.28],
    o = { solid: false, wear: 0.9 };
  room.box(x0 + 0.03, 0, z0 + 0.03, x1 - 0.03, 0.006, z1 - 0.03, BLACK, o);
  room.box(x0, 0, z0, x1, 0.022, z0 + 0.04, f, o);
  room.box(x0, 0, z1 - 0.04, x1, 0.022, z1, f, o);
  room.box(x0, 0, z0 + 0.04, x0 + 0.04, 0.022, z1 - 0.04, f, o);
  room.box(x1 - 0.04, 0, z0 + 0.04, x1, 0.022, z1 - 0.04, f, o);
  for (let x = x0 + 0.1; x < x1 - 0.1; x += 0.12) room.box(x, 0.004, z0 + 0.03, x + 0.055, 0.018, z1 - 0.03, f, o);
}
// a flat strip of hazard paint on the floor
const hazardStrip = (room, x0, z0, x1, z1) =>
  room.box(x0, 0, z0, x1, 0.007, z1, [0.86, 0.6, 0.22], { kind: "hazard", wear: 0.8, solid: false });
// a lamp panel in the ceiling, with its light. o.dead: no light, a dark glass; o.flicker: 0 to 1, how often it fails (lampFlicker, each tick)
function ceilingLamp(room, x, z, h, o = {}) {
  const w = o.w || 0.9,
    d = o.d || 0.36,
    c = o.c || [1, 0.74, 0.46],
    y = h - 0.04;
  room.box(x - w / 2 - 0.07, y - 0.05, z - d / 2 - 0.07, x + w / 2 + 0.07, y, z + d / 2 + 0.07, 15, SOFT);
  for (const s of [-1, 1]) room.box(x + s * (w / 2 + 0.05) - 0.02, y - 0.075, z - d / 2 - 0.07, x + s * (w / 2 + 0.05) + 0.02, y - 0.05, z + d / 2 + 0.07, RIM, SOFT); // prettier-ignore
  const glass = o.dead ? [0.16, 0.17, 0.2] : c.map(v => 0.55 + v * 0.45),
    face = room.box(x - w / 2, y - 0.07, z - d / 2, x + w / 2, y - 0.05, z + d / 2, glass, o.dead ? { kind: "rubber", solid: false } : { glow: 0.3, solid: false }); // prettier-ignore
  if (o.dead) {
    room.box(x - w * 0.1, y - 0.074, z - d / 2, x - w * 0.08, y - 0.07, z + d / 2, BLACK, { solid: false, turn: [0, 0.5, 0] }); // its crack
    return null;
  }
  return room.lamp(x, y - 0.1, z, { ...o, c, face, t: hash(x) * 5 });
}
// a failing lamp: on for a while, then a stutter
function lampFlicker(l, dt) {
  l.t += dt;
  const n = Math.floor(l.t * 14),
    bad = hash(Math.floor(l.t * 0.9) * 1.7 + l.at[0]) < l.flicker,
    on = bad && hash(n * 0.77 + l.at[0]) < 0.55 ? 0.12 : 1;
  l.on = on * (0.94 + 0.06 * Math.sin(l.t * 31));
}
// a small caged wall lamp on its own box, its light looking out and down. (u, v) its middle; o.lamp false: glow only; o.dead
function wallLamp(put, u, v, o = {}) {
  const c = o.c || AMBER,
    s = o.size || 1;
  put(u - 0.09 * s, v - 0.13 * s, 0, u + 0.09 * s, v + 0.13 * s, 0.056, 15, SOFT);
  const face = put(u - 0.055 * s, v - 0.09 * s, 0.05, u + 0.055 * s, v + 0.09 * s, 0.1, o.dead ? [0.2, 0.2, 0.22] : c.map(q => 0.4 + q * 0.6), o.dead ? { kind: "rubber", solid: false } : { glow: o.glow || 0.16, solid: false }); // prettier-ignore
  for (const q of [-0.05, 0, 0.05])
    put(u - 0.075 * s, v + (q - 0.008) * s, 0.05, u + 0.075 * s, v + (q + 0.008) * s, 0.115, WORN, SOFT);
  put(u - 0.09 * s, v + 0.11 * s, 0.05, u + 0.09 * s, v + 0.13 * s, 0.15, 15, SOFT);
  if (o.lamp === false) face.lampless = true;
  if (o.dead || o.lamp === false) return null;
  const out = { N: [0, 0, 1], S: [0, 0, -1], W: [1, 0, 0], E: [-1, 0, 0] }[put.side],
    at = put.side === "N" || put.side === "S" ? [u, v, put.line + out[2] * 0.17] : [put.line + out[0] * 0.17, v, u],
    k = Math.hypot(1, 0.75);
  return put.room.lamp(...at, { dir: [out[0] / k, -0.75 / k, out[2] / k], power: 1.3, reach: 3.2, cone: 150, ...o, c, face });
}
// a pipe from a to b along one axis, r thick, as two crossed bars so its edges read round; o.joints: a flange every so many metres
function pipe(room, a, b, r, c = STEEL, o = {}) {
  const ax = [0, 1, 2].find(k => Math.abs(a[k] - b[k]) > 1e-6) ?? 0,
    [i, j] = [0, 1, 2].filter(k => k !== ax),
    bar = (p, q, wi, wj, col) => {
      const lo = [0, 0, 0],
        hi = [0, 0, 0];
      ((lo[ax] = p), (hi[ax] = q));
      ((lo[i] = a[i] - wi), (hi[i] = a[i] + wi), (lo[j] = a[j] - wj), (hi[j] = a[j] + wj));
      room.box(...lo, ...hi, col, { solid: !!o.solid, wear: o.wear ?? 0.7, kind: o.kind });
    },
    [p, q] = [Math.min(a[ax], b[ax]), Math.max(a[ax], b[ax])];
  bar(p, q, r, r * 0.55, c);
  bar(p + 0.0015, q - 0.0015, r * 0.55, r * 0.99, c);
  bar(p + 0.003, q - 0.003, r * 0.82, r * 0.8, c);
  if (o.joints) for (let t = p + o.joints / 2; t < q; t += o.joints) (bar(t - 0.035, t + 0.035, r * 1.35, r * 0.9, 15), bar(t - 0.033, t + 0.033, r * 0.9, r * 1.33, 15)); // prettier-ignore
}
// a pipe through the points, with a thicker knee at every bend and a collar where it goes into a wall at each end
function pipeRun(room, pts, r, c, o = {}) {
  for (let i = 0; i + 1 < pts.length; i++) pipe(room, pts[i], pts[i + 1], r, c, o);
  pts.forEach((p, i) => {
    const k = r * (i && i < pts.length - 1 ? 1.25 : 1.5);
    room.box(p[0] - k, p[1] - k, p[2] - k, p[0] + k, p[1] + k, p[2] + k, i && i < pts.length - 1 ? c || STEEL : 15, SOFT);
  });
}
// a cable from a to b, hanging `sag` lower in the middle, in a few straight pieces end to end
function cable(room, a, b, sag = 0, c = BLACK, r = 0.012) {
  const n = sag > 0.004 ? clamp(Math.ceil(sag * 40), 4, 12) : 1,
    at = i => {
      const t = i / n;
      return [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - 4 * sag * t * (1 - t), lerp(a[2], b[2], t)];
    };
  let p = at(0);
  if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 1e-6) return void room.box(a[0] - r, a[1], a[2] - r, a[0] + r, b[1], a[2] + r, c, { kind: "rubber", solid: false }); // prettier-ignore
  for (let i = 1; i <= n; i++) {
    const q = at(i),
      d = q.map((v, k) => v - p[k]),
      l = Math.hypot(...d) / 2 + r * 0.6,
      m = q.map((v, k) => (v + p[k]) / 2);
    room.box(m[0] - r, m[1] - r, m[2] - l, m[0] + r, m[1] + r, m[2] + l, c, { kind: "rubber", solid: false, turn: [-Math.asin(d[1] / Math.hypot(...d)), Math.atan2(d[0], d[2]), 0] }); // prettier-ignore
    p = q;
  }
}
// the leaf of a berth door: steel painted orange, an inset, a window slit, a kick strip, a number, a bar handle each side
function doorLeaf(d, w, top, c, o = {}) {
  const inset = c.map(v => v * 0.82);
  d.box(-w / 2, 0.006, -0.026, w / 2, top - 0.005, 0.026, c, { wear: 0.8 });
  for (const s of [-1, 1]) {
    const f = (x0, y0, z0, x1, y1, z1, col, p) => d.box(x0, y0, z0 * s, x1, y1, z1 * s, col, { solid: false, ...p });
    // stiles and rails round two sunk fields
    f(-w / 2, 0.006, 0.026, -w / 2 + 0.1, top - 0.005, 0.036, c, { wear: 0.9 });
    f(w / 2 - 0.1, 0.006, 0.026, w / 2, top - 0.005, 0.036, c, { wear: 0.9 });
    f(-w / 2 + 0.1, top - 0.14, 0.026, w / 2 - 0.1, top - 0.005, 0.036, c, { wear: 0.9 });
    f(-w / 2 + 0.1, 1.28, 0.026, w / 2 - 0.1, 1.4, 0.036, c, { wear: 0.9 });
    f(-w / 2 + 0.1, 0.36, 0.026, w / 2 - 0.1, 0.44, 0.036, c, { wear: 0.9 });
    f(-0.26, 1.5, 0.026, 0.26, 1.76, 0.034, 15);
    f(-0.22, 1.54, 0.034, 0.22, 1.72, 0.038, [0.07, 0.09, 0.2], { kind: "rubber" });
    f(-0.36, 0.5, 0.026, 0.36, 1.22, 0.029, inset, { wear: 1 });
    f(-0.42, 0.08, 0.026, 0.42, 0.32, 0.04, [0.3, 0.27, 0.27], { wear: 1 });
    // the handle: two feet and a bar you can close a hand round
    for (const y of [0.92, 1.21]) f(-0.36, y, 0.026, -0.33, y + 0.03, 0.06, 15);
    f(-0.362, 0.9, 0.058, -0.328, 1.26, 0.082, 13, { wear: 0.9 });
    if (o.n !== undefined) glyphRow((u0, v0, d0, u1, v1, d1, col, p) => f(u0, v0, d0, u1, v1, d1, col, p), numberMarks(o.n), 0.02, 1.28, 0.036, 0.11, [0.95, 0.72, 0.42], s > 0 ? 1 : -1); // prettier-ignore
  }
}
// a sliding door in a wall that runs along x: `rooms` [north of the wall, south of it] each get their half of the frame (one room: both),
// the leaf is a mover that slides into the wall. o: name, c, open (0 to 1), locked, n (its number), slide (1 east, -1 west), stuck
function slideDoor(rooms, movers, x, z, o = {}) {
  const w = 1,
    top = 2.05,
    main = rooms.length > 1 && o.main ? rooms[1] : rooms[0];
  for (const s of [-1, 1]) {
    const f = rooms.length > 1 ? rooms[s < 0 ? 0 : 1] : rooms[0],
      b = (x0, y0, z0, x1, y1, z1, c, p) => f.box(x + x0, y0, z + z0 * s, x + x1, y1, z + z1 * s, c, p);
    for (const q of [-1, 1]) {
      b((q * w) / 2, 0, 0.05, q * (w / 2 + 0.14), top + 0.12, 0.29, 14, { wear: 0.8 });
      b((q * w) / 2, 0, 0.03, q * (w / 2 + 0.14), top + 0.12, 0.05, BLACK);
      b(q * (w / 2 + 0.03), 0.1, 0.29, q * (w / 2 + 0.11), top, 0.305, [0.5, 0.48, 0.5], { wear: 1, solid: false });
      for (const y of [0.3, 1, 1.7]) b(q * (w / 2 + 0.05), y, 0.305, q * (w / 2 + 0.09), y + 0.04, 0.317, RIM, SOFT);
    }
    b(-w / 2, top, 0.03, w / 2, top + 0.12, 0.29, 14, { wear: 0.8 });
    b(-w / 2 - 0.14, top + 0.12, 0.05, w / 2 + 0.14, top + 0.15, 0.3, RIM, { wear: 1 });
    b(-w / 2, -0.05, 0, w / 2, 0.004, 0.29, 15, { kind: "deck" });
    for (const q of [-1, 1]) b(-w / 2, 0.004, q * 0.02 + 0.035, w / 2, 0.012, q * 0.02 + 0.045, RIM, SOFT);
  }
  const d = new Mover(o.name || "door", main, [x, 0, z]);
  doorLeaf(d, w, top, o.c || [0.82, 0.4, 0.19], o);
  Object.assign(d, {
    shut: x,
    open: 0,
    want: o.open || 0,
    locked: !!o.locked,
    wide: (o.slide || 1) * (w - 0.06),
    stuck: !!o.stuck,
    n: o.n,
  });
  d.touch = [[-0.345, 1.08, 0.082, 0, 0, 1], [-0.345, 1.08, -0.082, 0, 0, -1]]; // prettier-ignore
  d.open = d.want;
  d.tick = dt => doorTick(d, dt);
  doorTick(d, 0);
  movers.push(d);
  return d;
}
// a leaf that turns on an upright hinge at `at` (a locker door): build it from its hinge; `shut` and `wide` are angles (radians)
function hingeLeaf(name, room, movers, at, shut, wide) {
  const d = new Mover(name, room, at);
  Object.assign(d, { want: 0, open: 0, turns: true });
  d.tick = dt => {
    d.open += clamp(d.want - d.open, -dt * 1.5, dt * 1.5);
    const a = shut + smooth(d.open) * wide,
      c = Math.cos(a),
      s = Math.sin(a);
    if (d.angle === a) return;
    d.angle = a;
    d.mat = new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, ...at, 1]);
    d.was = null; // (its shadow moves too)
  };
  d.tick(0);
  movers.push(d);
  return d;
}
// ---- the made-up script. Print: small block marks for plates and labels. Hand: joined strokes for signs ----
// marks on a grid 4 wide and 5 high, each row a number of four bits; the first ten are the digits
const MARKS = [0xf999f, 0x31113, 0xe2784, 0xf171f, 0x99f41, 0xc4f1e, 0x8e99e, 0xf1248, 0x6f96f, 0x79f13, 0xa4e4a, 0xf4644, 0x9b6d9, 0x4e4a1, 0xf0f8f, 0x26a2f, 0x8c8f1, 0x5a5f4, 0xe1f8e, 0x272a5]; // prettier-ignore
const numberMarks = n => [Math.floor(n / 10) % 10, n % 10];
// some words of print, always the same for the same seed
const wordMarks = (seed, n) =>
  Array.from({ length: n }, (_, i) => (hash(seed * 3.1 + i * 7.7) < 0.17 && i ? -1 : 10 + Math.floor(hash(seed + i * 1.3) * 10)));
// a row of marks, its left end at u (its middle with o.mid), foot at v, on a face at depth d, h high, running along dir
function glyphRow(put, marks, u, v, d, h, c, dir = 1, o = {}) {
  const px = h / 5,
    at = o.mid ? -((marks.length * 5 - 1) * px) / 2 : 0;
  marks.forEach((m, i) => {
    if (m < 0) return;
    for (let r = 0; r < 5; r++) {
      const bits = (MARKS[m] >> (r * 4)) & 15;
      for (let a = 0; a < 4; a++) {
        if (!(bits & (8 >> a))) continue;
        let b = a;
        while (b < 3 && bits & (8 >> (b + 1))) b++;
        const p = at + (i * 5 + a) * px,
          q = at + (i * 5 + b + 1) * px;
        put(u + dir * p, v + r * px, d, u + dir * q, v + (r + 1) * px, d + (o.deep || 0.004), c, { solid: false, glow: o.glow, lampless: true, kind: o.glow ? undefined : "rubber" }); // prettier-ignore
        a = b;
      }
    }
  });
}
const PEN = ["0,.2 .15,1.15 .45,1.3 .42,.6 .2,0 .5,.3 .8,.62 1,.1", "0,0 .1,.45 .35,.55 .6,.4 .7,0 1,.05", "0,.5 .1,.1 .4,0 .8,.15 .9,.5 .95,.05 1,0", "0,0 .4,.6 .55,1 .35,1.05 .3,.6 .4,.05 1,.1", "0,.3 .3,.5 .7,.45 .8,.15 .5,0 .25,.2 .5,.45 1,.4", "0,.45 .3,.1 .5,-.4 .35,-.55 .2,-.3 .6,.05 1,.15"].map(g => g.split(" ").map(p => p.split(",").map(Number))); // prettier-ignore
// a word in joined strokes (a sign's lettering): w wide from u, baseline v, letters h high, drawn in squares of px
function penWord(put, seed, u, v, w, h, d, c, dir = 1, o = {}) {
  const px = o.px || 0.022,
    n = o.n || 6,
    gw = w / (n + 0.6),
    pts = [],
    cells = new Set();
  for (let i = 0; i < n; i++) {
    const wide = i ? gw : gw * 1.6,
      at = i ? gw * (i + 0.6) : 0;
    for (const [a, b] of PEN[i ? 1 + Math.floor(hash(seed * 2.3 + i) * 5) : 0]) pts.push([at + a * wide, b * h]);
  }
  pts.push([w * 0.98, -h * 0.2], [w * 0.5, -h * 0.32], [w * 0.1, -h * 0.18]);
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p0, p1, p2, p3] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]],
      f = (k, t) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t); // prettier-ignore
    for (let t = 0; t < 1; t += 0.04) {
      const a = Math.round(f(0, t) / px),
        b = Math.round(f(1, t) / px);
      cells.add(b * 1000 + a + 500);
      cells.add(b * 1000 + a + 501);
    }
  }
  const list = [...cells].sort((a, b) => a - b);
  for (let i = 0; i < list.length; ) {
    let j = i;
    while (list[j + 1] === list[j] + 1) j++;
    const row = Math.floor(list[i] / 1000),
      a = list[i] - row * 1000 - 500,
      b = list[j] - row * 1000 - 499;
    put(u + dir * a * px, v + row * px, d, u + dir * b * px, v + (row + 1) * px, d + (o.deep || 0.02), c, {
      solid: false,
      glow: o.glow,
      lampless: true,
      rim: 0,
    });
    i = j + 1;
  }
}
// a sign box on a wall: a dark case with a rim, a word that glows, and a bracket at each end. (u, v) its middle
function signBox(put, u, v, w, h, seed, o = {}) {
  const c = o.c || [1, 0.5, 0.16];
  put(u - w / 2, v - h / 2, 0.03, u + w / 2, v + h / 2, 0.15, [0.11, 0.09, 0.12], SOFT);
  const f = (a, b, p, q) => put(a, b, 0.15, p, q, 0.175, 15, SOFT);
  (f(u - w / 2, v - h / 2, u + w / 2, v - h / 2 + 0.03), f(u - w / 2, v + h / 2 - 0.03, u + w / 2, v + h / 2));
  (f(u - w / 2, v - h / 2 + 0.03, u - w / 2 + 0.03, v + h / 2 - 0.03),
    f(u + w / 2 - 0.03, v - h / 2 + 0.03, u + w / 2, v + h / 2 - 0.03));
  for (const s of [-1, 1])
    put(u + s * w * 0.36 - 0.03, v - h / 2 - 0.03, 0, u + s * w * 0.36 + 0.03, v + h / 2 + 0.03, 0.03, RIM, SOFT);
  const inner = w - 0.2;
  penWord(put, seed, u - put.dir * (inner / 2), v - h * 0.16, inner, h * 0.36, 0.15, c, put.dir, { glow: o.dead ? 0 : o.glow || 0.13, px: o.px, n: o.n }); // prettier-ignore
}
// a small steel plate with a number in the made-up digits, screwed to a wall. (u, v) its middle
function numberPlate(put, u, v, n, o = {}) {
  const d = o.d || 0.045;
  put(u - 0.13, v - 0.085, 0, u + 0.13, v + 0.085, d + 0.012, [0.56, 0.56, 0.6], { wear: 0.9, solid: false });
  put(u - 0.115, v - 0.07, d + 0.012, u + 0.115, v + 0.07, d + 0.016, [0.16, 0.17, 0.22], SOFT);
  glyphRow(put, numberMarks(n), u, v - 0.05, d + 0.016, 0.1, [0.98, 0.76, 0.46], put.dir, { mid: true });
}
// a sheet of paper on a wall: lines of print, a pin or tape. (u, v) its middle
function paperSheet(put, u, v, w, h, seed, o = {}) {
  const d = o.d ?? 0.045,
    c = o.c || [0.72, 0.68, 0.58];
  put(u - w / 2, v - h / 2, d, u + w / 2, v + h / 2, d + 0.004, c, { kind: "cloth", solid: false });
  if (o.head) put(u - w / 2 + 0.02, v + h / 2 - 0.055, d + 0.004, u + w / 2 - 0.02, v + h / 2 - 0.025, d + 0.007, o.head, SOFT);
  const px = 0.012,
    n = Math.floor((w - 0.04) / (px * 5));
  for (let y = v + h / 2 - (o.head ? 0.1 : 0.06) - 0.03, i = 0; y > v - h / 2 + 0.02; y -= px * 7.5, i++) {
    // small print: words as short bars, so a sheet costs a dozen boxes and not hundreds
    let q = -w / 2 + 0.02;
    while (q < w / 2 - 0.04) {
      const l = Math.min(0.03 + hash(seed + i * 5 + q * 91) * 0.07, w / 2 - 0.02 - q);
      if (i && y - px * 7.5 <= v - h / 2 + 0.02 && q > 0) break;
      put(u + put.dir * q, y, d + 0.004, u + put.dir * (q + l), y + px * 2.4, d + 0.006, o.ink || [0.24, 0.2, 0.22], SOFT);
      q += l + 0.02;
    }
    if (n < 0) break;
  }
  put(u - 0.012, v + h / 2 - 0.025, d + 0.004, u + 0.012, v + h / 2 - 0.004, d + 0.016, o.pin || [0.7, 0.2, 0.22], SOFT);
}
// a structural rib on a wall, from the floor to the ceiling: plinth, web with bolts, cap, and a slit of light (o.dark: without)
function wallRib(put, u, h, o = {}) {
  const w = 0.17,
    c = [0.31, 0.31, 0.37];
  put(u - w - 0.05, 0, 0, u + w + 0.05, 0.3, 0.25, 15, { wear: 0.9 });
  put(u - w, 0.3, 0, u + w, h - 0.22, 0.2, c, { wear: 0.8 });
  put(u - w - 0.05, h - 0.22, 0, u + w + 0.05, h, 0.26, 15, { wear: 0.7 });
  for (const s of [-1, 1])
    put(u + s * (w - 0.03) - 0.03, 0.34, 0.2, u + s * (w - 0.03) + 0.03, h - 0.26, 0.225, WORN, { wear: 1, solid: false });
  for (const v of [0.42, h - 0.42])
    for (const s of [-1, 1]) put(u + s * 0.08 - 0.02, v, 0.2, u + s * 0.08 + 0.02, v + 0.04, 0.215, RIM, SOFT);
  put(u - 0.045, 0.72, 0.2, u + 0.045, 1.96, 0.206, BLACK, SOFT);
  put(u - 0.024, 0.76, 0.206, u + 0.024, 1.92, 0.214, o.dark ? [0.2, 0.17, 0.15] : [1, 0.6, 0.24], o.dark ? SOFT : { glow: o.glow || 0.1, solid: false, lampless: true }); // prettier-ignore
}
// a beam across the ceiling between two ribs (along z, at x), with two flanges
function roofBeam(room, x, z0, z1, h) {
  room.box(x - 0.09, h - 0.2, z0, x + 0.09, h, z1, [0.22, 0.23, 0.31], { wear: 0.7, solid: false });
  room.box(x - 0.17, h - 0.23, z0, x + 0.17, h - 0.2, z1, [0.3, 0.3, 0.36], { wear: 0.9, solid: false });
}
// a window slot in a wall: its frame and a thick sill; what you see through it is another room (see shaft).
// The wall needs a hole [u - w / 2, u + w / 2, top, foot] where it stands
function windowSlot(put, u, foot, top, w) {
  const t = 0.05,
    a = u - w / 2,
    b = u + w / 2;
  for (const [p, q, r, s] of [
    [a - t, foot - t, b + t, foot + 0.004],
    [a - t, top - 0.004, b + t, top + t],
    [a - t, foot, a + 0.004, top],
    [b - 0.004, foot, b + t, top],
  ])
    put(p, q, -0.195, r, s, 0.07, 15, { wear: 0.9, solid: false });
  put(a - t, foot - t - 0.03, 0, b + t, foot - t, 0.11, RIM, { wear: 1, solid: false });
  put(u - 0.015, foot, -0.12, u + 0.015, top, -0.09, 15, SOFT);
}
// the dark shaft behind the berths: a room you only look into, with ribs, pipes and other people's lit windows on its far side
function shaft(room, side, x0, x1, near, far, h0, h1) {
  const [a, b] = [Math.min(near, far), Math.max(near, far)];
  room.box(x0, h0 - 0.2, a, x1, h0, b, BLACK, SOFT);
  room.box(x0, h1, a, x1, h1 + 0.2, b, BLACK, SOFT);
  for (const x of [x0, x1]) room.box(x - 0.1, h0, a, x + 0.1, h1, b, BLACK, SOFT);
  const put = wallFace(room, side, far);
  put(x0, h0, -0.2, x1, h1, 0, [0.07, 0.08, 0.13], SOFT);
  for (let x = x0 + 1.4; x < x1; x += 2.8) put(x, h0, 0, x + 0.3, h1, 0.4, [0.1, 0.12, 0.19], SOFT);
  for (const y of [0.4, 3.2]) put(x0, y, 0, x1, y + 0.16, 0.24, [0.1, 0.12, 0.19], SOFT);
  for (let x = x0 + 2, i = 0; x < x1 - 1; x += 0.7, i++)
    for (let y = h0 + 0.35, j = 0; y < h1 - 0.4; y += 0.7, j++) {
      const r = hash(i * 7.1 + j * 13.7 + near),
        inRib = (x - x0 - 1.4 + 28) % 2.8 < 0.35 || (x - x0 - 1.4 + 28) % 2.8 > 2.35;
      if (r > 0.3 || inRib || Math.abs(y - 0.4) < 0.3 || Math.abs(y - 3.2) < 0.3) continue;
      const c = [[1, 0.6, 0.25], [1, 0.72, 0.42], [0.35, 0.7, 0.75], [1, 0.55, 0.2]][Math.floor(r * 13.2)]; // prettier-ignore
      put(x, y, 0, x + 0.34, y + 0.2, 0.03, c.map(v => v * (0.4 + 0.5 * hash(r * 9))), { glow: 0.03, solid: false, lampless: true }); // prettier-ignore
      put(x - 0.03, y - 0.05, 0, x + 0.37, y, 0.07, [0.14, 0.15, 0.2], SOFT);
    }
}
// a puddle: a flat dark skin of water, in a few overlapping pieces so its edge is ragged
function puddle(room, x, z, w, d, c = [0.05, 0.08, 0.12]) {
  for (let i = 0; i < 6; i++) {
    const a = hash(x + i * 1.7) - 0.5,
      b = hash(z + i * 2.9) - 0.5,
      k = 0.35 + 0.3 * hash(i + x * z);
    room.box(x + a * w * 0.6 - w * k * 0.5, 0, z + b * d * 0.6 - d * (0.9 - k) * 0.5, x + a * w * 0.6 + w * k * 0.5, 0.003 + i * 0.0014, z + b * d * 0.6 + d * (0.9 - k) * 0.5, c, { wet: 1, rim: 0, wear: 0.1, solid: false }); // prettier-ignore
  }
}
// a room of tiles (a washroom): grey joints, tiles 20 cm wide standing a little proud, a darker row at hip height, a lip under the ceiling.
// holes: for each side the doors, as for hullWall
function tiledRoom(room, x0, z0, x1, z1, h, holes, c) {
  deckAndRoof(room, x0, z0, x1, z1, h, { plate: 0.5, kind: "steel", c: [0.25, 0.29, 0.33] });
  const s = 0.25;
  for (const [side, line, a, b] of [
    ["N", z0, x0, x1],
    ["S", z1, x0, x1],
    ["W", x0, z0, z1],
    ["E", x1, z0, z1],
  ]) {
    const put = wallFace(room, side, line),
      gaps = holes[side] || [];
    let u = a;
    for (const [p, q, t] of [...gaps, [b, b, h]]) {
      if (p > u) put(u, -0.1, -0.2, p, h, 0, [0.12, 0.14, 0.18], { wear: 0.3, rim: 0 });
      if (q > p) put(p, t, -0.2, q, h, 0, [0.12, 0.14, 0.18], { wear: 0.3, rim: 0 });
      u = q;
    }
    const nx = Math.round((b - a) / s),
      ny = Math.floor((h - 0.1) / s);
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < ny; j++) {
        const p = lerp(a, b, i / nx) + 0.008,
          q = lerp(a, b, (i + 1) / nx) - 0.008,
          v = 0.05 + j * s,
          r = hash(line * 3 + i * 5.7 + j * 11.3 + alongKey[side]);
        if (r < 0.012) continue; // (one has fallen off)
        const k = (j === 4 ? 0.62 : 0.9) + 0.2 * r;
        // tiles are cut to fit round a door: what is left of one beside it, else what is left over it
        const paint = c.map(w => w * k),
          top = v + s - 0.016,
          gap = gaps.find(g => q > g[0] && p < g[1] && v < g[2]),
          tile = (p, v, q) =>
            q - p > 0.012 && top - v > 0.012 && put(p, v, 0, q, top, 0.01, paint, { solid: false, wear: 0.35, rim: 0.15 });
        if (!gap) tile(p, v, q);
        else {
          tile(p, v, Math.min(q, gap[0] - 0.004));
          tile(Math.max(p, gap[1] + 0.004), v, q);
          tile(Math.max(p, gap[0] - 0.004), gap[2] + 0.004, Math.min(q, gap[1] + 0.004));
        }
      }
    const lip = side === "E" || side === "W" ? 0.04 : 0;
    put(a + lip, h - 0.1, 0, b - lip, h, 0.04, 15, SOFT);
  }
}
// sparks that jump out of `at` now and then and fall; `lamp` (may be null) flashes with them. dz: which way they fly (1 south, -1 north)
function sparks(at, room, lamp, every, dz = 1) {
  const bits = Array.from({ length: 7 }, () => {
    const m = new Mover("spark", room, at);
    m.box(-0.008, -0.008, -0.008, 0.008, 0.008, 0.008, [1, 0.8, 0.5], {
      glow: 0.5,
      solid: false,
      lampless: true,
      noShadow: true,
    });
    m.hidden = true;
    m.fx = true;
    (room.fx ||= []).push(m);
    return m;
  });
  let t = every,
    n = 0;
  if (lamp) lamp.on = 0.4;
  return dt => {
    t -= dt;
    if (lamp) lamp.on = t > every - 0.25 && hash(Math.floor(t * 30)) > 0.4 ? 1 : 0.4;
    if (t < 0) {
      t = every * (0.4 + hash(++n));
      bits.forEach((m, i) => {
        m.hidden = false;
        m.at.splice(0, 3, ...at);
        m.v = [(hash(n * 3 + i) - 0.5) * 1.6, hash(n + i * 7) * 1.6, dz * (0.3 + hash(n * 5 + i) * 1.1)];
      });
      if (lamp) t = Math.max(t, every - 0.01);
      if (typeof sfx === "function") sfx("spark", at, 0.5);
    }
    for (const m of bits) {
      if (m.hidden) continue;
      m.v[1] -= 6 * dt;
      for (let k = 0; k < 3; k++) m.at[k] += m.v[k] * dt;
      if (m.at[1] < 0.01) m.hidden = true;
    }
  };
}
// a drop that swells at `at` and falls to height y1, every so many seconds
function drip(at, y1, room, every) {
  const m = new Mover("drop", room, at);
  m.box(-0.007, -0.014, -0.007, 0.007, 0.01, 0.007, [0.45, 0.55, 0.62], { solid: false, wet: 1, noShadow: true });
  m.fx = true;
  (room.fx ||= []).push(m);
  let t = 0,
    v = 0;
  return dt => {
    t += dt;
    if (t < every) return;
    v += 9.8 * dt;
    m.at[1] -= v * dt;
    if (m.at[1] > y1) return;
    if (typeof sfx === "function") sfx("drip", at, 0.3);
    m.at[1] = at[1];
    t = v = 0;
  };
}
// a pipe that comes down a wall from height v to the floor, with a joint, two straps and a red hand wheel you could turn
function valvePipe(put, u, v, o = {}) {
  const r = o.r || 0.045,
    c = o.c || [0.3, 0.32, 0.34],
    [side, line, room] = [put.side, put.line, put.room],
    out = side === "N" || side === "W" ? 1 : -1,
    d = 0.13,
    p = y => (side === "N" || side === "S" ? [u, y, line + out * d] : [line + out * d, y, u]);
  pipe(room, p(0), p(v), r, c, { solid: true });
  for (const y of [0.35, 1.7])
    (put(u - 0.08, y, 0, u + 0.08, y + 0.05, 0.03, 15, SOFT),
      put(u - 0.06, y + 0.01, 0.03, u + 0.06, y + 0.04, d + r + 0.012, 15, SOFT));
  put(u - 0.075, 1.0, 0.055, u + 0.075, 1.2, d + 0.075, 15, SOFT);
  put(u - 0.015, 1.085, d + 0.075, u + 0.015, 1.115, d + 0.127, WORN, SOFT);
  const w = o.wheel || [0.62, 0.2, 0.13],
    [a, b] = [d + 0.115, d + 0.13];
  put(u - 0.09, 1.09, a, u + 0.09, 1.11, b, w, SOFT);
  put(u - 0.01, 1.01, a + 0.001, u + 0.01, 1.19, b + 0.001, w, SOFT);
  for (const s of [-1, 1]) (put(u + s * 0.08, 1.05, a - 0.003, u + s * 0.1, 1.15, b + 0.003, w, SOFT), put(u - 0.05, 1.1 + s * 0.08, a - 0.003, u + 0.05, 1.1 + s * 0.1, b + 0.003, w, SOFT)); // prettier-ignore
  put(u - 0.1, 0, 0.03, u + 0.1, 0.05, 0.23, 15, SOFT);
}
// a grey switch box on a wall with its tube up to height v; o.open: its lid hangs open and its insides show
function fuseBox(put, u, y, v, o = {}) {
  put(u - 0.2, y, 0, u + 0.2, y + 0.55, 0.12, [0.32, 0.34, 0.38], { wear: 0.9, solid: false });
  for (const q of [-0.1, 0.02]) put(u + q, y + 0.54, 0.02, u + q + 0.03, v, 0.1, 15, SOFT);
  if (o.open) {
    put(u - 0.17, y + 0.03, 0.12, u + 0.17, y + 0.52, 0.122, BLACK, SOFT);
    for (let i = 0; i < 8; i++)
      put(
        u - 0.14 + (i % 4) * 0.075,
        y + 0.1 + (i >> 2) * 0.2,
        0.122,
        u - 0.09 + (i % 4) * 0.075,
        y + 0.22 + (i >> 2) * 0.2,
        0.135,
        i === 5 ? [0.1, 0.08, 0.07] : [0.5, 0.45, 0.38],
        SOFT,
      );
    put(u + 0.2, y, 0.1, u + 0.215, y + 0.55, 0.46, [0.32, 0.34, 0.38], { wear: 0.9, solid: false }); // the lid
    put(u - 0.12, y + 0.36, 0.122, u + 0.05, y + 0.5, 0.124, [0.03, 0.03, 0.03], { solid: false, rim: 0 }); // soot
    return;
  }
  put(u - 0.18, y + 0.02, 0.12, u + 0.18, y + 0.53, 0.13, [0.36, 0.38, 0.43], { wear: 0.9, solid: false });
  put(u + 0.12, y + 0.22, 0.13, u + 0.145, y + 0.33, 0.15, 13, SOFT);
  put(u - 0.12, y + 0.33, 0.13, u + 0.06, y + 0.46, 0.133, [0.86, 0.6, 0.22], { kind: "hazard", solid: false });
  put(u - 0.12, y + 0.1, 0.13, u - 0.1, y + 0.12, 0.134, o.c || [1, 0.6, 0.25], { glow: 0.05, solid: false, lampless: true });
}
// a red case with a rolled hose behind its bars, for fire
function hoseCase(put, u, y) {
  const c = [0.55, 0.14, 0.12];
  put(u - 0.32, y, 0, u + 0.32, y + 0.64, 0.054, [0.12, 0.09, 0.1], SOFT);
  panelFrame(put, u - 0.34, y - 0.02, u + 0.34, y + 0.66, 0.05, 0.2, c, { solid: false, wear: 1 });
  for (const [k, d] of [[0.24, 0.13], [0.185, 0.15], [0.12, 0.165]]) for (const s of [-1, 1]) (put(u - k * 0.8, y + 0.32 + s * k - 0.022, 0.05, u + k * 0.8, y + 0.32 + s * k + 0.022, d, [0.5, 0.45, 0.34], C2), put(u + s * k - 0.022, y + 0.32 - k * 0.8, 0.05, u + s * k + 0.022, y + 0.32 + k * 0.8, d - 0.002, [0.5, 0.45, 0.34], C2)); // prettier-ignore
  put(u - 0.05, y + 0.27, 0.05, u + 0.05, y + 0.37, 0.19, 13, SOFT);
  for (const q of [-0.16, 0.14]) put(u + q, y + 0.03, 0.182, u + q + 0.02, y + 0.61, 0.194, c, SOFT);
  glyphRow(put, [11, 16, 13], u, y + 0.7, 0.045, 0.09, [0.75, 0.25, 0.18], put.dir, { mid: true });
}
const C2 = { kind: "cloth", solid: false };
// steam out of a split at `at`: small pale flecks that drift the way `dir` points and rise
function steam(at, room, dir, n = 14) {
  const puffs = Array.from({ length: n * 3 }, (_, i) => {
    const k = Math.floor(i / n),
      s = [0.009, 0.014, 0.011][k],
      m = new Mover("steam", room, at);
    m.box(
      -s,
      -s,
      -s,
      s,
      s,
      s,
      [0.5, 0.53, 0.6].map(v => v * [1, 0.85, 0.6][k]),
      { kind: "cloth", solid: false, noShadow: true, rim: 0 },
    );
    Object.assign(m, { fx: true, size: k, t: (i % n) / n });
    (room.fx ||= []).push(m);
    return m;
  });
  const go = dt =>
    puffs.forEach((m, i) => {
      m.t += dt * 0.9;
      if (m.t > 1) ((m.t -= 1), (m.spin = hash(i + (m.n = (m.n || 0) + 1) * 3.7) - 0.5));
      const t = m.t,
        q = m.spin || 0;
      m.hidden = Math.min(2, Math.floor(t * 3)) !== m.size; // one after the other: small, larger, largest
      m.at[0] = at[0] + dir[0] * t * 0.7 + q * t * 0.3;
      m.at[1] = at[1] + dir[1] * t * 0.4 + t * t * 0.55;
      m.at[2] = at[2] + dir[2] * t * (0.6 + q * 0.3);
    });
  puffs.forEach((m, i) => (m.spin = hash(i * 1.9) - 0.5));
  go(0);
  return go;
}

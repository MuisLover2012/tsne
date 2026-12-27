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
// a turn by a round the line that comes straight out of a wall
const spin = (put, a) => (put.side === "N" || put.side === "S" ? [0, 0, a] : [a, 0, 0]);
// what stands behind a panel that is gone: a dark hollow, two bars, pipes, a few loose wires
function hollow(put, a, b, u, v, seed) {
  put(a, b, 0, u, v, 0.003, BLACK, SOFT);
  for (const k of [0.22, 0.74]) put(a, lerp(b, v, k), 0.003, u, lerp(b, v, k) + 0.045, 0.014, 15, SOFT);
  const paint = [[0.15, 0.32, 0.36], [0.4, 0.22, 0.14], [0.3, 0.3, 0.35]]; // prettier-ignore
  const edges = [u - 0.2, u - 0.12, lerp(a, u, 0.7), lerp(a, u, 0.24)]; // (where a wire's side may not lie: in one plane they would flicker)
  for (let i = 0, q = a + 0.1 + 0.1 * hash(seed); q < u - 0.1; i++, q += 0.15 + 0.22 * hash(seed + i * 3.1)) {
    const r = 0.014 + 0.004 * Math.floor(hash(seed * 3 + i) * 3.99),
      c = paint[Math.floor(hash(seed + i * 5.3) * 2.99)];
    edges.push(q - r, q + r);
    put(q - r, b + 0.003 + i * 0.0014, 0.0145, q + r, v - 0.003 - i * 0.0014, 0.014 + r * 1.4, c, { solid: false, wear: 1 });
    if (hash(seed + i * 7.7) < 0.5)
      put(q - r - 0.01, lerp(b, v, 0.45), 0.003, q + r + 0.01, lerp(b, v, 0.45) + 0.04, 0.0215 + r * 1.4, 15, SOFT);
  }
  for (let i = 0; i < 4; i++) {
    const l = (v - b) * (0.35 + 0.5 * hash(seed + i * 4.4)),
      d = 0.056 + i * 0.004;
    let q = lerp(a + 0.08, u - 0.12, hash(seed * 2.1 + i * 1.9));
    while (edges.some(e => Math.abs(e - q) < 0.0015 || Math.abs(e - q - 0.011) < 0.0015)) q += 0.0032;
    edges.push(q, q + 0.011);
    put(q, v - l, 0.003, q + 0.011, v - 0.012 - i * 0.0012, d, [BLACK, [0.5, 0.17, 0.1], [0.55, 0.4, 0.16], [0.12, 0.26, 0.3]][i], { kind: "rubber", solid: false, turn: spin(put, (hash(seed + i) - 0.5) * 0.12) }); // prettier-ignore
  }
}
// the seams of a weld along the edges of a plate: dull lumps, no two alike
function weldSeam(put, a, b, u, v, d, seed) {
  const lump = (x, y, i) => {
    const k = 0.012 + 0.012 * hash(seed + i * 2.3);
    put(x - k, y - k * 0.8, d - 0.0025, x + k, y + k * 0.8, d + 0.0088 + 0.005 * hash(seed + i), [0.21, 0.19, 0.2], {
      solid: false,
      rim: 0.2,
      wear: 1,
    });
  };
  let i = 0;
  for (let x = a + 0.028; x < u - 0.027; x += 0.055, i++) (lump(x, b, i), lump(x, v, i + 50));
  for (let y = b + 0.05; y < v - 0.03; y += 0.055, i++) (lump(a, y, i + 100), lump(u, y, i + 150));
}
// water that ran down a face at depth d for years, from v1: thin streaks, darker at the top
function streaks(put, u, v1, w, l, d = 0.045, c = [0.27, 0.215, 0.19]) {
  for (let i = 0; i < 6; i++) {
    const q = u + ((i + 0.6 * hash(u * 3 + i * 1.7)) / 5.6 - 0.5) * w,
      k = 0.005 + 0.01 * hash(u + i * 2.9);
    put(q - k, v1 - l * (0.35 + 0.65 * hash(u + i * 5.1)), 0, q + k, v1, d + 0.0065 + i * 0.0009, c.map(p => p * (0.8 + 0.5 * hash(i + u))), { solid: false, rim: 0, wear: 1 }); // prettier-ignore
  }
}
// two crossing strips of tape
function tapeCross(put, u, v, l, d, c = [0.42, 0.4, 0.34]) {
  for (const [i, a] of [0.7, -0.6].entries()) put(u - l / 2, v - 0.025, d, u + l / 2, v + 0.025, d + 0.002 + i * 0.002, c, { kind: "cloth", solid: false, turn: spin(put, a) }); // prettier-ignore
}
// what the years did to a wall's panels: names as in PANELS, for hullWall's o.worn and o.hurt
const HURT = {
  // gone, but for a strip at its foot and a corner still on its bolt
  gone(put, a, b, u, v, c, seed) {
    hollow(put, a, b, u, v, seed);
    put(a, b, 0.003, lerp(a, u, 0.7), b + 0.07, 0.0362, c, { wear: 1, solid: false });
    put(a, b + 0.07, 0.003, lerp(a, u, 0.24), b + 0.13, 0.0362, c, { wear: 1, solid: false });
    put(u - 0.2, v - 0.1, 0.003, u, v, 0.072, c, { wear: 1, solid: false });
    put(u - 0.12, v - 0.16, 0.003, u, v - 0.1, 0.072, c, { wear: 1, solid: false });
    put(u - 0.09, v - 0.08, 0.072, u - 0.05, v - 0.04, 0.084, RIM, SOFT);
  },
  // hanging askew on one bolt before the hollow
  loose(put, a, b, u, v, c, seed) {
    hollow(put, a, b, u, v, seed);
    const x = put.side === "W" || put.side === "E",
      h = [a + 0.1, v - 0.08],
      p = x ? [put.line, h[1], h[0]] : [h[0], h[1], put.line],
      k = (x ? 1 : -1) * (0.05 + 0.03 * hash(seed)),
      o = { wear: 1, solid: false, turn: spin(put, k), pivot: p };
    put(a + 0.05, b + 0.1, 0.082, u - 0.08, v - 0.03, 0.105, c, o);
    put(h[0] - 0.02, h[1] - 0.02, 0, h[0] + 0.02, h[1] + 0.02, 0.118, RIM, SOFT);
  },
  // beaten in: a frame of plate, the middle pushed back to a fold
  dent(put, a, b, u, v, c, seed) {
    const f = 0.13,
      m = lerp(a + f, u - f, 0.35 + 0.3 * hash(seed)),
      P = { wear: 1, solid: false };
    panelFrame(put, a, b, u, v, f, 0.045, c, { wear: 0.8 });
    put(
      a + f,
      b + f,
      0,
      u - f,
      v - f,
      0.006,
      c.map(q => q * 0.6),
      P,
    );
    for (const [p, q, s] of [[a + f, m, 1], [m, u - f, -1]]) put(p, b + f, 0.014, q, v - f, 0.026, c, { ...P, turn: [0, s * put.dir * Math.atan(0.026 / (q - p)), 0] }); // prettier-ignore
    panelBolts(put, a, b, u, v, 0.045);
  },
  // a plate of another colour welded over a hole
  patch(put, a, b, u, v, c, seed) {
    PANELS.plate(put, a, b, u, v, c);
    const w = Math.min(0.62, (u - a) * 0.55),
      h = 0.34 + 0.16 * hash(seed),
      p = lerp(a + 0.06, u - w - 0.06, hash(seed * 1.3)),
      q = lerp(b + 0.08, v - h - 0.08, hash(seed * 2.9));
    put(p, q, 0.045, p + w, q + h, 0.056, [[0.34, 0.24, 0.19], [0.24, 0.29, 0.32], [0.42, 0.4, 0.4]][Math.floor(hash(seed * 4.1) * 2.99)], { wear: 1, solid: false }); // prettier-ignore
    weldSeam(put, p, q, p + w, q + h, 0.049, seed);
    if (q - b > 0.12) streaks(put, p + w * 0.4, q - 0.02, w * 0.7, q - b - 0.04);
  },
};
// a hull wall between a and b, h high, `holes` [[a, b, top, foot]] left open for doors (foot 0) and windows: a dark core, a skirting, two
// rows of panels standing proud, a rail, and a band under the ceiling. o.plate: a panel's width; o.c: its colour; o.mix: how many
// panels are something else than a plate (0 to 1), o.plain [[a, b]]: where they must be plates because something hangs there; o.top: where the rail sits; o.core: how thick the wall is behind its face;
// o.worn 0 to 1: how many panels the years have spoilt (HURT), o.hurt [[u, row, name]]: this one, so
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
        const own = (o.hurt || []).find(z => z[1] === row && p0 + i * w <= z[0] && p0 + (i + 1) * w > z[0]),
          bad = hash(line * 3.1 + p * 1.7 + i * 5.3 + row * 8.7 + (alongKey[side] || 0) + room.bounds[0]) < (o.worn || 0) && !(o.plain || []).some(z => p0 + (i + 1) * w > z[0] && p0 + i * w < z[1]), // prettier-ignore
          hurt = own ? own[2] : bad && w > 0.5 ? ["patch", "dent", "gone", "loose", "patch"][Math.floor(r * 83) % 5] : null;
        (HURT[hurt] || PANELS[kind])(put, p0 + i * w + 0.03, v0, p0 + (i + 1) * w - 0.03, v1, o.c || STEEL, r * 40 + i);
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
// a floor of deck plates and a ceiling of dark ones, over the cells x0..x1, z0..z1. o.roof: its ceiling plates' colour; o.kind: "deck" or "steel";
// o.gone [[x, z]]: where a ceiling plate has fallen and wires hang out; o.hang [[x, z]]: where one hangs down by its edge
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
      room.box(a + 0.012, -0.05, c + 0.012, b - 0.012, 0, d - 0.012, col, { kind: o.kind || "deck", wear: o.worn ?? 0.7 });
      const here = l => (l || []).some(q => q[0] >= a && q[0] < b && q[1] >= c && q[1] < d),
        tile = o.roof || [0.17, 0.18, 0.26];
      if (here(o.gone) || here(o.hang)) {
        room.box(a + 0.03, h - 0.003, c + 0.03, b - 0.03, h, d - 0.03, BLACK, { solid: false, rim: 0 });
        for (const k of [0.3, 0.7])
          room.box(lerp(a, b, k) - 0.03, h - 0.03, c + 0.05, lerp(a, b, k) + 0.03, h - 0.002, d - 0.07, 15, SOFT);
        room.box(a + 0.03, h - 0.045, lerp(c, d, 0.4), b - 0.03, h - 0.03, lerp(c, d, 0.4) + 0.05, [0.4, 0.22, 0.14], {
          solid: false,
          wear: 1,
        });
        for (let q = 0; q < 3; q++)
          wireLoop(room, lerp(a, b, 0.3 + 0.4 * (q % 2)) + q * 0.008, h - 0.022, lerp(c, d, 0.14 + 0.1 * q), lerp(c, d, 0.7 + 0.08 * q), 0.1 + 0.12 * hash(r * 9 + q), [BLACK, [0.45, 0.16, 0.1], [0.12, 0.26, 0.3]][q]); // prettier-ignore
        if (here(o.hang)) room.box(a + 0.05, h - 0.053, c + 0.034, b - 0.05, h - 0.024, d - 0.05, tile, { wear: 1, solid: false, turn: [0.3, 0, 0], pivot: [a, h - 0.02, c + 0.03] }); // prettier-ignore
      } else room.box(a + 0.03, h - 0.04, c + 0.03, b - 0.03, h, d - 0.03, tile, { wear: o.worn ? 0.9 : 0.5, solid: false });
      if (o.vents && r < o.vents) roofGrille(room, (a + b) / 2, (c + d) / 2, h - 0.04);
    }
}
// a wire that hangs in a loop under a ceiling at x, from z0 to z1, its ends at y: small steps end to end
function wireLoop(room, x, y, z0, z1, sag, c) {
  const n = 18,
    at = i => y - 4 * sag * (i / n) * (1 - i / n);
  for (let i = 0; i < n; i++) room.box(x - 0.007, Math.min(at(i), at(i + 1)) - 0.006, lerp(z0, z1, i / n), x + 0.007, Math.max(at(i), at(i + 1)) + 0.006, lerp(z0, z1, (i + 1) / n), c, { kind: "rubber", solid: false }); // prettier-ignore
}
// a plate welded over a hole in the floor, a finger's edge high
function floorPatch(room, x0, z0, x1, z1, c = [0.33, 0.26, 0.22]) {
  room.box(x0, 0, z0, x1, 0.006, z1, c, { wear: 1, solid: false });
  const put = (u0, v0, d0, u1, v1, d1, col, o) => room.box(u0, Math.max(0, d0), v0, u1, d1, v1, col, o);
  weldSeam(put, x0, z0, x1, z1, 0.003, x0 + z0);
  for (const x of [x0 + 0.05, x1 - 0.08])
    for (const z of [z0 + 0.05, z1 - 0.08]) room.box(x, 0.006, z, x + 0.03, 0.01, z + 0.03, RIM, SOFT);
}
// a cable along the floor from (x0, z0) to (x1, z1), taped down every half metre
function tapedCable(room, x0, z0, x1, z1) {
  cable(room, [x0, 0.008, z0], [x1, 0.008, z1], 0, BLACK, 0.008);
  const l = Math.hypot(x1 - x0, z1 - z0),
    a = Math.atan2(x1 - x0, z1 - z0);
  for (let t = 0.3; t < l; t += 0.55) {
    const x = lerp(x0, x1, t / l),
      z = lerp(z0, z1, t / l);
    room.box(x - 0.085, 0, z - 0.024, x + 0.085, 0.018, z + 0.024, [0.42, 0.4, 0.34], { kind: "cloth", solid: false, turn: [0, a + (hash(t + x0) - 0.5) * 0.5, 0] }); // prettier-ignore
  }
}
// a damp stain under a ceiling (its face at y), in a few ragged pieces
function dampStain(room, x, z, w, d, y) {
  for (let i = 0; i < 5; i++) {
    const k = 0.35 + 0.5 * hash(x + i * 1.3),
      a = x + (hash(x * 2 + i) - 0.5) * w * 0.4,
      b = z + (hash(z * 3 + i * 1.9) - 0.5) * d * 0.4;
    room.box(a - (w * k) / 2, y - 0.001 - i * 0.0011, b - (d * (1.2 - k)) / 2, a + (w * k) / 2, y + 0.004 + i * 0.0011, b + (d * (1.2 - k)) / 2, [0.13 - i * 0.012, 0.09 - i * 0.008, 0.075], { solid: false, rim: 0, wear: 1 }); // prettier-ignore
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
// a lamp panel in the ceiling, with its light. o.dead: no light, a dark glass; o.fail, o.failing: how it fails (see 06)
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
// a line of points with its corners rounded off: each corner gives way `cut` metres before and after it (never more than half a side).
// shut: the last point runs on to the first. .mid: where the line now passes each of the old points
function softLine(pts, cut, shut = false, steps = 6) {
  const out = [], n = pts.length;
  out.mid = [];
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    if (!shut && (!i || i === n - 1)) { out.push([...p]), out.mid.push([...p]); continue; } // prettier-ignore
    const side = q => { const d = q.map((v, k) => v - p[k]), l = Math.hypot(...d); return d.map((v, k) => p[k] + v * Math.min(cut / l, 0.5)); }; // prettier-ignore
    const a = side(pts[(i + n - 1) % n]), b = side(pts[(i + 1) % n]), at = t => p.map((v, k) => a[k] * (1 - t) * (1 - t) + 2 * v * t * (1 - t) + b[k] * t * t); // prettier-ignore
    for (let k = 0; k <= steps; k++) {
      const q = at(k / steps), w = out[out.length - 1];
      if (!w || Math.hypot(q[0] - w[0], q[1] - w[1], q[2] - w[2]) > 1e-3) out.push(q);
    }
    out.mid.push(at(0.5));
  }
  return out;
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
    // where the paint is gone to the steel: round the handle, at the foot, along the edges
    for (let i = 0; i < (o.bare ?? 9); i++) {
      const q = hash((o.n || 5) * 2.7 + i * 3.3 + s),
        k = hash((o.n || 5) + i * 5.9),
        low = i % 3,
        x = low === 1 ? -0.412 + 0.1 * q : -0.38 + 0.68 * q,
        y = low === 1 ? 0.78 + 0.6 * k : low ? 0.34 + 0.2 * k : 0.5 + 1.2 * k * k,
        w = 0.03 + 0.09 * hash(i * 1.7 + q),
        h = 0.02 + 0.13 * hash(i + k * 9);
      if (y < 1.77 && y + h > 1.24) continue; // (not over the number or the window)
      // (each patch's edges on a grid of its own, so no two sides lie in one plane and flicker)
      const spot = (n, x0, y0, x1, y1, d, col) => {
        const at = v => Math.floor(v / 0.03) * 0.03 + 0.0015 + (n % 28) * 0.00105;
        f(at(x0), at(y0), 0.0262, Math.max(at(x1), at(x0) + 0.03), Math.max(at(y1), at(y0) + 0.03), d, col, { rim: 0, wear: 1 });
      };
      spot(i, x, y, x + w, y + h, 0.0372 + i * 0.0018, [0.3, 0.27, 0.27].map(v => v * (0.8 + 0.4 * k))); // prettier-ignore
      spot(i + (o.bare ?? 9), x + w * 0.3, y - h * 0.4, x + w * 0.8, y, 0.0381 + i * 0.0018, [0.32, 0.2, 0.14]);
    }
    // the handle: two feet and a bar you can close a hand round
    for (const y of [0.92, 1.21]) f(-0.36, y, 0.026, -0.33, y + 0.03, 0.06, 15);
    f(-0.362, 0.9, 0.058, -0.328, 1.26, 0.082, 13, { wear: 0.9 });
    if (o.n !== undefined) digits(f, o.n, 0, 1.287, 0.036, 0.106, [0.95, 0.72, 0.42], s);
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
      // the inside of the frame, which you have before your nose when you stand in the doorway: three worn plates, a rail to hold, a small light
      const inside = (y0, z0, y1, z1, t, c, p) => b(q * (w / 2 - t), y0, z0, q * (w / 2 + 0.002), y1, z1, c, { solid: false, ...p });
      for (const [y0, y1] of [[0.14, 0.7], [0.76, 1.32], [1.38, 1.94]]) inside(y0, 0.085, y1, 0.262, 0.005, [0.47, 0.43, 0.43], { wear: 1 }); // prettier-ignore
      inside(1.0, 0.105, 1.08, 0.242, 0.013, RIM, { wear: 1 });
      inside(1.59, 0.152, 1.7, 0.168, 0.011, [1, 0.6, 0.26], { glow: 0.16, lampless: true });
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
// the ten digits on a grid 5 wide and 7 high, a string of rows from the top, each row a number of five bits (base 32)
const DIGITS = ["ehjlphe", "4c4444e", "eh1248v", "v2421he", "26aiv22", "vgu11he", "68guhhe", "v124888", "ehhehhe", "ehhf12c"].map(
  d => [...d].map(q => parseInt(q, 32)),
);
// a plain number on a face at depth d: its middle at u, its foot at v, h high, running along dir (1: to larger u)
function digits(put, n, u, v, d, h, c, dir = 1, o = {}) {
  const px = h / 7,
    list = [...String(n)].map(Number),
    at = -((list.length * 6 - 1) * px) / 2;
  list.forEach((m, i) =>
    DIGITS[m].forEach((bits, row) => {
      for (let a = 0; a < 5; a++) {
        if (!(bits & (16 >> a))) continue;
        let b = a;
        while (b < 4 && bits & (16 >> (b + 1))) b++;
        const p = at + (i * 6 + a) * px,
          q = at + (i * 6 + b + 1) * px;
        put(u + dir * p, v + (6 - row) * px, d, u + dir * q, v + (7 - row) * px, d + 0.004, c, { solid: false, glow: o.glow, lampless: true, kind: o.glow ? undefined : "rubber" }); // prettier-ignore
        a = b;
      }
    }),
  );
}
// a bare tube in a tin tray on a wall. (u, v) its middle, l long; its light looks out and down. o: c, power, reach, fail ...
function tubeLamp(put, u, v, l, o = {}) {
  const c = o.c || [0.7, 0.88, 1];
  put(u - l / 2, v - 0.045, 0, u + l / 2, v + 0.045, 0.1, [0.4, 0.42, 0.46], { solid: false, wear: 1 });
  for (const s of [-1, 1]) put(u + s * (l / 2 - 0.05), v - 0.035, 0.1, u + s * (l / 2 - 0.09), v + 0.035, 0.155, 15, SOFT);
  const face = put(u - l / 2 + 0.09, v - 0.02, 0.115, u + l / 2 - 0.09, v + 0.02, 0.15, c.map(q => 0.45 + q * 0.55), { glow: 0.3, solid: false }), // prettier-ignore
    z = { N: 1, S: -1, W: 1, E: -1 }[put.side],
    x = put.side === "N" || put.side === "S";
  return put.room.lamp(x ? u : put.line + z * 0.24, v - 0.05, x ? put.line + z * 0.24 : u, { dir: x ? [0, -0.86, z * 0.5] : [z * 0.5, -0.86, 0], cone: 165, reach: 3.6, power: 1.8, ...o, c, face }); // prettier-ignore
}
// a small steel plate with a number, screwed to a wall. (u, v) its middle
function numberPlate(put, u, v, n, o = {}) {
  const d = o.d || 0.045;
  put(u - 0.13, v - 0.085, 0, u + 0.13, v + 0.085, d + 0.012, [0.56, 0.56, 0.6], { wear: 0.9, solid: false });
  put(u - 0.115, v - 0.07, d + 0.012, u + 0.115, v + 0.07, d + 0.016, [0.16, 0.17, 0.22], SOFT);
  digits(put, n, u, v - 0.05, d + 0.016, 0.1, [0.98, 0.76, 0.46], put.dir);
}
// a sheet of paper on a wall: a few plain faint lines, a stamp, a pin; its lower corner torn off now and then. (u, v) its middle
function paperSheet(put, u, v, w, h, seed, o = {}) {
  const d = o.d ?? 0.045,
    c = (o.c || [0.72, 0.68, 0.58]).map(q => q * (0.72 + 0.2 * hash(seed))),
    ink = c.map(q => q * 0.62),
    torn = hash(seed * 1.7) < 0.4 ? h * 0.22 : 0,
    P = { kind: "cloth", solid: false };
  put(u - w / 2, v - h / 2 + torn, d, u + w / 2, v + h / 2, d + 0.004, c, P);
  if (torn) put(u - w / 2, v - h / 2, d, u + w * 0.12, v - h / 2 + torn, d + 0.004, c, P);
  if (o.head) put(u - w / 2 + 0.02, v + h / 2 - 0.055, d + 0.004, u + w / 2 - 0.02, v + h / 2 - 0.025, d + 0.007, o.head, SOFT);
  const n = Math.floor((h - torn - 0.14) / 0.05);
  for (let i = 0; i < n; i++) put(u - w / 2 + 0.03, v + h / 2 - 0.105 - i * 0.05, d + 0.004, u + w / 2 - 0.03, v + h / 2 - 0.099 - i * 0.05, d + 0.0055, ink, P); // prettier-ignore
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
function windowSlot(put, u, foot, top, w, crack) {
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
  if (!crack) return;
  // a crack across the pane from the middle bar out, and the tape that holds it
  const v = lerp(foot, top, 0.45);
  for (const [i, k] of [0.5, 0.12, -0.3, 2.75, -2.8].entries()) {
    const l = [0.36, 0.3, 0.27, 0.34, 0.25][i];
    put(u, v - 0.002, -0.106 + i * 0.0006, u + l, v + 0.002, -0.103 + i * 0.0006, [0.26, 0.29, 0.33], { solid: false, rim: 0, turn: spin(put, k), pivot: put.side === "N" || put.side === "S" ? [u, v, put.line] : [put.line, v, u] }); // prettier-ignore
  }
  put(a + 0.004, v + 0.03, -0.1, u + 0.03, v + 0.075, -0.086, [0.42, 0.4, 0.34], {
    kind: "cloth",
    solid: false,
    turn: spin(put, 0.12),
  });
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
        if (r < 0.06) continue; // (some have fallen off)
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
  put(u - 0.12, y + 0.33, 0.13, u + 0.06, y + 0.46, 0.133, [0.56, 0.38, 0.16], { wear: 1, solid: false });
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
// ----- what people leave behind -----
// dirt of many hands on a face at depth d, about (u, v): a few dull smears (their depths keep clear of a wall's plates, so nothing flickers)
function handDirt(put, u, v, w, h, d = 0.046, seed = u * 3.1) {
  [0.1, 1, 1.9, 2.8, 4.9].forEach((k, i) => {
    const p = u + (hash(seed + i * 2.7) - 0.5) * w,
      q = v + (hash(seed + i * 5.1) - 0.5) * h,
      a = w * (0.06 + 0.12 * hash(seed + i * 1.3)),
      b = h * (0.06 + 0.15 * hash(seed + i * 3.9));
    put(p - a, q - b, d - 0.012 - i * 0.001, p + a, q + b, d + k / 1000, [0.25, 0.205, 0.185].map(c => c * (0.8 + 0.5 * hash(seed + i))), { solid: false, rim: 0, wear: 1, noShadow: true }); // prettier-ignore
  });
}
// a floor worn where feet go, from (x0, z0) to (x1, z1) along x or z, at height y: flat scuffs, one after the other, never over each other
function footDirt(room, x0, z0, x1, z1, y = 0, n = 12) {
  const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0),
    long = Math.abs(alongX ? x1 - x0 : z1 - z0) / n;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n,
      side = (hash(z0 + i * 3.3 + x1) - 0.5) * 0.9,
      x = lerp(x0, x1, t) + (alongX ? 0 : side),
      z = lerp(z0, z1, t) + (alongX ? side : 0),
      l = Math.min(0.2, long * (0.12 + 0.3 * hash(i * 2.1 + x0))),
      w = 0.04 + 0.07 * hash(i * 6.3 + z1),
      [a, b] = alongX ? [l, w] : [w, l];
    room.box(x - a, y - 0.004, z - b, x + a, y + 0.0051, z + b, [0.2, 0.185, 0.195].map(c => c * (0.85 + 0.35 * hash(i * 1.9 + z0))), { kind: "deck", solid: false, rim: 0, wear: 1, noShadow: true });
  }
}
// how tall a child was, year after year: scratches on a post or a panel, each a little higher, the last one long ago
function heightMarks(put, u, d, n = 7) {
  for (let i = 0; i < n; i++) {
    const v = 0.62 + i * 0.064 + 0.02 * hash(i * 3.7 + u), // (all under the groove between the wall's two rows of panels)
      w = 0.05 + 0.035 * hash(i * 1.9);
    put(u - w, v, d - 0.001, u + w, v + 0.009, d + 0.002, [0.74, 0.68, 0.56], { solid: false, rim: 0, wear: 0.3, turn: spin(put, (hash(i + u) - 0.5) * 0.12) });
  }
  put(u + 0.12, 0.62, d - 0.001, u + 0.128, 0.62 + n * 0.066, d + 0.0014, [0.5, 0.45, 0.38], { solid: false, rim: 0 });
}
// tape wound round a pipe that runs along x, r thick, its middle at (x, y, z), and a stain where it still weeps
function pipeTape(room, x, y, z, r, l = 0.3) {
  for (let i = 0; i < 5; i++) {
    const p = x - l / 2 + (l * i) / 5,
      k = r * (1.06 + 0.1 * hash(x + i * 2.3));
    room.box(p, y - k, z - k, p + l / 4.4, y + k, z + k, [0.31, 0.28, 0.23].map(v => v * (0.7 + 0.45 * hash(i * 4.1 + x))), { kind: "cloth", solid: false, rim: 0, turn: [0, 0, (hash(i + x) - 0.5) * 0.24] }); // prettier-ignore
  }
}
// washing on a line from (x0, y, z0) to (x1, y, z1), along x or along z: n pieces, no two alike
function washLine(room, x0, z0, x1, z1, y, n, seed, sag = 0.12) {
  const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0),
    DYES = [[0.4, 0.22, 0.15], [0.46, 0.41, 0.33], [0.2, 0.28, 0.31], [0.32, 0.33, 0.25], [0.3, 0.17, 0.17]]; // prettier-ignore
  cable(room, [x0, y, z0], [x1, y, z1], sag, BLACK, 0.007);
  for (let i = 0; i < n; i++) {
    const t = (i + 0.3 + 0.3 * hash(seed + i)) / n,
      w = 0.15 + 0.16 * hash(seed * 3 + i),
      h = 0.35 + 0.45 * hash(seed + i * 7.1),
      top = y - 4 * sag * t * (1 - t) + 0.012,
      x = lerp(x0, x1, t),
      z = lerp(z0, z1, t),
      c = DYES[Math.floor(hash(seed + i * 3.3) * 4.99)],
      piece = (a, b, v0, v1) => (alongX ? room.box(x + a, v0, z - 0.011, x + b, v1, z + 0.011, c, { kind: "cloth", solid: false, wear: 1 }) : room.box(x - 0.011, v0, z + a, x + 0.011, v1, z + b, c, { kind: "cloth", solid: false, wear: 1 })); // prettier-ignore
    piece(-w / 2, w / 2, top - h, top);
    if (hash(i + seed) > 0.45) (piece(-w / 2 - 0.09, -w / 2, top - h * 0.45, top - 0.01), piece(w / 2, w / 2 + 0.09, top - h * 0.5, top - 0.01)); // (sleeves)
  }
}

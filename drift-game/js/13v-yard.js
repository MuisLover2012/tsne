// ===== the yard: big things made of boxes in a walking level, outside its glass or in the room (level key `yard`) =====
// Moored ships, piers, cranes, stacked containers: real 3D models drawn with the walls' own camera, so they slide, loom and
// hide each other as you walk, also right beside you. A model is a list of boxes [x0, x1, y0, y1, z0, z1, colour, look] in its
// own space (x forward, y right, z up; the shape of SHIPS in 18p-cutspace) put somewhere at an angle and a size. Every face is
// painted pixel by pixel from a plate texture (YTEX) in the box's own colour and lit by lamps baked on a grid over it, so a long
// side has pools of light. Boxes are tested against ZBUF: walls, rails, props and people hide them and are hidden by them.
//   yard: { models: [{ kit, a | ship | near | boxes, at: [x, y, z], yaw, scale, room, live, move }], lamps: [{ at, r, i, c, blink }], amb }
//   kit: a builder of 13w-yardkit with its settings `a`; ship: a name in SHIPS; near: a name in NEAR_SHIPS (content/ships: made to
//   stand next to, with its own scale; `only` or `less`: just its boxes with that tag, or all but those; `torn`: without the parts she
//   lost in the last fight); over: true: it hangs over a deck you leap on (13y); room: true: lit by the
//   level's own LAMPS (a thing in the room), not by the yard's lamps (own: true: by the yard's after all, for what hangs far over the room's); live: true: those lamps' flicker (`fl`) shows on it too,
//   and gain: how strongly they light it (1: as they light the room);
//   move: { by: [x, y, z], time, wait } slides it there and back, { key, by, then } is a leaf that goes `by` and then along
//   `then` as far as YARD.pose[key] says (0 to 1). B: a basis (17a basis3) in place of yaw, for a piece that lies askew; off: left out for now. Heights are the level's (0 is its lowest floor). A lamp of the yard colours
//   what it lights as the level's lamps do, as far as the level's map goes. behind: { key, x }: it stands behind the leaf `key` and is left out while
//   that is shut and you are west of x. A box's tenth value may be { only: "x+z-" }: the only sides of it that can be seen.
const YARD = { of: null, faces: [], lamps: [], glows: [], box: [0, 0, 0, 0], amb: 2.75, live: null, pose: {} };
// ----- the plate textures: 64 x 64 texels, four variants, and copies half the size down to 4; c: the texel's colour (255: the
// box's own), s: darker or lighter, a: how solid it is (0 to 1: a lattice's far copies thin out) -----
const YTEX = {};
// a texture (w x h texels) and its smaller copies: colours by majority, the rest by average
function yardMips(c, s, a, w = 64, h = 64) {
  const out = [{ c, s, a, w, h }];
  while (Math.min(w, h) > 4) {
    const p = out[out.length - 1];
    w >>= 1;
    h >>= 1;
    const q = { c: new Uint8Array(w * h), s: new Float32Array(w * h), a: new Float32Array(w * h), w, h };
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const four = [0, 1, p.w, p.w + 1].map(d => y * 2 * p.w + x * 2 + d),
          i = y * w + x,
          solid = four.filter(k => p.a[k] > 0),
          cs = (solid.length ? solid : four).map(k => p.c[k]);
        q.c[i] = cs.sort((u, v) => cs.filter(o => o === v).length - cs.filter(o => o === u).length)[0];
        q.s[i] = (solid.length ? solid : four).reduce((t, k) => t + p.s[k], 0) / (solid.length || 4);
        const a = four.reduce((t, k) => t + (p.cover || p.a)[k], 0) / 4; // a far lattice is whole again, only darker: no dithered fuzz
        (q.cover ||= new Float32Array(w * h))[i] = a;
        q.a[i] = a > (w > 16 ? 0.45 : 0.3) ? 1 : 0;
        if (a < 1) q.s[i] += (1 - a) * 0.5;
      }
    out.push(q);
  }
  return out;
}
{
  // a look: paint(put, rnd, v) lays texels with put(x, y, colour or -1, shade, solid)
  const look = (name, paint, base = 0, solid = 1) => {
    YTEX[name] = [0, 1, 2, 3].map(v => {
      const c = new Uint8Array(4096).fill(255),
        s = new Float32Array(4096).fill(base),
        a = new Float32Array(4096).fill(solid);
      let seed = v * 97 + name.length * 13 + name.charCodeAt(0);
      paint(
        (x, y, col, ds = 0, so = 1) => {
          if (x < 0 || y < 0 || x > 63 || y > 63) return;
          const i = y * 64 + x;
          if (col >= 0) c[i] = col;
          s[i] += ds;
          a[i] = so;
        },
        () => hsh(seed++, v, 41),
        v,
      );
      return yardMips(c, s, a);
    });
  };
  const rect = (put, x0, y0, x1, y1, col, ds) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, col, ds);
  };
  // a raised (or sunk) plate: light on its top and left edge, dark on the others
  const panel = (put, x0, y0, x1, y1, ds, up = 0.3) => {
    rect(put, x0, y0, x1, y1, -1, ds);
    for (let x = x0; x <= x1; x++) (put(x, y0, -1, -up), put(x, y1, -1, up * 1.6));
    for (let y = y0 + 1; y < y1; y++) (put(x0, y, -1, -up * 0.6), put(x1, y, -1, up));
  };
  const seams = put => {
    for (let i = 0; i < 64; i++) (put(i, 0, -1, 0.9), put(0, i, -1, 0.9), put(i, 63, -1, 0.35), put(63, i, -1, 0.35));
  };
  // run-off from seams and rivets, and scuffs
  const dirt = (put, rnd, n) => {
    for (let k = 0; k < n; k++) {
      const x = (rnd() * 62) | 0,
        y0 = (rnd() * 40) | 0,
        len = 8 + rnd() * 26,
        w = 1 + ((rnd() * 3) | 0);
      for (let y = 0; y < len; y++) for (let i = 0; i < w; i++) put(x + i, y0 + y, -1, 0.35 * (1 - y / len));
    }
  };
  const plate = (put, rnd, v) => {
    seams(put);
    const cx = [32, 24, 40, 32][v],
      cy = [32, 40, 24, 20][v];
    panel(put, 2, 2, cx - 2, cy - 2, (rnd() - 0.5) * 0.4);
    panel(put, cx, 2, 61, cy - 2, (rnd() - 0.5) * 0.4);
    panel(put, 2, cy, cx - 2, 61, (rnd() - 0.5) * 0.4);
    if (v !== 2) panel(put, cx, cy, 61, 61, (rnd() - 0.5) * 0.4);
    else for (let y = cy; y < 60; y++) for (let x = cx; x < 60; x++) put(x, y, y % 5 < 2 ? 0 : 14, y % 5 === 2 ? -0.3 : 0.2); // a louvre
    if (v === 1) (panel(put, 34, 48, 48, 58, -0.25, 0.5), rect(put, 37, 51, 39, 53, 0, 0));
    if (v === 3) (panel(put, 8, 30, 24, 46, 0.35, -0.4), rect(put, 12, 34, 20, 42, 15, 0.3));
    for (const [x, y] of [[5, 5], [58, 5], [5, 58], [58, 58], [cx - 5, 5], [5, cy + 3]]) (put(x, y, -1, -0.5), put(x + 1, y + 1, -1, 0.6)); // prettier-ignore
    dirt(put, rnd, 7);
  };
  look("plate", plate);
  // a deck of windows let into plate: some lit, some dark
  look("win", (put, rnd, v) => {
    plate(put, rnd, 0);
    for (const y0 of [12, 40]) {
      rect(put, 0, y0 - 2, 63, y0 + 9, 15, 0.5);
      for (let x = 4; x < 60; x += 10) {
        const on = rnd() < 0.5 - v * 0.08;
        rect(put, x, y0, x + 5, y0 + 6, on ? 20 : 0, on ? rnd() * 1.4 : 0.6);
      }
    }
  });
  // a container's side: folded steel in a frame; one kind has its doors, one a stencilled block
  look("rib", (put, rnd, v) => {
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) put(x, y, -1, [0.55, 0.15, -0.2, -0.25, -0.15, 0.05, 0.3, 0.6][x & 7]);
    for (let i = 0; i < 64; i++) for (let k = 0; k < 3; k++) (put(i, k, -1, k ? -0.1 : -0.4), put(i, 63 - k, -1, 0.5));
    if (v === 1) {
      rect(put, 2, 4, 61, 60, -1, 0.1);
      for (const x of [12, 26, 38, 52]) for (let y = 4; y < 60; y++) (put(x, y, 13, -0.2), put(x + 1, y, 0, 0.4));
      for (let y = 3; y < 61; y++) put(32, y, 0, 0.8);
    }
    if (v === 2)
      for (let k = 0; k < 9; k++) if (k !== 4) rect(put, 10 + k * 4, 10, 12 + k * 4, 10 + ((rnd() * 4) | 0) + 3, 12, 0.7);
    dirt(put, rnd, 10);
  });
  // cloth hung from its top edge: soft folds, a darker hem, a patch or a stripe
  look("cloth", (put, rnd, v) => {
    const ph = rnd() * 6;
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++)
        put(
          x,
          y,
          -1,
          Math.sin(x * 0.42 + ph + Math.sin(y * 0.06) * 0.8) * 0.32 +
            Math.sin(x * 0.19 + ph) * 0.2 +
            (y > 60 ? 0.5 : y * 0.004) -
            (y < 2 ? 0.3 : 0),
        );
    if (v === 1) (rect(put, 0, 40, 63, 44, 13, 0), rect(put, 0, 48, 63, 49, 13, 0.1));
    if (v === 2) rect(put, 14, 22, 30, 40, -1, 0.35);
  });
  // a lattice: chords top and bottom, posts and crossing braces, open between them
  look(
    "truss",
    put => {
      for (let y = 0; y < 64; y++)
        for (let x = 0; x < 64; x++) {
          const chord = y < 9 || y > 54,
            post = x < 5 || x > 59,
            br = Math.min(Math.abs(x - y), Math.abs(63 - x - y));
          if (chord) put(x, y, -1, y === 0 || y === 55 ? -0.35 : y === 8 || y === 63 ? 0.7 : 0.1);
          else if (post) put(x, y, -1, x === 0 || x === 60 ? -0.2 : 0.25);
          else if (br < 3.4) put(x, y, -1, br < 1 ? 0 : 0.35);
        }
    },
    0,
    0,
  );
  // a walkway's grating, a hazard strip, a tank's banded skin
  look("grate", (put, rnd, v) => {
    seams(put);
    for (let y = 6; y < 60; y++) for (let x = 5; x < 59; x++) if (y % 9 < 3 && x % 27 > 3) put(x, y, 0, y % 9 === 2 ? 0 : 0.5);
    if (v === 2) panel(put, 14, 14, 46, 46, -0.2);
    dirt(put, rnd, 6);
  });
  look("hazard", (put, rnd) => {
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) put(x, y, ((x + y) >> 4) & 1 ? 4 : 0, 0.5);
    dirt(put, rnd, 8);
  });
  // painted by its owners: a band of chevrons and a stencilled number
  look("mark", (put, rnd, v) => {
    plate(put, rnd, 0);
    for (let y = 6; y < 20; y++) for (let x = 4; x < 60; x++) if (((x + Math.abs(y - 13)) >> 3) % 2) put(x, y, 4, 0.4);
    const seg = ["1111011", "0110000", "1101101", "1111001"][v]; // two figures out of seven strokes each
    for (const [k, sg] of [seg, "0110011"].entries())
      [
        [2, 0, 10, 2],
        [10, 0, 12, 14],
        [10, 14, 12, 28],
        [2, 26, 10, 28],
        [0, 14, 2, 28],
        [0, 0, 2, 14],
        [2, 13, 10, 15],
      ].forEach(
        ([x0, y0, x1, y1], i) => sg[i] === "1" && rect(put, 14 + k * 20 + x0, 27 + y0, 14 + k * 20 + x1, 27 + y1, 12, 0.6),
      );
  });
  look("tank", (put, rnd) => {
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) put(x, y, -1, x % 32 < 3 ? (x % 32 ? 0.1 : -0.5) : x % 32 === 3 ? 0.7 : 0);
    dirt(put, rnd, 12);
  });
}
// ----- building: the level's models as faces in the world, each with its grid of light -----
// the lamps that light things in the room (those that pass `some`), with their heights in the level: [x, y, z, reach, strength]
function yardRoomLamps(some = () => true) {
  return LAMPS.filter(l => !l.off && !l.dead && l.i > 0 && some(l)).map(l => {
    const c = (l.y | 0) * MW + (l.x | 0),
      fl = FHV0(c);
    return [l.x, l.y, l.z != null ? fl + l.z : (CUR.ch ? CUR.ch[c] : CUR.ceil || 1) - 0.1, l.r * 1.5, l.i * 1.1];
  });
}
// the floor's height in cell c of the level (0 when floors are flat)
const FHV0 = c => (CUR.fh ? CUR.fh[c] : 0);
// the light on a face at a point p with normal n, from a list of lamps
function yardLight(lamps, p, n) {
  let L = 0;
  for (const l of lamps) {
    const dx = l[0] - p[0],
      dy = l[1] - p[1],
      dz = l[2] - p[2],
      d = Math.hypot(dx, dy, dz);
    if (d >= l[3]) continue;
    const c = (dx * n[0] + dy * n[1] + dz * n[2]) / (d + 0.01);
    if (c > -0.1) L += l[4] * (0.25 + 0.75 * Math.max(0, c)) * (1 - d / l[3]) ** 2;
  }
  return L;
}
// the light of these lamps over a face, on its grid
function yardGrid(f, lamps) {
  const { o, U, V, n, lu, lv, gw, gh } = f,
    g = new Float32Array(gw * gh);
  for (let y = 0; y < gh; y++)
    for (let x = 0; x < gw; x++) {
      const a = ((x + 0.5) * lu) / gw,
        c = ((y + 0.5) * lv) / gh;
      g[y * gw + x] = yardLight(lamps, [0, 1, 2].map(q => o[q] + U[q] * a + V[q] * c), n); // prettier-ignore
    }
  return g;
}
// a box's painted face (b[9]: { d, s: the axis it looks along and which way, paint(u, z) => [colour, shade], px: texels a cell }): u and z
// are the place along the box and up it, in the model's own cells
function* yardPicture(pic, b, k) {
  const ua = pic.d === 0 ? 1 : 0,
    w = Math.max(4, Math.round((b[ua * 2 + 1] - b[ua * 2]) * (pic.px || 16))),
    h = Math.max(4, Math.round((b[5] - b[4]) * (pic.px || 16))),
    c = new Uint8Array(w * h),
    s = new Float32Array(w * h),
    a = new Float32Array(w * h).fill(1);
  for (let y = 0; y < h; y++) {
    if (y % 8 === 7) yield;
    for (let x = 0; x < w; x++) {
      const [col, sh] = pic.paint(
        b[ua * 2] + ((x + 0.5) / w) * (b[ua * 2 + 1] - b[ua * 2]),
        b[5] - ((y + 0.5) / h) * (b[5] - b[4]),
      );
      c[y * w + x] = col;
      s[y * w + x] = sh;
    }
  }
  yield;
  return [yardMips(c, s, a, w, h)];
}
// faces lit by groups of lamps that come and go: each face keeps a grid a group (none where it doesn't reach)...
const yardGroups = (faces, groups) => drain(yardGroupsRun(faces, groups));
function* yardGroupsRun(faces, groups) {
  for (const f of faces) {
    yield;
    f.gs = groups.map(l => {
      const g = yardGrid(f, l);
      return g.some(v => v > 0.01) ? g : null;
    });
  }
}
// ...and their light now is the sum of them, each at its strength `lit` (0 to 1). `was`: the strengths they were mixed at last (a face that none of
// the changed lamps reaches is left as it is)
function yardMix(faces, lit, was = []) {
  const by = (faces.by ||= lit.map((v, k) => faces.filter(f => f.gs[k]))), // the faces each group of lamps reaches
    n = (faces.turn = (faces.turn || 0) + 1);
  for (let q = 0; q < lit.length; q++) {
    if (was.length && lit[q] === was[q]) continue;
    for (const f of was.length ? by[q] : faces) {
      if (f.mixed === n) continue;
      f.mixed = n;
      const { g, gs } = f;
      g.fill(0);
      for (let k = 0; k < gs.length; k++) if (gs[k] && lit[k] > 0) for (let i = 0; i < g.length; i++) g[i] += gs[k][i] * lit[k];
    }
    if (!was.length) return;
  }
}
// the boxes of a ship made to stand next to: all of them, or `only` the ones with a tag, or all `less` those. `torn`: without the parts
// that were shot off her (SHIP_ST.gone, 17g), and with the stubs they left
function nearBoxes(m) {
  const N = NEAR_SHIPS[m.near],
    gone = (m.torn && SHIP_ST.gone) || [],
    off = gone.map(n => (N.parts || {})[n]),
    stub = gone.map(n => "stub:" + n);
  return N.boxes.filter(({ 7: t }) =>
    m.only
      ? t === m.only
      : (!m.less || t !== m.less) && !off.includes(t ?? 0) && (!t || !t.startsWith("stub:") || stub.includes(t)),
  );
}
// the boxes of a ship in space, or only those that pass `keep(box)`
const shipBoxes = m => (m.keep ? SHIPS[m.ship].boxes.filter(m.keep) : SHIPS[m.ship].boxes);
// one model's boxes as faces in the world: at once, or a box a step
const yardFaces = (m, lamps) => drain(yardFacesRun(m, lamps));
function* yardFacesRun(m, lamps) {
  const M = m.kit ? YARD_KIT[m.kit](m.a || {}) : m.ship ? shipBoxes(m) : m.near ? nearBoxes(m) : m.boxes,
    k = m.scale || (m.near && NEAR_SHIPS[m.near].scale) || 1,
    co = Math.cos(m.yaw || 0),
    si = Math.sin(m.yaw || 0),
    AX = m.B ? [m.B.f, m.B.r, m.B.u] : [[co, si, 0], [-si, co, 0], [0, 0, 1]], // prettier-ignore
    out = [];
  for (const [i, b] of M.entries()) {
    yield;
    const lo = [b[0] * k, b[2] * k, b[4] * k],
      size = [(b[1] - b[0]) * k, (b[3] - b[2]) * k, (b[5] - b[4]) * k],
      name = YTEX[b[7]] ? b[7] : "plate",
      two = name === "truss";
    for (let d = 0; d < 3; d++)
      for (const s of two && size[d] < 0.2 ? [1] : [-1, 1]) {
        const [ua, va] = d === 2 ? [0, 1] : [1 - d, 2], // along the face, and down it (or across, on top)
          lu = size[ua],
          lv = size[va];
        if (b[9] && b[9].only && !b[9].only.includes("xyz"[d] + (s > 0 ? "+" : "-"))) continue; // (the sides nobody sees)
        if (lu < 0.01 || lv < 0.01 || (two && size[d] > 0.2 && Math.min(lu, lv) < 0.2)) continue; // (a lattice's own edges are open)
        const at = [0, 1, 2].map(q => lo[q] + (q === d && s > 0 ? size[q] : q === va && va === 2 ? size[q] : 0)), // v runs down from the top
          turn = v => [0, 1, 2].map(q => v[0] * AX[0][q] + v[1] * AX[1][q] + v[2] * AX[2][q]),
          o = turn(at).map((v, q) => v + m.at[q]),
          n = AX[d].map(v => v * s),
          U = AX[ua],
          V = va === 2 ? AX[2].map(v => -v) : AX[va],
          sc = Math.min(b[8] || 2, Math.max(0.5, 2 * Math.min(lu, lv))), // cells to a repeat of the texture
          step = Math.max(0.5, Math.max(lu, lv) / 40),
          gw = Math.max(1, Math.ceil(lu / step)),
          gh = Math.max(1, Math.ceil(lv / step)),
          pic = b[9] && b[9].d === d && b[9].s === s ? b[9] : null; // this face is a picture: painted by a function of the place
        const mid = [0, 1, 2].map(q => o[q] + (U[q] * lu + V[q] * lv) / 2),
          key = LEVEL.yard && LEVEL.yard.key, // a far light: [x, y, z (where it comes from), how strong]
          dim =
            (n[2] < -0.5 ? 0.45 : n[2] > 0.5 ? -0.2 : Math.abs(n[0]) > 0.5 ? 0.12 : 0) - // undersides are darker, tops catch the starlight
            (key ? key[3] * Math.max(0, n[0] * key[0] + n[1] * key[1] + n[2] * key[2]) : 0);
        const f = { m, o, n, U, V, lu, lv, sc, gw, gh, mid, two, c: b[6], look: b[7], tx: pic ? yield* yardPicture(pic, b, k) : YTEX[name], pic: !!pic, dim, seed: i * 7 + d, far: 0, rad: Math.hypot(lu, lv) / 2 }; // prettier-ignore
        f.g = yardGrid(f, lamps);
        out.push(f);
      }
  }
  return out;
}
// the yards made so far, by level id: { sig (what it was made from: yardSig), faces, live }
const YARD_KEPT = new Map();
// what a yard's faces come from besides the level's own data: the room's lamps, and the parts shot off your ship
const yardSig = () =>
  JSON.stringify([SHIP_ST.gone, LEVEL.yard.models.length, LAMPS.map(l => [l.x, l.y, l.z, l.r, l.i, l.fl, !!l.off, !!l.dead])]);
// build the level's yard (the first time it is drawn; one made before, or ahead of time (18xa), is taken as it is)
function yardBuild() {
  const Y = LEVEL.yard;
  let K = YARD_KEPT.get(LEVEL.id);
  if (!K || K.sig !== yardSig()) K = drain(yardMake());
  Object.assign(YARD, {
    of: CUR,
    amb: Y.amb ?? 2.75,
    lamps: Y.lamps || [],
    faces: K.faces,
    live: K.live,
    lmc: LMC.yard ? LMC : null,
  });
}
// make the faces of the level's yard, a step at a time, and keep them (it returns what YARD_KEPT holds)
function* yardMake() {
  const Y = LEVEL.yard,
    sig = yardSig(),
    room = Y.models.some(m => m.room) ? yardRoomLamps() : [],
    glow = Y.lamps || [],
    out = glow.map(l => [...l.at, l.r, l.i]),
    faces = [];
  for (const m of Y.models) m.faces = m.turned = null; // (yardSwing's hold on the faces of a make before)
  const bulbs = glow.map(l => {
    const s = (l.bulb || 0.22) / 2;
    return [
      l.at[0] - s,
      l.at[0] + s,
      l.at[1] - s,
      l.at[1] + s,
      l.at[2] - s * 0.6,
      l.at[2] + s * 0.6,
      l.dark ? 15 : l.c[0] > l.c[2] ? 20 : 28,
    ];
  });
  for (const m of [...Y.models, { boxes: bulbs, at: [0, 0, 0] }])
    faces.push(...(yield* yardFacesRun(m, m.live ? [] : m.room && !m.own ? room : out)));
  const K = { sig, faces, live: yield* yardLiveBuild(faces) };
  YARD_KEPT.set(LEVEL.id, K);
  return K;
}
// models lit by the room's lamps as they flicker or wake (`live`): the steady lamps, and a group for each lamp with a beat of its own
function* yardLiveBuild(all) {
  const faces = all.filter(f => f.m.live);
  if (!faces.length) return null;
  const beats = [];
  for (const l of LAMPS) if (l.fl && !beats.some(b => b[0] === l.fl && b[1] === lampSeed(l))) beats.push([l.fl, lampSeed(l)]);
  yield* yardGroupsRun(faces, [
    yardRoomLamps(l => !l.fl),
    ...beats.map(([fl, n]) => yardRoomLamps(l => l.fl === fl && lampSeed(l) === n)),
  ]);
  for (const f of faces) if (f.m.gain) for (const g of f.gs) if (g) for (let i = 0; i < g.length; i++) g[i] *= f.m.gain;
  // a lamp's own lens (a box whose look is its flicker's name and seed, "b4wake 3") glows only while it does
  const lens = [];
  for (const [k, b] of beats.entries()) for (const f of faces) if (f.look === b.join(" ")) lens.push([f, k + 1, f.c]);
  return { faces, beats, lens, key: "" };
}
// their light this frame, worked out again only when a lamp has changed enough to see
function yardLiveLight() {
  const V = YARD.live;
  if (!V) return;
  const lit = [1, ...V.beats.map(([fl, n]) => Math.round((FLICKER[fl] ? FLICKER[fl](TIME, n) : flick) * 16) / 16)],
    key = lit.join();
  if (key === V.key) return;
  V.key = key;
  yardMix(V.faces, lit, V.lit);
  V.lit = lit;
  for (const [f, k, c] of V.lens) f.c = lit[k] > 0.5 ? c : 15;
}
// the colours of the yard's lamps on the level's colour map (04a-light), over the solid cells outside
function yardHues() {
  YARD.lmc = LMC;
  drain(yardHuesRun(YARD.lamps));
}
function* yardHuesRun(lamps) {
  for (const l of lamps) {
    yield;
    const h = lampHue(l),
      [x, y] = l.at;
    if (!h) continue;
    for (let j = Math.max(0, ((y - l.r) * LR) | 0); j < Math.min(LMH, (y + l.r) * LR); j++)
      for (let i = Math.max(0, ((x - l.r) * LR) | 0); i < Math.min(LMW, (x + l.r) * LR); i++) {
        if (MAP[(j / LR) | 0][(i / LR) | 0] === ".") continue;
        const v = l.i * Math.max(0, 1 - Math.hypot((i + 0.5) / LR - x, (j + 0.5) / LR - y) / l.r) * 0.6;
        for (let c = 0; c < 4; c++) LMC.sum[(j * LMW + i) * 4 + c] += v * v * h[c];
      }
  }
  LMC.dirty = true;
}
// where a moving model is now, 0 to 1 of its slide: there and back by the clock, or a leaf as far as YARD.pose has it open: first
// `by`, then along `then`
function yardMove(m) {
  const v = m.move;
  if (!v) return 0;
  if (v.key) {
    const u = YARD.pose[v.key] || 0,
      a = clamp(u / 0.3, 0, 1),
      b = clamp((u - 0.3) / 0.7, 0, 1);
    v.lift = v.lift || v.by; // (what `by` was in the level: from here on it holds where the leaf is)
    v.by = v.lift.map((q, i) => q * a + v.then[i] * b);
    return 1;
  }
  const c = 2 * (v.time + v.wait),
    t = (TIME + (v.phase || 0)) % c,
    half = c / 2,
    k = Math.min(1, (t % half) / v.time),
    e = k * k * (3 - 2 * k);
  return t < half ? e : 1 - e;
}
// a beam that hangs by its top end (`swing`: the pose it goes by, radians from straight down, + toward y): its faces turned round that end
function yardSwing(m) {
  const a = YARD.pose[m.swing] || 0;
  if (m.turned === a) return;
  m.turned = a;
  m.faces ||= YARD.faces.filter(f => f.m === m).map(f => ({ f, o: f.o, mid: f.mid, n: f.n, U: f.U, V: f.V }));
  const [c, s] = [Math.cos(a), Math.sin(a)],
    turn = (v, [, y, z] = [0, 0, 0]) => [v[0], y + (v[1] - y) * c - (v[2] - z) * s, z + (v[1] - y) * s + (v[2] - z) * c];
  for (const r of m.faces)
    Object.assign(r.f, { o: turn(r.o, m.at), mid: turn(r.mid, m.at), n: turn(r.n), U: turn(r.U), V: turn(r.V) });
}
// a leaf of the yard (`move.key`) and the door cell behind it, this far open (0 to 1); from `wide` on you can go through
function yardLeaf(key, [x, y], u, wide = 0.7) {
  const door = DOORS[y * MW + x];
  YARD.pose[key] = u;
  door.hold = door.open = u > wide ? 1 : 0;
}
// ----- drawing: after the walls and floors, before the people. The clear glass gives way to what stands behind it -----
// which of a look's four variants each repeat of the texture takes, and how much darker or lighter it is: no two plates the same
const YPICK = Uint8Array.from({ length: 256 }, (_, i) => hsh(i, 3, 77) * 4),
  YTONE = Float32Array.from({ length: 256 }, (_, i) => (hsh(i, 5, 78) - 0.5) * 0.45);
const YPTS = Array.from({ length: 8 }, () => [0, 0, 0]);
let YFIRST = false; // this frame the yard is painted before the walls (level key `yard.hides`)
// a hall that the yard covers nearly whole goes quicker with its walls and floors painted last, only where nothing of the yard stands before them.
// Not where you can look out of it (its hangar is open: glass and holes need the walls first)
function yardIsFirst() {
  const Y = LEVEL.yard;
  YFIRST = !!Y && !!Y.hides && Y.models.every(m => !m.behind || (CX < m.behind.x && !(YARD.pose[m.behind.key] > 0)));
  if (YFIRST) ZBUF.fill(0);
  return YFIRST;
}
// its faces, the nearest first
function yardPaint() {
  if (YARD.of !== CUR) yardBuild();
  if (YARD.lmc !== LMC) yardHues();
  for (const m of LEVEL.yard.models) {
    m.k = yardMove(m);
    if (m.swing) yardSwing(m);
    m.shut = !!m.behind && CX < m.behind.x && !(YARD.pose[m.behind.key] > 0);
  }
  yardLiveLight();
  yardCam();
  for (const f of nearFirst(YARD.faces)) if ((f.m.room || YARD.box[2] >= 0) && !f.m.off && !f.m.shut) yardFace(f);
}
function yardDraw() {
  if (YFIRST) return yardGlows();
  const box = YARD.box,
    glass = CUR.view;
  box[0] = W;
  box[1] = H;
  box[2] = box[3] = -1;
  if (glass)
    for (let y = 0, i = 0; y < H; y++)
      for (let x = 0; x < W; x++, i++)
        if (VIEWZ[i] && VIEWZ[i] === ZBUF[i]) {
          ZBUF[i] = 0;
          if (x < box[0]) box[0] = x;
          if (x > box[2]) box[2] = x;
          if (y < box[1]) box[1] = y;
          box[3] = y;
        }
  yardPaint();
  yardGlows();
  if (box[2] < 0) return;
  for (let y = box[1]; y <= box[3]; y++)
    for (let x = box[0], i = y * W + x; x <= box[2]; x++, i++)
      if (VIEWZ[i]) {
        if (ZBUF[i] === 0)
          ZBUF[i] = VIEWZ[i]; // still the painted view behind the glass
        else if (ZBUF[i] < VIEWZ[i]) VIEWZ[i] = 0; // a thing of the yard: lit and coloured by its own place
      }
}
// the level's props, the nearest first (sorted anew once you have moved a cell), so that what stands close hides what stands behind it
function propsNear() {
  const L = (PROPS.near ||= { x: 1e9, y: 0, n: -1, list: [] });
  if (!LEVEL.yard || !LEVEL.yard.hides) return PROPS;
  if (L.n !== PROPS.length || Math.hypot(CX - L.x, CY - L.y) > 1) {
    const d = p => (p.x - CX) ** 2 + (p.y - CY) ** 2;
    PROPS.near = { x: CX, y: CY, n: PROPS.length, list: [...PROPS].sort((a, b) => d(a) - d(b)) };
  }
  return PROPS.near.list;
}
// is this prop wholly behind something big of the yard (the drum) or behind other props (level key `yard.hides`): looked up in the depth, on a grid over where it stands
function yardHides(p) {
  if (!LEVEL.yard || !LEVEL.yard.hides) return false;
  const M = p.mm,
    r = Math.hypot(M.X, M.Y) * M.s * 0.5,
    tY = INV * (-PY * (p.x - CX) + PX * (p.y - CY));
  if (tY < 3 + r) return false;
  const near = 1 / (tY - r),
    z0 = (p.z || 0) + FHO(p.x, p.y),
    sx = (W / 2) * (1 + (INV * (DY * (p.x - CX) - DX * (p.y - CY))) / tY),
    hw = ((r * W) / 2 / Math.hypot(PX, PY)) * near + 1,
    x0 = Math.max(0, (sx - hw) | 0),
    x1 = Math.min(W - 1, Math.ceil(sx + hw)),
    y0 = Math.max(0, (HZ + (CHt - z0 - M.Z * M.s) * FV * (z0 + M.Z * M.s > CHt ? near : 1 / (tY + r))) | 0),
    y1 = Math.min(H - 1, Math.ceil(HZ + (CHt - z0) * FV * (z0 < CHt ? near : 1 / (tY + r))));
  if (x0 > x1 || y0 > y1) return true; // (out of the picture)
  const dx = Math.max(1, Math.min(4, (x1 - x0) / 5)),
    dy = Math.max(1, Math.min(4, (y1 - y0) / 5));
  for (let y = y0; y <= y1; y += dy)
    for (let x = x0, i = (y | 0) * W; x <= x1; x += dx) if (ZBUF[i + (x | 0)] < near) return false;
  return true;
}
// a body standing at (x, y), wholly behind the yard or a prop
const YBODY = { mm: { X: 1, Y: 1, Z: 1, s: 0.86 }, x: 0, y: 0, z: 0 };
function yardHidesBody(x, y) {
  YBODY.x = x;
  YBODY.y = y;
  return yardHides(YBODY);
}
// the camera the faces are painted from, so the same painter serves a walk past them and a flight among them. e: the eye in the faces'
// own cells; a, t, z: what a step from the eye is across (in half pictures), ahead and up; hz: the row straight ahead; fv: pixels to
// a step up at depth 1; d0 + dx x + dy y: the ray through pixel (x, y); s: cells to a unit of depth; base, fk: the unlit shade and
// the haze (null: the level's and the yard's own)
const YC = { e: [0, 0, 0], a: [0, 0, 0], t: [0, 0, 0], z: [0, 0, 1], hz: 0, fv: 1, d0: [0, 0, 0], dx: [0, 0, 0], dy: [0, 0, 0], s: 1, wide: 2, base: null, fk: null, fine: 0 }; // prettier-ignore
const set3 = (v, x, y, z) => ((v[0] = x), (v[1] = y), (v[2] = z));
// from your eye on foot (13-walkview walkCamera): the picture stays upright and its middle row slides as you look up and down
function yardCam() {
  set3(YC.e, CX, CY, CHt + PF);
  set3(YC.a, INV * DY, -INV * DX, 0);
  set3(YC.t, -INV * PY, INV * PX, 0);
  set3(YC.z, 0, 0, 1);
  set3(YC.d0, DX - PX, DY - PY, HZ / FV);
  set3(YC.dx, (PX * 2) / W, (PY * 2) / W, 0);
  set3(YC.dy, 0, 0, -1 / FV);
  Object.assign(YC, {
    hz: HZ,
    fv: FV,
    s: 1,
    wide: 1 + 1 / Math.hypot(PX, PY),
    base: null,
    fk: null,
    fine: LEVEL.yard.far ? 0.4 : 0,
  }); // (the picture's edge is where across = ahead, in units of the camera's plane)
}
// from the camera out in space (17-eva EC), for a set of faces that sits at `at` turned as B, s of its cells to a cell of space
function yardCamSpace(at, B, s, base, fk) {
  const d = [EC.x - at[0], EC.y - at[1], EC.z - at[2]],
    into = v => [dot3(v, B.f), dot3(v, B.r), dot3(v, B.u)],
    f = into(EC.f),
    r = into(EC.r),
    u = into(EC.u),
    e = into(d),
    w = (EC.fv * 2) / W,
    hz = camRow(),
    fy = camUp();
  for (let i = 0; i < 3; i++) {
    YC.e[i] = e[i] * s;
    YC.a[i] = (r[i] * w) / s;
    YC.t[i] = f[i] / s;
    YC.z[i] = u[i] / s;
    YC.dx[i] = (r[i] * s) / EC.fv;
    YC.dy[i] = (-u[i] * s) / fy;
    YC.d0[i] = f[i] * s - (YC.dx[i] * W) / 2 - YC.dy[i] * hz;
  }
  Object.assign(YC, { hz, fv: fy, s, wide: 1 + w, base, fk, fine: 0 });
}
// the faces of a set that you can see from the eye (YC.e), by the nearest point of each, so little is painted twice. Worked out again once the
// eye has moved a cell: what is turned away from you by more than that stays out until then
function nearFirst(faces) {
  const e = YC.e,
    was = (faces.eye ||= [Infinity, 0, 0]);
  if (Math.hypot(e[0] - was[0], e[1] - was[1], e[2] - was[2]) < 1) return faces.near;
  set3(was, ...e);
  faces.near = [];
  for (const f of faces) {
    const d = [e[0] - f.o[0], e[1] - f.o[1], e[2] - f.o[2]],
      h = dot3(f.n, d),
      off = (axis, l) => ((axis = dot3(axis, d)), axis - clamp(axis, 0, l)); // (how far past its edges you stand)
    if (h < -1.01 && !f.two && !f.m.move && !f.m.swing) continue;
    f.far = Math.hypot(h, off(f.U, f.lu), off(f.V, f.lv));
    faces.near.push(f);
  }
  return faces.near.sort((a, b) => a.far - b.far);
}
// one face: cut at your eye, projected, and painted pixel by pixel straight from its plane
function yardFace(f) {
  const { n, U, V, o, m } = f,
    { e, a: A, t: F, z: K, d0, dx, dy } = YC,
    k = m.k || 0,
    by = k ? m.move.by : null,
    ox = o[0] + (by ? by[0] * k : 0),
    oy = o[1] + (by ? by[1] * k : 0),
    oz = o[2] + (by ? by[2] * k : 0),
    ex = e[0] - ox,
    ey = e[1] - oy,
    ez = e[2] - oz;
  const h = n[0] * ex + n[1] * ey + n[2] * ez;
  if (f.two ? Math.abs(h) < 1e-3 : h < 1e-3) return;
  // all of it behind you, or off to one side of the picture
  const cx = f.mid[0] - o[0] - ex,
    cy = f.mid[1] - o[1] - ey,
    cz = f.mid[2] - o[2] - ez,
    ct = F[0] * cx + F[1] * cy + F[2] * cz,
    cs = A[0] * cx + A[1] * cy + A[2] * cz,
    rad = f.rad / YC.s;
  if (ct < -rad || Math.abs(cs) - Math.max(0, ct) > rad * YC.wide) return;
  if (YC.fine && ct > rad && Math.min(f.lu, f.lv) * YC.fv < YC.fine * (ct - rad)) return; // (a bar far down a great hall, thinner than half a pixel)
  // its corners on the screen
  let c = 0,
    px = 0,
    pt = 0,
    pz = 0,
    x0 = 1e9,
    x1 = -1e9,
    y0 = 1e9,
    y1 = -1e9;
  const NEAR = 0.05,
    put = (X, T, Z) => {
      const q = YPTS[c++];
      q[0] = (W / 2) * (1 + X / T);
      q[1] = YC.hz - (Z * YC.fv) / T;
      if (q[0] < x0) x0 = q[0];
      if (q[0] > x1) x1 = q[0];
      if (q[1] < y0) y0 = q[1];
      if (q[1] > y1) y1 = q[1];
    };
  for (let i = 0; i <= 4; i++) {
    const a = i === 1 || i === 2 ? f.lu : 0,
      b = i === 2 || i === 3 ? f.lv : 0,
      rx = U[0] * a + V[0] * b - ex,
      ry = U[1] * a + V[1] * b - ey,
      rz = U[2] * a + V[2] * b - ez,
      T = F[0] * rx + F[1] * ry + F[2] * rz,
      X = A[0] * rx + A[1] * ry + A[2] * rz,
      Z = K[0] * rx + K[1] * ry + K[2] * rz;
    if (i && T >= NEAR !== pt >= NEAR) {
      const t = (NEAR - pt) / (T - pt);
      put(px + (X - px) * t, NEAR, pz + (Z - pz) * t);
    }
    if (i < 4 && T >= NEAR) put(X, T, Z);
    px = X;
    pt = T;
    pz = Z;
  }
  const B = YARD.box,
    bx0 = m.room ? 0 : B[0],
    bx1 = m.room ? W - 1 : B[2],
    by0 = m.room ? 0 : B[1],
    by1 = m.room ? H - 1 : B[3];
  if (c < 3 || x1 < bx0 || x0 > bx1 + 1 || y1 < by0 || y0 > by1 + 1 || (x1 - x0) * (y1 - y0) < 0.8) return; // (too small to see)
  // one over the depth, and the place on the face, straight from the pixel (n.d / n.(o - eye))
  const q = -1 / h,
    a0 = (n[0] * d0[0] + n[1] * d0[1] + n[2] * d0[2]) * q,
    ax = (n[0] * dx[0] + n[1] * dx[1] + n[2] * dx[2]) * q,
    ay = (n[0] * dy[0] + n[1] * dy[1] + n[2] * dy[2]) * q;
  polySpans(c === 4 ? YPT4 : YPTS.slice(0, c));
  const u0 = U[0] * ex + U[1] * ey + U[2] * ez,
    ua = U[0] * d0[0] + U[1] * d0[1] + U[2] * d0[2],
    ux = U[0] * dx[0] + U[1] * dx[1] + U[2] * dx[2],
    uy = U[0] * dy[0] + U[1] * dy[1] + U[2] * dy[2],
    v0 = V[0] * ex + V[1] * ey + V[2] * ez,
    va = V[0] * d0[0] + V[1] * d0[1] + V[2] * d0[2],
    vx = V[0] * dx[0] + V[1] * dx[1] + V[2] * dx[2],
    vy = V[0] * dy[0] + V[1] * dy[1] + V[2] * dy[2],
    mx = f.mid[0] - o[0],
    my = f.mid[1] - o[1],
    mz = f.mid[2] - o[2],
    slant = Math.max(0.3, Math.abs(h) / Math.hypot(ex - mx, ey - my, ez - mz)), // seen from the side its texels crowd
    { g, gw, gh, tx, pic, seed, lu, lv } = f,
    lod = ((pic ? tx[0][0].w / lu : 64 / f.sc) * YC.s) / (YC.fv * slant),
    isu = pic ? 0.99999 / lu : 1 / f.sc, // (a picture fills the face once)
    isv = pic ? 0.99999 / lv : 1 / f.sc,
    gu = gw / lu,
    gv = gh / lv,
    base = (YC.base ?? (m.room ? AMB + 0.5 : YARD.amb)) + f.dim,
    glow = f.c >= 16,
    fk = YC.fk ?? (m.room ? CUR.fog || 0.03 : 0.012),
    ya = Math.max(SPY[0], by0),
    yb = Math.min(SPY[1], by1);
  for (let y = ya; y <= yb; y++) {
    const a = Math.max(bx0, Math.ceil(SPXL[y] - 0.5)),
      b = Math.min(bx1, Math.floor(SPXR[y] - 0.5)),
      row = y * W,
      bo = (y & 3) << 2,
      zr = a0 + ay * y,
      ur = ua + uy * y,
      vr = va + vy * y;
    let tile = -1,
      mp = null,
      tone = 0;
    for (let x = a; x <= b; x++) {
      const iz = zr + ax * x,
        i = row + x;
      if (iz <= ZBUF[i]) continue;
      const t = 1 / iz,
        bay = BAY[bo | (x & 3)];
      if (glow) {
        ZBUF[i] = iz;
        FB[i] = shade(f.c, 0.2, x, y);
        continue;
      }
      let u = u0 + t * (ur + ux * x),
        v = v0 + t * (vr + vx * x);
      if (u < 0) u = 0;
      else if (u > lu) u = lu;
      if (v < 0) v = 0;
      else if (v > lv) v = lv;
      const tu = u * isu,
        tv = v * isv,
        iu = tu | 0,
        iv = tv | 0,
        id = iv * 1024 + iu;
      if (id !== tile) {
        tile = id;
        const r = (iu * 31 + iv * 57 + seed * 11) & 255;
        mp = pic ? tx[0] : tx[YPICK[r]];
        tone = pic ? 0 : YTONE[r];
      }
      const w = t * lod,
        T = mp[w < 1.4 ? 0 : w < 2.8 ? 1 : w < 5.6 ? 2 : w < 11 ? 3 : 4] || mp[mp.length - 1],
        ti = (((tv - iv) * T.h) | 0) * T.w + (((tu - iu) * T.w) | 0);
      if (T.a[ti] <= bay) continue; // through a lattice
      ZBUF[i] = iz;
      const lx = (u * gu + bay - 0.5) | 0,
        ly = (v * gv + BAY[((x & 3) << 2) | (y & 3)] - 0.5) | 0,
        L = g[(ly < gh ? ly : gh - 1) * gw + (lx < gw ? lx : gw - 1)],
        col = T.c[ti];
      FB[i] = shade(col === 255 ? f.c : col, col >= 16 && col < 255 ? T.s[ti] : KNEE(base + tone + T.s[ti] + t * fk - L), x, y);
    }
  }
}
const YPT4 = YPTS.slice(0, 4);
// the yard's lamps that you see from here, for the glows of the finish (walkPost): asked while the glass is still open
function yardGlows() {
  YARD.glows.length = 0;
  for (const l of YARD.lamps) {
    if (l.dark || (l.blink && Math.sin(TIME * l.blink + l.at[0]) < 0.3)) continue;
    const q = proj3(l.at[0], l.at[1], l.at[2] - PF - FHO(l.at[0], l.at[1]));
    if (!q || q[2] < 1 || q[0] < 0 || q[1] < 0 || q[0] >= W || q[1] >= H) continue;
    const i = (q[1] | 0) * W + (q[0] | 0);
    if (ZBUF[i] > 1.15 / q[2]) continue; // something stands before it
    YARD.glows.push({
      x: q[0],
      y: q[1],
      z: q[2],
      r: Math.min(40 * RS, ((l.size || 0.7) * FV) / q[2] + 1.5 * RS),
      i: (l.glow ?? 0.75) / (1 + q[2] * 0.015),
      c: l.c,
      cone: false,
    });
  }
}
// ---- a yard's boxes drawn on their own, anywhere (a launch on its way out, a man on a deck far below) ----
// the faces of a model ({ kit } or { boxes }), made once and kept under a name
const PLATES = {};
const plateFaces = (key, m) => (PLATES[key] ||= yardFaces({ at: [0, 0, 0], ...m }, []));
// drawn with their middle at `at`, turned as B says, u of their cells to one of yours, `dark` deeper in shade
function drawPlates(faces, at, B, u, dark) {
  YARD.box.splice(0, 4, 0, 0, W - 1, H - 1); // (the whole picture: what stands in front of it is nearer)
  yardCamSpace(at, B, u, dark, 0.004);
  for (const f of nearFirst(faces)) yardFace(f);
}

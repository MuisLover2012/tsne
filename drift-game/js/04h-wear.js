// ===== wear: a level's base neglect, made from its own map (`wear: { level, seed, up, areas }` in a level file) =====
// So no level looks factory-new: from the map alone it adds the grime that gathers by itself (04g-grime kinds), in clusters
// with clean stretches between (a slow noise over the level decides where it's worse): dirt along the foot of every wall,
// face and step; dark corners where walls meet; run-off down from the lip of every ledge (a gallery's or a terrace's front),
// from the roof line of tall walls and from pipes, ducts and fans on the walls (`WEAR_LEAKS` props); rust where wall plates
// join and round the piers' feet; on the floors dirt along the walls and walk lines worn between the doors, exits and the
// spawn; on the ceilings soot along the walls. Hand-placed `grime` goes on top. Few kinds and seeds repeat, so cells that
// look alike share one painted texture (04g grimeTex, paintPlanes). level: 0 clean .. 1 the worst (0.5); seed; up: how
// much worse per cell of floor height (the Well's upper galleries); areas: [[x0, y0, x1, y1, level], ...] boxes of cells
// with a level of their own (later boxes win; 0 keeps a shop front or a scene clean); ways: more ends for the walk lines
// the props on a wall that leak or drip: a stain runs down the wall under them
const WEAR_LEAKS = ["pipeRag", "pipeJoint", "ductDent", "fanStopped", "panelOpen", "cableHang", "vent", "pipe", "pipes", "duct"];
const WEAR_SEEDS = 4; // how many looks each kind of wear comes in (so most cells share a painted copy)
// a strength rounded to quarters, for the same reason
const wearQ = v => Math.max(0.25, Math.round(v * 4) / 4);
// a level's `wear` grime entries (none without `wear`)
function wearGrime(L) {
  const O = L.wear;
  if (!O) return [];
  const sd = O.seed ?? L.seed ?? 1,
    out = [],
    FH = (x, y) => (L.floorh ? (L.floorh[y]?.[x] ?? 0) : 0),
    nowalk = new Set((L.nowalk || []).map(([x, y]) => y * MW + x)),
    open = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && MAP[y][x] === ".",
    walk = (x, y) => open(x, y) && !nowalk.has(y * MW + x),
    wallAt = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || (MAP[y][x] !== "." && MAP[y][x] !== "D"),
    r = (x, y, k) => hsh(x, y, sd * 31 + k),
    pick = (x, y, k) => 1 + ((r(x, y, k) * WEAR_SEEDS) | 0), // one of the few seeds
    ceilAt = wearCeil(L),
    lv = wearLevels(L, O, FH);
  // a wall or a face (a higher floor's edge) that the open cell (x, y) looks at, the way d: its height over (x, y), or 0
  const faceAt = (x, y, d) => {
    const D = GRIME_WALL[d],
      cx = x + D.dx,
      cy = y + D.dy;
    if (cx >= 0 && cy >= 0 && cx < MW && cy < MH && (MAP[cy][cx] === "D" || MAP[cy][cx] === "G")) return 0;
    if (wallAt(cx, cy)) return ceilAt(x, y) - FH(x, y);
    return open(cx, cy) ? Math.max(0, FH(cx, cy) - FH(x, y)) : 0;
  };
  for (let y = 0; y < MH; y++)
    for (let x = 0; x < MW; x++) {
      if (!open(x, y)) continue;
      const w = lv(x, y);
      if (w <= 0.02) continue;
      for (const d of "nesw") {
        const h = faceAt(x, y, d);
        if (h <= 0.04) continue;
        const D = GRIME_WALL[d],
          wall = [x, y, d],
          isWall = wallAt(x + D.dx, y + D.dy),
          k = (d.charCodeAt(0) * 7) | 0,
          s1 = pick(x, y, k);
        // dirt along the foot (a step's riser too: kicked)
        if (walk(x, y) && w > 0.15)
          out.push({ k: "dirt", wall, u: 0.5, z: 0, w: 1, fade: 0, h: Math.min(h, [0.14, 0.22, 0.3][(w * 2.99) | 0]), seed: s1 });
        if (h < 0.3) continue;
        // a dark corner where this wall meets one across its end (an inside corner), up to the ceiling or three cells
        for (const [u, sx, sy] of [
          [0, -D.sx, -D.sy],
          [1, D.sx, D.sy],
        ])
          if (isWall && wallAt(x + sx, y + sy) && w > 0.2)
            out.push({ k: "corner", wall, u, z: 0, h: Math.min(h, 3), n: wearQ(0.5 + 0.6 * w), seed: s1 });
        // run-off from a ledge's lip (a gallery's, a terrace's or a unit's front), now and then, worse where it's worse
        if (!isWall && h > 0.45 && r(x, y, k + 1) < 0.55 * w)
          out.push({
            k: "stain",
            wall,
            c: -2,
            u: 0.2 + Math.round(r(x, y, k + 2) * 6) / 10,
            z: h - 0.02,
            w: 0.18 + 0.12 * r(x, y, k + 3),
            h: Math.min(h * 0.85, 0.35 + 0.6 * r(x, y, k + 4) * w),
            seed: s1,
          });
        // the roof's old leaks down a tall wall (not a free-standing pier), from the roof line
        const pier = isWall && MAP[y + D.dy][x + D.dx][0] === "I";
        if (isWall && !pier && h >= 2.5 && r(x, y, k + 5) < 0.35 * w)
          out.push({
            k: "stain",
            wall,
            c: -2,
            u: 0.3 + Math.round(r(x, y, k + 6) * 4) / 10,
            z: h - 0.04,
            w: 0.35,
            h: 0.8 + 1.2 * w,
            seed: s1,
          });
        // rust where plates join: at a storey line, near a plate's edge; round a pier's foot (tile I)
        if (isWall && h >= 1.3 && r(x, y, k + 7) < (pier ? 0.35 : 0.14) * w)
          out.push({
            k: "rust",
            wall,
            u: r(x, y, k + 8) < 0.5 ? 0.1 : 0.9,
            z: 1 + ((r(x, y, k + 9) * Math.min(3, h - 0.3)) | 0),
            s: 0.7,
            seed: s1,
          });
        if (pier && r(x, y, k + 10) < 0.6 * w) out.push({ k: "rust", wall, u: 0.5, z: 0.42, s: 0.7, seed: s1 });
      }
      // the floor: dirt along its walls and faces (a cell's sides that end at a wall or a step up), and a few old spills
      if (walk(x, y)) {
        const sides = [..."nesw"].filter(d => faceAt(x, y, d) > 0.04).join("");
        if (sides) out.push({ k: "edge", at: [x + 0.5, y + 0.5], sides, n: wearQ(0.45 + 0.6 * w), seed: pick(x, y, 40) });
        else if (r(x, y, 41) < 0.04 * w) out.push({ k: "stain", at: [x + 0.5, y + 0.5], s: 0.8, seed: pick(x, y, 43) });
        else if (r(x, y, 45) < 0.2 * w)
          out.push({ k: "dirt", at: [x + 0.5, y + 0.5], s: wearQ(0.6 + 0.5 * w), seed: pick(x, y, 46) }); // ground in
      }
      // the ceiling: soot along its walls
      const cs = [..."nesw"].filter(d => {
        const D = GRIME_WALL[d];
        return wallAt(x + D.dx, y + D.dy);
      });
      if (cs.length && w > 0.25)
        out.push({
          k: "edge",
          ceil: [x + 0.5, y + 0.5],
          sides: cs.join(""),
          w: 0.3,
          n: wearQ(0.4 + 0.5 * w),
          seed: pick(x, y, 44),
        });
    }
  out.push(...wearLanes(L, walk, FH, lv, pick));
  out.push(...wearLeaks(L, lv, pick));
  return out;
}
// how worn each cell of a level is: its `wear.level`, more higher up (`up`), clustered by a slow noise; `areas` set their own
function wearLevels(L, O, FH) {
  const base = O.level ?? 0.5,
    up = O.up ?? 0,
    sd = O.seed ?? L.seed ?? 1;
  return (x, y) => {
    let v = base + up * FH(x, y);
    for (const [x0, y0, x1, y1, a] of O.areas || []) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) v = a;
    return Math.max(0, Math.min(1, v * (0.55 + 0.9 * vnz(x / 4, y / 4, sd + 5))));
  };
}
// the ceiling height over each cell (the level's `ceil`, or a `ceils` box's)
function wearCeil(L) {
  return (x, y) => {
    let h = L.ceil || 1;
    for (const [x0, y0, x1, y1, c] of L.ceils || []) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) h = c;
    return h;
  };
}
// walk lines worn into the floors: the shortest ways between the doors, the exits, the lift, the spawn, the guide's stops and
// the level's own `wear.ways` (shop counters, stalls: [[x, y], ...]), each cell along them worn toward the cells it joins,
// more where more of the ways run
function wearLanes(L, walk, FH, lv, pick) {
  const G = L.guide || {},
    ends = [L.spawn, L.arrive, ...(L.exits || []).map(e => [e.x, e.y]), ...(L.doors || []), L.lift && L.lift.door]
      .concat(
        Object.values(L.arrives || {}),
        [G.from, G.to],
        (G.says || []).map(([x, y]) => [x, y]),
        L.wear.ways || [],
      )
      .filter(Boolean)
      .map(([x, y]) => [x | 0, y | 0]);
  const N = MW * MH,
    pass = (x, y) => walk(x, y) || (x >= 0 && y >= 0 && x < MW && y < MH && MAP[y][x] === "D"),
    use = new Float32Array(N),
    link = new Uint8Array(N), // the sides each cell's lines leave by: n 1, e 2, s 4, w 8
    STEPS = [
      [0, -1, 1, 4],
      [1, 0, 2, 8],
      [0, 1, 4, 1],
      [-1, 0, 8, 2],
    ];
  const seen = new Set(),
    list = ends.filter(([x, y]) => !seen.has(y * MW + x) && seen.add(y * MW + x)).slice(0, 24),
    from = new Int32Array(N);
  for (let a = 0; a < list.length; a++) {
    from.fill(-1);
    const [ax, ay] = list[a],
      q = [ay * MW + ax];
    from[q[0]] = q[0];
    for (let h = 0; h < q.length; h++) {
      const i = q[h],
        x = i % MW,
        y = (i / MW) | 0;
      for (const [dx, dy] of STEPS) {
        const j = i + dy * MW + dx;
        if (!pass(x + dx, y + dy) || from[j] >= 0 || Math.abs(FH(x + dx, y + dy) - FH(x, y)) > 0.3) continue;
        from[j] = i;
        q.push(j);
      }
    }
    for (let b = a + 1; b < list.length; b++) {
      let j = list[b][1] * MW + list[b][0];
      if (from[j] < 0) continue;
      while (from[j] !== j) {
        const i = from[j],
          s = STEPS.find(([dx, dy]) => i + dy * MW + dx === j);
        use[i] += 1;
        use[j] += 1;
        link[i] |= s[2];
        link[j] |= s[3];
        j = i;
      }
    }
  }
  const out = [];
  for (let i = 0; i < N; i++) {
    const x = i % MW,
      y = (i / MW) | 0,
      w = lv(x, y);
    if (!link[i] || !walk(x, y) || w <= 0.1) continue;
    // ways side by side wear one line: a cell gives way to a busier neighbour across its line (or as busy, west or north)
    const across = link[i] & 5 ? [-1, 1] : [-MW, MW];
    if (across.some(o => use[i + o] > use[i] || (o < 0 && use[i + o] === use[i] && link[i + o]))) continue;
    const dirs = "nesw"
      .split("")
      .filter((d, k) => link[i] & (1 << k))
      .join("");
    out.push({
      k: "lane",
      at: [x + 0.5, y + 0.5],
      dirs,
      w: 0.4,
      n: wearQ(Math.min(1, 0.3 + use[i] / 10) * (0.3 + 0.5 * w)),
      seed: pick(x, y, 50),
    });
  }
  return out;
}
// run-off under the props on a wall that leak (WEAR_LEAKS): a stain down the wall from the prop's height
function wearLeaks(L, lv, pick) {
  const out = [];
  for (const [m, x, y, fa, z] of L.props || []) {
    if (!WEAR_LEAKS.includes(m)) continue;
    const cx = Math.floor(x),
      cy = Math.floor(y),
      c = Math.cos(fa),
      s = Math.sin(fa),
      d = Math.abs(c) > Math.abs(s) ? (c > 0 ? "w" : "e") : s > 0 ? "n" : "s", // it faces away from its wall
      u = d === "n" ? x - cx : d === "s" ? 1 - (x - cx) : d === "e" ? y - cy : 1 - (y - cy),
      w = lv(cx, cy);
    if (w > 0.1)
      out.push({
        k: "stain",
        wall: [cx, cy, d],
        c: -2,
        u,
        z: Math.max(0.2, (z ?? 0.5) - 0.02),
        w: 0.25,
        h: 0.5 + 0.4 * w,
        seed: pick(cx, cy, 60),
      });
  }
  return out;
}
// the worn pieces a level's `wear` swaps in for some of its plain ones (more where it's worse): props by name (the first
// letters of the name, then its length digit: wellRail3 -> wellRailRust3) and wall tiles by key. Rails that lose a panel
// (Chain, Tape) keep their full footprint, so nobody falls
const WEAR_SWAP = {
  props: { wellRail: ["Rust", "Rust", "Rust", "Dent", "Bent", "Chain", "Tape"] },
  tiles: { I: ["Ir", "Ir", "Id", "Ip"] },
};
// swap some of a level's plain piers and rails for worn ones (its `wear`; `wear.swap`: how many, 0..1, default 0.4 at
// level 1); run by buildRoom (06-level) on its map and props before they are placed
function wearPieces(L, map, props) {
  const O = L.wear,
    sd = O.seed ?? L.seed ?? 1,
    FH = (x, y) => (L.floorh ? (L.floorh[y]?.[x] ?? 0) : 0),
    lv = wearLevels(L, O, FH),
    k = O.swap ?? 0.4;
  for (const p of props) {
    const m = /^([a-zA-Z]+?)(\d)$/.exec(p.m),
      list = m && WEAR_SWAP.props[m[1]],
      x = Math.floor(p.x),
      y = Math.floor(p.y);
    if (list && hsh(x * 3 + 1, y * 5 + 2, sd + 70) < k * lv(x, y))
      p.m = m[1] + list[(hsh(x, y, sd + 71) * list.length) | 0] + m[2];
  }
  for (let y = 0; y < map.length; y++)
    for (let x = 0; x < map[y].length; x++) {
      const list = WEAR_SWAP.tiles[map[y][x]];
      if (list && hsh(x, y, sd + 72) < k * 1.5 * lv(x, y)) map[y][x] = list[(hsh(x, y, sd + 73) * list.length) | 0];
    }
}
// ---- worn variants of the Well's pieces (content/levels/well.js): piers and rails as they age ----
// a copy of a 64 texture { c, s, h } with grime kinds painted on: marks are [entry, u, v] (texels, v down from the top)
function paintedTex(t, marks) {
  const c = t.c.slice(),
    s = t.s.slice(),
    h = t.h ? t.h.slice() : null,
    put = texelPut(c, s, h);
  for (const [g, u, v] of marks)
    GRIME_K[g.k].paint(
      g,
      grimeStrong((x, y, k, ds, ht, flat) => put(u + x, v + y, k, ds, ht, flat)),
      false,
    );
  return { ...t, c, s, h, ...shrink(c, s), gid: 0 };
}
// a pier tile's worn look, its first storey and the ones above (marks, marksUp: as paintedTex)
const wornPier = (marks, marksUp) => Object.assign(paintedTex(WTEX.I, marks), { up: paintedTex(WTEX.I.up, marksUp) });
// tiles: Ir a rusted pier (runs from every storey's bolted plate, rust round its foot), Id a dented one (a trolley's blow,
// its hazard band scraped off), Ip one patched over an old hole
Object.assign(WTEX, {
  Ir: wornPier(
    [
      [{ k: "rust", s: 0.9, seed: 3 }, 20, 8],
      [{ k: "rust", s: 1.1, seed: 4 }, 44, 40],
      [{ k: "stain", w: 0.25, h: 0.45, c: -2, seed: 5 }, 34, 6],
    ],
    [
      [{ k: "rust", s: 0.5, seed: 6 }, 40, 8],
      [{ k: "stain", w: 0.2, h: 0.4, c: -2, seed: 7 }, 18, 6],
    ],
  ),
  Id: wornPier(
    [
      [{ k: "dent", s: 1, seed: 8 }, 30, 40],
      [{ k: "dirt", w: 0.9, h: 0.25, seed: 9 }, 32, 63],
    ],
    [],
  ),
  Ip: wornPier(
    [
      [{ k: "patch", w: 0.45, h: 0.35, c: 13, seed: 11 }, 30, 30],
      [{ k: "stain", w: 0.2, h: 0.5, c: -2, seed: 12 }, 30, 42],
    ],
    [[{ k: "rust", s: 0.7, seed: 13 }, 24, 8]],
  ),
});
// a worn Well rail (wellRail in 04d-berth: a solid balustrade n cells long, cap at z 13, a post every 32 voxels, a lit strip
// at its foot on the void side): how is rust, dent, chain, tape or bent; the damage is in its middle cell (rust: all along)
function wellRailWorn(n, how) {
  const X = 32 * n,
    a = 32 * ((n - 1) >> 1); // the damaged cell's left end
  return wellRail(n, k => {
    if (how === "rust") {
      for (let x = 2; x < X - 2; x += 2) {
        const r = hsh(x >> 1, n, 401);
        if (r < 0.12) k.box(x, x, 0, 2, 12 - ((2 + r * 50) | 0), 12, 15); // thin runs from under the cap
      }
      for (let x = 0; x < X; x += 32) (k.box(x - 1, x + 1, 0, 2, 0, 1, 2), k.box(x, x + 1, 0, 2, 11, 12, 1)); // rusted post feet and tops
      k.box(a + 12, a + 19, 0, 2, 13, 13, 15); // the cap's paint gone
    } else if (how === "dent") {
      for (let x = a + 6; x <= a + 25; x++)
        for (let z = 2; z <= 11; z++) {
          const d = 1 - ((x - a - 15.5) / 10) ** 2 - ((z - 6.5) / 5) ** 2;
          if (d > 0.2) k.box(x, x, 0, 0, z, z, 255); // pushed in from the walkway side
          if (d > 0.2 && d < 0.5 && z > 7) k.box(x, x, 1, 1, z, z, 15); // dark under its upper lip
        }
      k.box(a + 10, a + 21, 0, 2, 13, 13, 255);
      k.box(a + 10, a + 21, 0, 2, 12, 12, 13); // the cap pressed down
    } else if (how === "chain" || how === "tape") {
      k.box(a + 1, a + 31, 0, 2, 1, 13, 255); // the panel gone, its kick strip left
      k.box(a + 31, a + 31, 0, 2, 0, 12, 15); // a post at its far end
      for (let x = a + 1; x < a + 31; x++) {
        const t = (x - a - 16) / 15,
          sag = how === "chain" ? 4 : 1.5,
          z = Math.round(11 - sag * (1 - t * t));
        if (how === "chain") k.box(x, x, 1, 1, z, z, (x >> 1) & 1 ? 13 : 15);
        else for (const zz of [z, z - 5]) k.box(x, x, 1, 1, zz - 1, zz, ((x + 64) >> 2) & 1 ? 4 : 0); // two bands of hazard tape
      }
    } else if (how === "bent") {
      const p = n > 1 ? a + 32 : a; // the post that took the blow
      for (let x = p - 9; x <= p + 9; x++) {
        const drop = Math.round((9 - Math.abs(x - p)) / 2.2);
        if (drop > 0) (k.box(x, x, 0, 2, 13 - drop, 13, 255), k.box(x, x, 0, 2, 13 - drop, 13 - drop, 13)); // the cap kinked down
      }
      k.box(p, p, 0, 2, 0, 12, 14);
      for (let z = 0; z <= 9; z++) k.box(p + Math.round((z / 9) ** 2 * 3), p + Math.round((z / 9) ** 2 * 3), 0, 2, z, z, 15); // the post leans
      k.box(p - 5, p + 5, 0, 0, 3, 7, 255); // the panel torn in at its foot
      k.box(p - 5, p + 5, 1, 1, 3, 7, 15);
    }
  });
}
for (const how of ["rust", "dent", "chain", "tape", "bent"])
  for (const n of [1, 2, 3, 4]) {
    const nm = "wellRail" + how[0].toUpperCase() + how.slice(1) + n;
    PROP_M[nm] = Object.assign(wellRailWorn(n, how), { noShadow: true });
  }

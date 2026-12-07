// ===== inside the buildings =====
// Every building in the arms can be entered. Towers, offices and shop towers have a lobby and a floor for every storey,
// joined by a lift; the rest are one hall (a bar, the council, a temple, a factory, a greenhouse, a shack). The people
// inside keep hours: residents go to work in the morning and come home at night, sleep in their bunks, and some work
// nights instead.
// what you see from a window: the towers across the street, lit floor by floor
const CITYSKY = new Uint8Array(512 * 180);
(function () {
  seed = 59;
  for (let i = 0; i < 512 * 180; i++) CITYSKY[i] = 0;
  for (let y = 0; y < 30; y++)
    for (let x = 0; x < 512; x++) if (hsh(x >> 1, y, 3) < 0.04) CITYSKY[y * 512 + x] = hsh(x, y, 4) < 0.5 ? 4 : 13; // the ceiling's lights far above
  for (let layer = 0; layer < 2; layer++)
    for (let x = 0; x < 512; ) {
      const w = 10 + ((rnd() * 26) | 0),
        top = (layer ? 40 : 20) + ((rnd() * 50) | 0),
        far = layer === 0;
      for (let xx = x; xx < x + w && xx < 512; xx++)
        for (let y = top; y < 180; y++) {
          const lx = xx - x,
            ly = y - top;
          let c = far ? 15 : 14;
          if (lx > 0 && lx < w - 1 && ly % 4 === 2 && lx % 3 !== 0)
            c = hsh(xx >> 1, (y >> 2) + layer * 99, 7) < (far ? 0.25 : 0.35) ? [4, 3, 11, 12][(hsh(xx, y, 8) * 4) | 0] : 0;
          CITYSKY[y * 512 + xx] = c;
        }
      x += w + ((rnd() * 6) | 0);
    }
  for (let x = 0; x < 512; x++)
    for (let y = 150; y < 180; y++) if (hsh(x, y, 9) < 0.08) CITYSKY[y * 512 + x] = [4, 3, 2][(hsh(x, y, 10) * 3) | 0];
})(); // the street far below
// a street door, and the lift doors with their floor light
WTEX.E = wall(
  (x, y) => {
    if (x >= 6 && x <= 25 && y >= 6) {
      if (x === 6 || x === 25 || y === 6) return [13, 0];
      if (x === 15 || x === 16) return [0, 0];
      return [9, (y - 6) * 0.02 + (x < 16 ? 0.1 : -0.05)];
    }
    if (y >= 3 && y <= 4 && x >= 10 && x <= 21) return [20, 0];
    return [14, 0.1];
  },
  { k: 170 },
);
WTEX.L = wall(
  (x, y) => {
    if (y >= 3 && y <= 5 && x >= 12 && x <= 19) return [x === 15 || x === 16 ? 27 : 0, 0];
    if (x >= 7 && x <= 24 && y >= 8) {
      if (x === 7 || x === 24 || y === 8) return [12, 0];
      if (x === 15 || x === 16) return [0, 0];
      return [13, (x < 16 ? x - 7 : 24 - x) * 0.04];
    }
    return [15, 0.1];
  },
  { k: 171 },
);
// inside walls, by how well people live: glass and light for the rich, plate and screens for the middle, scrap for the poor
const glassp = c => (x, y) => {
  if (x <= 1) return [0, 0];
  if (y === 24) return [c, 0];
  if (y === 25) return [0, 0.1];
  return [8, 0.15 + (y / 32) * 0.25 + (x === 2 ? -0.25 : 0) + (hsh(x >> 3, y >> 3, c) < 0.1 ? 0.15 : 0)];
};
const glyphs = (x, y) => {
  if (x <= 1) return [0, 0];
  if (x >= 12 && x <= 19 && y >= 4 && y <= 25) {
    if (x === 12 || x === 19) return [4, 0];
    return hsh(x, y >> 1, 41) < 0.35 ? [20, 0] : [7, 0.3];
  }
  return [7, 0.25 + (vnz(x / 3, y / 3, 42, 11) - 0.5) * 0.3];
};
const pods = (x, y) => {
  const px = x & 15;
  if (y >= 5 && y <= 24 && px >= 2 && px <= 13) {
    if (px === 2 || px === 13 || y === 5 || y === 24) return [13, 0];
    if (y >= 8 && y <= 10 && px >= 5 && px <= 10) return [hsh(x >> 4, 1, 43) < 0.5 ? 27 : 18, 0];
    return [14, 0.2 + (y - 5) * 0.01];
  }
  return [15, 0.2];
};
const holo = k => (x, y) => {
  if (x >= 4 && x <= 27 && y >= 5 && y <= 22) {
    if (x === 4 || x === 27 || y === 5 || y === 22) return [0, 0];
    return y & 1 ? [16 + [11, 1, 4, 10][k], 0] : hsh(x >> 2, y >> 1, k + 44) < 0.5 ? [16 + [9, 1, 2, 11][k], 0] : [0, 0.2];
  }
  return [15, 0.2];
};
const IPOOL = {
  corr: WV.walk,
  lift: WV.walk,
  apt3: [wall(glassp(27), { k: 172, trim: 0 }), wall(holo(0), { k: 173, trim: 0 }), wall(glassp(26), { k: 174, trim: 0 })],
  apt: [wall(plates, { k: 193 }), wall(conduit, { k: 194 }), wall(screen(1), { k: 195 })],
  apt0: [wall(rust(2), { k: 196, dirt: 1.6 }), wall(pods, { k: 197, dirt: 1.3 }), wall(rust(4), { k: 198, dirt: 1.6 })],
  lobby: [wall(glassp(27), { k: 175, trim: 0 }), wall(holo(1), { k: 176, trim: 0 })],
  office: [wall(plates, { k: 177 }), wall(screen(1), { k: 178 })],
  bar: [wall(neon(1), { k: 179 }), wall(holo(2), { k: 180, trim: 1 }), wall(neon(3), { k: 181 })],
  council: [wall(glassp(20), { k: 199, trim: 4 }), wall(holo(3), { k: 200, trim: 4 }), wall(glassp(20), { k: 201, trim: 4 })],
  temple: [wall(glyphs, { k: 182, trim: 4 }), wall(glyphs, { k: 183, trim: 4 })],
  archive: [wall(shelves(0), { k: 184 }), wall(shelves(1), { k: 185 })],
  factory: [wall(pipes, { k: 186, dirt: 1.4 }), wall(hazard, { k: 187 }), wall(vent, { k: 188 })],
  green: [wall(vines(2), { k: 189 }), wall(vines(3), { k: 190 })],
  shack: [wall(rust(2), { k: 191, dirt: 1.6 }), wall(rust(4), { k: 192, dirt: 1.6 })],
};
const HALLCEIL = mk((x, y) => {
  if ((x & 7) === 0 || (y & 7) === 0) return [0, 0.1];
  if ((x & 7) === 4 && (y & 7) > 1 && (y & 7) < 7) return [hsh(x >> 3, y >> 3, 47) < 0.5 ? 20 : 15, 0.1];
  return [15, 0.35 + (hsh(x >> 3, y >> 3, 46) - 0.5) * 0.2];
}); // light strips in a high ceiling
const RESN = [
  "Mara",
  "Teo",
  "Ilse",
  "Rho",
  "Benno",
  "Asha",
  "Kito",
  "Wen",
  "Pell",
  "Juno",
  "Oskar",
  "Lina",
  "Dace",
  "Nell",
  "Vash",
  "Tamsin",
  "Edo",
  "Fern",
  "Ruu",
  "Sabine",
];
function genInside(id) {
  const [, lv, bs, fs] = id.split(":"),
    OUT = getLevel(lv),
    B = OUT.blds[+bs],
    f = +fs,
    rpk = a => a[(rnd() * a.length) | 0],
    ri = (a, b) => a + ((rnd() * (b - a + 1)) | 0);
  seed = (+bs * 97 + f * 13 + lv.length * 7919 + 1) | 0;
  const multi = ["tower", "office", "shops"].includes(B.kind),
    top = multi ? Math.max(2, B.h) : 1,
    tier = TSTY[B.sty] && TSTY[B.sty].tier != null ? TSTY[B.sty].tier : 1,
    aptC = tier >= 2 ? "apt3" : tier === 0 ? "apt0" : "apt";
  const Wd = 28,
    Hd = 24,
    map = [];
  for (let y = 0; y < Hd; y++) map.push(Array(Wd).fill("#"));
  const cat = Array(Wd * Hd).fill(""),
    rn = Array(Wd * Hd).fill(""),
    props = [],
    lamps = [],
    npcs = [];
  const R = (x0, y0, x1, y1, c, name) => {
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++) {
        map[y][x] = ".";
        cat[y * Wd + x] = c;
        rn[y * Wd + x] = name;
      }
  };
  const put = (m, x, y, fa, o) => props.push(Object.assign({ m, x, y, fa }, o));
  // furniture against a room's walls
  const furnish = (x0, y0, x1, y1, list) => {
    const spots = [];
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        for (const [dx, dy] of [
          [0, -1],
          [0, 1],
          [-1, 0],
          [1, 0],
        ]) {
          const t = map[y + dy][x + dx];
          if (t === "#" || t === "W") spots.push([x, y, dx, dy]);
        }
    const out = [];
    for (const m of list) {
      if (!spots.length) break;
      const [x, y, dx, dy] = spots.splice((rnd() * spots.length) | 0, 1)[0],
        M = PROP_M[m],
        dep = M.Y / 32;
      const p = {
        m,
        x: x + 0.5 + dx * (0.5 - dep / 2 - 0.04),
        y: y + 0.5 + dy * (0.5 - dep / 2 - 0.04),
        fa: Math.atan2(-dy, -dx),
      };
      props.push(p);
      out.push(p);
    }
    return out;
  };
  const person = o => {
    const li = citizenLook((npcs.length * 5 + +bs * 3 + f) % 24);
    const n = Object.assign(
      { id: id + "#" + npcs.length, cit: 1, fa: PI / 2, att: "near", sp: 0.5, look: li.look, vox: li.vox },
      o,
    );
    if (!n.route)
      n.route = [
        { wait: 6 + rnd() * 8, face: rnd() * 6.28, pose: o.pose || "idle" },
        { wait: 5, face: rnd() * 6.28 },
      ];
    npcs.push(n);
    return n;
  };
  const rname = job => rpk(RESN) + ", " + job;
  let exit = null,
    lift = null,
    range = null,
    label = B.name,
    high = multi
      ? f === 0 && tier >= 2
        ? 3
        : f > 0 && tier >= 3
          ? 2
          : 1
      : ["council", "temple", "factory", "archive", "market"].includes(B.kind)
        ? 3
        : 1;
  if (multi && f > 0 && B.kind !== "office") {
    // a residential floor: a corridor down the middle, apartments either side, the lift at the west end
    label = B.name + " · floor " + f;
    R(1, 10, 26, 13, "corr", "Corridor");
    R(1, 10, 2, 13, "lift", "Lift hall");
    map[11][0] = map[12][0] = "L";
    lift = { x: 1.6, y: 12, a: 0 };
    for (let x = 4; x <= 24; x += 6)
      lamps.push({ x: x + 0.5, y: 11.5, r: 3.4, i: 0.8, fl: B.sty === "rust" && rnd() < 0.3 ? 1 : 0 });
    if (tier >= 2) {
      put("planter", 3.3, 10.45, PI / 2);
      put("hologram", 25.2, 10.6, 0);
    } else {
      put("vending", 25.2, 13.6, -PI / 2);
      if (tier === 0) put("barrel", 3.3, 10.45, 0);
    }
    const apts = [],
      XR =
        tier >= 3
          ? [
              [1, 12],
              [14, 26],
            ]
          : tier === 0
            ? [
                [1, 3],
                [5, 7],
                [9, 11],
                [13, 15],
                [17, 19],
                [21, 23],
                [25, 26],
              ]
            : [
                [1, 6],
                [8, 13],
                [15, 20],
                [22, 26],
              ];
    for (const [y0, y1, dy] of [
      [1, 8, -1],
      [15, 22, 1],
    ])
      for (const [x0, x1] of XR) {
        const nm = (tier >= 3 ? "Penthouse " : tier === 0 ? "Pod " : "Hab ") + f + String.fromCharCode(65 + apts.length);
        R(x0, y0, x1, y1, aptC, nm);
        const dx = (x0 + x1) >> 1,
          dyy = dy < 0 ? 9 : 14;
        map[dyy][dx] = "D";
        for (let x = x0; x <= x1; x++) if ((x - x0) % 3 === 1) map[dy < 0 ? 0 : 23][x] = "W";
        apts.push({
          x0,
          y0,
          x1,
          y1,
          door: [dx + 0.5, dyy + 0.5],
          inside: [dx + 0.5, dy < 0 ? y1 - 0.5 : y0 + 0.5],
          out: [dx + 0.5, dy < 0 ? 11 : 12.5],
          nm,
        });
      }
    for (const a of apts) {
      const cx = (a.x0 + a.x1 + 1) / 2,
        cy = (a.y0 + a.y1 + 1) / 2;
      lamps.push({ x: cx, y: cy, r: tier >= 3 ? 4.5 : 3.2, i: tier === 0 ? 0.55 : 0.75, fl: tier === 0 && rnd() < 0.4 ? 1 : 0 });
      if (rnd() < 0.12) {
        a.empty = 1;
        furnish(a.x0, a.y0, a.x1, a.y1, ["crate", "barrel"]);
        continue;
      }
      const beds = furnish(
        a.x0,
        a.y0,
        a.x1,
        a.y1,
        tier >= 3
          ? ["bunk", "table", "hologram", "planter", "medpod", "vending", "planter", "console"]
          : tier === 0
            ? ["bunk", "barrel", "crate"]
            : ["bunk", "table", "shelf", "lockers", "bunk"],
      ).filter(p => p.m === "bunk");
      const n = ri(1, 3);
      for (let k = 0; k < n; k++) {
        const r = rnd(),
          sched = r < 0.55 ? "day" : r < 0.75 ? "night" : "home",
          bed = beds[k % Math.max(1, beds.length)];
        person({
          name: rname(sched === "home" ? "resident" : sched === "day" ? "commuter" : "night worker"),
          job: "home",
          sched,
          apt: a,
          bed,
          x: cx,
          y: cy,
          homeRoute: [
            { to: [cx - 0.8 + rnd() * 1.6, cy - 0.8 + rnd() * 1.6] },
            { wait: 6 + rnd() * 8, face: rnd() * 6.28 },
            { to: [cx - 0.8 + rnd() * 1.6, cy - 0.8 + rnd() * 1.6] },
            { wait: 6 + rnd() * 8, face: rnd() * 6.28, pose: "work" },
          ],
        });
      }
    }
  } else if (multi && f > 0) {
    // an office floor: desks in rows
    label = B.name + " · floor " + f;
    R(1, 1, 26, 22, "office", "Office floor " + f);
    map[11][0] = map[12][0] = "L";
    lift = { x: 1.6, y: 12, a: 0 };
    for (let x = 2; x <= 25; x += 3) map[0][x] = map[23][x] = "W";
    for (let y = 3; y <= 20; y += 4)
      for (let x = 5; x <= 23; x += 6) {
        put("table", x + 0.5, y + 0.5, PI / 2);
        if (rnd() < 0.7)
          person({
            name: rname("clerk"),
            job: "desk",
            sched: "work",
            x: x + 0.5,
            y: y + 1.4,
            fa: -PI / 2,
            route: [{ wait: 1e9, face: -PI / 2, pose: "work" }],
          });
      }
    for (let y = 4; y <= 20; y += 6) for (let x = 5; x <= 23; x += 6) lamps.push({ x: x + 0.5, y: y + 0.5, r: 4, i: 0.9 });
  } else if (multi) {
    // the lobby: the street door to the south, the lift to the north
    R(1, 1, 26, 22, "lobby", B.name + " · lobby");
    if (tier >= 2) {
      for (const x of [6, 21]) for (const y of [6, 16]) map[y][x] = "#";
      put("hologram", 14, 9, 0);
    } else if (tier === 0) {
      put("brazier", 20.5, 6.5, 0);
      put("crate", 7.5, 18.5, 0);
    }
    map[23][13] = map[23][14] = "E";
    exit = { x: 14, y: 21.8, a: -PI / 2 };
    map[0][13] = map[0][14] = "L";
    lift = { x: 14, y: 1.7, a: -PI / 2 };
    for (const x of [3, 24]) for (let y = 4; y <= 19; y += 5) put("planter", x + 0.5, y + 0.5, 0);
    put("lockers", 6, 1.45, PI / 2);
    put("lockers", 22, 1.45, PI / 2);
    for (let y = 6; y <= 18; y += 6) for (let x = 6; x <= 21; x += 5) lamps.push({ x: x + 0.5, y: y + 0.5, r: 4.5, i: 1 });
    if (B.kind === "shops") {
      for (let y = 5; y <= 18; y += 4)
        for (const [x, fa] of [
          [7.5, 0],
          [20.5, PI],
        ]) {
          put("counter", x, y + 0.5, fa);
          person({
            name: rname("shopkeeper"),
            job: "shop",
            sched: "work",
            x: x + (fa ? 1 : -1),
            y: y + 0.5,
            fa,
            route: [{ wait: 1e9, face: fa, pose: "work" }],
          });
        }
      label = B.name + " · shops";
    } else {
      put("counter", 14, 16.5, PI / 2);
      person({
        name: rname(B.kind === "office" ? "reception" : "concierge"),
        job: "concierge",
        x: 14,
        y: 17.6,
        fa: -PI / 2,
        route: [{ wait: 1e9, face: -PI / 2, pose: "work" }],
      });
      for (const x of [8, 19]) put("bench", x + 0.5, 10.5, 0);
    }
    for (let k = 0; k < 4; k++)
      person({
        name: rname(rpk(["visitor", "resident", "courier"])),
        job: "home",
        sched: rpk(["day", "work", "home"]),
        x: 5 + rnd() * 18,
        y: 4 + rnd() * 14,
        route: [
          { to: [5 + rnd() * 18, 4 + rnd() * 14] },
          { wait: 4 + rnd() * 6, face: rnd() * 6.28 },
          { to: [5 + rnd() * 18, 4 + rnd() * 14] },
          { wait: 4 + rnd() * 6, face: rnd() * 6.28 },
        ],
      });
  } else {
    // a single hall
    const K = {
      bar: ["bar", "Bar"],
      council: ["council", "Council chamber"],
      temple: ["temple", "Temple"],
      archive: ["archive", "Archive stacks"],
      factory: ["factory", "Machine floor"],
      greenhouse: ["green", "Grow hall"],
      shack: ["shack", "Inside"],
      house: ["apt", "Home"],
      school: ["office", "Classroom"],
      guild: ["factory", "Union floor"],
      barracks: ["shack", "Barracks"],
      clinic: [tier >= 2 ? "apt3" : tier === 0 ? "shack" : "office", "Ward"],
      chrome: ["office", "The Scratched Door · the vats"],
    }[B.kind] || ["lobby", "Hall"];
    const small = B.kind === "shack" || B.kind === "house",
      med = ["bar", "school", "barracks", "greenhouse", "guild", "clinic"].includes(B.kind),
      x0 = small ? 10 : med ? 5 : 2,
      y0 = small ? 14 : med ? 8 : 2,
      x1 = small ? 17 : med ? 22 : 25,
      y1 = 21;
    R(x0, y0, x1, y1, K[0], K[1]);
    map[y1 + 1][(x0 + x1) >> 1] = "E";
    exit = { x: ((x0 + x1) >> 1) + 0.5, y: y1 - 0.2, a: -PI / 2 };
    for (let y = y0 + 2; y <= y1; y += 5)
      for (let x = x0 + 2; x <= x1; x += 6)
        lamps.push({ x: x + 0.5, y: y + 0.5, r: small ? 3 : 4.5, i: B.kind === "bar" ? 0.7 : 1, fl: B.kind === "shack" ? 1 : 0 });
    const cx = (x0 + x1 + 1) / 2;
    if (!small && ["bar", "temple", "factory", "guild", "council"].includes(B.kind))
      for (let y = y0 + 4; y <= y1 - 3; y += 4)
        for (const x of [x0, x1]) {
          if (B.kind === "bar") {
            map[y][x] = map[y][x + (x === x0 ? 1 : -1)] = "#";
          } else if (B.kind !== "council" || y > y0 + 5) map[y][x + (x === x0 ? 1 : -1)] = "#";
        }
    if (B.kind === "bar") {
      for (let x = x0 + 3; x <= x1 - 3; x += 3) put("counter", x + 0.5, y0 + 2.5, PI / 2);
      person({
        name: rname("bartender"),
        job: "bar",
        sched: "nightwork",
        x: cx,
        y: y0 + 1.4,
        fa: PI / 2,
        route: [{ wait: 1e9, face: PI / 2, pose: "work" }],
      });
      for (let y = y0 + 6; y <= y1 - 2; y += 4)
        for (let x = x0 + 3; x <= x1 - 3; x += 5) {
          put("table", x + 0.5, y + 0.5, 0);
          person({
            name: rname(rpk(["regular", "drinker", "dancer"])),
            job: "guest",
            sched: "nightwork",
            x: x + 0.5,
            y: y + 1.4,
            fa: -PI / 2,
          });
        }
    } else if (B.kind === "council") {
      put("lectern", cx, y0 + 1.2, PI / 2);
      for (let y = y0 + 5; y <= y1 - 2; y += 3)
        for (let x = x0 + 3; x <= x1 - 3; x += 5) {
          put("bench", x + 0.5, y + 0.5, -PI / 2);
          if (rnd() < 0.6)
            person({
              name: rname("delegate"),
              job: "delegate",
              sched: "work",
              x: x + 0.5,
              y: y + 1.3,
              fa: -PI / 2,
              route: [{ wait: 1e9, face: -PI / 2 }],
            });
        }
      put("hologram", cx, y0 + 5.5, 0);
      for (let x = x0 + 2; x <= x1 - 2; x += 4) put("banner_b", x + 0.5, y0 + 0.6, 0);
      put("statue", x0 + 1.5, y0 + 1.5, PI / 4);
      put("statue", x1 - 0.5, y0 + 1.5, (PI * 3) / 4);
      person({
        name: "The Speaker of the Council",
        job: "speaker",
        sched: "work",
        x: cx,
        y: y0 + 2.3,
        fa: PI / 2,
        route: [{ wait: 1e9, face: PI / 2 }],
      });
    } else if (B.kind === "temple") {
      put("lectern", cx, y0 + 1.2, PI / 2);
      put("crystal", cx, y0 + 4, 0);
      for (const x of [x0 + 3, x1 - 3]) put("obelisk", x + 0.5, y0 + 3.5, 0);
      for (let x = x0 + 2; x <= x1 - 2; x += 5) put("brazier", x + 0.5, y0 + 0.6, 0);
      for (let y = y0 + 5; y <= y1 - 2; y += 3) for (let x = x0 + 4; x <= x1 - 4; x += 6) put("bench", x + 0.5, y + 0.5, -PI / 2);
      person({
        name: rname("Earthbound monk"),
        job: "shrine",
        x: cx,
        y: y0 + 2.4,
        fa: PI / 2,
        route: [{ wait: 1e9, face: PI / 2, pose: "work" }],
      });
      for (let k = 0; k < 4; k++)
        person({
          name: rname("worshipper"),
          job: "home",
          sched: "day",
          x: x0 + 4 + rnd() * (x1 - x0 - 8),
          y: y0 + 6 + rnd() * 8,
          fa: -PI / 2,
          route: [{ wait: 1e9, face: -PI / 2 }],
        });
    } else if (B.kind === "archive") {
      for (let y = y0 + 3; y <= y1 - 2; y += 3) for (let x = x0 + 2; x <= x1 - 2; x++) if ((x - x0) % 7 !== 3) map[y][x] = "#";
      person({ name: rname("archivist"), job: "archive", sched: "work", x: cx, y: y0 + 1.4, fa: PI / 2 });
    } else if (B.kind === "factory") {
      for (const x of [x0 + 3, x1 - 3]) put("bigtank", x + 0.5, y0 + 2.5, 0);
      put("pylon", cx, y0 + 2, 0);
      for (let y = y0 + 8; y <= y1 - 2; y += 5)
        for (let x = x0 + 3; x <= x1 - 3; x += 6) {
          put(rpk(["generator", "tanks", "spool", "generator"]), x + 0.5, y + 0.5, PI / 2);
          if (rnd() < 0.6)
            person({
              name: rname(rpk(["machinist", "welder", "hauler"])),
              job: "worker",
              sched: rnd() < 0.5 ? "work" : "nightwork",
              x: x + 0.5,
              y: y + 1.7,
              fa: -PI / 2,
              route: [{ wait: 1e9, face: -PI / 2, pose: "work" }],
            });
        }
    } else if (B.kind === "greenhouse") {
      for (let y = y0 + 2; y <= y1 - 1; y += 3)
        for (let x = x0 + 2; x <= x1 - 2; x += 2) put(x % 6 ? "planter" : "tree", x + 0.5, y + 0.5, 0);
      for (let k = 0; k < 3; k++)
        person({
          name: rname("gardener"),
          job: "shed",
          sched: "work",
          x: x0 + 3 + rnd() * (x1 - x0 - 6),
          y: y0 + 3.5 + 3 * k,
          fa: 0,
        });
    } else if (B.kind === "house") {
      furnish(x0, y0, x1, y1, ["bunk", "table", "vending", "shelf"]);
      person({ name: rname("resident"), job: "shack", x: cx, y: y0 + 3, fa: PI / 2 });
    } else if (B.kind === "school") {
      put("lectern", cx, y0 + 1.2, PI / 2);
      for (let y = y0 + 4; y <= y1 - 2; y += 3)
        for (let x = x0 + 3; x <= x1 - 3; x += 4) {
          put("table", x + 0.5, y + 0.5, 0);
          if (rnd() < 0.5)
            person({
              name: rname("pupil"),
              job: "school",
              sched: "work",
              x: x + 0.5,
              y: y + 1.3,
              fa: -PI / 2,
              route: [{ wait: 1e9, face: -PI / 2, pose: "work" }],
            });
        }
      person({ name: rname("teacher"), job: "teacher", sched: "work", x: cx, y: y0 + 2.2, fa: PI / 2 });
    } else if (B.kind === "guild") {
      put("lectern", cx, y0 + 1.2, PI / 2);
      for (let x = x0 + 2; x <= x1 - 2; x += 6) put("generator", x + 0.5, y1 - 0.6, 0);
      for (let y = y0 + 5; y <= y1 - 3; y += 3)
        for (let x = x0 + 3; x <= x1 - 3; x += 5) {
          put("bench", x + 0.5, y + 0.5, -PI / 2);
          if (rnd() < 0.5)
            person({
              name: rname(rpk(["steward", "welder", "machinist"])),
              job: "worker",
              sched: "work",
              x: x + 0.5,
              y: y + 1.3,
              fa: -PI / 2,
              route: [{ wait: 1e9, face: -PI / 2, pose: "work" }],
            });
        }
    } else if (B.kind === "barracks") {
      for (let y = y0 + 2; y <= y1 - 1; y += 3) for (const x of [x0 + 1, x1 - 1]) put("bunk", x + 0.5, y + 0.5, x < cx ? 0 : PI);
      for (let y = y0 + 3; y <= y1 - 3; y += 4) put("dummy", cx, y + 0.5, 0);
      put("rack", cx, y0 + 0.6, PI / 2);
      for (let k = 0; k < 3; k++) person({ name: rname("gladiator"), job: "shack", x: cx - 3 + k * 3, y: y1 - 2, fa: -PI / 2 });
    } else if (B.kind === "clinic") {
      for (let y = y0 + 2; y <= y1 - 2; y += 3)
        for (const x of [x0 + 1, x1 - 1]) put(tier === 0 ? "bunk" : "medpod", x + 0.5, y + 0.5, x < cx ? 0 : PI);
      put("counter", cx, y1 - 3.5, PI / 2);
      put("lockers", cx - 3, y0 + 0.5, PI / 2);
      put("console", cx + 3, y0 + 0.6, PI / 2);
      person({
        name: "Doctor " + rpk(RESN),
        job: "doctor",
        x: cx,
        y: y1 - 4.6,
        fa: PI / 2,
        route: [{ wait: 1e9, face: PI / 2, pose: "work" }],
      });
      for (let k = 0; k < (tier === 0 ? 5 : 2); k++)
        person({
          name: rname("patient"),
          job: "home",
          x: x0 + 2.5 + rnd() * (x1 - x0 - 5),
          y: y0 + 3 + rnd() * (y1 - y0 - 8),
          fa: rnd() * 6,
        });
    } else if (B.kind === "chrome") {
      // the workshop and imprint tanks in front, the sparring floor behind a wall with a gap
      for (let x = x0; x <= x1; x++) if (x < 12 || x > 15) map[11][x] = "#";
      for (let y = y0; y <= 10; y++)
        for (let x = x0; x <= x1; x++) {
          cat[y * Wd + x] = "factory";
          rn[y * Wd + x] = "Sparring floor";
        }
      for (const [x, y] of [
        [6, 6],
        [11, 5],
        [17, 6],
        [21, 4],
        [8, 3],
        [15, 3],
      ])
        put(rnd() < 0.5 ? "crate" : "stack", x + 0.5, y + 0.5, 0);
      put("console", 10.5, 12.45, PI / 2, { sim: 1 });
      put("hologram", 17.5, 12.6, 0);
      for (const y of [14, 17, 20])
        for (const x of [x0 + 1, x1 - 1]) put(y === 17 ? "medpod" : "gvat", x + 0.5, y + 0.5, x < cx ? 0 : PI);
      for (const x of [cx - 3, cx + 3]) put("gvat", x, 20.5, 0);
      for (const y of [14, 20]) for (const x of [x0 + 2, x1 - 2]) lamps.push({ x: x + 0.5, y: y + 0.5, r: 3, i: 0.9 });
      lamps.push({ x: cx, y: 19.5, r: 3.5, i: 0.8 });
      put("counter", cx, 16.5, PI / 2);
      put("lockers", cx - 4, y1 - 0.55, -PI / 2);
      put("console", cx + 4, y1 - 0.6, -PI / 2);
      for (let x = x0 + 2; x <= x1 - 2; x += 7) lamps.push({ x: x + 0.5, y: 6.5, r: 4, i: 0.8 });
      person({
        name: "Sable, wright",
        job: "doctor",
        x: cx,
        y: 15.8,
        fa: PI / 2,
        route: [{ wait: 1e9, face: PI / 2, pose: "work" }],
      });
      person({ name: "A hooded stranger", job: "home", x: x1 - 4 - rnd() * 2, y: 14 + rnd() * 4, fa: PI });
      range = { x0: x0 + 1, y0: y0 + 1, x1: x1 - 1, y1: 9, px: cx, py: 9.6 };
    } else if (B.kind === "shack") {
      furnish(x0, y0, x1, y1, ["bunk", "barrel", "brazier", "crate"]);
      person({ name: rname("squatter"), job: "shack", x: cx, y: y0 + 3, fa: PI / 2 });
    }
  }
  // floors and ceilings
  const fl = [],
    cl = [];
  for (let y = 0; y < Hd; y++)
    for (let x = 0; x < Wd; x++) {
      const c = cat[y * Wd + x],
        h = hsh(x, y, 60 + f);
      fl.push(
        c === "apt3" || c === "council" || (c === "lobby" && tier >= 2)
          ? MARBLE
          : c === "bar"
            ? DFL.neon[0]
            : c === "temple"
              ? MOSAIC[0]
              : c === "green"
                ? SOILF
                : c === "apt0" || c === "shack" || c === "factory"
                  ? DFL.rust[(h * 2) | 0]
                  : c === "lobby"
                    ? SLABF[0]
                    : FLT[0][(h * 4) | 0],
      );
      cl.push(CEILS[(hsh(x, y, 61) * CEILS.length) | 0]);
    }
  for (const l of lamps) cl[(l.y | 0) * Wd + (l.x | 0)] = CEIL_LAMP;
  dressWalls(map, props, Wd, Hd, 0.13, (x, y) => ["lift"].includes(cat[y * Wd + x]));
  // cover: open rooms get crates, tables and planters out in the floor, so a fight has somewhere to hide
  {
    const COV = {
      bar: ["table", "table", "crate"],
      green: ["planter", "planter", "crate"],
      apt3: ["planter", "table"],
      apt: ["table", "crate", "lockers"],
      apt0: ["crate", "barrel", "crate"],
      factory: ["stack", "crateM", "crate", "spool"],
      shack: ["barrel", "crate"],
    };
    const skip = { corr: 1, lift: 1, council: 1, temple: 1, office: 1, lobby: 1, "": 1 },
      occ = (x, y) =>
        props.some(p => Math.abs(p.x - x) < 2 && Math.abs(p.y - y) < 2) ||
        npcs.some(n => Math.abs(n.x - x) < 1.4 && Math.abs(n.y - y) < 1.4);
    for (let y = 2; y < Hd - 2; y++)
      for (let x = 2; x < Wd - 2; x++) {
        const c = cat[y * Wd + x];
        if (skip[c] || rnd() > 0.08) continue;
        let ok = true;
        for (let v = -2; v <= 2 && ok; v++)
          for (let u = -2; u <= 2; u++) {
            const t = map[y + v] && map[y + v][x + u];
            if (Math.abs(u) <= 1 && Math.abs(v) <= 1 && t !== ".") ok = false;
            if (t === "D" || t === "E" || t === "L") ok = false;
          }
        if (!ok || occ(x + 0.5, y + 0.5)) continue;
        const l = COV[c] || ["crate", "crateM", "stack", "crate"];
        put(l[(rnd() * l.length) | 0], x + 0.5, y + 0.5, rnd() < 0.5 ? 0 : PI / 2);
      }
  }
  const P2 = [];
  for (const p of props) {
    const M = PROP_M[p.m];
    if (!M) continue;
    const a = Math.abs(Math.sin(p.fa)) > 0.7;
    p.mm = M;
    p.h = M.Z * M.s;
    p.hx = ((a ? M.X : M.Y) * M.s) / 2;
    p.hy = ((a ? M.Y : M.X) * M.s) / 2;
    if (map[p.y | 0][p.x | 0] !== ".") continue;
    let bad = false;
    for (let y = (p.y | 0) - 1; y <= (p.y | 0) + 1; y++)
      for (let x = (p.x | 0) - 1; x <= (p.x | 0) + 1; x++) if (map[y] && "DEL".includes(map[y][x])) bad = true;
    if (!bad) P2.push(p);
  }
  for (const n of npcs) {
    n.spr = n.vox.idle.por;
    n.pose = "idle";
    n.si = 0;
    n.t = rnd() * 4;
    n.attnT = 0;
    n.barkT = 2 + rnd() * 10;
    n.phase = 0;
    n.bub = null;
    n.hx = n.x;
    n.hy = n.y;
    n.hroute = n.route;
  }
  const pools = Object.assign({ base: IPOOL.corr }, IPOOL);
  return {
    id,
    n: label,
    kind: "inside",
    range,
    B,
    lv,
    floor: f,
    top,
    MW: Wd,
    MH: Hd,
    MAP: map,
    FLR: new Uint8Array(Wd * Hd),
    CFL: fl,
    CCL: cl,
    PROPS: P2,
    LAMPS: lamps,
    NPCS: npcs,
    fcat: cat,
    pools,
    skyp: CITYSKY,
    ceil: high > 1 ? high : undefined,
    hiceil: HALLCEIL,
    fog: high > 1 ? 0.07 : undefined,
    def: ZONEDEF[B.zone] || ZBAY,
    exit,
    lift,
    region: (x, y) => rn[clamp(y | 0, 0, Hd - 1) * Wd + clamp(x | 0, 0, Wd - 1)] || label,
  };
}
// going in and out, and up and down
function enterBuilding(B) {
  const L = getLevel("in:" + CUR.id + ":" + B.id + ":0");
  useLevel(L);
  const e = L.exit;
  goWalk(e.x, e.y, e.a);
  snd("door");
  toast(B.name + "<br><small>" + bldDesc(B) + "</small>", 3);
}
function leaveBuilding() {
  const L = getLevel(CUR.lv),
    B = CUR.B,
    e = B.ent;
  useLevel(L);
  goWalk(e.x + 0.5 + e.dx * 1.2, e.y + 0.5 + e.dy * 1.2, Math.atan2(e.dy, e.dx));
  snd("door");
}
function goFloor(f) {
  const L = getLevel("in:" + CUR.lv + ":" + CUR.B.id + ":" + f);
  useLevel(L);
  const p = L.lift;
  goWalk(p.x + (f ? 0.6 : 0), p.y + (f ? 0 : 0.6), f ? 0 : PI / 2);
  snd("door");
  S.clock += 1;
  toast(f ? CUR.n : CUR.B.name + " · lobby", 2);
}
function openLift() {
  const f = CUR.floor,
    top = CUR.top - 1,
    o = [],
    go = (t, n) => {
      n = clamp(n, 0, top);
      if (n !== f)
        o.push({
          t,
          act: () => {
            close();
            goFloor(n);
          },
        });
    };
  go("Lobby and the street door", 0);
  if (f + 1 <= top) go("Up one floor (" + (f + 1) + ")", f + 1);
  if (f + 5 <= top) go("Up five floors (" + (f + 5) + ")", f + 5);
  if (f - 1 >= 1) go("Down one floor (" + (f - 1) + ")", f - 1);
  if (f - 5 >= 1) go("Down five floors (" + (f - 5) + ")", f - 5);
  go("Top floor (" + top + ")", top);
  if (top > 12) go("Somewhere in the middle (" + (top >> 1) + ")", top >> 1);
  say(
    { name: "Lift", spr: portraitTram },
    (f ? "Floor " + f : "Lobby") + " of " + top + ". Where to?",
    o.concat([bye("Stay here.")]),
  );
}
const bldDesc = B =>
  ({
    chrome: "No sign. Someone has scratched a little flame into the paint. People walk past it quickly.",
    tower: B.h + " storeys of homes. Take the lift up.",
    office: B.h + " storeys of offices.",
    shops: "Shops on the ground floor, homes above.",
    bar: "Open all night.",
    council: "Where the forty seats sit and the fleet is governed.",
    temple: "The Earthbound pray here for a planet none of them have seen.",
    archive: "Every vote since the Departure.",
    factory: "Machines that never stop.",
    greenhouse: "Warm, wet and pink under the grow-lights.",
    shack: "Somebody's home.",
    clinic: "The doctor will see you. For a price.",
    house: "A worker's hab: a bunk, a table, a ration screen.",
    school: "Forty kids, one teacher, and a portrait of the Council.",
    guild: "Where the Salvage Union votes on whether to strike.",
    barracks: "The fighters sleep here between bouts.",
  })[B.kind] || "";
// the people indoors and out keep hours
function presence(n, h) {
  const s = n.sched;
  if (s === "home") return h >= 23 || h < 6.5 ? "sleep" : "home";
  if (s === "day") {
    if (h >= 7.5 && h < 8.25) return "out";
    if (h >= 8.25 && h < 18) return "away";
    if (h >= 18 && h < 18.75) return "in";
    return h >= 23 || h < 6.5 ? "sleep" : "home";
  }
  if (s === "night") {
    if (h >= 19.5 && h < 20.25) return "out";
    if (h >= 20.25 || h < 5.5) return "away";
    if (h >= 5.5 && h < 6.25) return "in";
    return h >= 9 && h < 16 ? "sleep" : "home";
  }
  if (s === "work") return h >= 8 && h < 18 ? "home" : "away";
  if (s === "nightwork") return h >= 18 || h < 4 ? "home" : "away";
  return "home";
}
// how busy the streets are by the hour: rush hours, quiet nights
const DENS = [
  0.15, 0.12, 0.1, 0.1, 0.12, 0.25, 0.45, 0.85, 1, 0.75, 0.7, 0.7, 0.8, 0.75, 0.7, 0.7, 0.85, 1, 1, 0.8, 0.7, 0.6, 0.4, 0.25,
];
function placePerson(n, st) {
  n.sleep = null;
  n.gone = 0;
  if (st === "sleep" && n.bed) {
    const b = n.bed;
    n.x = b.x;
    n.y = b.y;
    n.sleep = Math.abs(Math.sin(b.fa)) > 0.7 ? [1.45, 0] : [0, 1.45];
    n.route = [{ wait: 1e9 }];
    n.si = 0;
    return;
  }
  if (st === "sleep") {
    n.route = [{ wait: 1e9, face: n.fa }];
    n.si = 0;
    return;
  }
  const a = n.apt,
    L = CUR.lift;
  if (st === "out" && a && L) {
    n.x = a.inside[0];
    n.y = a.inside[1];
    n.route = [{ to: a.door }, { to: a.out }, { to: [L.x + 0.4, a.out[1] < 12 ? 11 : 12.5] }, { wait: 1e9, gone: 1 }];
    n.si = 0;
    return;
  }
  if (st === "in" && a && L) {
    n.x = L.x + 0.4;
    n.y = a.out[1];
    n.route = [{ to: a.out }, { to: a.door }, { to: a.inside }].concat(n.homeRoute);
    n.si = 0;
    return;
  }
  if (n.homeRoute && a) {
    n.route = n.homeRoute;
    n.si = 0;
    if (Math.hypot(n.x - (a.x0 + a.x1 + 1) / 2, n.y - (a.y0 + a.y1 + 1) / 2) > 4) {
      n.x = (a.x0 + a.x1 + 1) / 2;
      n.y = (a.y0 + a.y1 + 1) / 2;
    }
    return;
  }
  n.route = n.hroute || n.route;
}

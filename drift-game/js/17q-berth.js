// ===== a berth: she lies in a hall inside a bigger hull, and you take her out through its door yourself =====
// A flight may start in a berth (its data's `berth`, content/ambush.js): a long hall of worn plate, ribs and beams, a track with
// lights in the floor, and a great door of two leaves at its end. From the moment you are aboard (berthHold) the hall stands
// round her, so you see it through the canopy. At the helm (17p) you wake her, then let go of the clamps; the beacons turn, the
// door opens, and you fly out by hand under a speed limit. The walls push her back when she touches them: sparks, a scrape and
// a word from the berth's keeper, no damage. Outside, the door closes behind her and the limit is gone (event "berthout").
// The hall is boxes painted by the yard's painter (13v) from whatever camera looks: through the glass, from behind her, or
// from outside in at the open mouth; and it is the same hall you walked through to board her (yard kit "berth", content/levels/
// berth-four.js). It is built at a person's size (BERTH.s of its cells to a cell of space), in its own frame: x out of the door,
// y to the right, z up, her middle at 0 0 0. Its lamps are baked in groups, so each group can be turned up and down.
//   berth: { at: [x, y, z] and yaw (where her middle rests and which way is out), say: { wake, door, wait, bump, clear, clean } }
const BERTH = {
  ...LEVELS["berth-four"].hall, // its measures are those of the level you walk through: back, door, half, lo, hi, deck, way, rib
  s: 3.75,
  mouth: [13.2, -4.1, 7.5], // the door's opening: half its width, its foot, its head
  leaf: 13.6, // how far a leaf slides
  warm: 2.6, // seconds she takes to wake
  clamps: [0.15, 0.8, 1.2], // letting go: the first clamp, the second, and she is yours
  opens: [0.7, 6.4], // the door: seconds after that until it moves, and how long it takes
  shuts: [2.5, 7], // and once you are out
  limit: { top: 6.2, turn: 0.55 }, // in the hall: the fastest she goes, and how quick she turns (a share of what she can)
  clear: 16, // cells past the door her middle is when all of her is out
  wait: [14, 22], // seconds with the door open before the keeper says so, and again
  base: 2.5, // how dark the plates are unlit
  haze: 0.05, // how fast they darken with distance (a cell of space)
  beacon: 2.6, // the beacons' turn, radians a second
  hull: [
    [3.5, 0, 0],
    [2.4, 0.75, 0.1],
    [2.4, -0.75, 0.1],
    [-0.8, 2.62, 0],
    [-0.8, -2.62, 0],
    [-3.1, 1.9, 0],
    [-3.1, -1.9, 0],
    [-2.4, 0, 1.2],
    [0, 0, -0.5],
    [2.6, 0, 0.6],
  ], // the points of her that touch walls, in her own frame
};
const BTH = {
  on: false,
  D: null, // the flight's `berth`
  st: "cold", // cold, warm (waking), ready, loose (the clamps going), free, out
  t: 0, // seconds in this state
  door: 0, // how far the door is open, 0 to 1
  faces: null,
  B: null, // the hall's frame in space
  at: [0, 0, 0],
  ex: [1e9, 0, 0], // where the eye was when the faces were last sorted
  lit: [1, 1, 0, 0], // the lamp groups: floor lights, floods, the two beacons
  hits: 0, // how often she has touched the walls
  hitT: -9,
  said: {},
  wt: 0, // seconds she has waited in an open door
};
// is she inside with the door shut (then nothing outside can be seen)
const berthShut = () => BTH.on && BTH.door <= 0 && BTH.st !== "out";
// a point of space in the hall's own cells
function berthIn(p) {
  const d = [p[0] - BTH.at[0], p[1] - BTH.at[1], p[2] - BTH.at[2]],
    { f, r, u } = BTH.B;
  return [dot3(d, f) * BERTH.s, dot3(d, r) * BERTH.s, dot3(d, u) * BERTH.s];
}

// ---- the hall, as boxes for the yard's painter: [x0, x1, y0, y1, z0, z1, colour, look, cells to a repeat, picture] ----
// on foot: the level has the balcony, the stair, the gangway and the catwalk itself (you walk on them), and the tubes strike one
// rib after another (04l b4wake)
function berthHall(foot) {
  const { back, door, half, lo, hi, mouth, rib, deck } = BERTH,
    [mw, m0, m1] = mouth,
    B = [],
    both = (x0, x1, y0, y1, z0, z1, c, look, sc) => B.push([x0, x1, y0, y1, z0, z1, c, look, sc], [x0, x1, -y1, -y0, z0, z1, c, look, sc]); // prettier-ignore
  // the shell: floor, roof, walls with a darker band along their foot
  B.push(
    [back, door, -half, half, lo - 1, lo + (foot ? 0.02 : 0), 14, "plate", 4],
    [back, door, -half - 0.6, half + 0.6, hi, hi + 0.6, 15, "plate", 5],
  );
  both(back, door, half, half + 0.6, lo, hi, 14, "plate", 4);
  both(back, door, half - 0.2, half, lo, lo + 1.5, 15, "rib", 1.5);
  // the track she runs out on: a grating between rails, strips of light let into the floor beside it, stripes before the door
  B.push([back + 14, door - 0.6, -3.6, 3.6, lo, lo + 0.16, 15, "grate", 2.4]);
  both(back + 14, door - 0.6, 3.6, 4, lo, lo + 0.3, 13, "plate", 2);
  both(back, door - 1, 8.6, 9.4, lo, lo + 0.22, 15, "tank", 1.4); // pipes along the floor
  B.push([door - 4.6, door - 3.4, -mw, mw, lo, lo + 0.04, 4, "hazard", 1.4]);
  for (let x = back + 16, i = 0; x < door - 2; x += rib / 2, i++)
    for (const s of [-1, 1]) B.push([x, x + 1.5, s * 4.7 - 0.13, s * 4.7 + 0.13, lo, lo + 0.1, 27, "run" + i]);
  // ribs up both walls and a lattice beam over each, tubes in a tray under the beam, a flood on every other rib
  for (let x = back + 3, i = 0; x < door - 3; x += rib, i++) {
    const tube = foot ? "b4wake " + (i + 1) : "flood";
    both(x - 0.5, x + 0.5, half - 1, half, lo, hi, 15, "plate", 1);
    both(x - 0.7, x + 0.7, half - 1.15, half - 1, lo, hi, 13, "plate", 1.4);
    B.push([x - 0.35, x + 0.35, -half + 1, half - 1, hi - 1.5, hi - 0.1, 14, "truss", 1.4]);
    B.push([x - 0.45, x + 0.45, -half + 1, half - 1, hi - 1.62, hi - 1.5, 13, "plate", 2]);
    both(x - 0.9, x + 0.9, half - 1.7, half - 1.15, 5.1, 5.5, 15, "plate", 1);
    both(x - 0.8, x + 0.8, half - 1.62, half - 1.25, 4.98, 5.1, i % 2 ? 28 : 15, i % 2 ? tube : "plate");
    both(x - 0.16, x + 0.16, half - 1.24, half - 1.15, -2.2, -1.5, 18, "small"); // a small red one low on the rib
    both(x - 0.5, x + 0.5, 2.6, 6.2, hi - 1.86, hi - 1.62, 15, "plate", 1);
    both(x - 0.14, x + 0.14, 2.9, 5.9, hi - 1.94, hi - 1.86, i % 5 === 3 ? 15 : 28, i % 5 === 3 ? "plate" : tube);
  }
  // a crane rail either side under the beams, pipes and a cable tray along the walls, cases, a rank of dark ports
  both(back + 1, door - 3, 6.6, 7, hi - 2.3, hi - 1.62, 14, "truss", 0.68);
  both(back, door, half - 0.55, half - 0.1, 3.4, 3.8, 13, "tank", 1.2);
  both(back, door - 9, half - 0.4, half - 0.1, 2.9, 3.15, 7, "tank", 1);
  B.push([back, door, half - 0.7, half - 0.05, -1.7, -1.4, 15, "truss", 0.3]);
  for (const [x, w, c, l] of [
    [-17.6, 3, 3, "rib"],
    [-6, 2.6, 13, "mark"],
    [15.6, 3, 15, "win"],
    [30.4, 2.4, 14, "mark"],
    [38, 3, 3, "rib"],
  ])
    B.push([x, x + w, half - 0.55, half, -0.8, 1.6, c, l, 2.4]);
  if (!foot) B.push(...berthWalks());
  // the keeper's cabin on the north wall by the door, where the catwalk ends, somebody at the desk behind its lit window
  B.push([38, 46, -half, -half + 2.5, deck, deck + 3.6, 15, "plate", 2.4], [38, 46, -half, -half + 2.8, deck + 3.6, deck + 3.9, 13, "plate", 2]); // prettier-ignore
  const pane = (x, z) => b4CabinAt(B4.cabin.u[0] - 0.2 + (x - 38.6) * 0.47, B4.cabin.z[0] - 0.1 + (z - deck - 0.7) * 0.58);
  B.push([38.6, 45.4, -half + 2.5, -half + 2.55, deck + 0.7, deck + 3.1, 15, "plate", 2, { d: 1, s: 1, paint: pane, px: 14 }]);
  // the stern wall with the way up to the docks (its looks: 04l)
  const west = (y, z) => b4WestAt(y, z - deck);
  B.push([back - 0.6, back, -half, half, lo, hi, 14, "plate", 4], [back, back + 0.05, -7.5, 2.5, deck, deck + 4.7, 14, "plate", 4, { d: 0, s: 1, paint: west, px: foot ? 32 : 10 }]); // prettier-ignore
  // the frame of the door: striped along its opening, a beacon in each upper corner, a row of small lamps over it
  both(door - 0.7, door + 1.2, mw, half + 0.4, lo, hi, 15, "plate", 2.4);
  both(door - 0.8, door - 0.7, mw, mw + 0.55, lo, hi, 4, "hazard", 1.1);
  B.push([door - 0.7, door + 1.2, -mw, mw, m1, hi, 15, "plate", 2.4], [door - 0.8, door - 0.7, -mw, mw, m1, m1 + 0.5, 4, "hazard", 1.1]); // prettier-ignore
  B.push([door - 0.7, door + 1.2, -mw, mw, lo, m0, 15, "plate", 2.4], [door - 0.8, door - 0.7, -mw, mw, m0 - 0.5, m0, 4, "hazard", 1.1]); // prettier-ignore
  B.push([door - 1.25, door - 0.7, -half + 0.4, -half + 1.2, 6.2, 7, foot ? 15 : 20, "beaconN"], [door - 1.25, door - 0.7, half - 1.2, half - 0.4, 6.2, 7, foot ? 15 : 20, "beaconS"]); // prettier-ignore
  return B;
}
// what you walked on to board her, seen from her now: the balcony at the stern end, the stair down, the platform the gangway draws
// back to, and the catwalk along the north wall, with their rails (the numbers are the level's: berth-four.js)
function berthWalks() {
  const { back, half, deck, way } = BERTH,
    head = back + 4, // the stair's head and foot
    foot = head + (deck - way) / 0.375,
    B = [
      [back, head, -half, 3.5, deck - 0.2, deck, 14, "grate", 1.7],
      [head, 38, -half, -half + 2.5, deck - 0.2, deck, 14, "grate", 1.7],
      [head, 38, -half + 2.4, -half + 2.55, deck - 0.8, deck, 13, "truss", 0.8],
      [foot, foot + 3, -4.5, -0.5, way - 0.2, way, 14, "grate", 1.7],
    ],
    rail = (x0, x1, y, z) => {
      for (let x = x0 + 0.5; x < x1; x += 3.7) B.push([x, x + 0.1, y - 0.05, y + 0.05, z, z + 1, 13]);
      B.push([x0, x1, y - 0.05, y + 0.05, z + 0.94, z + 1.04, 13, "plate", 2], [x0, x1, y - 0.03, y + 0.03, z + 0.48, z + 0.54, 13, "plate", 2]); // prettier-ignore
    };
  for (let x = head, z = deck - 0.375; x < foot - 0.01; x++, z -= 0.375)
    B.push([x, x + 1, -3.5, -1.5, z - 0.1, z, 13, "grate", 1]);
  rail(head, 38, -half + 2.45, deck);
  return B;
}
// the hall as a kit of the yard: the level you board her from stands in it (js/13w-yardkit.js), its door shut
YARD_KIT.berth = () => [...berthHall(true), ...berthLeaf(-1), ...berthLeaf(1)];
// one leaf of the door (s: -1 north, 1 south), painted on both sides as the hall's great door is on foot (04l b4DoorAt)
function berthLeaf(s) {
  const { door, mouth, leaf } = BERTH,
    [, m0, m1] = mouth,
    y0 = s < 0 ? -leaf : 0,
    at = (y, z, out) => b4DoorAt(((out ? -y : y) * B4.door.half) / mouth[0], ((z - m0) * B4.door.high) / (m1 - m0));
  return [
    [
      door + 0.1,
      door + 0.5,
      y0,
      y0 + leaf,
      m0 - 0.4,
      m1 + 0.4,
      14,
      "plate",
      3,
      { d: 0, s: -1, paint: (y, z) => at(y, z), px: 14 },
    ],
    [
      door + 0.5,
      door + 0.9,
      y0,
      y0 + leaf,
      m0 - 0.4,
      m1 + 0.4,
      14,
      "plate",
      3,
      { d: 0, s: 1, paint: (y, z) => at(y, z, true), px: 10 },
    ],
  ];
}
// a clamp on her tail (s: which side): an arm out from the wall with a jaw; it draws back when it lets go
const berthClamp = s =>
  [
    [-10.6, -9, 5.5, 9.5, -0.9, 0.1, 15, "plate", 1.4],
    [-11, -8.6, 9.2, 13.8, -1.3, 0.5, 14, "plate", 2],
    [-10.9, -8.7, 5.2, 5.6, -1.2, 0.4, 4, "hazard", 1],
  ].map(b => (s < 0 ? [b[0], b[1], -b[3], -b[2], ...b.slice(4)] : b));
// the hall's lamps in their groups: [x, y, z, reach, strength]
function berthLamps() {
  const { back, door, half, lo, hi, rib } = BERTH,
    floor = [],
    flood = [];
  for (let x = back + 17; x < door; x += rib) floor.push([x, 4.7, lo + 0.5, 6.5, 0.9], [x, -4.7, lo + 0.5, 6.5, 0.9]);
  for (let x = back + 3 + rib; x < door - 3; x += rib * 2) flood.push([x, half - 2, 4.8, 15, 1.7], [x, 2 - half, 4.8, 15, 1.7]);
  for (let x = back + 3, i = 0; x < door - 3; x += rib, i++) if (i % 5 !== 3) flood.push([x, 4.4, hi - 2.4, 14, 0.9], [x, -4.4, hi - 2.4, 14, 0.9]); // prettier-ignore
  floor.push([42, -half + 4.4, BERTH.deck + 1.7, 9, 1]); // out of the keeper's window
  const turn = s => [
    [door - 1.6, s * (half - 1), 6.4, 32, 2],
    [18, s * (half - 1.4), 6.4, 22, 1.2],
  ];
  return [floor, flood, turn(-1), turn(1)];
}
// build the hall's faces with a grid of light for every lamp group (once)
function berthBuild() {
  const lamps = berthLamps(),
    models = [
      { boxes: berthHall(false), at: [0, 0, 0], room: true },
      { boxes: berthLeaf(-1), at: [0, 0, 0], room: true, id: "door", move: { by: [0, -BERTH.leaf, 0] } },
      { boxes: berthLeaf(1), at: [0, 0, 0], room: true, id: "door", move: { by: [0, BERTH.leaf, 0] } },
      { boxes: berthClamp(-1), at: [0, 0, 0], room: true, id: "clamp", move: { by: [0, -4, -0.6] } },
      { boxes: berthClamp(1), at: [0, 0, 0], room: true, id: "clamp", move: { by: [0, 4, -0.6] } },
    ];
  BTH.models = models;
  BTH.faces = models.flatMap(m => yardFaces(m, []));
  yardGroups(BTH.faces, lamps);
  for (const f of BTH.faces) {
    f.lamp = f.c >= 16 ? f.look : null; // a lamp's own box: lit or not each frame
    f.c0 = f.c;
  }
  BTH.mix = "";
}

// ---- each frame: the light, then the picture ----
// how strong each lamp group is now, and which lamp boxes are lit
function berthLight() {
  const st = BTH.st,
    moving = BTH.door > 0 && BTH.door < 1,
    turn = Math.max(0, Math.cos(TIME * BERTH.beacon)),
    back = Math.max(0, -Math.cos(TIME * BERTH.beacon)),
    want = st === "out" ? 0.5 : BTH.door > 0 || st === "loose" || st === "free" ? 0.58 : 1; // the floods go down when the door moves
  BTH.lit[1] += (want - BTH.lit[1]) * Math.min(1, FDT * 1.6);
  BTH.lit[2] = moving || (st === "free" && BTH.door < 1) ? turn * turn : 0;
  BTH.lit[3] = moving || (st === "free" && BTH.door < 1) ? back * back : 0;
  const key = BTH.lit.map(v => (v * 24) | 0).join(),
    run = Math.floor(TIME * 9);
  if (key !== BTH.mix) {
    BTH.mix = key;
    yardMix(BTH.faces, BTH.lit);
  }
  for (const f of BTH.faces) {
    if (!f.lamp) continue;
    const L = f.lamp;
    if (L.startsWith("run"))
      f.c = BTH.door > 0 && (((run - +L.slice(3)) % 5) + 5) % 5 > 1 ? 15 : f.c0; // the floor's lights run out to the door
    else if (L === "beaconN") f.c = BTH.lit[2] > 0.35 ? 20 : 3;
    else if (L === "beaconS") f.c = BTH.lit[3] > 0.35 ? 20 : 3;
    else if (L === "flood") f.c = BTH.lit[1] > 0.7 ? f.c0 : 29;
  }
}
// draw the hall from the space camera (into FB and ZBUF, after the sky); returns the glows of its lamps
function berthDraw() {
  const halos = [];
  if (!BTH.on) return halos;
  if (!BTH.faces) berthBuild();
  berthLight();
  yardCamSpace(BTH.at, BTH.B, BERTH.s, BERTH.base, BERTH.haze);
  for (const m of BTH.models) m.k = m.id === "door" ? easeIO(BTH.door) : m.id === "clamp" ? berthLoose(m) : 0;
  const e = YC.e;
  if (Math.hypot(e[0] - BTH.ex[0], e[1] - BTH.ex[1], e[2] - BTH.ex[2]) > 2) {
    BTH.ex = e.slice();
    for (const f of BTH.faces) f.far = Math.hypot(f.mid[0] - e[0], f.mid[1] - e[1], f.mid[2] - e[2]) - f.rad * 0.5;
    BTH.faces.sort((a, b) => a.far - b.far);
  }
  for (const f of BTH.faces) yardFace(f);
  const glow = (x, y, z, r, i, c) => {
    const q = evaProj(...toWorld(BTH.at, BTH.B, [x / BERTH.s, y / BERTH.s, z / BERTH.s]));
    if (!q || q[0] < 0 || q[1] < 0 || q[0] >= W || q[1] >= H || ZBUF[(q[1] | 0) * W + (q[0] | 0)] > 1.06 / q[2]) return;
    halos.push({ x: q[0], y: q[1], z: 0, r: Math.min(40 * RS, (r * EC.fv) / BERTH.s / q[2]), i, c });
  };
  const { door, half } = BERTH;
  if (BTH.lit[2] > 0.1) glow(door - 1.4, -half + 0.8, 6.6, 4, BTH.lit[2] * 1.4, [255, 170, 70]);
  if (BTH.lit[3] > 0.1) glow(door - 1.4, half - 0.8, 6.6, 4, BTH.lit[3] * 1.4, [255, 170, 70]);
  if (BTH.lit[1] > 0.6)
    for (let x = BERTH.back + 3, i = 0; x < door - 3; x += BERTH.rib, i++)
      for (const s of [-1, 1]) {
        if (i % 2) glow(x, s * (half - 1.75), 4.95, 1.8, 0.5 * BTH.lit[1], [190, 212, 255]);
        if (i % 5 !== 3) glow(x, s * 4.4, BERTH.hi - 2, 2.2, 0.32 * BTH.lit[1], [190, 212, 255]);
      }
  return halos;
}
// how far a clamp has drawn back: the south one goes first
function berthLoose(m) {
  if (BTH.st === "free" || BTH.st === "out") return 1;
  if (BTH.st !== "loose") return 0;
  return easeIO((BTH.t - BERTH.clamps[m.move.by[1] > 0 ? 0 : 1]) / 0.4);
}

// the chase view stays inside the hall while she is in it: a camera at `p` is held off the walls, the roof and the stern
function berthCam(p) {
  if (!BTH.on || BTH.st === "out") return p;
  const { back, half, lo, hi, door } = BERTH,
    q = berthIn(p),
    c = [Math.max(q[0], back + 1.6), clamp(q[1], -half + 2.4, half - 2.4), clamp(q[2], lo + 1.2, hi - 2.5)];
  return q[0] > door
    ? p
    : toWorld(
        BTH.at,
        BTH.B,
        c.map(v => v / BERTH.s),
      );
}

// ---- held, let go, flown out ----
// put her in the berth of `D` (a flight's `berth`), clamps shut: from here on it stands round her
function berthHold(D) {
  const B = basis3(D.yaw, 0);
  Object.assign(BTH, { on: true, D, st: "cold", t: 0, door: 0, B, at: D.at.slice(), hits: 0, hitT: -9, said: {}, wt: 0 });
  BTH.ex[0] = 1e9;
  BTH.lit = [1, 1, 0, 0];
  [SH.x, SH.y, SH.z] = D.at;
  SH.B = basis3(D.yaw, 0);
  SH.vx = SH.vy = SH.vz = 0;
  SH.wy = SH.wp = SH.wr = SH.bank = SH.thr = 0;
  SF.limit = { ...BERTH.limit };
}
// the keeper says something over the radio, once
function berthSay(key, n = 0) {
  const line = [].concat((BTH.D.say || {})[key] || [])[n];
  if (!line || BTH.said[key + n]) return;
  BTH.said[key + n] = true;
  sfx("blip", 0.4);
  say(BTH.D.who, line, { voice: "radio" });
}
// next state of the berth
function berthTo(st) {
  BTH.st = st;
  BTH.t = 0;
  emit("berth", { st });
}
// one frame of the berth in a flight; true while she is held there (the flight's own controls wait)
function berthTick(dt) {
  if (!BTH.on) return false;
  const was = BTH.t,
    st = BTH.st,
    at = (t, f) => was < t && BTH.t >= t && f();
  BTH.t += dt;
  const key = padOn() ? "B" : "E";
  if (st === "cold") setPrompt("Wake her up", () => berthTo("warm"), key);
  else if (st === "warm") {
    setPrompt(null);
    if (BTH.t >= BERTH.warm) berthTo("ready");
  } else if (st === "ready") {
    at(0.5, () => berthSay("wake"));
    setPrompt("Let go of the clamps", () => berthTo("loose"), key);
  } else if (st === "loose") {
    setPrompt(null);
    BERTH.clamps.forEach((t, i) =>
      at(t, () => {
        if (i === 2) return berthFree();
        sfx("clank", 1);
        sfx("liftThud", 0.9);
        SH.shake = 0.5;
        rumble(160, 0.7, 0.4);
      }),
    );
  }
  berthDoor(dt);
  if (BTH.st === "free") berthFlown();
  else if (BTH.st === "out") berthLeft();
  const held = BTH.st !== "free" && BTH.st !== "out";
  BRG.held = held;
  if (held) flightHud(0, 0);
  return held;
}
// the last clamp is off: she drops a hand's width, floats, and is yours
function berthFree() {
  berthTo("free");
  SH.vz = -0.5;
  SH.wr = 0.25;
  sfx("hiss", 0.8);
  sfx("thrust", 0.5);
  setPrompt(null);
}
// the great door: it starts to move a moment after she is loose, and shuts again once you are out
function berthDoor(dt) {
  const [wait, dur] = BERTH.opens;
  if (BTH.st === "free" && BTH.t > wait && BTH.door < 1) {
    if (BTH.door <= 0) (sfx("boom", 0.8), sfx("doorSteps", 0.7), berthSay("door"));
    const k = BTH.door;
    BTH.door = Math.min(1, BTH.door + dt / dur);
    if (Math.floor(k * 9) !== Math.floor(BTH.door * 9)) sfx("liftThud", 0.35);
    if (k < 0.55 && BTH.door >= 0.55) emit("berth", { st: "door" }); // what is out there can be seen
    if (BTH.door >= 1) (sfx("boom", 0.6), (SH.shake = 0.25));
  }
  if (BTH.st === "out" && BTH.t > BERTH.shuts[0]) BTH.door = Math.max(0, BTH.door - dt / BERTH.shuts[1]);
}
// flying in the hall: the walls, the keeper's patience, and the moment she is out
function berthFlown() {
  berthBump();
  if (BTH.door >= 1) {
    BTH.wt += FDT;
    BERTH.wait.forEach((t, i) => BTH.wt > t && berthSay("wait", i));
  }
  if (berthIn([SH.x, SH.y, SH.z])[0] < BERTH.door + BERTH.clear) return;
  berthTo("out");
  SF.limit = null;
  berthSay(BTH.hits ? "clear" : "clean");
  emit("berthout", { hits: BTH.hits });
}
// out in the open: the wall of the big hull keeps her out; far off, the berth is gone
function berthLeft() {
  const q = berthIn([SH.x, SH.y, SH.z]);
  if (q[0] < BERTH.door + 12 && Math.abs(q[1]) < 260 && Math.abs(q[2]) < 110) berthPush([BERTH.door + 12 - q[0], 0, 0], q);
  if (q[0] > 1500) BTH.on = false;
}
// the walls of the hall and the leaves of its door: where a point of her is through one she is pushed back
function berthBump() {
  const { back, door, half, lo, hi, mouth, leaf } = BERTH,
    gap = Math.min(mouth[0], leaf * easeIO(BTH.door)),
    push = [0, 0, 0];
  let hit = null;
  for (const v of BERTH.hull) {
    const q = berthIn(toWorld([SH.x, SH.y, SH.z], SH.B, v)),
      inDoor = q[0] > door - 0.7 && q[0] < door + 1.2,
      p = [0, 0, 0];
    if (q[0] > door + 1.2) continue;
    if (inDoor && Math.abs(q[1]) > gap && q[0] < door + 0.4 && Math.abs(q[1]) - gap > q[0] - door + 0.7) p[0] = door - 0.7 - q[0]; // the shut part of the door
    const w = inDoor ? mouth[0] : half - 1.15,
      z0 = inDoor ? mouth[1] : lo + 0.2,
      z1 = inDoor ? mouth[2] : hi - 1.62;
    if (Math.abs(q[1]) > w && !p[0]) p[1] = Math.sign(q[1]) * w - q[1];
    if (q[2] < z0) p[2] = z0 - q[2];
    if (q[2] > z1) p[2] = z1 - q[2];
    if (q[0] < back) p[0] = back - q[0];
    for (let i = 0; i < 3; i++) if (Math.abs(p[i]) > Math.abs(push[i])) ((push[i] = p[i]), (hit = q));
  }
  if (hit) berthPush(push, hit);
}
// push her back by `d` (in the hall's cells) from a wall touched at q: her speed into it is gone, sparks fly, it scrapes
function berthPush(d, q) {
  const { f, r, u } = BTH.B,
    n = [0, 1, 2].map(i => f[i] * d[0] + r[i] * d[1] + u[i] * d[2]),
    l = Math.hypot(...n) || 1,
    v = [SH.vx, SH.vy, SH.vz],
    into = -(v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) / l;
  [SH.x, SH.y, SH.z] = [SH.x, SH.y, SH.z].map((p, i) => p + (n[i] / BERTH.s) * 0.6);
  if (into > 0) [SH.vx, SH.vy, SH.vz] = v.map((c, i) => c * 0.985 + (n[i] / l) * into * 1.3);
  if (into < 0.25 || TIME - BTH.hitT < 0.12) return;
  const p = toWorld(
    BTH.at,
    BTH.B,
    q.map(c => c / BERTH.s),
  );
  sparkAt(...p, 12, 19, 2.5, 0.5, [SH.vx, SH.vy, SH.vz]);
  if (TIME - BTH.hitT < 0.7) return void (BTH.hitT = TIME);
  BTH.hitT = TIME;
  SH.shake = Math.min(0.6, 0.2 + into * 0.08);
  sfx("clank", 0.5);
  sfx("scrape", 0.6);
  rumble(120, 0.4, 0.3);
  if (BTH.st === "free") berthSay("bump", BTH.hits++);
}
// the grind of her plates along a wall
SFX.scrape = (nz, tone) => {
  nz(0.5, 900, 500, 0.3, "bandpass", 2.2);
  nz(0.35, 2600, 1400, 0.12, "bandpass", 4);
  tone("sawtooth", 96, 70, 0.3, 0.05);
};
// a room made afresh, another game: no berth, unless the story puts her back in one
on("reset", () => {
  BTH.on = false;
  SF.limit = null;
});

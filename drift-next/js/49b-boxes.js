// ===== boxes: chests, lockers, crates and drawers that open. Your hand goes to the lid, it swings up, and what is in it stands beside your bag (49) =====
// Every "locker" and "chest" model in a room opens by itself; more are put down by content/boxes.js with addBox. What is in one is made up the first
// time a place has it, and from then on it is yours to fill or empty: gearData().boxes[key] = { items, cells, seen, free }
const BOXES = { rows: {}, put: {}, open: null, wait: null, t: 0 };
// a box in a place. o: { id, kind, at: [x, y, z], side: "N" "S" "W" "E" (the wall behind it), name, holds: [[thing, n]], cells, owner, lock: true, grid: [w, h], c, size: [w, h, d] }
const addBox = (place, o) => (BOXES.rows[place] ||= []).push(o);
// what is in a locker or chest that a room has of its own: "place:locker:29" (its number) or "place:chest:0" (the how manieth): the same fields
const boxHolds = (key, o) => (BOXES.put[key] = o);
const BOX_KIND = {
  chest: { name: "Chest", grid: [7, 4], size: [1.06, 0.45, 0.53], swing: -1.5, touch: [0, 0.4, 0.55] },
  case: { name: "Strongbox", grid: [4, 3], size: [0.44, 0.24, 0.3], swing: -1.55, touch: [0, 0.2, 0.32] },
  crate: { name: "Crate", grid: [6, 4], size: [0.7, 0.5, 0.5], swing: -1.45, touch: [0, 0.48, 0.52] },
  locker: { name: "Locker", grid: [4, 6], size: [0.6, 1.92, 0.5], swing: 1.85, touch: [-0.21, 1.05, 0.57] },
  drawers: { name: "Drawers", grid: [5, 3], size: [0.5, 0.78, 0.46], swing: 0.3, touch: [0, 0.68, 0.49] },
}; // prettier-ignore
// (a lid needs room behind it: these stand that far off the wall)
const boxOff = (kind, at, side, h) => { const d = kind === "locker" || kind === "drawers" ? 0 : h * 0.28, a = BOX_YAW[side]; return [at[0] + Math.sin(a) * d, at[1], at[2] + Math.cos(a) * d]; }; // prettier-ignore
const BOX_YAW = { N: 0, W: Math.PI / 2, S: Math.PI, E: -Math.PI / 2 };

// ---------- how they look: a hollow body in the room, and the part that moves, built from its hinge ----------
const BOX_TRIM = [0.5, 0.33, 0.17], BOX_DARK = [0.07, 0.07, 0.09], BOX_IN = [0.17, 0.14, 0.13]; // prettier-ignore
{
  const NO = { solid: false, wear: 1 };
  // a trunk: walls, a floor, bands of worn copper, two clasps. The lid lies apart
  const trunk = (m, [w, h, d], c, slats) => {
    const x = w / 2, y = h * 0.72, t = 0.028; // prettier-ignore
    m(-x + 0.012, 0.034, 0.012, x - 0.012, 0.06, d - 0.012, BOX_DARK, { wear: 1 }); // (inside its walls: flush with them, dark and paint fought over every edge)
    m(-x + t, 0.06, t, x - t, 0.068, d - t, BOX_IN, { solid: false, kind: "cloth" });
    m(-x, 0.03, 0, x, y, t, c, { wear: 1 });
    m(-x, 0.03, d - t, x, y, d, c, { wear: 1 });
    for (const s of [-1, 1]) {
      m(s * x, 0.03, t, s * (x - t), y, d - t, c, { wear: 1 });
      m(s * (x - 0.05), 0, d - 0.06, s * x, 0.03, d, BOX_DARK, NO);
      m(s * (x - 0.05), 0, 0, s * x, 0.03, 0.06, BOX_DARK, NO);
      m(s * x, y * 0.55, d * 0.36, s * (x + 0.02), y * 0.63, d * 0.64, [0.3, 0.3, 0.34], NO); // a grip at each end
    }
    for (const u of slats ? [-0.96, -0.32, 0.32, 0.96] : [-0.94, 0.94, -0.42, 0.42]) m(u * (x - 0.02) - 0.022, 0.028, d - 0.004, u * (x - 0.02) + 0.022, y, d + 0.009, BOX_TRIM, NO);
    m(-x - 0.004, y - 0.03, d - 0.004, x + 0.004, y, d + 0.007, BOX_TRIM, NO);
    m(-x - 0.004, y - 0.03, 0, -x + 0.004, y, d, BOX_TRIM, NO);
    m(x - 0.004, y - 0.03, 0, x + 0.004, y, d, BOX_TRIM, NO);
    if (!slats) m(-0.05, y - 0.1, d + 0.004, 0.05, y - 0.03, d + 0.02, [0.42, 0.42, 0.47], NO); // the lock's plate
  };
  MODELS.boxTrunk = (m, o) => trunk(m, o.size, o.c || [0.2, 0.3, 0.31], false);
  MODELS.boxCrate = (m, o) => trunk(m, o.size, o.c || [0.34, 0.25, 0.16], true);
  // its lid, from the hinge at the back (z 0, y 0): shut it runs along +z
  MODELS.boxLid = (m, o) => {
    const [w, h, d] = o.size, x = w / 2, y = h * 0.28, c = o.c || (o.slats ? [0.34, 0.25, 0.16] : [0.2, 0.3, 0.31]); // prettier-ignore
    m(-x - 0.006, 0, -0.004, x + 0.006, y * 0.72, d + 0.01, c, NO);
    m(-x + 0.03, y * 0.72, 0.03, x - 0.03, y, d - 0.03, c.map(v => v * 1.12), NO);
    m(-x + 0.03, -0.004, 0.03, x - 0.03, 0, d - 0.03, BOX_IN, { solid: false });
    for (const u of o.slats ? [-0.96, -0.32, 0.32, 0.96] : [-0.94, 0.94, -0.42, 0.42]) m(u * (x - 0.02) - 0.022, 0.002, d + 0.006, u * (x - 0.02) + 0.022, y * 0.74, d + 0.017, BOX_TRIM, NO), m(u * (x - 0.02) - 0.022, y * 0.72, 0.028, u * (x - 0.02) + 0.022, y + 0.006, d - 0.028, BOX_TRIM, NO);
    for (const s of o.slats ? [] : [-1, 1]) m(s * x * 0.42 - 0.03, -0.05, d + 0.014, s * x * 0.42 + 0.03, 0.04, d + 0.028, [0.55, 0.52, 0.48], NO); // the clasps come up with it
    if (o.lock) m(-0.018, -0.035, d + 0.02, 0.018, 0.008, d + 0.03, [1, 0.42, 0.14], { solid: false, glow: 0.12, lampless: true });
  };
  // a low chest of three drawers; the top one is the part that moves
  MODELS.boxDrawers = (m, o) => {
    const [w, h, d] = o.size, x = w / 2, c = o.c || [0.27, 0.25, 0.27]; // prettier-ignore
    for (const s of [-1, 1]) m(s * x, 0, 0, s * (x - 0.022), h, d, c, { wear: 1 });
    m(-x, 0, 0, x, h, 0.02, c);
    m(-x - 0.012, h, 0, x + 0.012, h + 0.024, d + 0.014, BOX_TRIM, { wear: 1 });
    m(-x + 0.02, 0, 0.02, x - 0.02, h * 0.67, d - 0.02, BOX_DARK, { rim: 0 });
    for (const i of [0, 1]) m(-x + 0.026, 0.05 + i * h * 0.31, d - 0.02, x - 0.026, 0.03 + (i + 1) * h * 0.31, d + 0.004, c.map(v => v * 1.15), NO), m(-0.07, 0.04 + (i + 0.55) * h * 0.31, d + 0.004, 0.07, 0.06 + (i + 0.55) * h * 0.31, d + 0.026, [0.55, 0.52, 0.48], NO);
  };
  MODELS.boxDrawer = (m, o) => {
    const [w, h, d] = o.size, x = w / 2 - 0.028, y = h * 0.29, c = (o.c || [0.27, 0.25, 0.27]).map(v => v * 1.15); // prettier-ignore
    m(-x, 0.012, 0.03, x, 0.02, d - 0.02, BOX_IN, NO);
    for (const s of [-1, 1]) m(s * x, 0.012, 0.03, s * (x - 0.012), y * 0.7, d - 0.02, c, NO);
    m(-x, 0, d - 0.02, x, y, d + 0.004, c, NO);
    m(-0.07, y * 0.5, d + 0.004, 0.07, y * 0.5 + 0.022, d + 0.026, [0.55, 0.52, 0.48], NO);
  };
}
// the lockers and chests of a room are built open, and remembered: boxesBuild gives them a door or a lid
{
  const put = modelAt;
  modelAt = (room, name, x, y, z, side = "N", o = {}) => {
    if ((name !== "locker" && name !== "chest") || !(room instanceof Room) || o.fixed || o.yaw || o.flip || !BOX_YAW.hasOwnProperty(side)) return put(room, name, x, y, z, side, o);
    const K = BOX_KIND[name], s = name === "chest" ? clamp((o.scale || 0.6) / 0.55, 0.8, 1.15) : 1, size = K.size.map(v => v * s), q = { ...o, size, scale: 1 }, at = boxOff(name, [x, y, z], side, size[1]); // prettier-ignore
    put(room, name === "locker" ? "lockerBody" : "boxTrunk", ...at, side, q);
    (room.boxes ||= []).push({ kind: name, at, side, size, n: o.n, c: o.c, room });
  };
}

// ---------- in a place that is being made (04, 17): bodies in the rooms, then lids and doors as things that move, and what you can do with them ----------
function boxesBuild() {
  const P = PLACE, all = [], count = {}; // prettier-ignore
  for (const o of BOXES.rows[P.id] || []) {
    const K = BOX_KIND[o.kind], at = boxOff(o.kind, o.at, o.side, (o.size || K.size)[1]), [x, y, z] = at, room = roomAt(x, y + 0.1, z) || P.rooms[0], B = { size: K.size, ...o, at, room }; // prettier-ignore
    modelAt(room, { chest: "boxTrunk", case: "boxTrunk", crate: "boxCrate", locker: "lockerBody", drawers: "boxDrawers" }[o.kind], x, y, z, B.side, { ...B, fixed: true });
    all.push(B);
  }
  for (const r of P.rooms) for (const b of r.boxes || []) {
    const n = b.n !== undefined && !count[b.kind + b.n] ? b.n : count[b.kind] || 0;
    count[b.kind] = (count[b.kind] || 0) + 1;
    if (b.n !== undefined) count[b.kind + b.n] = 1;
    const key = b.kind + ":" + n;
    all.push({ id: key, ...b, ...(BOXES.put[P.id + ":" + key] || {}) });
  }
  P.boxes = all.map(boxMake);
}
function boxMake(B) {
  const K = BOX_KIND[B.kind], [w, h, d] = B.size, a = BOX_YAW[B.side], c = Math.cos(a), s = Math.sin(a), spot = (x, y, z) => [B.at[0] + c * x + s * z, B.at[1] + y, B.at[2] - s * x + c * z]; // prettier-ignore
  const m = new Mover("box:" + B.id, B.room, B.at), k = d / K.size[2]; // prettier-ignore
  const model = { locker: "lockerDoor", drawers: "boxDrawer" }[B.kind] || "boxLid", put = (...q) => m.box(...q.slice(0, 7), { ...q[7], solid: false }); // prettier-ignore
  MODELS[model](put, { ...B, slats: B.kind === "crate", left: false, lock: B.lock });
  const hinge = B.kind === "locker" ? spot(0.29, 0, 0.5) : B.kind === "drawers" ? null : spot(0, h * 0.72, 0);
  Object.assign(B, { m, open: 0, want: 0, spot, key: PLACE.id + ":" + B.id, turn: -1 });
  B.pose = () => {
    if (B.turn === B.open) return;
    B.turn = B.open;
    const t = smooth(B.open) * K.swing; // prettier-ignore
    let X = [c, 0, -s], Y = [0, 1, 0], Z = [s, 0, c], p = hinge; // prettier-ignore
    if (B.kind === "locker") ((X = [Math.cos(a + t), 0, -Math.sin(a + t)]), (Z = [Math.sin(a + t), 0, Math.cos(a + t)]));
    else if (B.kind === "drawers") p = spot(0, h * 0.68, t);
    else {
      const C = Math.cos(-t), S = Math.sin(-t); // prettier-ignore
      Y = [-s * S, C, -c * S];
      Z = [s * C, S, c * C];
    }
    m.mat = new Float32Array([...X, 0, ...Y, 0, ...Z, 0, ...p, 1]);
    m.at = p;
    m.was = null; // (its shadow moves too)
  };
  B.pose();
  PLACE.movers.push(m);
  const T = K.touch, at = spot(T[0], B.kind === "locker" ? T[1] : T[1] * (h / K.size[1]), T[2] * k), n = [s, 0, c], low = h < 1; // prettier-ignore
  const D = () => boxData(B), busy = () => BOXES.open || BOXES.wait || B.open > 0.02, lock = () => B.lock && !D().free; // prettier-ignore
  const touch = () => (low && (GEAR.duck = 1.5), { at, n, form: B.kind === "locker" ? "hook" : "press", hold: 0.32, time: 0.4, lean: true, d: low ? 0.5 : 0.62, look: [at[0], at[1], at[2]], lookFor: 0.9 });
  const tool = () => ["wrench", "hook", "arm.iron", "arm.hammer"].find(gearHas);
  PLACE.uses.push({
    box: B,
    name: B.name || (B.kind === "locker" && B.n ? "Locker " + B.n : K.name),
    at: () => at,
    near: low ? 2 : 1.7,
    info: () => (lock() ? "Locked" : D().seen && !D().items.length && !D().cells ? "Empty" : B.owner ? "Not yours" : ""),
    say: () => (GEAR.hand || busy() ? "" : lock() ? (gearHas("pick") ? "Pick the lock" : "Try it") : "Open"),
    touch,
    go: () => {
      if (!lock()) return boxLift(B);
      if (!gearHas("pick")) return (sfx("locked", at), hudTell("Locked. Picks would open it. Something heavy too, but louder."));
      sfx("rattle", at, 0.35);
      BOXES.wait = { B, t: 1.6, say: "The lock gives", rattle: 0.5 };
      hudTell("The irons feel for it...", 1.5);
    },
    say2: () => (GEAR.hand || busy() || !lock() || !tool() ? "" : "Break it open"),
    touch2: touch,
    go2: () => {
      sfx("knock", at, 1);
      sfx("rattle", at, 1);
      gearNoise(at, 13);
      BOXES.wait = { B, t: 0.35, say: "It bursts open. Everybody heard that" };
    },
  });
  return B;
}

// ---------- what is in one ----------
// (what nobody wrote down: a few small things, always the same ones in the same box)
const BOX_ODDS = ["tape", "scrap", "ration", "bandage", "fuse", "lampstick", "water", "coil", "book1", "mug0", "gloves", "can1", "valve"];
function boxData(B) {
  const D = gearData(), all = (D.boxes ||= {}); // prettier-ignore
  if (all[B.key]) return all[B.key];
  const K = BOX_KIND[B.kind], grid = B.grid || K.grid, G = { w: grid[0], h: grid[1], items: [] }, luck = i => hash(B.at[0] * 3.7 + B.at[2] * 9.1 + i * 5.3); // prettier-ignore
  const holds = B.holds || [0, 1, 2].slice(0, 1 + Math.floor(luck(0) * 3)).map(i => [BOX_ODDS[Math.floor(luck(i + 1) * BOX_ODDS.length)], 1]);
  for (const [id, n = 1] of holds) THINGS[id] ? bagPut(G, id, "", n) : console.warn("no such thing in a box: " + id);
  return (all[B.key] = { items: G.items, cells: B.cells ?? (B.holds ? 0 : Math.floor(luck(7) * 4)), seen: false, free: false });
}
function boxLift(B) {
  B.want = 1;
  BOXES.wait = { B, t: B.kind === "drawers" ? 0.6 : 0.95, open: true };
  sfx("locker", B.at, B.kind === "case" ? 0.4 : 0.8);
  boxShow(B);
  boxData(B).seen = true;
}
// what you see lying in it as the lid goes up
function boxShow(B) {
  boxClear(B);
  if (B.kind === "drawers") return;
  const [w, , d] = B.size, L = boxData(B).items.slice(0, B.kind === "case" ? 2 : 4), locker = B.kind === "locker"; // prettier-ignore
  B.shown = L.map((it, i) => {
    const S = gearSize(it.id), m = gearMake(it.id), up = locker && i > 1, x = ((i % (locker ? 2 : 4)) - (locker ? 0.5 : (L.length - 1) / 2)) * Math.min(0.24, (w * 0.8) / Math.max(1, L.length)); // prettier-ignore
    gearSet(m, B.spot(x, locker ? (up ? 1.625 : 0.095) : 0.07, d * 0.48), -BOX_YAW[B.side] + (S.w * 2 > w / 2.4 && !locker ? 1.2 : 0.25 * (i - 1)));
    m.room = B.room;
    PLACE.movers.push(m);
    return m;
  });
}
function boxClear(B) {
  for (const m of B.shown || []) PLACE.movers.includes(m) && PLACE.movers.splice(PLACE.movers.indexOf(m), 1);
  B.shown = null;
}
// the lid falls shut behind you (the menu goes away: 49)
function boxShut() {
  const B = BOXES.open;
  if (!B) return;
  BOXES.open = null;
  boxData(B).cells = BAG.box ? BAG.box.cells : 0;
  B.want = 0;
  boxShow(B);
  BOXES.shut = B;
}
// each frame of play (gearTick, 38)
function boxesTick(dt) {
  const W = BOXES.wait;
  if (W) {
    if (W.rattle && (W.rattle -= dt) <= 0) ((W.rattle = 0.45), sfx("rattle", W.B.at, 0.3));
    if ((W.t -= dt) <= 0) {
      BOXES.wait = null;
      if (W.open && PLAYING && !TALK.on) {
        const B = W.B, D = boxData(B), g = B.grid || BOX_KIND[B.kind].grid; // prettier-ignore
        BOXES.open = B;
        BAG.box = { name: B.name || (B.kind === "locker" && B.n ? "Locker " + B.n : BOX_KIND[B.kind].name), w: g[0], h: g[1], items: D.items, cells: D.cells, owner: B.owner || "" };
        BAG.at.g = "box";
        BAG.at.x = BAG.at.y = 0;
        playStop("items");
      } else if (!W.open) ((boxData(W.B).free = true), hudTell(W.say), W.B.lock && boxLift(W.B));
    }
  }
  for (const B of PLACE.boxes || []) {
    if (B.open === B.want) continue;
    B.open = B.want > B.open ? Math.min(1, B.open + dt * 1.75) : Math.max(0, B.open - dt * 2.4);
    B.pose();
    if (!B.open) (boxClear(B), sfx("doorShut", B.at, 0.25));
  }
}

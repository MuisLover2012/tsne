// ===== scenes: people who do and say things. A scene gives each of its people a list of steps (content, plain arrays); things they hold are movers of their own =====
const SCENES = { clock: 0, place: null, list: {}, actors: {}, items: {}, flags: {}, acc: 0, used: false };
const LIFE = {};
// what the people of a place do: make(spots) -> { people: [...], items: [...], furniture: [...], scenes: {...} }
const addLife = (place, make) => (LIFE[place] = make);

// ---------- things: held, set down, or worn ----------
// how a hand holds each kind of thing: where its zero sits (towards the thumb, along the fingers, out of the palm), and which way its y and z point there
const HOLDS = {
  shaker: { at: [0, 0.06, 0.054], y: [1, 0, 0], z: [0, 1, 0], curl: 0.62, grip: "hold" },
  cup: { at: [0, 0.06, 0.052], y: [1, 0, 0], z: [0, 1, 0], curl: 0.62, grip: "hold" },
  boot: { at: [0.085, 0.1, 0.051], y: [-1, 0, 0], z: [0, 1, 0], curl: 0.55, grip: "hold" },
  board: { at: [0, 0.06, 0.026], y: [0, 0, 1], z: [0, 1, 0], curl: 0.15, grip: "palm" },
  needle: { at: [0.0096, 0.1, 0.024], y: [0, 1, 0], z: [0, 0, 1], curl: 0.55, grip: "pinch" },
  cell: { at: [0.0032, 0.1, 0.031], y: [0, 0, -1], z: [0, 1, 0], curl: 0.55, grip: "pinch" },
  cells: { at: [0, 0.052, 0.03], y: [0, 0, 1], z: [0, 1, 0], curl: 0.05, grip: "palm" },
  stylus: { at: [0.0096, 0.1, 0.024], y: [0, 1, 0], z: [0, 0, 1], curl: 0.55, grip: "pinch" },
  tin: { at: [0, 0.06, 0.02], y: [0, 0, 1], z: [0, 1, 0], curl: 0.15, grip: "palm" },
  towel: { at: [0, 0.06, 0.046], y: [1, 0, 0], z: [0, 1, 0], curl: 0.55, grip: "hold" },
  bag: { at: [0, 0.07, 0.03], y: [0, 0, 1], z: [0, 1, 0], curl: 0.7, grip: "hold" },
  part: { at: [0, 0.052, 0.028], y: [0, 0, 1], z: [0, 1, 0], curl: 0.3, grip: "palm" },
  pack: { at: [0, 0.062, 0.018], y: [0, 0, 1], z: [0, 1, 0], curl: 0.3, grip: "palm" },
};
const ITEM_SHAPES = {
  cup: m => {
    const c = [0.16, 0.42, 0.45];
    m.box(-0.034, -0.045, -0.034, 0.034, -0.033, 0.034, c);
    for (const [a, b, x, z] of [[-0.036, -0.036, -0.024, 0.036], [0.024, -0.036, 0.036, 0.036], [-0.024, -0.036, 0.024, -0.024], [-0.024, 0.024, 0.024, 0.036]]) m.box(a, -0.033, b, x, 0.048, z, c); // prettier-ignore
    m.box(-0.038, 0.03, -0.038, 0.038, 0.04, -0.034, PAL[4]);
    m.box(-0.038, 0.03, 0.034, 0.038, 0.04, 0.038, PAL[4]);
  },
  // the dice shaker: tall stitched leather, so it is not taken for a mug
  shaker: m => {
    const c = [0.5, 0.14, 0.14];
    m.box(-0.036, -0.045, -0.036, 0.036, -0.033, 0.036, c, { kind: "rubber" });
    for (const [a, b, x, z] of [[-0.038, -0.038, -0.026, 0.038], [0.026, -0.038, 0.038, 0.038], [-0.026, -0.038, 0.026, -0.026], [-0.026, 0.026, 0.026, 0.038]]) m.box(a, -0.033, b, x, 0.075, z, c, { kind: "rubber" }); // prettier-ignore
    for (const y of [-0.02, 0.055])
      (m.box(-0.04, y, -0.04, 0.04, y + 0.012, -0.036, PAL[4]), m.box(-0.04, y, 0.036, 0.04, y + 0.012, 0.04, PAL[4]));
  },
  boot: m => {
    const lea = [0.36, 0.22, 0.15];
    m.box(-0.055, -0.04, -0.1, 0.055, 0.02, 0.12, lea, { kind: "rubber" });
    m.box(-0.05, 0.02, -0.095, 0.05, 0.15, 0.005, lea, { kind: "rubber" }); // the shaft
    m.box(-0.053, 0.11, -0.098, 0.053, 0.135, 0.008, PAL[4], { kind: "rubber" });
    m.box(-0.06, -0.056, -0.105, 0.06, -0.04, 0.128, [0.62, 0.45, 0.28], { kind: "rubber" }); // the new sole, pale
    for (let i = -4; i <= 4; i++)
      for (const s of [-0.046, 0.04])
        m.box(s, -0.061, i * 0.024 - 0.004 + 0.012, s + 0.008, -0.056, i * 0.024 + 0.012 + 0.008, PAL[12]); // stitches
  },
  board: m => {
    m.box(-0.1, -0.007, -0.075, 0.1, 0.007, 0.075, [0.45, 0.32, 0.2], { kind: "rubber" });
    m.box(-0.088, 0.007, -0.064, 0.085, 0.009, 0.064, [0.72, 0.68, 0.58], { kind: "rubber" });
    for (let r = 0; r < 5; r++) m.box(-0.076, 0.009, -0.05 + r * 0.023, 0.03 + ((r * 7) % 4) * 0.012, 0.0102, -0.0465 + r * 0.023, [0.42, 0.37, 0.3], { kind: "rubber" }); // plain ruled lines
  },
  needle: m => {
    m.box(-0.004, -0.028, -0.004, 0.004, 0.036, 0.004, [0.85, 0.9, 0.95], { glow: 0.03 });
    m.box(-0.008, -0.042, -0.008, 0.008, -0.028, 0.008, PAL[13]);
  },
  stylus: m => {
    m.box(-0.006, -0.05, -0.006, 0.006, 0.03, 0.006, [0.16, 0.45, 0.47]);
    m.box(-0.004, 0.03, -0.004, 0.004, 0.042, 0.004, PAL[12]);
  },
  thread: m => m.box(-0.002, -1, -0.002, 0.002, 0, 0.002, [0.95, 0.8, 0.5], { kind: "cloth" }),
  cell: m => {
    m.box(-0.036, -0.018, -0.018, 0.036, 0.018, 0.018, [0.3, 0.34, 0.42]);
    m.box(-0.012, -0.02, -0.02, 0.014, 0.02, 0.02, PAL[11], { glow: 0.06 });
    m.box(0.036, -0.008, -0.008, 0.046, 0.008, 0.008, PAL[4]);
  },
  cells: m => {
    for (let i = 0; i < 5; i++) {
      const x = -0.045 + i * 0.0225;
      m.box(x - 0.009, -0.008, -0.03, x + 0.009, 0.01, 0.03, [0.3, 0.34, 0.42]);
      m.box(x - 0.01, -0.006, -0.008, x + 0.01, 0.012, 0.01, PAL[11], { glow: 0.08 });
    }
  },
  tin: m => {
    const c = [0.55, 0.3, 0.16];
    m.box(-0.085, 0, -0.065, 0.085, 0.008, 0.065, c);
    m.box(-0.08, 0.008, -0.06, 0.08, 0.01, 0.06, [0.08, 0.05, 0.05]);
    for (const [a, b, x, z] of [[-0.09, -0.07, -0.08, 0.07], [0.08, -0.07, 0.09, 0.07], [-0.08, -0.07, 0.08, -0.06], [-0.08, 0.06, 0.08, 0.07]]) m.box(a, 0.006, b, x, 0.042, z, c); // prettier-ignore
  },
  // big pale dice with dark pips on every side, to be read from across a room
  // someone's things in a sack, held by its knot (zero): it hangs below the hand, or slumps on the deck
  bag: m => {
    const c = [0.36, 0.33, 0.25],
      lie = { kind: "cloth" };
    m.box(-0.025, -0.05, -0.025, 0.025, 0.03, 0.025, [0.2, 0.17, 0.13], lie);
    m.box(-0.07, -0.12, -0.075, 0.07, -0.04, 0.075, c, lie);
    m.box(-0.1, -0.33, -0.11, 0.1, -0.11, 0.11, c, lie);
    m.box(-0.104, -0.24, -0.114, 0.104, -0.21, 0.114, [0.5, 0.26, 0.18], lie);
  },
  // a brass coupler, hand sized
  part: m => {
    m.box(-0.045, -0.016, -0.016, 0.045, 0.016, 0.016, [0.66, 0.5, 0.24]);
    for (const x of [-0.052, 0.034]) m.box(x, -0.024, -0.024, x + 0.018, 0.024, 0.024, [0.44, 0.34, 0.2]);
  },
  // a broom's stick and its head (both stretched between two points)
  stick: m => m.box(-0.014, -1, -0.014, 0.014, 0.06, 0.014, [0.48, 0.34, 0.2]),
  bristles: m => m.box(-0.11, -1, -0.045, 0.11, 0, 0.045, [0.55, 0.44, 0.22], { kind: "cloth" }),
  // a charge pack: a flat case of cells, one split open, its light out. Zero under its middle
  pack: m => {
    const c = [0.3, 0.33, 0.38];
    m.box(-0.085, 0, -0.05, 0.085, 0.05, 0.05, c);
    for (let i = 0; i < 4; i++) m.box(-0.07 + i * 0.038, 0.05, -0.036, -0.042 + i * 0.038, 0.062, 0.036, [0.2, 0.3, 0.32], { kind: "rubber" });
    m.box(-0.089, 0.014, -0.054, -0.07, 0.036, 0.054, [0.5, 0.3, 0.16]);
    m.box(0.012, 0.0625, -0.03, 0.018, 0.064, 0.02, [0.04, 0.03, 0.04]); // the crack
    m.box(0.086, 0.012, -0.02, 0.098, 0.034, 0.02, PAL[4]);
  },
  // one with its lid off: the cells bare, a few wires
  openpack: m => {
    const c = [0.3, 0.33, 0.38];
    m.box(-0.1, 0, -0.065, 0.1, 0.02, 0.065, c);
    for (const [a, b, x, z] of [[-0.1, -0.065, -0.092, 0.065], [0.092, -0.065, 0.1, 0.065], [-0.092, -0.065, 0.092, -0.057], [-0.092, 0.057, 0.092, 0.065]]) m.box(a, 0.02, b, x, 0.055, z, c); // prettier-ignore
    for (let i = 0; i < 4; i++) m.box(-0.078 + i * 0.043, 0.02, -0.045, -0.046 + i * 0.043, 0.062, 0.045, i === 2 ? [0.14, 0.12, 0.14] : [0.45, 0.42, 0.34]);
    m.box(-0.07, 0.062, -0.01, 0.07, 0.068, -0.002, [0.62, 0.26, 0.16], { turn: [0, 0.25, 0] });
    m.box(-0.06, 0.062, 0.018, 0.04, 0.068, 0.025, [0.2, 0.45, 0.45], { turn: [0, -0.2, 0] });
  },
  die: m => {
    const h = 0.024,
      q = 0.0048,
      ink = [0.05, 0.03, 0.05];
    m.box(-h, -h, -h, h, h, h, [1, 0.96, 0.84], { kind: "rubber", glow: 0.04 });
    for (let axis = 0; axis < 3; axis++)
      for (const side of [-1, 1])
        for (let i = 0; i < 1 + ((axis * 2 + (side + 1) / 2) % 3); i++) {
          const n = 1 + ((axis * 2 + (side + 1) / 2) % 3),
            u = n === 1 ? 0 : (i - (n - 1) / 2) * 0.014,
            c = [u, u, u],
            a = [c[0] - q, c[1] - q, c[2] - q],
            e = [c[0] + q, c[1] + q, c[2] + q];
          a[axis] = side > 0 ? h : -h - 0.0015;
          e[axis] = side > 0 ? h + 0.0015 : -h;
          m.box(a[0], a[1], a[2], e[0], e[1], e[2], ink);
        }
  },
  towel: m => {
    m.box(-0.05, -0.1, -0.035, 0.05, 0.1, 0.035, [0.72, 0.68, 0.55], { kind: "cloth" });
    for (const y of [-0.07, 0.06]) m.box(-0.052, y, -0.037, 0.052, y + 0.018, 0.037, [0.16, 0.45, 0.47], { kind: "cloth" });
  },
  // thrown over a shoulder: zero on top of the shoulder, hanging down in front and behind
  drape: m => {
    const c = [0.74, 0.7, 0.57],
      s = [0.75, 0.33, 0.22],
      lie = { kind: "cloth" };
    // over the top of the shoulder, then down close to the chest and the back
    m.box(-0.052, 0.004, -0.078, 0.052, 0.024, 0.078, c, lie);
    for (const way of [1, -1]) {
      m.box(-0.052, -0.012, way > 0 ? 0.07 : -0.098, 0.052, 0.012, way > 0 ? 0.098 : -0.07, c, lie);
      m.box(-0.052, -0.05, way > 0 ? 0.09 : -0.11, 0.052, -0.006, way > 0 ? 0.11 : -0.09, c, lie);
    }
    m.box(-0.052, -0.27, 0.102, 0.052, -0.042, 0.121, c, lie);
    m.box(-0.052, -0.22, -0.118, 0.052, -0.042, -0.099, c, lie);
    for (const [y, z] of [
      [-0.23, 0.101],
      [-0.19, -0.12],
    ])
      m.box(-0.054, y, z, 0.054, y + 0.025, z + 0.022, s, lie);
    for (let i = 0; i < 5; i++)
      for (const [y, z] of [
        [-0.29, 0.106],
        [-0.24, -0.114],
      ])
        m.box(-0.048 + i * 0.022, y, z, -0.04 + i * 0.022, y + 0.022, z + 0.008, c, lie); // the fringe
  },
};
// one thing: { name, kind, at: [x, y, z], yaw, hidden }
function itemMake(d) {
  const m = new Mover("thing:" + d.name, roomAt(d.at[0], d.at[1] > 2 ? d.at[1] : 1, d.at[2]) || PLACE.rooms[0], d.at);
  ITEM_SHAPES[d.kind](m);
  for (const b of m.list) b.solid = false;
  m.person = true;
  m.mat = new Float32Array(16);
  PLACE.movers.push(m);
  const it = { name: d.name, kind: d.kind, m, F: newFrame(), rest: newFrame(), by: null, arm: 0, settle: 1, on: null, off: v3(), show: !d.hidden, scale: 1, from: newFrame() }; // prettier-ignore
  itemSet(it, d.at, d.yaw || 0);
  it.line = d.line || null;
  SCENES.items[d.name] = it;
  return it;
}
// throw a thing from where it is (or `from`) to lie at `to`: an arc, two small bounces, tumbling until it stops
function itemThrow(it, from, to, yaw, dur = 0.7) {
  const f = it.fly || (it.fly = { from: v3(), to: v3(), t: 0, dur: 1, yaw: 0, on: false });
  vcopy(f.from, from);
  vcopy(f.to, to);
  f.t = 0;
  f.dur = dur;
  f.yaw = yaw;
  f.on = true;
  it.by = it.on = it.of = null;
  it.show = true;
}
// a thrown thing, one step on: in the air for the first 60%, then two lower hops
function itemFly(it, dt) {
  const f = it.fly,
    F = it.F;
  f.t += dt;
  const u = Math.min(1, f.t / f.dur),
    along = u < 0.6 ? (u / 0.6) * 0.8 : 1 - 0.2 * Math.pow((1 - u) / 0.4, 2),
    hop = u < 0.6 ? Math.sin((Math.PI * u) / 0.6) * 0.13 : u < 0.84 ? Math.sin((Math.PI * (u - 0.6)) / 0.24) * 0.05 : Math.sin((Math.PI * (u - 0.84)) / 0.16) * 0.016; // prettier-ignore
  vmix(F.p, f.from, f.to, along);
  F.p[1] = lerp(f.from[1], f.to[1], Math.min(1, u / 0.6)) + hop;
  const turn = Math.pow(1 - u, 1.6) * 4 * Math.PI,
    cy = Math.cos(f.yaw),
    sy = Math.sin(f.yaw);
  vset(F.y, Math.sin(turn) * cy, Math.cos(turn), Math.sin(turn) * sy);
  vset(F.z, Math.cos(turn) * cy, -Math.sin(turn), Math.cos(turn) * sy);
  vcross(F.x, F.y, F.z);
  if (u >= 1) f.on = false;
}
// put a thing somewhere, upright, its z turned to `yaw`
function itemSet(it, at, yaw) {
  vcopy(it.F.p, at);
  vset(it.F.z, Math.cos(yaw), 0, Math.sin(yaw));
  vset(it.F.y, 0, 1, 0);
  vcross(it.F.x, it.F.y, it.F.z);
  it.by = it.on = it.of = null;
  if (it.fly) it.fly.on = false;
}
const ALONG = v3(1, 0.01, 0.02),
  HX = v3(),
  HF = v3(),
  HN = v3();
// where a held thing is, from the hand that holds it
function itemInHand(F, p, i, kind) {
  const h = HOLDS[kind],
    a = p.arms[i],
    H = a.frame,
    side = a.side,
    k = p.k;
  vset(HX, H.x[0] * side, H.x[1] * side, H.x[2] * side);
  vset(HF, -H.y[0], -H.y[1], -H.y[2]);
  vcopy(HN, H.z);
  for (let j = 0; j < 3; j++) {
    F.p[j] = H.p[j] + HX[j] * h.at[0] * k + HF[j] * h.at[1] * k + HN[j] * h.at[2] * k;
    F.y[j] = HX[j] * h.y[0] + HF[j] * h.y[1] + HN[j] * h.y[2];
    F.z[j] = HX[j] * h.z[0] + HF[j] * h.z[1] + HN[j] * h.z[2];
  }
  vcross(F.x, F.y, F.z);
}
const XM = v3(),
  IX = v3();
// reach so that the hand fits round a thing lying at frame F, coming from where the person is
function armToThing(p, i, F, kind, dur) {
  const h = HOLDS[kind],
    a = p.arms[i],
    side = a.side,
    G = GRIP[h.grip],
    k = p.k;
  vcross(XM, h.y, h.z);
  vset(XM, -side * XM[0], -side * XM[1], -side * XM[2]);
  vcross(IX, F.y, F.z);
  const out = armGo(p, i, "world", dur, h.curl);
  out.at = null;
  out.hasF = true;
  out.grip = G;
  for (let j = 0; j < 3; j++) {
    const thumb = IX[j] * XM[0] + F.y[j] * h.y[0] + F.z[j] * h.z[0],
      fin = IX[j] * XM[1] + F.y[j] * h.y[1] + F.z[j] * h.z[1],
      nor = IX[j] * XM[2] + F.y[j] * h.y[2] + F.z[j] * h.z[2],
      wrist = F.p[j] - (thumb * h.at[0] + fin * h.at[1] + nor * h.at[2]) * k;
    out.f[j] = fin;
    out.n[j] = nor;
    out.pos[j] = wrist + (fin * G[0] + nor * G[1]) * k;
  }
  return out;
}
function frameCopy(o, a) {
  vcopy(o.p, a.p);
  vcopy(o.x, a.x);
  vcopy(o.y, a.y);
  vcopy(o.z, a.z);
}
// hand a thing to someone's hand: what is left between where it lies and how it is held is taken up over a moment
function itemTake(it, p, i) {
  frameCopy(it.from, it.F);
  it.by = p;
  it.arm = i;
  it.on = it.of = null;
  it.settle = 0;
  it.show = true;
  p.arms[i].holding = it;
}
// let a thing go where the step says
function itemPut(it, at, yaw) {
  if (it.by) it.by.arms[it.arm].holding = null;
  frameCopy(it.from, it.F);
  itemSet(it, at, yaw);
  frameCopy(it.rest, it.F);
  frameCopy(it.F, it.from);
  it.settle = 0;
}
// wear a thing on the chest (a towel over a shoulder): off = [x, y, z] in the chest's frame
function itemWear(it, p, off) {
  it.on = p;
  it.by = null;
  vcopy(it.off, off);
}
// it goes onto their back from where it is now ({ p, y, z }), in an arc over the shoulder on their right, `secs` long: no jump
const itemSlings = (it, from, secs = 0.7) => (it.sling = { ...from, t: 0, secs });
// and off it again, the same way, into hand i
function itemUnsling(it, p, i, secs = 0.8) {
  const H = { p: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  it.sling = { ...H, t: 0, secs, live: () => itemInHand(H, p, i, it.kind), out: () => (itemTake(it, p, i), (it.settle = 1)) };
}
function itemSling(it, dt) {
  const S = it.sling, F = it.F, C = it.on.chest, u = smooth((S.t = Math.min(1, S.t + dt / S.secs))), t = S.out ? 1 - u : u, over = Math.sin(t * Math.PI); // prettier-ignore
  if (S.live) S.live();
  for (let i = 0; i < 3; i++) F.p[i] = lerp(S.p[i], F.p[i], t) + (C.y[i] * 0.26 - C.x[i] * 0.2) * over;
  vunit(vmix(F.y, S.y, F.y, t));
  vunit(vmix(F.z, S.z, F.z, t));
  vcross(F.x, F.y, F.z);
  vunit(F.x);
  vcross(F.z, F.x, F.y);
  if (S.t < 1) return;
  it.sling = null;
  if (S.out) S.out();
}
// a thing lies in (or on) another and goes where that goes: `off` in the other's frame
function itemIn(it, other, off) {
  it.of = other;
  it.by = it.on = null;
  vcopy(it.off, off);
}
// where every thing is this moment
function itemsStep(dt) {
  for (const name in SCENES.items) {
    const it = SCENES.items[name],
      F = it.F,
      m = it.m;
    if (it.line) {
      // a thread: from where it is sewn to the eye of the needle
      const a = it.line[0](),
        b = it.line[1]();
      frameBone(F, b, a, ALONG);
      frameMat(m, F, Math.max(0.01, vdist(a, b)));
      m.hidden = !it.show;
      m.at[0] = Math.round(b[0] * 10) / 10;
      m.at[2] = Math.round(b[2] * 10) / 10;
      continue;
    }
    if (it.fly && it.fly.on) itemFly(it, dt);
    else if (it.on) {
      const C = it.on.chest,
        k = it.on.k;
      toWorld(F.p, C, it.off[0] * k * it.on.w, it.off[1] * k, it.off[2] * k);
      (vcopy(F.x, C.x), vcopy(F.y, C.y), vcopy(F.z, C.z));
      if (it.sling) itemSling(it, dt);
    } else if (it.of) {
      const P = it.of.F;
      toWorld(F.p, P, it.off[0], it.off[1], it.off[2]);
      (vcopy(F.x, P.x), vcopy(F.y, P.y), vcopy(F.z, P.z));
      m.room = it.of.m.room;
    } else if (it.by) {
      itemInHand(F, it.by, it.arm, it.kind);
      if (it.settle < 1) {
        it.settle = Math.min(1, it.settle + dt / 0.25);
        const t = smooth(it.settle);
        vmix(F.p, it.from.p, F.p, t);
        vunit(vmix(F.y, it.from.y, F.y, t));
        vunit(vmix(F.z, it.from.z, F.z, t));
        vcross(F.x, F.y, F.z);
      }
    } else if (it.settle < 1) {
      it.settle = Math.min(1, it.settle + dt / 0.2);
      const t = smooth(it.settle);
      vmix(F.p, it.from.p, it.rest.p, t);
      vunit(vmix(F.y, it.from.y, it.rest.y, t));
      vunit(vmix(F.z, it.from.z, it.rest.z, t));
      vcross(F.x, F.y, F.z);
    }
    m.hidden = !it.show || !!(it.by && it.by.hidden) || !!(it.on && it.on.hidden);
    frameMat(m, F);
    const x = Math.round(F.p[0] * 10) / 10,
      z = Math.round(F.p[2] * 10) / 10;
    m.at[0] = x;
    m.at[2] = z;
    if (it.by) m.room = it.by.room;
    else if (it.on) m.room = it.on.room;
  }
}
// ---------- furniture the scenes bring with them, where the place has none ----------
function furnitureMake(f, n) {
  const m = new Mover("furn" + n, roomAt(f.x, 1, f.z) || PLACE.rooms[0], [f.x, 0, f.z]),
    c = [0.24, 0.25, 0.33],
    rim = [0.62, 0.45, 0.28],
    h = f.h,
    w = f.w / 2,
    d = f.d / 2;
  if (f.kind === "stool") {
    m.box(-w, h - 0.05, -d, w, h, d, c);
    m.box(-w, h - 0.064, -d, w, h - 0.05, d, rim);
    for (const x of [-w + 0.02, w - 0.06])
      for (const z of [-d + 0.02, d - 0.06]) m.box(x, 0, z, x + 0.04, h - 0.064, z + 0.04, c);
    m.box(-w + 0.04, 0.12, -0.012, w - 0.04, 0.14, 0.012, c, { solid: false });
  } else if (f.kind === "table") {
    m.box(-w, h - 0.035, -d, w, h, d, [0.33, 0.24, 0.17], { kind: "rubber" });
    m.box(-w - 0.006, h - 0.05, -d - 0.006, w + 0.006, h - 0.035, d + 0.006, rim);
    for (const x of [-w + 0.02, w - 0.06]) for (const z of [-d + 0.02, d - 0.06]) m.box(x, 0, z, x + 0.04, h - 0.05, z + 0.04, c);
  } else if (f.kind === "crate") {
    m.box(-w, 0, -d, w, h - 0.03, d, [0.2, 0.3, 0.33]);
    m.box(-w - 0.01, h - 0.03, -d - 0.01, w + 0.01, h, d + 0.01, c);
    for (const x of [-w - 0.006, w - 0.024]) m.box(x, 0, d - 0.02, x + 0.03, h - 0.03, d + 0.006, rim);
  } else if (f.kind === "bedroll") {
    m.box(-w, 0, -d, w, h, d, [0.2, 0.24, 0.3], { kind: "cloth", solid: false });
    for (let z = -d + 0.1; z < d; z += 0.22)
      m.box(-w - 0.004, 0, z, w + 0.004, h + 0.004, z + 0.04, [0.5, 0.24, 0.2], { kind: "cloth", solid: false });
    m.box(w - 0.1, 0, -d, w + 0.12, 0.15, -d + 0.2, [0.62, 0.55, 0.42], { kind: "cloth", solid: false }); // a pack to lean on
  }
  m.mat = matMove(f.x, 0, f.z);
  PLACE.movers.push(m);
  return m;
}

// ---------- what is kept with the save ----------
// there is no list of parts in this game's save (16) yet, so the scenes add their own to what it writes, and read it back after it
const KEPT = {};
// keep `name`: save() gives what to write, load(value) puts it back
function saveable(name, save, load) {
  KEPT[name] = { save, load };
}
// (once, when the game is all loaded: 16 comes after this file)
function keptHook() {
  if (KEPT.hooked || typeof saveWrite !== "function") return;
  KEPT.hooked = true;
  const write = saveWrite,
    load = saveLoad;
  saveWrite = (key, v) => {
    if (key === SAVE_KEY && v && PLACE === SCENES.place) {
      v.parts = {};
      for (const name in KEPT) if (KEPT[name].save) v.parts[name] = KEPT[name].save();
    }
    write(key, v);
  };
  saveLoad = () => {
    const s = saveRead(SAVE_KEY),
      ok = load();
    if (!ok) return ok;
    if (PLACE !== SCENES.place) sceneOpen(); // (the place's people are made first, then put where the save had them)
    for (const name in (s && s.parts) || {}) if (KEPT[name]) KEPT[name].load(s.parts[name]);
    return ok;
  };
}

// ---------- steps ----------
const resolve = v => (typeof v === "function" ? v() : v);
const offAside = p => len2(p.ox, p.oz) > 0.09;
// still aside for you? After 3 s they go back to their spot if you are not on it, and after 6 s they do it from where they stand
function asideWait(p, A) {
  if (!offAside(p) || A.t > 6) return false;
  if (A.t > 3 && len2(p.x - BODY.x, p.z - BODY.z) > 0.6) ((p.aside = false), (p.insist = time + 1.5));
  return true;
}
// each step: (p, A, ...args) called every tick until it returns true. A.fresh is true on the first call
const STEPS = {
  wait: (p, A, t) => A.t >= t,
  // stay at this step until `ready()` has held for `secs` seconds
  when(p, A, ready, secs = 0) {
    if (A.fresh || !ready()) A.since = A.t;
    return A.t - A.since >= secs && ready();
  },
  walk(p, A, points, pace, yaw) {
    if (A.fresh) personWalk(p, resolve(points), pace, yaw ?? null);
    return !personBusy(p);
  },
  face(p, A, yaw) {
    if (A.fresh) p.face = yaw;
    return !personBusy(p);
  },
  sit(p, A, seat) {
    if (A.fresh) {
      const f = seatFront(p, seat);
      personWalk(p, [[f[0], f[2]]], 0.6, seat.yaw);
    }
    if (!p.sitting && !personBusy(p)) personSit(p, seat);
    return p.sit >= 1;
  },
  stand(p, A) {
    if (A.fresh) personStand(p);
    return p.sit <= 0;
  },
  // a hand on a thing in the world (waits while its owner has had to step aside)
  touch(p, A, i, at, n, dur, curl, grip, f) {
    if (A.fresh) A.on = false;
    if (!A.on) {
      if (asideWait(p, A)) return false;
      A.on = true;
      A.t = 0;
      armTouch(p, i, at, n, dur, curl, grip, f);
    }
    return A.t >= (dur || 0.6);
  },
  hold(p, A, i, pos, f, n, dur, curl) {
    if (A.fresh) armHold(p, i, resolve(pos), f, n, dur, curl);
    return A.t >= (dur || 0.6);
  },
  rest(p, A, i, dur) {
    if (A.fresh) armRest(p, i, dur);
    return A.t >= (dur || 0.6);
  },
  lap(p, A, i, dur) {
    if (A.fresh) armLap(p, i, dur);
    return A.t >= (dur || 0.7);
  },
  // reach for a thing where it lies and take it
  grab(p, A, i, name, dur = 0.9) {
    const it = SCENES.items[name];
    if (A.fresh) A.on = false;
    if (!A.on) {
      if (asideWait(p, A)) return false;
      A.on = true;
      A.t = 0;
      armToThing(p, i, it.F, it.kind, dur);
    }
    if (A.t < dur) return false;
    itemTake(it, p, i);
    return true;
  },
  // carry the thing in a hand to a place and leave it there
  put(p, A, i, name, at, yaw, dur = 0.9) {
    const it = SCENES.items[name];
    if (A.fresh) {
      const F = it.rest;
      vcopy(F.p, resolve(at));
      vset(F.z, Math.cos(yaw), 0, Math.sin(yaw));
      vset(F.y, 0, 1, 0);
      armToThing(p, i, F, it.kind, dur);
    }
    if (A.t < dur) return false;
    itemPut(it, resolve(at), yaw);
    return true;
  },
  // a thing comes out of a pocket into the hand, or goes back
  take(p, A, i, name) {
    const it = SCENES.items[name];
    itemInHand(it.F, p, i, it.kind);
    itemTake(it, p, i);
    it.settle = 1;
    return true;
  },
  stow(p, A, i, name) {
    const it = SCENES.items[name];
    it.show = false;
    it.by = it.of = null;
    p.arms[i].holding = null;
    return true;
  },
  show: (p, A, name, on) => ((SCENES.items[name].show = on), true),
  set: (p, A, key, v) => ((p[key] = v), true),
  look: (p, A, at) => (personLook(p, resolve(at)), true),
  nod: p => ((p.nod = 1), true),
  say(p, A, text, secs = 2) {
    const a = SCENES.actors[p.id];
    if (a && a.loop && A.fresh && townHush(p, text)) return true; // (69b: the room holds its breath, or you have heard this twice)
    if (a && a.loop && TALK.on && TALK.person !== p) return true; // (small talk round you waits while you talk with somebody)
    // (in the places where people live nobody speaks into somebody else's words: they wait, but not for ever)
    if (!p.hidden && A.t < 4.5 && TALK.person !== p && SPEAK_IN_TURN.includes(PLACE.id) && hudSpeaking(p) && len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z) < 5.5) return false;
    if (typeof say === "function" && !p.hidden) say(p, text, secs);
    return true;
  },
  sfx: (p, A, name, vol = 1, at) => (typeof sfx === "function" && sfx(name, at ? resolve(at) : p.pos, vol), true),
  signal: (p, A, tag) => ((SCENES.flags[tag] = (SCENES.flags[tag] || 0) + 1), true),
  until(p, A, tag) {
    if (!SCENES.flags[tag]) return false;
    SCENES.flags[tag]--;
    return true;
  },
  call: (p, A, fn) => (fn(p), true),
  // several steps at once: done when all are
  all(p, A) {
    if (A.fresh) A.subs = A.step.slice(1).map(s => ({ s, t: 0, fresh: true, done: false }));
    let done = true;
    for (const S of A.subs) {
      if (S.done) continue;
      S.t = A.t;
      const c = S.s;
      S.done = STEPS[c[0]](p, S, c[1], c[2], c[3], c[4], c[5], c[6], c[7]);
      S.fresh = false;
      if (!S.done) done = false;
    }
    return done;
  },
};
// give someone a list of steps (looping or once)
function actorRun(id, steps, loop = false, then = null) {
  SCENES.actors[id] = { p: PEOPLE.find(q => q.id === id), steps, loop, then, i: 0, A: { t: 0, fresh: true } };
}
// move someone's script on: as many steps as finish this tick
function actorStep(a, dt) {
  a.A.t += dt;
  for (let n = 0; n < 12; n++) {
    if (a.i >= a.steps.length) {
      if (a.loop) a.i = 0;
      else {
        const then = a.then;
        a.then = null;
        a.steps = EMPTY;
        if (then) then();
        return;
      }
    }
    const s = a.steps[a.i];
    if (!s) return;
    a.A.step = s;
    const done = STEPS[s[0]](a.p, a.A, s[1], s[2], s[3], s[4], s[5], s[6], s[7]);
    a.A.fresh = false;
    if (!done) return;
    a.i++;
    a.A.t = 0;
    a.A.fresh = true;
  }
}
const EMPTY = [];
const SPEAK_IN_TURN = ["berth-row", "well", "bar", "docks"];
// start a scene by its name: every part of it given to its person
function sceneStart(id, then) {
  const s = SCENES.list[id];
  if (!s) return false;
  let first = true;
  for (const who in s.acts) {
    actorRun(who, s.acts[who], !!s.loop, first ? then : null);
    first = false;
  }
  return true;
}
// for the story (14, 15): play a scene, then call `then`
function scenePlay(id, then) {
  if (PLACE !== SCENES.place) sceneOpen();
  if (!sceneStart(id, then) && then) then();
}
// the story has moved on (also after loading): put people where they belong for it
function sceneStory(step) {
  if (PLACE !== SCENES.place) sceneOpen();
  const hob = PEOPLE.find(p => p.id === "hob"),
    s = SCENES.list.hobknock;
  // loaded in the middle of the talk: he is at your door already (nobody has seen him anywhere else yet)
  if (hob && s && step === "hob" && !SCENES.used) {
    personPlace(hob, s.stand[0], s.stand[1], s.stand[2]);
    sceneStart("hobdoor");
  }
}
// for the story: what someone does while they say one line of a talk
function scenePart(id, part) {
  const s = SCENES.list[id];
  if (s && s.parts && s.parts[part]) actorRun(s.parts.who, s.parts[part]);
}
// a new place: its people, things and furniture are made, and everyone starts where their day has them
const sceneOpen = () => runAll(sceneSteps());
function* sceneSteps() {
  SCENES.place = PLACE;
  SCENES.list = {};
  SCENES.actors = {};
  SCENES.items = {};
  SCENES.flags = {};
  SCENES.acc = 0;
  SCENES.keeps = [];
  peopleClear();
  const make = LIFE[PLACE.id];
  if (!make) return;
  const life = make((PLACE.story || PLACE.spots || {}).people || {});
  (life.furniture || []).forEach(furnitureMake);
  yield;
  peopleObstacles();
  for (const d of life.people) {
    const p = yield* personSteps(d);
    yield;
    p.lines = d.lines && [...d.lines]; // (its own: content/choices.js gives people other words)
    p.voice = d.voice;
    p.give = d.give;
    if (d.seat) personSeated(p, d.seat);
    if (d.drop) p.drop = p.dropWant = d.drop;
    p.shut = !!d.shut;
  }
  for (const d of life.items || []) {
    const it = itemMake(d);
    if (d.held) {
      const p = PEOPLE.find(q => q.id === d.held[0]),
        i = d.held[1];
      armToThing(p, i, it.F, it.kind, 0.1);
      if (d.pose) armHold(p, i, d.pose[0], d.pose[1], d.pose[2], 0.1, HOLDS[it.kind].curl);
      else armHold(p, i, [i ? -0.2 : 0.2, 0.02, 0.27], [0, 0, 1], [i ? 0.8 : -0.8, -0.6, 0], 0.1, HOLDS[it.kind].curl); // (in front of him, not where the thing was built)
      p.arms[i].t = 1;
      itemTake(it, p, i);
      it.settle = 1;
    }
    if (d.worn)
      itemWear(
        it,
        PEOPLE.find(q => q.id === d.worn[0]),
        d.worn[1],
      );
  }
  // everyone is first put into the pose their day starts from, all at once
  for (const d of life.people)
    for (const [i, a] of (d.arms || []).entries()) {
      if (!a) continue;
      const p = PEOPLE.find(q => q.id === d.id);
      if (a === "lap") armLap(p, i, 0.05);
      else armHold(p, i, a[0], a[1], a[2], 0.05, a[3]);
      p.arms[i].t = 1;
    }
  SCENES.list = life.scenes;
  keptHook();
  SCENES.keeps = Object.keys(life.keeps || {});
  const beside = typeof WORLD === "object" && WORLD.next && WORLD.next.id === PLACE.id; // (made beside the place you are still in: that one goes on being saved, and 17 lets it go when you cross over)
  if (!beside) for (const name in KEPT) if (KEPT[name].of && KEPT[name].of !== PLACE.id) delete KEPT[name]; // (what the last place kept: its things are gone)
  for (const name in life.keeps) saveable(name, life.keeps[name].save, life.keeps[name].load);
  for (const name in life.keeps) KEPT[name].of = PLACE.id;
  for (const id in life.scenes) if (life.scenes[id].auto) sceneStart(id);
  for (const p of PEOPLE) (personPose(p, 1 / 60), yield);
  itemsStep(1);
  SCENES.used = false;
}
// E on someone: one of their few words
function sceneUses() {
  SCENES.used = true;
  for (const p of PEOPLE) {
    const lines = p.lines;
    if (!lines) continue;
    let n = 0;
    PLACE.uses.push({
      at: () => vset(p.useAt || (p.useAt = v3()), p.pos[0], p.neck.p[1], p.pos[2]),
      near: 1.7,
      say: () => (p.hidden || p.shut ? "" : "Talk"),
      go: () => {
        const own = townTalk(p); // (69b: they may have other words for you)
        if (!own) p.nod = 1;
        const was = p.look_;
        p.look_ = "you";
        p.lookWas = was;
        p.lookBack = 3.5;
        if (!own) say(p, lines[n++ % lines.length], 2.6);
      },
    });
  }
}
// who is speaking: a new bubble over them, or a new line of the talk you are in, keeps their mouth going for as long as it takes to say
function mouthsHear(dt) {
  for (let i = 0; i < PEOPLE.length; i++) if (PEOPLE[i].talk > 0) PEOPLE[i].talk -= dt;
  if (typeof HUD !== "undefined")
    for (let i = 0; i < HUD.bubbles.length; i++) {
      const b = HUD.bubbles[i];
      if (b.heard || b.wait > 0 || !b.person.feet) continue; // (wait: not their turn yet)
      b.heard = true;
      b.person.talk = 0.3 + b.text.length * 0.052;
    }
  const p = typeof TALK !== "undefined" && TALK.on ? TALK.person : null;
  if (p && p.feet && (p.talkNode !== TALK.node || p.talkPage !== TALK.page)) {
    p.talkNode = TALK.node;
    p.talkPage = TALK.page;
    const line = TALK.node && val(TALK.node.say[TALK.page]);
    if (line) p.talk = 0.3 + line.length * 0.052;
  }
}
// nothing about them is on the move
const personStill = p => p.moving < 0.02 && p.talk <= 0 && p.arms[0].t >= 1 && p.arms[1].t >= 1 && !p.arms[0].at && !p.arms[1].at && p.feet[0].swing === 0 && p.feet[1].swing === 0 && (p.sit === 0 || p.sit === 1) && p.sitting === p.sit > 0.5 && Math.abs(p.leanWant - p.lean) < 0.01 && Math.abs(p.twistWant - p.twist) < 0.01 && Math.abs(p.face - p.yaw) < 0.01; // prettier-ignore
// one step of everyone's day
function sceneTick(dt) {
  SCENES.clock += dt;
  if (PLACE !== SCENES.place) sceneOpen();
  mouthsHear(dt);
  if (!SCENES.used && PLACE.uses && PEOPLE.length) sceneUses();
  for (const id in SCENES.actors) if (!townWaits(id, SCENES.actors[id])) actorStep(SCENES.actors[id], dt); // (69b: afraid, their round waits)
  for (let i = 0; i < PEOPLE.length; i++) if (PEOPLE[i].feet) personMove(PEOPLE[i], dt);
  // bodies are posed once for every drawn frame, whatever the screen's pace and the world's (a slow moment), or they jerk along; `time` goes on
  // with each one. Steps of the clock with no picture between them (tools) share a pose
  SCENES.acc += dt;
  if (SCENES.acc < 1 / 70 && SCENES.posed === time) return;
  SCENES.posed = time;
  const d = SCENES.acc;
  SCENES.acc = 0;
  for (let i = 0; i < PEOPLE.length; i++) {
    const p = PEOPLE[i];
    if (!p.feet) continue; // (someone else's stand-in: nothing of ours to pose)
    if (p.lookBack > 0 && (p.lookBack -= d) <= 0) p.look_ = p.lookWas;
    // (someone far from you who stands or sits still is posed every fourth time, nobody could tell; what has gathered up is made good)
    p.late = (p.late || 0) + d;
    if (!p.path && p.pos && Math.abs(p.pos[0] - BODY.x) + Math.abs(p.pos[2] - BODY.z) > 11 && p.late < 0.06 && personStill(p)) continue;
    personPose(p, p.late);
    p.late = 0;
  }
  itemsStep(d);
}

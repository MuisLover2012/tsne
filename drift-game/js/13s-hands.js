// ===== your hands in first person: voxel arms and the things they hold, moved by keyframe tables =====
// One left and one right arm, in the voxels of the gun (armKit, 04c): a forearm that always reaches back to an elbow off
// the screen, a hand in one of a few shapes, and what it holds (a magazine, a stim, a canister). Every action is a table
// in HANDS: keys over time 0 to 1, each a place, a turn, a hand shape and a thing held. handsDraw (drawViewmodel, 13-walk)
// plays the one that is on; while none is, the gun is drawn as ever with its arms built in.
// Places are in voxels (1/300 of a cell) and turns in radians [yaw: nose right, pitch: nose up, roll: right side down].
// "View space" below is [forward, right, up] from your eye, in cells.
// hold: a hold of your whole body has them (18zd): { name (of a table), at(side): where in the world that hand lies: [x, y, z, facing, ex, ey, ez: its elbow] }
const HS = { name: null, k: 0, t: 0, blend: 1, from: null, last: null, down: 0, timed: null, hold: null, models: new Map() };
const HVOX = 1 / 300,
  VIEW = [
    [0, HVOX, 0],
    [HVOX, 0, 0],
    [0, 0, HVOX],
  ]; // view space per voxel: the axes right, forward, up

// ---- small vector maths: A is three columns (where right, forward and up go)
const ZERO3 = [0, 0, 0];
const vAdd = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const vSub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const vMix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
const mixAxes = (A, B, u) => [vMix(A[0], B[0], u), vMix(A[1], B[1], u), vMix(A[2], B[2], u)];
const along = (A, v) => [0, 1, 2].map(i => A[0][i] * v[0] + A[1][i] * v[1] + A[2][i] * v[2]);
// the axes turned by [yaw, pitch, roll] (roll first)
function turned(A, turn) {
  const [w, p, r] = turn,
    cw = Math.cos(w),
    sw = Math.sin(w),
    cp = Math.cos(p),
    sp = Math.sin(p),
    cr = Math.cos(r),
    sr = Math.sin(r);
  return [
    [cr, 0, -sr],
    [0, 1, 0],
    [sr, 0, cr],
  ].map(([x, y, z]) => {
    const y1 = y * cp - z * sp,
      z1 = y * sp + z * cp;
    return along(A, [x * cw + y1 * sw, -x * sw + y1 * cw, z1]);
  });
}

// ---- the models
// a voxel model of the hands' size, built once and kept under key
function handCached(key, X, Y, Z, fn) {
  let m = HS.models.get(key);
  if (!m) {
    m = prop(X, Y, Z, fn);
    m.s = HVOX;
    HS.models.set(key, m);
  }
  return m;
}
// the colours your arms are drawn in: the look the gun in your hands was built with, else how you look now
const armLook = () => (GUNM.args && GUNM.args[0]) || myLook();
// a forearm with its cuff and the glove's wrist: the very voxels gunArms builds round a gun (side 1 right, -1 left, lh the
// gun's forend), with the sleeve run on past the elbow so its end is never seen. Its pivot is the wrist; dir: the way
// it lies, from elbow to wrist, on the gun
function forearm(lk, side, lh) {
  const key = `arm:${side}:${lk.glove ?? lk.skin}:${lk.suit}:${lh}`;
  if (HS.models.has(key)) return HS.models.get(key);
  const { e, w } = armRest(side, lh),
    at = [40, 130, 30], // the wrist's place in the model
    m = handCached(key, 90, 140, 50, set =>
      armKit((x0, x1, y0, y1, z0, z1, c) => {
        if (y0 >= -YOFF && z1 < 0) return; // (under the gun's own box, where gunArms has nothing either)
        set(x0 - w[0] + at[0], x1 - w[0] + at[0], y0 - w[1] + at[1], y1 - w[1] + at[1], z0 - w[2] + at[2], z1 - w[2] + at[2], c);
      }, lk).tube(e[0], w[0], e[1], w[1], e[2], w[2], Math.min(-YOFF - 4, w[1] - 96)),
    ),
    d = vSub(w, e),
    n = Math.hypot(...d);
  return Object.assign(m, { pivot: at, dir: d.map(v => v / n) });
}
// the axes B, swung the shortest way so that a (in B's own coordinates, unit) comes to point along d (view space)
function swung(B, a, d) {
  const to = B.map(c => (c[0] * d[0] + c[1] * d[1] + c[2] * d[2]) / Math.hypot(...c)),
    n = Math.hypot(...to) || 1,
    b = to.map(v => v / n),
    v = cross(a, b),
    c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return [0, 1, 2].map(i => {
    const x = [0, 0, 0];
    x[i] = 1;
    const vx = cross(v, x),
      k = v[i] / (1 + c);
    return along(
      B,
      x.map((u, j) => u * c + vx[j] + v[j] * k),
    );
  });
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// the free hand shapes, drawn round the thing they hold (at 0, 0, 0; w, d, h: its half sizes) for the left hand. Each
// returns where the wrist is. p: a block with rounded edges, k: the arm kit (colours)
const HAND_FORMS = {
  // the palm under it, fingers up its far side, the thumb up the near one (a magazine from below). up: how far they reach
  cup: (p, k, w, d, h, up) => {
    p(-w - 2, w + 1, -5, 4, -h - 4, -h - 1);
    for (const y of [-5, -1, 3]) p(w, w + 2, y, y + 2, -h - 3, up - h, y === -1 ? NEXT[k.sk] : k.sk);
    p(-w - 3, -w - 1, -4, 0, -h - 3, up - h);
    return [0, -6, -h - 3];
  },
  // the palm over it, fingers down (a pan or a loader on top)
  cupT: (p, k, w, d, h) => {
    p(-w - 2, w + 1, -5, 4, h, h + 3);
    for (const y of [-5, -1, 3]) p(w, w + 2, y, y + 2, h - 4, h + 2, y === -1 ? NEXT[k.sk] : k.sk);
    p(-w - 3, -w - 1, -4, 0, h - 4, h + 2);
    return [0, -6, h + 2];
  },
  // the palm under it with the fingers up its front and back (a magazine that sticks out sideways)
  cupY: (p, k, w, d, h) => {
    p(-5, 4, -d - 2, d + 1, -h - 4, -h - 1);
    for (const x of [-4, 0, 3]) p(x, x + 1, d, d + 2, -h - 3, h, x ? k.sk : NEXT[k.sk]);
    p(-3, 1, -d - 3, -d - 1, -h - 3, h);
    return [-4, -d - 2, -h - 3];
  },
  // closed round an upright rod: the palm on its left, fingers curled round the front, the thumb over the top
  pinch: (p, k, w, d, h) => {
    p(-w - 4, -w - 1, -d - 3, d, -6, 4);
    for (const z of [-6, -3, 0, 3]) p(-w - 2, w, d, d + 2, z, z + 1, z === -3 || z === 3 ? NEXT[k.sk] : k.sk);
    p(-w - 3, 0, -d - 2, 0, h, h + 2);
    return [-w - 3, -d - 4, -2];
  },
  // over the top of it: the palm flat on it, the fingers over one side and down it, the thumb over the other
  grab: (p, k, w, d, h) => {
    p(-5, 5, -6, 4, h, h + 3);
    for (const y of [-5, -2, 1, 4]) {
      const c = y === -2 || y === 4 ? NEXT[k.sk] : k.sk;
      p(5, w, y, y + 1, h, h + 2, c);
      p(w, w + 2, y, y + 1, h - 8, h + 1, c);
    }
    p(-w, -5, -6, -3, h, h + 2);
    p(-w - 2, -w, -6, -3, h - 6, h + 1);
    return [0, -7, h + 2];
  },
  // flat and open: fingers forward, the thumb out to the side
  open: (p, k) => {
    p(-6, 5, -6, 4, -3, 2);
    for (const x of [-6, -3, 0, 3]) p(x, x + 1, 5, 13 - (x === -6 ? 3 : 0), -2, 1, x === -3 || x === 3 ? NEXT[k.sk] : k.sk);
    p(6, 8, -3, 5, -2, 0);
    return [0, -7, -1];
  },
  // fingers over a ledge: the palm upright against its face, fingers hooked over the top, the thumb below
  hook: (p, k) => {
    p(-6, 5, -3, 0, -8, 4);
    for (const x of [-6, -3, 0, 3]) {
      const c = x === -3 || x === 3 ? NEXT[k.sk] : k.sk;
      p(x, x + 1, -1, 2, 4, 7, c);
      p(x, x + 1, 2, 7, 6, 8, c);
    }
    p(6, 8, -1, 2, -6, 1);
    for (const x of [-4, -1, 2]) p(x, x, -3, -3, -2, 4, NEXT[k.sk]);
    return [0, -3, -9];
  },
  // a fist: knuckles forward, the fingers curled under, the thumb across the front
  fist: (p, k) => {
    p(-8, 7, -6, 6, -6, 6);
    for (const x of [-8, -4, 0, 4]) p(x, x + 2, 6, 9, -1, 6); // the knuckles
    for (const x of [-5, -1, 3]) p(x, x, -4, 7, 6, 6, NEXT[k.sk]); // and the lines between the fingers
    p(-8, 2, 6, 10, -6, -2);
    return [0, -7, 0];
  },
};
// a hand of one shape: side 1 right, -1 left (mirrored). size: half sizes of what it holds [w, d, h], and how far the
// fingers reach up (cup). "rest": the hand as it sits on the gun (side and lh, the gun's forend)
function handShape(lk, side, shape, size = [3, 4, 4, 8], lh = 0) {
  const rest = shape === "rest",
    key = `${shape}:${side}:${lk.glove ?? lk.skin}:${rest ? lh : size.join()}`;
  if (HS.models.has(key)) return HS.models.get(key);
  if (rest) {
    // the very voxels gunArms puts on the gun, with the wrist at (24, 24, 24)
    const { w } = armRest(side, lh),
      m = handCached(key, 48, 60, 40, set =>
        armKit((x0, x1, y0, y1, z0, z1, c) => {
          const at = (v, i) => v - w[i] + 24;
          set(at(x0, 0), at(x1, 0), at(y0, 1), at(y1, 1), at(z0, 2), at(z1, 2), c);
        }, lk).rest(side, lh),
      );
    return Object.assign(m, { pivot: [24, 24, 24], hold: [0, 0, 0] });
  }
  let wrist;
  const m = handCached(key, 40, 40, 40, set => {
    // drawn as a left hand round (20, 20, 20); the right one is its mirror image
    const local = (x0, x1, y0, y1, z0, z1, c) => {
        const [a, b] = side < 0 ? [x0, x1] : [-1 - x1, -1 - x0];
        set(a + 20, b + 20, y0 + 20, y1 + 20, z0 + 20, z1 + 20, c);
      },
      k = armKit(local, lk);
    wrist = HAND_FORMS[shape](k.palm, k, ...size);
  });
  if (side > 0) wrist = [-wrist[0], wrist[1], wrist[2]];
  return Object.assign(m, { pivot: wrist.map(v => v + 20), hold: wrist.map(v => -v) });
}
// the things hands hold, apart from magazines: [size, how to build it, the hand's room round it (half sizes)]
const HELD = {
  // an injector: a needle below, a pale body with a glowing dose, a red cap to press
  stim: [
    [4, 4, 16],
    set => {
      set(1, 1, 1, 1, 0, 3, 13);
      set(0, 3, 0, 3, 4, 12, 12);
      set(0, 3, 0, 0, 6, 10, 21);
      set(1, 2, 1, 2, 13, 15, 18);
    },
  ],
  // a noise-maker: the grey canister with its red light
  decoys: [
    [7, 7, 11],
    set => {
      set(1, 5, 0, 6, 0, 10, 13);
      set(0, 6, 1, 5, 0, 10, 13);
      set(0, 6, 1, 5, 2, 2, 14);
      set(0, 6, 1, 5, 8, 8, 14);
      set(2, 4, 0, 0, 5, 6, 18);
    },
  ],
  // any other canister (the smoke bomb, 15f): dark, with an amber band
  can: [
    [7, 7, 11],
    set => {
      set(1, 5, 0, 6, 0, 10, 15);
      set(0, 6, 1, 5, 0, 10, 15);
      set(0, 6, 1, 5, 4, 6, 19);
    },
  ],
  // a turn of bandage round a forearm
  band: [
    [18, 4, 18],
    set => {
      for (let x = 0; x < 18; x++)
        for (let z = 0; z < 18; z++) {
          const r = Math.hypot(x - 8.5, z - 8.5);
          if (r > 5.6 && r <= 8) set(x, x, 0, 3, z, z, (x + z) % 5 ? 12 : 13);
        }
    },
  ],
  // the brown package, a forearm long (04-props `package`): cloth, one strap of pale cord, a red seal
  package: [
    [28, 42, 18],
    set => {
      set(0, 27, 0, 41, 0, 17, 3);
      for (const x of [0, 27]) for (const y of [0, 41]) set(x, x, y, y, 0, 17, -1);
      set(0, 27, 0, 41, 0, 3, 15);
      set(0, 27, 24, 28, 0, 17, 13);
      set(9, 17, 23, 29, 17, 17, 2);
    },
    null,
    0,
    3.6, // (its cloth is dark brown: drawn this much darker, as 04-props does)
  ],
  // the roll of bandage cloth
  roll: [
    [6, 5, 5],
    set => {
      set(0, 5, 0, 4, 1, 3, 12);
      set(0, 5, 1, 3, 0, 4, 12);
      set(0, 0, 2, 2, 2, 2, 13);
    },
  ],
};
// power cells banded in a stack of n: flat slabs between two lit plates (18r cellStack is the same stack out in the world, three of these
// voxels to one of its, its long side across: a quarter turn from how it lies in your hand)
const heldCells = n => [
  [17, 25, n * 3 + 4],
  set => {
    set(0, 16, 0, 24, 0, 1, 15);
    for (const x of [0, 14]) set(x, x + 2, 3, 21, 2, n * 3 + 1, 20);
    for (let i = 0; i < n; i++) {
      const z = 2 + i * 3;
      set(3, 13, 3, 21, z, z + 2, i & 1 ? 14 : 13);
      for (const y of [3, 21]) set(3, 13, y, y, z + 2, z + 2, 15); // the seam between two
    }
    set(0, 16, 11, 13, 0, n * 3 + 3, 15); // the band
  },
  [8, 12, (n * 3 + 4) >> 1],
  Math.PI / 2,
];
for (const n of [1, 2, 3, 5]) HELD["cells" + (n === 5 ? "" : n)] = heldCells(n);
// one of them as a model
function heldThing(name) {
  const [size, build] = HELD[name] || HELD.can,
    m = handCached("held:" + name, ...size, build);
  m.pivot = (HELD[name] || [])[5] || [size[0] / 2, size[1] / 2, size[2] / 2]; // (held in its middle, or where it says)
  m.dk = (HELD[name] || [])[4] || 0;
  return m;
}
// per gun model, what the hands need of it (made on first use, kept on it): the gun without its magazine and with your
// right arm only (one) or neither (bare, built when first wanted), and the magazine (the cell) as its own piece: c its
// middle (gun coordinates), pull the way it comes out [forward, right, up], shape the hand that takes it
function gunKitOfHands(g = GUNM) {
  if (g.hands) return g.hands;
  const own = !["grip", "none", "tube"].includes(g.mag), // its magazine is a part you can see
    box = own ? magVoxels(gunPart(g, "full").g, gunPart(g, "bare").g) : null;
  g.hands = {
    cell: box ? cutCell(gunPart(g, "full").g, gunPart(g, "bare").g, box, g.mag) : powerCell(g),
  };
  g.hands.cell.live = cellVariant(g.hands.cell, true);
  g.hands.cell.dead = cellVariant(g.hands.cell, false);
  return cutParts(g, g.hands); // the parts that move (13v)
}
// one build of the gun g, kept on it: "full" without arms, "bare" without arms and magazine, "one" with only the right arm
function gunPart(g, name) {
  const parts = (g.parts = g.parts || {});
  if (!parts[name]) {
    const [lk, supp, kind, glow, look] = g.args,
      arms = name === "one" ? { ...lk, oneArm: true } : null;
    parts[name] = Object.assign(gunModel(arms, supp, kind, glow, look, false, name !== "full"), { s: g.s });
  }
  return parts[name];
}
// make the gun's pieces ahead in spare time, one at a time, so the first reload doesn't stall
function warmHands(g) {
  g.handsWarm = true;
  if (!g.args) return;
  for (const n of ["bare", "one"]) warmLater(() => gunKitOfHands(g)[n], true); // (last: the bodies with their parts out)
  warmLater(() => gunKitOfHands(g), true);
  for (const n of ["one", "bare", "full"]) warmLater(() => gunPart(g, n), true); // (the last put in is made first)
}
// the box of the voxels that are only there with the magazine (lone specks of wear left out): [x0, x1, y0, y1, z0, z1]
function magVoxels(a, b) {
  const only = i => a[i] !== 255 && b[i] === 255,
    box = [99, -1, 999, -1, 99, -1];
  let n = 0;
  for (let i = 0; i < a.length; i++) {
    if (!only(i) || [1, -1, 60, -60, 8760, -8760].filter(o => only(i + o)).length < 3) continue;
    const at = [i % 60, ((i / 60) | 0) % 146, (i / 8760) | 0];
    at.forEach((v, j) => ((box[j * 2] = Math.min(box[j * 2], v)), (box[j * 2 + 1] = Math.max(box[j * 2 + 1], v))));
    n++;
  }
  return n > 20 ? box : null;
}
// the magazine cut out of the gun, as it looks on it
function cutCell(a, b, [x0, x1, y0, y1, z0, z1], type) {
  const size = [x1 - x0 + 1, y1 - y0 + 1, z1 - z0 + 1],
    plain = new Uint8Array(size[0] * size[1] * size[2]).fill(255),
    m = prop(...size, set => {
      for (let z = z0; z <= z1; z++)
        for (let y = y0; y <= y1; y++)
          for (let x = x0; x <= x1; x++) {
            const i = (z * 146 + y) * 60 + x;
            // the face that sits inside the gun shows fresh rounds: brass at the mouth, seen only when it is out
            const mouth = type === "side" || type === "belt" ? x === x0 : type === "pan" || type === "top" ? z === z0 : z === z1;
            if (b[i] === 255 && a[i] !== 255) set(x - x0, x - x0, y - y0, y - y0, z - z0, z - z0, mouth ? 4 : a[i]);
            if (b[i] === 255 && a[i] !== 255) plain[((z - z0) * size[1] + y - y0) * size[0] + x - x0] = a[i];
          }
    }),
    side = type === "side" || type === "belt",
    top = type === "pan" || type === "top";
  m.s = HVOX;
  m.pivot = [size[0] / 2, size[1] / 2, size[2] / 2];
  const half = size.map(v => Math.ceil(v / 2)),
    c = [x0 + size[0] / 2, y0 + size[1] / 2 - 9, z0 + size[2] / 2];
  const seated = prop(...size, (set, ell, out) => out.set(plain)); // as it sits in the gun, no rounds showing
  Object.assign(seated, { s: HVOX, pivot: m.pivot });
  return {
    m,
    seated,
    c,
    seen: true,
    pull: side ? [0, 1, 0] : top ? [0, 0, 1] : [0, 0, -1],
    shape: side ? "cupY" : top ? "cupT" : "cup",
    size: [half[0], Math.min(half[1], 7), half[2], Math.min(size[2], 8)],
  };
}
// a gun whose charge sits inside it (in the grip, a tube, a cylinder): the power cell you feed it, seen only in the hand
function powerCell(g) {
  const grip = g.mag === "grip",
    build = band =>
      Object.assign(
        prop(7, 10, 14, set => {
          if (grip) set(0, 6, 0, 9, 0, 1, 13); // its base plate, the only part that shows when it is seated
          for (let z = grip ? 2 : 0; z < 14; z++) {
            const k = Math.round((13 - z) * 0.35); // raked like the grip it slides into
            set(1, 5, 6 - k, 11 - k, z, z, z % 5 === 4 ? 14 : 15);
            if (band && z > 5 && z < 11) set(1, 5, 6 - k, 11 - k, z, z, 27); // the charge shows: a band of light
          }
        }),
        { s: HVOX, pivot: [3.5, 5, 7] },
      ),
    c = grip ? [30, g.gy, 5.6] : [30, g.gy + 24, 9];
  return { m: build(true), seated: build(false), c, seen: grip, pull: [0, 0, -1], shape: "cup", size: [4, 5, 7, grip ? 1 : 8] };
}

// ---- the actions, as data
// an arm's key: [t, place, off [f, r, u], turn [yaw, pitch, roll], hand shape, thing held]. Places: "rest" on the gun
// (the screen's edge when you have none), "grip" the same hold with the elbow kept low, "along" the magazine's seat moved
// k voxels out the way it comes ([k, x, y, z]), a point on the gun (RPOINTS, 13v), "arm" your right wrist (your thigh
// with no gun), "eye" a place in view. "cup" is whichever cupping shape the magazine wants; "cell" the magazine
const REST = [0, "rest"],
  GRIP_END = t => [t, "rest"];
// each action: gun [t, turn, off [f, r, u]] about pivot (gun coordinates), L and R the arms. curve: t is read through it
const HANDS = {
  // a stim: up with the injector, into the forearm, a press, and thrown away
  stim: {
    dur: 0.9,
    pivot: [40, 20, 8],
    elbow: { "-1": [10, -60, -105], 1: [10, 66, -80] },
    gun: [
      [0, [0, 0, 0], [0, 0, 0]],
      [0.3, [0.08, 0.05, -0.2], [0, 10, 9]],
      [0.68, [0.08, 0.05, -0.2], [0, 10, 9]],
      [1, [0, 0, 0], [0, 0, 0]],
    ],
    L: [
      REST,
      [0.14, "eye", [70, -36, -76], null, "pinch", "stim"],
      [0.26, "eye", [84, -30, -36], [0, 0, 0.3], "pinch", "stim"],
      [0.38, "arm", [0, -2, 14], [0, 0, 0.5], "pinch", "stim"],
      [0.47, "arm", [0, 0, 0], [0, 0, 0.5], "pinch", "stim"],
      [0.56, "arm", [0, 0, -3], [0, -0.1, 0.5], "pinch", "stim"],
      [0.66, "arm", [0, -6, 9], [0, 0, 0.3], "pinch", "stim"],
      [0.77, "eye", [80, -40, -40], [-0.4, 0.3, -0.6], "open"],
      GRIP_END(1),
    ],
    toss: [[0.74, "stim", "hand", [-30, -110, 40]]],
  },
  // a throw: the canister spawns at once, so a snap of a wind-up at the left, the hand opening as it shows, and through
  throw: {
    dur: 0.45,
    pivot: [30, 52, 14],
    gun: [
      [0, [0, 0, 0], [0, 0, 0]],
      [0.25, [0.12, -0.05, -0.2], [0, 6, -6]],
      [1, [0, 0, 0], [0, 0, 0]],
    ],
    L: [
      [0, "rest", null, null, "rest", "can"],
      [0.04, "eye", [68, -30, -19], [0.2, 0.4, 0], "pinch", "can"],
      [0.1, "eye", [70, -29, -17], [0.2, 0.5, 0], "pinch"],
      [0.2, "eye", [86, -18, -17], [0.2, 0.8, -0.2], "open"],
      [0.45, "eye", [92, -6, -32], [0.4, -0.3, 0.3], "open"],
      GRIP_END(1),
    ],
  },
  // over cover: the left hand plants on its top edge ("ledge") and pushes off
  vault: {
    elbow: { "-1": [30, -82, -62], 1: [10, 66, -80] },
    L: [
      REST,
      [0.2, "ledge", null, [0.35, 0, 0], "open"],
      [0.62, "ledge", [0, 0, -2], [0.35, 0, 0], "open"],
      [0.82, "ledge", [-22, -8, -28], [0.35, -0.5, 0], "open"],
      GRIP_END(1),
    ],
  },
  // hanging: both hands over the edge above
  hang: {
    L: [
      [0, "eye", [80, -55, -60], null, "hook"],
      [1, "eye", [85, -38, 24], [0.15, 0, 0], "hook"],
    ],
    R: [
      [0, "eye", [80, 55, -60], null, "hook"],
      [1, "eye", [85, 38, 24], [-0.15, 0, 0], "hook"],
    ],
  },
  // the gun butt: the gun swung round so its back end drives forward across the view (13b: the hit is at curve 1)
  butt: {
    curve: strikeCurve,
    pivot: [30, 64, 18],
    // the elbows side by side under it, so the forearms don't cross
    elbow: { "-1": [15, -5, -110], 1: [15, 40, -100] },
    gun: [
      [0, [0, 0, 0], [0, 0, 0]],
      [0.35, [0.7, 0.05, -0.1], [6, 6, 2]],
      [1, [1.55, 0.12, -0.3], [42, -20, 14]],
    ],
    L: [REST, [1, "grip"]],
    R: [REST, [1, "grip"]],
  },
  // the punch: your right fist from low right to the middle
  punch: {
    curve: strikeCurve,
    R: [
      [0, "eye", [62, 42, -68], [-0.4, 0.3, -0.4], "fist"],
      [1, "eye", [92, 7, -14], [-0.6, 0.1, -1], "fist"],
    ],
  },
  // a body on your shoulder, held by the legs; a body dragged, both hands low
  carry: { loop: true, L: [[0, "eye", [80, -44, -34], [0.2, 0.3, 0], "hook"]] },
  drag: {
    loop: true,
    L: [[0, "eye", [78, -46, -46], [0.2, -0.4, 0.3], "fist"]],
    R: [[0, "eye", [78, 46, -46], [-0.2, -0.4, -0.3], "fist"]],
  },
  // handing something over (13x): "there" is where it changes hands, at `touch`
  give: {
    dur: 1.3,
    touch: 0.54,
    lies: true,
    R: [
      [0, "eye", [58, 40, -112], [-0.3, -0.2, 0], "grab", "right"],
      [0.27, "eye", [78, 26, -46], [-0.25, 0, 0], "grab", "right"],
      [0.48, "there", [0, 0, 3], [-0.2, 0, 0], "grab", "right"],
      [0.54, "there", [0, 0, 0], [-0.2, 0, 0], "grab", "right"],
      [0.56, "there", [0, 0, 1], [-0.2, 0, 0], "grab"],
      [0.72, "there", [-14, 8, 10], [-0.2, 0.15, 0], "open"],
      [1, "eye", [58, 46, -112], [-0.2, 0, 0], "open"],
    ],
  },
  take: {
    dur: 1.95,
    touch: 0.38,
    lies: true,
    R: [
      [0, "eye", [58, 46, -112], [-0.2, 0, 0], "open"],
      [0.165, "eye", [76, 32, -44], [-0.2, 0.15, 0], "open"],
      [0.312, "there", [-8, 5, 9], [-0.2, 0.05, 0], "open"],
      [0.353, "there", [0, 0, 1], [-0.2, 0, 0], "grab"],
      [0.38, "there", [0, 0, 0], [-0.2, 0, 0], "grab", "right"],
      [0.443, "there", [0, 0, 4], [-0.2, 0, 0], "grab", "right"],
      [0.59, "eye", [80, 21, -31], [-0.3, 0.05, 0.12], "grab", "right"],
      [0.836, "eye", [78, 19, -29], [-0.45, 0.12, 0.45], "grab", "right"], // a look at what you got, the wrist turning
      [1, "eye", [58, 42, -114], [-0.3, -0.2, 0], "grab", "right"],
    ],
  },
  // your sidearm shown to someone (13x): turned on its side, muzzle to the left, across your open left palm, held there, and back
  show: {
    dur: 2.4,
    touch: 0.45,
    pivot: [30, 60, 14],
    elbow: { "-1": [90, -68, -130], 1: [10, 66, -80] },
    gun: [
      [0, ZERO3, ZERO3],
      [0.3, [-1.57, 0, 1.35], [85, -18, 20]],
      [0.37, [-1.57, 0, 1.35], [85, -18, 18]], // it settles into the palm
      [0.68, [-1.55, 0.02, 1.35], [85, -18, 18]],
      [1, ZERO3, ZERO3],
    ],
    L: [
      [0, "eye", [58, -46, -112], [0.2, 0, 0], "open"],
      [0.3, "eye", [160, 4, -24], [1.2, 0, 0], "open"], // (under the barrel of either sidearm you can have)
      [0.37, "eye", [160, 4, -25], [1.2, 0, 0], "open"],
      [0.68, "eye", [160, 4, -25], [1.2, 0, 0], "open"],
      [0.95, "eye", [58, -46, -112], [0.2, 0, 0], "open"],
      [1, "eye", [58, -46, -112], [0.2, 0, 0], "open"],
    ],
  },
  // an arm up high and a slow wave, to someone far off
  wave: {
    dur: 2.6,
    shade: -0.9, // (held up into the light)
    elbow: { "-1": [52, -74, -84], 1: [10, 66, -80] },
    L: [
      [0, "eye", [70, -56, -112], [0.2, 0.3, 0], "open"],
      [0.2, "eye", [104, -52, 20], [0.1, 1.35, 0.22], "open"],
      [0.32, "eye", [104, -34, 23], [0, 1.35, -0.32], "open"],
      [0.44, "eye", [104, -56, 20], [0.1, 1.35, 0.34], "open"],
      [0.56, "eye", [104, -34, 23], [0, 1.35, -0.32], "open"],
      [0.7, "eye", [104, -52, 18], [0.1, 1.35, 0.22], "open"],
      [1, "eye", [70, -56, -112], [0.2, 0.3, 0], "open"],
    ],
  },
  // flat on the deck, your arms out in front of you: each hand lies where HS.hold says, in the world (18zd)
  lie: {
    loop: true,
    shade: 0.5, // the light is ahead of you: the side of them you see is dark
    L: [[0, "deck", null, [0, 0.12, 0.1], "open"]],
    R: [[0, "deck", null, [0, 0.02, -0.1], "open"]],
  },
  // both hands round the rim of a wheel in front of you: each where HS.hold says, in the world (18ze)
  wheel: {
    loop: true,
    shade: -0.4,
    L: [[0, "deck", null, [0.12, 0.5, 0.35], "fist"]],
    R: [[0, "deck", null, [-0.12, 0.5, -0.35], "fist"]],
  },
  // holding on: one hand on a post, the other on a hand or flat on the floor, each where HS.hold says (18zh)
  grip: {
    loop: true,
    shade: -0.9,
    L: [[0, "deck", null, [0.1, 0.35, 0.3], "fist"]],
    R: [[0, "deck", null, [-0.1, 0.2, -0.25], "fist"]],
  },
  // a parcel carried in both hands in front of you, low (HS.hold, 18zh)
  parcel: {
    loop: true,
    L: [[0, "eye", [112, -26, -44], [0.35, 0.25, -0.5], "open"]],
    R: [[0, "eye", [110, 8, -40], [-0.3, 0.1, 0.3], "open", "package"]],
  },
  // sprinting with empty hands: the fists pump at the lower edges (the key's place swings in handsPose)
  run: {
    loop: true,
    L: [[0, "eye", [86, -48, -44], [0.25, 0.5, 0.2], "fist"]],
    R: [[0, "eye", [86, 48, -44], [-0.25, 0.5, -0.2], "fist"]],
  },
};
// the same move for the left hand alone, or for both (a thing in each)
for (const k of ["give", "take"]) {
  const A = HANDS[k],
    L = A.R.map(([t, at, [f, r, u], [w, p, o], shape, item]) => [t, at, [f, -r, u], [-w, p, -o], shape, item && "left"]);
  HANDS[k + "Left"] = { ...A, R: undefined, L };
  HANDS[k + "Two"] = { ...A, L };
}
// where each arm's elbow is kept in view (voxels [f, r, u]), when the gun doesn't set it
const ELBOW = { "-1": [10, -62, -80], 1: [10, 66, -80] };

// ---- what is on
// play a timed action (the stim, a throw). can: which canister
function handsPlay(name, can) {
  HS.timed = { name, t0: TIME, dur: HANDS[name].dur, can };
}
on("reset", () => Object.assign(HS, { name: null, blend: 1, last: null, down: 0, timed: null, hold: null }));
// the action the hands are in this frame and how far through it (HS.k), or null
function handsAction() {
  const t = HS.timed,
    busy = P.busy > 0; // bandaging (15i draws those hands itself)
  if (t && (TIME - t.t0 >= t.dur || TIME < t.t0)) HS.timed = null;
  const down = busy || (P.wall && P.wall.kind === "hang") ? 1 : 0;
  if (HS.down !== down) HS.down = clamp(HS.down + Math.sign(down - HS.down) * FDT * 6, 0, 1);
  if (busy) return null;
  if (HS.hold) return ((HS.k = 0), HS.hold.name);
  if (P.vault) return ((HS.k = P.vault.t / P.vault.T), "vault");
  if (P.wall && P.wall.kind === "hang") return ((HS.k = Math.min(1, P.wall.t / 0.2)), "hang");
  if (HS.timed) return ((HS.k = (TIME - HS.timed.t0) / HS.timed.dur), HS.timed.name);
  if (P.mel > 0) return ((HS.k = 1 - P.mel / 0.32), P.gun < 0.5 ? "punch" : "butt");
  if (P.rel > 0 && P.gun > 0 && S.armed)
    return ((HS.k = clamp(1 - P.rel / (P.relLen || relTime()), 0, 1)), "reload:" + reloadKind());
  if (cycling()) return ((HS.k = clamp(1 - P.cd / P.cycLen, 0, 1)), "cycle:" + cycleKind());
  if (P.drag) return ((HS.k = 0), P.carry ? "carry" : "drag");
  if (P.run && P.gun <= 0 && !S.armed && P.spd > 1) return ((HS.k = 0), "run");
  return null;
}
// nothing to do with your hands: the gun is drawn with its arms built in, as ever
const handsQuiet = name => !name && !HS.last && !HS.down && P.gun >= 1;

// ---- posing
// the arm's place, axes and elbow (view space) for one key. ctx: the gun (or null) and the frame's facts
function keyPose(key, side, ctx) {
  const [, place, off, turn, shape = "rest", what] = key,
    { gun, cell } = ctx,
    // "right", "left": the things handed over (13x), in that hand (one alone in your left: the first)
    item = what === "right" ? ctx.can[0] : what === "left" ? ctx.can[1] || ctx.can[0] : what,
    o = off || [0, 0, 0];
  let at = place;
  if ((at === "rest" || at === "grip") && !gun) return keyPose([0, "eye", [60, side * 45, -110], null, "fist"], side, ctx);
  // your right wrist, low by the bottom edge; with no gun in it, your thigh, further down
  if (at === "arm") {
    const to = gun ? [90, 19, -44] : [80, 16, -60];
    return keyPose([0, "eye", to.map((v, i) => v + o[i]), turn, shape, item], side, ctx);
  }
  const lk = ctx.lk,
    sh = shape === "cup" ? cell.shape : shape;
  let A, pos, elbow;
  if (VIEW_AT[at]) {
    const base = VIEW_AT[at](side),
      [yaw, pitch, roll] = turn || [0, 0, 0];
    A = turned(VIEW, [yaw + (base.yaw || 0), pitch, roll]);
    pos = [0, 1, 2].map(i => (base[i] + o[i]) * HVOX);
    elbow = (base.elbow || ctx.elbow[side]).map(v => v * HVOX);
  } else {
    const lh = gun.lh,
      rest = armRest(side, lh),
      // a gun point [x, y, z] in view space
      point = p => vAdd(gun.o, along(gun.A, [p[0], p[1] + 9, p[2]]));
    let g = rest.w,
      d = o;
    if (at === "along") {
      const [k, x = 0, y = 0, z = 0] = o;
      g = [cell.c[0] + cell.pull[1] * k + x, cell.c[1] + cell.pull[0] * k + y, cell.c[2] + cell.pull[2] * k + z];
      d = ZERO3;
    } else if (RPOINTS[at]) g = RPOINTS[at](gun);
    A = turned(gun.A, turn || [0, 0, 0]);
    pos = point([g[0] + d[1], g[1] + d[0], g[2] + d[2]]);
    elbow = at === "rest" ? point(rest.e) : ctx.elbow[side].map(v => v * HVOX);
  }
  // the hand, what it takes round, and the wrist its arm ends at
  const thing = item ? handThing(item, ctx) : null,
    cellish = item === "cell" || item === "live" || item === "dead",
    size =
      item && HELD[item] && HELD[item][2]
        ? HELD[item][2]
        : sh === cell.shape && (shape === "cup" || cellish)
          ? cell.size
          : shape === "pinch"
            ? item === "can"
              ? [4, 4, 6, 8]
              : [2, 2, 8, 8]
            : undefined,
    hand = handShape(lk, side, sh, size, gun ? gun.lh : 0);
  return {
    side,
    w: vSub(pos, along(A, hand.hold)),
    A,
    B: VIEW_AT[at] ? VIEW : gun.A,
    e: elbow,
    hand,
    item: thing,
  };
}
// the places in view a hand can go to, by name: a point in front of your eye (voxels) for the hand of that side
const VIEW_AT = { eye: () => ZERO3, ledge: () => ledgePoint(), there: side => therePoint(side), deck: side => deckPoint(side) };
// a place in the world as seen from your eye, in cells: [forward, right, up]. Your hands are drawn as if you looked straight ahead (handsOpen, the
// gun's place), so how far you look up or down is taken out of it
function viewPoint(x, y, z) {
  const dx = x - CX,
    dy = y - CY,
    f = dx * DX + dy * DY;
  return [f, dy * DX - dx * DY, z - CHt - (P.pitch * RS * f) / FV];
}
// where a hold of your body has the hand of that side (HS.hold): it lies there while you look round, its arm with it
function deckPoint(side) {
  const [x, y, z, way, ex, ey, ez] = HS.hold ? HS.hold.at(side) : HS.lay[side],
    vox = q => q.map(v => v / HVOX);
  HS.lay = { ...HS.lay, [side]: [x, y, z, way, ex, ey, ez] }; // (still there while the hands ease out of it)
  return Object.assign(vox(viewPoint(x, y, z)), { yaw: angDiff(P.a, way), elbow: vox(viewPoint(ex, ey, ez)) });
}
// the key pair round t in a table, and how far between them (eased)
function keysAt(keys, t, ease) {
  let i = 0;
  while (i < keys.length - 2 && t >= keys[i + 1][0]) i++;
  const a = keys[i],
    b = keys[i + 1] || a,
    u = b === a ? 0 : (t - a[0]) / (b[0] - a[0]);
  return [a, b, ease ? smooth01(u) : u];
}
// one arm at time t: the two keys round it, mixed. The wrist moves on a line, the shape changes half way, the thing held
// is the earlier key's
function handArm(keys, t, side, ctx, ease) {
  const [a, b, u] = keysAt(keys, t, ease),
    p = keyPose(a, side, ctx),
    q = a === b ? p : keyPose(b, side, ctx),
    late = u >= 0.5 ? q : p;
  return {
    side,
    w: vMix(p.w, q.w, u),
    A: mixAxes(p.A, q.A, u),
    B: mixAxes(p.B, q.B, u),
    e: vMix(p.e, q.e, u),
    hand: late.hand,
    item: u >= 1 ? q.item : p.item,
  };
}
// the gun's own extra turn and shift at time t
function gunPose(keys, t, ease) {
  if (!keys) return [ZERO3, ZERO3];
  const [a, b, u] = keysAt(keys, t, ease);
  return [vMix(a[1], b[1], u), vMix(a[2], b[2], u)];
}
// the drawn gun's frame in view space: o its grid's corner, A its axes per voxel. place: how drawViewmodel holds it
// (x, y, z, heading, tilt). hip: how far it is from drawn (1 away); turn, off: an action's own, about pivot
function gunFrame(place, hip, turn, off, pivot) {
  const { ax, ay, az, o } = voxAxes(GUNM, place.x, place.y, place.a, place.z, place.tilt),
    view = v => [v[0] * DX + v[1] * DY, -v[0] * DY + v[1] * DX, v[2]];
  let A = [view(ax), view(ay), view(az)],
    at = view([o[0] - CX, o[1] - CY, o[2] - CHt]);
  // swing the frame about a point of the gun (grid coordinates)
  const swing = (p, t) => {
    const B = turned(A, t);
    at = vAdd(at, vSub(along(A, p), along(B, p)));
    A = B;
  };
  if (hip) swing([40, 9, 4], [0.3 * hip, -0.75 * hip, 0]); // drawn and put away in an arc from the hip
  if (turn !== ZERO3) swing([pivot[0], pivot[1] + 9, pivot[2]], turn);
  return { o: vAdd(at, [off[0] * HVOX, (off[1] + 14 * hip) * HVOX, (off[2] - 50 * hip) * HVOX]), A };
}
// where the planting hand goes in a vault: on the cover's near top edge, passing under you as you go over (voxels)
function ledgePoint() {
  const v = P.vault,
    k = clamp(v.t / v.T, 0, 1),
    e = k * k * (3 - 2 * k),
    ahead = (v.a + 0.12 - e) * Math.hypot(v.x1 - v.x0, v.y1 - v.y0) + 0.2;
  return [clamp(ahead, 0.25, 0.36) * 300, -30, clamp(v.h - CHt, -0.11, -0.06) * 300];
}

// ---- drawing
// draw a model with its pivot at at (view space) and its axes A, in the light l
function drawHeld(m, at, A, l) {
  const [ax, ay, az] = A,
    p = m.pivot || [m.X / 2, m.Y / 2, m.Z / 2],
    o = vSub(at, along(A, p)),
    UL = m.used || usedOf(m),
    fx = W / 2 / Math.hypot(PX, PY),
    LX = m.X + 1,
    LY = m.Y + 1;
  for (let q = 0; q < UL.length; q++) {
    const i = UL[q],
      x = i % LX,
      r = (i / LX) | 0,
      y = r % LY,
      z = (r / LY) | 0,
      d = o[0] + ax[0] * x + ay[0] * y + az[0] * z,
      s = o[1] + ax[1] * x + ay[1] * y + az[1] * z,
      u = o[2] + ax[2] * x + ay[2] * y + az[2] * z;
    LWX[i] = d;
    LWY[i] = s;
    LWZ[i] = u;
    LIZ[i] = d < 0.05 ? -1 : 1 / d;
    LSX[i] = W / 2 + (s / d) * fx;
    LSY[i] = HZ - (u / d) * FV;
  }
  // the six ways a face can look, and the shade each gets (as drawVox shades them)
  const N = [],
    shades = [];
  for (const v of [ax, ay, az]) N.push(v, [-v[0], -v[1], -v[2]]);
  for (const n of N) {
    const len = Math.hypot(n[0], n[1], n[2]),
      up = n[2] / len;
    shades.push(up > 0.5 ? -0.3 : up < -0.5 ? 1.25 : 0.32 + ((n[0] * 0.55 + n[1] * 0.83) / len) * 0.62);
  }
  fillFaces(m.faces, N, shades, l + (m.dk || 0));
}
const QUAD = [
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
  [0, 0, 0],
];
// all four corners off the same side of the screen
const offView = ([a, b, c, d]) =>
  (a[1] > H && b[1] > H && c[1] > H && d[1] > H) ||
  (a[0] < 0 && b[0] < 0 && c[0] < 0 && d[0] < 0) ||
  (a[0] > W && b[0] > W && c[0] > W && d[0] > W) ||
  (a[1] < 0 && b[1] < 0 && c[1] < 0 && d[1] < 0);
// the faces of the model just projected (LSX...) that look at your eye
function fillFaces(f, N, shades, l) {
  for (let k = 0; k < f.length; k += 6) {
    const dir = f[k + 4],
      a = f[k],
      n = N[dir];
    if (n[0] * LWX[a] + n[1] * LWY[a] + n[2] * LWZ[a] >= 0) continue;
    let near = 1;
    for (let j = 0; j < 4; j++) {
      const v = f[k + j];
      QUAD[j][0] = LSX[v];
      QUAD[j][1] = LSY[v];
      near = Math.min(near, (QUAD[j][2] = LIZ[v]));
    }
    if (near < 0 || offView(QUAD)) continue;
    const c = f[k + 5] & 63;
    fillPoly(QUAD, c, c >= 16 && c < 32 ? 0.02 : l + shades[dir] + (f[k + 5] >> 6) * 0.2);
  }
}
// draw an arm: forearm from its elbow to its wrist, the hand, what it holds. lh: the gun's forend (0 with none)
function drawArm(arm, lk, lh, l) {
  const m = forearm(lk, arm.side, arm.side < 0 ? lh : 0);
  drawHeld(m, arm.w, swung(arm.B, m.dir, vSub(arm.w, arm.e)), l);
  drawHeld(arm.hand, arm.w, arm.A, l);
  if (arm.item) drawHeld(arm.item, vAdd(arm.w, along(arm.A, arm.hand.hold)), arm.lie ? turned(arm.A, [arm.lie, 0, 0]) : arm.A, l);
}
// the light your hands are in, with the muzzle flash, as your gun's (drawVox)
const handLight = (x, y, d) => Math.min(1, lightAt(x, y, d)) - MUZ * Math.max(0, 1 - d / 3) * 1.4;

// this frame's hands, and the gun with them. place: the gun as drawViewmodel holds it, or null when it is away. name: the
// action (handsAction). Returns the gun's frame (for the muzzle flash)
function handsDraw(place, name) {
  const act = name && HANDS[name],
    k = HS.k,
    step = FDT > 0 ? FDT : 1 / 60;
  // an action cut short or swapped for another (or ended early): ease from where the hands were, over a moment
  const len = act && (act.reload ? P.relLen || relTime() : act.cycle ? P.cycLen : act.dur || 0.35),
    jumped = name === HS.name && act && Math.abs(k - HS.k0) > 0.2 + (TIME - HS.t) / len;
  if (HS.gun !== GUNM) {
    if (HS.last) HS.last.parts = null; // another gun in your hands: nothing of the old one's parts carries over
    HS.gun = GUNM;
  }
  if (HS.last && (name !== HS.name || jumped)) ((HS.from = HS.last), (HS.blend = 0));
  else if (act && act.loop && name !== HS.name) ((HS.from = { turn: ZERO3, off: ZERO3 }), (HS.blend = 0));
  HS.blend = Math.min(1, HS.blend + Math.max(0, TIME - HS.t || step) / 0.18);
  HS.name = name;
  HS.k0 = k;
  HS.t = TIME;
  const t = act && act.curve ? act.curve(k) : k,
    ease = !(act && act.curve),
    aim = place ? 1 - smooth01(P.ads) : 1;
  let [turn, off] = act ? gunPose(act.gun, t, ease) : [ZERO3, ZERO3];
  if (act && act.reload) [turn, off] = weighed(turn, off, k, stat("heft", 0));
  if (aim < 1) ((turn = turn.map(v => v * aim)), (off = off.map(v => v * aim)));
  const u = smooth01(HS.blend),
    from = u < 1 ? HS.from : null;
  if (from) ((turn = vMix(from.turn, turn, u)), (off = vMix(from.off, off, u)));
  const lk = armLook(),
    hands = place ? gunKitOfHands() : null,
    g = 1 - P.gun,
    hip = place ? Math.max(1 - (1 + 2.2 * -g * g * g + 1.2 * g * g), smooth01(HS.down)) : 0; // a little settle at the end
  let gun = null;
  if (place && !GUNM.handsWarm) warmHands(GUNM);
  if (place) {
    gun = gunFrame(place, hip, turn, off, (act && act.pivot) || ZERO3);
    Object.assign(gun, { lh: GUNM.lh, r0: GUNM.r0, r1: GUNM.r1, gy: GUNM.gy, top: GUNM.top });
  }
  const ctx = {
      gun,
      lk,
      cell: hands ? hands.cell : NO_CELL,
      elbow: (act && act.elbow) || ELBOW,
      can: HS.timed && HS.timed.can,
    },
    arms = {};
  const lit = place ? handLight(place.x, place.y, place.d) : handLight(CX + DX * 0.3, CY + DY * 0.3, 0.3),
    l = act && act.shade ? Math.max(0, lit) + act.shade : lit,
    free = gun && (act || from), // the left arm moves by itself; else both stay built into the gun
    rightFree = (act && act.R) || (from && from.R); // and so does the right one
  const parts = gun && (act || from) ? partState(act, t, from && from.parts, u) : null;
  if (gun) {
    const mid = vAdd(gun.o, along(gun.A, [30, 73, 20]));
    GUNM.pivot = [30, 73, 20];
    if (!free) drawHeld(GUNM, mid, gun.A, l);
    else drawGunParts(hands, gun, act, t, parts, rightFree ? hands.bare : hands.one, l);
  }
  for (const [s, side] of [
    ["L", -1],
    ["R", 1],
  ]) {
    const keys = act && act[s];
    let arm = keys ? handArm(keys, t, side, ctx, ease) : gun && free && (side < 0 || rightFree) ? keyPose(REST, side, ctx) : null;
    if (arm && name === "run") pump(arm, side);
    if (arm && act && act.lies) arm.lie = thingLie(t);
    // easing from the last frame's pose (into a loop: from where the hand was, at rest)
    const was = from && (from[s] || (arm && keyPose(REST, side, ctx)));
    if (was) {
      const to = arm || keyPose(REST, side, ctx);
      arm = { ...to, w: vMix(was.w, to.w, u), A: mixAxes(was.A, to.A, u), B: mixAxes(was.B, to.B, u), e: vMix(was.e, to.e, u) };
    }
    arms[s] = arm;
    if (arm) drawArm(arm, lk, gun ? GUNM.lh : 0, l);
  }
  if (act) drawTosses(act, t, ctx, len, l);
  HS.last = act || from ? { turn, off, parts, L: arms.L, R: arms.R } : null;
  return gun;
}
const NO_CELL = { shape: "cup", size: [3, 4, 4, 8], c: [30, 68, 8], pull: [0, 0, -1] };
// where a cell's middle sits on the gun's grid
const seatOf = cell => [cell.c[0], cell.c[1] + 9, cell.c[2]];
// sprinting: each fist swings forward and up as the other goes back
function pump(arm, side) {
  const s = Math.sin(P.step * Math.PI) * side,
    d = [s * 0.045, 0, s * 0.045];
  arm.w = vAdd(arm.w, d);
}
// ---- hands drawn on their own, over the view (15i's bandaging): between handsOpen and handsShut
// level the view and clear the depth, so what follows is drawn over everything; returns the horizon to put back
function handsOpen() {
  const hz = HZ;
  HZ -= (P.pitch * RS) | 0;
  ZBUF.fill(0);
  rasterBox();
  return hz;
}
// what is held in front of the view (drawn after the room) is finished as itself: no floor reflections over it, and the room's
// lamplight (18r washLight) by its own shades, not by those of what is behind it, which would show through
function heldOver() {
  if (!(GLOSS > 0) && !POST.wash) return;
  for (let y = Math.max(0, FB_BOX[1]); y <= FB_BOX[3]; y++)
    for (let x = FB_BOX[0], i = y * W + x; x <= FB_BOX[2]; x++, i++) if (ZBUF[i] > 0) ((REFA[i] = 0), (WASHFB[i] = FB[i]));
}
// done, and the horizon back
function handsShut(hz) {
  heldOver();
  HZ = hz;
}

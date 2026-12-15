// ===== breaking things: props that come apart voxel by voxel, lamps, and pillars that blow =====
// Every prop made of voxels can be broken, each as hard as the BREAK table says. Each round that hits one carves a hole out of its voxels where it hit
// (the bits fly off as chips, the edge of the hole is scorched darker), and once its health is gone it falls apart:
// its voxels are split into irregular chunks that tumble, bounce and come to rest on the deck. Cover you hide behind
// wears away, and so does the guards' cover. Guard bolts and blasts break props too.
// The level's pillars (the solid cells in `pillars`, content/levels/) are machinery under pressure. Each round chips
// it; hurt by half it leaks sparks; at zero it vents for a moment (sparks pouring off it, a red glow blinking faster,
// a hiss) and then blows: the whole pillar is torn into big chunks of its own plating that fly across the room, the
// blast hurts anyone near (you, guards, the market's people), breaks props and lamps close by and sets off other
// pillars, and the wreck burns and smokes for a while. Where it stood is open floor. Guards use them too: a guard
// fighting you who sees a pillar right beside you, with none of its own people near it, shoots the pillar instead
// of you. Lamps break when shot (13d). Everything comes back when the room is reset.
// how hard each voxel object is: hp (a rifle round does about 34; a magazine is about 24 rounds), and its stuff: wood
// and crates splinter, take big holes and go quickly; metal sparks, takes smaller holes and lasts much longer (a
// console or a vending machine takes about a magazine, the generator two); armour (heavy cover) barely dents and takes
// about two whole magazines; the pillars (PILLAR.hp) take more than that. Every prop made of voxels is here, wall fittings included
const BREAK = {
  crate: { hp: 70, mat: "wood" },
  stack: { hp: 220, mat: "wood" },
  bench: { hp: 120, mat: "wood" },
  table: { hp: 150, mat: "wood" },
  planter: { hp: 140, mat: "wood" },
  seat: { hp: 100, mat: "wood" },
  lectern: { hp: 140, mat: "wood" },
  bunk: { hp: 240, mat: "wood" },
  spool: { hp: 280, mat: "wood" },
  crateM: { hp: 400, mat: "metal" },
  barrel: { hp: 250, mat: "metal" },
  shelf: { hp: 300, mat: "metal" },
  counter: { hp: 500, mat: "metal" },
  cart: { hp: 350, mat: "metal" },
  brazier: { hp: 250, mat: "metal" },
  lockers: { hp: 600, mat: "metal" },
  vending: { hp: 800, mat: "metal" },
  console: { hp: 900, mat: "metal" },
  pipes: { hp: 400, mat: "metal" },
  medpod: { hp: 700, mat: "metal" },
  tanks: { hp: 900, mat: "metal" },
  gvat: { hp: 800, mat: "metal" },
  generator: { hp: 1400, mat: "metal" },
  tram: { hp: 3000, mat: "armour" },
  pilaster: { hp: 900, mat: "metal" },
  pipes2: { hp: 400, mat: "metal" },
  duct: { hp: 300, mat: "metal" },
  acunit: { hp: 500, mat: "metal" },
  jbox: { hp: 200, mat: "metal" },
  barrier: { hp: 1500, mat: "armour" },
};
// anything made of voxels not in the table
const BREAK_ANY = { hp: 450, mat: "metal" };
const hardness = p => BREAK[p.m] || BREAK_ANY;
// each stuff: how big a hole a round makes (times the usual), the sound of a hit, the chips' colours stay the prop's own
const MATS = {
  wood: { hole: 1, snd: "splinter" },
  metal: { hole: 0.75, snd: "ric" },
  armour: { hole: 0.55, snd: "ric" },
};
// heavy cover: a waist-high armoured block, thick plate on a frame, bolted, hazard paint on its top edge. Takes about
// two magazines to break, so it's cover you can trust for a while
PROP_M.barrier = model(
  56,
  22,
  34,
  k => {
    k.bev(0, 55, 0, 21, 0, 33, 14, 2);
    for (const y of [0, 21]) {
      for (let x = 3; x < 53; x += 13) k.box(x, x + 11, y, y, 3, 28, 13); // plates on both faces
      for (let x = 2; x < 55; x += 13) for (const z of [5, 26]) k.box(x, x, y, y, z, z, 12); // bolts
    }
    for (const [y0, y1] of [
      [0, 2],
      [19, 21],
    ])
      k.paint(0, 55, y0, y1, 29, 33, stripes(4, 0)); // hazard paint along both top edges
    k.box(2, 53, 1, 20, 0, 1, 0); // the foot in shadow
  },
  64,
);
// a pillar: its health; once broken, the fuse (short when another blast sets it off); inner and outer reach of the
// blast; damage to you, to guards and people, to props further off (props closer than r1 are torn apart, bar armour,
// which loses `armour` of its strength); how far it breaks lamps, how far it's heard, how long it burns
const PILLAR = {
  hp: 1800,
  fuse: 0.9,
  chain: 0.25,
  r1: 2.1,
  r2: 4,
  you1: 70,
  you2: 24,
  foe1: 150,
  foe2: 55,
  props: 600,
  armour: 0.6,
  lamps: 1.2,
  heard: 16,
  burn: 9,
  res: 24,
  bits: 56, // the most pieces it breaks into: enough that none is big enough to look like the pillar still standing
};
let PILLARS = []; // this room's pillars: { x, y (cell), hp, armed, by, burn }
// pieces: how many at most lie about the room, and how many chips a hit throws off
const DEBRIS = [];
const CHUNKS = { max: 160, chips: 10, g: 9 };
// one hit on a prop: chips and a hole where it hit, and it breaks once its health is gone. by: "you", or the guard
// whose bolt or charge it was. False if the prop can't be broken
function hitProp(p, x, y, z, dx, dy, dmg, by) {
  const B = hardness(p);
  if (!p.mm.grid) return false;
  if (p.hp == null) p.hp = B.hp;
  p.dmg = true;
  p.hp -= dmg;
  const M = MATS[B.mat] || MATS.wood;
  carve(p, x, y, z, dx, dy, Math.min(4.5, 1.6 + dmg / 22) * M.hole);
  // it wears in stages: each quarter of its health gone tears a few more gouges round where it's being hit
  const stage = Math.floor((1 - Math.max(0, p.hp) / B.hp) * 4);
  for (; (p.wear || 0) < stage && p.hp > 0; p.wear = (p.wear || 0) + 1)
    for (let i = 0; i < 3; i++)
      carve(
        p,
        x + (Math.random() - 0.5) * 0.3,
        y + (Math.random() - 0.5) * 0.3,
        clamp(z + (Math.random() - 0.5) * 0.3, 0.02, p.h - 0.02),
        dx,
        dy,
        3,
      );
  if (p.hp > 0) return (impactAt(hardness(p).mat, x, y, 1), true); // the hit as its stuff sounds, where it is (02b)
  shatter(p, x, y, z, dx * 2.2, dy * 2.2, by);
  return true;
}
// the prop's own copy of its voxels (props of one kind share a model until one gets hit)
function ownGrid(p) {
  if (!p.g) {
    const G = p.mm.grid;
    p.G = G;
    p.g = G.g.slice();
  }
  return p.G;
}
// where a prop's voxel grid sits: its corner and two flat axes, one voxel long each
function propAxes(p) {
  const G = ownGrid(p),
    s = G.s,
    ax = [-Math.sin(p.fa) * s, Math.cos(p.fa) * s],
    ay = [ax[1], -ax[0]];
  return { G, s, ax, ay, o: [p.x - (ax[0] * G.X) / 2 - (ay[0] * G.Y) / 2, p.y - (ax[1] * G.X) / 2 - (ay[1] * G.Y) / 2] };
}
// a world point in a prop's voxel grid
function toGrid(A, x, y, z) {
  const rx = x - A.o[0],
    ry = y - A.o[1],
    s2 = A.s * A.s;
  return [(rx * A.ax[0] + ry * A.ax[1]) / s2, (rx * A.ay[0] + ry * A.ay[1]) / s2, z / A.s];
}
// and a grid point back in the world
function gridToWorld(A, gx, gy, gz) {
  return [A.o[0] + A.ax[0] * gx + A.ay[0] * gy, A.o[1] + A.ax[1] * gx + A.ay[1] * gy, gz * A.s];
}
// cut a hole of radius r (voxels) where a round went in: follow it in to the first voxel, take out a ball there,
// throw the voxels out as chips and scorch the rim
function carve(p, x, y, z, dx, dy, r) {
  const A = propAxes(p),
    { G } = A,
    g = p.g;
  const at = (i, j, k) => (i < 0 || j < 0 || k < 0 || i >= G.X || j >= G.Y || k >= G.Z ? 255 : g[(k * G.Y + j) * G.X + i]);
  let [gx, gy, gz] = toGrid(A, x - dx * 0.1, y - dy * 0.1, z);
  const [sx, sy] = toGrid(A, x + dx * 0.9, y + dy * 0.9, z),
    n = Math.hypot(sx - gx, sy - gy) || 1,
    ux = (sx - gx) / n,
    uy = (sy - gy) / n;
  let found = false;
  for (let t = 0; t < 1.5 * Math.max(G.X, G.Y) && !found; t += 0.5) {
    if (at(gx | 0, gy | 0, gz | 0) !== 255) found = true;
    else {
      gx += ux * 0.5;
      gy += uy * 0.5;
    }
  }
  if (!found) return;
  const R = r + 1.6,
    chips = [];
  for (let k = Math.max(0, (gz - R) | 0); k <= Math.min(G.Z - 1, gz + R); k++)
    for (let j = Math.max(0, (gy - R) | 0); j <= Math.min(G.Y - 1, gy + R); j++)
      for (let i = Math.max(0, (gx - R) | 0); i <= Math.min(G.X - 1, gx + R); i++) {
        const q = (k * G.Y + j) * G.X + i,
          c = g[q];
        if (c === 255) continue;
        const d = Math.hypot(i + 0.5 - gx, j + 0.5 - gy, k + 0.5 - gz) + (hsh(i, j + k * 7, 9) - 0.5) * 1.4;
        if (d < r) {
          g[q] = 255;
          if (chips.length < CHUNKS.chips && Math.random() < 0.5) chips.push([i, j, k, c & 15]);
        } else if (d < R) g[q] = c >= 16 ? c - 16 : NEXT[c]; // a scorched, splintered rim; a lit panel goes dark
      }
  for (const [i, j, k, c] of chips) {
    const [wx, wy, wz] = gridToWorld(A, i + 0.5, j + 0.5, k + 0.5),
      a = Math.atan2(-dy, -dx) + (Math.random() - 0.5) * 2.2,
      v = 0.6 + Math.random() * 1.8;
    fxEmit(chipKind(c), wx, wy, wz, Math.cos(a) * v, Math.sin(a) * v, Math.random() * 2.2, 0.5 + Math.random() * 0.6);
  }
  p.stale = true; // its model is rebuilt from the carved grid on the next tick
}
// build a model again from a prop's carved grid
function remodel(p) {
  const G = p.G;
  p.mm = Object.assign(vmodel(p.g, G.X, G.Y, G.Z, G.s, null, G.up), { grid: G });
  p.stale = false;
  p.remT = TIME + 0.1;
}
// throw a voxel thing apart: split what's left of its voxels round some random points (so the breaks are uneven),
// each part its own small model flung out from (x, y, z) with a push (vx, vy). p: anything with a place, a facing, a
// height and a model with a grid ({ x, y, fa, h, mm }): a prop, or a body (15g). n: how many pieces at most, up: how
// hard they're thrown up and out (a blowing pillar throws harder), per: voxels to a piece
function scatter(p, x, y, z, vx, vy, n = 10, up = 1, per = 1500) {
  const A = propAxes(p),
    { G } = A,
    g = p.g;
  let solid = 0;
  for (let q = 0; q < g.length; q++) if (g[q] !== 255) solid++;
  const K = clamp(Math.round(solid / per), 4, n),
    seeds = [];
  const [hx, hy, hz] = toGrid(A, x, y, z);
  for (let i = 0; i < K; i++) {
    // half the seeds bunch up near the hit: small bits there, big slabs further off
    const near = i < K / 2,
      sx = near ? hx + (Math.random() - 0.5) * G.X * 0.6 : Math.random() * G.X,
      sy = near ? hy + (Math.random() - 0.5) * G.Y * 0.6 : Math.random() * G.Y,
      sz = near ? hz + (Math.random() - 0.5) * G.Z * 0.6 : Math.random() * G.Z;
    seeds.push([clamp(sx, 0, G.X), clamp(sy, 0, G.Y), clamp(sz, 0, G.Z), [1e9, 1e9, 1e9, -1, -1, -1], 0]);
  }
  const own = new Uint8Array(g.length);
  for (let k = 0; k < G.Z; k++)
    for (let j = 0; j < G.Y; j++)
      for (let i = 0; i < G.X; i++) {
        const q = (k * G.Y + j) * G.X + i;
        if (g[q] === 255) continue;
        let best = 0,
          bd = 1e9;
        for (let s = 0; s < K; s++) {
          const S2 = seeds[s],
            d = (i - S2[0]) ** 2 + (j - S2[1]) ** 2 + (k - S2[2]) ** 2;
          if (d < bd) {
            bd = d;
            best = s;
          }
        }
        own[q] = best;
        const b = seeds[best][3];
        if (i < b[0]) b[0] = i;
        if (j < b[1]) b[1] = j;
        if (k < b[2]) b[2] = k;
        if (i > b[3]) b[3] = i;
        if (j > b[4]) b[4] = j;
        if (k > b[5]) b[5] = k;
        seeds[best][4]++;
      }
  const [cx, cy] = toGrid(A, p.x, p.y, 0);
  seeds.forEach((S2, s) => {
    const b = S2[3],
      n = S2[4];
    if (n < 12) return; // crumbs: the chips and dust cover them
    const X = b[3] - b[0] + 1,
      Y = b[4] - b[1] + 1,
      Z = b[5] - b[2] + 1,
      sub = new Uint8Array(X * Y * Z).fill(255);
    for (let k = 0; k < Z; k++)
      for (let j = 0; j < Y; j++)
        for (let i = 0; i < X; i++) {
          const q = ((k + b[2]) * G.Y + j + b[1]) * G.X + i + b[0];
          if (own[q] === s && g[q] !== 255) sub[(k * Y + j) * X + i] = g[q] >= 16 && Math.random() < 0.5 ? g[q] - 16 : g[q];
        }
    const mx = b[0] + X / 2,
      my = b[1] + Y / 2,
      [wx, wy, wz] = gridToWorld(A, mx, my, b[2]),
      // flung out from the middle of the prop and from the hit, more from low down than high up
      ox = wx - p.x,
      oy = wy - p.y,
      ol = Math.hypot(ox, oy) || 1,
      k2 = (1.1 + Math.random() * 1.4) * up;
    DEBRIS.push({
      m: vmodel(sub, X, Y, Z, G.s, null, false),
      x: wx,
      y: wy,
      z: wz,
      fa: p.fa,
      vx: (ox / ol) * k2 + vx * (0.4 + Math.random() * 0.6),
      vy: (oy / ol) * k2 + vy * (0.4 + Math.random() * 0.6),
      vz: (0.6 + Math.random() * 2.2) * up,
      w: (Math.random() - 0.5) * 9, // turning, radians a second
      tw: [0, 0],
      tv: [(Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7], // tumbling
      rest: false,
      r: (Math.max(X, Y) * G.s) / 2,
    });
  });
  if (DEBRIS.length > CHUNKS.max) DEBRIS.splice(0, DEBRIS.length - CHUNKS.max);
  for (let i = 0; i < 14; i++) burst(p.x, p.y, Math.random() * p.h, 1, [p.g[(Math.random() * p.g.length) | 0] & 15 || 13]);
  sfx("crunch", 1.1, { pos: [p.x, p.y] });
}
// a prop falls apart (scatter), and is gone: the way is clear, the light is baked again, and it draws a look
function shatter(p, x, y, z, vx, vy, by, n, up, per) {
  scatter(p, x, y, z, vx, vy, n, up, per);
  p.gone = true;
  p.armed = 0;
  navPatch(p.x - p.hx - 0.5, p.y - p.hy - 0.5, p.x + p.hx + 0.5, p.y + p.hy + 0.5);
  RELIGHT.t = 0.05;
  heardThing(p.x, p.y, 4, by && by !== "you" ? by : null); // things falling apart draw a look
  emit("broke", { prop: p, by });
}
// the room's light is baked again once after things break (the shadow under a prop goes with it)
const RELIGHT = { t: 0 };
// the pillar at a point (inside its cell), if any
function pillarAt(x, y) {
  const cx = x | 0,
    cy = y | 0;
  return PILLARS.find(q => q.x === cx && q.y === cy && q.hp > -1e9) || null;
}
// a round or bolt into a pillar at (x, y), height z, flying along (dx, dy): it takes the damage and a scar where it
// struck, and starts to vent at zero
function hitPillar(x, y, dmg, by, z, dx, dy) {
  const q = pillarAt(x, y);
  if (!q) return false;
  q.hp -= dmg;
  if (dx || dy) pillarScar(q, x, y, z, dx, dy);
  if (q.hp <= 0) armPillar(q, by, PILLAR.fuse);
  return true;
}
// where a round went into a pillar: the face it came through (traced back from the point just inside), the texel there
// as the walls draw it (13-world drawWalls), and the spot in the world. A round near an earlier one deepens that mark
function pillarScar(q, x, y, z, dx, dy) {
  const fx = x - q.x,
    fy = y - q.y,
    bx = dx ? (dx > 0 ? fx / dx : (fx - 1) / dx) : 1e9, // how far back to the face it crossed in x, and in y
    by = dy ? (dy > 0 ? fy / dy : (fy - 1) / dy) : 1e9,
    xs = bx < by, // came through an x face (side 0 in the walls)
    b = Math.min(bx, by),
    ex = x - dx * b, // the spot on the face
    ey = y - dy * b,
    along = xs ? ey - q.y : ex - q.x,
    face = (xs ? 0 : 2) + ((xs ? dx : dy) > 0 ? 1 : 0),
    flip = face === 1 || face === 2,
    zf = clamp(z ?? 0.4 + Math.random() * 0.8, 0, 99),
    f = zf | 0,
    a = (clamp(along, 0, 0.999) * 64) | 0,
    u = flip ? 63 - a : a,
    v = Math.min(63, ((1 - (zf - f)) * 64) | 0);
  const wr = (WEAR[q.y * MW + q.x] ||= { marks: [], ver: 0, hot: false });
  wr.ver++;
  const m = wr.marks.find(m => m.face === face && m.f === f && Math.hypot(m.u - u, m.v - v) < SCAR.join);
  if (m) return void m.n++;
  const nx = xs ? -Math.sign(dx) : 0,
    ny = xs ? 0 : -Math.sign(dy);
  wr.marks.push({ face, f, u, v, n: 1, seed: (Math.random() * 1e6) | 0, x: ex + nx * 0.04, y: ey + ny * 0.04, z: zf, nx, ny });
  if (wr.marks.length > SCAR.max) wr.marks.shift();
}
// set a pillar going: sparks and a hiss, the red glow blinking faster, then the blast
function armPillar(q, by, fuse) {
  if (q.armed > 0) return void (q.armed = Math.min(q.armed, fuse));
  if (q.hp <= -1e9) return;
  q.armed = fuse;
  q.by = by;
  q.hp = 0;
  sfx("vent", 1.1, { pos: [q.x + 0.5, q.y + 0.5] });
  if (fuse > 0.5)
    for (const e of ENEMIES)
      if (!e.dead && Math.hypot(e.x - q.x - 0.5, e.y - q.y - 0.5) < PILLAR.r2 + 1) bark(e, "Pillar's going! Move!", 1);
}
// once a frame: rebuild carved models, tick the pillars (fuses, leaks, the burning wrecks), move the pieces
function breakTick(dt) {
  for (const p of PROPS) if (!p.gone && p.stale && TIME >= (p.remT || 0)) remodel(p); // at most ten rebuilds a second
  for (const q of PILLARS) {
    const wr = WEAR[q.y * MW + q.x];
    if (wr && wr.hot !== q.armed > 0) [wr.hot, wr.ver] = [q.armed > 0, wr.ver + 1]; // the works glow hot while it vents
    if (q.armed > 0) {
      for (let i = 0; i < 3; i++) if (Math.random() < dt * 30) ventSpark(q, 1.6);
      if ((q.armed -= dt) <= 0) pillarBlast(q);
    } else if (q.burn > 0) {
      q.burn -= dt;
      if (Math.random() < dt * 14) wreckSmoke(q);
      if (q.fire) q.fire.lv = q.burn > 0 ? (q.burn / PILLAR.burn) * (0.75 + Math.random() * 0.25) : 0; // flickering firelight
    } else if (q.hp > 0) pillarLeak(q, dt); // a hurt pillar leaks steam from its scars
  }
  if (RELIGHT.t > 0 && (RELIGHT.t -= dt) <= 0) {
    bakeLight();
    LM[0] = -9;
  }
  debrisTick(dt);
}
// scars on pillars: rounds within `join` texels of a mark deepen it; at most `max` marks a pillar. A mark that's taken
// `wisp` rounds leaks a thin hissing jet of steam (05c-fx), `jet` rounds (torn through, 04-wallwear WORN.hole) blows hard
// with sparks. rate: puffs a second (wisp, jet), spark: sparks a second from a torn mark
const SCAR = { join: 7, max: 40, wisp: 3, jet: 4, rate: [5, 22], spark: 2 };
// one frame of steam out of a pillar's scars: the deeper the mark, the harder it blows
function pillarLeak(q, dt) {
  const wr = WEAR[q.y * MW + q.x];
  if (!wr) return;
  for (const m of wr.marks) {
    if (m.n < SCAR.wisp) continue;
    const jet = m.n >= SCAR.jet,
      pulse = 0.75 + 0.25 * Math.sin(TIME * 7 + m.seed); // a leak sputters
    fxJet((m.leak ||= {}), "steam", [m.x, m.y, m.z], norm3([m.nx, m.ny, 0.12]), [0, 0, 0], dt, {
      rate: SCAR.rate[jet ? 1 : 0] * Math.min(m.n / SCAR.jet, 2) * pulse,
      speed: jet ? 1.6 : 0.6,
      spread: 0.25,
      life: jet ? 1.2 : 0.7,
      size: jet ? 1 : 0.5,
    });
    if (jet && Math.random() < dt * SCAR.spark)
      fxBurst("spark", m.x, m.y, m.z, 2 + ((Math.random() * 3) | 0), 2.5, 0.5, { dir: [m.nx, m.ny, 0.6], spread: 0.6 });
  }
}
// a spark off a pillar's face (and now and then a puff of gas), k: how hard
function ventSpark(q, k) {
  const a = Math.random() * 6.283,
    z = 0.2 + Math.random() * 1.1,
    x = q.x + 0.5 + Math.cos(a) * 0.55,
    y = q.y + 0.5 + Math.sin(a) * 0.55;
  fxEmit("spark", x, y, z, Math.cos(a) * 2 * k, Math.sin(a) * 2 * k, 1 + Math.random() * 2, 0.4 + Math.random() * 0.5);
  if (Math.random() < 0.35) fxEmit("steam", x, y, z, Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0.3, 1, 1.3);
}
// smoke rising off a burned-out pillar, and embers
function wreckSmoke(q) {
  const x = q.x + 0.2 + Math.random() * 0.6,
    y = q.y + 0.2 + Math.random() * 0.6;
  fxEmit("smoke", x, y, 0.05, (Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.3, 0.3 + Math.random() * 0.3, 2.4);
  if (Math.random() < 0.4)
    fxEmit("ember", x, y, 0.05, (Math.random() - 0.5) * 0.4, (Math.random() - 0.5) * 0.4, 0.6 + Math.random(), 1.2);
}
// the pillar as voxels, for blowing apart: plating coloured from its own wall textures (the same panels you saw on it,
// darker on the seams), a dark core inside. Grid x runs along world y and grid y along world x (drawVox at facing 0)
function pillarModel(q) {
  const N = PILLAR.res,
    Z = Math.ceil((CUR.ceil || 1) * N),
    g = new Uint8Array(N * N * Z).fill(255);
  for (let k = 0; k < Z; k++) {
    const zf = k / N,
      f = zf | 0,
      v = ((1 - (zf - f)) * 64) & 63;
    for (let i = 0; i < N; i++)
      for (let j = 0; j < N; j++) {
        // which face this voxel is on: west / east (x), north / south (y), or inside
        const face = j === 0 ? [0, 1] : j === N - 1 ? [0, -1] : i === 0 ? [1, 1] : i === N - 1 ? [1, -1] : null;
        let c = 15;
        if (face) {
          const tex = wallTex(q.x, q.y, face[0], f > 0 ? -face[1] : face[1]),
            u = (((face[0] === 0 ? i : j) / N) * 64) | 0,
            t = v * 64 + u;
          c = tex.c[t] === 255 ? 0 : tex.c[t] & 15;
          if (tex.s[t] < -6) c = NEXT[c];
        } else if (j > 1 && j < N - 2 && i > 1 && i < N - 2 && (i + j + k) % 5) c = 0;
        g[(k * N + i) * N + j] = c;
      }
  }
  return {
    x: q.x + 0.5,
    y: q.y + 0.5,
    fa: 0,
    h: CUR.ceil || 1,
    hx: 0.5,
    hy: 0.5,
    mm: { grid: { g, X: N, Y: N, Z, s: 1 / N, up: false } },
  };
}
// a pillar blows: the cell opens up, a big flash and shake, the damage round it, other props, pillars and lamps, then
// its plating flies apart and the wreck burns
function pillarBlast(q) {
  const by = q.by,
    x = q.x + 0.5,
    y = q.y + 0.5,
    d = Math.hypot(P.x - x, P.y - y);
  q.armed = 0;
  q.hp = -1e9; // gone for good (until the room resets)
  q.burn = PILLAR.burn;
  const ghost = pillarModel(q); // before the cell opens: its faces need the walls' textures
  MAP[q.y][q.x] = ".";
  delete WEAR[q.y * MW + q.x];
  CUR.dress = null; // the walls round it lose their pipes on that side: dress the room again
  DECALS = DECALS.filter(c => (c.x | 0) !== q.x || (c.y | 0) !== q.y);
  for (let i = 0; i < 60; i++) fxBurst("spark", x, y, Math.random() * 1.2, 1, 6, 0.8, { dir: [0, 0, 0.4], spread: 1.4 });
  for (let i = 0; i < 26; i++) fxBurst("smoke", x, y, Math.random() * 1.2, 1, 1.6, 2.2, { size: 1.4 });
  fxEmit("flash", x, y, 0.7, 0, 0, 0, 0.12, 6);
  DLIGHTS.push({ k: "flash", x, y, r: 7, i: 3.5, lv: 1.3, c: [255, 170, 90] });
  q.fire = { k: "fire", x, y, r: 3.6, i: 1.8, lv: 1, c: [255, 130, 50] };
  DLIGHTS.push(q.fire);
  snd("boom");
  sfx("blast", clamp(1.5 - d / 14, 0.4, 1));
  P.shake = Math.max(P.shake, clamp(0.9 - d * 0.07, 0.15, 0.9));
  rumble(600, 1, 1);
  if (d < 6) hitStop(0.07);
  const fall = (o, d2, hurt) => {
    if (d2 >= PILLAR.r2 || !los(x, y, o.x, o.y)) return;
    hurt(d2 < PILLAR.r1, (o.x - x) / (d2 || 1), (o.y - y) / (d2 || 1));
  };
  fall(P, d, (close, dx, dy) => {
    let dmg = close ? PILLAR.you1 : PILLAR.you2;
    if (P.cr > 0.5 && coverBetween(x, y, P.x, P.y, 0.42)) dmg = Math.floor(dmg / 2);
    const down = hurtYou(dmg, "blast");
    P.hd = Math.atan2(y - P.y, x - P.x);
    P.hdT = 0.8;
    P.vx += dx * 5;
    P.vy += dy * 5;
    if (down) playerDown();
  });
  for (const e of ENEMIES)
    if (!e.dead)
      fall(e, Math.hypot(e.x - x, e.y - y), (close, dx, dy) =>
        hurtFoe(e, close ? PILLAR.foe1 : PILLAR.foe2, dx, dy, close ? 6 : 3, 1, by === "you" ? "blast" : "pillar"),
      );
  for (const p of PEOPLE)
    if (!p.dead && !p.enemy)
      fall(p, Math.hypot(p.x - x, p.y - y), (close, dx, dy) => hurtPerson(p, close ? PILLAR.foe1 : PILLAR.foe2, dx, dy));
  // lamps close by go dark; the light is baked once, after
  for (const l of LAMPS)
    if (!l.off && Math.hypot(l.x - x, l.y - y) < PILLAR.lamps) {
      l.off = true;
      CCL[(l.y | 0) * MW + (l.x | 0)] = CEILS[0];
      burst(l.x, l.y, 0.95, 10, [12, 4, 13]);
    }
  shatter(ghost, x, y, 0.6, 0, 0, by, PILLAR.bits, 1.3, 300);
  blastProps(x, y, PILLAR.r2, PILLAR.props, by, PILLAR.r1);
  heardThing(x, y, PILLAR.heard, by && by !== "you" ? by : null);
  emit("blast", { x, y, r: PILLAR.r2, by });
}
// a blast at (x, y): props within r take dmg (less further off) and break; anything within `near` is torn apart
// outright, bar armour, which loses most of its strength; pillars go up after a short delay, in a chain
function blastProps(x, y, r, dmg, by, near = 0) {
  for (const p of PROPS) {
    if (p.gone || !p.mm.grid) continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d >= r || !los(x, y, p.x, p.y)) continue;
    const H = hardness(p),
      k = d < near ? (H.mat === "armour" ? H.hp * PILLAR.armour : 1e9) : dmg * (1 - (d / r) * 0.7),
      dx = (p.x - x) / (d || 1),
      dy = (p.y - y) / (d || 1);
    if ((p.hp ?? H.hp) - k > 0) hitProp(p, p.x, p.y, p.h * 0.5, dx, dy, k, by);
    else {
      ownGrid(p);
      p.hp = 0;
      p.dmg = true;
      shatter(p, x, y, 0.3, dx * 3, dy * 3, by);
    }
  }
  for (const q of PILLARS) {
    if (q.hp <= -1e9 || q.armed > 0) continue;
    const cx = q.x + 0.5,
      cy = q.y + 0.5,
      d = Math.max(0, Math.hypot(cx - x, cy - y) - 0.5);
    if (d >= r || !los(x, y, ...pillarFace(q, x, y))) continue;
    q.hp -= dmg * (1 - (d / r) * 0.7);
    if (q.hp <= 0) armPillar(q, by, PILLAR.chain + d * 0.08);
  }
}
// the room's pillars, fresh, each time it's built
on("built", () => (PILLARS = (LEVEL.pillars || []).map(([x, y]) => ({ x, y, hp: PILLAR.hp, armed: 0, burn: 0 }))));
// pieces in flight: fall, turn and tumble, bounce off walls and the deck, then lie still
function debrisTick(dt) {
  for (const c of DEBRIS) {
    if (c.rest) continue;
    c.vz -= CHUNKS.g * dt;
    const nx = c.x + c.vx * dt,
      ny = c.y + c.vy * dt;
    if (solid(nx, c.y)) c.vx *= -0.35;
    else c.x = nx;
    if (solid(c.x, ny)) c.vy *= -0.35;
    else c.y = ny;
    c.z += c.vz * dt;
    if (c.z > (CUR.ceil || 1) - 0.1 && c.vz > 0) c.vz = -c.vz * 0.3; // off the ceiling
    c.fa += c.w * dt;
    c.tw[0] += c.tv[0] * dt;
    c.tw[1] += c.tv[1] * dt;
    if (c.z <= 0) {
      c.z = 0;
      if (c.vz < -1.5 && Math.hypot(c.x - P.x, c.y - P.y) < 8) sfx("tink", 0.25);
      c.vz = -c.vz * 0.3;
      c.vx *= 0.55;
      c.vy *= 0.55;
      c.w *= 0.5;
      c.tv[0] *= 0.4;
      c.tv[1] *= 0.4;
      // settle: flat, or on its side
      for (const i of [0, 1]) {
        const t = c.tw[i],
          q = Math.round(t / (PI / 2)) * (PI / 2);
        c.tw[i] = t + (q - t) * 0.6;
      }
      if (c.vz < 0.4 && Math.hypot(c.vx, c.vy) < 0.15) {
        c.rest = true;
        c.vz = 0;
      }
    }
  }
}
// draw the pieces (tipped by how they tumble; a piece is lifted so its lowest corner stays on the deck)
function drawDebris() {
  for (const c of DEBRIS) {
    const t = Math.hypot(c.tw[0], c.tw[1]),
      lift = c.r * Math.min(1, Math.abs(Math.sin(t)));
    drawVox(c.m, c.x, c.y, c.fa, false, c.z + lift, t > 0.01 ? c.tw : null);
  }
}
// a venting pillar's red glow (blinking faster as the fuse runs down), and the fire in a burning wreck
function pillarGlows(out) {
  for (const q of PILLARS) {
    if (q.armed > 0 && Math.sin(TIME * (12 + (PILLAR.fuse - q.armed) * 40)) > 0)
      out.push({ x: q.x + 0.5, y: q.y + 0.5, z: 0.7, r: 3, i: 1.6, c: [255, 50, 30], cone: false });
    if (q.burn > 0)
      out.push({
        x: q.x + 0.5,
        y: q.y + 0.5,
        z: 0.1,
        r: 2.2,
        i: (q.burn / PILLAR.burn) * (0.8 + Math.random() * 0.4),
        c: [255, 120, 40],
        cone: false,
      });
  }
}
// the point just outside pillar q's face on the way to (x, y)
function pillarFace(q, x, y) {
  const cx = q.x + 0.5,
    cy = q.y + 0.5,
    k = 0.54 / Math.max(Math.abs(x - cx), Math.abs(y - cy), 1e-6);
  return [cx + (x - cx) * k, cy + (y - cy) * k];
}
// should guard e shoot a pillar instead of at you (at spot, where you are or were)? A pillar still standing, with you
// right by it, a face of it in its view, far enough from the guard, with no other guard near it. Not every guard
// thinks of it: how likely grows with its rank (13o): drilled guards nearly always, a reckless one rarely; e.hazards
// (0 to 1) sets it outright. Returns the point on the pillar's face to aim at
function pillarShot(e, spot) {
  if (!spot) return null;
  if (e.colT && TIME < e.colT) return e.col && e.col.q.hp > 0 && !(e.col.q.armed > 0) ? e.col : null;
  // one it's already working on: it keeps at it while it's still out of the worst of the blast
  const was = e.col && e.col.q;
  e.colT = TIME + 1.5;
  e.col = null;
  if (!was && Math.random() > (e.hazards ?? (e.temper === "reckless" ? 0.25 : 0.35 + 0.6 * (e.rank ?? 0.5)))) return null;
  for (const q of PILLARS) {
    if (q.hp <= 0 || q.armed > 0) continue;
    const cx = q.x + 0.5,
      cy = q.y + 0.5,
      de = Math.hypot(cx - e.x, cy - e.y),
      [fx, fy] = pillarFace(q, e.x, e.y); // the face towards the guard
    if (Math.hypot(cx - spot[0], cy - spot[1]) - 0.5 > PILLAR.r1 * 0.9) continue;
    if (de < PILLAR.r2 + (q === was ? 0.2 : 0.8) || !los(e.x, e.y, fx, fy)) continue;
    if (ENEMIES.some(o => o !== e && !o.dead && Math.hypot(o.x - cx, o.y - cy) < PILLAR.r2)) continue;
    e.col = { q, x: fx, y: fy };
    if (q !== was) bark(e, "Hit the pillar by them!", 1);
    return e.col;
  }
  return null;
}
// sounds: wood and metal giving way, things falling apart, a pillar venting, a pillar blowing
SFX.splinter = (nz, tone) => {
  nz(0.07, 2600, 700, 0.22, "bandpass", 1.5);
  tone("square", 300 + Math.random() * 200, 120, 0.05, 0.04);
};
SFX.crunch = (nz, tone) => {
  nz(0.35, 1800, 200, 0.4, "lowpass", 0.9);
  for (let i = 0; i < 4; i++) nz(0.06, 3000, 900, 0.16, "bandpass", 2, 0.08 + i * 0.07 + Math.random() * 0.04);
  tone("sine", 90, 40, 0.25, 0.25);
};
SFX.vent = nz => {
  nz(1.6, 7000, 2500, 0.2, "highpass", 0.8);
  nz(0.3, 900, 300, 0.12, "bandpass", 3);
};
SFX.blast = (nz, tone) => {
  nz(0.9, 1500, 60, 0.7, "lowpass", 0.7);
  nz(0.2, 5000, 800, 0.35, "bandpass", 1);
  tone("sine", 70, 25, 0.8, 0.6);
  for (let i = 0; i < 5; i++) nz(0.05, 3500, 1000, 0.12, "bandpass", 3, 0.25 + i * 0.09 + Math.random() * 0.05);
};
// a body hidden in a bin (13m) falls out when the bin breaks, and can be found again
on("broke", ({ prop: p }) => {
  for (const e of ENEMIES)
    if (e.hidden && Math.abs(e.x - p.x) < p.hx + 0.4 && Math.abs(e.y - p.y) < p.hy + 0.4) {
      e.hidden = false;
      e.x += Math.sign(e.x - p.x || 1) * 0.3;
    }
});

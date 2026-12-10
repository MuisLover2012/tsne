// ===== breaking things: props that come apart voxel by voxel, lamps, and pressure columns that blow =====
// Every prop in the BREAK table can be broken. Each round that hits one carves a hole out of its voxels where it hit
// (the bits fly off as chips, the edge of the hole is scorched darker), and once its health is gone it falls apart:
// its voxels are split into a dozen or so irregular chunks that tumble, bounce and come to rest on the deck. Cover
// you hide behind wears away, and so does the guards' cover. Guard bolts and blasts break props too.
// Pressure columns (the "column" prop) are the dangerous ones. Shot enough they start to vent: sparks, a hiss, a red
// light blinking faster, then they blow, hurting anyone near (you, guards, the market's people), breaking props and
// lamps close by and setting off other columns. Guards use them too: a guard fighting you who sees a column right
// beside you, with none of its own people near it, shoots the column instead of you. Lamps break when shot (13d).
// Everything comes back when the room is reset.
const BREAK = {
  crate: { hp: 70 },
  crateM: { hp: 70 },
  stack: { hp: 140 },
  barrel: { hp: 55 },
  shelf: { hp: 90 },
  bench: { hp: 60 },
  table: { hp: 60 },
  counter: { hp: 110 },
  vending: { hp: 150 },
  planter: { hp: 50 },
  lockers: { hp: 120 },
  cart: { hp: 80 },
  tanks: { hp: 120 },
  column: { hp: 90, blow: true },
};
// a column's blast: fuse once it's broken (short when another blast sets it off), inner and outer reach, damage to
// you, to guards and people, to props; how far it breaks lamps and how far it's heard
const COLUMN = {
  fuse: 1.1,
  chain: 0.3,
  r1: 1.8,
  r2: 3.4,
  you1: 70,
  you2: 24,
  foe1: 140,
  foe2: 50,
  props: 160,
  lamps: 2.8,
  heard: 14,
};
// pieces: how many at most lie about the room, and how many chips a hit throws off
const DEBRIS = [];
const CHUNKS = { max: 160, chips: 10, g: 9 };
// a pressure column: a heavy plinth, a core with two glowing pressure chambers behind a cage, four piston rods,
// hazard paint at foot and head, a red warning lamp and a gauge
PROP_M.column = model(
  22,
  22,
  92,
  k => {
    k.bev(0, 21, 0, 21, 0, 7, 15, 2);
    k.paint(0, 21, 0, 21, 3, 6, stripes(4, 0));
    k.cyl(11, 11, 6.5, 8, 84, 14);
    for (const [z0, z1, c] of [
      [22, 40, 20],
      [52, 66, 19],
    ]) {
      k.cyl(11, 11, 6.6, z0, z1, c); // the chamber glows through the cage
      k.ring(11, 11, 5.5, 7.6, z0 - 2, z0, 15);
      k.ring(11, 11, 5.5, 7.6, z1, z1 + 2, 15);
      for (const [x, y] of [
        [11, 4],
        [11, 17],
        [4, 11],
        [17, 11],
      ])
        k.box(x, x, y, y, z0, z1, 15);
    }
    for (const [x, y] of [
      [3, 3],
      [18, 3],
      [3, 18],
      [18, 18],
    ]) {
      k.cyl(x + 0.5, y + 0.5, 1.7, 8, 84, 13);
      for (let z = 14; z < 84; z += 17) k.cyl(x + 0.5, y + 0.5, 2.4, z, z + 1, 15);
    }
    k.bev(1, 20, 1, 20, 84, 91, 15, 2);
    k.paint(1, 20, 1, 20, 84, 86, stripes(4, 0));
    k.box(9, 12, 20, 21, 76, 79, 18); // the warning lamp
    k.box(8, 13, 17, 18, 44, 48, 15);
    k.box(9, 12, 18, 18, 45, 47, 27); // the gauge
  },
  64,
);
// one hit on a prop: chips and a hole where it hit, and it breaks once its health is gone. by: "you", or the guard
// whose bolt or charge it was. False if the prop can't be broken
function hitProp(p, x, y, z, dx, dy, dmg, by) {
  const B = BREAK[p.m];
  if (!B || !p.mm.grid) return false;
  if (p.hp == null) p.hp = B.hp;
  p.dmg = true;
  p.hp -= dmg;
  if (p.hp > 0 || !B.blow) carve(p, x, y, z, dx, dy, Math.min(4.5, 1.6 + dmg / 22));
  const near = clamp(1.2 - Math.hypot(x - P.x, y - P.y) / 10, 0.2, 1);
  if (p.hp > 0) return (sfx(B.blow ? "impact" : "splinter", near * 0.8), true);
  if (B.blow) armColumn(p, by, COLUMN.fuse);
  else shatter(p, x, y, z, dx * 2.2, dy * 2.2, by);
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
    WPARTS.push({
      x: wx,
      y: wy,
      z: wz,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      vz: Math.random() * 2.2,
      g: 7,
      life: 0.5 + Math.random() * 0.6,
      c,
    });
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
// fall apart: split what's left of its voxels round a dozen or so random points (so the breaks are uneven), each
// part its own small model flung out from (x, y, z) with a push (vx, vy), then the prop is gone
function shatter(p, x, y, z, vx, vy, by) {
  const A = propAxes(p),
    { G } = A,
    g = p.g;
  let solid = 0;
  for (let q = 0; q < g.length; q++) if (g[q] !== 255) solid++;
  const K = clamp(Math.round(solid / 1500), 4, 10),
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
      k2 = 1.1 + Math.random() * 1.4;
    DEBRIS.push({
      m: vmodel(sub, X, Y, Z, G.s, null, false),
      x: wx,
      y: wy,
      z: wz,
      fa: p.fa,
      vx: (ox / ol) * k2 + vx * (0.4 + Math.random() * 0.6),
      vy: (oy / ol) * k2 + vy * (0.4 + Math.random() * 0.6),
      vz: 0.6 + Math.random() * 2.2,
      w: (Math.random() - 0.5) * 9, // turning, radians a second
      tw: [0, 0],
      tv: [(Math.random() - 0.5) * 7, (Math.random() - 0.5) * 7], // tumbling
      rest: false,
      r: (Math.max(X, Y) * G.s) / 2,
    });
  });
  if (DEBRIS.length > CHUNKS.max) DEBRIS.splice(0, DEBRIS.length - CHUNKS.max);
  for (let i = 0; i < 14; i++) burst(p.x, p.y, Math.random() * p.h, 1, [p.g[(Math.random() * p.g.length) | 0] & 15 || 13]);
  p.gone = true;
  p.armed = 0;
  navPatch(p.x - p.hx - 0.5, p.y - p.hy - 0.5, p.x + p.hx + 0.5, p.y + p.hy + 0.5);
  RELIGHT.t = 0.05;
  const dp = Math.hypot(p.x - P.x, p.y - P.y);
  sfx("crunch", clamp(1.3 - dp / 10, 0.25, 1));
  heardThing(p.x, p.y, 4, by && by !== "you" ? by : null); // things falling apart draw a look
  emit("broke", { prop: p, by });
}
// the room's light is baked again once after things break (the shadow under a prop goes with it)
const RELIGHT = { t: 0 };
// set a column going: sparks and a hiss, the lamp blinking faster, then the blast
function armColumn(p, by, fuse) {
  if (p.armed > 0 || p.gone) return void (p.armed = Math.min(p.armed, fuse));
  p.armed = fuse;
  p.by = by;
  p.hp = 0;
  sfx("vent", clamp(1.3 - Math.hypot(p.x - P.x, p.y - P.y) / 12, 0.3, 1));
  if (fuse > 1)
    for (const e of ENEMIES) if (!e.dead && Math.hypot(e.x - p.x, e.y - p.y) < COLUMN.r2 + 1) bark(e, "Column's going! Move!", 1);
}
// once a frame: rebuild carved models, tick the columns' fuses (and let damaged ones spit sparks), move the pieces
function breakTick(dt) {
  for (const p of PROPS) {
    if (p.gone) continue;
    if (p.stale && TIME >= (p.remT || 0)) remodel(p); // at most ten rebuilds a second, however fast it's hit
    if (p.m !== "column") continue;
    if (p.armed > 0) {
      if (Math.random() < dt * 40) ventSpark(p, 1);
      if ((p.armed -= dt) <= 0) columnBlast(p);
    } else if (p.hp != null && p.hp < BREAK.column.hp * 0.5 && Math.random() < dt * 3) ventSpark(p, 0.4); // a damaged column leaks
  }
  if (RELIGHT.t > 0 && (RELIGHT.t -= dt) <= 0) {
    bakeLight();
    LM[0] = -9;
  }
  debrisTick(dt);
}
// a spark (and now and then a puff of gas) off a column
function ventSpark(p, k) {
  const a = Math.random() * 6.283,
    z = 0.35 + Math.random() * 0.9;
  WPARTS.push({
    x: p.x + Math.cos(a) * 0.15,
    y: p.y + Math.sin(a) * 0.15,
    z,
    vx: Math.cos(a) * 2 * k,
    vy: Math.sin(a) * 2 * k,
    vz: 1 + Math.random() * 2,
    g: 6,
    life: 0.3 + Math.random() * 0.3,
    c: Math.random() < 0.5 ? 4 : 12,
  });
  if (Math.random() < 0.3)
    WPARTS.push({ x: p.x, y: p.y, z, vx: Math.cos(a) * 0.6, vy: Math.sin(a) * 0.6, vz: 0.4, g: -0.5, life: 0.6, c: 13, sz: 3 });
}
// a column blows: the flash, the shake, the damage round it, other props and lamps, then it falls apart
function columnBlast(p) {
  const by = p.by,
    x = p.x,
    y = p.y,
    d = Math.hypot(P.x - x, P.y - y);
  p.armed = 0;
  burst(x, y, 0.5, 40, [12, 4, 3, 2, 15]);
  DLIGHTS.push({ k: "flash", x, y, r: 5.5, i: 3, lv: 1, c: [255, 170, 90] });
  snd("boom");
  sfx("blast", clamp(1.4 - d / 14, 0.3, 1));
  P.shake = Math.max(P.shake, clamp(0.7 - d * 0.07, 0.1, 0.7));
  rumble(450, 1, 0.8);
  const fall = (o, d2, hurt) => {
    if (d2 >= COLUMN.r2 || !los(x, y, o.x, o.y)) return;
    hurt(d2 < COLUMN.r1, (o.x - x) / (d2 || 1), (o.y - y) / (d2 || 1));
  };
  fall(P, d, (close, dx, dy) => {
    let dmg = close ? COLUMN.you1 : COLUMN.you2;
    if (P.cr > 0.5 && coverBetween(x, y, P.x, P.y, 0.42)) dmg = Math.floor(dmg / 2);
    const down = hurtYou(dmg, "blast");
    P.hd = Math.atan2(y - P.y, x - P.x);
    P.hdT = 0.8;
    P.vx += dx * 4;
    P.vy += dy * 4;
    if (down) playerDown();
  });
  for (const e of ENEMIES)
    if (!e.dead)
      fall(e, Math.hypot(e.x - x, e.y - y), (close, dx, dy) =>
        hurtFoe(e, close ? COLUMN.foe1 : COLUMN.foe2, dx, dy, close ? 5 : 3, 0.9, by === "you" ? "blast" : "column"),
      );
  for (const q of PEOPLE)
    if (!q.dead && !q.enemy)
      fall(q, Math.hypot(q.x - x, q.y - y), (close, dx, dy) => hurtPerson(q, close ? COLUMN.foe1 : COLUMN.foe2, dx, dy));
  // lamps close by go dark; the light is baked once, after
  for (const l of LAMPS)
    if (!l.off && Math.hypot(l.x - x, l.y - y) < COLUMN.lamps) {
      l.off = true;
      CCL[(l.y | 0) * MW + (l.x | 0)] = CEILS[0];
      burst(l.x, l.y, 0.95, 10, [12, 4, 13]);
    }
  shatter(p, x, y, 0.5, 0, 0, by);
  blastProps(x, y, COLUMN.r2, COLUMN.props, by, p);
  heardThing(x, y, COLUMN.heard, by && by !== "you" ? by : null);
  emit("blast", { x, y, r: COLUMN.r2, by });
}
// a blast at (x, y): props within r take dmg (less further off); columns go up after a short delay, in a chain
function blastProps(x, y, r, dmg, by, skip) {
  for (const p of PROPS) {
    if (p.gone || p === skip || !BREAK[p.m]) continue;
    const d = Math.hypot(p.x - x, p.y - y);
    if (d >= r || !los(x, y, p.x, p.y)) continue;
    const k = dmg * (1 - (d / r) * 0.7);
    if (BREAK[p.m].blow) {
      p.hp = (p.hp ?? BREAK.column.hp) - k;
      p.dmg = true;
      if (p.hp <= 0) armColumn(p, by, COLUMN.chain + d * 0.05);
      continue;
    }
    if ((p.hp ?? BREAK[p.m].hp) - k > 0) hitProp(p, p.x, p.y, p.h * 0.5, (p.x - x) / (d || 1), (p.y - y) / (d || 1), k, by);
    else {
      ownGrid(p);
      p.hp = 0;
      p.dmg = true;
      shatter(p, x, y, 0.3, ((p.x - x) / (d || 1)) * 3, ((p.y - y) / (d || 1)) * 3, by);
    }
  }
}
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
// a column's red lamp blinking (faster as the fuse runs down), and the glow of its chambers when hurt
function columnGlows(out) {
  for (const p of PROPS)
    if (!p.gone && p.armed > 0 && Math.sin(TIME * (10 + (COLUMN.fuse - p.armed) * 30)) > 0)
      out.push({ x: p.x, y: p.y, z: 1.2, r: 2.4, i: 1.4, c: [255, 50, 30], cone: false });
}
// should guard e shoot a column instead of at you (at spot, where you are or were)? A column that is still whole, with
// you right by it, in its view, far enough from the guard, with no other guard near it. Not every guard thinks of it:
// how likely it thinks of it grows with its rank (13o): drilled guards nearly always, a reckless one rarely; e.hazards
// (0 to 1) sets it outright
function columnShot(e, spot) {
  if (!spot) return null;
  if (e.colT && TIME < e.colT) return e.col && !e.col.gone && !(e.col.armed > 0) ? e.col : null;
  e.colT = TIME + 1.5;
  e.col = null;
  if (Math.random() > (e.hazards ?? (e.temper === "reckless" ? 0.25 : 0.35 + 0.6 * (e.rank ?? 0.5)))) return null;
  for (const p of PROPS) {
    if (p.gone || p.m !== "column" || p.armed > 0) continue;
    if (Math.hypot(p.x - spot[0], p.y - spot[1]) > COLUMN.r1 * 0.95) continue;
    if (Math.hypot(p.x - e.x, p.y - e.y) < COLUMN.r2 + 0.6 || !los(e.x, e.y, p.x, p.y)) continue;
    if (ENEMIES.some(o => o !== e && !o.dead && Math.hypot(o.x - p.x, o.y - p.y) < COLUMN.r2)) continue;
    e.col = p;
    bark(e, "Hit the column by them!", 1);
    return p;
  }
  return null;
}
// sounds: wood and metal giving way, things falling apart, a column venting, a column blowing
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

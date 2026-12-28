// ===== flight: you at the helm. How she moves, your guns, the raiders and their patterns, what a hit does to the cabin. Numbers: SPACE.md =====
// Flown in first person from the seat (content/ship.js). You turn AIM (at once); the cabin swings after it (weight); she moves any way
// in your view at one speed. Shots, sparks and wrecks live in pools made once. Tests: HELMTEST at the end.
const FLY = {
  cruise: 34, boost: 56, back: 0.85, go: 7, stop: 2.6, // metres a second; how fast she gets there and to rest
  nose: 17, // how fast the cabin swings after your eyes
  turn: [2.9, 2.2], ease: 26,
  dash: { time: 0.44, speed: 54, safe: 0.34, cost: 25, wait: 0.1 },
  brake: { time: 0.55, cost: 12, stop: 8 },
  en: { back: 36, wait: 0.5, boost: 30 },
  lock: { ease: 11, max: 5.5, range: 340, flick: 0.24 },
  cannon: { every: 0.12, speed: 270, dmg: 3 },
  heavy: { wind: 0.28, wait: 0.9, en: 30, speed: 190, dmg: 26, push: 9 },
  core: 1.55, // only this much of you can be hit
  coils: 8, // close passes until the heavy shot is loaded
  graze: 4.6, // closer than this without a hit: energy back
  mercy: 0.8, // seconds after a hit in which the next ones pass
  shield: 30, // seconds without a hit until it is back
  plates: 5,
  edge: 640, // how far from the lane's middle before she is drawn back
}; // prettier-ignore
const HELM = {
  on: false, k: 0, kit: null, from: [0, 0, 0, 0, 0], // k: 0 standing, 1 in the seat
  aim: new Float64Array(2), rate: new Float64Array(2), mx: 0, my: 0, flick: 0, turned: 0, bank: 0, held: 0,
  wish: new Float64Array(3), en: 100, enT: 0, boosting: false,
  dashT: -1, dashWait: 0, dir: new Float64Array(3), safe: 0, brakeT: -1, brakeTo: new Float64Array(2),
  trig: false, heavy: false, cd: 0, side: 1, windT: 0, hcd: 0,
  shield: 1, plates: 5, mercy: 0, calm: 9, hold: 0, jolt: new Float64Array(3), joltV: new Float64Array(3), flash: 0, blue: 0,
  lock: null, near: null, dead: 0, won: 0, t: 0, wave: 0, dodged: 0, hits: 0, seed: 1, lit: 0, raid: null, keys: {}, pad: [],
  charge: 0, full: 0, sight: new Float64Array(3), sightAt: 150, sling: 0, fair: [9, 0, 9], acc: new Float64Array(3), sway: new Float64Array(3), ctl: new Float64Array(6), dashHeld: 0, grips: {}, drive: null,
}; // prettier-ignore
// the fight's own dice, so a test is the same every time
const spDice = () => (HELM.seed = (HELM.seed * 16807) % 2147483647) / 2147483647;
// AXES: the way you look, to the right of it, up from it, without any roll
const SPAX = { f: new Float64Array(3), r: new Float64Array(3), u: new Float64Array(3) };
function helmAxes() {
  const [y, p] = HELM.aim, cy = Math.cos(y), sy = Math.sin(y), cp = Math.cos(p), sp = Math.sin(p); // prettier-ignore
  SPAX.f[0] = cy * cp;
  SPAX.f[1] = sp;
  SPAX.f[2] = sy * cp;
  SPAX.r[0] = -sy;
  SPAX.r[1] = 0;
  SPAX.r[2] = cy;
  SPAX.u[0] = -cy * sp;
  SPAX.u[1] = cp;
  SPAX.u[2] = -sy * sp;
}
const spTurn = a => Math.atan2(Math.sin(a), Math.cos(a));

// ----- shots, sparks, pieces: pools -----
const SPSHOTS = Array.from({ length: 520 }, () => ({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, r: 0, c: null, mine: false, heavy: false, near: false, white: false, full: false, wait: 0, to: 0, seek: null, age: 0, warn: 0 })), // prettier-ignore
  SPBITS = Array.from({ length: 420 }, () => ({ k: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, life: 0, w: 0, grow: 0, r: 0, g: 0, b: 0, a: 1 })),
  SP_RGB = { fan: [1, 0.13, 0.05], ring: [1, 0.08, 0.5], spiral: [1, 0.27, 0.0], wall: [0.15, 0.7, 1], sow: [0.62, 0.22, 1], braid: [1, 0.62, 0.05] },
  SP_MINE = [1, 0.66, 0.24],
  SP_HEAVY = [0.45, 0.85, 1];
let spShotAt = 0,
  spBitAt = 0;
function spShotNew(x, y, z, dx, dy, dz, speed, r, c, mine) {
  for (let i = 0; i < SPSHOTS.length; i++) {
    const s = SPSHOTS[(spShotAt = (spShotAt + 1) % SPSHOTS.length)];
    if (s.on) continue;
    s.on = true;
    s.x = x;
    s.y = y;
    s.z = z;
    s.vx = dx * speed;
    s.vy = dy * speed;
    s.vz = dz * speed;
    s.life = mine ? 0.75 : 260 / speed;
    s.r = r;
    s.c = c;
    s.mine = mine;
    s.heavy = s.near = s.white = s.full = false;
    s.wait = s.age = s.warn = 0;
    s.seek = null;
    return s;
  }
  return null;
}
// a spark (k 4: a streak), a puff of fire (0) or of smoke (3)
function spBitNew(k, x, y, z, vx, vy, vz, life, w, grow, r, g, b, a = 1) {
  const p = SPBITS[(spBitAt = (spBitAt + 1) % SPBITS.length)];
  p.k = k; p.x = x; p.y = y; p.z = z; p.vx = vx; p.vy = vy; p.vz = vz; p.t = 0; p.life = life; p.w = w; p.grow = grow; p.r = r; p.g = g; p.b = b; p.a = a; // prettier-ignore
}
const spWild = v => (Math.random() - 0.5) * 2 * v;
function spBurst(x, y, z, vx, vy, vz, n, size, r = 1, g = 0.6, b = 0.25) {
  for (let i = 0; i < n; i++) spBitNew(4, x, y, z, vx + spWild(24 * size), vy + spWild(24 * size), vz + spWild(24 * size), 0.25 + Math.random() * 0.5, 0.16 * size, 0, r, g, b);
  spBitNew(0, x, y, z, vx, vy, vz, 0.16, 4 * size, 14 * size, r * 2, g * 2, b * 2);
}
function spBoom(x, y, z, vx, vy, vz) {
  for (let i = 0; i < 26; i++) {
    const a = spWild(1), b = spWild(1), c = spWild(1); // prettier-ignore
    spBitNew(3, x + a * 5, y + b * 4, z + c * 5, vx * 0.6 + a * 13, vy * 0.6 + b * 13, vz * 0.6 + c * 13, 1.6 + Math.random() * 2.2, 3 + Math.random() * 3, 3.4, 0.1, 0.065, 0.055, 0.85);
  }
  for (let i = 0; i < 16; i++) spBitNew(0, x + spWild(7), y + spWild(5), z + spWild(7), vx + spWild(16), vy + spWild(16), vz + spWild(16), 0.35 + Math.random() * 0.8, 8 + Math.random() * 7, 5, 2.6, 1.05, 0.3);
  spBurst(x, y, z, vx, vy, vz, 50, 2.4);
  HELM.blastT = 0.7;
  HELM.blast = [x, y, z];
}

// ----- the raiders -----
// two makes of craft, bow along +x, about 17 m long, each welded up from other ships
function raiderMesh(make) {
  const m = new Boxes(),
    rust = [0.52, 0.2, 0.1],
    bone = [0.56, 0.5, 0.42],
    dark = [0.2, 0.19, 0.23],
    bx = (x0, y0, z0, x1, y1, z1, c, o) => m.box(x0, y0, z0, x1, y1, z1, c, { wear: 0.9, rim: 0.9, ...o });
  m.pixel = 0.16;
  m.cell = 0;
  const hook = make === "hook";
  bx(-5, -1.3, -1.5, 3, 1.2, 1.5, dark);
  bx(-4.4, 1.1, -1.2, 1.6, 1.9, 1.2, rust);
  bx(-4.6, -0.9, -2, 1.8, 0.8, 2, hook ? bone : rust, { turn: [0.5, 0, 0] });
  bx(1.4, 0.9, -0.8, 3.6, 1.9, 0.8, dark, { turn: [0, 0, -0.35] }); // the pilot's box, a slit of light in it
  bx(2.5, 1.18, -0.7, 3.62, 1.34, 0.7, [1, 0.3, 0.1], { glow: 0.25, turn: [0, 0, -0.35] });
  if (hook) {
    // a long beak split in two, one side longer
    for (const [q, l] of [[-1, 9.5], [1, 7.4]]) {
      bx(2, -0.8, q * 1.0 - 0.55, l, 0.35, q * 1.0 + 0.55, q < 0 ? rust : bone, { turn: [0, q * 0.05, -0.05], pivot: [2, 0, q] });
      bx(l - 0.6, -1.3, q * 1.25 - 0.3, l + 1.9, -0.55, q * 1.25 + 0.3, dark, { turn: [0, q * 0.12, -0.3] });
    }
    for (const q of [-1, 1]) {
      bx(-3.4, -0.35, q > 0 ? 1.6 : -5.6, 0.2, 0.25, q > 0 ? 5.6 : -1.6, bone, { turn: [q * 0.3, q * 0.35, 0] });
      bx(-5.6, -1.7, q * 5.6 - 0.9, 1.2, 0.1, q * 5.6 + 0.9, rust);
      bx(-6.4, -1.4, q * 5.6 - 0.6, -5.6, -0.2, q * 5.6 + 0.6, dark);
      bx(1.0, -1.2, q * 5.6 - 0.25, 4.2, -0.7, q * 5.6 + 0.25, dark);
      bx(-4, 0, q * 5.6 - 0.15, -1.5, 2.2, q * 5.6 + 0.15, bone, { turn: [q * 0.25, 0, 0.5] });
    }
  } else if (make === "lance") {
    // a long pale blade with a ring of spikes swept back round its waist: like neither of the others, from any side
    const pale = [0.72, 0.68, 0.6];
    bx(2, -0.55, -0.5, 12.5, 0.5, 0.5, pale, { turn: [0.78, 0, 0] });
    bx(12, -0.28, -0.25, 15.5, 0.24, 0.25, dark, { turn: [0.78, 0, 0] });
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * 6.2832, l = k % 2 ? 5.4 : 7.6; // prettier-ignore
      bx(-3.6, 1.2, -0.3, -1.6, l, 0.3, k % 2 ? rust : pale, { turn: [a, 0, 0], pivot: [0, 0, 0] });
      bx(-9.2, l - 0.7, -0.17, -2.4, l + 0.05, 0.17, k % 2 ? dark : pale, { turn: [a, 0, 0], pivot: [0, 0, 0] });
    }
    bx(-7.4, -1.1, -1.1, -5, 1.1, 1.1, rust, { turn: [0.78, 0, 0] });
  } else {
    // a flat kite: two slabs of somebody's hull swept forward, a cage of guns under it
    for (const q of [-1, 1]) {
      bx(-4.6, -0.25, q > 0 ? 1.4 : -8.6, -0.6, 0.35, q > 0 ? 8.6 : -1.4, q > 0 ? rust : bone, { turn: [q * -0.16, q * -0.42, 0], pivot: [-2, 0, q * 1.4] });
      bx(-0.2, -0.5, q * 7.6 - 0.35, 5.6, 0.2, q * 7.6 + 0.35, dark, { turn: [0, q * 0.1, 0] });
      bx(-6.6, -0.9, q * 2.6 - 0.8, -3, 0.7, q * 2.6 + 0.8, dark);
      bx(-3.4, 0.5, q * 4.2 - 0.12, -1.2, 3.1, q * 4.2 + 0.12, rust, { turn: [q * -0.5, 0, 0.6] });
    }
    bx(2.4, -1.6, -0.9, 6.6, -0.2, 0.9, bone, { turn: [0, 0, 0.1] });
    for (const z of [-0.6, 0, 0.6]) bx(5.4, -1.2, z - 0.13, 8.4, -0.9, z + 0.13, dark);
  }
  bx(-6.8, -0.8, -0.9, -4.8, 0.8, 0.9, [0.26, 0.24, 0.26]);
  for (let i = 0; i < 26; i++) {
    // patches, pipes and chains
    const x = -4.5 + hash(i * 3.1) * 7, z = (hash(i * 5.3) - 0.5) * 2.4, y = i % 2 ? 1.9 : -1.3, s = 0.25 + hash(i * 7.7) * 0.6; // prettier-ignore
    bx(x, y - 0.12, z, x + s * 1.8, y + 0.16, z + s, [rust, bone, dark, [0.18, 0.3, 0.32]][i % 4], { turn: [0, hash(i) * 0.5, 0] });
  }
  return m;
}
// mesh: whose body; hold: how far off it likes to stay; at: how big it is to hit
const RAIDER_KINDS = {
  // the first: alone, one row of shots at a time, and a ring you can see coming
  scout: {
    mesh: "hook", hull: 250, stag: 95, hold: 50, speed: 1, limit: 0.7, at: 6,
    guns: [
      { p: "fan", cd: [0.6, 0.95], n: 9, gap: 0.05, speed: 56, burst: 4 },
      { p: "ring", cd: [1.89, 2.73], heavy: true, n: [8, 14], r: [0.075, 0.15], speed: 46, times: 3, every: 0.36 },
    ],
  },
  // two that hunt together: the hook drives you with rows while the kite winds up, and the other way round
  hook: {
    mesh: "hook", hull: 190, stag: 90, hold: 46, speed: 1.1, limit: 0.75, at: 6,
    guns: [
      { p: "fan", cd: [0.22, 0.34], n: 13, gap: 0.05, speed: 74, burst: 8 },
      { p: "ring", cd: [1.3, 1.95], heavy: true, n: [8, 14], r: [0.075, 0.15], speed: 52, times: 4, every: 0.34 },
    ],
  },
  kite: {
    mesh: "kite", hull: 220, stag: 110, hold: 62, speed: 0.9, limit: 1.15, at: 6,
    guns: [
      { p: "fan", cd: [0.31, 0.5], n: 13, gap: 0.045, speed: 72, burst: 6, tilt: 0.8 },
      { p: "spiral", cd: [1.3, 1.95], heavy: true, arms: 4, len: 2.4, rate: 9, r: 0.15, spin: 1.9, speed: 48 },
      { p: "wall", cd: [1.69, 2.34], heavy: true, n: 7, hole: 2, gap: 0.05, speed: 43 },
    ],
  },
  // the one they answer to: sows lights across your way that wake and come for you, and braids two streams
  lance: {
    mesh: "lance", hull: 760, stag: 170, hold: 54, speed: 1.35, limit: 0.7, at: 6, slip: 0.7, first: [1.9, 1, 2.2], // (it opens with its lights, so you learn who this is)
    guns: [
      { p: "fan", cd: [0.22, 0.31], n: 13, gap: 0.045, speed: 85, burst: 9, tilt: 0.6 },
      { p: "sow", cd: [0.9, 1.3], heavy: true, len: 1.7, rate: 28, speed: 115, dash: 58 },
      { p: "braid", cd: [1.1, 1.6], heavy: true, len: 3.2, rate: 14, arms: 4, r: 0.14, spin: 1.5, speed: 74 },
    ],
  },
}; // prettier-ignore
const RAIDERS = []; // two (or more) of them, kept and used again
const SP_WIND = 0.85,
  SP_OPEN = 1.7;
let RAIDER_MESH = null;
function raiderNew(kind, x, y, z) {
  RAIDER_MESH ||= { hook: raiderMesh("hook"), kite: raiderMesh("kite"), lance: raiderMesh("lance") };
  const K = RAIDER_KINDS[kind];
  let e = RAIDERS.find(q => q.kind === kind && !q.on);
  if (!e) {
    e = { kind, K, thing: spaceThing(RAIDER_MESH[K.mesh], [0, 0, 0], [0, 0, 0], { still: false }), cd: new Float64Array(K.guns.length) };
    RAIDERS.push(e);
  }
  Object.assign(e, { on: true, x, y, z, vx: 0, vy: 0, vz: 0, yaw: Math.PI, pitch: 0, roll: 0, hull: K.hull, stag: 0, stagT: 0, open: 0, gun: null, gunT: 0, wind: 0, n: 0, side: spDice() < 0.5 ? -1 : 1, sideT: 1.5, flash: 0, kx: 0, ky: 0, d: 1e9, off: 0, smokeT: 0, slipT: 0, slipWait: 2, sx: 0, sy: 0, blind: 0, seen: 0 }); // prettier-ignore
  for (let i = 0; i < e.cd.length; i++) e.cd[i] = K.first ? K.first[i] : K.guns[i].heavy ? 4 + spDice() * 3 : 1.5 + spDice();
  e.thing.hidden = false;
  e.thing.flash = 0;
  if (!PLACE.space.things.includes(e.thing)) {
    PLACE.space.things.push(e.thing);
    if (SPACE.on === PLACE.space) SPACE.epoch = null; // (its mesh goes to the card)
  }
  return e;
}
const SPTO = new Float64Array(3),
  SPLEAD = new Float64Array(3),
  SPSIDE = new Float64Array(3),
  SPOVER = new Float64Array(3);
// the way from (x, y, z) to where you will be when a shot of this speed gets there; SPSIDE and SPOVER square to it
function spLeadYou(x, y, z, speed, lead) {
  const s = SPACE.ship,
    dx = s.at[0] - x, dy = s.at[1] - y, dz = s.at[2] - z, // prettier-ignore
    t = (len3(dx, dy, dz) / speed) * lead;
  spAimWay(dx + s.vel[0] * t, dy + s.vel[1] * t, dz + s.vel[2] * t);
}
function spAimWay(x, y, z) {
  const l = len3(x, y, z) || 1;
  SPLEAD[0] = x / l;
  SPLEAD[1] = y / l;
  SPLEAD[2] = z / l;
  const k = len2(SPLEAD[0], SPLEAD[2]) || 1;
  SPSIDE[0] = -SPLEAD[2] / k;
  SPSIDE[1] = 0;
  SPSIDE[2] = SPLEAD[0] / k;
  SPOVER[0] = SPSIDE[1] * SPLEAD[2] - SPSIDE[2] * SPLEAD[1];
  SPOVER[1] = SPSIDE[2] * SPLEAD[0] - SPSIDE[0] * SPLEAD[2];
  SPOVER[2] = SPSIDE[0] * SPLEAD[1] - SPSIDE[1] * SPLEAD[0];
}
// a raider's shot, a and b radians off the line SPLEAD
function raiderShot(e, g, a, b, r = 0.95) {
  const x = SPLEAD[0] + SPSIDE[0] * a + SPOVER[0] * b,
    y = SPLEAD[1] + SPSIDE[1] * a + SPOVER[1] * b,
    z = SPLEAD[2] + SPSIDE[2] * a + SPOVER[2] * b,
    l = len3(x, y, z);
  spShotNew(e.x + SPLEAD[0] * 8, e.y + SPLEAD[1] * 8, e.z + SPLEAD[2] * 8, x / l, y / l, z / l, g.speed, r, SP_RGB[g.p], false);
}
const FANLEAD = [1, 0.5, 0.15, 0.75]; // (the first row where you will be, the next where you are: swing back and you meet it)
const SPPATTERN = {
  // shots side by side across your way, a few times
  fan(e, g, dt) {
    const at = Math.floor(e.gunT / 0.2);
    if (at < e.n) return;
    if (e.n >= g.burst) return true;
    e.n++;
    spLeadYou(e.x, e.y, e.z, g.speed, FANLEAD[(e.n - 1) % 4]);
    const tilt = (e.n - 2) * (g.tilt || 0.35) * e.side;
    for (let i = 0; i < g.n; i++) { const o = (i - (g.n - 1) / 2) * g.gap; raiderShot(e, g, o * Math.cos(tilt), o * Math.sin(tilt)); } // prettier-ignore
    sfx("foeshot", null, 0.35);
  },
  // rings round one in the middle: stand still and it has you, slip out between
  ring(e, g) {
    if (Math.floor(e.gunT / g.every) < e.n) return;
    if (e.n >= g.times) return true;
    const turn = e.n++ * 0.21;
    spLeadYou(e.x, e.y, e.z, g.speed, 0.7);
    raiderShot(e, g, 0, 0, 1.15);
    for (let k = 0; k < g.n.length; k++) for (let i = 0; i < g.n[k]; i++) { const a = (i / g.n[k]) * 6.2832 + turn + k * 0.2; raiderShot(e, g, Math.cos(a) * g.r[k], Math.sin(a) * g.r[k]); } // prettier-ignore
    sfx("foering", null, 0.5);
  },
  // arms that wheel round the line to you
  spiral(e, g) {
    while (e.n < e.gunT * g.rate) {
      const t = e.n++ / g.rate;
      spLeadYou(e.x, e.y, e.z, g.speed, 0.6);
      for (let i = 0; i < g.arms; i++) { const a = t * g.spin * e.side + (i / g.arms) * 6.2832, r = g.r * (0.25 + 0.75 * Math.abs(Math.sin(t * 2.1))); raiderShot(e, g, Math.cos(a) * r, Math.sin(a) * r); } // prettier-ignore
      if (e.n % 3 === 0) sfx("foeshot", null, 0.18);
    }
    return e.gunT > g.len;
  },
  // a slow wall with one hole in it
  wall(e, g) {
    spLeadYou(e.x, e.y, e.z, g.speed, 0.8);
    const hx = Math.floor(spDice() * (g.n - g.hole + 1)), hy = Math.floor(spDice() * (g.n - g.hole + 1)); // prettier-ignore
    for (let i = 0; i < g.n; i++)
      for (let j = 0; j < g.n; j++) if (!(i >= hx && i < hx + g.hole && j >= hy && j < hy + g.hole)) raiderShot(e, g, (i - (g.n - 1) / 2) * g.gap, (j - (g.n - 1) / 2) * g.gap); // prettier-ignore
    sfx("foering", null, 0.7);
    return true;
  },
  // it cuts across in front of you and leaves lights hanging; one after another they wake and come
  sow(e, g) {
    while (e.n < e.gunT * g.rate) {
      e.n++;
      spLeadYou(e.x, e.y, e.z, g.speed, 0);
      const s = spShotNew(e.x, e.y + Math.sin(e.n * 0.9) * 3, e.z, 0, 0, 0, 0, 0.95, SP_RGB.sow, false);
      if (s) ((s.wait = 1.15), (s.to = g.speed), (s.life = 7));
      if (e.n % 3 === 0) sfx("foeshot", null, 0.25);
    }
    return e.gunT > g.len;
  },
  // two wheels of shots turning against each other: the way through opens and shuts
  braid(e, g) {
    while (e.n < e.gunT * g.rate) {
      const t = e.n++ / g.rate, q = e.n % 2 ? 1 : -1; // prettier-ignore
      spLeadYou(e.x, e.y, e.z, g.speed, 0.6);
      for (let i = 0; i < g.arms; i++) { const a = q * t * g.spin + (i / g.arms) * 6.2832, r = g.r * (0.18 + 0.82 * Math.abs(Math.sin(t * 1.7 + (q > 0 ? 0 : 0.8)))); raiderShot(e, g, Math.cos(a) * r, Math.sin(a) * r); } // prettier-ignore
      if (e.n % 4 === 0) sfx("foeshot", null, 0.2);
    }
    return e.gunT > g.len;
  },
};
// is there a big hull between a raider and you? (asked a few times a second)
function spBehind(e) {
  const S = SPACE.ship.at, H = PLACE.space.hits; // prettier-ignore
  for (let k = 1; k < 8; k++) for (let i = 0; i < H.length; i++) if (hullGap(H[i], lerp(e.x, S[0], k / 8), lerp(e.y, S[1], k / 8), lerp(e.z, S[2], k / 8)) < 0) return true; // prettier-ignore
  return false;
}
const spHeavyNow = () => {
  for (const e of RAIDERS) if (e.on && (e.wind > 0 || (e.gun && e.gun.heavy))) return true;
  return false;
};
function raiderTick(e, dt) {
  const s = SPACE.ship,
    K = e.K;
  let dx = s.at[0] - e.x, dy = s.at[1] - e.y, dz = s.at[2] - e.z; // prettier-ignore
  const d = (e.d = len3(dx, dy, dz) || 1);
  dx /= d;
  dy /= d;
  dz /= d;
  e.off = Math.acos(clamp(-(dx * SPAX.f[0] + dy * SPAX.f[1] + dz * SPAX.f[2]), -1, 1)); // how far from the middle of your view
  e.flash = Math.max(0, e.flash - dt * 7);
  e.kx *= Math.exp(-5 * dt);
  e.ky *= Math.exp(-5 * dt);
  e.stag = Math.max(0, e.stag - dt * 14);
  if (e.stagT > 0) {
    // it tumbles, and cannot shoot
    e.stagT -= dt;
    e.vx *= Math.exp(-0.8 * dt);
    e.vy *= Math.exp(-0.8 * dt);
    e.vz *= Math.exp(-0.8 * dt);
    e.roll += 2.6 * e.side * dt;
    e.pitch += 0.7 * dt * Math.cos(e.stagT * 2);
    if (Math.random() < dt * 22) spBitNew(4, e.x + spWild(4), e.y + spWild(2), e.z + spWild(4), e.vx + spWild(16), e.vy + spWild(16), e.vz + spWild(16), 0.4, 0.14, 0, 0.6, 0.8, 1);
  } else if (HELM.dead > 1.6 && helmStory()) {
    // she is down: they have done what they were paid for, turn round and go
    const q = 1 - Math.exp(-1.6 * dt), v = 60 + 45 * Math.min(4, HELM.dead - 1.6); // prettier-ignore
    e.vx += (-dx * v - e.vx) * q;
    e.vy += (-dy * v + 10 - e.vy) * q;
    e.vz += (-dz * v - e.vz) * q;
    e.gun = null;
    e.wind = 0;
    e.yaw += clamp(spTurn(Math.atan2(e.vz, e.vx) - e.yaw) * 4, -3, 3) * dt;
    e.pitch *= Math.exp(-2 * dt);
    e.roll *= Math.exp(-2 * dt);
  } else {
    if ((e.sideT -= dt) < 0) ((e.side = -e.side), (e.sideT = 1.6 + spDice() * 2));
    const sow = e.gun && e.gun.dash && e.wind <= 0,
      slow = sow || d < 32 ? 1 : e.wind > 0 || (e.gun && e.gun.heavy) ? 0.4 : e.open > 0 ? 0.22 : 1,
      gap = d - K.hold,
      run = sow ? e.gun.dash : d > 150 || e.blind > 1 ? 62 : d < 32 ? 44 : 27 * K.speed;
    // round you, but where you can see it: past its limit it comes back to the front
    let side = e.side,
      up = Math.sin(HELM.t * 0.7 + K.hold) * 0.5;
    const right = -(dx * SPAX.r[0] + dy * SPAX.r[1] + dz * SPAX.r[2]);
    if (e.off > K.limit && !sow) ((side = right > 0 ? 1 : -1), (up = clamp(s.at[1] - e.y, -1, 1) * 0.4));
    const hx = dz, hz = -dx, h = len2(hx, hz) || 1, // prettier-ignore
      k = clamp(gap * 0.05, -1, 1),
      wx = (dx * k * 1.4 + (hx / h) * side) * run * slow,
      wy = (dy * k * 1.4 + up) * run * slow,
      wz = (dz * k * 1.4 + (hz / h) * side) * run * slow,
      q = 1 - Math.exp(-4 * dt);
    e.vx += (wx - e.vx) * q;
    e.vy += (wy - e.vy) * q;
    e.vz += (wz - e.vz) * q;
    for (const o of RAIDERS) {
      if (o === e || !o.on) continue;
      const a = e.x - o.x, b = e.y - o.y, c = e.z - o.z, l = len3(a, b, c) || 1, p = Math.max(0, 1 - l / 34) * 60 * dt; // prettier-ignore
      e.vx += (a / l) * p;
      e.vy += (b / l) * p;
      e.vz += (c / l) * p;
    }
    // it sees your shots come, and slips aside; then it cannot for a while
    e.slipWait -= dt;
    if (e.slipT > 0) {
      e.slipT -= dt;
      const g = 1 - Math.exp(-14 * dt);
      e.vx += ((hx / h) * e.sx * 44 - e.vx) * g;
      e.vy += (e.sy * 22 - e.vy) * g;
      e.vz += ((hz / h) * e.sx * 44 - e.vz) * g;
      e.roll += e.sx * 9 * dt;
    } else if (e.slipWait < 0 && slow === 1 && d < 190) {
      for (const s of SPSHOTS) {
        if (!s.on || !s.mine || len3(s.x - e.x, s.y - e.y, s.z - e.z) > 60) continue;
        ((e.slipT = 0.42), (e.slipWait = (2.2 + spDice() * 1.8) * (K.slip || 1)), (e.sx = spDice() < 0.5 ? -1 : 1), (e.sy = spDice() * 2 - 1));
        sfx("whizz", null, 0.3);
        break;
      }
    }
    const ty = spTurn(Math.atan2(dz, dx) - e.yaw),
      tp = spTurn(Math.asin(clamp(dy, -1, 1)) - e.pitch),
      most = 3 * (slow < 1 ? 0.5 : 1);
    e.yaw += clamp(ty * 6, -most, most) * dt;
    e.pitch += clamp(tp * 6, -most, most) * dt;
    const lat = (e.vx * -Math.sin(e.yaw) + e.vz * Math.cos(e.yaw)) / 27;
    e.roll += (spTurn(-lat * 0.75 - e.roll) || 0) * (1 - Math.exp(-4 * dt));
    raiderGuns(e, dt, d);
  }
  e.x += e.vx * dt;
  e.y += e.vy * dt;
  e.z += e.vz * dt;
  if (hullPush(e, 11)) e.side = -e.side;
  if (e.hull < K.hull * 0.5 && (e.smokeT -= dt) < 0) {
    e.smokeT = 0.07;
    spBitNew(3, e.x + spWild(2), e.y + spWild(1), e.z + spWild(2), e.vx * 0.3 + spWild(2), e.vy * 0.3 + spWild(2), e.vz * 0.3 + spWild(2), 1.6, 1.2, 1.8, 0.07, 0.055, 0.055, 0.7);
    if (Math.random() < 0.3) spBitNew(0, e.x, e.y, e.z, e.vx, e.vy, e.vz, 0.2, 4, 0, 1.6, 0.6, 0.15);
  }
  spacePose(e.thing.mat, e.x, e.y, e.z, e.yaw + e.kx, e.pitch + e.ky, e.roll);
  e.thing.flash = e.flash * 0.2;
}
// its guns: a light one goes off at once; a heavy one winds up first, and leaves it open
function raiderGuns(e, dt, d) {
  e.open = Math.max(0, e.open - dt);
  if (e.gun) {
    e.gunT += dt;
    if (e.wind > 0) {
      if ((e.wind -= dt) > 0) return;
      e.wind = 0;
      e.gunT = 0;
    }
    if (!SPPATTERN[e.gun.p](e, e.gun, dt)) return;
    if (e.gun.heavy) e.open = SP_OPEN;
    e.gun = null;
    return;
  }
  if (e.open > 0 || HELM.dead) return;
  const hidden = e.off > 0.95,
    k = (hidden ? 0.45 : 1) * (e.hull < e.K.hull * 0.5 ? 1.35 : 1),
    G = e.K.guns;
  for (let i = 0; i < G.length; i++) e.cd[i] -= dt * k;
  if ((e.seen += dt * 60) > 12) ((e.seen = 0), (e.blind = spBehind(e) ? e.blind + 0.2 : 0));
  if (d > 190 || d < 20 || e.blind) return; // (it does not shoot at a wreck: it comes round it)
  for (let i = G.length - 1; i >= 0; i--) {
    const g = G[i];
    if (e.cd[i] > 0 || hidden || (g.heavy && spHeavyNow())) continue; // (what you cannot see does not shoot)
    e.cd[i] = g.cd[0] + spDice() * (g.cd[1] - g.cd[0]);
    e.gun = g;
    e.gunT = 0;
    e.n = 0;
    e.wind = g.heavy ? SP_WIND : 0.28;
    if (g.heavy) sfx("foewind", null, 0.75);
    return;
  }
}
function raiderHurt(e, s) {
  const soft = e.open > 0 || e.stagT > 0 ? 1.6 : 1;
  e.hull -= s.dmg * soft;
  e.flash = 1;
  e.kx += spWild(s.heavy ? 0.4 : 0.07);
  e.ky += spWild(s.heavy ? 0.3 : 0.05);
  const k = s.heavy ? 0.075 : 0.01;
  e.vx += s.vx * k;
  e.vy += s.vy * k;
  e.vz += s.vz * k;
  spBurst(s.x, s.y, s.z, e.vx, e.vy, e.vz, s.heavy ? 26 : 5, s.heavy ? 1.6 : 0.6);
  sfx("foehit", null, s.heavy ? 0.7 : 0.35);
  HELM.mark = 0.12;
  if (e.stagT <= 0 && (e.stag += s.heavy ? (s.full ? 200 : 45) : 5) > e.K.stag) {
    e.stag = 0;
    e.stagT = 2.4;
    e.gun = null;
    e.wind = 0;
    HELM.hold = Math.max(HELM.hold, 0.09);
    sfx("stagger", null, 0.7);
  }
  if (e.hull > 0) return;
  e.on = false;
  e.thing.hidden = true;
  spBoom(e.x, e.y, e.z, e.vx, e.vy, e.vz);
  sfx("foeboom", null, 1);
  HELM.hold = Math.max(HELM.hold, 0.08);
  if (HELM.lock === e) HELM.lock = null;
  for (const q of SPSHOTS) if (q.on && !q.mine && spDice() < 0.7) ((q.on = false), spBitNew(0, q.x, q.y, q.z, 0, 0, 0, 0.25, 1.6, 0, q.c[0], q.c[1], q.c[2])); // (what it had in the air mostly dies with it)
}

// ----- big hulls: nothing flies through them -----
const SPPUSH = new Float64Array(3);
// push p (x, y, z, vx..) out of the thick lines; true if it touched one
function hullPush(p, r) {
  const H = PLACE.space.hits;
  for (let i = 0; i < H.length; i++) {
    const d = hullGap(H[i], p.x, p.y, p.z) - r;
    if (d >= 0) continue;
    p.x -= SPPUSH[0] * d;
    p.y -= SPPUSH[1] * d;
    p.z -= SPPUSH[2] * d;
    const into = p.vx * SPPUSH[0] + p.vy * SPPUSH[1] + p.vz * SPPUSH[2];
    if (into < 0) ((p.vx -= SPPUSH[0] * into * 1.3), (p.vy -= SPPUSH[1] * into * 1.3), (p.vz -= SPPUSH[2] * into * 1.3));
    return into < -9 ? 2 : 1;
  }
  return 0;
}
// how far a point is from the face of a hull; SPPUSH: the way out
function hullGap(h, x, y, z) {
  const a = h.a, b = h.b, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], // prettier-ignore
    t = clamp(((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz), 0, 1),
    dx = x - a[0] - ux * t, dy = y - a[1] - uy * t, dz = z - a[2] - uz * t, l = len3(dx, dy, dz) || 1; // prettier-ignore
  SPPUSH[0] = dx / l;
  SPPUSH[1] = dy / l;
  SPPUSH[2] = dz / l;
  return l - h.r;
}
const SPYOU = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };

// ----- your hands on her -----
// what you ask of her now: on, right, up (at most 1 long), from keys, pad or thumb
function helmRead() {
  const k = KEYS, s = PLAYWITH.stick, p = PLAYWITH.pad, H = HELM, w = H.wish, D = p.down || H.pad, b = i => (D[i] ? 1 : 0), T = H.touch; // prettier-ignore
  const over = s && H.lock ? 1 : 0; // (a thumb, holding a raider: its up and down are hers)
  w[0] = (k.KeyW ? 1 : 0) - (k.KeyS ? 1 : 0) + (s && !over ? s.f : 0) + (p.f || 0);
  w[1] = (k.KeyD ? 1 : 0) - (k.KeyA ? 1 : 0) + (s ? s.s : 0) + (p.s || 0);
  w[2] = (k.KeyE ? 1 : 0) - (k.KeyQ ? 1 : 0) + b(12) - b(13) + (over ? s.f : 0);
  if (T && PLAYWITH.now === "touch" && (H.tick = (H.tick || 0) + 1) % 12 === 0) helmThumbsNow();
  const n = len3(w[0], w[1], w[2]);
  if (n > 1) ((w[0] /= n), (w[1] /= n), (w[2] /= n));
  H.roll = (k.KeyB ? 1 : 0) - (k.KeyZ ? 1 : 0) + b(5) - b(4);
  H.keyX = (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0);
  H.keyY = (k.ArrowUp ? 1 : 0) - (k.ArrowDown ? 1 : 0);
  const auto = PLAYWITH.now === "touch" && H.lock;
  H.fire = H.trig || !!k.KeyJ || b(7) || auto;
  helmOnce("dash", k.Space || b(0) || (T && T.dash), helmDash);
  helmOnce("brake", k.KeyC || b(1) || (T && T.brake), helmBrake);
  helmOnce("lock", k.KeyX || (T && T.lock), helmLock);
  helmOnce("view", k.KeyV || b(11) || (T && T.view), chaseTurn);
  helmOnce("hold", b(3), helmHold);
  helmOnce("net", k.KeyR || b(2) || (T && T.net), helmNet);
  helmOnce("dead", k.KeyT || b(15) || (T && T.dead), helmDead);
  helmOnce("next", k.Tab, helmNext);
  helmOnce("heavy", H.heavy || k.KeyK || b(6) || (T && T.heavy), helmHeavy);
  helmOnce("boostpad", b(10) || (T && T.boost), () => (H.boostOn = !H.boostOn));
  H.boostKey = !!(k.ShiftLeft || k.ShiftRight);
  if (H.away) H.fire = false;
  if (H.dead > 3.2 && !helmStory()) helmOnce("again", k.Space || k.KeyE || H.trig || b(0) || (T && T.dash), () => spFightAgain(Math.max(0, H.wave - 1))); // (from the ones who got you)
}
// call f as a button goes down
function helmOnce(name, down, f) {
  const was = HELM.keys[name];
  HELM.keys[name] = !!down;
  if (down && !was) f();
}
// a quick hop the way you push (back if you push nowhere); for most of it nothing hits you
function helmDash() {
  const H = HELM, w = H.wish, D = FLY.dash; // prettier-ignore
  if (H.dead || H.away || H.dashT >= 0 || H.dashWait > 0) return;
  if (H.en < D.cost) return sfx("dry", null, 0.5);
  helmSpend(D.cost);
  const n = len3(w[0], w[1], w[2]);
  for (let i = 0; i < 3; i++) H.dir[i] = n > 0.25 ? w[i] / n : i ? 0 : -1;
  H.dashT = 0;
  H.safe = D.safe;
  H.brakeT = -1;
  helmBlink();
  sfx("shipdash", null, 0.8);
}
// she stops hard and comes about: onto the raider that is furthest behind you, or right round
function helmBrake() {
  const H = HELM;
  if (H.dead || H.away || H.brakeT >= 0 || H.en < FLY.brake.cost) return;
  helmSpend(FLY.brake.cost);
  let best = null;
  for (const e of RAIDERS) if (e.on && e.d < 340 && e.off > 0.6 && (!best || e.off > best.off)) best = e;
  if (best) {
    H.brakeTo[0] = spTurn(Math.atan2(best.z - SPACE.ship.at[2], best.x - SPACE.ship.at[0]) - H.aim[0]);
    H.brakeTo[1] = Math.asin(clamp((best.y - SPACE.ship.at[1]) / best.d, -0.95, 0.95)) - H.aim[1];
    if (H.lock) H.lock = best;
    H.near = best;
  } else ((H.brakeTo[0] = Math.PI * (H.wish[1] < 0 ? -1 : 1)), (H.brakeTo[1] = -H.aim[1]));
  H.brakeT = 0;
  sfx("shipbrake", null, 0.8);
}
// a shot went by close: her coils drink it. Eight of them and the next heavy shot is loaded: no wait, no cost, and it goes through
function helmCharge() {
  const H = HELM;
  lean("ship.fire", 0.25);
  if (H.charge >= 1) return;
  H.charge += 1 / FLY.coils;
  if (H.charge < 0.999) return;
  H.charge = 1;
  H.full = 0.4;
  sfx("shieldup", null, 0.7);
}
function helmSpend(n) {
  HELM.en = Math.max(0, HELM.en - n);
  HELM.enT = FLY.en.wait;
}
function helmLock() {
  const H = HELM;
  if (H.lock) return void (H.lock = null);
  let best = null;
  for (const e of RAIDERS) if (e.on && e.d < FLY.lock.range && (!best || e.off < best.off)) best = e;
  H.lock = best;
  if (best) sfx("shiplock", null, 0.5);
}
// one button for it all (the pad's Y): hold the nearest, then the next one; the only one: let go
function helmHold() {
  const H = HELM, was = H.lock; // prettier-ignore
  if (!was) return helmLock();
  helmNext();
  if (H.lock === was) H.lock = null;
}
function helmNext() {
  let best = null;
  for (const e of RAIDERS) if (e.on && e !== HELM.lock && (!best || e.off < best.off)) best = e;
  if (best) ((HELM.lock = best), sfx("shiplock", null, 0.5));
}
function helmHeavy() {
  const H = HELM;
  const full = H.charge >= 1;
  if (H.dead || H.away || H.windT > 0 || (!full && (H.hcd > 0 || H.dashT >= 0 || H.en < FLY.heavy.en))) return;
  if (!full) helmSpend(FLY.heavy.en);
  H.windT = full ? 0.01 : FLY.heavy.wind;
  sfx("shipwind", null, 0.5);
}

// ----- flying: one step -----
const SHIPAIM = new Float64Array(3),
  SPLEADS = new Float64Array(3);
function helmFly(dt) {
  const H = HELM,
    S = SPACE.ship,
    w = H.wish,
    L = H.lock && H.lock.on ? H.lock : (H.lock = null);
  // turning: your eyes at once
  const take = 1 - Math.exp(-FLY.ease * dt);
  let ty = H.mx * take,
    tp = H.my * take;
  H.mx -= ty;
  H.my -= tp;
  H.rate[0] += (H.keyX * FLY.turn[0] * 0.7 - H.rate[0]) * (1 - Math.exp(-12 * dt));
  H.rate[1] += (H.keyY * FLY.turn[1] * 0.7 - H.rate[1]) * (1 - Math.exp(-12 * dt));
  ty += H.rate[0] * dt;
  tp += H.rate[1] * dt;
  if (H.brakeT >= 0) {
    const was = smooth(clamp(H.brakeT / FLY.brake.time, 0, 1)),
      k = smooth(clamp((H.brakeT += dt) / FLY.brake.time, 0, 1)) - was;
    ty += H.brakeTo[0] * k;
    tp += H.brakeTo[1] * k;
    if (H.brakeT >= FLY.brake.time) H.brakeT = -1;
  } else if (L) {
    // held on the target; a flick of the hand picks the next one, a long pull lets go
    H.flick = (H.flick + ty) * Math.exp(-7 * dt);
    if (Math.abs(H.flick) > FLY.lock.flick) ((H.flick = 0), helmNext(), (H.mx = 0));
    const dx = L.x - S.at[0], dy = L.y - S.at[1], dz = L.z - S.at[2], d = len3(dx, dy, dz) || 1, // prettier-ignore
      ey = spTurn(Math.atan2(dz, dx) - H.aim[0]),
      ep = Math.asin(clamp(dy / d, -0.97, 0.97)) - H.aim[1],
      off = len2(ey, ep) || 1e-6,
      go = Math.min(FLY.lock.max * dt, off * (1 - Math.exp(-FLY.lock.ease * dt))) / off;
    ty = ey * go;
    tp = ep * go;
  }
  H.aim[0] += ty;
  H.aim[1] = clamp(H.aim[1] + tp, -1.3, 1.3);
  H.turned += (ty / Math.max(dt, 1e-4) - H.turned) * (1 - Math.exp(-9 * dt));
  helmAxes();
  // the cabin after them
  const n = 1 - Math.exp(-FLY.nose * dt);
  S.yaw += (H.aim[0] - S.yaw) * n;
  S.pitch += (H.aim[1] - S.pitch) * n;
  // moving
  H.dashWait = Math.max(0, H.dashWait - dt);
  H.safe = Math.max(0, H.safe - dt);
  const push = len3(w[0], w[1], w[2]),
    boost = (H.boosting = (H.boostKey || (H.boostOn && push > 0.3)) && H.en > 0 && !H.dead);
  if (!boost && H.en <= 0) H.boostOn = false;
  if (boost) helmSpend(FLY.en.boost * dt);
  if (H.enT > 0) H.enT -= dt;
  else H.en = Math.min(100, H.en + FLY.en.back * dt);
  let a = w[0], b = w[1], c = w[2], top = FLY.cruise * (a < 0 ? 1 + a * (1 - FLY.back) : 1), go = push > 0.05 ? FLY.go : FLY.stop; // prettier-ignore
  if (boost) ((top = FLY.boost), push < 0.05 && (a = 1), (go = 4.5));
  if (L && a > 0) a *= clamp((L.d - 24) / 14, 0, 1);
  if (H.dashT >= 0) {
    const u = (H.dashT += dt) / FLY.dash.time;
    a = H.dir[0];
    b = H.dir[1];
    c = H.dir[2];
    top = FLY.dash.speed * (1 - u * u * 0.6);
    go = 26;
    if (u >= 1) ((H.dashT = -1), (H.dashWait = H.dashFree ? 0 : FLY.dash.wait), (H.dashFree = false));
  } else if (H.brakeT >= 0) ((top *= 0.15), (go = FLY.brake.stop));
  if (H.flung > 0) go = 0.6; // (the sling has her: 32)
  if (H.dead) ((top = 0), (go = 0.25));
  const k = 1 - Math.exp(-go * dt),
    v = S.vel;
  for (let i = 0; i < 3; i++) {
    const want = (SPAX.f[i] * a + SPAX.r[i] * b + SPAX.u[i] * c) * top,
      dv = (want - v[i]) * k;
    v[i] += dv;
    H.acc[i] = dv / Math.max(dt, 1e-4);
  }
  // the lane's end: she is drawn back
  const M = PLACE.space.middle, ex = S.at[0] - M[0], ey2 = S.at[1] - M[1], ez = S.at[2] - M[2], far = len3(ex, ey2, ez); // prettier-ignore
  if (far > FLY.edge) {
    const q = ((far - FLY.edge) * 1.4 * dt) / far;
    v[0] -= ex * q;
    v[1] -= ey2 * q;
    v[2] -= ez * q;
  }
  SPYOU.x = S.at[0] + v[0] * dt; SPYOU.y = S.at[1] + v[1] * dt; SPYOU.z = S.at[2] + v[2] * dt; SPYOU.vx = v[0]; SPYOU.vy = v[1]; SPYOU.vz = v[2]; // prettier-ignore
  const bump = hullPush(SPYOU, 5);
  if (bump === 2 && H.mercy <= 0) helmHit(SPPUSH[0], SPPUSH[1], SPPUSH[2], true);
  S.at[0] = SPYOU.x; S.at[1] = SPYOU.y; S.at[2] = SPYOU.z; v[0] = SPYOU.vx; v[1] = SPYOU.vy; v[2] = SPYOU.vz; // prettier-ignore
  // leaning: into a strafe and a turn, a little; as far as you like with the roll keys, and level again by herself
  const lean = -b * (H.dashT >= 0 ? 0.3 : 0.085) - clamp(H.turned, -2.5, 2.5) * 0.035;
  H.bank += (lean - H.bank) * (1 - Math.exp(-(H.dashT >= 0 ? 11 : 5) * dt));
  H.held = H.roll ? H.held - H.roll * 1.9 * dt : spTurn(H.held) * Math.exp(-1.6 * dt);
  S.roll = H.bank + H.held + (H.dead ? H.dead * 0.12 : 0);
  if (H.dead) ((H.aim[1] = Math.max(-0.5, H.aim[1] - dt * 0.05)), (H.aim[0] += dt * 0.12));
}
// the way your guns point from (x, y, z): ahead, but they lead a raider near your aim
function spGunWay(x, y, z, speed) {
  const S = SPACE.ship,
    e = HELM.lock || HELM.near;
  if (e && e.on && e.off < (HELM.lock ? 0.8 : 0.17)) {
    const t = len3(e.x - x, e.y - y, e.z - z) / speed;
    SHIPAIM[0] = e.x + (e.vx - S.vel[0]) * t - x;
    SHIPAIM[1] = e.y + (e.vy - S.vel[1]) * t - y;
    SHIPAIM[2] = e.z + (e.vz - S.vel[2]) * t - z;
  } else for (let i = 0; i < 3; i++) SHIPAIM[i] = HELM.sight[i] - (i ? (i > 1 ? z : y) : x);
  const l = len3(SHIPAIM[0], SHIPAIM[1], SHIPAIM[2]) || 1;
  for (let i = 0; i < 3; i++) SHIPAIM[i] /= l;
}
function helmGuns(dt) {
  const H = HELM,
    S = SPACE.ship,
    m = S.mat;
  H.near = null;
  for (const e of RAIDERS) if (e.on && (!H.near || e.off < H.near.off)) H.near = e;
  // your sight stands as far off as what you look at, so the shots go where it is, from the seat and from outside
  const e = H.lock || H.near;
  H.sightAt += ((e && e.off < 0.35 ? clamp(e.d, 40, 260) : 150) - H.sightAt) * (1 - Math.exp(-6 * dt));
  for (let i = 0; i < 3; i++) H.sight[i] = S.at[i] + SPAX.f[i] * H.sightAt;
  H.hcd = Math.max(0, H.hcd - dt);
  H.cd -= dt;
  if (H.windT > 0) {
    if ((H.windT -= dt) > 0) return;
    const x = S.at[0] + m[0] * 4 - m[4] * 1.1, y = S.at[1] + m[1] * 4 - m[5] * 1.1, z = S.at[2] + m[2] * 4 - m[6] * 1.1, F = FLY.heavy; // prettier-ignore
    spGunWay(x, y, z, F.speed);
    const s = spShotNew(x, y, z, SHIPAIM[0], SHIPAIM[1], SHIPAIM[2], F.speed, 0.9, SP_HEAVY, true);
    if (s) ((s.heavy = true), (s.dmg = H.charge >= 1 ? F.dmg * 2.6 : F.dmg), (s.vx += S.vel[0]), (s.vy += S.vel[1]), (s.vz += S.vel[2]));
    for (let i = 0; i < 3; i++) S.vel[i] -= SHIPAIM[i] * F.push;
    if (H.charge >= 1) ((H.charge = 0), s && ((s.full = true), (s.r = 1.5)), (H.joltV[0] -= 0.7), (H.hold = 0.05));
    H.hcd = F.wait;
    H.joltV[0] -= 0.9;
    H.lit = 0.5;
    spBitNew(0, x, y, z, S.vel[0], S.vel[1], S.vel[2], 0.13, 3, 8, 0.7, 1.4, 1.8);
    sfx("shipheavy", null, 0.9);
    return;
  }
  if (!H.fire || H.cd > 0 || H.dead) return;
  H.cd = FLY.cannon.every;
  H.side = -H.side;
  const q = 1.62 * H.side, h = -0.79, // prettier-ignore
    x = S.at[0] + m[0] * 3.9 + m[4] * h + m[8] * q, y = S.at[1] + m[1] * 3.9 + m[5] * h + m[9] * q, z = S.at[2] + m[2] * 3.9 + m[6] * h + m[10] * q; // prettier-ignore
  spGunWay(x, y, z, FLY.cannon.speed);
  const s = spShotNew(x, y, z, SHIPAIM[0], SHIPAIM[1], SHIPAIM[2], FLY.cannon.speed, 0.22, SP_MINE, true);
  if (s) ((s.dmg = FLY.cannon.dmg), (s.vx += S.vel[0]), (s.vy += S.vel[1]), (s.vz += S.vel[2]));
  spBitNew(0, x, y, z, S.vel[0], S.vel[1], S.vel[2], 0.06, 0.9, 6, 1.8, 1.1, 0.4);
  H.joltV[0] -= 0.05;
  H.lit = Math.max(H.lit, 0.14);
  sfx("shipgun", null, 0.4);
}
// a shot thrown back bends after the one it is for
function shotSeek(s, dt) {
  const e = s.seek, v = len3(s.vx, s.vy, s.vz), x = e.x - s.x, y = e.y - s.y, z = e.z - s.z, l = len3(x, y, z) || 1, k = 1 - Math.exp(-7 * dt); // prettier-ignore
  s.vx += ((x / l) * v - s.vx) * k;
  s.vy += ((y / l) * v - s.vy) * k;
  s.vz += ((z / l) * v - s.vz) * k;
}
// every shot in the air: on, into what it hits, and past you
function spShotsTick(dt) {
  const S = SPACE.ship,
    H = HELM,
    hulls = PLACE.space.hits;
  for (let i = 0; i < SPSHOTS.length; i++) {
    const s = SPSHOTS[i];
    if (!s.on) continue;
    s.age += dt;
    if ((s.life -= dt) <= 0) {
      s.on = false;
      continue;
    }
    if (s.wait > 0) {
      // hanging: it wakes and comes for you
      if ((s.wait -= dt) > 0) continue;
      spLeadYou(s.x, s.y, s.z, s.to, 0.45);
      s.vx = SPLEAD[0] * s.to;
      s.vy = SPLEAD[1] * s.to;
      s.vz = SPLEAD[2] * s.to;
    }
    if (s.mine) {
      if (s.seek && s.seek.on) shotSeek(s, dt);
      for (const e of RAIDERS) {
        if (!e.on) continue;
        // the nearest it comes to the raider in this step
        const x = s.x - e.x, y = s.y - e.y, z = s.z - e.z, vx = s.vx - e.vx, vy = s.vy - e.vy, vz = s.vz - e.vz, // prettier-ignore
          t = clamp(-(x * vx + y * vy + z * vz) / (vx * vx + vy * vy + vz * vz), 0, dt),
          r = e.K.at + (s.heavy ? 2 : 0);
        if ((x + vx * t) ** 2 + (y + vy * t) ** 2 + (z + vz * t) ** 2 > r * r * 0.55) continue;
        s.x += s.vx * t;
        s.y += s.vy * t;
        s.z += s.vz * t;
        s.on = false;
        raiderHurt(e, s);
        break;
      }
    } else {
      const x = s.x - S.at[0], y = s.y - S.at[1], z = s.z - S.at[2], vx = s.vx - S.vel[0], vy = s.vy - S.vel[1], vz = s.vz - S.vel[2], // prettier-ignore
        vv = vx * vx + vy * vy + vz * vz,
        T = -(x * vx + y * vy + z * vz) / vv, // when it is nearest you
        miss = T > 0 ? Math.sqrt((x + vx * T) ** 2 + (y + vy * T) ** 2 + (z + vz * T) ** 2) : 99,
        hit = FLY.core + s.r * 0.55;
      s.white = T > 0 && T < 0.9 && miss < hit;
      s.warn = s.white ? s.warn + dt : 0; // (how long it has been white: the tests ask)
      if (T > 0 && T <= dt && miss < hit) {
        const seen = -(vx * SPAX.f[0] + vy * SPAX.f[1] + vz * SPAX.f[2]) > 0.34 * Math.sqrt(vv); // (from outside your view it goes by: never a hit you could not see)
        if (H.safe > 0 || H.mercy > 0 || !seen) {
          if (H.safe > 0 && !s.near) ((s.near = true), H.dodged++);
        } else if (!H.dead) {
          s.on = false;
          const l = Math.sqrt(vv);
          H.fair[0] = Math.min(H.fair[0], s.age);
          H.fair[1] = Math.max(H.fair[1], Math.acos(clamp(-(vx * SPAX.f[0] + vy * SPAX.f[1] + vz * SPAX.f[2]) / l, -1, 1)));
          H.fair[2] = Math.min(H.fair[2], s.warn);
          helmHit(vx / l, vy / l, vz / l, false, s.c);
          continue;
        }
      } else if (T > 0 && T <= dt && miss < FLY.graze && !s.near && !H.dead) {
        s.near = true;
        H.en = Math.min(100, H.en + 5);
        H.dodged++;
        helmCharge();
        sfx("whizz", null, 0.45);
      }
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.z += s.vz * dt;
    for (let k = 0; k < hulls.length; k++) if (s.on && hullGap(hulls[k], s.x, s.y, s.z) < -1) ((s.on = false), spBurst(s.x + SPPUSH[0], s.y + SPPUSH[1], s.z + SPPUSH[2], SPPUSH[0] * 8, SPPUSH[1] * 8, SPPUSH[2] * 8, 6, 0.7)); // prettier-ignore
  }
}

// ----- being hit -----
// (x, y, z): the way the blow went
function helmHit(x, y, z, bump, c) {
  const H = HELM,
    S = SPACE.ship,
    m = S.mat;
  H.hits++;
  H.mercy = FLY.mercy;
  H.calm = 0;
  H.hold = 0.09;
  H.enT = 0.3;
  const a = x * m[0] + y * m[1] + z * m[2], b = x * m[4] + y * m[5] + z * m[6], d = x * m[8] + y * m[9] + z * m[10]; // prettier-ignore
  H.joltV[0] += a * 2.6;
  H.joltV[1] += b * 2.2 - 0.5;
  H.joltV[2] += d * 2.6;
  for (let i = 0; i < 3; i++) S.vel[i] = S.vel[i] * 0.5 + (i ? (i > 1 ? z : y) : x) * 20;
  H.hitC = c || SP_MINE;
  if (H.shield > 0 && !bump) {
    H.shield = 0;
    H.blue = 1;
    H.lit = 0.8;
    sfx("shieldhit", null, 0.9);
    return;
  }
  H.plates--;
  H.lit = 1.4;
  sfx("hullhit", null, 1);
  helmBreak(FLY.plates - H.plates);
  const px = S.at[0] - x * 4, py = S.at[1] - y * 4, pz = S.at[2] - z * 4; // prettier-ignore
  spBurst(px, py, pz, S.vel[0], S.vel[1], S.vel[2], 24, 0.22);
  if (H.plates > 0) return;
  H.dead = 0.001;
  H.lock = null;
  sfx("shiplost", null, 1);
}
// what is broken in the cabin after n plates are gone
function helmBreak(n) {
  const K = HELM.kit;
  if (!K) return;
  K.cracks.forEach((m, i) => (m.hidden = !(n > [0, 1, 3, 4][i])));
  K.plates.forEach((m, i) => (m.hidden = i >= FLY.plates - n));
  K.power.dead = n >= 2;
  K.flap.open ??= 0;
  K.flap.want = n >= 2 ? 1 : 0;
  K.steamOn = n >= 3;
  K.desk.on = n >= 3 ? 0.35 : 1;
  K.cabin.on = n >= 4 ? 0 : 1;
}
// what your hands are doing, eased so that it feels heavy. ctl: the stick's pitch and roll from rest, the throttle (-1 back .. 1 all
// the way), the trigger, the right thumb and the left one (0..1)
function helmControlsTick(dt) {
  const H = HELM,
    C = H.ctl,
    w = H.wish,
    on = H.on && !H.dead,
    heavy = 1 - Math.exp(-9 * dt),
    quick = 1 - Math.exp(-28 * dt);
  H.dashHeld = H.dashT >= 0 ? 0.22 : Math.max(0, H.dashHeld - dt); // (a dash is over before you see a thumb move)
  C[0] += ((on ? clamp(H.my * 2 + H.keyY * 0.1 - H.sway[0] * 0.03, -0.12, 0.12) : 0) - C[0]) * heavy;
  C[1] += ((on ? clamp(H.sway[1] * 0.14 + H.sway[2] * 0.11, -0.157, 0.157) : 0) - C[1]) * heavy;
  C[2] += ((!on ? 0 : H.boosting ? 1 : w[0] > 0 ? w[0] * 0.55 : w[0] * 0.93) - C[2]) * heavy;
  C[3] += ((on && H.fire ? 1 : 0) - C[3]) * quick;
  C[4] += ((on && (H.heavy || H.windT > 0) ? 1 : 0) - C[4]) * quick;
  C[5] += ((on && H.dashHeld > 0 ? 1 : 0) - C[5]) * quick;
}
// how far each control comes toward the middle, so that your hands stay in the picture on a screen taller than it is wide
const helmNarrow = () => clamp((1 - innerWidth / innerHeight) * 2, 0, 1) * 0.145;
// a control's matrix: leaned (yaw, pitch, roll) about its pivot, slid `slide` ahead, the middle of its grip HELM_ARM up it
function helmLean(m, R, pitch, roll, slide) {
  spacePose(m, R.at[0], R.at[1], R.at[2], R.yaw, pitch, roll);
  for (let i = 0; i < 3; i++) m[12 + i] += m[4 + i] * HELM_ARM;
  m[12] += slide;
  m[14] -= Math.sign(R.at[2]) * helmNarrow();
}
// a small part of a control: where the control is, moved x ahead and y up it
function helmPart(m, of, x, y) {
  m.set(of);
  for (let i = 0; i < 3; i++) m[12 + i] += of[i] * x + of[4 + i] * y;
}
// put the two controls, their trigger and buttons where ctl says, and your hands' goals with them
function helmControls(K) {
  const H = HELM,
    C = H.ctl,
    S = HELM_REST.stick,
    T = HELM_REST.lever,
    off = C[2] * 0.03, // (how far the throttle's grip is from the middle: half of it by leaning, half by sliding)
    held = H.on && !(CHASE.k > 0);
  helmLean(K.stick.mat, S, S.pitch + C[0], S.roll - C[1], 0);
  helmLean(K.lever.mat, T, T.pitch - (off * 0.5) / HELM_ARM, T.roll, off * 0.5);
  K.posts[0].mat[14] = -helmNarrow();
  K.posts[1].mat[14] = helmNarrow();
  helmPart(K.trigger.mat, K.stick.mat, -0.006 * C[3], 0);
  helmPart(K.stickTop.mat, K.stick.mat, 0, -0.004 * C[4]);
  helmPart(K.leverTop.mat, K.lever.mat, 0, -0.004 * C[5]);
  // (held, they are drawn among your hands, so that fingers go round them)
  if (K.stick.held !== held) for (const m of [K.stick, K.lever, K.trigger, K.stickTop, K.leverTop]) ((m.held = held), (m.told = null));
  for (let s = -1; s < 2; s += 2) if (H.grips[s]) helmGripSet(H.grips[s], s > 0 ? K.stick : K.lever, s);
}
// the cabin, every frame: what swings, sparks, glows and hangs
const SPRIG = new Float32Array(16);
function helmCabin(dt) {
  const H = HELM,
    K = H.kit,
    n = FLY.plates - H.plates,
    w = H.wish,
    ease = 1 - Math.exp(-11 * dt),
    calm = typeof SET !== "undefined" && SET.steady;
  // your hands move the stick and the lever
  H.sway[0] += ((H.on ? w[0] + (H.boosting ? 0.4 : 0) : 0) - H.sway[0]) * ease;
  H.sway[1] += ((H.on ? w[1] : 0) - H.sway[1]) * ease;
  H.sway[2] += ((H.on ? clamp(H.turned * 0.4, -1, 1) : 0) - H.sway[2]) * ease;
  helmControlsTick(dt);
  helmControls(K);
  // the faces
  K.shield.hidden = H.shield < 1 && !(H.calm > FLY.shield - 1.4 && Math.floor(H.t * 5) % 2);
  K.power.hidden = K.power.dead ? Math.floor(H.t * 3.1) % 5 > 0 : false;
  { // (the bar of the drive shrinks toward its left end)
    const m = K.power.mat, l = K.right.mat, q = Math.max(0.02, H.en / 100); // prettier-ignore
    for (let i = 0; i < 3; i++) ((m[8 + i] = l[8 + i] * q), (m[12 + i] = l[12 + i] - l[8 + i] * 0.32 * (1 - q)));
  }
  let b = 0;
  for (const e of RAIDERS) {
    if (!e.on || b >= K.blips.length || e.d > 420) continue;
    const m = K.blips[b++],
      dx = e.x - SPACE.ship.at[0], dz = e.z - SPACE.ship.at[2], r = Math.min(RADAR.r * 0.97, (Math.sqrt(dx * dx + dz * dz) / 300) * RADAR.r), a = Math.atan2(dz, dx) - H.aim[0]; // prettier-ignore
    m.hidden = e.wind > 0 && Math.floor(H.t * 10) % 2 === 0;
    const D = K.dish.mat, x = Math.cos(a) * r, z = Math.sin(a) * r, h = clamp((e.y - SPACE.ship.at[1]) / 1100, -0.1, 0.1), t = m.thread; // prettier-ignore
    for (let i = 0; i < 3; i++) ((t.mat[12 + i] = D[12 + i] + D[i] * x + D[8 + i] * z), (m.mat[12 + i] = t.mat[12 + i] + (i === 1 ? h : 0)));
    t.hidden = m.hidden;
  }
  for (; b < K.blips.length; b++) K.blips[b].hidden = K.blips[b].thread.hidden = true;
  K.bowl.on = n >= 4 ? 0.3 : 0.8 + 0.2 * Math.sin(H.t * 2.3);
  // sparks, the plate on its hinge, steam
  if (n >= 1) K.sparkL(dt);
  if (n >= 2) K.sparkR(dt);
  if (K.steamOn) K.smoke(dt);
  else for (const m of K.puffs) m.hidden = true;
  const f = K.flap;
  f.v = (f.v || 0) + ((f.want ? 1.25 : 0) - (f.open || 0)) * 60 * dt - (f.v || 0) * 3.2 * dt - H.joltV[1] * dt * 3;
  f.open = Math.max(0, (f.open || 0) + f.v * dt);
  spacePose(f.mat, 1.98, 2.1, 1.02, 0, f.open, 0);
  // lamps: the red one breathes, hits throw their light in
  K.red.on = n >= 3 ? (calm ? 0.8 : 0.62 + 0.38 * Math.sin(H.t * 4.4)) : 0;
  H.lit = Math.max(0, H.lit - dt * (H.lit > 0.5 ? 3 : 1.6));
  K.burst.on = Math.min(1, H.lit);
  const c = H.blue > 0.05 ? SP_SHIELD : SP_HOT;
  for (let i = 0; i < 3; i++) K.burst.burn[i] = c[i];
  helmSun(K.sun);
}
const SP_SHIELD = [0.3, 0.65, 1.2],
  SP_HOT = [1.2, 0.6, 0.22],
  SUNL = { d: new Float64Array(3), was: new Float64Array(3), r: new Float64Array(3), u: new Float64Array(3), b: new Float64Array(3), lens: null, view: new Float32Array(16) };
// the far light through the glass: its lamp stands outside, on the side the light comes from, and its shadows move over the cabin
function helmSun(l) {
  const m = SPACE.ship.mat,
    s = SPACE.sun,
    Q = SUNL,
    d = Q.d;
  for (let i = 0; i < 3; i++) d[i] = m[i * 4] * s[0] + m[i * 4 + 1] * s[1] + m[i * 4 + 2] * s[2];
  l.on = clamp(d[0] * 2.2 + 0.5, 0, 1) * clamp((0.93 - d[1]) * 4, 0, 1) * (HELM.away ? clamp((SPACE.ship.at[0] - BAY_AT[0] - DOCK.x1) / 9, 0, 1) : 1); // (none in the bay)
  if (l.on < 0.01 || Math.abs(d[0] - Q.was[0]) + Math.abs(d[1] - Q.was[1]) + Math.abs(d[2] - Q.was[2]) < 0.012) return;
  for (let i = 0; i < 3; i++) ((Q.was[i] = d[i]), (Q.b[i] = d[i]), (l.dir[i] = -d[i]), (l.at[i] = d[i] * 3.6 + (i ? (i > 1 ? 0 : 1.35) : 1.7)));
  const k = len2(d[0], d[2]) || 1;
  Q.r[0] = d[2] / k;
  Q.r[1] = 0;
  Q.r[2] = -d[0] / k;
  Q.u[0] = d[1] * Q.r[2];
  Q.u[1] = d[2] * Q.r[0] - d[0] * Q.r[2];
  Q.u[2] = -d[1] * Q.r[0];
  Q.lens ||= matLens((l.cone * Math.PI) / 180, 1, 0.05, l.reach);
  matMul(Q.lens, matView(l.at, Q.r, Q.u, Q.b, Q.view), l.mat);
  l.stale = true;
}

// ----- the fight -----
const SPFIGHTS = {
  // it builds: one alone; two that work together; then the one they answer to. after: seconds once the sky is empty
  first: [
    { at: 2.5, kinds: ["scout"], far: 250, side: -0.25, up: 0.1, say: "Something is coming up the lane. No lamps." },
    { after: 3.5, kinds: ["hook", "kite"], far: 240, side: 0.6, up: 0.12, say: "Two more. One from each side." },
    { after: 4.5, kinds: ["lance"], far: 270, side: 0.1, up: 0.2, say: "One alone. The others were only sent ahead of it." },
  ],
};
function spFightStart(id) {
  const H = HELM;
  Object.assign(H, { raid: id, wave: 0, t: 0, dead: 0, won: 0, shield: 1, plates: FLY.plates, en: 100, mercy: 0, calm: 9, lock: null, dodged: 0, hits: 0, lit: 0, blue: 0, dashT: -1, brakeT: -1, held: 0, bank: 0, boostOn: false, windT: 0, hold: 0, blastT: 0, charge: 0, full: 0, quiet: 0, away: null, sling: 0, slung: false, flung: 0, slow: 0, world: 1, netT: -1, netRest: 0, caught: 0 });
  ((H.fair[0] = H.fair[2] = 9), (H.fair[1] = 0)); // of all hits: the youngest shot, the furthest from the middle of your view, the shortest warning // prettier-ignore
  for (const e of RAIDERS) ((e.on = false), (e.thing.hidden = true));
  for (const s of SPSHOTS) s.on = false;
  for (const b of SPBITS) b.life = 0;
  helmBreak(0);
  // (both craft go to the card now, not in the middle of the fight)
  for (const w of SPFIGHTS[id] || []) for (const k of w.kinds) { const e = raiderNew(k, 0, -5000, 0); e.on = false; e.thing.hidden = true; } // prettier-ignore
}
// is this the ambush of the story? Then losing it is no end: she lies dead in the lane, and the big ship comes for you all the same (39b-fall)
const helmStory = () => QUEST.on && QUEST.step === "raid" && PLACE.id === "lane";
// the whole fight again; `wave`: from that wave on (0 the first), and the ones before it stay beaten
function spFightAgain(wave = 0) {
  const S = SPACE.ship;
  S.at.fill(0);
  S.vel.fill(0);
  HELM.aim.fill(0);
  S.yaw = S.pitch = S.roll = 0;
  HELM.seed = 7;
  spFightStart(HELM.raid);
  if (wave > 0) ((HELM.wave = wave), (HELM.quiet = (SPFIGHTS[HELM.raid][wave].after || 0) - 2)); // (they are there in two seconds)
}
// what your hands can do, for whoever has not fought in her yet
const helmHands = () => PLAYWITH.now === "touch" ? "Left thumb moves her, Dash gets her out of the way.<br>Hold: your guns fire at the one you hold." : PLAYWITH.now === "pad" ? padSay("The left stick moves her, {A} dashes.<br>{RT} fires, {LT} fires heavy. {Y} locks on.") : "W A S D moves her, Space dashes.<br>Left mouse fires, right fires heavy. X locks on."; // prettier-ignore
function spFightTick(dt) {
  const H = HELM,
    F = SPFIGHTS[H.raid];
  if (!F) return;
  H.t += dt;
  if (H.dead) {
    const was = H.dead;
    H.dead += dt;
    if (helmStory()) return;
    if (was < 1.2 && H.dead >= 1.2) hudTell("She is lost.", 3);
    if (was < 3.4 && H.dead >= 3.4) hudTell(PLAYWITH.now === "touch" ? "Tap Dash to try again." : PLAYWITH.now === "pad" ? padSay("Press {A} to try again.") : "Press Space to try again.", 30);
    return;
  }
  const alone = !RAIDERS.some(e => e.on);
  H.quiet = alone ? H.quiet + dt : 0;
  if (H.wave < F.length) {
    const w = F[H.wave];
    if (w.at ? H.t > w.at : H.quiet > w.after) {
      const S = SPACE.ship;
      w.kinds.forEach((k, i) => {
        const a = H.aim[0] + (i ? -w.side : w.side);
        raiderNew(k, S.at[0] + Math.cos(a) * w.far, S.at[1] + w.far * w.up, S.at[2] + Math.sin(a) * w.far);
      });
      hudTell(H.wave || H.taught ? w.say : `${w.say}<br><small>${helmHands()}</small>`, H.wave || H.taught ? 4 : 9);
      if (!H.wave) H.taught = true; // (once each time you play)
      sfx("shipalarm", null, 0.6);
      H.wave++;
    }
    return;
  }
  if (!H.won && alone) {
    H.won = H.t;
    H.lock = null;
    hudTell(H.plates === FLY.plates ? "They are gone. Not a mark on her." : "They are gone. She will need mending.", 5);
  }
}

// ----- one frame of it all -----
function helmTick(dt) {
  const H = HELM,
    S = SPACE.ship;
  if (!H.kit) return;
  H.k = clamp(H.k + (H.on ? dt : -dt) * 1.4, 0, 1);
  if (H.on) helmRead();
  else H.wish.fill(0);
  const still = H.hold > 0; // (a hard hit freezes everything for a blink)
  H.hold = Math.max(0, H.hold - dt);
  if (!still)
    for (let left = dt; left > 1e-6; left -= 1 / 120) {
      const q = Math.min(left, 1 / 120);
      if (H.on) {
        if (H.away) {
          departFly(q); // (leaving the berth: 34)
          continue;
        }
        helmFly(q);
        pilotTick(q);
        helmGuns(q);
      } else {
        // nobody at the helm: she drifts, turning a little
        S.yaw += q * 0.004;
        for (let i = 0; i < 3; i++) ((S.vel[i] *= Math.exp(-0.15 * q)), (S.at[i] += S.vel[i] * q));
        H.aim[0] = S.yaw;
        H.aim[1] = S.pitch;
        S.roll *= Math.exp(-0.8 * q);
        helmAxes();
      }
      for (let i = 0; i < RAIDERS.length; i++) if (RAIDERS[i].on) raiderTick(RAIDERS[i], q * H.world);
      spShotsTick(q * H.world);
      H.mercy = Math.max(0, H.mercy - q);
      H.calm += q;
      if (H.shield < 1 && H.calm > FLY.shield && !H.dead) ((H.shield = 1), sfx("shieldup", null, 0.5));
    }
  const dw = dt * H.world;
  if (!still) for (const b of SPBITS) if (b.t < b.life) ((b.t += dw), (b.x += b.vx * dw), (b.y += b.vy * dw), (b.z += b.vz * dw), (b.w += b.grow * dw)); // prettier-ignore
  spacePose(S.mat, S.at[0], S.at[1], S.at[2], S.yaw, S.pitch, S.roll);
  // the head on its neck: thrown by blows and by the drive, back on a spring
  for (let i = 0; i < 3; i++) {
    const col = i * 4,
      g = S.mat[col] * H.acc[0] + S.mat[col + 1] * H.acc[1] + S.mat[col + 2] * H.acc[2];
    H.joltV[i] += (-H.jolt[i] * 190 - H.joltV[i] * 17 - (still || !H.on ? 0 : clamp(g, -320, 320) * 0.0125)) * Math.min(dt, 0.033);
    H.jolt[i] = clamp(H.jolt[i] + H.joltV[i] * Math.min(dt, 0.033), -0.07, 0.07);
  }
  H.blue = Math.max(0, H.blue - dt * 1.5);
  H.mark = Math.max(0, (H.mark || 0) - dt);
  H.blastT = Math.max(0, (H.blastT || 0) - dt);
  if (H.raid) spFightTick(dt);
  helmCabin(dt);
  chaseTick(dt);
  helmHum();
}
// what of it all is drawn in space (30 calls it, first thing in a frame)
function helmDraw(time) {
  const H = HELM,
    S = SPACE,
    U = S.up, R = S.right, E = S.eye; // prettier-ignore
  for (const l of PLACE.space.lights) if (l.fail) l.on = spNoise(time * (0.6 + l.fail), l.at[0]) > l.fail * 0.55 ? 1 : 0.12;
  if (H.blastT > 0) spaceLight(H.blast[0], H.blast[1], H.blast[2], 150, 5 * H.blastT, 2.3 * H.blastT, 0.8 * H.blastT);
  for (let i = 0; i < SPBITS.length; i++) {
    const b = SPBITS[i];
    if (b.t >= b.life) continue;
    const u = b.t / b.life,
      k = 1 - u;
    if (b.k === 4) spaceSprite(4, b.x, b.y, b.z, b.x - b.vx * 0.045 * k, b.y - b.vy * 0.045 * k, b.z - b.vz * 0.045 * k, b.w * k + 0.02, b.r * k * 1.4, b.g * k * 1.2, b.b * k);
    else spaceSprite(b.k, b.x, b.y, b.z, b.x, b.y, b.z, b.w, b.r, b.g, b.b, b.k === 3 ? b.a * k * Math.min(1, u * 8) : b.a * k);
  }
  for (const e of RAIDERS) {
    if (!e.on) continue;
    const m = e.thing.mat,
      on = e.stagT > 0 ? (Math.floor(time * 13) % 3 ? 0.15 : 0.8) : e.open > 0 ? 0.35 : 1,
      wide = e.kind === "hook" ? 5.6 : 2.6,
      sp = 2.5 + on * 5;
    for (let q = -1; q < 2; q += 2) {
      const x = e.x - m[0] * 6.5 + m[8] * wide * q, y = e.y - m[1] * 6.5 + m[9] * wide * q, z = e.z - m[2] * 6.5 + m[10] * wide * q; // prettier-ignore
      spaceSprite(4, x, y, z, x - m[0] * sp, y - m[1] * sp, z - m[2] * sp, 0.5, 1.2 * on, 0.42 * on, 0.1 * on);
      spaceSprite(0, x, y, z, x, y, z, 3.2, 0.6 * on, 0.2 * on, 0.05 * on);
    }
    spaceLight(e.x - m[0] * 7, e.y - m[1] * 7, e.z - m[2] * 7, 30, 1.6 * on, 0.6 * on, 0.15 * on);
    if (e.wind > 0 || (e.gun && e.gun.heavy)) {
      // it winds up: a light in the colour of what comes, growing, rings closing in on it
      const c = SP_RGB[e.gun.p],
        k = e.gun.heavy ? 1 - e.wind / SP_WIND : 0.35,
        x = e.x + m[0] * 9, y = e.y + m[1] * 9, z = e.z + m[2] * 9; // prettier-ignore
      spaceSprite(0, x, y, z, x, y, z, 2.5 + k * 5, c[0] * 1.6, c[1] * 1.6, c[2] * 1.6, 0.4 + k * 0.8);
      spaceSprite(1, x, y, z, x, y, z, 0.6 + k * 1.6, c[0], c[1], c[2]);
      if (e.gun.heavy && e.wind > 0) spaceSprite(2, x, y, z, x, y, z, 3 + (e.wind / SP_WIND) * 16, c[0], c[1], c[2], 1.6 * k);
      spaceLight(x, y, z, 60, c[0] * 2.4 * k, c[1] * 2.4 * k, c[2] * 2.4 * k);
    } else if (e.open > 0 && Math.random() < 0.3) spBitNew(3, e.x + spWild(4), e.y + 1.5, e.z + spWild(4), e.vx + spWild(3), e.vy + 6, e.vz + spWild(3), 0.9, 1, 3, 0.2, 0.2, 0.23, 0.5); // (it vents)
  }
  let glows = 0;
  for (let i = 0; i < SPSHOTS.length; i++) {
    const s = SPSHOTS[i];
    if (!s.on) continue;
    if (s.mine) spaceSprite(4, s.x, s.y, s.z, s.x - s.vx * (s.heavy ? 0.035 : 0.016), s.y - s.vy * (s.heavy ? 0.035 : 0.016), s.z - s.vz * (s.heavy ? 0.035 : 0.016), s.r, s.c[0], s.c[1], s.c[2]);
    else {
      spaceSprite(1, s.x, s.y, s.z, s.x, s.y, s.z, s.r * 1.9, s.c[0], s.c[1], s.c[2], s.white ? 2 : 1);
      if (glows++ % 6 === 0) spaceLight(s.x, s.y, s.z, 26, s.c[0] * 0.9, s.c[1] * 0.9, s.c[2] * 0.9);
    }
  }
  chaseDraw(time);
  if (H.on) glassDraw(time);
  if (!H.on || H.k < 0.9 || H.dead || H.away) return;
  // your sight: a small ring where you look, a mark round the raider you hold, a tick where one is outside your view
  const hot = H.mark > 0, a0 = H.sight, D = 60 / Math.max(len3(a0[0] - E[0], a0[1] - E[1], a0[2] - E[2]), 1), x = E[0] + (a0[0] - E[0]) * D, y = E[1] + (a0[1] - E[1]) * D, z = E[2] + (a0[2] - E[2]) * D; // (60 m off, on the line from your eye to it) // prettier-ignore
  spaceSprite(2, x, y, z, x, y, z, hot ? 1.5 : 1.15, hot ? 2.4 : 1.2, hot ? 1.6 : 0.85, hot ? 0.9 : 0.5, 0.8);
  pilotDraw(x, y, z, time);
  if (H.windT > 0) spaceSprite(2, x, y, z, x, y, z, 1.4 + 9 * H.windT, 0.5, 1.2, 1.6, 0.9);
  for (const e of RAIDERS) {
    if (!e.on) continue;
    const held = e === H.lock, dx = e.x - E[0], dy = e.y - E[1], dz = e.z - E[2], a = dx * R[0] + dy * R[1] + dz * R[2], b = dx * U[0] + dy * U[1] + dz * U[2], c = dx * S.fwd[0] + dy * S.fwd[1] + dz * S.fwd[2]; // prettier-ignore
    if (c > 0 && Math.abs(a) < c * 0.95 && Math.abs(b) < c * 0.6) {
      const k = 1 - 12 / Math.max(e.d, 13), w = Math.max(9, e.d * 0.05) * k; // prettier-ignore
      if (held || e.d > 110) spaceSprite(5, E[0] + dx * k, E[1] + dy * k, E[2] + dz * k, E[0] + dx * k, E[1] + dy * k, E[2] + dz * k, w, 1.3, held ? 0.75 : 0.35, 0.3, held ? 0.85 : 0.5);
      if (held) {
        const v = FLY.cannon.speed, t = e.d / v, vv = S.ship.vel; // (where to shoot)
        const px = e.x + (e.vx - vv[0]) * t, py = e.y + (e.vy - vv[1]) * t, pz = e.z + (e.vz - vv[2]) * t; // prettier-ignore
        spaceSprite(2, px, py, pz, px, py, pz, e.d * 0.007, 1.4, 1.1, 0.7, 0.9);
      }
      continue;
    }
    const l = len2(a, b) || 1, ca = a / l, cb = b / l, q = 10, warn = e.wind > 0 && Math.floor(time * 8) % 2 ? 3 : 1.2; // prettier-ignore
    const X = E[0] + S.fwd[0] * q + R[0] * ca * 4.6 + U[0] * cb * 3.4, Y = E[1] + S.fwd[1] * q + R[1] * ca * 4.6 + U[1] * cb * 3.4, Z = E[2] + S.fwd[2] * q + R[2] * ca * 4.6 + U[2] * cb * 3.4; // prettier-ignore
    spaceSprite(4, X, Y, Z, X + (R[0] * ca + U[0] * cb) * 0.45, Y + (R[1] * ca + U[1] * cb) * 0.45, Z + (R[2] * ca + U[2] * cb) * 0.45, 0.05, warn, 0.3 * warn, 0.1);
  }
  // the shield: a ripple over the glass
  if (H.blue > 0.02 && !CHASE.out) {
    const g = H.blue, X = E[0] + S.fwd[0] * 5, Y = E[1] + S.fwd[1] * 5, Z = E[2] + S.fwd[2] * 5; // prettier-ignore
    spaceSprite(2, X, Y, Z, X, Y, Z, 1 + (1 - g) * 6, 0.4, 1, 1.8, g * 1.4);
    spaceSprite(2, X, Y, Z, X, Y, Z, 0.4 + (1 - g) * 4.4, 0.3, 0.7, 1.4, g);
    spaceSprite(0, X, Y, Z, X, Y, Z, 8, 0.12, 0.3, 0.6, g * g);
  }
}
const spNoise = (t, s) => Math.sin(t * 7.3 + s) * 0.5 + Math.sin(t * 17.1 + s * 3) * 0.3 + 0.5;

// ----- sitting down and getting up -----
function helmReady(kit) {
  const H = HELM,
    S = SPACE.ship;
  H.kit = kit;
  H.away = null;
  H.on = false;
  H.k = 0;
  vecTo(SPACE.seat, HELM_EYE);
  S.at.fill(0);
  S.vel.fill(0);
  S.yaw = S.pitch = S.roll = 0;
  H.aim.fill(0);
  H.jolt.fill(0);
  H.joltV.fill(0);
  H.seed = 7;
  helmAxes();
  PLACE.space.draw = helmDraw;
  spFightStart(PLACE.raid || null);
  if (!PLACE.raid) for (const s of SPSHOTS) s.on = false;
  helmThumbs();
  helmTick(1 / 120);
}
function helmSit(quick) {
  const H = HELM,
    c = bodyCam(1);
  for (let i = 0; i < 3; i++) H.from[i] = c.eye[i];
  H.from[3] = spTurn(BODY.yaw);
  H.from[4] = BODY.pitch;
  H.on = true;
  H.k = quick ? 1 : 0;
  BODY.gaze = null;
  BODY.vx = BODY.vz = BODY.pace = 0;
  BODY.low = 0;
  lowSet(false);
  H.mx = H.my = 0;
  for (const [s, m] of [[1, "stick"], [-1, "lever"]]) handTouch(s, helmGrip(H.kit[m], s), quick ? 0.01 : 0.9); // prettier-ignore
  $("dot").style.visibility = "hidden";
  helmThumbs();
}
function helmRise() {
  const H = HELM;
  if (!H.on || H.k < 1) return;
  if (RAIDERS.some(e => e.on) || (H.away && H.away.t > 0.4) || (H.raid && !H.won)) return hudTell("Not now.", 1.5);
  if (CHASE.k > 0) return void (CHASE.rise = true); // (in through the roof first)
  H.on = false;
  handFree(1, 0.5);
  handFree(-1, 0.5);
  bodyPlace(0.4, 0.95, 0);
  $("dot").style.visibility = "";
  helmThumbs();
}
// a hand round a grip: it goes where the grip goes. The goal carries its own pose, set again whenever the controls move
function helmGrip(m, s) {
  const G = HELM_GRIPS[s > 0 ? "stick" : "lever"],
    pose = poseKept(),
    F = FORMS.grip,
    wrap = gearWrap(G.r).curl;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) pose.curl[i][j] = wrap[i][j];
  for (let j = 0; j < 3; j++) pose.thumb[j] = F.thumb[j];
  Object.assign(pose, { at: [0, 0, 0], n: pose.f.y });
  const goal = (HELM.grips[s] = { form: "helm", pose, at: pose.at, n: pose.n, soon: 0.75, carved: "" });
  helmGripSet(goal, m, s);
  return goal;
}
// write a hand's pose from where its control is (08b: the palm's own axes on a grip), and pick the shape its fingers have now
function helmGripSet(goal, m, s) {
  const G = HELM_GRIPS[s > 0 ? "stick" : "lever"],
    { pose } = goal,
    f = pose.f,
    M = m.mat,
    C = HELM.ctl,
    w = helmWrist(G.r);
  for (let i = 0; i < 3; i++) {
    pose.at[i] = M[12 + i];
    f.p[i] = M[12 + i] + M[i] * w[0] + M[4 + i] * w[1] + M[8 + i] * w[2] * s;
    f.x[i] = M[i];
    f.y[i] = M[8 + i] * s;
    f.z[i] = -M[4 + i] * s;
  }
  if (s > 0) goal.carved = C[3] > 0.5 ? (C[4] > 0.5 ? "stick11" : "stick10") : C[4] > 0.5 ? "stick01" : "stick00";
  else goal.carved = C[5] > 0.5 ? "lever01" : "lever00";
}
// your eyes in the seat
const FLYCAM = { fov: 1.2 };
function helmCam(C) {
  const H = HELM,
    S = SPACE.ship,
    k = smooth(H.k),
    e = C.eye,
    calm = SET.steady ? 0.3 : 1;
  const y = H.aim[0] - S.yaw, p = H.aim[1] - S.pitch; // prettier-ignore
  for (let i = 0; i < 3; i++) e[i] = lerp(H.from[i], HELM_EYE[i] + H.jolt[i] * calm, k);
  if (CHASE.k > 0) ((e[1] += 0.98 * smooth(Math.min(1, CHASE.k / CHASE.cut))), (e[0] -= 0.12 * Math.min(1, CHASE.k / CHASE.cut))); // (up through the roof)
  C.yaw = lerp(H.from[3], y, k);
  C.pitch = lerp(H.from[4], p - 0.0, k);
  C.roll = -H.bank * 0.35 * k + H.jolt[2] * 0.25 * calm;
  FLYCAM.fov += ((H.away && H.away.k === "burn" ? 1.36 : H.boosting || H.dashT >= 0 || H.flung > 0 ? 1.29 : H.slow > 0 ? 1.12 : 1.2) - FLYCAM.fov) * 0.09;
  C.fov = lerp(1.12, innerWidth < innerHeight ? 1.4 : FLYCAM.fov, k);
  // (in the story you black out for a breath and come to: it goes on from here)
  C.fade = H.dead && helmStory() ? 1 - 0.75 * clamp(H.dead * 1.4 - 0.4, 0, 1) * clamp((4.6 - H.dead) / 2, 0, 1) : H.dead > 2.2 ? clamp(1 - (H.dead - 2.2) * 0.9, 0.12, 1) : 1;
  BODY.x = e[0];
  BODY.z = e[2];
  return C;
}
// your body in the seat: hips on it, boots on the pedals (08c holds the rest together)
const HELM_BODY = { yaw: 0, hip: [0.98, 0.655, 0], knee: [0.35, 1, 0], spread: 0.3, feet: { 1: [0, 0, 0, 0], "-1": [0, 0, 0, 0] } };
SELF_HOLDERS.push(() => {
  const H = HELM, B = HELM_BODY, k = smooth(clamp(H.k * 1.15, 0, 1)); // prettier-ignore
  if (!H.on) return null;
  // (from where you stood you walk to the seat, and there your boots come off the deck one after the other)
  const gx = 0.98 - H.from[0], gz = -H.from[2], far = len2(gx, gz), go = 1 - smooth(clamp(H.k * 2 - 0.9, 0, 1)); // prettier-ignore
  for (let s = -1; s < 2; s += 2) {
    const f = B.feet[s], q = smooth(clamp(H.k * 2.6 - (s > 0 ? 1 : 1.35), 0, 1)), push = H.sway[1] * 0.022 * s; // prettier-ignore
    const at = ((far * k) / 0.7) * Math.PI + (s > 0 ? 0 : Math.PI), step = (Math.cos(at) * 0.26 * Math.min(1, far) * go) / Math.max(far, 0.1); // prettier-ignore
    f[0] = lerp(H.from[0] + gx * k + gx * step, 1.79 + push, q);
    f[1] = lerp(SELF.ankle + Math.max(0, -Math.sin(at)) * 0.08 * go, 0.17, q) + Math.sin(Math.PI * q) * 0.16;
    f[2] = lerp(H.from[2] + gz * k + gz * step + 0.1 * s, 0.15 * s, q);
    f[3] = -0.5 * q;
  }
  B.hip[0] = lerp(H.from[0] - 0.05, 0.98, k);
  B.hip[1] = lerp(0.95, 0.655, k);
  B.hip[2] = lerp(H.from[2], 0, k);
  B.yaw = lerp(H.from[3], 0, k);
  return B;
});
// (while you sit, these stand in for the walker's own; they are plain functions of 08, 08c and 10, and are called through)
{
  const step = bodyStep, cam = bodyCam; // prettier-ignore
  bodyStep = dt => (HELM.on ? undefined : step(dt));
  bodyCam = t => (HELM.on ? helmCam(CAMERA) : cam(t));
  // 10-main comes later in the page: its lookBy is caught once the page stands
  addEventListener("DOMContentLoaded", () => {
    const l = lookBy;
    lookBy = (x, y) => (HELM.on ? ((HELM.mx += x), (HELM.my += SET.flip ? y : -y)) : l(x, y));
    // "Start" and "Start over" in a place with space behind its glass: go on here, not back to the bunk
    const fresh = playFresh;
    playFresh = () => {
      if (!PLACE.space || QUEST.on) return fresh();
      if (HELM.raid) spFightAgain();
      playGo();
    };
  });
}
addEventListener("mousedown", e => {
  if (!HELM.on || !PLAYING) return;
  if (e.button === 2) HELM.heavy = true;
  else HELM.trig = true;
});
addEventListener("mouseup", e => (e.button === 2 ? (HELM.heavy = false) : (HELM.trig = false)));
addEventListener("blur", () => (HELM.trig = HELM.heavy = false));
addEventListener("keydown", e => HELM.on && PLAYING && e.code === "KeyF" && !e.repeat && helmRise());
// buttons for thumbs, only while you fly, and only those that do something now (`when`): in a quiet sky two of them. Close to the corner where the
// thumb lies: dash, heavy, boost; turn, hold and catch in an arc over them. While you hold a raider the left thumb's up and down are hers too
// (she keeps her distance by herself). [id, words, from the right, from the bottom, size, when]
const thFight = () => HELM.near && !HELM.away && !HELM.dead;
const THUMBS = [
  ["dash", "Dash", 4, 4, 68, () => !HELM.away],
  ["heavy", "Heavy", 78, 4, 54, () => thFight()],
  ["boost", "Boost", 138, 4, 48, () => !HELM.dead && !(HELM.away && HELM.away.k !== "out")],
  ["brake", "Turn", 4, 78, 50, () => thFight()],
  ["lock", "Hold", 62, 66, 48, () => thFight()],
  ["net", "Catch", 116, 58, 48, () => thFight() && skill("throw")],
  ["dead", "Dark", 170, 58, 48, () => thFight() && skill("deadship")],
  ["view", "", 0, 0, 40, () => !HELM.dead],
]; // prettier-ignore
function helmThumbs() {
  let box = $("fthumbs");
  if (!box) {
    box = document.createElement("div");
    box.id = "fthumbs";
    box.style.cssText = "position:absolute;inset:0;pointer-events:none";
    const T = (HELM.touch = { dash: false, brake: false, lock: false, heavy: false, boost: false, net: false, dead: false, view: false });
    for (const [id, name, x, y, s, when] of THUMBS) {
      const b = document.createElement("button"), view = id === "view", rest = "rgb(8 9 14/.28)"; // prettier-ignore
      b.dataset.id = id;
      b.when = when;
      if (view) (b.setAttribute("aria-label", "Look from outside"), (b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 4l3 9 5 4-8-1-8 1 5-4z"/></svg>'));
      else b.textContent = name;
      const place = view ? "right:calc(max(6px,env(safe-area-inset-right)) + 56px);top:max(8px,env(safe-area-inset-top))" : `right:calc(max(6px,env(safe-area-inset-right)) + ${x}px);bottom:calc(max(6px,env(safe-area-inset-bottom)) + ${y}px)`;
      b.style.cssText = `position:absolute;${place};width:${s}px;height:${s}px;min-width:0;min-height:0;margin:0;padding:0;display:grid;place-items:center;border-radius:50%;border:1px solid rgb(236 232 225/.38);background:${rest};text-align:center;font-size:12px;pointer-events:auto;touch-action:none`;
      const set = on => ((b.style.background = on ? "rgb(255 170 90/.5)" : rest), (T[id] = on));
      b.addEventListener("pointerdown", e => (e.preventDefault(), set(true)));
      for (const n of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(n, () => set(false));
      box.append(b);
    }
    $("thumbs").append(box);
  }
  box.hidden = !HELM.on;
  $("tlow").hidden = HELM.on;
  helmThumbsNow();
}
// show the ones that do something now (asked a few times a second)
function helmThumbsNow() {
  for (const b of $("fthumbs").children) {
    const on = !!b.when();
    if (b.on !== on) ((b.on = on), (b.style.display = on ? "grid" : "none"), on || (HELM.touch[b.dataset.id] = false));
  }
}

// ----- sounds -----
Object.assign(SFX, {
  shipgun: k => (k.nz(0.05, 2400, 500, 0.3), k.tone("sine", 150, 48, 0.09, 0.4), k.tone("square", 95, 60, 0.05, 0.07, 0, 0.002, 600)),
  shipwind: k => (k.tone("sawtooth", 70, 260, 0.28, 0.12, 0, 0.1, 900), k.nz(0.28, 300, 2600, 0.08, "bandpass", 2, 0, 0.15)),
  shipheavy: k => (k.tone("sine", 95, 28, 0.55, 0.85), k.nz(0.3, 1800, 90, 0.5), k.nz(0.5, 500, 120, 0.2, "lowpass", 0.7, 0.05)),
  shipdash: k => (k.nz(0.42, 500, 3200, 0.22, "bandpass", 0.8, 0, 0.05), k.nz(0.35, 260, 70, 0.4), k.tone("sine", 70, 38, 0.3, 0.4)),
  shipbrake: k => (k.nz(0.55, 1800, 180, 0.3, "bandpass", 0.9, 0, 0.04), k.tone("sawtooth", 88, 40, 0.5, 0.14, 0, 0.03, 400), k.tone("triangle", 260, 180, 0.4, 0.03, 0.08)),
  shiplock: k => (k.tone("triangle", 740, 740, 0.06, 0.1), k.tone("triangle", 990, 990, 0.09, 0.1, 0.07)),
  dry: k => (k.tone("square", 120, 90, 0.1, 0.08, 0, 0.004, 600), k.nz(0.05, 900, 400, 0.08)),
  shipalarm: k => { for (const at of [0, 0.28]) k.tone("square", 420, 400, 0.2, 0.07, at, 0.02, 1400); }, // prettier-ignore
  foeshot: k => (k.tone("sine", 520, 190, 0.14, 0.2), k.nz(0.06, 1600, 600, 0.07, "bandpass", 2)),
  foering: k => (k.tone("sine", 330, 92, 0.34, 0.34), k.tone("triangle", 660, 200, 0.22, 0.08), k.nz(0.2, 900, 200, 0.1)),
  foewind: k => (k.tone("sawtooth", 60, 190, 0.85, 0.16, 0, 0.3, 700), k.tone("sine", 240, 760, 0.85, 0.06, 0, 0.4)),
  foehit: k => (k.nz(0.05, 3200, 900, 0.2, "bandpass", 1.5), k.tone("triangle", 330, 240, 0.09, 0.12), k.tone("sine", 120, 60, 0.07, 0.2)),
  stagger: k => (k.tone("sine", 180, 40, 0.5, 0.5), k.tone("triangle", 1200, 300, 0.4, 0.08), k.nz(0.4, 2600, 300, 0.2, "bandpass", 1)),
  foeboom: k => (k.tone("sine", 80, 24, 1.3, 0.8), k.nz(1.2, 900, 60, 0.6), k.nz(0.5, 3000, 400, 0.2, "bandpass", 0.8, 0.05), k.nz(0.9, 400, 90, 0.3, "lowpass", 0.7, 0.25)),
  whizz: k => (k.nz(0.22, 2600, 700, 0.14, "bandpass", 3, 0, 0.06), k.tone("sine", 480, 210, 0.2, 0.05, 0, 0.06)),
  shieldhit: k => (k.tone("sine", 220, 110, 0.5, 0.4), k.tone("triangle", 1320, 660, 0.6, 0.1), k.nz(0.35, 3800, 900, 0.16, "bandpass", 1.2)),
  shieldup: k => (k.tone("sine", 330, 660, 0.5, 0.1, 0, 0.2), k.tone("triangle", 660, 1320, 0.45, 0.03, 0.1, 0.2)),
  hullhit: k => (k.tone("sine", 88, 30, 0.7, 0.9), k.nz(0.18, 2600, 200, 0.6), k.tone("triangle", 196, 188, 0.9, 0.14), k.tone("triangle", 523, 511, 0.6, 0.06), k.nz(0.5, 5200, 2600, 0.09, "bandpass", 1, 0.12)),
  shiplost: k => (k.tone("sawtooth", 130, 26, 2.6, 0.3, 0.1, 0.02, 500), k.nz(2, 700, 50, 0.5), k.tone("sine", 60, 22, 2.4, 0.6)),
});
// the drive you sit on: low, rising with what you ask of her
function helmHum() {
  const g = SOUND.g;
  if (!g) return;
  let D = HELM.drive;
  if (!D) {
    const C = g.C, out = C.createGain(), lp = C.createBiquadFilter(), o1 = C.createOscillator(), o2 = C.createOscillator(), n = C.createBufferSource(), ng = C.createGain(); // prettier-ignore
    out.gain.value = 0;
    lp.type = "lowpass";
    lp.frequency.value = 160;
    o1.type = o2.type = "sawtooth";
    o1.frequency.value = 41;
    o2.frequency.value = 41.4;
    n.buffer = g.noise;
    n.loop = true;
    ng.gain.value = 0.5;
    o1.connect(lp);
    o2.connect(lp);
    n.connect(ng).connect(lp);
    lp.connect(out).connect(g.master);
    o1.start();
    o2.start();
    n.start();
    D = HELM.drive = { out, lp, o1, o2, was: -1 };
  }
  const H = HELM, on = H.on && !H.dead ? 0.35 + 0.4 * Math.min(1, len3(H.wish[0], H.wish[1], H.wish[2])) + (H.boosting ? 0.5 : 0) + (H.dashT >= 0 ? 0.6 : 0) : 0.18; // prettier-ignore
  if (Math.abs(on - D.was) < 0.02) return;
  D.was = on;
  const t = g.C.currentTime;
  D.out.gain.setTargetAtTime(0.075 * on, t, 0.12);
  D.lp.frequency.setTargetAtTime(110 + 330 * on, t, 0.12);
  D.o1.frequency.setTargetAtTime(38 + 13 * on, t, 0.2);
  D.o2.frequency.setTargetAtTime(38.5 + 13.4 * on, t, 0.2);
}

// ----- for the tests: a fight without a clock or a screen -----
const HELMTEST = {
  // a pilot that dodges: sees which shots will hit it, tries eight ways (and a dash) and takes the one with the most room
  dodge(H, S) {
    H.lock ||= H.near;
    H.trig = true;
    H.heavy = !!H.near && H.near.open > 0.4 && H.en > 60;
    let best = 0, room = -1, soon = 9; // prettier-ignore
    for (let w = 0; w < 9; w++) {
      const a = (w / 8) * 6.2832, r = w === 8 ? 0 : Math.cos(a) * FLY.cruise, u = w === 8 ? 0 : Math.sin(a) * FLY.cruise; // prettier-ignore
      let least = 14;
      for (const s of SPSHOTS) {
        if (!s.on || s.mine) continue;
        const vx = s.vx - SPAX.r[0] * r - SPAX.u[0] * u, vy = s.vy - SPAX.r[1] * r - SPAX.u[1] * u, vz = s.vz - SPAX.r[2] * r - SPAX.u[2] * u, x = s.x - S.at[0], y = s.y - S.at[1], z = s.z - S.at[2], t = -(x * vx + y * vy + z * vz) / (vx * vx + vy * vy + vz * vz); // prettier-ignore
        if (t < 0 || t > 1.3) continue;
        least = Math.min(least, len3(x + vx * t, y + vy * t, z + vz * t) + t * 1.5);
        if (s.white) soon = Math.min(soon, t);
      }
      if (least > room + 0.4) ((room = least), (best = w));
    }
    const a = (best / 8) * 6.2832;
    return { r: best === 8 ? 0 : Math.cos(a), u: best === 8 ? 0 : Math.sin(a), dash: soon < 0.16 && H.en > 26 };
  },
  // play the fight with `who` ("dodge" or "straight") at 60 steps a second; tells how it ended
  play(who, most = 150, seed = 7, each) {
    spFightAgain();
    HELM.seed = seed;
    const H = HELM, S = SPACE.ship; // prettier-ignore
    let t = 0,
      next = 0,
      d = null;
    for (; t < most && !H.dead && !H.won; t += 1 / 60) {
      PLAYTEST.hold("");
      if (who === "straight") ((KEYS.KeyW = true), (H.trig = true), (H.lock ||= H.near));
      else {
        // ("human": looks four times a second, is wrong one time in four, and shoots half the time)
        const slow = who === "human";
        if (!slow || t >= next) ((d = HELMTEST.dodge(H, S)), (next = t + 0.25), slow && spDice() < 0.25 && ((d.r = -d.r), (d.u = 0), (d.dash = false)));
        if (who === "novice") {
          // swings from side to side without looking, and dashes at half of what will hit
          const near = d.dash && spDice() < 0.5;
          d = { r: Math.floor(t / 1.3) % 2 ? 1 : -1, u: Math.floor(t / 2.9) % 2 ? 0.5 : -0.5, dash: near };
          H.trig = t % 1.4 < 0.8;
          H.heavy = false;
        }
        if (slow) H.trig = Math.floor(t * 1.5) % 2 === 0;
        KEYS.KeyD = d.r > 0.3;
        KEYS.KeyA = d.r < -0.3;
        KEYS.KeyE = d.u > 0.3;
        KEYS.KeyQ = d.u < -0.3;
        KEYS.Space = d.dash;
      }
      time += 1 / 60;
      tick(1 / 60);
      if (each && each(t) === false) break;
    }
    PLAYTEST.hold("");
    H.trig = H.heavy = false;
    return { who, end: H.won ? "won" : H.dead ? "lost" : "time", secs: +t.toFixed(1), plates: H.plates, hits: H.hits, past: H.dodged, wave: H.wave, fair: [...H.fair], left: RAIDERS.filter(e => e.on).length };
  },
};

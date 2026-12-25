// ===== things that break: crates come apart into planks and plates that stay lying, and a lamp you hit goes out for good =====
// A crate stays part of its room (no work while it is whole). Its boxes are one unit; what is shot off is marked `gone`, written away on the card (boxAgain, 06)
// and taken out of what is solid. What flies is a pool of loose pieces (`scrap`). A place that is opened again is whole again.
const BREAK = { on: true, most: 64, n: 0, soon: [], broke: 0, lamps: 0 };
const SCRAPM = v3(), SCRAPD = v3(); // prettier-ignore

// ---- making them ----
// all boxes of room r from number `from` on are one crate, x0 to z1, body colour c
function breakable(r, from, at, c) {
  const u = { r, c, lo: at.slice(0, 3), hi: at.slice(3), list: r.list.slice(from), hp: 0, most: 0, broken: false, held: null };
  const size = u.lo.reduce((n, v, i) => n * (u.hi[i] - v), 1);
  u.hp = u.most = 2.5 + 2.8 * size ** 0.667;
  for (const b of u.list) b.unit = u;
  (r.units ||= []).push(u);
  return u;
}
// once a place is made: its loose pieces, waiting unseen
function breakReady() {
  if (!PLACE.rooms.some(r => r.units)) return;
  PLACE.scrap = [];
  for (let i = 0; i < BREAK.most; i++) {
    const m = new Mover("scrap:" + i, PLACE.rooms[0], [0, -50, 0]);
    m.box(-0.45, -0.03, -0.1, 0.45, 0.03, 0.1, [0.3, 0.3, 0.3], { solid: false, noShadow: true, wear: 1 });
    Object.assign(m, { scrap: true, hidden: true, mat: new Float32Array(ONE) });
    PLACE.movers.push(m);
    PLACE.scrap.push({ m, on: false, still: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, rx: 0, rz: 0, wy: 0, wx: 0, wz: 0, l: 1, t: 1, w: 1, down: 0 });
  }
}

// ---- loose pieces ----
// a piece the size of box b (or of l, t, w: long, thick, wide) flies off from (x, y, z)
// (pool: which loose pieces; small bits have their own, 68b)
function scrapFly(r, c, x, y, z, l, t, w, yaw, up, vx, vy, vz, pool = PLACE.scrap) {
  const P = pool;
  if (!P) return null;
  // (a free one, or the one that has lain there longest)
  let s = null;
  for (const q of P) if (!q.on) { s = q; break; } // prettier-ignore
  if (!s) s = P[(BREAK.n = (BREAK.n + 1) % P.length)];
  const wild = 3 + Math.random() * 7, b = s.m.list[0]; // prettier-ignore
  Object.assign(s, { on: true, still: false, x, y, z, vx, vy, vz, yaw, rx: Math.random() * 3, rz: up ? Math.PI / 2 : 0, l, t, w, down: 0 });
  s.wy = (Math.random() - 0.5) * wild;
  s.wx = (Math.random() - 0.5) * wild * 1.6;
  s.wz = (Math.random() - 0.5) * wild;
  b.a = [-l / 2, -t / 2, -w / 2];
  b.b = [l / 2, t / 2, w / 2];
  b.lo = b.a;
  b.hi = b.b;
  b.c = c;
  boxAgain(b, s.m);
  s.m.room = r;
  s.m.hidden = false;
  scrapPut(s);
  return s;
}
// a box of a crate comes loose, just where it was
function scrapOf(b, u, dir, hard) {
  const d = [0, 1, 2].map(i => b.hi[i] - b.lo[i]), m = [0, 1, 2].map(i => (b.hi[i] + b.lo[i]) / 2), s = [...d].sort((p, q) => q - p), out = [m[0] - (u.lo[0] + u.hi[0]) / 2, m[2] - (u.lo[2] + u.hi[2]) / 2], k = len2(...out) || 1, v = hard * (0.6 + Math.random()); // prettier-ignore
  scrapFly(u.r, b.c, m[0], m[1], m[2], Math.min(s[0], 0.95 + Math.random() * 0.25), Math.max(0.02, s[2]), Math.max(0.03, s[1]), d[2] > d[0] ? Math.PI / 2 : 0, d[1] > d[0] && d[1] > d[2], (out[0] / k) * v * 1.5 + dir[0] * v, 1 + Math.random() * 1.8 * hard, (out[1] / k) * v * 1.5 + dir[2] * v);
}
// its place and turn into its matrix: turned about its length, tipped, then turned round
function scrapPut(s) {
  const cy = Math.cos(s.yaw), sy = Math.sin(s.yaw), cx = Math.cos(s.rx), sx = Math.sin(s.rx), cz = Math.cos(s.rz), sz = Math.sin(s.rz), m = s.m.mat; // prettier-ignore
  m[0] = cy * cz;
  m[1] = sz;
  m[2] = -sy * cz;
  m[4] = -cy * sz * cx + sy * sx;
  m[5] = cz * cx;
  m[6] = sy * sz * cx + cy * sx;
  m[8] = cy * sz * sx + sy * cx;
  m[9] = -cz * sx;
  m[10] = -sy * sz * sx + cy * cx;
  m[12] = s.m.at[0] = s.x;
  m[13] = s.m.at[1] = s.y;
  m[14] = s.m.at[2] = s.z;
}
// what is under (x, z) no higher than y; NaN: something stands there
function scrapFloor(x, y, z) {
  let top = PLACE.ground ? PLACE.ground(x, z) : 0;
  const L = stillAt(x, z);
  if (!L) return top;
  for (const s of L) {
    if (x < s[0] || x > s[3] || z < s[2] || z > s[5] || s[1] > y) continue;
    if (s[4] > y + 0.12) return NaN;
    if (s[4] > top) top = s[4];
  }
  return top;
}
const flatTurn = (a, k) => a + (Math.round(a / Math.PI) * Math.PI - a) * k;
function scrapTick(s, dt) {
  s.vy -= 9.8 * dt;
  const x = s.x + s.vx * dt, z = s.z + s.vz * dt; // prettier-ignore
  let floor = scrapFloor(x, s.y, z);
  if (floor !== floor) {
    // (against a wall: back a little, and down along it)
    ((s.vx *= -0.3), (s.vz *= -0.3), (floor = scrapFloor(s.x, s.y, s.z)));
    if (floor !== floor) {
      // (it is in the wall itself: it slides out to the side where you are)
      const ax = BODY.x - s.x, az = BODY.z - s.z, k = (1.5 * dt) / (len2(ax, az) || 1); // prettier-ignore
      ((s.x += ax * k), (s.z += az * k), (floor = -1e3), (s.vy = Math.max(s.vy, 0)));
    }
  } else ((s.x = x), (s.z = z));
  // (a ceiling, or the underside of a gallery: down again)
  if (s.vy > 0 && scrapFloor(s.x, s.y + s.vy * dt + 0.06, s.z) !== floor) s.vy *= -0.2;
  s.y += s.vy * dt;
  s.yaw += s.wy * dt;
  s.rx += s.wx * dt;
  s.rz += s.wz * dt;
  const cz = Math.abs(Math.cos(s.rz)), e = (Math.abs(Math.cos(s.rx)) * cz * s.t + Math.abs(Math.sin(s.rz)) * s.l + Math.abs(Math.sin(s.rx)) * cz * s.w) / 2 + 0.003; // prettier-ignore
  if (floor > -100 && s.y - e < floor) {
    s.y = floor + e;
    if (s.vy < -1.6 && s.down < 3) (s.vy *= -0.28), s.down++, s.down === 1 && !s.small && Math.random() < 0.4 && sfx("plank", [s.x, s.y, s.z], Math.min(0.7, s.l));
    else s.vy = 0;
    const k = Math.exp(-9 * dt);
    ((s.vx *= k), (s.vz *= k), (s.wy *= k), (s.wx *= k), (s.wz *= k));
    const q = 1 - Math.exp(-13 * dt);
    ((s.rx = flatTurn(s.rx, q)), (s.rz = flatTurn(s.rz, q)));
    if (len3(s.vx, s.vy, s.vz) < 0.04 && Math.abs(Math.sin(s.rx)) + Math.abs(Math.sin(s.rz)) < 0.01) ((s.still = true), (s.y = floor + s.t / 2 + 0.003 + Math.random() * 0.006));
  }
  if (s.y < -20) ((s.on = false), (s.m.hidden = true));
  scrapPut(s);
}
// what lies near (x, z) jumps up again (a burst, or what it lay on is gone)
function scrapStir(x, y, z, r, hard) {
  if (PLACE.scrap)
    for (const s of PLACE.scrap) {
      const d = s.on ? len3(s.x - x, s.y - y, s.z - z) : 1e9;
      if (d > r) continue;
      const k = (hard * (1 - (0.7 * d) / r)) / (d + 0.3);
      s.still = false;
      s.down = 0;
      ((s.vx += (s.x - x) * k), (s.vz += (s.z - z) * k), (s.vy += hard * (0.4 + Math.random() * 0.6)));
      ((s.wx += impactWild(hard * 5)), (s.wz += impactWild(hard * 3)));
    }
}

// ---- crates ----
// the crate that has (x, y, z) in it or on its skin, or null
function crateAt(x, y, z, more = 0.07) {
  for (const r of PLACE.rooms) {
    if (!r.units) continue;
    for (const u of r.units) {
      const { lo, hi } = u;
      if (!u.broken && x > lo[0] - more && x < hi[0] + more && y > lo[1] - more && y < hi[1] + more && z > lo[2] - more && z < hi[2] + more) return u;
    }
  }
  return null;
}
// does something rest on it that would hang in the air, or somebody sit there? Then it holds. (Crates on it come down with it)
function crateHolds(u) {
  const over = (a, b, more) => a[0] < u.hi[0] + more && b[0] > u.lo[0] - more && a[2] < u.hi[2] + more && b[2] > u.lo[2] - more,
    on = y => y > u.hi[1] - 0.06 && y < u.hi[1] + 0.1;
  if (u.held === null) u.held = u.r.list.some(b => !b.unit && b.b[1] - b.a[1] < 2.5 && on((b.lo || b.a)[1]) && over(b.lo || b.a, b.hi || b.b, -0.03));
  if (u.held) return true;
  for (const m of PLACE.movers) if (!m.person && !m.eye && !m.self && !m.fx && !m.hidden && !m.scrap && on(m.at[1]) && over(m.at, m.at, 0)) return true;
  for (const p of PEOPLE) if (p.pelvis && p.pelvis.p[1] < u.hi[1] + 0.5 && p.pelvis.p[1] > u.hi[1] - 0.2 && over(p.pelvis.p, p.pelvis.p, 0.05)) return !FOES.list.some(f => f.p === p); // prettier-ignore
  return false;
}
// a box of it is gone: from the card, and from what is solid
function boxGone(b, r) {
  if (b.gone && !b.shown) return; // (shown: it is only drawn by something else now, 68b, and still stands in the way)
  b.gone = true;
  b.shown = false;
  boxAgain(b, r);
  if (!b.solid) return;
  const k = SOLID.cell, { lo, hi } = b; // prettier-ignore
  for (let i = Math.floor(lo[0] / k); i <= Math.floor(hi[0] / k); i++)
    for (let j = Math.floor(lo[2] / k); j <= Math.floor(hi[2] / k); j++) {
      const L = SOLID.still.get(i * 4096 + j),
        n = L ? L.findIndex(s => s[0] === lo[0] && s[1] === lo[1] && s[2] === lo[2] && s[3] === hi[0] && s[4] === hi[1] && s[5] === hi[2]) : -1;
      if (n >= 0) L.splice(n, 1);
    }
}
// n damage to crate u at the point (x, y, z), going along dir
function crateHurt(u, n, x, y, z, dir) {
  if (u.broken || !BREAK.on || crateHolds(u)) return false;
  u.hp -= n;
  sfx("crateHit", [x, y, z], Math.min(1, 0.4 + n * 0.2));
  if (u.hp <= 0) return (crateBreak(u, dir, clamp(0.8 + n * 0.2, 0.9, 2.2)), true);
  if (thingHole(u, n, x, y, z, dir)) return true; // (68d: a hole where it was hit)
  // the nearest loose part of it goes: strips and labels, never what holds it up
  let best = null, far = 0.45; // prettier-ignore
  for (const b of u.list) {
    if (b.gone || b.solid) continue;
    const d = len3(x - clamp(x, b.lo[0], b.hi[0]), y - clamp(y, b.lo[1], b.hi[1]), z - clamp(z, b.lo[2], b.hi[2]));
    if (d < far) ((far = d), (best = b));
  }
  if (best && n >= 0.4) (boxGone(best, u.r), best.hi[1] - best.lo[1] + best.hi[0] - best.lo[0] > 0.12 && scrapOf(best, u, dir.map(v => -v * 0.5), 0.9));
  for (let i = 0; i < 2; i++) impactBit(2, x, y, z, impactWild(1), 0.4, impactWild(1), 0.09, 0.8, DUST);
  return true;
}
function crateBreak(u, dir, hard) {
  if (u.broken) return;
  u.broken = true;
  BREAK.broke++;
  const { lo, hi, r } = u, mid = lo.map((v, i) => (v + hi[i]) / 2), w = hi.map((v, i) => v - lo[i]); // prettier-ignore
  // its frame comes loose where it was, its plates burst out between
  const frame = u.list.filter(b => (!b.gone || b.shown) && b.solid && b.c !== u.c && Math.min(...b.b.map((v, i) => v - b.a[i])) < 0.12).sort((p, q) => q.size - p.size);
  for (const b of u.list) boxGone(b, r);
  frame.forEach((b, i) => i % 5 < 3 && Math.min(b.hi[1] - b.lo[1] + b.hi[0] - b.lo[0]) < 4 && scrapOf(b, u, dir, hard));
  const plates = Math.round(clamp(3 + w[0] * w[1] * w[2] * 1.6, 4, 9));
  for (let i = 0; i < plates; i++) {
    const a = (i / plates) * Math.PI * 2 + Math.random(), v = hard * (0.8 + Math.random() * 1.6), k = 1 + Math.random() * 0.5; // prettier-ignore
    scrapFly(r, u.c.map(q => q * k), mid[0] + Math.cos(a) * w[0] * 0.35, lo[1] + w[1] * (0.25 + Math.random() * 0.7), mid[2] + Math.sin(a) * w[2] * 0.35, 0.3 + Math.random() * Math.min(0.55, w[0] * 0.4), 0.018, 0.16 + Math.random() * 0.24, a, i % 2, Math.cos(a) * v + dir[0] * hard * 1.3, 1 + Math.random() * 2.2 * hard, Math.sin(a) * v + dir[2] * hard * 1.3); // prettier-ignore
  }
  for (let i = 0; i < 9; i++) impactBit(2, mid[0] + impactWild(w[0]), lo[1] + Math.random() * w[1], mid[2] + impactWild(w[2]), impactWild(2.4) + dir[0], 0.4 + Math.random(), impactWild(2.4) + dir[2], 0.24, 1.5, DUST);
  for (let i = 0; i < 6; i++) impactBit(1, mid[0], mid[1], mid[2], impactWild(6), 1 + Math.random() * 3, impactWild(6), 0.009, 0.8, [1, 0.42, 0.1]);
  // the world without it: where they may walk, whose shadow is gone, what lay on it
  for (const m of IMPACT.marks) if (m.x > lo[0] - 0.1 && m.x < hi[0] + 0.1 && m.y < hi[1] + 0.1 && m.z > lo[2] - 0.1 && m.z < hi[2] + 0.1) m.t = 0;
  peopleObstacles();
  navAgain(lo[0] - 0.4, lo[2] - 0.4, hi[0] + 0.4, hi[2] + 0.4);
  for (const l of DRAW.lamps) if (l.map >= 0 && len3(l.at[0] - mid[0], l.at[1] - mid[1], l.at[2] - mid[2]) < l.reach + len3(...w) / 2) l.stale = true;
  if (PLACE.scrap) for (const s of PLACE.scrap) if (s.on && s.still && s.x > lo[0] - 0.4 && s.x < hi[0] + 0.4 && s.z > lo[2] - 0.4 && s.z < hi[2] + 0.4) ((s.still = false), (s.down = 1)); // prettier-ignore
  for (const q of r.units) if (!q.broken && Math.abs(q.lo[1] - hi[1]) < 0.06 && q.lo[0] < hi[0] && q.hi[0] > lo[0] && q.lo[2] < hi[2] && q.hi[2] > lo[2]) BREAK.soon.push({ u: q, t: 0.09, place: PLACE }); // prettier-ignore
  sfx("crate", mid, 1);
  noiseMake(mid[0], mid[2], 14, 0.6);
  const d = len3(mid[0] - BODY.x, mid[1] - BODY.y - 1, mid[2] - BODY.z);
  if (d < 7) (impactJolt(0.45 * (1 - d / 8)), impactStop(0.03));
}

// ---- lamps ----
// lamps between a and b (a shot's way): the first whose glass it meets goes out
function lampShot(a, b, near = 0.05) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = len3(dx, dy, dz) || 1; // prettier-ignore
  vset(SCRAPD, dx / l, dy / l, dz / l);
  for (const q of DRAW.lamps) {
    const face = q.face || (q.faces && q.faces[0]);
    if (!face || q.fail === "broken" || !q.room || len3(q.at[0] - a[0], q.at[1] - a[1], q.at[2] - a[2]) > l + 2) continue;
    for (const f of q.faces && !q.face ? q.faces : [face]) {
      const { lo, hi } = boxTurn(f);
      let t0 = 0, t1 = l + 0.12; // prettier-ignore
      for (let i = 0; i < 3 && t0 < t1; i++) {
        const v = Math.abs(SCRAPD[i]) < 1e-7 ? 1e-7 : SCRAPD[i], p = (lo[i] - near - a[i]) / v, s = (hi[i] + near - a[i]) / v; // prettier-ignore
        ((t0 = Math.max(t0, Math.min(p, s))), (t1 = Math.min(t1, Math.max(p, s))));
      }
      if (t0 < t1) return (lampBreak(q, f), true);
    }
  }
  return false;
}
function lampBreak(l, f) {
  if (l.fail === "broken" || !BREAK.on || l.power <= 0) return;
  const { lo, hi } = boxTurn(f), was = l.on * l.flick; // prettier-ignore
  Object.assign(l, { fail: "broken", from: FLICK.t, act: null });
  BREAK.lamps++;
  for (let i = 0; i < 3; i++) SCRAPM[i] = (lo[i] + hi[i]) / 2;
  const [x, y, z] = SCRAPM, at = () => [lerp(lo[0], hi[0], Math.random()), lerp(lo[2], hi[2], Math.random())]; // prettier-ignore
  for (let i = 0; i < 16; i++) {
    const [u, v] = at();
    impactBit(0, u, y, v, l.dir[0] + impactWild(2), 0.4 + impactWild(1.6), l.dir[2] + impactWild(2), 0.008 + Math.random() * 0.012, 9, [0.3, 0.34, 0.35]);
  }
  for (let i = 0; i < 12; i++) impactBit(1, x, y, z, impactWild(4), impactWild(3), impactWild(4), 0.01, 0.9, [1, 0.62, 0.22]);
  impactBit(2, x, y, z, 0, 0.4, 0, 0.14, 1.4, DUST);
  sfx("lampOut", [x, y, z], was > 0.05 ? 1 : 0.6);
  noiseMake(x, z, 11, 0.5);
}

// ---- who hits them ----
// a shot or a blow that ends at `at`, going along dir
function breakHit(at, dir, n) {
  const k = 0.05, u = crateAt(at[0] + dir[0] * k, at[1] + dir[1] * k, at[2] + dir[2] * k); // prettier-ignore
  if (u) crateHurt(u, n, at[0], at[1], at[2], dir);
}
// everything within r of a burst
function breakBurst(x, y, z, r, n) {
  for (const o of PLACE.rooms)
    for (const u of o.units || []) {
      const px = clamp(x, u.lo[0], u.hi[0]), py = clamp(y, u.lo[1], u.hi[1]), pz = clamp(z, u.lo[2], u.hi[2]), d = len3(px - x, py - y, pz - z); // prettier-ignore
      if (u.broken || d > r) continue;
      vset(SCRAPM, (u.lo[0] + u.hi[0]) / 2 - x, 0, (u.lo[2] + u.hi[2]) / 2 - z);
      vunit(SCRAPM);
      crateHurt(u, n * 4 * (1 - (0.6 * d) / r), px, py, pz, [SCRAPM[0], 0, SCRAPM[2]]);
    }
  for (const l of DRAW.lamps) {
    const f = l.face || (l.faces && l.faces[0]);
    if (f && len3(l.at[0] - x, l.at[1] - y, l.at[2] - z) < r * 0.9) lampBreak(l, f);
  }
  scrapStir(x, y, z, r * 1.2, 3);
}
function breakTick(dt) {
  if (PLACE.scrap) for (let sI = 0, sL = PLACE.scrap; sI < sL.length; sI++) {
    const s = sL[sI];
    if (s.on && !s.still) scrapTick(s, dt);
  } // prettier-ignore
  for (let i = BREAK.soon.length; i--; ) {
    const q = BREAK.soon[i];
    if ((q.t -= dt) > 0) continue;
    BREAK.soon.splice(i, 1);
    if (q.place === PLACE) crateBreak(q.u, [0, -0.2, 0], 0.8);
  }
  // behind the Gate you run straight through them
  if (FIGHT.on && MOVE.kind === "charge" && PLACE.scrap) {
    const v = len2(BODY.vx, BODY.vz);
    if (v < 3) return;
    const x = BODY.x + (BODY.vx / v) * 0.75, z = BODY.z + (BODY.vz / v) * 0.75, u = crateAt(x, BODY.y + 0.5, z, 0.12); // prettier-ignore
    if (u && !crateHolds(u)) crateBreak(u, [BODY.vx / v, 0, BODY.vz / v], 1.9);
  }
}
Object.assign(SFX, {
  // a knock on a crate; one that comes apart; a plank on the floor; the glass of a lamp and its last buzz
  crateHit: k => (k.nz(0.05, 900, 380, 0.4, "bandpass", 1.2), k.tone("triangle", 170, 92, 0.09, 0.3)),
  crate: k => {
    k.nz(0.09, 1500, 300, 0.5, "lowpass", 0.8);
    k.tone("sine", 105, 40, 0.26, 0.6);
    for (const [t, f] of [[0.05, 420], [0.12, 300], [0.2, 520], [0.31, 260]]) k.nz(0.06, f * 2, f, 0.3, "bandpass", 2, t); // prettier-ignore
  },
  plank: k => (k.tone("triangle", 240, 150, 0.06, 0.2), k.nz(0.04, 1100, 500, 0.2, "bandpass", 1.5)),
  lampOut: k => {
    k.nz(0.05, 3200, 1500, 0.3, "bandpass", 0.9);
    for (const [t, f] of [[0.03, 1900], [0.07, 2400], [0.13, 1650], [0.22, 2100]]) k.tone("sine", f, f * 0.94, 0.09, 0.05, t); // prettier-ignore
    k.tone("sawtooth", 118, 60, 0.2, 0.08);
  },
});

{
  const sparks = fxSparks, tick = fxTick, shotEnd = foeShotEnd, burst = armBurst, slam = armSlam, open = fightOpen; // prettier-ignore
  // (every weapon of yours that meets a wall throws sparks there)
  fxSparks = (p, d, n) => {
    sparks(p, d, n);
    if (!FIGHT.on || !PLACE.scrap) return;
    const g = GUNS[GUN.id];
    breakHit(p, d, (g && g.hurt) || 1);
    const l = vdist(p, EYEP), straight = (p[0] - EYEP[0]) * d[0] + (p[1] - EYEP[1]) * d[1] + (p[2] - EYEP[2]) * d[2] > l * 0.999; // prettier-ignore
    vadd(SCRAPM, p, d, straight ? -l : -0.6);
    lampShot(SCRAPM, p);
  };
  // theirs eat your cover away, slowly
  foeShotEnd = (s, spark) => {
    shotEnd(s, spark);
    if (!spark || !PLACE.scrap) return;
    const v = len3(s.vx, s.vy, s.vz) || 1, d = [s.vx / v, s.vy / v, s.vz / v], u = crateAt(s.x + d[0] * 0.2, s.y + d[1] * 0.2, s.z + d[2] * 0.2, 0.1); // prettier-ignore
    if (u) crateHurt(u, s.mine ? 1.5 : s.round ? 0.4 : 0.5, s.x + d[0] * 0.2, s.y, s.z + d[2] * 0.2, d);
  };
  armBurst = (x, y, z, r, n, you) => (breakBurst(x, y, z, r, n), burst(x, y, z, r, n, you));
  armSlam = () => {
    slam();
    gunAim();
    const d = useRay(EYEP, AIMD, 2.35);
    vadd(SCRAPM, EYEP, AIMD, d);
    if (d < 2.33) breakHit([...SCRAPM], [...AIMD], 9);
  };
  fxTick = dt => (tick(dt), breakTick(dt));
  fightOpen = () => (open(), (BREAK.soon.length = 0));
}

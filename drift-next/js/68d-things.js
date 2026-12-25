// ===== things that break: holes shot into crates and furniture, pipes that leak, and columns under pressure that blow (after 48 and 68b) =====
// Whatever a fighting place is furnished with can be shot apart: each model (modelAt), rack and crate is one unit of 48. Its first hole hands its
// looks over to a mover of its own (u.m), which is cut (boxesCarve); what is solid stays as it was until it breaks.
const THINGS_OFF = ["lockerBody", "boxTrunk", "boxCrate", "boxDrawers", "lockerDoor", "boxLid", "boxDrawer", "bed", "bunk"]; // what opens, and what one sleeps in
const LEAKS = { list: [], most: 7 };
const COLUMN = { hp: 13, vent: 1.15, r: 3.7, n: 5, burn: 9 };
const THA = v3(), THB = v3(), CUT_STEEL = [0.05, 0.05, 0.06]; // prettier-ignore

// ---- what can break ----
// the boxes of room r from number `from` on are one thing; it is measured once the place is made
const thingMark = (r, from, more) => r.list.length > from && (r.things ||= []).push({ list: r.list.slice(from), ...more });
function thingsReady() {
  if (!PLACE.fight) return;
  for (const r of PLACE.rooms) {
    for (const q of r.things || []) {
      const list = q.list.filter(b => !b.unit && !b.gone);
      if (!list.length) continue;
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; // prettier-ignore
      for (const b of list)
        (boxTurn(b), lo.forEach((_, i) => ((lo[i] = Math.min(lo[i], b.lo[i])), (hi[i] = Math.max(hi[i], b.hi[i])))));
      const big = list.reduce((p, b) => (boxSize(b) > boxSize(p) ? b : p)), size = lo.reduce((n, v, i) => n * (hi[i] - v), 1), hp = q.hp || 0.5 + 4.2 * Math.sqrt(size); // prettier-ignore
      const u = { r, c: big.c, lo, hi, list, hp, most: hp, broken: false, held: null, thing: true, ...q.unit };
      // (what you can do something with there, or what is a lamp, stays)
      if (!q.unit)
        u.fixed =
          PLACE.uses.some(s => Array.isArray(s.at) && s.at.every((v, i) => v > lo[i] - 0.25 && v < hi[i] + 0.25)) ||
          list.some(b => r.lamps.some(l => l.face === b || (l.faces && l.faces.includes(b))));
      for (const b of list) b.unit = u;
      (r.units ||= []).push(u);
    }
    r.things = null;
  }
}
// ---- holes ----
// a hole in unit u where a shot along dir met it; false: 48 does it the old way
function thingHole(u, n, x, y, z, dir) {
  if (!PLACE.bits || u.holes > 26) return false;
  u.holes = (u.holes || 0) + 1;
  if (!u.m) {
    const m = (u.m = new Mover("unit:" + u.lo.map(v => v.toFixed(2)), u.r, [0, 0, 0]));
    // (the same boxes at the same place: nothing to see of it but the hole)
    m.list = u.list
      .filter(b => !b.gone)
      .map(b => ({
        ...b,
        solid: false,
        near: undefined,
        far: undefined,
        quat: b.quat,
        seed: b.seed ?? hash(b.a[0] * 3.1 + b.a[1] * 7.7 + b.a[2] * 5.3 + b.b[0]),
      }));
    m.solo = true;
    PLACE.movers.push(m);
    for (const b of u.list) if (!b.gone) ((b.gone = b.shown = true), boxAgain(b, u.r));
  }
  const s = u.column ? 0.05 : 0.045, r = clamp(0.05 + 0.034 * n, 0.055, 0.3) * (u.column ? 0.8 : 1); // prettier-ignore
  vset(THA, x + dir[0] * r * 0.3, y + dir[1] * r * 0.3, z + dir[2] * r * 0.3);
  const c = thingColour(u.m.list, THA, u.c); // (as it is there)
  moverList(u.m, boxesCarve(u.m.list, THA, r, s, CUT_STEEL, 0.62));
  u.m.whole = null; // (nothing makes it whole again but the place)
  for (let i = 0; i < 3 + Math.min(9, n * 3); i++) bitFly(u.r, c, x, y, z, 0.022 + Math.random() * 0.03, -dir[0] * (0.6 + Math.random() * 2) + impactWild(2.4), 0.6 + Math.random() * 2, -dir[2] * (0.6 + Math.random() * 2) + impactWild(2.4)); // prettier-ignore
  for (let i = 0; i < 2; i++) impactBit(2, x, y, z, impactWild(1), 0.4, impactWild(1), 0.09, 0.8, DUST);
  return true;
}
function thingColour(L, at, other) {
  let best = other, d = 0.12; // prettier-ignore
  for (const b of L) {
    const lo = b.lo || b.a, hi = b.hi || b.b, q = len3(at[0] - clamp(at[0], lo[0], hi[0]), at[1] - clamp(at[1], lo[1], hi[1]), at[2] - clamp(at[2], lo[2], hi[2])); // prettier-ignore
    if (q < d) ((d = q), (best = b.c));
  }
  return best;
}
// all of u flies apart: its larger parts as they are, the rest as cubes
function thingBreak(u, dir, hard) {
  const left = u.list.filter(b => (!b.gone || b.shown) && b.kind !== "glass" && !b.glow).sort((p, q) => boxSize(q) - boxSize(p)).slice(0, 9), w = u.hi.map((v, i) => v - u.lo[i]); // prettier-ignore
  if (u.thing) for (const b of left) if (Math.max(...b.hi.map((v, i) => v - b.lo[i])) > 0.07) scrapOf(b, u, dir, hard * 0.8);
  const n = clamp(Math.round(8 + 26 * Math.sqrt(w[0] * w[1] * w[2])), 8, 30);
  for (let i = 0; i < n; i++) {
    const p = w.map((v, k) => u.lo[k] + v * Math.random()), b = left[(Math.random() * left.length) | 0], v = hard * (0.6 + Math.random() * 1.6); // prettier-ignore
    bitFly(
      u.r,
      i % 3 && b ? b.c : u.c,
      p[0],
      p[1],
      p[2],
      0.03 + Math.random() ** 2 * 0.07,
      dir[0] * v + impactWild(3.4 * hard),
      0.6 + Math.random() * 2.4 * hard,
      dir[2] * v + impactWild(3.4 * hard),
    );
  }
  if (u.m) ((u.m.hidden = true), HOLES.torn.delete(u.m));
}

// ---- columns ----
// a column of pipes and plates under pressure, from the floor to h. Shoot it by half and it leaks; at nothing left it hisses for a second, then it
// blows: whoever stands near is torn apart or thrown, crates and lamps go, and another column close by goes after it
function pressureColumn(r, x, z, h, c = [0.3, 0.3, 0.35], y = 0) {
  const from = r.list.length, o = { wear: 1 }, s = { wear: 1, solid: false }, dark = [0.15, 0.15, 0.19], rust = [0.42, 0.25, 0.17], ring = (y0, y1, w, col, q = s) => r.box(x - w, y + y0, z - w, x + w, y + y1, z + w, col, q); // prettier-ignore
  ring(0, 0.07, 0.4, [0.22, 0.22, 0.27], o);
  ring(0.07, h, 0.21, dark, o);
  // four mains round a dark core, plates over them, straps that hold it all
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) (r.box(x + a * 0.2 - 0.07, y + 0.07, z + b * 0.2 - 0.07, x + a * 0.2 + 0.07, y + h, z + b * 0.2 + 0.07, a * b > 0 ? rust : [0.34, 0.33, 0.38], s), r.box(x + a * 0.3 - 0.02, y + 0.07, z + b * 0.3 - 0.02, x + a * 0.3 + 0.02, y + 0.42, z + b * 0.3 + 0.02, dark, s)); // prettier-ignore
  for (let v = 0.42, i = 0; v < h - 0.3; v += 0.86, i++) {
    ring(v - 0.045, v + 0.045, 0.3, [0.4, 0.37, 0.38]);
    const e = Math.min(v + 0.8, h - 0.1);
    for (const k of [0, 1, 2, 3]) {
      if (hash(i * 3.1 + k + x) < 0.28) continue; // (a plate is gone here and there: the mains show)
      const a = k % 2 ? 0.25 : 0.17, b = k % 2 ? 0.17 : 0.25, u = [0, 1, 0, -1][k] * 0.02, w = [-1, 0, 1, 0][k] * 0.02, t = c.map(q => q * (0.85 + 0.3 * hash(i + k * 7 + z))); // prettier-ignore
      k % 2 ? r.box(x + Math.sign(u) * a, y + v + 0.05, z - b, x + Math.sign(u) * (a + 0.03), y + e, z + b, t, s) : r.box(x - a, y + v + 0.05, z + Math.sign(w) * b, x + a, y + e, z + Math.sign(w) * (b + 0.03), t, s); // prettier-ignore
    }
  }
  // the warning on it: a painted band, and a small red eye on each side
  for (const [a, b] of [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ]) {
    const X = x + a * 0.292, Z = z + b * 0.292; // prettier-ignore
    r.box(
      X - (a ? 0.012 : 0.2),
      y + 1.3,
      Z - (b ? 0.012 : 0.2),
      X + (a ? 0.012 : 0.2),
      y + 1.5,
      Z + (b ? 0.012 : 0.2),
      [0.72, 0.46, 0.1],
      { ...s, kind: "hazard" },
    );
    r.box(
      X + a * 0.012 - (a ? 0.012 : 0.03),
      y + 1.62,
      Z + b * 0.012 - (b ? 0.012 : 0.03),
      X + a * 0.012 + (a ? 0.012 : 0.03),
      y + 1.68,
      Z + b * 0.012 + (b ? 0.012 : 0.03),
      [1, 0.2, 0.07],
      { glow: 0.3, solid: false, lampless: true },
    );
  }
  thingMark(r, from, { hp: COLUMN.hp, unit: { column: { x, y, z, h, t: -1, leak: 0, spots: [] }, held: false } });
}
const columnsOf = () => PLACE.rooms.flatMap(r => (r.units || []).filter(u => u.column));
// it hisses, shakes and throws sparks; then it goes
function columnArm(u, fuse = COLUMN.vent) {
  const q = u.column;
  if (q.t >= 0 || u.broken) return;
  q.t = fuse;
  sfx("columnVent", [q.x, 1.4, q.z], 1);
  for (const f of FOES.list)
    if (!f.dead && !f.off && f.awake && len2(f.p.x - q.x, f.p.z - q.z) < COLUMN.r) f.wait = Math.max(f.wait, 0.2);
}
function columnBlow(u) {
  const q = u.column, { x, y, z, h } = q, r = u.r, mid = y + 1.3; // prettier-ignore
  u.hp = 0;
  // what stays: a torn foot and what hangs from the roof
  const stay = new Mover("unit:foot", r, [0, 0, 0]);
  let L = u.m ? u.m.list : u.list.map(b => ({ ...b, solid: false, near: undefined, far: undefined }));
  const top = Math.min(h - 0.35, 3.1); // prettier-ignore
  const cut = (y0, y1) =>
    (L = L.flatMap(b => {
      const a = b.a[1], e = b.b[1]; // prettier-ignore
      if (e <= y0 || a >= y1) return [b];
      const n = []; // prettier-ignore
      if (a < y0) n.push({ ...b, a: [...b.a], b: [b.b[0], y0, b.b[2]], lo: undefined, hi: undefined });
      if (e > y1) n.push({ ...b, a: [b.a[0], y1, b.a[2]], b: [...b.b], lo: undefined, hi: undefined });
      return n;
    }));
  cut(y + 0.2, y + top);
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + Math.random(), k = 0.12 + Math.random() * 0.14; // prettier-ignore
    L = boxesCarve(
      L,
      [x + Math.cos(a) * 0.24, y + (i % 2 ? 0.2 : top + 0.06), z + Math.sin(a) * 0.24],
      k,
      0.045,
      [0.16, 0.05, 0.02],
      0.7,
    );
  }
  stay.list = L.filter(b => !b.glow);
  stay.solo = true;
  PLACE.movers.push(stay);
  const big = u.c, rust = [0.42, 0.25, 0.17]; // prettier-ignore
  crateBreak(u, [0, 0, 0], 1.6);
  // plates and lengths of pipe
  for (let i = 0; i < 15; i++) {
    const a = (i / 15) * 6.283 + Math.random(), v = 2.2 + Math.random() * 4.2, long = i % 3 === 0; // prettier-ignore
    scrapFly(r, long ? rust : big.map(k => k * (0.7 + 0.6 * Math.random())), x + Math.cos(a) * 0.25, y + 0.4 + Math.random() * (top - 0.6), z + Math.sin(a) * 0.25, long ? 0.6 + Math.random() * 0.5 : 0.3 + Math.random() * 0.4, long ? 0.11 : 0.035, long ? 0.12 : 0.2 + Math.random() * 0.2, a, i % 2, Math.cos(a) * v, 1.2 + Math.random() * 3.4, Math.sin(a) * v); // prettier-ignore
  }
  for (let i = 0; i < 26; i++)
    bitFly(
      r,
      i % 3 ? big : [0.12, 0.1, 0.1],
      x,
      y + 0.3 + Math.random() * 2,
      z,
      0.04 + Math.random() * 0.08,
      impactWild(11),
      1 + Math.random() * 4.5,
      impactWild(11),
    );
  for (let i = 0; i < 26; i++)
    impactBit(
      1,
      x,
      mid,
      z,
      impactWild(13),
      1 + Math.random() * 5,
      impactWild(13),
      0.012 + Math.random() * 0.012,
      1.3,
      [1, 0.5, 0.14],
    );
  for (let i = 0; i < 16; i++)
    impactBit(
      2,
      x + impactWild(0.8),
      y + 0.2 + Math.random() * 2.4,
      z + impactWild(0.8),
      impactWild(5),
      0.5 + Math.random(),
      impactWild(5),
      0.34,
      2.2,
      i % 3 ? [0.2, 0.17, 0.16] : DUST,
    );
  for (let i = 0; i < 3; i++) impactBit(3, x, y + 0.7 + i * 0.7, z, 0, 0, 0, 0.9, 0.13, [1, 0.56, 0.2]);
  LEAKS.list = LEAKS.list.filter(l => l.u !== u);
  q.burn = COLUMN.burn;
  sfx("columnBlow", [x, mid, z], 1);
  armBurst(x, mid, z, COLUMN.r, COLUMN.n, 0);
  for (const o of columnsOf())
    if (o !== u && !o.broken && len2(o.column.x - x, o.column.z - z) < COLUMN.r + 1.2) columnArm(o, 0.35);
  // and you
  const dx = BODY.x - x, dz = BODY.z - z, d = len2(dx, dz) || 1; // prettier-ignore
  if (d < COLUMN.r && seesYou(x, mid, z)) {
    const k = 1 - d / COLUMN.r;
    fightHurt(0.6 + 1.6 * k, [x, mid, z], true);
    moveShove((dx / d) * (3 + 5 * k), 2.6, (dz / d) * (3 + 5 * k));
  }
}
function columnTick(u, dt) {
  const q = u.column;
  if (u.broken) {
    // the wreck burns for a while
    if (!(q.burn > 0)) return;
    q.burn -= dt;
    if (Math.random() < dt * 14)
      impactBit(
        1,
        q.x + impactWild(0.4),
        q.y + 0.25,
        q.z + impactWild(0.4),
        impactWild(0.8),
        0.8 + Math.random() * 1.4,
        impactWild(0.8),
        0.009,
        0.7,
        [1, 0.4, 0.1],
      );
    if (Math.random() < dt * 9)
      impactBit(
        6,
        q.x + impactWild(0.3),
        q.y + 0.3,
        q.z + impactWild(0.3),
        impactWild(0.2),
        0.9,
        impactWild(0.2),
        0.16,
        2.4,
        [0.16, 0.14, 0.14],
      );
    return;
  }
  if (q.t < 0) return;
  q.t -= dt;
  const a = Math.random() * 6.283, v = q.y + 0.4 + Math.random() * 2; // prettier-ignore
  impactBit(
    1,
    q.x + Math.cos(a) * 0.32,
    v,
    q.z + Math.sin(a) * 0.32,
    Math.cos(a) * 3 + impactWild(2),
    1 + impactWild(2),
    Math.sin(a) * 3 + impactWild(2),
    0.009,
    0.5,
    [1, 0.45, 0.13],
  );
  impactBit(
    6,
    q.x + Math.cos(a) * 0.34,
    v,
    q.z + Math.sin(a) * 0.34,
    Math.cos(a) * 4,
    0.6,
    Math.sin(a) * 4,
    0.1,
    0.5,
    [0.7, 0.68, 0.66],
  );
  if (Math.sin(q.t * (26 - 12 * q.t)) > 0.6) impactBit(3, q.x, v, q.z, 0, 0, 0, 0.5, 0.05, [1, 0.25, 0.08]);
  if (q.t < 0) columnBlow(u);
}

// ---- leaks ----
// steam out of a hole at p, away from the wall or the pipe's middle (n), for a while
function leakNew(p, n, secs, u, hard = 1) {
  if (LEAKS.list.length >= LEAKS.most) LEAKS.list.shift();
  LEAKS.list.push({ p: [...p], n: [...n], t: secs, all: secs, u, hard, place: PLACE });
  sfx("leak", p, 0.8 * hard);
}
function leaksTick(dt) {
  for (let i = LEAKS.list.length; i--; ) {
    const l = LEAKS.list[i];
    if (l.place !== PLACE || (l.t -= dt) < 0) {
      LEAKS.list.splice(i, 1);
      continue;
    }
    const k = Math.min(1, l.t / 1.5) * l.hard;
    if (Math.random() < dt * 34 * k) impactBit(6, l.p[0], l.p[1], l.p[2], l.n[0] * 4.4 * k + impactWild(0.7), l.n[1] * 4.4 * k + 0.4 + impactWild(0.6), l.n[2] * 4.4 * k + impactWild(0.7), 0.035, 0.85, [0.78, 0.76, 0.74]); // prettier-ignore
  }
}
// the first pipe on the way from a along d (unit), no further than `far`
function pipeShot(a, d, far) {
  let best = far, at = null; // prettier-ignore
  for (const r of PLACE.rooms)
    for (const q of r.pipes || []) {
      const t = rayLine(a, d, far + 0.1, q.a, q.b, q.r + 0.015);
      if (t > 0.3 && t < best) ((best = t), (at = q));
    }
  if (
    !at ||
    LEAKS.list.some(l => len3(l.p[0] - a[0] - d[0] * best, l.p[1] - a[1] - d[1] * best, l.p[2] - a[2] - d[2] * best) < 0.25)
  )
    return false;
  vadd(THA, a, d, best);
  vadd(THB, THA, d, -0.05);
  leakNew(THB, [-d[0], -d[1] * 0.5, -d[2]], 6 + Math.random() * 3);
  for (let i = 0; i < 6; i++)
    impactBit(
      1,
      THB[0],
      THB[1],
      THB[2],
      -d[0] * 2 + impactWild(4),
      1 + impactWild(3),
      -d[2] * 2 + impactWild(4),
      0.006,
      0.6,
      SPARK,
    );
  return true;
}

{
  const put = modelAt, rack = goodsRack, ready = breakReady, tick = breakTick, holds = crateHolds, hurt = crateHurt, fall = crateBreak, sparks = fxSparks, tube = pipe; // prettier-ignore
  modelAt = (room, name, ...a) => {
    const from = room instanceof Room ? room.list.length : -1, out = put(room, name, ...a); // prettier-ignore
    if (from >= 0 && !THINGS_OFF.includes(name)) thingMark(room, from);
    return out;
  };
  goodsRack = (wall, ...a) => {
    const from = wall.room instanceof Room ? wall.room.list.length : -1;
    rack(wall, ...a);
    if (from >= 0) thingMark(wall.room, from);
  };
  pipe = (room, a, b, r, ...o) => (
    tube(room, a, b, r, ...o),
    r > 0.05 && room instanceof Room && (room.pipes ||= []).push({ a, b, r })
  );
  breakReady = () => (thingsReady(), ready());
  crateHolds = u => {
    if (u.column) return false;
    if (u.fixed) return true;
    // (nobody loses the chair he sits on, or the counter he works at)
    if (u.thing) for (const p of PEOPLE) if (p.parts && !p.gone && p.pos[0] > u.lo[0] - 0.7 && p.pos[0] < u.hi[0] + 0.7 && p.pos[2] > u.lo[2] - 0.7 && p.pos[2] < u.hi[2] + 0.7 && !FOES.list.some(f => f.p === p)) return true; // prettier-ignore
    return holds(u);
  };
  crateHurt = (u, n, x, y, z, dir) => {
    const q = u.column;
    if (!q || u.broken || !BREAK.on) return hurt(u, n, x, y, z, dir);
    if (n < 0.45) n *= 1.6; // (their rounds count for more on it: do not stay behind one)
    if (u.hp - n <= 0) {
      u.hp = 0.01;
      thingHole(u, n, x, y, z, dir);
      columnArm(u);
      return true;
    }
    const out = hurt(u, n, x, y, z, dir);
    if (n >= 0.35 && (u.hp < u.most * 0.6 || Math.random() < 0.3) && q.spots.length < 4)
      (q.spots.push(1),
        leakNew([x - dir[0] * 0.06, y, z - dir[2] * 0.06], [-dir[0], 0.1, -dir[2]], 1e3, u, 0.5 + 0.12 * q.spots.length));
    return out;
  };
  crateBreak = (u, dir, hard) => {
    if (u.broken) return;
    thingBreak(u, dir, hard);
    fall(u, dir, hard);
  };
  fxSparks = (p, d, n) => {
    sparks(p, d, n);
    if (!FIGHT.on || !PLACE.bits) return;
    const l = vdist(p, EYEP);
    if ((p[0] - EYEP[0]) * d[0] + (p[1] - EYEP[1]) * d[1] + (p[2] - EYEP[2]) * d[2] > l * 0.999)
      pipeShot([...EYEP], [...d], l + 0.12);
  };
  breakTick = dt => {
    for (const r of PLACE.rooms) if (r.units) for (const u of r.units) if (u.column) columnTick(u, dt);
    leaksTick(dt);
    tick(dt);
  };
}
Object.assign(SFX, {
  // steam through a small hole; a column that is about to go; one that goes
  leak: k => (k.nz(1.5, 2600, 1500, 0.16, "bandpass", 0.8, 0, 0.05), k.tone("sine", 1250, 900, 0.05, 0.08)),
  columnVent: k => {
    k.nz(1.15, 900, 3000, 0.42, "bandpass", 0.9, 0, 0.12);
    k.tone("sawtooth", 62, 128, 1.15, 0.13);
    for (let i = 0; i < 5; i++) k.tone("triangle", 620, 600, 0.07, 0.13, i * 0.21);
  },
  columnBlow: k => {
    k.tone("sine", 86, 22, 0.95, 0.66);
    k.nz(0.16, 1900, 260, 0.55, "lowpass", 0.7);
    k.nz(1.1, 520, 80, 0.34, "lowpass", 0.7, 0.05);
    for (const [t, f] of [[0.28, 330], [0.41, 240], [0.55, 410], [0.78, 290]]) k.nz(0.08, f * 2, f, 0.22, "bandpass", 3, t); // prettier-ignore
  },
}); // prettier-ignore

// ===== 59-tail-water: the water of the dead water works (hull "cistern"). One great measure of water goes round between three basins; a sluice wheel sends it on to the next =====
// The basins of a deck, always in this order: the hall's (a pit 2.6 m deep), the settling basin (another pit), the low ring (sunk ways, knee-deep at most). One is full, the one before it still
// holds a remainder, knee-deep, the third is dry. So there are three states, and every wheel anywhere brings the next one: whoever stands at a wheel can reach all of them.
//   full pit: its stairs are shut by a gate that swims, the float is up (hall: a tower that brings you to the gallery; settling: a raft you cross on).  Dry: the stairs are free, what lay on the bottom is there.
//   the culvert: a low way from the floor of the one pit to the floor of the other. It can be walked while neither is full. Its shutters close by themselves
//   the low ring full: you wade, slowly and heard, and what is live in the water strikes whoever stands in it
// W.water: { zones, n: how many basins, at: which is full (0..2), from, k: 0..1 how far it has gone over, warn, wheels, cul }.  Saved in run.done["water:DECK"].
// ZONE { room, b: basin, pit, x0, z0, x1, z1, floor, lv: [dry, knee, full] heights of the water, y: its height now, was }
const TAILAQ = { deep: -2.6, wade: -0.45, full: -0.15, warn: 2.6, flow: 13, roof: -0.72, step: 0.34, hum: 1.1, strike: 0.5, rest: 4.6, foe: 24 };
const TAILWET = { slow: 1, zone: null, step: 0, lastY: 0, hurtT: 0, drop: 0, ring: 0 }; // (what your own legs feel)
Object.assign(SFX, {
  tailSluice: k => { for (let i = 0; i < 7; i++) (k.tone("triangle", 150 - i * 6, 96, 0.13, 0.26, i * 0.27, 0.01, 900), k.nz(0.09, 1500, 600, 0.2, "bandpass", 4, i * 0.27 + 0.05)); k.tone("sine", 58, 44, 1.6, 0.4, 0.5, 0.4); }, // prettier-ignore
  tailBell: k => [0, 0.55, 1.1].forEach(t => [1, 2.4, 3.9].forEach((m, i) => k.tone("sine", 410 * m, 408 * m, 0.9 - i * 0.2, 0.2 / (1 + i), t, 0.004))),
  tailPour: k => (k.nz(1.3, 900, 620, 0.2, "lowpass", 0.6, 0, 0.35), k.nz(1.2, 2600, 1900, 0.07, "bandpass", 0.8, 0.05, 0.3), k.tone("sine", 92, 70, 1.1, 0.13, 0, 0.3)),
  tailWade: k => (k.nz(0.24, 700, 1900, 0.3, "bandpass", 0.9, 0, 0.05), k.nz(0.3, 420, 200, 0.28, "lowpass", 0.8, 0.06), k.tone("sine", 240 + 160 * Math.random(), 520, 0.08, 0.06, 0.12)),
  tailPlunge: k => (k.nz(0.5, 1400, 260, 0.6, "lowpass", 0.7), k.tone("sine", 120, 44, 0.4, 0.5), k.nz(0.9, 3200, 900, 0.16, "bandpass", 0.7, 0.12, 0.2)),
  tailLiveHum: k => (k.tone("sawtooth", 98, 104, 0.95, 0.12, 0, 0.5, 700), k.tone("square", 196, 208, 0.9, 0.05, 0.1, 0.6, 1600)),
  tailSettle: k => (k.tone("triangle", 96, 60, 0.5, 0.4), k.nz(0.3, 500, 200, 0.4, "lowpass", 0.8), k.tone("sine", 210, 190, 0.7, 0.07, 0.1, 0.2)),
});

// ---------- where the basins are: read from the plan, before anything is built ----------
// what must keep its floor in room q: before the doors, what the tale has asked for, a tear. [[x0, z0, x1, z1]...]
function tailDryRects(W, q, m = 1.15) {
  const out = [], D = W.plan.doors.filter(d => d.a === q.id || d.b === q.id).map(d => [tailSide(q, d), d.at, d.w]); // prettier-ignore
  if (q.id === W.plan.entry) D.push(["W", 0, 1]);
  if (W.plan.link && q.id === W.plan.exit) D.push(["E", W.plan.link.z, 1]);
  if (q.torn) D.push([q.torn.side, q.torn.at, q.torn.w + 0.8]);
  for (const [s, at, w] of D) { const a = at - w / 2 - 0.35, b = at + w / 2 + 0.35; out.push(s === "N" ? [a, q.z0 - 1, b, q.z0 + m] : s === "S" ? [a, q.z1 - m, b, q.z1 + 1] : s === "W" ? [q.x0 - 1, a, q.x0 + m, b] : [q.x1 - m, a, q.x1 + 1, b]); } // prettier-ignore
  for (const p of q.put) if (p.place) out.push([p.place[0] - 0.75, p.place[1] - 0.75, p.place[2] + 0.75, p.place[3] + 0.75]);
  return out;
}
const tailMeets = (a, l) => l.some(b => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1]);
// the largest free rectangle in room q, m from its walls, between least and most: [x0, z0, x1, z1] or null. on: [x, z] as near to there as can be
function tailPoolRect(W, q, m, least, most, on) {
  const dry = tailDryRects(W, q), w0 = q.x1 - q.x0 - 2 * m, d0 = q.z1 - q.z0 - 2 * m, H = v => Math.floor(v * 2) / 2; // prettier-ignore
  let best = null, top = 0; // prettier-ignore
  for (let w = H(Math.min(most, w0)); w >= least; w -= 0.5)
    for (let d = H(Math.min(most, d0)); d >= least; d -= 0.5) {
      if (w * d <= top - 4) continue;
      for (let x = q.x0 + m; x <= q.x1 - m - w + 0.01; x += 0.5)
        for (let z = q.z0 + m; z <= q.z1 - m - d + 0.01; z += 0.5) {
          const n = w * d - 0.6 * (Math.abs(x + w / 2 - on[0]) + Math.abs(z + d / 2 - on[1]));
          if (n > top && !tailMeets([x, z, x + w, z + d], dry)) ((top = n), (best = [x, z, x + w, z + d]));
        }
    }
  return best;
}
// the longest stretch of a way that has no door in it, as wide as the way: [x0, z0, x1, z1] or null
function tailTroughRect(W, q) {
  const dry = tailDryRects(W, q, 0.95), x = q.x1 - q.x0 >= q.z1 - q.z0, a = (x ? q.x0 : q.z0) + 0.75, b = (x ? q.x1 : q.z1) - 0.75; // prettier-ignore
  let best = null, long = 2.5; // prettier-ignore
  const R = (u, v) => (x ? [u, q.z0, v, q.z1] : [q.x0, u, q.x1, v]);
  for (let u = a; u < b - 2.5; u += 0.25) { let v = u + 2.5; if (tailMeets(R(u, v), dry)) continue; while (v + 0.25 <= b && v - u < 9 && !tailMeets(R(u, v + 0.25), dry)) v += 0.25; if (v - u > long) ((long = v - u), (best = R(u, v))); } // prettier-ignore
  return best;
}
// all the water of deck W, once
function tailBasins(W) {
  if (W.water) return W.water;
  const Q = (W.water = { zones: [], at: 0, k: 1, warn: 0, from: 0, wheels: [], floats: [], t: 0, cul: null, foeT: 12, told: {}, live: null }), rnd = tailRnd((W.run.seed || 1) + "water" + (W.n || 0)); // prettier-ignore
  const add = (q, b, pit, R) => { const floor = pit ? TAILAQ.deep : TAILAQ.wade, lv = pit ? [floor, floor + 0.42, TAILAQ.full] : [floor, floor + 0.13, -0.05], z = { room: q, b, pit, x0: R[0], z0: R[1], x1: R[2], z1: R[3], floor, lv, y: floor, was: null, x: R[2] - R[0] >= R[3] - R[1] }; Q.zones.push(z); q.pool = Q.zones.length - 1; return z; }; // prettier-ignore
  const kindOf = q => tailKind(q.kind).pool, mid = q => [(q.x0 + q.x1) / 2, (q.z0 + q.z1) / 2]; // prettier-ignore
  const hall = W.plan.rooms.find(q => kindOf(q) === "hall"), settle = W.plan.rooms.find(q => kindOf(q) === "settle"); // prettier-ignore
  let A = null, B = null; // prettier-ignore
  // (a wider way round it where a tale has something to put down)
  if (hall) { const R = tailPoolRect(W, hall, hall.put.some(p => p.what === "beat") ? 2 : 1.7, 4.5, 8, mid(hall)); if (R) A = add(hall, 0, true, R); } // prettier-ignore
  if (settle) { const c = mid(settle), a = A && [(A.x0 + A.x1) / 2, (A.z0 + A.z1) / 2], R = tailPoolRect(W, settle, settle.put.some(p => p.what === "beat") ? 1.7 : 1.35, 3.5, 7, a ? [clamp(a[0], settle.x0, settle.x1), clamp(a[1], settle.z0, settle.z1)] : c); if (R) B = add(settle, 1, true, R); } // prettier-ignore
  for (const q of W.plan.rooms) { if (kindOf(q) !== "low" || q.put.some(p => p.what === "person" || p.what === "keeper")) continue; const R = tailTroughRect(W, q); if (R) add(q, 2, false, R); } // prettier-ignore
  if (A && B) Q.cul = tailCulvertWay(W, A, B);
  const kept = W.run.done && W.run.done["water:" + (W.n || 0)];
  Q.at = Q.from = kept !== undefined ? kept : rnd.int(0, 2);
  for (const z of Q.zones) z.y = tailLevel(z, Q.at);
  return Q;
}
// where the low way between two pits can run, straight and 1.4 m wide: { x: along x?, a, b: its ends, u: its middle across, first: the zone at a } or null
function tailCulvertWay(W, A, B) {
  for (const x of [true, false]) {
    const [p, q] = (x ? A.x0 < B.x0 : A.z0 < B.z0) ? [A, B] : [B, A], a = x ? p.x1 : p.z1, b = x ? q.x0 : q.z0, lo = Math.max(x ? p.z0 : p.x0, x ? q.z0 : q.x0) + 0.85, hi = Math.min(x ? p.z1 : p.x1, x ? q.z1 : q.x1) - 0.85; // prettier-ignore
    if (b - a > 1.5 && b - a < 14 && hi - lo >= 0) return { x, a, b, u: (lo + hi) / 2, first: p, last: q };
  }
  return null;
}
// how high the water stands in zone z when basin `at` is full
const tailLevel = (z, at) => z.lv[z.b === at ? 2 : z.b === (at + 2) % 3 ? 1 : 0];
// the basin of room q, or null (hull.deck asks: it leaves the floor open there)
const tailPoolOf = q => { const W = q && q.pool !== undefined && tailDeckOf(q); return W ? W.water.zones[q.pool] : null; }; // prettier-ignore
// the zone at (x, z), or null
function tailZoneAt(W, x, z, m = 0) {
  for (const q of W.water.zones) if (x > q.x0 - m && x < q.x1 + m && z > q.z0 - m && z < q.z1 + m) return q;
  return null;
}
// are you (or is x, y, z) in the low way under the rooms
const tailInCulvert = (C, x, y, z) => !!C && y < -0.4 && (C.x ? x > C.a - 0.1 && x < C.b + 0.1 && Math.abs(z - C.u) < 0.9 : z > C.a - 0.1 && z < C.b + 0.1 && Math.abs(x - C.u) < 0.9);
// the floor at (x, z) for whoever walks by himself: steps at both ends of a trough, the stairs of a pit
function tailWaterFloor(W, x, z) {
  const q = tailZoneAt(W, x, z);
  if (!q) return 0;
  if (!q.pit) { const u = q.x ? x : z, a = q.x ? q.x0 : q.z0, b = q.x ? q.x1 : q.z1, e = Math.min(u - a, b - u); return e < TAILAQ.step ? q.floor / 2 : q.floor; } // prettier-ignore
  const S = q.stair;
  if (S && x > S.x0 && x < S.x1 && z > S.z0 && z < S.z1) return Math.max(q.floor, -(Math.floor(Math.abs((S.x ? x : z) - S.from) / S.run) + 1) * S.rise);
  return q.floor;
}

// ---------- the water moves ----------
// send it on to the next basin. who: a foe, or you when left out. False while it still flows
function tailSluiceGo(W, who) {
  const Q = W.water;
  if (Q.warn > 0 || Q.k < 1) return false;
  Object.assign(Q, { from: Q.at, at: (Q.at + 1) % 3, k: 0, warn: TAILAQ.warn, pourT: 0 });
  for (const z of Q.zones) z.was = z.y;
  tailSetDone("water:" + W.n, Q.at);
  for (const z of Q.zones) if (tailLevel(z, Q.at) > z.y + 0.1) sfx("tailBell", tailZoneMid(z), 0.8);
  tailLoud(BODY.x, BODY.z, 7);
  tailEmit("sluice", { at: Q.at, foe: who || null });
  return true;
}
const tailZoneMid = z => (z.mid ||= [(z.x0 + z.x1) / 2, z.floor + 0.6, (z.z0 + z.z1) / 2]);
// once a frame: how high it stands everywhere, and all that swims or shuts with it
function tailWaterFlow(dt, W) {
  const Q = W.water;
  Q.t += dt;
  if (Q.warn > 0) Q.warn -= dt;
  else if (Q.k < 1) {
    Q.k = Math.min(1, Q.k + dt / TAILAQ.flow);
    if ((Q.pourT -= dt) <= 0) { Q.pourT = 0.62; for (const z of Q.zones) if (Math.abs(tailLevel(z, Q.at) - z.was) > 0.3 && tailNearRoom(W, z.room)) sfx("tailPour", tailZoneMid(z), tailLevel(z, Q.at) > z.was ? 0.9 : 0.5); } // prettier-ignore
    if (Q.k >= 1) for (const z of Q.zones) if (z.pit) sfx("tailSettle", tailZoneMid(z), 0.7);
  }
  const u = Q.k * Q.k * (3 - 2 * Q.k);
  for (const z of Q.zones) {
    const to = tailLevel(z, Q.at);
    z.up = Q.k < 1 && z.was !== null && to > z.was + 0.1;
    if (Q.k < 1 && z.was !== null) z.y = lerp(z.was, to, u);
    else z.y = to;
    z.depth = z.y - z.floor;
    if (z.set) z.set(z, dt, Q);
  }
  for (const m of Q.gauges || []) { const z = m.b, l = z === Q.at ? 1 : z === (Q.at + 2) % 3 ? 0.24 : 0.05, w = z === Q.from ? 1 : z === (Q.from + 2) % 3 ? 0.24 : 0.05, v = Q.k < 1 ? lerp(w, l, u) : l; m.mat[5] = v; } // prettier-ignore
}

// ---------- you, in it ----------
for (const k of ["speed", "run", "crouch"]) {
  // (as 53 does it for the cold: read through a factor, and only on a deck of this kind)
  const was = Object.getOwnPropertyDescriptor(WALK, k); let v = WALK[k]; // prettier-ignore
  Object.defineProperty(WALK, k, { get: () => (was.get ? was.get.call(WALK) : v) * (TAIL.W && TAIL.W.water && PLACE && PLACE.tailW === TAIL.W ? TAILWET.slow : 1), set: n => (was.set ? was.set.call(WALK, n) : (v = n)), enumerable: true, configurable: true }); // prettier-ignore
}
// your legs, your steps, and what happens when it closes over you
function tailWaterYou(dt, W) {
  const Q = W.water, b = BODY, T = TAILWET, cul = tailInCulvert(Q.cul, b.x, b.y, b.z), over = tailZoneAt(W, b.x, b.z), z = cul && over && !over.pit ? null : over, feet = b.y; // prettier-ignore
  // (20-moves takes everything under the floor for a hole: here it is only one if you really fell)
  if (b.ground) T.lastY = feet;
  if (T.lastY - feet < 1.1 || T.lastY < -0.3) b.falling = 0;
  const water = cul ? TAILAQ.deep + 0.1 : z ? z.y : -9, deep = z || cul ? water - feet : 0; // prettier-ignore
  T.zone = deep > 0.04 ? z : null;
  T.deep = Math.max(0, deep);
  const want = deep > 0.1 ? lerp(0.86, 0.5, clamp((deep - 0.1) / 0.32, 0, 1)) : 1;
  T.slow += (want - T.slow) * Math.min(1, dt * 6);
  if (deep > 0.08 && b.ground && !b.pose) {
    T.step += len2(b.vx, b.vz) * dt;
    if (T.step > 0.74) { T.step = 0; const m = deep < 0.2 ? 4 : b.low > 0.5 ? 5 : b.pace > 1.2 ? 12 : 8.5; sfx("tailWade", null, clamp(deep * 1.8, 0.3, 0.9)), noiseMake(b.x, b.z, m, 0.3), (T.ring = 0.001); if (deep > 0.25) tailOnceTell("wade", "Every step in this can be heard.", 3.5); } // prettier-ignore
  } else T.step = Math.min(T.step, 0.5);
  if (Q.ring) { const m = Q.ring; if (T.ring > 0 && z) { if (T.ring === 0.001) ((m.mat[12] = b.x), (m.mat[14] = b.z)); T.ring += dt; m.mat[0] = m.mat[10] = 0.35 + T.ring * 1.1; m.mat[13] = water + 0.006; m.hidden = T.ring > 0.8; if (m.hidden) T.ring = 0; } else m.hidden = true; } // prettier-ignore
  // over your chest: it takes your feet away, and you come up at the edge, wet through
  if (z && z.pit && !b.pose && !FIGHT.down && deep > 1.2) tailHaulOut(W, z);
  if (z && z.pit && z.up && Q.k < 0.5) tailOnceTell("rise", "The water is coming up. Get to the stairs.", 4);
}
// the way out of a full basin: up over the nearest piece of its edge that is free. It costs you blood, never the ship
function tailHaulOut(W, z) {
  const b = BODY, c = tailRimSpot(W, z, b.x, b.z), y = Math.min(b.y + 1.5, z.y + 0.25), yaw = Math.atan2(c[1] - b.z, c[0] - b.x); // prettier-ignore
  sfx("tailPlunge", null, 1);
  fightHurt(1, null, true);
  if (FIGHT.down) return;
  tailOnceTell("haul", "It takes your feet away. You come up at the edge.", 4);
  tailLoud(b.x, b.z, 9);
  const t = yaw + (c[2] || 0) * 0;
  bodyPose([[0, b.x, y, b.z, b.yaw, b.pitch, 0], [0.7, lerp(b.x, c[0], 0.55), z.y + 0.2, lerp(b.z, c[1], 0.55), b.yaw + turnTo(b.yaw, t), 0.1, 0.12], [1.5, lerp(b.x, c[0], 0.86), 0.75, lerp(b.z, c[1], 0.86), b.yaw + turnTo(b.yaw, t), -0.5, -0.1], [2.3, c[0], 1.6, c[1], b.yaw + turnTo(b.yaw, t), -0.1, 0]]); // prettier-ignore
}
// a place to stand on the edge of basin z, nearest to (x, z)
function tailRimSpot(W, q, x, z) {
  let best = null, least = 1e9; // prettier-ignore
  for (let i = 0; i < 48; i++) {
    const s = i >> 2, t = (s + 0.5) / 12, m = 0.62, p = i % 4 === 0 ? [lerp(q.x0, q.x1, t), q.z0 - m] : i % 4 === 1 ? [lerp(q.x0, q.x1, t), q.z1 + m] : i % 4 === 2 ? [q.x0 - m, lerp(q.z0, q.z1, t)] : [q.x1 + m, lerp(q.z0, q.z1, t)], d = len2(p[0] - x, p[1] - z); // prettier-ignore
    if (d < least && standAt(p[0], p[1], 0.26)) ((least = d), (best = p));
  }
  const K = W.kits[q.room.id];
  return best || [K.doors[0].inX, K.doors[0].inZ];
}

// ---------- the others, in it ----------
// the net for those who walk by themselves, laid over the troughs (22 only knows floor at height 0). Once, in the frame before 52 hands the net over
function tailWaterNet(W) {
  const N = W.nav;
  for (const q of W.water.zones) {
    if (q.pit) continue;
    for (let j = Math.floor((q.z0 - 0.5 - N.z) / NAV_S); j <= (q.z1 + 0.5 - N.z) / NAV_S; j++)
      for (let i = Math.floor((q.x0 - 0.5 - N.x) / NAV_S); i <= (q.x1 + 0.5 - N.x) / NAV_S; i++) {
        const x = N.x + (i + 0.5) * NAV_S, z = N.z + (j + 0.5) * NAV_S; // prettier-ignore
        if (i < 0 || j < 0 || i >= N.w || j >= N.h || x < q.room.x0 + 0.3 || x > q.room.x1 - 0.3 || z < q.room.z0 + 0.3 || z > q.room.z1 - 0.3) continue;
        if (!tailZoneAt(W, x, z, 0.3)) continue;
        N.ok[j * N.w + i] = tailWadeFree(x, z) ? 1 : 0;
      }
    if (W.navRooms) delete W.navRooms[q.room.id];
  }
}
// nothing in the way of a body at (x, z) between knee and head, in a trough
function tailWadeFree(x, z) {
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const L = stillAt(x + i * 0.3, z + j * 0.3); if (L) for (const s of L) if (s[4] > 0.14 && s[1] < 1.6 && len2(x - clamp(x, s[0], s[3]), z - clamp(z, s[2], s[5])) < 0.28) return false; } // prettier-ignore
  return true;
}
// they step down into it, it holds them back, it is heard; and somebody who hunts you while you stand low goes to a wheel
function tailWaterThem(dt, W) {
  const Q = W.water;
  for (const f of FOES.list) {
    if (f.dead || f.off || f.K.fly) continue;
    f.p.stairs = true;
    const z = tailZoneAt(W, f.p.x, f.p.z);
    if (!z || z.pit || z.depth < 0.1) continue;
    // (their legs come up to speed again by themselves: so this is a bound, not a drag)
    const v = len2(f.vx, f.vz), most = lerp(2.4, f.awake ? 1.3 : 0.6, clamp(z.depth / 0.4, 0, 1)); // prettier-ignore
    if (v > most) ((f.vx *= most / v), (f.vz *= most / v));
    if ((f.wadeT = (f.wadeT || 0) + len2(f.vx, f.vz) * dt) > 0.74) ((f.wadeT = 0), sfx("tailWade", f.p.pos, 0.6));
  }
  tailSluiceFoe(dt, W);
}
// is it worth their while: would the next turn bring water to where you are now
function tailLowNow(W) {
  const Q = W.water, z = tailZoneAt(W, BODY.x, BODY.z); // prettier-ignore
  if (tailInCulvert(Q.cul, BODY.x, BODY.y, BODY.z)) return true;
  return !!z && BODY.y < -0.3 && z.b === (Q.at + 1) % 3;
}
function tailSluiceFoe(dt, W) {
  const Q = W.water, D = Q.duty; // prettier-ignore
  if (D) {
    const f = D.f, w = D.w; // prettier-ignore
    if (!tailStands(f) || !f.awake || f.state === "attack" || (D.left -= dt) < 0 || Q.warn > 0 || Q.k < 1) return void (Q.duty = null);
    f.lost = 0; // (they know well enough where you are)
    if (len2(f.p.x - w.step[0], f.p.z - w.step[1]) < 0.8) {
      D.at = (D.at || 0) + dt;
      Object.assign(f, { state: "stagger", t: 0, wait: 0.5 });
      if (D.at > 0.9) (sfx("tailSluice", w.at, 1), (w.spin = 1), tailSluiceGo(W, f), (Q.duty = null), (Q.foeT = TAILAQ.foe), tailOnceTell("foewheel", "One of them is at the sluice.", 3.5));
    } else if ((D.again = (D.again || 0) - dt) < 0) ((D.again = 0.6), navWay(f, w.step[0], w.step[1]) ? ((f.state = "go"), (f.t = 0)) : (Q.duty = null));
    return;
  }
  if ((Q.foeT -= dt) > 0) return;
  Q.foeT = 0.5;
  if (Q.warn > 0 || Q.k < 1 || !W.navOk || !tailLowNow(W)) return;
  let one = null, by = null, least = 13; // prettier-ignore
  for (const f of FOES.list) if (tailStands(f) && f.awake && !f.K.fly && f.state !== "attack") for (const w of Q.wheels) if (!w.high) { w.step ||= tailNetNear(W, w.room, ...w.front); const d = len2(f.p.x - w.step[0], f.p.z - w.step[1]); if (d < least) ((least = d), (one = f), (by = w)); } // prettier-ignore
  if (one && (least < 0.8 || navWay(one, by.step[0], by.step[1]))) ((Q.duty = { f: one, w: by, left: 14 }), (one.state = "go"), (one.t = 0), sfx("foeCall", one.p.pos, 0.8));
}

// ---------- live water ----------
// a feed that came down into the trough: it hums and glows, then it strikes all of the water at once. And the plates of a live deck (53) do the same where they lie under water
function tailWaterLive(dt, W) {
  const L = W.water.live;
  if (L) {
    const z = L.z, on = z.depth > 0.1 && W.power[z.room.power] > 0.5 && tailNearRoom(W, z.room); // prettier-ignore
    if (!on) { if (L.any) ((L.any = false), (L.t = 0), (L.lamp.on = 0), (L.glow.hidden = L.arc[0].hidden = L.arc[1].hidden = true)); } // prettier-ignore
    else {
      L.any = true;
      const A = TAILAQ, k = (L.t = (L.t + dt) % (A.hum + A.strike + A.rest)), warn = k < A.hum, live = !warn && k < A.hum + A.strike; // prettier-ignore
      if (warn && L.was !== 1) sfx("tailLiveHum", L.at, 0.8);
      if (live && L.was !== 2) { sfx("spark", L.at, 1), sfx("adzap", L.at, 0.7), (L.hit = false); for (let i = 0; i < 4; i++) fxSpark(L.at[0], z.y + 0.05, L.at[2], 0, 1.7, 0, 2.6, 0.4); } // prettier-ignore
      L.was = warn ? 1 : live ? 2 : 0;
      const f = Math.floor(L.t * 22) & 1;
      (L.glow.hidden = !(live || (warn && (k > 0.6 || f)))), (L.arc[0].hidden = !live || !!f), (L.arc[1].hidden = !live || !f);
      (L.glow.mat[13] = z.y + 0.004), (L.arc[0].mat[13] = L.arc[1].mat[13] = z.y);
      L.lamp.on = live ? 0.6 + 0.4 * Math.random() : warn ? 0.25 * (k / A.hum) : 0;
      if (live && k > A.hum + 0.06) tailWaterStrike(W, z);
      if (warn && TAIL.at === z.room) tailOnceTell("live", "A feed has come down into the water. It hums before it bites.", 4.5);
    }
  }
  for (const S of W.shocks || []) {
    const z = S.q.pool !== undefined && W.water.zones[S.q.pool];
    if (!z || z.pit) continue;
    for (const b of S.bands) {
      if (b.wet === undefined) b.wet = b.u1 > (z.x ? z.x0 : z.z0) && b.u0 < (z.x ? z.x1 : z.z1);
      if (!b.wet) continue;
      b.hum.at[1] = b.arc[0].at[1] = b.arc[1].at[1] = (z.depth > 0.05 ? z.y : z.floor) - 0.02;
      if (b.lit === 1 && z.depth > 0.1) tailWaterStrike(W, z);
    }
  }
}
// the water of zone z bites: you, and them
function tailWaterStrike(W, z) {
  if (TAILWET.zone === z && TAILWET.deep > 0.06 && fightHurt(1, [z.x0, 0, z.z0])) ((MOVE.dipV -= 0.6), sfx("adzap", null, 0.9));
  for (const f of FOES.list) if (tailStands(f) && !f.K.fly && !(f.wetT > W.t) && tailZoneAt(W, f.p.x, f.p.z) === z) ((f.wetT = W.t + 2.2), tailHit(f, 1, f.p.x + 0.1, f.p.z, 0.6)); // prettier-ignore
}

// hang the torn feed into one of the troughs of deck W, on three decks of four: a cable down the wall into the water, the net of light on it, its arcs
function tailFeedHang(W) {
  const Q = W.water, rnd = tailRnd((W.run.seed || 1) + "feed" + (W.n || 0)), all = Q.zones.filter(z => !z.pit && z.room.role === "way" && z.room.id !== W.plan.entry && !(W.shocks || []).some(s => s.q === z.room)); // prettier-ignore
  if (!all.length || rnd() > 0.85) return;
  const z = rnd.pick(all), r = W.rooms[z.room.id], u = z.x ? lerp(z.x0, z.x1, 0.35 + 0.3 * rnd()) : z.x0 + 0.07, v = z.x ? z.z0 + 0.07 : lerp(z.z0, z.z1, 0.35 + 0.3 * rnd()), top = z.room.h, BK = [0.05, 0.05, 0.06]; // prettier-ignore
  // the cable: torn from its clips, down the wall, its end bare
  for (let i = 0; i < 9; i++) { const f = i / 9, y1 = lerp(top - 0.1, z.floor + 0.12, f), y0 = lerp(top - 0.1, z.floor + 0.12, f + 1 / 9) - 0.02, o = 0.035 * Math.sin(i * 1.7); r.box(u - 0.022 + (z.x ? o : 0), y0, v - 0.022 + (z.x ? 0 : o), u + 0.022 + (z.x ? o : 0), y1, v + 0.022 + (z.x ? 0 : o), BK, { solid: false, rim: 0.3 }); } // prettier-ignore
  for (const e of [-0.02, 0, 0.02]) r.box(u + e - 0.004, z.floor + 0.02, v + e * 0.5 - 0.004, u + e + 0.004, z.floor + 0.14, v + e * 0.5 + 0.004, [0.8, 0.45, 0.2], { solid: false });
  const at = [u, z.floor + 0.3, v], mats = () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), I = [0.62, 0.86, 1]; // prettier-ignore
  const sheet = (name, n, long, w, glow) => {
    const m = new Mover(name, r, [0, 0, 0]);
    for (let i = 0; i < n; i++) { let x = u + (rnd() - 0.5) * 0.2, q = v + (rnd() - 0.5) * 0.2, a = z.x ? (rnd() < 0.5 ? 0.3 : 2.8) : rnd() < 0.5 ? 1.2 : 1.9; for (let k = 0; k < long; k++) { a += (rnd() - 0.5) * 1.5; const l = 0.14 + 0.2 * rnd(), c = x + Math.cos(a) * l, d = q + Math.sin(a) * l; if (c - l < z.x0 + 0.03 || c + l > z.x1 - 0.03 || d - l < z.z0 + 0.03 || d + l > z.z1 - 0.03) { a += 1.6; continue; } m.box(c - l, 0.002, d - w, c + l, 0.006, d + w, I, { glow: glow * (1 - (0.6 * k) / long), solid: false, rim: 0, turn: [0, -a, 0] }).lampless = true; (x += 2 * l * Math.cos(a)), (q += 2 * l * Math.sin(a)); } } // prettier-ignore
    (m.mat = mats()), (m.hidden = true), W.movers.push(m);
    return m;
  };
  const lamp = r.lamp((u + (z.x0 + z.x1) / 2) / 2, 0.25, (v + (z.z0 + z.z1) / 2) / 2, { dir: [0, 1, 0], cone: 178, power: 11, reach: 6, c: [0.5, 0.78, 1], pure: true, fill: 0.6, shadow: false, own: true, on: 0 }); // prettier-ignore
  lamp.bare = true;
  Q.live = { z, at, lamp, glow: sheet("feedGlow", 6, 14, 0.006, 0.12), arc: [sheet("feedArc", 7, 12, 0.012, 0.7), sheet("feedArc", 7, 12, 0.012, 0.7)], t: 1.5 + 3 * rnd(), any: false }; // prettier-ignore
}

// ---------- called by the hull (hull.built, hull.tick) ----------
// what the finished deck still needs: the culvert as a room of its own between the two pits, the feed in the water, plates of a live deck taken out of the troughs
function tailWaterReady(W) {
  const Q = tailBasins(W), P = W.place;
  P.ground = (x, z) => tailWaterFloor(W, x, z);
  if (Q.cul && Q.cul.r) {
    const C = Q.cul, r = C.r, a = W.rooms[C.first.room.id], b = W.rooms[C.last.room.id]; // prettier-ignore
    P.rooms.splice(1, 0, r);
    r.sees.push(W.all, a, b), a.sees.push(r), b.sees.push(r);
    for (const [z, u, to] of [[C.first, C.a, a], [C.last, C.b, b]]) P.portals.push({ rooms: [to, r], box: C.x ? [u - 0.1, z.floor, C.u - 0.7, u + 0.1, TAILAQ.roof, C.u + 0.7] : [C.u - 0.7, z.floor, u - 0.1, C.u + 0.7, TAILAQ.roof, u + 0.1] }); // prettier-ignore
  }
  for (const S of W.shocks || []) {
    const z = S.q.pool !== undefined && Q.zones[S.q.pool], r = W.rooms[S.q.id]; // prettier-ignore
    if (z) for (let i = r.list.length - 1; i >= 0; i--) { const v = r.list[i]; if (!v.solid && !v.turn && v.a[1] >= 0.001 && v.b[1] < 0.023 && v.a[0] < z.x1 && v.b[0] > z.x0 && v.a[2] < z.z1 && v.b[2] > z.z0 && !v.wet) r.list.splice(i, 1); } // prettier-ignore
  }
  // ice, litter and stains that somebody laid on the floor before he knew there was none here
  for (const z of Q.zones) {
    const r = W.rooms[z.room.id];
    for (let i = r.list.length - 1; i >= 0; i--) {
      const v = r.list[i], A = v.a, B = v.b; // prettier-ignore
      if (A[1] < -0.004 || B[1] > 0.05 || A[0] >= z.x1 || B[0] <= z.x0 || A[2] >= z.z1 || B[2] <= z.z0) continue;
      const x = (A[0] + B[0]) / 2, q = (A[2] + B[2]) / 2, cut = [z.x0 - A[0], B[0] - z.x1, z.z0 - A[2], B[2] - z.z1], k = cut.indexOf(Math.max(...cut)); // prettier-ignore
      if (v.turn || cut[k] < 0.05) { if (!v.turn || (x > z.x0 && x < z.x1 && q > z.z0 && q < z.z1)) r.list.splice(i, 1); } // prettier-ignore
      else (k < 2 ? (k ? (A[0] = z.x1) : (B[0] = z.x0)) : k === 2 ? (B[2] = z.z0) : (A[2] = z.z1)); // (the longest piece of it that still lies on the floor)
    }
  }
  tailFeedHang(W);
  // one ring that spreads where you tread
  const m = (Q.ring = new Mover("ripple", W.all, [0, 0, 0])); m.mat = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]), (m.hidden = true); // prettier-ignore
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 6.2832; m.box(0.5, 0, -0.1, 0.53, 0.004, 0.1, [0.5, 0.72, 0.74], { solid: false, rim: 0, turn: [0, a, 0], pivot: [0, 0, 0] }); } // prettier-ignore
  W.movers.push(m);
  tailWaterFlow(0, W);
}
function tailWaterTick(dt, W) {
  const Q = W.water;
  if (!Q) return;
  if (!Q.net && W.mend && !W.mend.length) ((Q.net = true), tailWaterNet(W));
  if (Q.net && W.nav !== Q.netOf) ((Q.netOf = W.nav), tailWaterNet(W)); // (somebody made it again)
  tailWaterFlow(dt, W);
  tailWaterYou(dt, W);
  if (FIGHT.down) return;
  tailWaterThem(dt, W);
  tailWaterLive(dt, W);
}
// nothing of it stays in your legs
for (const n of ["leave", "fall", "deck"]) tailOn(n, () => ((TAILWET.slow = 1), (TAILWET.zone = null), (TAILWET.deep = 0)));

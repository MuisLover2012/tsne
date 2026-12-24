// ===== 58-tail-hazard: the danger that belongs to each hull. It can hurt you, it hurts them as well, and you can use it. Always a sound or a light first. What each does: NOTES-5.md, "Maker" =====
// TAIL_HAZARD[hull] = { build(W) a generator, called by 52 when all rooms are furnished; tick(dt, W) every frame }. What stands in a deck lies in W.haz: { loads, nets, chimes, levers, lights, roll, round }
// hauler: the ship rolls, and what is loose runs or falls.  crank: loads on chains that the shaft pulls to and fro.  choir: chimes in the doorways, and a pipe that covers you is pushed in by whoever comes to see.
// green: growth gives away whoever goes through it, fire eats the air and dies without it.  lockup: sections shut, with whoever is in them.  lamp: each room's light can be put out, or burnt up in one flash
const TAIL_HAZARD = {};
const TAILQK = { roll: [42, 66], warn: 2.6, run: 3.1, shaft: 1.55, rest: 2.2, hold: 14, horn: 1.7, whine: 0.75, flash: 24 };
Object.assign(SFX, {
  tailRollFar: k => (
    k.tone("sine", 41, 33, 2.4, 0.5, 0, 0.8),
    k.tone("triangle", 83, 61, 2.2, 0.16, 0.2, 0.7, 420),
    k.nz(2.2, 240, 120, 0.24, "lowpass", 0.8, 0.1, 0.7)
  ),
  tailCreak: k => { for (let i = 0; i < 5; i++) k.tone("triangle", 210 - i * 14, 260 + i * 9, 0.13, 0.13, i * 0.12 + 0.03 * Math.random(), 0.04, 1200); k.nz(0.6, 800, 500, 0.08, "bandpass", 4, 0, 0.2); }, // prettier-ignore
  tailPawl: k => { for (let i = 0; i < 4; i++) k.nz(0.04, 1300, 500, 0.32, "bandpass", 3, i * 0.17), k.tone("triangle", 240, 150, 0.05, 0.2, i * 0.17); }, // prettier-ignore
  tailCast: k => (k.nz(0.4, 500, 260, 0.2, "lowpass", 0.8, 0, 0.1), k.tone("triangle", 74, 70, 0.45, 0.14, 0, 0.1)),
  tailDrop: k => (
    k.nz(0.45, 420, 90, 0.8, "lowpass", 0.8),
    k.tone("sine", 74, 34, 0.5, 0.7),
    k.nz(0.5, 1600, 500, 0.22, "bandpass", 1, 0.05)
  ),
  tailHorn: k => { for (const t of [0, 0.62, 1.24]) k.tone("sawtooth", 233, 220, 0.36, 0.2, t, 0.04, 900), k.tone("square", 117, 110, 0.36, 0.1, t, 0.04, 500); }, // prettier-ignore
  tailBrim: k => (k.tone("sine", 320, 1500, 0.75, 0.16, 0, 0.5), k.tone("triangle", 160, 760, 0.75, 0.08, 0, 0.5, 2400)),
  tailBurnUp: k => (
    k.nz(0.14, 5200, 1800, 0.5, "bandpass", 0.8),
    k.tone("sine", 1500, 180, 0.35, 0.26),
    k.nz(0.7, 3000, 700, 0.1, "bandpass", 2, 0.1)
  ),
});
for (let i = 0; i < 3; i++)
  SFX["tailChime" + i] = k => { [1, 1.5, 2.01, 2.67].forEach((m, j) => k.tone("sine", 620 * m * (1 + i * 0.12), 618 * m * (1 + i * 0.12), 1.5 - j * 0.2, 0.13 / (1 + j * 0.5), j * 0.05 + 0.02 * Math.random(), 0.004)); }; // prettier-ignore

// ---------- what all of them share ----------
// told once in a run
function tailOnceTell(key, words, secs = 4) {
  if (TAILV.told[key]) return;
  TAILV.told[key] = 1;
  hudTell(words, secs);
}
// something of the ship hits one of them: from (x, z), n hard. Who was calm is not told where you are: they look at the thing
function tailHit(f, n, x, z, push = 2) {
  if (f.dead || f.off || f.K.fly || f.state === "held" || f.shipT > FOES.t) return false;
  f.shipT = FOES.t + 1.2;
  vset(FA, f.p.x - x, 0, f.p.z - z);
  const l = len2(FA[0], FA[2]) || 1;
  ((FA[0] /= l), (FA[2] /= l), (f.hp -= n));
  sfx("thud", f.p.pos, 1);
  if (f.hp <= 0) foeFall(f, FA, 2.8, false);
  else if (f.awake) foeStagger(f, FA, push);
  else
    (sfx("grunt", f.p.pos, 1),
      (f.kickX = FA[0] * push * 1.6),
      (f.kickZ = FA[2] * push * 1.6),
      (f.p.leanV -= 2.2),
      (f.wary = true),
      (f.ways = 0),
      foeHears(f, x, z, 0.5));
  return true;
}
const tailStands = f => !f.dead && !f.off && f.state !== "held";
// the spot nearest to (x, z) in room q that its doors can be reached from, on the net of those who walk here: [x, z]
function tailNetNear(W, q, x, z) {
  let best = [x, z], least = 9; // prettier-ignore
  for (const c of tailNavOf(W, q)) {
    const u = W.nav.x + ((c % W.nav.w) + 0.5) * NAV_S, v = W.nav.z + (((c / W.nav.w) | 0) + 0.5) * NAV_S, d = len2(u - x, v - z); // prettier-ignore
    if (d < least) ((least = d), (best = [u, v]));
  }
  return best;
}
// the rooms of a deck that a danger may stand in, mixed by the seed: not the first one, not where people rest or a tale's people are
const tailHazRooms = (W, r) => r.mix(W.plan.rooms.filter(q => q.role !== "duct" && q.role !== "rest" && q.id !== W.plan.entry && !q.torn && !q.tags.includes("person") && !q.put.some(p => p.who || p.what === "folk") && W.kits[q.id] && tailKind(q.kind).shell !== "own")); // prettier-ignore
// what stands in a room between the heights y0 and y1 (ribs and pipes that are only for the eye too: a load may not go into them): [[x0, z0, x1, z1]...], with the floor that is spoken for
function tailBlocks(W, K, y0, y1) {
  const out = K.taken.map(t => [...t]);
  const add = (b, x, y, z) => { if (!b.solid && Math.min(b.b[0] - b.a[0], b.b[1] - b.a[1], b.b[2] - b.a[2]) < 0.03) return; const t = b.turn ? boxTurn(b) : { lo: b.a, hi: b.b }; if (t.hi[1] + y > y0 && t.lo[1] + y < y1) out.push([t.lo[0] + x, t.lo[2] + z, t.hi[0] + x, t.hi[2] + z]); }; // prettier-ignore
  for (const b of K.r.list) add(b, 0, 0, 0);
  for (const m of W.movers) if (m.room === K.r && !m.tailDoor) for (const b of m.list) add(b, ...m.at);
  return out;
}
// a straight free lane, `wide` across, with a place at each end where a thing `long` may stand and nobody's way is blocked. Both places are taken. { ax, line, a, b } (a, b: the middle of the thing at each end) or null. In steps
function* tailLane(W, K, wide, long, y1, least = 3.4) {
  const no = tailBlocks(W, K, 0.13, y1), w = wide / 2 + 0.05, first = K.w >= K.d ? 0 : 2; // prettier-ignore
  for (const ax of [first, 2 - first]) {
    const [p, q, a0, b0] = ax ? [K.x0, K.x1, K.z0, K.z1] : [K.z0, K.z1, K.x0, K.x1], lines = []; // prettier-ignore
    if (b0 - a0 < least + long) continue;
    for (let l = p + w + 0.1; l <= q - w - 0.1; l += 0.25) lines.push(l);
    for (const line of K.rnd.mix(lines)) {
      const cuts = no.map(t => (ax ? [t[0], t[2], t[1], t[3]] : [t[1], t[3], t[0], t[2]])).filter(t => t[0] < line + w && t[1] > line - w).map(t => [t[2], t[3]]).sort((s, t) => s[0] - t[0]); // prettier-ignore
      let from = a0 + 0.12, best = null; // prettier-ignore
      for (const [s, t] of [...cuts, [b0 - 0.12, b0]]) { if (s - from > (best ? best[1] - best[0] : least + long)) best = [from, s]; from = Math.max(from, t); } // prettier-ignore
      if (!best) continue;
      yield;
      const box = u => (ax ? [line - w, u - long / 2, line + w, u + long / 2] : [u - long / 2, line - w, u + long / 2, line + w]);
      const park = (u, step) => { for (let i = 0; i < 6; i++) if (K.clear(...box(u + i * step))) return { u: u + i * step, took: K.take(...box(u + i * step)) }; return null; }; // prettier-ignore
      const A = park(best[0] + long / 2 + 0.05, 0.3), B = A && park(best[1] - long / 2 - 0.05, -0.3); // prettier-ignore
      if (B && B.u - A.u >= least) return { ax, line, a: A.u, b: B.u };
      for (const v of [A, B]) if (v) K.free(v.took);
    }
  }
  return null;
}
// an iron-bound crate into boxes m, its middle at zero, its underside at y
function tailBound(m, ax, l, w, h, y, c, iron, rnd) {
  const q = (u0, v0, d0, u1, v1, d1, col, o) =>
    ax ? m.box(d0, v0, u0, d1, v1, u1, col, o) : m.box(u0, v0, d0, u1, v1, d1, col, o);
  q(-l / 2 + 0.03, y + 0.03, -w / 2 + 0.03, l / 2 - 0.03, y + h - 0.03, w / 2 - 0.03, c, TAILW);
  for (const s of [-l / 2, l / 2 - 0.08]) for (const d of [-w / 2, w / 2 - 0.08]) q(s, y, d, s + 0.08, y + h, d + 0.08, iron, TAILW); // prettier-ignore
  for (const v of [y, y + h - 0.08]) {
    for (const d of [-w / 2, w / 2 - 0.07]) q(-l / 2 + 0.08, v, d, l / 2 - 0.08, v + 0.08, d + 0.07, iron, TAILS);
    for (const s of [-l / 2, l / 2 - 0.07]) q(s, v, -w / 2 + 0.08, s + 0.07, v + 0.08, w / 2 - 0.08, iron, TAILS);
  }
  tailCut(-w / 2 + 0.08, w / 2 - 0.08, 0.17, (p, t) => { const k = 0.85 + 0.3 * rnd(); for (const s of [-1, 1]) q(s * (l / 2 - 0.03) - 0.012, y + 0.1, p + 0.008, s * (l / 2 - 0.03) + 0.012, y + h - 0.1, t - 0.008, tailDim(c, k), TAILS); }); // prettier-ignore
  return q;
}

// ---------- a load that goes along a lane: on the floor (hauler) or on a chain (crank) ----------
// S: { q, m, ax, line, a, b, u, v, dir, half, wide, wait, warn, stop, pip, speed, id }. It stands at a or b; tailLoadGo starts it; it warns, runs, and stops short when it has hit you
function tailLoadMake(W, K, L, m, half, wide, speed) {
  const S = {
    q: K.room,
    m,
    ...L,
    u: L.a,
    v: 0,
    dir: 1,
    half,
    wide,
    speed,
    warn: 0,
    wait: 0,
    id: "slide:" + K.room.id,
    stop: tailStopper(K),
  };
  if (tailIsDone(S.id)) ((S.u = L.b), (S.dir = -1));
  tailLoadSet(S);
  tailLoadStand(S);
  W.haz.loads.push(S);
  return S;
}
const tailLoadSet = S => void (S.m.at[S.ax] = S.u);
// where it stands the others go round it
function tailLoadStand(S) {
  const [a, b] = S.ax ? [S.wide, S.half] : [S.half, S.wide], x = S.m.at[0], z = S.m.at[2]; // prettier-ignore
  S.stop.set([x - a, 0, z - b, x + a, 1.6, z + b]);
}
// it gets ready to go: `secs` of warning, then it runs
function tailLoadGo(S, secs) {
  if (S.v || S.warn > 0) return;
  S.warn = secs;
}
// is (x, z) in its way, no farther than `far` ahead of its middle
const tailLoadMeets = (S, x, z, far, side) => { const u = ((S.ax ? z : x) - S.u) * S.dir; return u > -0.2 && u < far && Math.abs((S.ax ? x : z) - S.line) < S.wide + side; }; // prettier-ignore
function tailLoadTick(S, dt, near) {
  if (S.warn > 0) {
    if ((S.warn -= dt) > 0) return void (S.m.at[1] = 0.006 * Math.sin(S.warn * 47)); // (it trembles)
    S.m.at[1] = 0;
    S.v = 0.05;
    S.stop.set(null);
  }
  if (!S.v) return;
  S.v = Math.min(S.speed, S.v + dt * S.speed * 1.4);
  S.u += S.dir * S.v * dt;
  if (near && (S.beat = (S.beat || 0) - dt) < 0) ((S.beat = 0.42), sfx("tailCast", S.m.at, 0.7));
  if (BODY.y < S.top && tailLoadMeets(S, BODY.x, BODY.z, S.half + 0.3, 0.2)) {
    // you: thrown on, and it stops
    if (S.v > 0.7 && fightHurt(1, S.m.at)) (S.ax ? (BODY.vz += S.dir * 4.2) : (BODY.vx += S.dir * 4.2), sfx("slam", S.m.at, 0.7)); // prettier-ignore
    S.u -= S.dir * S.v * dt;
    return tailLoadEnd(S, true);
  }
  for (const f of FOES.list) {
    if (!tailStands(f) || S.v < 0.7 || !tailLoadMeets(S, f.p.x, f.p.z, S.half + 0.35, 0.25)) continue;
    // (from its middle line outwards, so that they are thrown aside and not before it again)
    const side = ((S.ax ? f.p.x : f.p.z) - S.line > 0 ? 1 : -1) * 0.5, x = S.ax ? f.p.x - side : S.m.at[0], z = S.ax ? S.m.at[2] : f.p.z - side; // prettier-ignore
    if (tailHit(f, 2, x, z, 2.6)) (sfx("maul", S.m.at, 0.8), tailEmit("shipHits", { foe: f, by: "load" }));
  }
  if (S.dir > 0 ? S.u >= S.b : S.u <= S.a) ((S.u = S.dir > 0 ? S.b : S.a), tailLoadEnd(S, false));
  tailLoadSet(S);
}
function tailLoadEnd(S, short) {
  (sfx(short ? "clank" : "slam", S.m.at, 0.7), tailLoud(S.m.at[0], S.m.at[2], 9));
  S.v = 0;
  S.dir = -S.dir;
  S.wait = TAILQK.rest;
  S.short = short;
  tailLoadSet(S);
  tailLoadStand(S);
  tailSetDone(S.id, S.dir < 0 && !short);
}

// ---------- hauler ----------
TAIL_HAZARD.hauler = {
  *build(W) {
    const r = W.seed.fork("loose"), H = W.haz; // prettier-ignore
    let carts = 0, nets = 0; // prettier-ignore
    for (const q of tailHazRooms(W, r)) {
      const K = W.kits[q.id], l = 1.2, w = 0.95; // prettier-ignore
      if (carts < 2) {
        const L = yield* tailLane(W, K, w, l, 1.5);
        yield;
        if (L) { carts++; tailCartBuild(W, K, L, l, w); yield; continue; } // prettier-ignore
      }
      if (nets < 2 && q.h > 2.75 && tailNetBuild(W, K)) nets++;
      yield;
    }
    H.roll = { t: 24 + 20 * r(), dir: r.odds(0.5) ? 1 : -1, n: 0, warn: 0, r };
  },
  tick(dt, W) {
    const H = W.haz, R = H.roll; // prettier-ignore
    if (R.warn > 0) {
      if ((R.warn -= dt) <= 0) tailRollNow(W, R);
    } else if ((R.t -= dt) <= 0 && !TALK.on) {
      // the whole ship leans, slowly: you hear it far off, dust comes down, all that hangs begins to sway
      ((R.warn = TAILQK.warn), (R.t = lerp(...TAILQK.roll, R.r())), (R.dir = -R.dir), R.n++);
      sfx("tailRollFar", null, 0.9);
      tailOnceTell("roll", "She rolls. What is loose will run.", 3.5);
      tailEmit("roll", { dir: R.dir, in: R.warn });
      for (const m of H.hung) m.sway = 1.4;
      for (const S of H.loads) if (S.dir === R.dir) tailLoadGo(S, TAILQK.warn);
      for (let i = 0; i < 9; i++)
        fxSpark(BODY.x + (Math.random() - 0.5) * 5, 2.3, BODY.z + (Math.random() - 0.5) * 5, 0, -0.4, 0, 0.3, 1.2);
    }
    for (const S of H.loads) {
      const near = tailNearRoom(W, S.q);
      if (S.warn > 0 && near && (S.beat = (S.beat || 0) - dt) < 0) ((S.beat = 0.55), sfx("tailCreak", S.m.at, 0.7));
      // one of them, awake, kicks the chock out when you stand below it
      if (!S.v && !(S.warn > 0) && S.wait <= 0 && near) for (const f of FOES.list) if (tailStands(f) && f.awake && f.see && f.state !== "stagger" && len2(f.p.x - S.m.at[0], f.p.z - S.m.at[2]) < 1.9 && tailLoadMeets(S, BODY.x, BODY.z, 14, 0.1)) { sfx("clank", S.m.at, 1), tailLoadGo(S, 0.8); break; } // prettier-ignore
      S.wait -= dt;
      tailLoadTick(S, dt, near);
    }
    // the crates on their rails (Yards): the ship pushes them, and they push you too
    for (const m of H.hung) {
      if (m.v || !m.rolls) continue;
      m.rolls = false;
      const side = Math.abs(m.rail.ax ? BODY.x - m.at[0] : BODY.z - m.at[2]), on = Math.abs(m.rail.ax ? BODY.z - m.at[2] : BODY.x - m.at[0]); // prettier-ignore
      if (side < m.wide + 0.24 && on < m.half + 0.5 && fightHurt(1, m.at)) sfx("slam", m.at, 0.6);
    }
    for (const N of H.nets) tailNetTick(N, dt, W);
  },
};
// the roll itself: everything on rails goes the same way, and now and then a net gives
function tailRollNow(W, R) {
  for (const m of W.haz.hung) if (!m.v && !m.pushed) ((m.v = R.dir * 2.5), (m.rolls = true), sfx("rattle", m.at, 0.7));
  const N = R.n > 1 && W.haz.nets.find(N => !N.down && !(N.warn > 0));
  if (N && R.r.odds(0.6)) tailNetGo(N, 1.5);
}
// a pallet on iron rollers, two rails on the deck for it, a chock at each end
function tailCartBuild(W, K, L, l, w) {
  const r = K.r, H = TAILH, { ax, line } = L, box = (u0, v0, d0, u1, v1, d1, c, q) => (ax ? r.box(line + d0, v0, u0, line + d1, v1, u1, c, q) : r.box(u0, v0, line + d0, u1, v1, line + d1, c, q)); // prettier-ignore
  const a = L.a - l / 2, b = L.b + l / 2, h = 1.12; // prettier-ignore
  for (const d of [-w / 2 + 0.12, w / 2 - 0.12]) box(a, 0.001, d - 0.05, b, 0.016, d + 0.05, WORN, TAILS);
  // (yellow bars across the lane, worn through where it runs)
  tailCut(
    a,
    b,
    0.7,
    (p, t, i) =>
      i % 2 ||
      [-1, 1].forEach(s =>
        box(p, 0.001, s * (w / 2) - 0.06, t, 0.006, s * (w / 2) + 0.06, H.yellow, { wear: 1, solid: false, rim: 0 }),
      ),
  );
  for (const u of [a - 0.05, b - 0.01]) box(u, 0, -w * 0.36, u + 0.06, 0.12, w * 0.36, H.red, TAILS);
  const m = new Mover("cart", r, ax ? [line, 0, L.a] : [L.a, 0, line]), q = tailBound(m, ax, l, w, h, 0.14, K.rnd.pick([H.blue, H.sand, H.green, H.rust]), H.iron, K.rnd); // prettier-ignore
  for (const s of [-0.38, -0.02, 0.34]) q(s, 0.017, -w / 2 + 0.05, s + 0.09, 0.14, w / 2 - 0.05, 15, TAILS);
  // straps, one of them hanging loose
  for (const s of [-0.3, 0.24]) q(s, 0.13, -w / 2 - 0.012, s + 0.06, 0.14 + h + 0.012, w / 2 + 0.012, [0.5, 0.36, 0.16], TAILC);
  q(0.02, 0.42, w / 2, 0.08, 0.14 + h, w / 2 + 0.03, [0.42, 0.3, 0.14], TAILC);
  K.mover(m);
  const S = tailLoadMake(W, K, L, m, l / 2, w / 2, TAILQK.run), k = ax ? 2 : 0; // prettier-ignore
  S.top = 1.2;
  const at = [0, 0.55, 0];
  K.use({ at: () => { (at[0] = m.at[0]), (at[2] = m.at[2]); at[2 - k] = line + clamp((k ? BODY.x : BODY.z) - line, -w / 2, w / 2); at[k] = S.u + clamp((k ? BODY.z : BODY.x) - S.u, -l / 2, l / 2); return at; }, near: 1.9, say: () => (S.v || S.warn > 0 ? "" : "Kick the chock out"), go: () => (sfx("clank", m.at, 1), tailLoud(m.at[0], m.at[2], 5), tailLoadGo(S, 0.6)) }); // prettier-ignore
  return S;
}
// sacks and crates in a net under the roof, its rope made fast at a cleat on the wall. Let it go, and it comes down on whoever is there
function tailNetBuild(W, K) {
  const s = K.along(0.5, 0.3, { reach: true });
  if (!s) return false;
  // (the floor under it stays free till then, and nothing of anybody's way is lost when it lies there)
  const p = K.spot(1.3, 1.3, { edge: 0.5 });
  if (!p) return (K.free(s.took), false);
  const { x, z } = p, r = K.r, H = TAILH, rnd = K.rnd, top = K.h - 0.12, y = Math.min(top - 1.15, 2.7), id = "fell:" + K.room.id, m = new Mover("net", r, [x, y, z]), u = (s.a + s.b) / 2, C = tailAt(s.put, u, 1.15, 0.14), knee = tailAt(s.put, u, top, 0.14), rope = [0.4, 0.32, 0.2]; // prettier-ignore
  if (y < 2.05) return (K.free(s.took), K.free(p.took), false);
  // what is in it: crates and sacks, one on the other
  for (const [a, b, c, d, e, f, col] of [[-0.5, 0, -0.45, 0.05, 0.42, 0.1, H.rust], [0.08, 0, -0.4, 0.5, 0.36, 0.42, H.sand], [-0.45, 0, 0.13, 0.04, 0.34, 0.48, H.blue], [-0.36, 0.43, -0.32, 0.22, 0.8, 0.24, H.green], [0.1, 0.37, -0.1, 0.42, 0.62, 0.3, H.sand]]) m.box(a, b, c, d, e, f, tailDim(col, 0.85 + 0.3 * rnd()), TAILW); // prettier-ignore
  for (const [a, b] of [[-0.52, 0.52]]) for (let i = 0; i < 5; i++) { const t = lerp(a, b, i / 4); m.box(t - 0.012, -0.02, -0.5, t + 0.012, 0.004, 0.5, rope, TAILC), m.box(-0.52, -0.024, t - 0.012, 0.52, 0, t + 0.012, rope, TAILC); for (const e of [-1, 1]) (m.box(t - 0.012, 0, e * 0.5 - 0.012, t + 0.012, 0.62, e * 0.5 + 0.012, rope, TAILC), m.box(e * 0.52 - 0.012, 0, t - 0.012, e * 0.52 + 0.012, 0.62, t + 0.012, rope, TAILC)); } // prettier-ignore
  for (const v of [0.2, 0.42, 0.62]) for (const e of [-1, 1]) (m.box(-0.52, v, e * 0.5 - 0.013, 0.52, v + 0.024, e * 0.5 + 0.013, rope, TAILC), m.box(e * 0.52 - 0.013, v, -0.5, e * 0.52 + 0.013, v + 0.024, 0.5, rope, TAILC)); // prettier-ignore
  const up = new Mover("netRope", r, [0, 0, 0]);
  for (const a of [-0.5, 0.5])
    for (const b of [-0.48, 0.48]) cable(up, [x + a, y + 0.62, z + b], [x, y + 1.1, z], 0, rope, 0.014);
  (cable(up, [x, y + 1.1, z], [x, top, z], 0, rope, 0.018), cable(up, knee, [C[0], 1.2, C[2]], 0, rope, 0.018));
  r.box(x - 0.09, top - 0.02, z - 0.05, x + 0.09, K.h, z + 0.05, H.iron, TAILS);
  cable(r, [x, top + 0.02, z], knee, 0.05, rope, 0.018);
  // the cleat, and yellow on the floor where nobody should stand
  (s.put(u - 0.16, 1.06, 0.05, u + 0.16, 1.12, 0.14, H.iron, TAILS),
    s.put(u - 0.05, 1.0, 0.05, u + 0.05, 1.18, 0.11, H.yellow, TAILS),
    s.put(u - 0.09, 0.62, 0.06, u + 0.09, 1.0, 0.12, rope, TAILC));
  for (const e of [-1, 1])
    (r.box(x - 0.66, 0.001, z + e * 0.63 - 0.03, x + 0.66, 0.006, z + e * 0.63 + 0.03, H.yellow, {
      wear: 1,
      solid: false,
      rim: 0,
    }),
      r.box(x + e * 0.63 - 0.03, 0.001, z - 0.6, x + e * 0.63 + 0.03, 0.006, z + 0.6, H.yellow, {
        wear: 1,
        solid: false,
        rim: 0,
      }));
  (K.mover(m), K.mover(up));
  const N = { q: K.room, m, up, x, z, y, id, v: 0, warn: 0, down: tailIsDone(id), stop: tailStopper(K) };
  if (N.down) ((m.at[1] = 0), (up.hidden = true), N.stop.set([x - 0.55, 0, z - 0.52, x + 0.55, 0.8, z + 0.52]));
  K.use({ at: C, near: 1.8, say: () => (N.down || N.warn > 0 || N.v ? "" : "Let the rope go"), go: () => tailNetGo(N, 0.55) });
  W.haz.nets.push(N);
  return true;
}
function tailNetGo(N, secs) {
  if (N.down || N.warn > 0 || N.v) return;
  N.warn = secs;
  sfx("tailCreak", N.m.at, 1);
}
function tailNetTick(N, dt, W) {
  if (N.warn > 0) {
    N.m.at[0] = N.x + 0.02 * Math.sin(N.warn * 40);
    if (Math.random() < dt * 20) fxSpark(N.x + Math.random() - 0.5, N.y, N.z + Math.random() - 0.5, 0, -0.5, 0, 0.3, 0.9);
    if ((N.warn -= dt) > 0) return;
    ((N.v = 0.1), (N.up.hidden = true), (N.m.at[0] = N.x));
  }
  if (!N.v || N.down) return;
  N.v += 9.8 * dt;
  N.m.at[1] -= N.v * dt;
  if (N.m.at[1] < 1.75 && !N.hit) {
    N.hit = true;
    if (len2(BODY.x - N.x, BODY.z - N.z) < 0.85)
      (fightHurt(2, [N.x, 1.5, N.z]), (BODY.vx += (BODY.x - N.x) * 5), (BODY.vz += (BODY.z - N.z) * 5));
    for (const f of FOES.list)
      if (tailStands(f) && len2(f.p.x - N.x, f.p.z - N.z) < 0.95 && tailHit(f, 5, N.x, N.z, 2))
        tailEmit("shipHits", { foe: f, by: "net" });
  }
  if (N.m.at[1] > 0) return;
  ((N.m.at[1] = 0), (N.v = 0), (N.down = true));
  tailSetDone(N.id);
  (sfx("tailDrop", N.m.at, 1), tailLoud(N.x, N.z, 16));
  for (let i = 0; i < 10; i++) fxSpark(N.x, 0.1, N.z, (Math.random() - 0.5) * 4, 0.7, (Math.random() - 0.5) * 4, 0.5, 0.9);
  N.push = 0.35;
  N.stop.set([N.x - 0.55, 0, N.z - 0.52, N.x + 0.55, 0.8, N.z + 0.52]);
}

// ---------- crank ----------
TAIL_HAZARD.crank = {
  *build(W) {
    let n = 0;
    for (const q of tailHazRooms(W, W.seed.fork("loose"))) {
      if (n > 2) break;
      const L = yield* tailLane(W, W.kits[q.id], 0.86, 0.9, 1.6, 2.6);
      yield;
      if (!L) continue;
      n++;
      yield;
      tailHoistBuild(W, W.kits[q.id], L);
      yield;
    }
  },
  tick(dt, W) {
    for (const S of W.haz.loads) {
      const on = W.power[S.q.power] > 0.5 && !S.off, near = tailNearRoom(W, S.q); // prettier-ignore
      S.pip.hidden = !(S.warn > 0 && Math.floor(S.warn * 8) & 1) && !S.v;
      if (!S.v && !(S.warn > 0)) {
        S.wait -= dt;
        if (on && S.wait <= 0)
          (tailLoadGo(S, 0.9),
            near &&
              (sfx("tailPawl", S.m.at, 0.9),
              tailOnceTell("shaft", "The shaft pulls that load across, as long as there is power.", 4)));
      }
      // (the power goes: it runs out and hangs where it is)
      if (S.v && !on) { S.v = 0; tailLoadStand(S), (S.wait = 0.5), (S.dead = true); sfx("clank", S.m.at, 0.5); continue; } // prettier-ignore
      tailLoadTick(S, dt, near);
    }
  },
};
// a rail under the roof, a trolley, and on its chain an iron weight at the height of your chest. A clutch on the wall takes it off the shaft
function tailHoistBuild(W, K, L) {
  const r = K.r, C = TAILK, { ax, line } = L, y = Math.min(K.h - 0.34, 3.7), l = 0.86, w = 0.8, foot = 0.42, h = 0.84, box = (u0, v0, d0, u1, v1, d1, c, q) => (ax ? r.box(line + d0, v0, u0, line + d1, v1, u1, c, q) : r.box(u0, v0, line + d0, u1, v1, line + d1, c, q)); // prettier-ignore
  const a = L.a - l / 2 - 0.05, b = L.b + l / 2 + 0.05; // prettier-ignore
  (box(a, y, -0.03, b, y + 0.14, 0.03, C.iron, TAILS), box(a, y - 0.03, -0.09, b, y, 0.09, C.brass, TAILS));
  tailCut(a, b, 1.9, p => box(p + 0.1, y + 0.14, -0.035, p + 0.17, K.h, 0.035, C.iron, TAILS));
  // a brass strip let into the deck under it, bright in the middle
  for (const d of [-0.42, 0.42])
    box(a, 0.001, d - 0.02, b, 0.007, d + 0.02, tailDim(C.brass, 0.8), { wear: 1, solid: false, rim: 0.2 });
  const m = new Mover("hoist", r, ax ? [line, 0, L.a] : [L.a, 0, line]), q = tailBound(m, ax, l, w, h, foot, K.rnd.pick([C.wood, C.green, C.ox]), C.iron, K.rnd); // prettier-ignore
  for (const s of [-1, 1])
    q(s * (l / 2 + 0.012) - 0.012, foot + 0.28, -w * 0.32, s * (l / 2 + 0.012) + 0.012, foot + 0.56, w * 0.32, C.brass, {
      kind: "hazard",
      wear: 1,
      solid: false,
    });
  for (const s of [-1, 1]) for (const d of [-1, 1]) cable(m, ax ? [d * w * 0.4, foot + h, s * l * 0.4] : [s * l * 0.4, foot + h, d * w * 0.4], [0, foot + h + 0.42, 0], 0, C.iron, 0.014); // prettier-ignore
  tailCut(foot + h + 0.42, y - 0.12, 0.11, (p, t, i) =>
    i % 2 ? q(-0.03, p, -0.012, 0.03, t + 0.012, 0.012, C.iron, SOFT) : q(-0.012, p, -0.03, 0.012, t + 0.012, 0.03, C.iron, SOFT),
  );
  q(-0.17, y - 0.13, -0.11, 0.17, y - 0.035, 0.11, C.iron, TAILS);
  for (const s of [-0.11, 0.11])
    for (const d of [-1, 1]) q(s - 0.045, y - 0.03, d * 0.06 - 0.02, s + 0.045, y + 0.07, d * 0.06 + 0.02, C.brass, SOFT);
  K.mover(m);
  const S = tailLoadMake(W, K, L, m, l / 2, w / 2, TAILQK.shaft), pip = (S.pip = new Mover("hoistPip", r, m.at)); // prettier-ignore
  S.top = 1.1;
  // (its warning: two small red lights on it, on the same spot as the load itself: `at` is shared)
  pip.at = m.at;
  for (const s of [-1, 1]) for (const d of [-1, 1]) { const u = s * l * 0.42, v = d * w * 0.42; Object.assign(ax ? pip.box(v - 0.03, foot + h, u - 0.03, v + 0.03, foot + h + 0.05, u + 0.03, [1, 0.2, 0.08], { glow: 0.6, solid: false }) : pip.box(u - 0.03, foot + h, v - 0.03, u + 0.03, foot + h + 0.05, v + 0.03, [1, 0.2, 0.08], { glow: 0.6, solid: false }), { lampless: true }); } // prettier-ignore
  pip.hidden = true;
  K.mover(pip);
  S.off = tailIsDone("clutch:" + K.room.id);
  const c = K.along(0.5, 0.3, { reach: true });
  if (c) {
    const u = (c.a + c.b) / 2, at = tailAt(c.put, u, 1.2, 0.2), lev = [0, 1].map(i => { const g = new Mover("clutch", r, at), p = wallFace({ box: (x0, y0, z0, x1, y1, z1, col, o) => g.box(x0 - at[0], y0 - at[1], z0 - at[2], x1 - at[0], y1 - at[1], z1 - at[2], col, o) }, c.side, c.put.line), s = i ? -1 : 1; p(u - 0.018, 1.2 + Math.min(0, s * 0.26), 0.13, u + 0.018, 1.2 + Math.max(0, s * 0.26), 0.165, C.iron, SOFT), p(u - 0.04, 1.2 + s * 0.26 - 0.035, 0.11, u + 0.04, 1.2 + s * 0.26 + 0.035, 0.185, C.wood, SOFT); return K.mover(g); }); // prettier-ignore
    (c.put(u - 0.15, 0.86, 0.05, u + 0.15, 1.54, 0.1, C.ox, TAILW),
      c.put(u - 0.06, 1.13, 0.1, u + 0.06, 1.27, 0.15, C.brass, SOFT),
      c.put(u - 0.03, 1.54, 0.06, u + 0.03, K.h - 0.3, 0.1, C.iron, TAILS));
    const show = () => ((lev[0].hidden = S.off), (lev[1].hidden = !S.off));
    show();
    K.use({
      at,
      near: 1.8,
      say: () => (S.off ? "Put the load on the shaft" : "Take the load off the shaft"),
      go: () => (
        (S.off = !S.off),
        show(),
        sfx("tailPawl", at, 0.8),
        tailLoud(at[0], at[2], 4),
        tailSetDone("clutch:" + K.room.id, S.off)
      ),
    });
  }
  return S;
}

// ---------- choir ----------
TAIL_HAZARD.choir = {
  *build(W) {
    const r = W.seed.fork("loose"), list = r.mix(W.plan.doors.filter(d => (d.kind === "arch" || d.kind === "breach" || d.kind === "door") && d.a !== W.plan.entry && d.b !== W.plan.entry && !d.lock)).sort((a, b) => (b.kind === "arch") - (a.kind === "arch")); // prettier-ignore
    for (const d of list.slice(0, 5)) (tailChimeBuild(W, d, r), yield);
  },
  tick(dt, W) {
    const pipes = TAIL_AIRS.W === W && TAIL_AIRS.open; // prettier-ignore
    // a shout goes as far as everything else here: through half the ship when she is still, no farther than the next man under a pipe
    PLACE.shout = pipes && pipes.length ? 3.5 : 14;
    for (const c of W.haz.chimes) {
      const d = c.d, by = (x, z) => Math.abs((d.ax ? z : x) - d.at) < d.w / 2 && Math.abs((d.ax ? x : z) - c.line) < 0.3; // prettier-ignore
      const v = len2(BODY.vx, BODY.vz);
      if (by(BODY.x, BODY.z)) {
        if (v > 0.25) c.k = Math.max(c.k, Math.min(1, v / 2.5) * (BODY.low > 0.5 ? 0.35 : 1));
        // (slow and low you part them with your hands)
        if (v > (BODY.low > 0.5 ? 1.5 : 1.15) && c.t <= 0) tailChimeRing(c, true, pipes && pipes.length);
      }
      for (const f of FOES.list) if (tailStands(f) && !f.K.fly && f.p.v > 0.3 && by(f.p.x, f.p.z)) ((c.k = Math.max(c.k, 0.8)), c.t <= 0 && tailChimeRing(c, false)); // prettier-ignore
      c.t -= dt;
      if (c.k < 0.004 && !c.any) continue;
      c.any = c.k >= 0.004;
      c.k *= Math.exp(-dt * 1.1);
      c.s += dt;
      c.tubes.forEach((m, i) => tailSpin(m, d.ax ? 2 : 0, c.k * 0.42 * Math.sin(c.s * (5.1 + i * 0.37) + i)));
    }
    // a pipe somebody pulled is a riddle to whoever hears it: they come, and push it in again
    if (pipes) for (const P of pipes) if (P.left > 0.02 && P.left < 26) for (const f of FOES.list) if (tailStands(f) && !f.K.fly && !f.awake && f.state === "check" && len2(f.p.x - P.at[0], f.p.z - P.at[2]) < 1.9) { P.on = false; P.left = 0.01; tailEmit("pipeShut", { foe: f }); break; } // prettier-ignore
  },
};
// a pipe sounds: whoever is nearest and does not know of you goes to see who pulled it
tailOn("pipe", ({ at }) => {
  let one = null, least = 20; // prettier-ignore
  for (const f of FOES.list) { const d = len2(f.p.x - at[0], f.p.z - at[2]); if (tailStands(f) && !f.K.fly && !f.awake && d < least) ((least = d), (one = f)); } // prettier-ignore
  if (one) ((one.wary = true), foeHears(one, at[0], at[2], 0.8));
});
// thin tubes that hang in a doorway on threads. Whoever comes through quickly rings them
function tailChimeBuild(W, d, r) {
  // (in an open way in its middle; before a door on the side of its first room, clear of the leaf)
  const q = W.plan.rooms.find(v => v.id === d.a), side = d.kind !== "door" ? 0 : (d.ax ? q.x0 : q.z0) < d.line ? -1 : 1, line = d.line + 0.42 * side, top = Math.min(tailTop(W, d) - 0.06, 2.6), room = W.rooms[d.a], n = Math.max(5, Math.round(d.w / 0.16)), tubes = []; // prettier-ignore
  const at = u => (d.ax ? [line, top, u] : [u, top, line]), bar = (u0, u1, v0, v1, k, c) => (d.ax ? room.box(line - k, v0, u0, line + k, v1, u1, c, TAILS) : room.box(u0, v0, line - k, u1, v1, line + k, c, TAILS)); // prettier-ignore
  bar(d.at - d.w / 2 + 0.02, d.at + d.w / 2 - 0.02, top - 0.01, top + 0.03, 0.02, TAILQ.gold);
  if (side) for (const s of [-1, 1]) { const u = d.at + s * (d.w / 2 - 0.06), e = d.line + side * 0.25; d.ax ? room.box(Math.min(line, e), top, u - 0.015, Math.max(line, e), top + 0.03, u + 0.015, TAILQ.gold, TAILS) : room.box(u - 0.015, top, Math.min(line, e), u + 0.015, top + 0.03, Math.max(line, e), TAILQ.gold, TAILS); } // prettier-ignore
  for (let i = 0; i < n; i++) {
    const u = d.at + ((i + 0.5) / n - 0.5) * (d.w - 0.12), l = 0.3 + 0.32 * r(), t = 0.24 + 0.2 * r(), m = new Mover("chime", room, at(u)); // prettier-ignore
    m.box(-0.0025, -t, -0.0025, 0.0025, 0, 0.0025, TAILQ.bone, TAILC);
    (m.box(-0.015, -t - l, -0.009, 0.015, -t, 0.009, TAILQ.pipe, { solid: false, rim: 0.7, wear: 0.4 }),
      m.box(-0.009, -t - l + 0.002, -0.015, 0.009, -t - 0.002, 0.015, TAILQ.pipe, { solid: false, rim: 0.7, wear: 0.4 }));
    (W.movers.push(m), tubes.push(m));
  }
  W.haz.chimes.push({ d, line, tubes, k: 0, s: 0, t: 0, n: r.int(0, 2), x: at(d.at)[0], z: at(d.at)[2], y: top - 0.6 });
}
function tailChimeRing(c, you, under) {
  c.t = 1.5;
  const ring = "tailChime" + c.n;
  sfx(ring, [c.x, c.y, c.z], you ? 0.9 : 0.8);
  tailEmit("chime", { you, door: c.d.id });
  if (!you) return;
  tailLoud(c.x, c.z, under ? 3 : 12);
  tailOnceTell("chime", under ? "They ring, and the pipe swallows it." : "That carries. Go through them slowly.", 3.5);
}

// ---------- green ----------
TAIL_HAZARD.green = {
  build(W) {
    // (growth that shakes shows where you are, however low you lie in it)
    W.notices.push(() => { let k = 1; for (const b of TAIL_GROWN.list) if (b.W === W && !b.gone && b.shake > 0.1 && len2(BODY.x - b.x, BODY.z - b.z) < b.r) k = Math.max(k, 1 + 6 * Math.min(1, b.shake)); return k; }); // prettier-ignore
  },
  tick(dt, W) {
    const H = W.haz;
    H.fires ||= {};
    for (const id in H.fires) H.fires[id] = 0;
    for (const b of TAIL_GROWN.list) {
      if (b.W !== W || b.gone) continue;
      b.room ||= tailRoomOf(b.x, b.z);
      if (b.fire > 0) {
        // no air, no fire: it sinks into itself, black at the edges, and what is left of it still stands
        if (b.room && tailAirOf(W, b.room) < 0.35) { b.fire = 0; b.flames.forEach(f => (f.hidden = true)); if (b.lamp) b.lamp.on = 0; if (b.m.hidden) tailGrownGone(b); sfx("adhiss", [b.x, 0.5, b.z], 0.4); tailEmit("smother", { id: b.id }); continue; } // prettier-ignore
        if (b.room) H.fires[b.room.id] = (H.fires[b.room.id] || 0) + 1;
        continue;
      }
      // one of them comes through: it rustles, and you see it move
      for (const f of FOES.list) if (tailStands(f) && !f.K.fly && f.p.v > 0.3 && len2(f.p.x - b.x, f.p.z - b.z) < b.r + 0.1) { b.shake = Math.max(b.shake || 0, 0.8); if ((b.hearT = (b.hearT || 0) - dt) < 0) ((b.hearT = 0.55), sfx("tailRustle", [b.x, 0.8, b.z], 0.8)); break; } // prettier-ignore
    }
    // what burns eats the air of its room; what grows gives it back, slowly
    let news = false;
    for (const q of W.plan.rooms) {
      const n = H.fires[q.id], v = W.airs[q.id], full = q.air ? 1 : 0; // prettier-ignore
      if (n) W.airs[q.id] = Math.max(0, v - (dt * n) / (0.9 * (q.x1 - q.x0) * (q.z1 - q.z0) * 0.62));
      else if (v < full) W.airs[q.id] = Math.min(full, v + dt / 45);
      if (v >= 0.3 !== W.airs[q.id] >= 0.3)
        ((news = true), n && TAIL.at === q && tailOnceTell("smoke", "The fire has eaten the air in here.", 3.5));
    }
    if (news) tailAirSigns(W);
  },
};

// ---------- lockup ----------
TAIL_HAZARD.lockup = {
  *build(W) {
    const r = W.seed.fork("loose"), H = W.haz; // prettier-ignore
    let n = 0;
    for (const q of tailHazRooms(W, r)) {
      if (n > 3) break;
      if (tailSealsOf(W, q).length && tailLeverBuild(W, W.kits[q.id])) n++;
      yield;
    }
    H.round = { t: 30 + 15 * r(), sec: r.int(0, (W.plan.parts || 1) - 1), warn: 0, r };
    // a red eye over every door that shuts by itself
    for (const id in W.doors) {
      const D = W.doors[id];
      if (!D.m || D.lock || D.kind === "crawl") continue;
      const m = (D.eye = new Mover("sealEye", D.m.room, [0, 0, 0])), d = D.d, y = tailTop(W, d) + 0.1; // prettier-ignore
      for (const s of [-1, 1]) Object.assign(d.ax ? m.box(d.line + s * 0.38 - 0.02, y, d.at - 0.09, d.line + s * 0.38 + 0.02, y + 0.06, d.at + 0.09, [1, 0.16, 0.08], { glow: 0.6, solid: false }) : m.box(d.at - 0.09, y, d.line + s * 0.38 - 0.02, d.at + 0.09, y + 0.06, d.line + s * 0.38 + 0.02, [1, 0.16, 0.08], { glow: 0.6, solid: false }), { lampless: true }); // prettier-ignore
      m.hidden = true;
      W.movers.push(m);
    }
  },
  tick(dt, W) {
    const H = W.haz, R = H.round; // prettier-ignore
    // the ship still goes her round: one part of her is cut off from the others for a while, then the next
    if (W.power.some(v => v > 0.5) && (R.t -= dt) <= 0) {
      ((R.t = 46 + 14 * R.r()), (R.sec = (R.sec + 1) % (W.plan.parts || 1)));
      const list = Object.values(W.doors).filter(D => D.eye && !D.lock && !tailPairOf(D) && (tailPartOf(W, D.d.a) === R.sec) !== (tailPartOf(W, D.d.b) === R.sec)); // prettier-ignore
      if (list.length)
        (tailSeal(W, list, TAILQK.hold * 0.7), tailOnceTell("round", "A horn. This part of her is about to shut.", 4));
    }
    for (const id in W.doors) {
      const D = W.doors[id];
      if (!(D.seal > 0) && !(D.held > 0)) continue;
      if (D.seal > 0) {
        D.eye.hidden = Math.floor(D.seal * 7) & 1;
        if ((D.seal -= dt) > 0) continue;
        D.eye.hidden = false;
        D.held = D.hold;
        doorSet(D.m, false);
        D.m.rate = 3.4;
        tailLoud(D.x, D.z, 8);
      }
      // (a door never shuts on anybody: it waits till they are out of it)
      if (D.m.want) doorSet(D.m, false);
      if ((D.held -= dt) > 0) {
        // who is shut in beats against it
        for (const f of FOES.list) if (tailStands(f) && (f.awake || f.state === "check") && D.m.open < 0.1 && len2(f.p.x - D.x, f.p.z - D.z) < 2.2 && (D.beat = (D.beat || 0) - dt) < 0) ((D.beat = 1.1), sfx("slam", [D.x, 1.1, D.z], 0.7), (D.m.shake = 0.4)); // prettier-ignore
        continue;
      }
      tailSealOff(D);
    }
  },
};
const tailPartOf = (W, id) => (W.plan.rooms.find(q => q.id === id) || {}).power;
// the doors of a room that can be shut on it: all that is open to walk through must be one of them, else it holds nobody
function tailSealsOf(W, q) {
  const l = Object.values(W.doors).filter(D => (D.d.a === q.id || D.d.b === q.id) && D.kind !== "crawl" && D.d.kind !== "duct");
  return l.some(D => (!D.m && !D.lock) || l.includes(tailPairOf(D))) ? [] : l.filter(D => D.m && !D.lock);
}
// the gate that hangs on the same chain (when this one shuts, that one opens), or null
function tailPairOf(D) {
  for (const p of TAIL_CHAINS.pairs) if (p.a === D || p.b === D) return p.a === D ? p.b : p.a;
  return null;
}
// a door that is held is given free again
function tailSealOff(D) {
  D.held = D.seal = 0;
  D.m.rate = 1;
  D.eye.hidden = true;
  sfx("locker", [D.x, 1.1, D.z], 0.6);
}
// horn, blinking, and then these doors shut and hold for `secs`
function tailSeal(W, list, secs) {
  for (const D of list) if (!(D.held > 0) && D.eye) ((D.seal = TAILQK.horn), (D.hold = secs));
  const D = list.reduce((a, b) => (len2(a.x - BODY.x, a.z - BODY.z) < len2(b.x - BODY.x, b.z - BODY.z) ? a : b)), far = len2(D.x - BODY.x, D.z - BODY.z), k = far > 8 ? 8 / far : 1; // prettier-ignore
  sfx("tailHorn", [lerp(BODY.x, D.x, k), 2, lerp(BODY.z, D.z, k)], far > 8 ? 0.5 : 0.9);
  tailEmit("seal", { doors: list.map(D => D.id), secs });
}
// a lever beside a way out: it shuts the room it stands in. Whoever stays inside is shut in: you have as long as the horn sounds to get out
function tailLeverBuild(W, K) {
  const s = [...K.doors].filter(d => d.door.kind !== "crawl" && d.door.id !== "lock").flatMap(d => { const p = K.along(0.5, 0.24, { side: d.side, reach: true }); if (!p) return []; const far = Math.abs((p.a + p.b) / 2 - d.at); if (far < 3.2) return [p]; K.free(p.took); return []; })[0]; // prettier-ignore
  const at0 = s || K.along(0.5, 0.24, { reach: true });
  if (!at0) return false;
  const p = at0.put, u = (at0.a + at0.b) / 2, C = TAILL, at = tailAt(p, u, 1.25, 0.2), q = K.room; // prettier-ignore
  (p(u - 0.17, 0.98, 0.045, u + 0.17, 1.56, 0.1, C.line, TAILW),
    p(u - 0.12, 1.03, 0.1, u + 0.12, 1.51, 0.112, C.dark, SOFT),
    p(u - 0.18, 1.56, 0.045, u + 0.18, 1.6, 0.14, C.steel, TAILS));
  p(u - 0.05, 1.18, 0.112, u + 0.05, 1.3, 0.15, C.steel, SOFT);
  const m = new Mover("sealLever", K.r, at), lamp = new Mover("sealLamp", K.r, tailAt(p, u, 1.66, 0.1)), ns = at0.side === "N" || at0.side === "S"; // prettier-ignore
  const o = TAIL_OUT[at0.side];
  m.box(-0.02 - Math.abs(o[0]) * 0.03, -0.03, -0.02 - Math.abs(o[2]) * 0.03, 0.02, 0.2, 0.02, C.steel, SOFT), m.box(ns ? -0.09 : -0.03, 0.18, ns ? -0.03 : -0.09, ns ? 0.09 : 0.03, 0.24, ns ? 0.03 : 0.09, [0.8, 0.14, 0.08], SOFT); // prettier-ignore
  Object.assign(lamp.box(-0.035, -0.035, -0.035, 0.035, 0.035, 0.035, [1, 0.16, 0.08], { glow: 0.6, solid: false }), {
    lampless: true,
  });
  lamp.hidden = true;
  (K.mover(m), K.mover(lamp));
  const V = { q, at, m, lamp, t: 0 }, live = () => W.power[q.power] > 0.4; // prettier-ignore
  const open = () => tailSealsOf(W, q);
  K.use({ at, near: 1.8, say: () => (!live() || open().some(D => D.seal > 0) ? "" : open().some(D => D.held > 0) ? "Let the doors go" : "Shut this room off"), go: () => { const l = open(); if (l.some(D => D.held > 0)) return void l.forEach(D => D.held > 0 && tailSealOff(D)); sfx("switch", at, 1); V.t = 0.6; tailSeal(W, l, TAILQK.hold); } }); // prettier-ignore
  K.tick(dt => { V.t = Math.max(0, V.t - dt); m.at[1] = at[1] - (V.t > 0 ? 0.16 : 0); lamp.hidden = !W.haz.levers.includes(V) || !(V.doors ||= open()).some(D => D.held > 0 || D.seal > 0); }); // prettier-ignore
  W.haz.levers.push(V);
  return true;
}

// ---------- lamp ----------
TAIL_HAZARD.lamp = {
  *build(W) {
    let n = 0;
    for (const q of tailHazRooms(W, W.seed.fork("loose")).sort(
      (a, b) => (b.role === "hall" || b.role === "heart") - (a.role === "hall" || a.role === "heart"),
    )) {
      if (n > 5) break;
      if (W.kits[q.id].r.lamps.length && tailSwitchBuild(W, W.kits[q.id])) n++;
      yield;
    }
  },
  tick(dt, W) {
    for (const L of W.haz.lights) tailSwitchTick(L, dt, W);
    TAILV.dazzle = Math.max(0, (TAILV.dazzle || 0) - dt / 1.7);
    // somebody on their round comes into a room that should be lit: they go to the switch
    if ((W.haz.look = (W.haz.look || 0) - dt) > 0) return;
    W.haz.look = 0.3;
    for (const L of W.haz.lights) {
      if (L.on || !(W.power[L.q.power] > 0.5)) continue;
      for (const f of FOES.list) {
        if (!tailStands(f) || f.K.fly || f.awake || f.blind > 0) continue;
        L.step ||= tailNetNear(W, L.q, ...L.front);
        if (len2(f.p.x - L.step[0], f.p.z - L.step[1]) < 0.6) { tailSwitchSet(L, true, W); (f.state = "idle"), (f.ways = 0), (f.wayN = -1), (f.fumbles = 0); tailEmit("lightsBack", { foe: f }); break; } // prettier-ignore
        if (L.dark < 1.6 || f.fumbles > FOES.t || tailRoomOf(f.p.x, f.p.z) !== L.q || f.state !== "idle") continue;
        f.fumbles = FOES.t + 9;
        if (navWay(f, L.step[0], L.step[1])) { Object.assign(f, { state: "check", stay: 1.2, wary: true, lx: L.at[0], lz: L.at[2] }); sfx("foeHuh", f.p.pos, 0.9); } // prettier-ignore
        break;
      }
    }
  },
};
// a big switch by the way in: the lamps of this room off and on, and a knob that burns them up all at once
function tailSwitchBuild(W, K) {
  const s = K.along(0.46, 0.22, { reach: true });
  if (!s) return false;
  const p = s.put, u = (s.a + s.b) / 2, C = TAILM, at = tailAt(p, u, 1.3, 0.16), front = tailMid(s, 0.75), q = K.room; // prettier-ignore
  (p(u - 0.14, 1.06, 0.05, u + 0.14, 1.54, 0.09, C.mustard, TAILW),
    p(u - 0.1, 1.1, 0.09, u + 0.1, 1.5, 0.1, C.dark, SOFT),
    p(u - 0.022, 1.54, 0.05, u + 0.022, K.h - 0.2, 0.08, C.dark, TAILS));
  p(u - 0.045, 1.13, 0.1, u + 0.045, 1.21, 0.135, [0.7, 0.2, 0.1], SOFT);
  // (a drop of light in it that never goes out: you find it in the dark)
  Object.assign(p(u - 0.02, 1.44, 0.1, u + 0.02, 1.47, 0.108, [0.3, 0.95, 0.85], { glow: 0.3, solid: false }), {
    lampless: true,
  });
  const knob = [0, 1].map(i => { const m = new Mover("switch", K.r, tailAt(p, u, 1.34, 0.12)), o = TAIL_OUT[s.side], n = Math.abs(o[2]); m.box(-0.03 * n - 0.02 * (1 - n), i ? 0 : -0.06, -0.03 * (1 - n) - 0.02 * n, 0.03 * n + 0.02 * (1 - n), i ? 0.06 : 0, 0.03 * (1 - n) + 0.02 * n, C.bone, SOFT); return K.mover(m); }); // prettier-ignore
  const L = { q, at, front, knob, on: !tailIsDone("lamps:" + q.id), k: 1, dark: 0, whine: 0, flash: 0, rest: 0, lamps: K.r.lamps.map(l => ({ l, v: W.lamps.find(v => v.l === l), power: l.power, base: l.on ?? 1 })), room: K.r }; // prettier-ignore
  const live = () => W.power[q.power] > 0.5 && L.whine <= 0;
  K.use({
    at, near: 1.8,
    say: () => (!live() ? "" : L.on ? "Lights out" : "Lights on"),
    go: () => tailSwitchSet(L, !L.on, W),
    say2: () => (live() && L.on && L.rest <= 0 ? "Burn them up (look away)" : ""),
    go2: () => ((L.whine = TAILQK.whine), sfx("tailBrim", at, 1), tailLoud(at[0], at[2], 6)),
  }); // prettier-ignore
  knob[0].hidden = L.on;
  knob[1].hidden = !L.on;
  L.k = L.on ? 1 : 0;
  L.fresh = true;
  W.haz.lights.push(L);
  return true;
}
function tailSwitchSet(L, on, W) {
  L.on = on;
  L.dark = 0;
  ((L.knob[0].hidden = on), (L.knob[1].hidden = !on));
  (sfx("switch", L.at, 0.9), sfx(on ? "lightsOn" : "lightsOut", L.at, 0.5));
  noiseMake(L.at[0], L.at[2], 3, 0.15);
  tailSetDone("lamps:" + L.q.id, !on);
  tailEmit("lights", { room: L.q.id, on });
}
function tailSwitchTick(L, dt, W) {
  if (!L.on) L.dark += dt;
  if (L.rest > 0) L.rest -= dt;
  let want = L.on ? 1 : 0;
  if (L.whine > 0) {
    // they swell and sing: turn your head away
    want = 1 + 1.6 * (1 - L.whine / TAILQK.whine);
    if ((L.whine -= dt) <= 0) ((L.flash = 0.22), (L.rest = TAILQK.flash), tailFlashNow(L, W));
  } else if (L.flash > 0) ((L.flash -= dt), (want = 6));
  else if (L.rest > TAILQK.flash - 5) want = L.on ? 0.25 : 0; // (and glow dull for a while)
  const k = L.k + clamp(want - L.k, -dt * 9, dt * (want > 1 ? 40 : 6));
  if (k === L.k && !L.fresh) return;
  L.k = k;
  L.fresh = false;
  for (const e of L.lamps) {
    if (e.l.shot) continue;
    e.l.power = e.power * Math.max(1, k);
    const b = e.base * Math.min(1, k);
    if (e.v) ((e.v.base = b), (e.l.on = b * (W.pow ? (W.pow[e.v.sec] ?? 1) : 1)));
    else e.l.on = b;
  }
}
// all of it at once: whoever has it in their eyes sees nothing for a while. You too, unless you looked away
function tailFlashNow(L, W) {
  const x = (L.q.x0 + L.q.x1) / 2, z = (L.q.z0 + L.q.z1) / 2; // prettier-ignore
  (sfx("tailBurnUp", L.at, 1), tailLoud(x, z, 7));
  if (TAIL.at === L.q || useSees([BODY.x, 1.5, BODY.z], [x, 2, z])) { const off = Math.abs(turnTo(BODY.yaw, Math.atan2(z - BODY.z, x - BODY.x))); if (off < 1.25 && BODY.pitch > -0.75) TAILV.dazzle = 1; } // prettier-ignore
  for (const f of FOES.list) {
    if (!tailStands(f) || tailRoomOf(f.p.x, f.p.z) !== L.q) continue;
    f.blind = 4;
    f.see = f.line = false;
    if (f.awake) (vset(FA, Math.cos(f.p.yaw + Math.PI), 0, Math.sin(f.p.yaw + Math.PI)), foeStagger(f, FA, 0.5), (f.wait = 2.2));
    else ((f.ways = 0), (f.pause = 3), (f.seen = Math.min(f.seen, 0.3)), sfx("grunt", f.p.pos, 0.8));
    tailEmit("shipHits", { foe: f, by: "flash" });
  }
}

// ---------- called by 52 ----------
// (a hull without a danger of its own, and one with the wrong plan for it, stand as they are)
function* tailHazardBuild(W) {
  W.haz = { loads: [], nets: [], chimes: [], levers: [], lights: [], hung: [] };
  const D = TAIL_HAZARD[W.run.hull];
  if (D) yield* tailRun(D.build, W);
  W.haz.hung = W.movers.filter(m => m.rail && m.rail.cars);
}
function tailHazardTick(dt, W) {
  const D = TAIL_HAZARD[W.run.hull];
  if (D && W.haz && !FIGHT.down) D.tick(dt, W);
}

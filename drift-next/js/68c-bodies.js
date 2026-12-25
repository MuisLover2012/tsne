// ===== bodies that come apart: a shot leaves a hole, a hard one takes an arm, a leg or the head, a burst takes all of it =====
// Follows from foeHurt alone and changes nothing about how much anybody stands. What is torn off is the body's own part: its movers (12) are hung on
// two or three loose weights (as the falling body, 22) and stay where they come to rest. p.gib: what a body has lost; made whole again by foeBack.
// The setting "Bodies" (SET.gore) turns it off. Who gives up, is grabbed or choked, or falls to fists and sticks stays whole.
const GIB = { n: 0, burst: null, bleed: [] };
const MEAT = [[0.3, 0.03, 0.025], [0.2, 0.018, 0.02], [0.38, 0.07, 0.05], [0.14, 0.012, 0.015]], BONEC = [0.62, 0.55, 0.44]; // prettier-ignore
const GBA = v3(), GBB = v3(), GBC = v3(), GBD = v3(), GBN = v3(); // prettier-ignore
// tools that break or stun but never cut
const GIB_BLUNT = ["baton", "iron", "tie", "flash", "steam", "magnet", "swap", "still"];
const gibOf = p =>
  (p.gib ||= { arm: [0, 0], leg: [0, 0], head: 0, all: false, mask: 0, sore: {}, loose: [], gone: new Set(), holes: 0, K: null });

// ---- where he was hit ----
// the part of body p nearest to `at`: { part: "head" | "trunk" | "arm" | "leg", i: which side, far: 0 the upper bone, 1 the lower }
function gibPart(p, at) {
  let best = 1e9, out = { part: "trunk", i: 0, far: 0 }; // prettier-ignore
  const G = p.gib, k = p.k; // prettier-ignore
  const look = (a, b, r, part, i, far) => {
    let t = 0, l = 0; // prettier-ignore
    for (let j = 0; j < 3; j++) ((t += (at[j] - a[j]) * (b[j] - a[j])), (l += (b[j] - a[j]) ** 2));
    vmix(GBA, a, b, clamp(t / (l || 1), 0, 1));
    const d = vdist(GBA, at) - r * k;
    if (d < best) ((best = d), (out = { part, i, far }));
  };
  look(p.pelvis.p, p.neck.p, 0.17, "trunk", 0, 0);
  if (!G || !G.head) look(toWorld(GBB, p.neck, 0, 0.05 * k, 0), toWorld(GBC, p.neck, 0, 0.2 * k, 0), 0.09, "head", 0, 0);
  for (let i = 0; i < 2; i++) {
    const a = p.arms[i], e = p.feet[i], A = G ? G.arm[i] : 0, E = G ? G.leg[i] : 0; // prettier-ignore
    if (A < 2) look(a.sh, a.el, 0.06, "arm", i, 0);
    if (A < 1) look(a.el, a.wr, 0.055, "arm", i, 1);
    if (E < 2) look(e.hip, e.knee, 0.085, "leg", i, 0);
    if (E < 1) look(e.knee, e.ankle, 0.065, "leg", i, 1);
  }
  return out;
}
const gibMover = (p, w) => (w.part === "head" ? p.parts.head : w.part === "arm" ? (w.far ? p.parts.fore : p.parts.upper)[w.i] : w.part === "leg" ? (w.far ? p.parts.shin : p.parts.thigh)[w.i] : null); // prettier-ignore

// ---- holes and stumps ----
// a shot along dir that went in near `at` leaves a hole of radius r in part m, red inside
function gibHole(p, m, at, dir, r) {
  const s = 0.0165 * p.k;
  intoMover(GBD, m, dir, true);
  vunit(GBD);
  vadd(CVA, at, dir, -0.4);
  intoMover(CVA, m, CVA);
  const t = boxesRay(m.list, CVA, GBD, 0.8);
  if (t < 0) return false;
  vadd(CVA, CVA, GBD, t + r * 0.45);
  gibBits(p, m, outOfMover(CVB, m, CVA), dir, Math.round(3 + r * 70), 0.45, 0.7);
  const L = boxesCarve(m.list, CVA, r, s, MEAT[1], 0.85), R = Math.ceil(r / s) + 1; // prettier-ignore
  // (a body is hollow in there: its red inside is laid behind the hole)
  for (let i = -R; i <= R; i++)
    for (let j = -R; j <= R; j++)
      for (let k = -R; k <= R; k++) {
        const x = i * s, y = j * s, z = k * s, d = len3(x, y, z); // prettier-ignore
        if (d < r * 0.82 || d > r + s * 0.9 || x * GBD[0] + y * GBD[1] + z * GBD[2] < r * 0.3) continue;
        meatBox(L, CVA[0] + x, CVA[1] + y, CVA[2] + z, s);
      }
  moverList(m, L);
  return true;
}
// one cube of red at (x, y, z)
function meatBox(L, x, y, z, s, c) {
  const q = hash(x * 91 + y * 57 + z * 33);
  L.push({ a: [x - s / 2, y - s / 2, z - s / 2], b: [x + s / 2, y + s / 2, z + s / 2], c: c || MEAT[Math.floor(q * 4)], kind: "skin", solid: false, wear: 0.1, rim: 0, round: null, wet: 0.7, seed: q }); // prettier-ignore
}
// the torn end of part m: a rough round of red cubes with the bone in its middle, at `at` (its own metres), standing out along axis `ax` (sign s1)
function gibStump(p, m, at, ax, s1, R, bone = 1) {
  const s = 0.0175 * p.k, n = Math.ceil(R / s), L = [...m.list], i1 = (ax + 1) % 3, i2 = (ax + 2) % 3; // prettier-ignore
  for (let i = -n; i <= n; i++)
    for (let j = -n; j <= n; j++) {
      const d = Math.sqrt(i * i + j * j) * s;
      if (d > R * (0.88 + 0.24 * Math.random())) continue;
      const core = bone && d < s * 1.1, up = core ? 2 + (Math.random() * 3 * bone) | 0 : (Math.random() * 2.6) | 0; // prettier-ignore
      for (let h = -2; h <= up; h++) {
        const v = [at[0], at[1], at[2]];
        ((v[i1] += i * s), (v[i2] += j * s), (v[ax] += s1 * h * s));
        meatBox(L, v[0], v[1], v[2], s, core && h > 0 ? BONEC : null);
      }
    }
  moverList(m, L);
}
// n cubes out of part m, in its own colours and red (`red`: how many of them), thrown along dir
function gibBits(p, m, at, dir, n, red, hard, wide = 0.03) {
  const L = m.list;
  for (let i = 0; i < n; i++) {
    const b = L[(Math.random() * L.length) | 0], c = !b || Math.random() < red ? MEAT[(Math.random() * 4) | 0] : b.c, v = hard * (0.6 + Math.random() * 2.2) * (i % 4 ? 1 : -0.4); // prettier-ignore
    bitFly(p.room, c, at[0] + impactWild(wide * 2), at[1] + impactWild(wide * 2), at[2] + impactWild(wide * 2), 0.018 + Math.random() ** 2 * 0.022, dir[0] * v + impactWild(2 * hard), dir[1] * v + (0.6 + Math.random() * 1.8) * hard, dir[2] * v + impactWild(2 * hard)); // prettier-ignore
  }
}
// part m is no more: all of it flies as cubes, from all along it
function gibBurst(p, m, dir, n, hard) {
  const L = m.list;
  for (let i = 0; i < n; i++) {
    const b = L[(Math.random() * L.length) | 0];
    if (!b) break;
    vset(CVA, (b.a[0] + b.b[0]) / 2, (b.a[1] + b.b[1]) / 2, (b.a[2] + b.b[2]) / 2);
    outOfMover(CVB, m, CVA);
    const v = hard * (0.5 + Math.random() * 1.8);
    bitFly(p.room, Math.random() < 0.4 ? MEAT[(Math.random() * 4) | 0] : b.c, CVB[0], CVB[1], CVB[2], 0.024 + Math.random() ** 2 * 0.036, dir[0] * v + impactWild(3 * hard), (0.8 + Math.random() * 2) * hard, dir[2] * v + impactWild(3 * hard)); // prettier-ignore
  }
  p.gib.gone.add(m);
}

// ---- what is torn off ----
// a loose piece: points (world), movers with the bone (0, 1) each hangs on, and how it flies
function gibLoose(p, pts, ms, r, dir, hard, front) {
  const n = pts.length, a = new Float64Array(n * 3), b = new Float64Array(n * 3), spin = impactWild(5), F = []; // prettier-ignore
  const vx = dir[0] * hard * (0.7 + Math.random() * 0.6) + impactWild(1.4), vy = 1.1 + Math.random() * 1.6 + hard * 0.28, vz = dir[2] * hard * (0.7 + Math.random() * 0.6) + impactWild(1.4); // prettier-ignore
  pts.forEach((v, i) => {
    const q = i / (n - 1) - 0.5,
      w = [vx - dir[2] * spin * q, vy + impactWild(3) * q, vz + dir[0] * spin * q]; // (it turns over as it flies) // prettier-ignore
    for (let j = 0; j < 3; j++) ((a[i * 3 + j] = v[j]), (b[i * 3 + j] = v[j] - w[j] / 120));
  });
  for (let i = 0; i + 1 < n; i++) F.push(frameBone(newFrame(), pts[i], pts[i + 1], front));
  const q = { a, b, on: new Uint8Array(n), n, r, F, t: 0, still: 0, acc: 0, room: p.room, l: F.map((_, i) => vdist(pts[i], pts[i + 1])), ms: [], drip: 0, thud: false }; // prettier-ignore
  for (const [m, k] of ms) {
    // (how it lies in its bone's frame now, so it lies in it for good)
    const f = F[k], M = m.mat, R = new Float64Array(12); // prettier-ignore
    for (let c = 0; c < 4; c++) {
      const x = M[c * 4] - (c === 3 ? f.p[0] : 0), y = M[c * 4 + 1] - (c === 3 ? f.p[1] : 0), z = M[c * 4 + 2] - (c === 3 ? f.p[2] : 0); // prettier-ignore
      R[c * 3] = x * f.x[0] + y * f.x[1] + z * f.x[2];
      R[c * 3 + 1] = x * f.y[0] + y * f.y[1] + z * f.y[2];
      R[c * 3 + 2] = x * f.z[0] + y * f.z[1] + z * f.z[2];
    }
    q.ms.push({ m, k, R });
  }
  p.gib.loose.push(q);
  return q;
}
// the pieces of p where their weights are; and what is gone stays unseen. (After every pose: 12 puts all parts back on their bones)
function gibPose(p) {
  const G = p.gib;
  for (const q of G.loose)
    for (const { m, k, R } of q.ms) {
      const f = q.F[k], M = m.mat; // prettier-ignore
      for (let c = 0; c < 4; c++)
        for (let j = 0; j < 3; j++)
          M[c * 4 + j] = f.x[j] * R[c * 3] + f.y[j] * R[c * 3 + 1] + f.z[j] * R[c * 3 + 2] + (c === 3 ? f.p[j] : 0);
      m.hidden = p.hidden;
      m.room = q.room;
    }
  for (const m of G.gone) m.hidden = true;
}
function gibStep(p, q, dt) {
  q.acc = Math.min(0.05, q.acc + dt);
  const { a, b, n } = q;
  let most = 0;
  while (q.acc >= 1 / 120) {
    q.acc -= 1 / 120;
    q.t += 1 / 120;
    for (let i = 0; i < n * 3; i++) {
      const v = (a[i] - b[i]) * (q.on[(i / 3) | 0] && i % 3 !== 1 ? 0.86 : 0.997);
      b[i] = a[i];
      a[i] += v - (i % 3 === 1 ? 9.8 / 14400 : 0);
    }
    for (let i = 0; i < n; i++) if (q.on[i]) q.on[i]--;
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i + 1 < n; i++) {
        const o = i * 3, x = a[o + 3] - a[o], y = a[o + 4] - a[o + 1], z = a[o + 5] - a[o + 2], d = len3(x, y, z) || 1e-6, k = ((d - q.l[i]) / d) * 0.5; // prettier-ignore
        ((a[o] += x * k),
          (a[o + 1] += y * k),
          (a[o + 2] += z * k),
          (a[o + 3] -= x * k),
          (a[o + 4] -= y * k),
          (a[o + 5] -= z * k));
      }
      for (let i = 0; i < n; i++) ragSolid(q, i, q.r);
    }
  }
  for (let i = 0; i < n * 3; i++) most = Math.max(most, Math.abs(a[i] - b[i]));
  if (!q.thud && q.t > 0.1 && q.on.some(v => v)) ((q.thud = true), sfx("limb", [a[0], a[1], a[2]], 0.7));
  q.still = most < 0.0012 ? q.still + dt : 0;
  if (q.t < 1.4 && (q.drip -= dt) < 0) ((q.drip = 0.045), impactBit(0, a[0], a[1], a[2], impactWild(0.8), 0.3, impactWild(0.8), 0.008 + Math.random() * 0.012, 6, RED)); // prettier-ignore
  for (let i = 0; i + 1 < n; i++)
    (ragAt(GBA, a, i), ragAt(GBB, a, i + 1), vcopy(GBN, q.F[i].z), frameBone(q.F[i], GBA, GBB, GBN));
  q.room = roomAt(a[0], a[1] + 0.2, a[2]) || q.room;
}
// arm or leg i of p comes off: whole (2), or below the elbow or knee (1)
function gibLimb(f, kind, i, much, dir, hard) {
  const p = f.p, G = gibOf(p), P = p.parts, k = p.k, was = G[kind][i], arm = kind === "arm", e = arm ? p.arms[i] : p.feet[i]; // prettier-ignore
  if (was >= much || (was && much === 2)) return false;
  G[kind][i] = much;
  const pts = (arm ? [e.sh, e.el, e.wr] : [e.hip, e.knee, e.ankle]).slice(much === 2 ? 0 : 1), top = arm ? P.upper[i] : P.thigh[i], low = arm ? P.fore[i] : P.shin[i], o = much === 2 ? 1 : 0; // prettier-ignore
  const ms = much === 2 ? [[top, 0], [low, 1]] : [[low, 0]]; // prettier-ignore
  for (const m of arm ? P.hands[i] : [P.foot[i]]) m.hidden ? G.gone.add(m) : ms.push([m, o]);
  // both ends are torn
  const L = arm ? BONE.upper : BONE.thigh, R = arm ? 0.038 : 0.052, at = pts[0]; // prettier-ignore
  if (much === 2) {
    const body = arm ? P.chest : P.pelvis;
    intoMover(GBD, body, at);
    gibStump(
      p,
      body,
      arm ? [GBD[0] * 0.86, GBD[1] - 0.02 * k, GBD[2]] : [GBD[0], GBD[1] - 0.03 * k, GBD[2]],
      arm ? 0 : 1,
      arm ? Math.sign(GBD[0]) || 1 : -1,
      (arm ? 0.056 : 0.075) * k,
    );
    gibStump(p, top, [0, -0.01 * k, 0], 1, 1, R * 1.1 * k, 0);
  } else {
    gibStump(p, top, [0, -L * k, 0], 1, -1, R * k);
    gibStump(p, low, [0, 0, 0], 1, 1, R * 0.9 * k, 0);
  }
  gibBits(p, much === 2 ? top : low, at, dir, 15, 0.5, 1 + hard * 0.12, 0.07);
  impactSpray(at, dir, 14, 1.3);
  gibLoose(p, pts.map(v => [...v]), ms, arm ? 0.045 : 0.055, dir, hard, arm ? p.chest.z : p.pelvis.z); // prettier-ignore
  GIB.bleed.push({ f, kind, i, much, t: 0, wait: 0 });
  G.mask |= arm ? (much === 2 ? 512 << i : 0) | (2048 << i) : (much === 2 ? 32 << i : 0) | (128 << i);
  GIB.n++;
  sfx("tear", at, 0.9);
  return true;
}
// the head: off in one piece, or to bits
function gibHead(f, dir, hard, burst) {
  const p = f.p, G = gibOf(p), P = p.parts, k = p.k, ms = [P.eyes, P.iris, P.mouth]; // prettier-ignore
  if (G.head) return;
  G.head = burst ? 2 : 1;
  G.mask |= 16;
  toWorld(GBA, p.neck, 0, 0.02 * k, 0);
  const at = [...GBA], top = [...toWorld(GBA, p.neck, 0, 0.17 * k, 0)]; // prettier-ignore
  intoMover(GBD, P.chest, at);
  gibStump(p, P.chest, [GBD[0], GBD[1] + 0.005 * k, GBD[2]], 1, 1, 0.047 * k);
  if (burst) {
    gibBurst(p, P.head, dir, 34, 1.15);
    for (const m of ms) G.gone.add(m);
  } else {
    gibStump(p, P.head, [0, 0.02 * k, 0], 1, -1, 0.045 * k);
    gibLoose(
      p,
      [top, at],
      [P.head, ...ms].map(m => [m, 0]),
      0.085 * k,
      dir,
      hard,
      p.neck.z,
    );
  }
  impactSpray(at, dir, 22, 1.4);
  GIB.bleed.push({ f, kind: "head", i: 0, much: 1, t: 0, wait: 0 });
  GIB.n++;
  sfx("tear", at, 1);
}
// nothing holds together: every limb goes its own way and the trunk is only cubes
function gibAll(f, dir, hard) {
  const p = f.p, G = gibOf(p), P = p.parts; // prettier-ignore
  G.all = true;
  for (const i of [0, 1]) (gibLimb(f, "arm", i, 2, gibOut(dir), hard), gibLimb(f, "leg", i, 2, gibOut(dir), hard * 0.8));
  gibHead(f, gibOut(dir), hard, Math.random() < 0.3);
  // (the trunk still lies there as weights nobody sees, so whatever asks where he is finds the place)
  for (const m of [P.chest, P.pelvis, ...(P.skirt || []), ...(P.cloak || [])])
    gibBurst(p, m, dir, m === P.chest ? 26 : m === P.pelvis ? 16 : 3, 1.3);
  GIB.bleed = GIB.bleed.filter(q => q.f !== f);
}
const gibOut = dir => { const a = Math.atan2(dir[2], dir[0]) + impactWild(2.6); return [Math.cos(a), dir[1], Math.sin(a)]; }; // prettier-ignore

// ---- what a hit does ----
// how hard the shot is that is being fired: all pellets of it together
function gibForce(f, n, burst) {
  const g = GUNS[GUN.id] || {}, near = clamp(1.35 - len2(f.p.x - BODY.x, f.p.z - BODY.z) / 9, 0.3, 1); // prettier-ignore
  return !burst && g.pellets ? Math.max(n, g.hurt * g.pellets * 0.85 * near) : n;
}
// f was hit for `took` (n: what the shot had in it), and may have died of it
function gibHit(f, n, took, dir, at, head) {
  const p = f.p, B = GIB.burst, G = gibOf(p), force = gibForce(f, n, B), w = head ? { part: "head", i: 0, far: 0 } : gibPart(p, at), blunt = !B && GIB_BLUNT.includes(GUN.id), m = gibMover(p, w) || (p.pelvis.p[1] + 0.1 * p.k > at[1] ? p.parts.pelvis : p.parts.chest); // prettier-ignore
  if (blunt || force < 0.4) return;
  const hard = clamp(1.4 + force * 0.55, 1.6, 6);
  if (!f.dead) {
    if (B) return;
    const key = w.part + w.i, sore = (G.sore[key] = (G.sore[key] || 0) + took); // prettier-ignore
    if (G.holes < 7 && took >= 0.35) (G.holes++, gibHole(p, m, at, dir, clamp(0.026 + 0.008 * force, 0.03, 0.055)));
    // an arm that has had enough comes off, and he fights on with the other. (Not the one hand that holds the stick or the knife)
    if (
      w.part === "arm" &&
      sore >= Math.max(1.4, f.K.hp * 0.3) &&
      !G.arm[0] &&
      !G.arm[1] &&
      (f.K.gun || f.K.tool === "bar" || !w.i) &&
      f.state !== "held"
    )
      gibArmed(f, w, dir, hard);
    return;
  }
  // he falls to it
  if (B) {
    const k = force * (1 - B.d / (B.r + 0.4));
    if (k > 2.3) return gibAll(f, dir, clamp(2.4 + force * 0.5, 3, 6.5));
    // whatever was nearest to it goes
    const near = [["arm", 0], ["arm", 1], ["leg", 0], ["leg", 1]].map(([kind, i]) => [kind, i, vdist(kind === "arm" ? p.arms[i].el : p.feet[i].knee, B.at) + Math.random() * 0.3]).sort((a, b) => a[2] - b[2]); // prettier-ignore
    for (const [kind, i] of near.slice(0, k > 1.2 ? 3 : force > 1.2 ? 2 : 1))
      gibLimb(f, kind, i, Math.random() < 0.6 ? 2 : 1, gibOut(dir), hard);
    return;
  }
  if (w.part === "head") {
    if (force >= 3.4) return gibHead(f, dir, hard, true);
    if (force >= 1.9 && Math.random() < 0.4) return gibHead(f, dir, hard, false);
    return void gibHole(p, p.parts.head, at, dir, clamp(0.03 + 0.013 * force, 0.035, 0.06) * p.k);
  }
  const sore = (G.sore[w.part + w.i] || 0) + force;
  if (w.part !== "trunk") {
    if (sore >= 0.9) return void gibLimb(f, w.part, w.i, force > 2.6 || !w.far ? 2 : 1, dir, hard);
    return void gibHole(p, m, at, dir, 0.04);
  }
  gibHole(p, m, at, dir, clamp(0.034 + 0.013 * force, 0.04, 0.095));
  // a shot that would stop a cart takes along what hangs next to it
  if (force >= 2.8) {
    const high = at[1] > p.pelvis.p[1] + 0.12 * p.k, i = (at[0] - p.pos[0]) * p.chest.x[0] + (at[2] - p.pos[2]) * p.chest.x[2] > 0 ? 0 : 1; // prettier-ignore
    gibLimb(f, high ? "arm" : "leg", i, 2, gibOut(dir), hard);
    if (force >= 6) gibLimb(f, high ? "arm" : "leg", 1 - i, high ? 1 : 2, gibOut(dir), hard);
  }
}
// an arm is off and he still stands
function gibArmed(f, w, dir, hard) {
  if (!gibLimb(f, "arm", w.i, w.far ? 1 : 2, dir, hard)) return;
  const G = f.p.gib;
  G.K ||= f.K;
  f.K = { ...G.K, sure: (G.K.sure || 1) * 0.5, rest: G.K.rest && G.K.rest.map(v => v * 1.4), pace: G.K.pace * 0.9 };
  if (f.K.shield && !w.i) foeUnshield(f, dir);
  if (f.tool2 && !w.i) f.tool2.hidden = true;
  foeStagger(f, dir, 1.8);
  sfx("grunt", f.p.pos, 1);
}
// what still runs out of a torn end, in beats, less and less
function gibBleed(dt) {
  for (let n = GIB.bleed.length; n--; ) {
    const q = GIB.bleed[n], p = q.f.p; // prettier-ignore
    if ((q.t += dt) > 3.2 || q.f.off || !p.gib) {
      GIB.bleed.splice(n, 1);
      continue;
    }
    if ((q.wait -= dt) > 0) continue;
    q.wait = 0.03 + 0.03 * q.t;
    if (Math.sin(q.t * 9) < -0.2) continue;
    const e = q.kind === "arm" ? p.arms[q.i] : p.feet[q.i], k = 1 - q.t / 3.4; // prettier-ignore
    let at = p.neck.p, F = p.neck.y, s = 1; // prettier-ignore
    if (q.kind === "arm")
      ((at = q.much === 2 ? e.sh : e.el), (F = q.much === 2 ? p.chest.x : e.upper.y), (s = q.much === 2 ? e.side : -1));
    if (q.kind === "leg") ((at = q.much === 2 ? e.hip : e.knee), (F = q.much === 2 ? p.pelvis.y : e.thigh.y), (s = -1));
    const v = (1 + Math.random()) * k * s;
    impactBit(
      0,
      at[0],
      at[1],
      at[2],
      F[0] * v + impactWild(0.5),
      F[1] * v + 0.5 * k,
      F[2] * v + impactWild(0.5),
      0.007 + Math.random() * 0.012,
      7,
      RED,
    );
  }
}
function gibTick(dt) {
  gibBleed(dt);
  for (const f of FOES.list) {
    const p = f.p, G = p.gib; // prettier-ignore
    if (!G || f.off) continue;
    if (f.rag) f.rag.cut = G.mask;
    if (f.tool2 && G.arm[0]) f.tool2.hidden = true;
    let moved = false;
    for (const q of G.loose) if (q.still < 0.5 && q.t < 8) (gibStep(p, q, dt), (moved = true));
    if (moved) gibPose(p);
  }
}
// all of him again
function gibWhole(f) {
  const p = f.p, G = p.gib; // prettier-ignore
  if (!G) return;
  if (G.K) f.K = G.K;
  for (const m of p.movers) moverWhole(m);
  p.gib = null;
}
{
  const hurt = foeHurt, back = foeBack, pose = poseWrite, burst = armBurst, tick = fxTick, open = foesOpen; // prettier-ignore
  foeHurt = (f, n, dir, at, head, through) => {
    if (f.dead || f.off) return hurt(f, n, dir, at, head, through);
    const was = f.hp, held = f.state === "held"; // prettier-ignore
    if (GIB.burst) GIB.burst.d = len2(f.p.x - GIB.burst.at[0], f.p.z - GIB.burst.at[2]);
    const out = hurt(f, n, dir, at, head, through), took = was - f.hp; // prettier-ignore
    if (SET.gore && !f.K.fly && !f.yield && !held && took > 0) gibHit(f, n, took, [...dir], [...at], head);
    return out;
  };
  foeBack = (f, ...a) => (gibWhole(f), back(f, ...a));
  poseWrite = p => (pose(p), p.gib && gibPose(p));
  armBurst = (x, y, z, r, n, you) => {
    GIB.burst = { at: [x, y, z], r, d: 0 };
    try {
      return burst(x, y, z, r, n, you);
    } finally {
      GIB.burst = null;
    }
  };
  fxTick = dt => (tick(dt), gibTick(dt));
  foesOpen = () => ((GIB.bleed.length = 0), open());
}
Object.assign(SFX, {
  // cloth and more gives way; a limb on the deck
  tear: k => (k.nz(0.13, 1500, 420, 0.5, "bandpass", 0.9), k.nz(0.22, 520, 160, 0.4, "lowpass", 0.8, 0.03), k.tone("sine", 118, 46, 0.18, 0.45)),
  limb: k => (k.tone("sine", 95, 48, 0.09, 0.4), k.nz(0.06, 500, 200, 0.3, "lowpass", 0.8)),
}); // prettier-ignore

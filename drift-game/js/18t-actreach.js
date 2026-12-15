// ===== acting: where things are, turning, the body's numbers, looking, the mouth and touching =====
// ---- things: where a thing is ----
// a thing's own place (from its at, slide and fall cues) or the place its last hold, put or push gives it, eased from
// the one before; s: its state from actorAt. Returns { x, y, z, fa, vis }
function thingPose(sc, a, s, t) {
  const free = { x: s.x, y: s.y, z: s.z || 0, fa: s.fa, hid: 0 },
    P = s.pl;
  if (!P) return free;
  const at = q => (!q || q.free ? free : q.by ? carryAt(sc, a, q, t) : { ...q.w, hid: 0 }),
    B = at(P.now),
    k = P.now.d > 0 ? clamp((t - P.now.t0) / P.now.d, 0, 1) : 1;
  if (k >= 1) return { ...B, vis: s.vis && B.hid < 0.5 };
  const A = at(P.was),
    e = EASE[P.now.ease || "inout"](k),
    hid = A.hid + (B.hid - A.hid) * e;
  return {
    x: A.x + (B.x - A.x) * e,
    y: A.y + (B.y - A.y) * e,
    z: A.z + (B.z - A.z) * e + (P.now.arc || 0) * Math.sin(PI * e),
    fa: A.fa + angDiff(A.fa, B.fa) * e,
    hid,
    vis: s.vis && hid < 0.6,
  };
}
// where a carried thing sits: its middle at the style's place on the one who carries it, turned with them
function carryAt(sc, a, q, t) {
  const H = actorAt(sc, q.by, t),
    B = sc.actors[q.by],
    st = CARRY[q.style],
    sg = q.left ? -1 : 1,
    U = posePre(actLegs(H), null).U,
    m = a.look,
    hgt = m.Z * m.s;
  let fwd = st.at[1];
  if (q.toward) {
    // held out to someone: as far toward them as leaves them room to take it
    const O = actorAt(sc, q.toward, t),
      d = Math.hypot(O.x - H.x, O.y - H.y);
    fwd = clamp((d * 0.5) / (PSY * VS), 11, 17);
  }
  const p = bodyPoint(actFrame(B, H), U, [st.at[0] * sg, fwd, st.at[2]]);
  return { x: p[0], y: p[1], z: p[2] - hgt / 2, fa: H.fa + st.yaw * sg, hid: st.hidden ? 1 : 0 };
}
// a point on a thing's surface for a hand, found on its real voxels and kept with the model: p (in its grid), n (the
// way into it), kind, and wrap (half its thickness there, in a person's grid voxels, for a hand that closes round it)
function thingContact(m, name) {
  const C = m.contacts || (m.contacts = {});
  if (C[name]) return C[name];
  const G = m.raw || m.grid || m,
    { X, Y, Z } = G,
    solid = p => {
      const x = Math.floor(p[0]),
        y = Math.floor(p[1]),
        z = Math.floor(p[2]);
      return x >= 0 && y >= 0 && z >= 0 && x < X && y < Y && z < Z && G.g[(z * Y + y) * X + x] !== 255;
    },
    kind = name.replace(/[LR]$/, ""),
    sd = name.endsWith("L") ? -1 : name.endsWith("R") ? 1 : 0,
    ax = X * (0.5 + 0.24 * sd),
    vox = (m.s * (m.X / X)) / VS, // one of its voxels in a person's
    // where to start outside it and which way to go in
    [p0, d, wrap] = {
      side: [[sd < 0 ? -0.5 : X + 0.5, Y / 2, Z / 2], [-sd || 1, 0, 0], (Z * vox) / 2],
      under: [[ax, Y / 2, -0.5], [0, 0, 1], (Y * vox) / 2],
      top: [[ax, Y / 2, Z + 0.5], [0, 0, -1], (Y * vox) / 2],
      front: [[ax, Y + 0.5, Z / 2], [0, -1, 0], (Z * vox) / 2],
      back: [[ax, -0.5, Z / 2], [0, 1, 0], (Z * vox) / 2],
      hang: [[X / 2, -0.5, Z / 2], [0, 1, 0], (Z * vox) / 2],
    }[kind] || [[X / 2, Y / 2, Z + 0.5], [0, 0, -1], 2];
  let p = p0;
  for (let i = 0; i < (X + Y + Z) * 4 && !solid(add3(p, mul3(d, 0.25))); i++) p = add3(p, mul3(d, 0.25));
  return (C[name] = { p, n: d, kind, wrap });
}

// ---- turning on a walk (the life scenes' walks, 18m actorAt): the facing never snaps ----
// the way leg i of a walk goes (a leg too short to show one, under a tenth of a cell, takes the one before it, else the one after)
function walkHeading(c, i) {
  const P = c.pts,
    h = j => Math.atan2(P[j].y - P[j - 1].y, P[j].x - P[j - 1].x) + (c.back ? PI : 0), // stepping back: facing away from where they go
    ok = j => Math.hypot(P[j].x - P[j - 1].x, P[j].y - P[j - 1].y) > 0.1;
  for (let j = i; j >= 1; j--) if (ok(j)) return h(j);
  for (let j = i + 1; j < P.length; j++) if (ok(j)) return h(j);
  return 0;
}
// the turn a walk starts with, from the facing before it to its first leg: how long it takes (tt) and how long the steps
// wait for it (lag; they catch up on the way)
function walkTurn(c, fa0) {
  if (c.turn && c.turn.fa0 === fa0) return c.turn;
  const d = Math.abs(angDiff(fa0, walkHeading(c, 1))),
    tt = d > 0.15 ? 0.2 + (0.45 * d) / PI : 0;
  return (c.turn = { fa0, tt, lag: Math.min(tt * 0.7, 0.3 * (c.t1 - c.t0)) });
}
// which way someone on a walk faces at t: turning into it, round its corners over a few steps, and at its end to the way
// they were told to face. i: the leg they are on, d: how far along it
function walkFacing(c, fa0, i, d, t) {
  const T = walkTurn(c, fa0),
    R = 0.18,
    p = c.pts[i - 1],
    q = c.pts[i],
    L = Math.hypot(q.x - p.x, q.y - p.y),
    mix = (a, b, k) => a + angDiff(a, b) * k;
  let fa = walkHeading(c, i);
  if (i > 1 && d < R) fa = mix(walkHeading(c, i - 1), fa, 0.5 + (0.5 * d) / R);
  else if (i < c.pts.length - 1 && L - d < R) fa = mix(fa, walkHeading(c, i + 1), (0.5 * (R - L + d)) / R);
  if (T.tt && t < c.t0 + T.tt) fa = mix(fa0, fa, smooth01((t - c.t0) / T.tt));
  if (t >= c.t1 && c.endFa !== null) {
    const e = Math.abs(angDiff(fa, c.endFa));
    fa = mix(fa, c.endFa, smooth01((t - c.t1) / (0.2 + (0.45 * e) / PI)));
  }
  return fa;
}

// ---- the body's numbers ----
// between two sets of arms: each elbow goes first and its hand follows a beat behind, so an arm doesn't move as a
// stick; the hand runs a little past and settles (more for big, quick moves: over)
function mixArms(A, B, k, over = 0) {
  const ke = smooth01(Math.min(1, k * 1.15)),
    u = Math.max(0, k * 1.15 - 0.15),
    kh = smooth01(u) + over * Math.sin(Math.min(1, u) * PI) * Math.min(1, u) * 0.5;
  return A.map((p, i) => p.map((v, j) => v + (B[i][j] - v) * (i % 2 ? kh : ke)));
}
// the arms a pose's name stands for (null: they swing or aim with the legs' pose)
const poseArms = p => {
  const a = poseParts(p)[1];
  return a ? ARM_POSES[armName(a)] : p === "idle" ? ARM_POSES.down : null;
};
// someone's arms before any touch: easing from the pose before, round a loop, talking with the hands, or held in a
// walk; M: their mood. Returns [rows, name of the pose the hands take]
function actArms(s, M) {
  if (s.mv) return [s.hold ? ARM_POSES[s.hold] : null, s.hold];
  if (s.loop) {
    const L = s.loop,
      n = L.poses.length,
      i = Math.floor(s.lt / L.every),
      a = i ? L.poses[(i - 1) % n] : L.from,
      b = L.poses[i % n],
      A = poseArms(a),
      B = poseArms(b),
      k = (s.lt - i * L.every) / Math.min(L.every, 0.7);
    return [A && B ? mixArms(A, B, k) : B, poseParts(k < 0.5 ? a : b)[1]];
  }
  const to = poseArms(s.pose);
  if (!to) return [null, null];
  if (s.talk && (s.pose === "idle" || s.pose === "perch" || s.pose === "sit")) {
    // a new movement of the hands every second or so (quicker and bigger in some moods), back to rest as the line ends
    const B = 1.1 / M.tempo,
      i = Math.floor(s.talk / B),
      name = j => (j <= 0 || j % 4 === 3 ? null : TALK_MOVES[(s.seed + j * 3) % 4]),
      g = j => (name(j) ? to.map((p, r) => p.map((v, c) => v + (ARM_POSES[name(j)][r][c] - ARM_POSES.down[r][c]) * M.size)) : to),
      k = (s.talk - i * B) / (0.5 / M.tempo),
      now = mixArms(g(i - 1), g(i), k, 0.25);
    return [s.left < 0.45 ? mixArms(now, to, 1 - s.left / 0.45) : now, name(k < 0.5 ? i - 1 : i) || poseParts(s.pose)[1]];
  }
  const from = s.from && poseArms(s.from),
    d = ACT.pose / M.tempo;
  return [from && s.pt < d ? mixArms(from, to, s.pt / d, 0.2) : to, poseParts(from && s.pt < d * 0.5 ? s.from : s.pose)[1]];
}
// the legs' name this frame: a moment of the walk, or what the pose says
function actLegs(s) {
  if (s.mv && s.mode === "walk") {
    const edge = Math.min(s.dist, s.wlen - s.dist) / ACT.ramp,
      full = clamp((s.wspd || 0.9) / 0.95, 0.55, 1.1),
      reach = Math.round(full * smooth01(edge) * 20) / 20,
      u = Math.round(((s.dist / (ACT.cycle * full)) % 1) * 48) / 48,
      ph = s.back ? (1 - u) % 1 : u; // stepping back: the cycle runs backwards, so the planted foot still stays put
    return `wk:${ph}:${reach}`;
  }
  if (s.loop) return poseParts(s.loop.poses[0])[0];
  return poseParts(s.pose || "idle")[0];
}
// a mood's numbers at time t: eased from the one before, each as strong as it was asked for
function moodAt(s, t) {
  const of = q => {
      const m = { ...MOOD0, ...(q ? MOODS[q.mood] : {}) },
        k = q ? q.amt : 0,
        o = { ...m };
      for (const key of ["lean", "side", "pitch", "roll", "shrug", "shake"]) o[key] = m[key] * k;
      for (const key of ["sway", "tempo", "size"]) o[key] = 1 + (m[key] - 1) * k;
      o.breath = [MOOD0.breath[0] + (m.breath[0] - MOOD0.breath[0]) * k, MOOD0.breath[1] + (m.breath[1] - MOOD0.breath[1]) * k];
      return o;
    },
    M = s.mood;
  if (!M) return of(null);
  const B = of(M.now),
    k = smooth01((t - M.now.t0) / (M.now.over || 0.01));
  if (k >= 1) return B;
  const A = of(M.was),
    o = { ...(k < 0.5 ? A : B) };
  for (const key of ["lean", "side", "pitch", "roll", "shrug", "shake", "sway", "tempo", "size"])
    o[key] = A[key] + (B[key] - A[key]) * k;
  o.breath = [0, 1].map(i => A.breath[i] + (B.breath[i] - A.breath[i]) * k);
  return o;
}
// which leg carries the weight, -1 to 1: held for a few seconds, then shifted over about a second, each in their own time
function weightAt(t, ph) {
  const P = 5 + (ph % 3),
    u = t / P + ph,
    i = Math.floor(u),
    side = j => (luck(j, ph * 7.3) < 0.5 ? -1 : 1) * (0.45 + luck(j, ph) * 0.55);
  return side(i - 1) + (side(i) - side(i - 1)) * smooth01((u - i) / 0.2);
}
// a number of someone's own, to put them out of step with everyone else
const actSeed = id => id.length * 1.7 + id.charCodeAt(0) * 0.37 + id.charCodeAt(id.length - 1) * 0.11;

// ---- looking ----
// who someone would look at left to themselves at time t: the one who is speaking, or, speaking, the one they speak
// to; and since when
function autoLook(sc, id, t) {
  let q = null,
    prev = null;
  for (const r of sc.says) {
    if (r.off || r.t0 > t) continue;
    if (t < r.t1 + 1.4) {
      prev = q;
      q = r;
    } else prev = r;
  }
  if (!q) return { to: null, since: prev ? prev.t1 + 1.4 : 0 };
  if (q.who !== id) return { to: q.who, since: q.t0 };
  // speaking: to whoever they were told, else whoever spoke before them, else the nearest
  let to = q.to && q.to.name;
  if (!to) {
    for (const r of sc.says) if (r.t0 < q.t0 && r.who !== id && !r.off && q.t0 - r.t1 < 14) to = r.who;
  }
  if (!to) {
    const me = actorAt(sc, id, q.t0);
    let best = 3.5;
    for (const o of sc.order) {
      const b = sc.actors[o];
      if (o === id || b.prop || b.item || b.ship) continue;
      const s = actorAt(sc, o, q.t0),
        d = Math.hypot(s.x - me.x, s.y - me.y);
      if (s.vis && !s.down && d < best && Math.abs(angDiff(me.fa, Math.atan2(s.y - me.y, s.x - me.x))) < 1.7) {
        best = d;
        to = o;
      }
    }
  }
  return { to, since: q.t0 };
}
// how far the head must turn to look at a target from s: [yaw to their left, pitch down], or null when it is behind
// them or there is nothing to look at. to: { mode } | a place | the name of someone or something
function lookAngles(sc, s, to, t, seed) {
  if (!to) return null;
  if (to.mode)
    return { ahead: [0, 0], down: [0, 0.45], up: [0, -0.35], away: [(seed % 2 < 1 ? 1 : -1) * 0.75, 0.12], free: null }[to.mode];
  const who = to.name && sc.actors[to.name],
    W = who ? actorAt(sc, to.name, t) : null,
    p = W || placeOf(sc, to, t, () => {});
  if (!p || (W && !W.vis)) return null;
  const z = who && !who.prop && !who.item ? headZ(W) : W ? (W.z || 0) + (who.look.Z * who.look.s) / 2 : (p.z ?? 0.6),
    d = Math.hypot(p.x - s.x, p.y - s.y) || 0.01,
    yaw = -angDiff(s.fa, Math.atan2(p.y - s.y, p.x - s.x));
  return [yaw, clamp(Math.atan2(headZ(s) - z, d), -0.5, 0.7)];
}
// where the head points at time t: [yaw, pitch, eyes] (eyes: -1 or 1 while they run ahead of the head, to their left
// or right). A look cue wins; else people look at who speaks, a moment late, each in their own time
function actLook(sc, id, s, t) {
  const T = ACT.turnTo;
  if (T && T.sc === sc && T.id === id && T.k > 0) {
    // turning to you as you talk to them (18w): the head and chest only, as far round as a neck and a twist go
    const B = actLookOwn(sc, id, s, t),
      d = Math.hypot(T.x - s.x, T.y - s.y) || 0.01,
      yaw = clamp(-angDiff(s.fa, Math.atan2(T.y - s.y, T.x - s.x)), -ACT.yaw - 0.5, ACT.yaw + 0.5),
      pitch = clamp(Math.atan2(headZ(s) - T.z, d), -0.5, 0.7),
      k = smooth01(T.k);
    return [B[0] + (yaw - B[0]) * k, B[1] + (pitch - B[1]) * k, Math.abs(yaw) > ACT.yaw && k < 1 ? (yaw > 0 ? -1 : 1) : 0];
  }
  return actLookOwn(sc, id, s, t);
}
// does someone stay where they are when they turn to you: seated, perched, low, or with their hands on something (a bar,
// a table, a panel) that would swing round with them
function actAnchored(s) {
  const p = s.loop ? s.loop.poses[0] : s.pose || "idle",
    [legs, arms] = poseParts(p);
  return legs !== "idle" || /^(crouch|kneel|work|lean|bar|table|drink|rest|lips)/.test(arms || p);
}
// where the head points by the scene alone (actLook without a talk's turn)
function actLookOwn(sc, id, s, t) {
  const seed = actSeed(id),
    L = s.look,
    explicit = L && !(L.now.to.mode === "free"),
    of = (to, at) => lookAngles(sc, s, to, at, seed) || [0, 0];
  let A, B, k;
  if (explicit) {
    A = L.was && L.was.to.mode !== "free" ? of(L.was.to, t) : of(null);
    B = of(L.now.to, t);
    k = smooth01((t - L.now.t0) / L.now.over);
  } else if (s.loop) return [0, 0, 0];
  else {
    // on their own: turn to the speaker about a third of a second after they start
    const lag = 0.15 + (seed % 1) * 0.35,
      N = autoLook(sc, id, t - lag),
      W = autoLook(sc, id, N.since - 0.01);
    A = of(W.to && { name: W.to }, t);
    B = of(N.to && { name: N.to }, t);
    k = smooth01((t - lag - N.since) / 0.55);
  }
  let yaw = A[0] + (B[0] - A[0]) * k,
    pitch = A[1] + (B[1] - A[1]) * k,
    eyes = k > 0.02 && k < 0.6 && Math.abs(B[0] - A[0]) > 0.35 ? (B[0] > A[0] ? -1 : 1) : 0;
  if (s.glance) {
    // a glance: there and back, the eyes going first
    const g = s.glance,
      G = of(g.to, t),
      u = (t - g.t0) / g.d,
      b = bell01(u, Math.min(0.4, 0.3 / g.d));
    if (u < 0.25 || u > 0.8) eyes = G[0] > yaw ? -1 : 1;
    yaw += (G[0] - yaw) * b;
    pitch += (G[1] - pitch) * b;
  }
  // what a neck can't reach the eyes finish
  if (Math.abs(yaw) > ACT.yaw + 0.15 && Math.abs(yaw) < 2.2) eyes = yaw > 0 ? -1 : 1;
  if (Math.abs(yaw) >= 2.2) yaw = 0; // behind them: they don't try
  return [clamp(yaw, -ACT.yaw, ACT.yaw), pitch, eyes];
}

// ---- the mouth ----
// is the mouth open at this moment of a line: once for each syllable the voice makes (02c-mumble), as cutVoice times them
function lipOpen(sc, a, q, t) {
  if (!q.lip) {
    const V = voiceFor({ voice: a.voice, name: a.name }),
      P = mumblePlan(q.text, V),
      k = Math.min(1.25, (q.t1 - q.t0 - 0.25) / P.len);
    q.lip = (P.syl || []).map(y => q.t0 + 0.05 + y.t * k);
  }
  return q.lip.some(y => t >= y - 0.03 && t < y + 0.085);
}

// ---- touching ----
// how someone is drawn for working out a touch: where they stand, upright (any model of theirs gives the grid)
function actFrame(a, s) {
  if (!a.set) a.set = personSet(a.look, true);
  return { m: a.set.idle, x: s.x, y: s.y, fa: s.fa, oz: s.up || 0, lean: null };
}
// what a hand's cue asks of it at time t, in the world: { at, n (the way the palm faces), f (the way the fingers
// point), shape, wrap }, or null (free). me: the toucher's state, side: -1 their left hand, 1 their right
function handGoal(sc, me, side, q, t) {
  const g = q && q.tgt;
  if (!g) return null;
  const fw = [Math.cos(me.fa), Math.sin(me.fa), 0],
    right = [-Math.sin(me.fa), Math.cos(me.fa), 0];
  if (g.thing) {
    const T = sc.actors[g.thing],
      P = actorAt(sc, g.thing, t),
      F = rigFrame({ m: T.look, x: P.x, y: P.y, fa: P.fa, oz: P.z || 0, lean: null }),
      c = thingContact(T.look, g.c),
      n = frameDir(F, c.n),
      // the fingers: across to the other side for the far face, down for a hanging carry, else the way they face
      f = c.kind === "front" ? mul3(right, -side) : c.kind === "hang" ? [0, 0, -1] : c.kind === "back" ? [0, 0, 1] : fw,
      shape = q.shape || { under: "cup", hang: "grip" }[c.kind] || "flat";
    return { at: frameWorld(F, c.p), n, f, shape, wrap: c.wrap };
  }
  if (g.who) {
    const B = castBody(sc, g.who, actorAt(sc, g.who, t), t),
      F = rigFrame(B),
      part = ACT_PARTS[g.part],
      L = B.m.limbs || { arms: [], legs: [], U: 0 },
      joint = k => (L[part.j[0]][part.j[1]] || [])[k];
    let c, axis;
    if (part.j) {
      const p0 = joint(part.j[2]);
      if (!p0) return null;
      const p1 = part.to !== undefined ? joint(part.to) : null;
      c = frameWorld(F, planGrid(p1 ? mix3(p0, p1, part.k) : p0));
      if (p1) axis = unit3(sub3(frameWorld(F, planGrid(p1)), frameWorld(F, planGrid(p0))));
    } else {
      const p = [11.5 + part.at[0], 11 + part.at[1], part.at[2] + (L.U || 0)];
      c = frameWorld(F, planGrid(L.warp ? L.warp.body(p) : p));
    }
    // come at it from the side the toucher is on (or the part's own), and stop on its surface
    const mine = [me.x - right[0] * -side * 0.08, me.y - right[1] * -side * 0.08, (me.up || 0) + 0.58],
      out = part.from ? frameDir(F, planDir(part.from)) : unit3(sub3(mine, c)),
      at = touchSurface(F, add3(c, mul3(out, 0.16)), mul3(out, -1), 0.2) || c,
      n = mul3(out, -1),
      f = axis ? square3(cross3(n, axis), n, fw) : fw;
    return {
      at,
      n,
      f: axis && dot3(f, [0, 0, 1]) < -0.2 ? mul3(f, -1) : f,
      shape: q.shape || (part.grip ? "grip" : part.cup ? "cup" : "flat"),
      wrap: part.grip || 1.5,
    };
  }
  // a point: the palm rests on it, facing down, or (palm DIR) against it that way with the fingers up
  const p = placeOf(sc, g.p, t, () => {});
  return { at: [p.x, p.y, p.z ?? 0.45], n: g.n || [0, 0, -1], f: g.n ? [0, 0, 1] : fw, shape: q.shape || "flat", wrap: 1.5 };
}
// each hand's touch this moment: where the palm must be (easing from where it was, in an arc, coming onto the surface
// from outside), how it is shaped (open on the way, closing as it arrives) and what it reaches for; rows: the arms
// their pose gives, b and U their frame
function actGoals(sc, a, s, t, rows, b, U) {
  const out = [null, null];
  if (!s.hands) return out;
  ["L", "R"].forEach((h, i) => {
    const st = s.hands[h];
    if (!st) return;
    const side = i ? 1 : -1,
      now = st.now,
      k = now.d > 0 ? smooth01((t - now.t0) / now.d) : 1,
      N = handGoal(sc, s, side, now, t),
      // letting go: from where the hand was when it let go (it doesn't chase a body that is moving away: a shove)
      W = k < 1 && st.was ? handGoal(sc, s, side, st.was, N ? t : now.t0) : null;
    if (!N && !W) return;
    // free: where the pose has the hand, palm toward the body
    const F = rigFrame(b),
      row = rows[i * 2 + 1],
      free = {
        at: bodyPoint(b, U, row),
        n: frameDir(F, [-side, 0, 0]),
        f: frameDir(F, [0, 0.3, -1]),
        shape: "relaxed",
        wrap: 1.5,
      },
      A = W || free,
      B = N || free,
      on = N ? k : 1 - k, // how far onto its target the hand is
      g = N || W,
      lift = Math.sin(PI * k),
      at = add3(mix3(A.at, B.at, k), add3([0, 0, 0.022 * lift], mul3(g.n, -0.03 * lift))),
      closing = smooth01((on - 0.6) / 0.4);
    out[i] = {
      at,
      n: unit3(mix3(A.n, B.n, k)),
      f: unit3(mix3(A.f, B.f, k)),
      hand: {
        shape: on > 0.55 ? g.shape : g.shape === "grip" || g.shape === "cup" ? "flat" : on > 0.2 ? g.shape : "relaxed",
        wrap: g.wrap + (1 - closing) * 1.2,
      },
      reach: N && k < 1 ? N.at : null,
      on,
    };
  });
  return out;
}

// ===== rooms of the choir ship: narrow, very high, pale, cold light from far above and small warm lights at your feet. People lived here by ear =====
// Its one thing: the pipes (tailStop). Pull one out and it sounds for half a minute: nobody hears your steps through it, but they come to see who pulled it. In silence the whole ship hears you

// ---------- the pipes ----------
const TAIL_AIRS = { W: null, open: [], was: null };
const TAIL_NOTES = [98, 116.5, 130.8, 146.8, 174.6, 196];
// one breath of a pipe: two seconds and a half that swell and sink; it is called again before it ends
TAIL_NOTES.forEach((f, i) => {
  SFX["tailNote" + i] = k => {
    k.tone("sine", f, f * 0.998, 2.6, 0.26, 0, 0.7), k.tone("triangle", f * 2, f * 2, 2.5, 0.07, 0.05, 0.8, 900), k.tone("sine", f * 1.5, f * 1.497, 2.4, 0.035, 0.1, 0.9);
    k.nz(2.4, 700, 600, 0.05, "bandpass", 1.2, 0, 0.6);
  };
  if (typeof SFX_TUNED === "object" && SFX_TUNED.add) SFX_TUNED.add("tailNote" + i);
  if (typeof SFX_WET === "object") SFX_WET["tailNote" + i] = 0.9;
});
SFX.tailStopPull = k => (k.nz(0.12, 700, 260, 0.3), k.tone("triangle", 170, 90, 0.1, 0.25), k.nz(0.5, 300, 900, 0.12, "bandpass", 1, 0.1, 0.2));
// your steps are as loud as the ship lets them be: more in silence, next to nothing under a pipe
function tailMuffle(k) {
  const A = TAIL_AIRS;
  A.was ||= { ...NOISE };
  if (A.k === k) return;
  A.k = k;
  for (const n in A.was) NOISE[n] = A.was[n] * k;
  if (k === 1) A.was = null;
}
for (const e of ["leave", "fall", "deck"]) tailOn(e, () => TAIL_AIRS.was && tailMuffle(1));
Object.assign(TAIL.hulls.choir, {
  built(W) {
    Object.assign(TAIL_AIRS, { W, open: [] });
  },
  tick(dt, W) {
    const A = TAIL_AIRS;
    for (let i = A.open.length; i--; ) {
      const p = A.open[i];
      if ((p.left -= dt) <= 0) (A.open.splice(i, 1), (p.on = false), sfx("tailStopPull", p.at, 0.6));
      else if ((p.beat -= dt) <= 0) ((p.beat = 1.7), sfx("tailNote" + p.note, p.at, Math.min(1, 0.35 + p.left / 12)));
    }
    if (TAIL.run) tailMuffle(A.open.length ? 0.18 : 1.45);
  },
});
// a stop in the wall: a tall pipe with a wide mouth at the height of your chest, a brass pull beside it, a strip of cloth that flies while it sounds. Returns its stretch of wall
function tailStop(K, o = {}) {
  const s = tailMust(K, () => K.along(1.0, 0.65, o));
  if (!s) return null;
  const p = s.put, u = (s.a + s.b) / 2, C = TAILQ, top = K.h - 0.5 - 0.6 * K.rnd(), note = K.rnd.int(0, 5), k = 0.2; // prettier-ignore
  p(u - 0.38, 0, 0.05, u + 0.38, 0.5, 0.55, C.tin, TAILW), p(u - 0.42, 0.5, 0.05, u + 0.42, 0.56, 0.6, C.gold, TAILS);
  p(u - k, 0.56, 0.1, u + k, top, 0.4, tailDim(C.pipe, 0.85), { wear: 0.5, rim: 0.3 }), p(u - k * 0.6, 0.56, 0.06, u + k * 0.6, top - 0.004, 0.46, C.pipe, { wear: 0.4, rim: 0.7, solid: false });
  p(u - 0.15, 1.12, 0.46, u + 0.15, 1.34, 0.466, [0.03, 0.04, 0.08], { solid: false, rim: 0 }), p(u - 0.17, 1.34, 0.46, u + 0.17, 1.39, 0.5, C.gold, SOFT), p(u - 0.17, 1.08, 0.46, u + 0.17, 1.12, 0.52, C.gold, SOFT);
  for (const v of [2.1, 3.4]) if (v < top) p(u - 0.24, v, 0.05, u + 0.24, v + 0.07, 0.47, C.gold, TAILS);
  // the pull, and the strip of cloth in the mouth
  const at = tailAt(p, u + 0.3, 1.0, 0.45), out = TAIL_OUT[s.side], m = new Mover("stopPull", K.r, at), N = Math.abs(out[2]); // prettier-ignore
  p(u + 0.24, 0.56, 0.3, u + 0.36, 1.08, 0.42, C.tin, TAILS);
  N ? m.box(-0.02, -0.02, -0.1, 0.02, 0.02, 0.1, C.gold, SOFT) : m.box(-0.1, -0.02, -0.02, 0.1, 0.02, 0.02, C.gold, SOFT);
  const e = out.map(v => v * 0.1); m.box(e[0] - 0.05, -0.05, e[2] - 0.05, e[0] + 0.05, 0.05, e[2] + 0.05, C.bone, SOFT); // prettier-ignore
  K.mover(m);
  const rib = [0, 1, 2].map(i => { const q = new Mover("breath", K.r, tailAt(p, u - 0.08 + i * 0.08, 1.2, 0.5)); N ? q.box(-0.02, -0.003, out[2] > 0 ? 0 : -0.34, 0.02, 0.003, out[2] > 0 ? 0.34 : 0, C.cloth, TAILC) : q.box(out[0] > 0 ? 0 : -0.34, -0.003, -0.02, out[0] > 0 ? 0.34 : 0, 0.003, 0.02, C.cloth, TAILC); return K.mover(q); }); // prettier-ignore
  const face = p(u - 0.12, 1.4, 0.46, u + 0.12, 1.43, 0.48, [0.7, 0.88, 1], { glow: 0.3, solid: false }), lp = tailAt(p, u, 1.5, 0.85),
    lamp = K.light(K.r.lamp(...lp, { power: 5, reach: 5, c: [0.6, 0.82, 1], pure: true, cone: 178, face, fill: 0.5, shadow: false, on: 0.12 }), { own: true }), // prettier-ignore
    P = { at: tailAt(p, u, 1.2, 0.5), note, on: false, left: 0, beat: 0, pull: 0 };
  K.use({
    at: at.map((v, i) => v + out[i] * 0.1),
    near: 1.8,
    say: () => (P.on ? "Push it in" : "Pull the stop"),
    touch: () => ({ at: () => m.at.map((v, i) => v + out[i] * 0.15), n: out, form: "hook", hold: 0.35 }),
    go: () => {
      sfx("tailStopPull", P.at, 1);
      if (P.on) return void ((P.on = false), (P.left = 0.01));
      Object.assign(P, { on: true, left: 28, beat: 0 });
      TAIL_AIRS.open.includes(P) || TAIL_AIRS.open.push(P);
      tailLoud(P.at[0], P.at[2], 11), tailEmit("pipe", { at: P.at, room: K.room.id });
    },
  });
  let t = 0;
  K.tick(dt => {
    P.pull += ((P.on ? 0.14 : 0) - P.pull) * Math.min(1, dt * 9), (t += dt);
    for (const i of [0, 2]) m.at[i] = at[i] + out[i] * P.pull;
    lamp.on = 0.12 + (P.on ? 0.88 * Math.min(1, P.left / 4) : 0);
    // (out straight in the wind, or hanging)
    rib.forEach((q, i) => { const a = P.on ? 0.25 * Math.sin(t * 11 + i * 2) - 0.1 : -1.45; tailSpin(q, N ? 0 : 2, (N ? -out[2] : out[0]) * a); }); // prettier-ignore
  });
  return s;
}

// ---------- pieces ----------
// a lamp far up in the roof, narrow: a shaft of cold light with an edge. face: the slit it comes from
function tailShaft(K, x, z, o = {}) {
  const r = K.r, y = K.h - 0.12, c = o.c || [0.62, 0.8, 1]; // prettier-ignore
  r.box(x - 0.3, y - 0.08, z - 0.3, x + 0.3, K.h, z + 0.3, TAILQ.deep, TAILS);
  const face = r.box(x - 0.22, y - 0.1, z - 0.22, x + 0.22, y - 0.08, z + 0.22, c.map(v => 0.5 + v * 0.5), { glow: 0.6, solid: false });
  return K.light(r.lamp(x, y - 0.13, z, { reach: K.h + 4, pure: true, fill: 0.1, ...o, power: (o.power || 42) * 0.52, cone: (o.cone || 62) * 0.86, c, face }), o);
}
// little flames in tin cups on the floor, or on something at height y
function tailCups(K, x, z, n, o = {}) {
  const r = K.r, y = o.y || 0, faces = []; // prettier-ignore
  for (let i = 0; i < n; i++) {
    const a = x + (i ? (K.rnd() - 0.5) * 0.5 : 0), b = z + (i ? (K.rnd() - 0.5) * 0.4 : 0), h = 0.04 + 0.07 * K.rnd(); // prettier-ignore
    r.box(a - 0.035, y, b - 0.035, a + 0.035, y + 0.035, b + 0.035, TAILQ.tin, SOFT), r.box(a - 0.02, y + 0.02, b - 0.02, a + 0.02, y + h, b + 0.02, TAILQ.bone, SOFT);
    if (i < (o.lit ?? n)) faces.push(r.box(a - 0.008, y + h, b - 0.008, a + 0.008, y + h + 0.04, b + 0.008, [1, 0.72, 0.34], { glow: 0.6, solid: false }));
  }
  return K.light(r.lamp(x, y + 0.42, z, { power: o.power || 2.6, reach: o.reach || 4.4, c: [1, 0.55, 0.2], cone: 180, dir: [0, 0.2, 1], faces, fill: 0.7, shadow: false, fail: "dip", failing: 0.2 }), { own: true });
}
// a robe on a peg or a frame: shoulders, a long fall, a hood. It hides whoever stands behind it, and looks like somebody
function tailRobe(put, u, v, d, c, l = 1.45) {
  put(u - 0.21, v - l * 0.55, d, u + 0.21, v - 0.12, d + 0.2, c, TAILC), put(u - 0.17, v - 0.12, d + 0.02, u + 0.17, v, d + 0.18, tailDim(c, 1.15), TAILC);
  put(u - 0.26, v - l * 0.6, d + 0.02, u - 0.2, v - 0.14, d + 0.18, tailDim(c, 0.8), TAILC), put(u + 0.2, v - l * 0.6, d + 0.02, u + 0.26, v - 0.14, d + 0.18, tailDim(c, 0.8), TAILC);
  put(u - 0.25, v - l, d - 0.005, u + 0.25, v - l * 0.55, d + 0.22, tailDim(c, 0.9), TAILC), put(u - 0.09, v - 0.01, d + 0.06, u + 0.09, v + 0.12, d + 0.2, tailDim(c, 0.7), TAILC);
  put(u - 0.012, v - l + 0.05, d + 0.215, u + 0.012, v - 0.15, d + 0.222, TAILQ.gold, TAILC);
}

// ---------- the rooms ----------
// the porch: you took your boots off here. Rows of felt shoes, a bowl on a post, and the first stop in the wall
addTailRoom("c-porch", {
  hulls: ["choir"], role: "entry", slot: { w: [4, 8], d: [4.5, 9] }, w: [4.5, 5.5], d: [4.5, 7.5], h: 4.8, holds: ["aside", "kit", "log", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILQ; // prettier-ignore
    tailStop(K, { far: true });
    const s = K.along(2.6, 0.5); if (s) { const p = s.put; for (const v of [0.2, 0.52]) p(s.a, v, 0.15, s.b, v + 0.04, 0.5, C.bone, { wear: 0.8, solid: v < 0.3 }); for (const u of [s.a, s.b - 0.05]) p(u, 0, 0.15, u + 0.05, 0.56, 0.5, C.bone, TAILW); tailCut(s.a + 0.1, s.b - 0.1, 0.3, (a, b, i) => [0.24, 0.56].forEach(v => { if (rnd() < 0.3) return; const boots = rnd() < 0.3, c = boots ? [0.22, 0.17, 0.15] : tailDim(C.cloth, 0.8 + 0.6 * rnd()); for (const q of [0, 0.12]) (p(a + q, v, 0.2, a + q + 0.09, v + 0.07, 0.46, c, TAILC), boots && p(a + q, v + 0.07, 0.2, a + q + 0.09, v + 0.24, 0.31, c, TAILC)); })); } // prettier-ignore
    const b = K.spot(0.9, 0.9); if (b) { r.box(b.x - 0.12, 0, b.z - 0.12, b.x + 0.12, 0.8, b.z + 0.12, C.bone, TAILW), r.box(b.x - 0.22, 0, b.z - 0.22, b.x + 0.22, 0.12, b.z + 0.22, C.tin, TAILW), disc((...q) => r.box(q[0] + b.x, q[1], q[2] + b.z, q[3] + b.x, q[4], q[5] + b.z, q[6], q[7]), 0, 0, 0.32, 0.8, 0.96, C.tin, { solid: false }), disc((...q) => r.box(q[0] + b.x, q[1], q[2] + b.z, q[3] + b.x, q[4], q[5] + b.z, q[6], q[7]), 0, 0, 0.26, 0.955, 0.965, [0.06, 0.1, 0.18], { solid: false, wet: 1 }), tailShaft(K, b.x, b.z, { power: 46 }); } else tailShaft(K, K.x0 + K.w / 2, K.z0 + K.d / 2); // prettier-ignore
    for (let i = 0; i < 2; i++) { const q = K.along(1.3, 0.35); if (q) for (const u of [q.a + 0.35, q.b - 0.35]) (q.put(u - 0.02, 1.98, 0.02, u + 0.02, 2.02, 0.2, C.gold, SOFT), rnd() < 0.7 && tailRobe(q.put, u, 1.86, 0.08, tailDim(C.cloth, 0.7 + 0.5 * rnd()))); } // prettier-ignore
    const f = K.along(0.7, 0.6); if (f) tailCups(K, ...tailMid(f, 0.35), 5, { lit: 3 }); // prettier-ignore
  },
});
// the walk: so narrow two could not pass without touching; slits of cold light, a flame in every second bay
addTailRoom("c-walk", {
  hulls: ["choir"], role: "way", slot: { w: [1.5, 24], d: [1.5, 24] }, w: [8, 14], d: [2.5, 3], h: 4.6, most: 8, straight: true, holds: ["body", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILQ, long = K.w >= K.d, l = long ? K.w : K.d, a = long ? K.x0 : K.z0, mid = long ? (K.z0 + K.z1) / 2 : (K.x0 + K.x1) / 2, n = Math.max(2, Math.round(l / 4)); // prettier-ignore
    for (let i = 0; i < n; i++) { const u = a + ((i + 0.5) * l) / n; tailShaft(K, long ? u : mid, long ? mid : u, { power: i % 2 ? 26 : 38, cone: 56, shadow: i < 3, fail: rnd() < 0.3 ? "dip" : undefined, failing: 0.4 }); } // prettier-ignore
    if (rnd() < 0.6) tailStop(K);
    // niches: a shelf with a flame, a bench for one, a cloth hung to deaden the ring of the wall
    for (let i = 0; i < l / 2.6; i++) {
      const k = rnd(), s = K.along(k < 0.4 ? 0.7 : 1.1, k < 0.4 ? 0.45 : 0.5); if (!s) continue; const p = s.put, u = (s.a + s.b) / 2; // prettier-ignore
      if (k < 0.4) { p(u - 0.25, 0.46, 0.05, u + 0.25, 0.5, 0.4, C.bone, TAILS); const m = tailMid(s, 0.25); i < 4 && tailCups(K, m[0], m[1], 3, { y: 0.5, lit: 2 }); } // prettier-ignore
      else if (k < 0.7) p(u - 0.45, 0.46, 0.05, u + 0.45, 0.52, 0.42, C.bone, TAILS), p(u - 0.4, 0.1, 0.12, u - 0.3, 0.46, 0.36, C.tin, TAILW), p(u + 0.3, 0.1, 0.12, u + 0.4, 0.46, 0.36, C.tin, TAILW);
      else (p(u - 0.5, 3.2, 0.05, u + 0.5, 3.25, 0.22, C.gold, TAILS), tailCut(u - 0.46, u + 0.46, 0.18, (q, t, j) => p(q, 0.55 + 0.05 * hash(q * 5), 0.14 + 0.025 * (j % 2), t, 3.2, 0.17 + 0.025 * (j % 2), tailDim(C.cloth, j % 2 ? 1.2 : 0.9), TAILC)));
    }
    footDirt(r, ...(long ? [a + 0.5, mid, a + l - 0.5, mid] : [mid, a + 0.5, mid, a + l - 0.5]), 0, Math.round(l));
  },
});
// the nave: two rows of stalls that look at each other across the walk, folding seats, some up, some down
addTailRoom("c-nave", {
  hulls: ["choir"], role: "hall", slot: { w: [5, 9], d: [9, 18] }, w: [6, 7], d: [13, 16], h: [6, 6.6], most: 2, holds: ["person", "aside", "thing", "body", "log"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, C = TAILQ, ax = K.w >= K.d ? 0 : 1, [a, b] = ax ? [K.z0, K.z1] : [K.x0, K.x1], [p0, p1] = ax ? [K.x0, K.x1] : [K.z0, K.z1], variant = rnd.int(0, 2); // prettier-ignore
    // the stalls: a step, backs as high as a head, arms between them. In pieces, so that doors stay free
    const D = 1.25;
    for (let u = a + 0.75; u + 2.3 < b - 0.5; u += variant === 1 ? 3.6 : 2.6)
      for (const q of [-1, 1]) {
        const back = variant === 2 ? (p0 + p1) / 2 + q * 2.15 : q < 0 ? p0 + 0.2 : p1 - 0.2, B = (u0, v0, d0, u1, v1, d1, c, o = TAILW) => { const e = back - q * d0, f = back - q * d1; return ax ? r.box(e, v0, u + u0, f, v1, u + u1, c, o) : r.box(u + u0, v0, e, u + u1, v1, f, c, o); }; // prettier-ignore
        const lo = Math.min(back, back - q * D), hi = Math.max(back, back - q * D); // prettier-ignore
        if (!tailFree(K, ...(ax ? [lo, u, hi, u + 2.3] : [u, lo, u + 2.3, hi]))) continue;
        B(0, 0, 0, 2.3, 0.18, D, C.deep), B(0, 0.18, 0, 2.3, 1.75, 0.1, C.bone, { wear: 0.8 }), B(-0.02, 1.75, -0.02, 2.32, 1.83, 0.2, C.gold, TAILS);
        for (let i = 0; i < 4; i++) {
          B(i * 0.75, 0.18, 0.1, i * 0.75 + 0.06, 1.15, 0.58, C.bone, { wear: 0.8 }), B(i * 0.75 - 0.02, 1.15, 0.08, i * 0.75 + 0.08, 1.2, 0.62, C.gold, TAILS);
          if (i === 3) continue;
          const down = rnd() < 0.55; // (a seat folded up is one that was left properly)
          down ? B(i * 0.75 + 0.07, 0.6, 0.1, i * 0.75 + 0.74, 0.65, 0.55, C.tin) : B(i * 0.75 + 0.07, 0.6, 0.1, i * 0.75 + 0.74, 1.05, 0.16, C.tin, TAILS);
          if (rnd() < 0.16) B(i * 0.75 + 0.15, 0.65, 0.15, i * 0.75 + 0.62, 0.72, 0.45, C.cloth, TAILC);
        }
        B(0, 0.18, D - 0.07, 2.3, 0.95, D, C.bone, { wear: 0.8 }), B(-0.03, 0.95, D - 0.2, 2.33, 1.0, D + 0.03, C.tin, TAILS);
      }
    yield;
    tailStop(K, { far: true }), tailStop(K);
    // at one end the desk of who led them: a stand, a step, a lamp of their own
    const s = K.spot(1.3, 1.3, { mid: true }); if (s) { r.box(s.x - 0.6, 0, s.z - 0.6, s.x + 0.6, 0.16, s.z + 0.6, C.deep, { wear: 0.8 }), r.box(s.x - 0.05, 0.16, s.z - 0.05, s.x + 0.05, 1.15, s.z + 0.05, C.gold, TAILW), r.box(s.x - 0.32, 1.15, s.z - 0.24, s.x + 0.32, 1.19, s.z + 0.24, C.bone, { solid: false, turn: [0.35, 0, 0] }), tailCups(K, s.x + 0.45, s.z + 0.45, 4, { y: 0.16 }); } // prettier-ignore
    yield;
    const n = 4; for (let i = 0; i < n; i++) { const u = lerp(a, b, (i + 0.5) / n), m = (p0 + p1) / 2; tailShaft(K, ax ? m : u, ax ? u : m, { power: [80, 34, 60, 26][(i + variant) % 4], cone: 58, reach: 11, shadow: i < 3 }); } // prettier-ignore
    for (let i = 0; i < 3; i++) { const f = K.along(0.6, 0.6); if (f) tailCups(K, ...tailMid(f, 0.4), 4, { lit: 2 }); } // prettier-ignore
  },
});
// where the pipes stand: a wood of them, thick as men, up into the dark. You lose sight of each other in here
addTailRoom("c-pipes", {
  hulls: ["choir"], role: "heart", slot: { w: [6.5, 11], d: [7, 13] }, w: [7.5, 9], d: [8, 10], h: 6.4, holds: ["body", "person", "thing", "cut"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, C = TAILQ; // prettier-ignore
    tailStop(K);
    let n = 0;
    for (let i = 0; i < 46 && n < 19; i++) {
      const k = rnd.pick([0.16, 0.22, 0.3, 0.38]), s = K.spot(k * 2 + 0.24, k * 2 + 0.24); if (!s) continue; const { x, z } = s, top = rnd() < 0.25 ? 2.2 + 2 * rnd() : K.h - 0.35, c = rnd() < 0.2 ? C.tin : C.pipe; // prettier-ignore
      r.box(x - k - 0.08, 0, z - k - 0.08, x + k + 0.08, 0.26, z + k + 0.08, C.deep, { wear: 0.8 });
      r.box(x - k, 0.26, z - k * 0.55, x + k, top, z + k * 0.55, tailDim(c, 0.9), { wear: 0.5, rim: 0.4 }), r.box(x - k * 0.55, 0.26, z - k, x + k * 0.55, top - 0.002, z + k, c, { wear: 0.5, rim: 0.4 }), r.box(x - k * 0.81, 0.26, z - k * 0.81, x + k * 0.81, top - 0.004, z + k * 0.81, tailDim(c, 0.95), { wear: 0.5, rim: 0 });
      const v = 0.75 + 0.5 * rnd(), q = rnd() < 0.5; q ? r.box(x - k * 0.45, v, z + k, x + k * 0.45, v + k * 0.7, z + k + 0.006, [0.03, 0.04, 0.08], { solid: false, rim: 0 }) : r.box(x + k, v, z - k * 0.45, x + k + 0.006, v + k * 0.7, z + k * 0.45, [0.03, 0.04, 0.08], { solid: false, rim: 0 }); // prettier-ignore
      r.box(x - k - 0.02, v + 0.5 + k, z - k - 0.02, x + k + 0.02, v + 0.56 + k, z + k + 0.02, C.gold, TAILS);
      n++;
      if (n % 5 === 0) yield;
    }
    // one that came down, leaning on the wall
    const f = K.along(3.2, 0.9); if (f) { const m = tailMid(f, 0.45), ns = f.side === "N" || f.side === "S", o = { wear: 0.8, rim: 0.4 }; for (const [a, b] of [[0.3, 0.17], [0.17, 0.3]]) ns ? r.box(f.a + 0.1, 0.3 - a, m[1] - b, f.b - 0.1, 0.3 + a, m[1] + b, C.tin, o) : r.box(m[0] - b, 0.3 - a, f.a + 0.1, m[0] + b, 0.3 + a, f.b - 0.1, C.tin, o); } // prettier-ignore
    for (const [a, b, k] of [[0.3, 0.3, 80], [0.72, 0.66, 60], [0.35, 0.8, 32]]) tailShaft(K, lerp(K.x0, K.x1, a), lerp(K.z0, K.z1, b), { power: k, cone: 64, reach: 11 });
    const p = K.spot(0.7, 0.7); if (p) tailCups(K, p.x, p.z, 5, { power: 4.5, reach: 6 }); // prettier-ignore
  },
});
// the lungs: three great bellows of hide and board. While a pipe sounds they rise and fall by themselves
addTailRoom("c-lungs", {
  hulls: ["choir"], role: "side", slot: { w: [3, 9.5], d: [3, 9.5] }, most: 3, w: [5, 6.5], d: [5.5, 7], h: 4.8, holds: ["thing", "kit", "body"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILQ, HIDE = [0.34, 0.23, 0.17]; // prettier-ignore
    for (let i = 0; i < 3; i++) {
      const s = i ? K.spot(1.1, 1.7) : tailMust(K, () => K.spot(1.1, 1.7)); if (!s) continue; const { x, z } = s; // prettier-ignore
      r.box(x - 0.5, 0, z - 0.8, x + 0.5, 0.42, z + 0.8, C.deep, { wear: 0.8 });
      const parts = Array.from({ length: 6 }, (_, j) => { const m = new Mover("lung", r, [x, 0.42, z]), w = j === 5 ? 0.52 : j % 2 ? 0.4 : 0.48; m.box(-w, 0, j === 5 ? -0.82 : -w - 0.28, w, j === 5 ? 0.07 : 0.14, j === 5 ? 0.82 : w + 0.28, j === 5 ? C.bone : tailDim(HIDE, j % 2 ? 0.7 : 1.1), j === 5 ? TAILS : { kind: "cloth", solid: j < 3, wear: 1 }); return K.mover(m); }); // prettier-ignore
      for (const q of [-1, 1]) r.box(x + q * 0.56 - 0.04, 0, z - 0.05, x + q * 0.56 + 0.04, 2.3, z + 0.05, C.bone, TAILW);
      r.box(x - 0.62, 2.3, z - 0.07, x + 0.62, 2.4, z + 0.07, C.gold, TAILS), pipe(r, [x, 2.4, z], [x, K.h - 0.1, z], 0.13, C.pipe);
      let t = rnd() * 6, k = 0.2; // prettier-ignore
      const set = () => parts.forEach((m, j) => (m.at[1] = 0.42 + (j / 5) * (0.55 + 0.85 * k) * 0.9));
      K.tick(dt => { const on = TAIL_AIRS.open.length; if (!on && k < 0.06) return; t += dt * 1.5; const want = on ? 0.5 + 0.5 * Math.sin(t + i * 2.1) : 0.05; k += (want - k) * Math.min(1, dt * 2), set(); }); // prettier-ignore
      set();
    }
    tailStop(K);
    const b = K.along(1.7, 0.75); if (b) { modelAt(r, "bench", ...((m) => [m[0], 0, m[1]])(tailMid(b, 0.07)), b.side, { w: 1.6 }); const [x, z] = tailMid(b, 0.4); r.box(x - 0.45, 0.74, z - 0.2, x + 0.3, 0.8, z + 0.2, HIDE, TAILC), tailCups(K, x + 0.5, z, 2, { y: 0.74 }); } // prettier-ignore
    const g = K.along(1.6, 0.5); if (g) for (let i = 0; i < 3; i++) (g.put(g.a + 0.1 + i * 0.5, 0, 0.18, g.a + 0.5 + i * 0.5, 0.35 + 0.3 * rnd(), 0.48, i % 2 ? HIDE : C.tin, TAILW), g.put(g.a + 0.08 + i * 0.5, 1.5, 0.02, g.a + 0.5 + i * 0.5, 1.56, 0.1, C.gold, TAILS), g.put(g.a + 0.15 + i * 0.5, 0.95, 0.04, g.a + 0.43 + i * 0.5, 1.5, 0.1, tailDim(HIDE, 0.7 + 0.5 * rnd()), TAILC)); // prettier-ignore
    tailShaft(K, K.x0 + K.w * 0.5, K.z0 + K.d * 0.5, { power: 50, cone: 80, reach: 9 });
  },
});
// the row of cells: thin walls, a pallet in each, a hole in the wall at head height so that the note went through
addTailRoom("c-cells", {
  hulls: ["choir"], role: "rest", slot: { w: [4, 12], d: [4, 12] }, most: 2, w: [5, 6], d: [8, 10.5], h: 4.6, holds: ["person", "body", "log", "aside"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILQ, ax = K.w >= K.d ? 0 : 1, sides = ax ? ["W", "E"] : ["N", "S"], [a, b] = ax ? [K.z0, K.z1] : [K.x0, K.x1]; // prettier-ignore
    let n = 0;
    for (const side of rnd.mix(sides)) for (let u = a + 0.2; u + 2.05 <= b - 0.15; u += 2.05) {
      const l = K.wall[side].line, out = side === "N" || side === "W" ? 1 : -1, lo = Math.min(l, l + out * 1.55), hi = Math.max(l, l + out * 1.55); // prettier-ignore
      if (n > 6 || !tailFree(K, ...(ax ? [lo, u, hi, u + 2.05] : [u, lo, u + 2.05, hi]))) continue;
      const p = K.wall[side], c = rnd.pick([CLOTHS.grey, CLOTHS.night, CLOTHS.sand]); n++; // prettier-ignore
      for (const q of [u, u + 1.99]) (p(q, 0, 0.16, q + 0.06, 1.12, 1.5, C.bone, { wear: 0.7 }), p(q, 1.12, 0.16, q + 0.06, 1.4, 0.55, C.bone, { wear: 0.7 }), p(q, 1.12, 0.85, q + 0.06, 1.4, 1.5, C.bone, { wear: 0.7 }), p(q, 1.4, 0.16, q + 0.06, 2.4, 1.5, C.bone, { wear: 0.7 }), p(q - 0.02, 2.4, 0.05, q + 0.08, 2.46, 1.54, C.gold, TAILS));
      tailCot((x0, y0, d0, x1, y1, d1, col, o) => p(x0, y0, d0 + 0.14, x1, y1, d1 + 0.14, col, o), u + 0.1, { l: 1.8, c, frame: C.tin, made: rnd() < 0.4, bare: rnd() < 0.25 });
      const cur = rnd(); if (cur > 0.45) tailCut(u + 0.08, u + 0.08 + 1.9 * (cur > 0.8 ? 1 : 0.35), 0.14, (s, t, j) => p(s, 0.12, 1.44 + 0.02 * (j % 2), t, 2.3, 1.47 + 0.02 * (j % 2), tailDim(C.cloth, j % 2 ? 1.3 : 0.95), TAILC)); // prettier-ignore
      p(u + 0.06, 2.3, 1.44, u + 1.99, 2.34, 1.48, C.gold, TAILS);
      if (rnd() < 0.5) { const [x, , z] = tailAt(p, u + 1.6, 0, 1.15); n < 5 && tailCups(K, x, z, 2, { power: 2.2 }); } // prettier-ignore
    }
    for (let i = 0; i < 2; i++) { const u = lerp(a, b, 0.25 + i * 0.5), m = ax ? (K.x0 + K.x1) / 2 : (K.z0 + K.z1) / 2; tailShaft(K, ax ? m : u, ax ? u : m, { power: i ? 28 : 44, cone: 66, reach: 9 }); } // prettier-ignore
    rnd() < 0.6 && tailStop(K);
  },
});
// where the robes hang: frames of them in rows. From the door it is a room full of people with their backs to you
addTailRoom("c-robes", {
  hulls: ["choir"], role: "side", slot: { w: [3, 9.5], d: [3, 9.5] }, most: 3, w: [5, 6.5], d: [5.5, 7], h: 4.6, holds: ["body", "thing", "person", "aside"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILQ, ax = rnd() < 0.5; // prettier-ignore
    for (let i = 0; i < 5; i++) {
      const l = rnd.pick([1.7, 2.3]), s = (i ? x => x() : x => tailMust(K, x))(() => (ax ? K.spot(l, 0.62) : K.spot(0.62, l))); if (!s) continue; // prettier-ignore
      const p = wallFace(r, ax ? "N" : "W", ax ? s.z - 0.14 : s.x - 0.14), m = ax ? s.x : s.z, face = rnd() < 0.5 ? 0 : 0.03; // prettier-ignore
      for (const q of [-l / 2, l / 2 - 0.06]) p(m + q, 0, 0.1, m + q + 0.06, 1.9, 0.18, C.gold, TAILW), p(m + q - 0.02, 0, -0.12, m + q + 0.08, 0.06, 0.4, C.gold, TAILW);
      p(m - l / 2, 1.9, 0.11, m + l / 2, 1.95, 0.17, C.gold, TAILS);
      tailCut(m - l / 2 + 0.1, m + l / 2 - 0.1, 0.54, (a, b) => rnd() < 0.82 && (p((a + b) / 2 - 0.01, 1.78, 0.13, (a + b) / 2 + 0.01, 1.91, 0.15, WORN, SOFT), tailRobe(p, (a + b) / 2, 1.72 + 0.05 * rnd(), 0.03 + face, tailDim(rnd() < 0.12 ? C.gold : C.cloth, 0.75 + 0.6 * rnd()), 1.4 + 0.2 * rnd())));
    }
    const t = K.along(1.8, 0.6); if (t) { const p = t.put; p(t.a, 0, 0.16, t.b, 0.5, 0.58, C.tin, TAILW), p(t.a - 0.03, 0.5, 0.14, t.b + 0.03, 0.55, 0.62, C.bone, TAILS); for (let i = 0; i < 3; i++) p(t.a + 0.12 + i * 0.56, 0.55, 0.2, t.a + 0.55 + i * 0.56, 0.62 + 0.1 * rnd(), 0.52, tailDim(C.cloth, 0.8 + 0.5 * rnd()), TAILC); } // prettier-ignore
    tailShaft(K, K.x0 + K.w * 0.5, K.z0 + K.d * 0.45, { power: 60, cone: 74, reach: 9 });
    const f = K.along(0.6, 0.6); if (f) tailCups(K, ...tailMid(f, 0.4), 3); // prettier-ignore
    rnd() < 0.4 && tailStop(K);
  },
});
// the shelves of what they sang: thin tin leaves with holes in them, hung edge to edge up to the roof; a ladder on a rail
addTailRoom("c-leaves", {
  hulls: ["choir"], role: "side", slot: { w: [3, 9.5], d: [3, 9.5] }, most: 3, w: [4.5, 6], d: [5.5, 7], h: 5, holds: ["log", "thing", "aside", "kit"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILQ; // prettier-ignore
    for (let i = 0; i < 3; i++) {
      const s = (i ? x => x() : x => tailMust(K, x))(() => K.along(rnd.pick([1.9, 2.4]), 0.75)); if (!s) continue; const p = s.put; // prettier-ignore
      for (const u of [s.a, s.b - 0.07]) p(u, 0, 0.16, u + 0.07, 4, 0.62, C.bone, { wear: 0.7 });
      for (const v of [0.12, 0.92, 1.72, 2.52, 3.32]) (p(s.a + 0.07, v - 0.04, 0.16, s.b - 0.07, v, 0.6, C.bone, { wear: 0.7, solid: v < 2 }), tailCut(s.a + 0.12, s.b - 0.12, 0.052, (a, b) => { const k = rnd(); k > 0.14 && p(a + 0.008, v, 0.2, a + 0.022, v + 0.52 + 0.16 * k, 0.52 + 0.06 * hash(a * 9), k > 0.9 ? C.gold : tailDim(C.tin, 0.7 + 0.6 * k), { solid: false, wear: 0.8, rim: 0.4 }); }));
      if (!i) { p(s.a, 3.98, 0.6, s.b, 4.02, 0.66, C.gold, TAILS); const u = s.a + 0.5 + rnd() * 0.8; for (const q of [0, 0.38]) p(u + q, 0, 0.7, u + q + 0.04, 4.05, 0.74, C.gold, TAILS); for (let v = 0.25; v < 3.95; v += 0.3) p(u + 0.04, v, 0.705, u + 0.38, v + 0.03, 0.735, C.gold, TAILS); } // prettier-ignore
    }
    // the table where they were cut: a leaf in the frame, its holes, the small bright bits on the floor
    const t = K.spot(1.9, 1.1); if (t) { tailTable(r, t.x, t.z, 1.6, 0.8, 0.9, C.bone); r.box(t.x - 0.5, 0.9, t.z - 0.25, t.x + 0.4, 0.91, t.z + 0.25, C.tin, SOFT); for (let i = 0; i < 34; i++) { const a = t.x - 0.46 + (i % 17) * 0.05, b = t.z - 0.2 + rnd.int(0, 8) * 0.048; r.box(a, 0.91, b, a + 0.025, 0.9125, b + 0.025, [0.05, 0.06, 0.1], { solid: false, rim: 0 }); } tailLitter(r, t.x, t.z, 0.9, 16, rnd, [C.tin, C.pipe]), tailCups(K, t.x + 0.62, t.z, 2, { y: 0.9, power: 4 }), tailShaft(K, t.x, t.z, { power: 44, cone: 60 }); } else tailShaft(K, K.x0 + K.w / 2, K.z0 + K.d / 2, { power: 44, cone: 70 }); // prettier-ignore
    rnd() < 0.4 && tailStop(K);
  },
});
// the bowl: nine seats in a ring, all the same, and in the middle a bowl of tin tags. One shaft of light, on the bowl
addTailRoom("c-bowl", {
  hulls: ["choir"], role: "set", slot: { w: [5.5, 14], d: [5.5, 14] }, w: [7, 8.5], d: [7, 8.5], h: 6, holds: ["log", "thing", "aside", "cut"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILQ, s = tailMust(K, () => K.spot(4.4, 4.4, { mid: true })) || K.spot(1.6, 1.6, { mid: true }); // prettier-ignore
    if (s) {
      const { x, z } = s, full = (s.x1 ?? x + 2.2) - (s.x0 ?? x - 2.2) > 3; // prettier-ignore
      r.box(x - 0.55, 0, z - 0.55, x + 0.55, 0.14, z + 0.55, C.deep, { wear: 0.8 }), r.box(x - 0.2, 0.14, z - 0.2, x + 0.2, 0.85, z + 0.2, C.bone, { wear: 0.8 });
      const at = (...q) => r.box(q[0] + x, q[1], q[2] + z, q[3] + x, q[4], q[5] + z, q[6], q[7]);
      disc(at, 0, 0, 0.46, 0.85, 1.02, C.gold, { solid: true }), disc(at, 0, 0, 0.39, 1.02, 1.026, [0.05, 0.06, 0.1], { solid: false });
      const left = rnd.int(4, 14); for (let i = 0; i < left; i++) { const a = rnd() * 6.28, k = rnd() * 0.3; r.box(x + Math.cos(a) * k - 0.03, 1.026 + i * 0.001, z + Math.sin(a) * k - 0.018, x + Math.cos(a) * k + 0.03, 1.032 + i * 0.001, z + Math.sin(a) * k + 0.018, C.pipe, { solid: false, turn: [0, a * 2, 0] }); } // prettier-ignore
      const gone = rnd.int(0, 8);
      if (full) for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.2832 + 0.2, sx = x + Math.cos(a) * 1.8, sz = z + Math.sin(a) * 1.8; if (i === gone) { tailFallen(r, "stool", sx, sz, a + 2); continue; } const q = { solid: false, turn: [0, -a, 0], pivot: [sx, 0, sz], wear: 0.8 }; r.box(sx - 0.17, 0, sz - 0.17, sx + 0.17, 0.42, sz + 0.17, C.tin, { ...q, solid: true }), r.box(sx - 0.2, 0.42, sz - 0.24, sx + 0.2, 0.46, sz + 0.24, C.bone, q), r.box(sx + 0.17, 0.46, sz - 0.24, sx + 0.22, 1.2, sz + 0.24, C.bone, q), digits((u, v, d, e, f, g, c, o) => r.box(sx + 0.17 - g, v, sz + u, sx + 0.17 - d, f, sz + e, c, { ...o, turn: [0, -a, 0], pivot: [sx, 0, sz] }), i + 1, 0, 0.92, 0, 0.14, C.deep, 1); } // prettier-ignore
      tailShaft(K, x, z, { power: 110, cone: 40, reach: 10 });
    }
    tailStop(K);
    for (let i = 0; i < 4; i++) { const f = K.along(0.6, 0.6); if (f) tailCups(K, ...tailMid(f, 0.4), 4, { lit: 3, power: 3.4, reach: 5.5 }); } // prettier-ignore
  },
});
// where they lay down: pallets in one row, in order, each with a cloth folded back, and a number. The last ones were never used
addTailRoom("c-rest", {
  hulls: ["choir"], role: "goal", slot: { w: [5.5, 10], d: [7.5, 15] }, w: [6.5, 8], d: [10, 13], h: 6, holds: ["person", "body", "log", "thing"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, C = TAILQ, ax = K.w >= K.d ? 0 : 1, sides = ax ? ["W", "E"] : ["N", "S"], [a, b] = ax ? [K.z0, K.z1] : [K.x0, K.x1], used = rnd.int(4, 8); // prettier-ignore
    let n = 0;
    for (const side of sides) for (let u = a + 0.6; u + 1 <= b - 0.4; u += 1.35) {
      const p = K.wall[side], l = p.line, out = side === "N" || side === "W" ? 1 : -1, lo = Math.min(l, l + out * 2.3), hi = Math.max(l, l + out * 2.3); // prettier-ignore
      if (n > 11 || !tailFree(K, ...(ax ? [lo, u, hi, u + 0.95] : [u, lo, u + 0.95, hi]))) continue;
      n++;
      p(u, 0, 0.2, u + 0.95, 0.32, 2.25, C.deep, { wear: 0.8 }), p(u + 0.03, 0.32, 0.23, u + 0.92, 0.42, 2.22, [0.5, 0.5, 0.52], TAILC), p(u + 0.15, 0.42, 0.28, u + 0.8, 0.5, 0.62, C.bone, TAILC);
      p(u - 0.02, 0, 0.16, u + 0.97, 1.05, 0.22, C.bone, { wear: 0.8 }), digits(p, n, u + 0.475, 0.72, 0.22, 0.22, C.deep, p.dir);
      if (n <= used) (p(u + 0.02, 0.42, 0.85, u + 0.93, 0.47, 2.24, C.cloth, TAILC), p(u + 0.02, 0.47, 0.85, u + 0.93, 0.52, 1.15, tailDim(C.cloth, 1.4), TAILC), p(u + 0.02, 0.1, 2.24, u + 0.93, 0.47, 2.262, C.cloth, TAILC), p(u + 0.4, 0.47, 1.4, u + 0.55, 0.475, 1.6, C.gold, SOFT));
      else p(u + 0.2, 0.42, 1.6, u + 0.75, 0.54, 2.0, C.cloth, TAILC); // (still folded)
      if (n <= used && n % 3 === 1) { const [x, , z] = tailAt(p, u + 1.12, 0, 2.1); tailCups(K, x, z, 2, { power: 2.6, reach: 4.6 }); } // prettier-ignore
      if (n % 4 === 0) yield;
    }
    tailStop(K, { far: true });
    for (let i = 0; i < 3; i++) { const u = lerp(a, b, (i + 0.5) / 3), m = ax ? (K.x0 + K.x1) / 2 : (K.z0 + K.z1) / 2; tailShaft(K, ax ? m : u, ax ? u : m, { power: [70, 40, 26][i], cone: 66, reach: 11 }); } // prettier-ignore
  },
});
// the long table: they ate on one side only, all facing the same wall, so that nobody had to talk
addTailRoom("c-table", {
  hulls: ["choir"], role: "rest", slot: { w: [4, 12], d: [4, 12] }, most: 2, w: [4.5, 5.5], d: [8, 11], h: 5, holds: ["aside", "log", "thing", "person"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILQ, ax = K.w >= K.d ? 0 : 1, L = (ax ? K.d : K.w) * 0.52, s = tailMust(K, () => (ax ? K.spot(1.5, L) : K.spot(L, 1.5))); // prettier-ignore
    if (s) {
      const q = rnd() < 0.5 ? 1 : -1, B = (u0, v0, d0, u1, v1, d1, c, o = { wear: 0.8 }) => (ax ? r.box(s.x + d0 * q, v0, s.z + u0, s.x + d1 * q, v1, s.z + u1, c, o) : r.box(s.x + u0, v0, s.z + d0 * q, s.x + u1, v1, s.z + d1 * q, c, o)); // prettier-ignore
      B(-L / 2, 0.72, -0.6, L / 2, 0.78, -0.05, C.bone), B(-L / 2 + 0.1, 0, -0.42, L / 2 - 0.1, 0.72, -0.32, C.tin), B(-L / 2, 0.44, 0.25, L / 2, 0.49, 0.6, C.bone), tailCut(-L / 2 + 0.2, L / 2 - 0.2, 1.3, p => B(p, 0, 0.3, p + 0.08, 0.44, 0.55, C.tin));
      tailCut(-L / 2 + 0.1, L / 2 - 0.1, 0.62, p => { const k = rnd(), at = (u, d) => (ax ? [s.x + d * q, s.z + u] : [s.x + u, s.z + d * q]), [x, z] = at(p + 0.3, -0.26); if (k < 0.2) return; disc((...e) => r.box(e[0] + x, e[1], e[2] + z, e[3] + x, e[4], e[5] + z, e[6], e[7]), 0, 0, 0.11, 0.78, 0.82, C.tin, { solid: false }); const [mx, mz] = at(p + 0.3, -0.48); k < 0.5 && modelAt(r, "cup", mx, 0.78, mz, "N", { solid: false, scale: 0.7 }); }); // prettier-ignore
      for (let i = 0; i < 2; i++) { const u = lerp(-L / 2, L / 2, 0.25 + i * 0.5), [x, z] = ax ? [s.x - 0.12 * q, s.z + u] : [s.x + u, s.z - 0.12 * q]; tailCups(K, x, z, 1, { y: 0.78, power: 3 }); } // prettier-ignore
      tailShaft(K, s.x, s.z, { power: 56, cone: 60 });
    }
    const c = K.along(1.9, 0.65); if (c) { const p = c.put; p(c.a, 0, 0.16, c.b, 0.9, 0.6, C.tin, TAILW), p(c.a - 0.03, 0.9, 0.14, c.b + 0.03, 0.95, 0.63, C.bone, TAILS); for (let i = 0; i < 4; i++) p(c.a + 0.15 + i * 0.42, 0.95, 0.22, c.a + 0.45 + i * 0.42, 1.08 + 0.2 * rnd(), 0.5, [C.gold, C.tin, C.cloth, C.pipe][i], TAILS); } // prettier-ignore
    rnd() < 0.5 && tailStop(K), tailShaft(K, K.x0 + K.w * 0.5, K.z0 + K.d * 0.12, { power: 22, cone: 60, shadow: false });
  },
});

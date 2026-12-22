// ===== the raiders' ship comes apart: the big blows, one kind of thing for each step (18zg says how far she is) =====
// AMBUSH_DATA.breaking.steps says from which step on a blow may come (`blows`), breaking.blows what it is. Each waits until the place lies in your
// picture (breakSees), or comes on its own after `wait` seconds, and comes once. None of them cuts you or stands in the way: they happen over your head
// or beside the ways through. What stays of them (a beam that hangs, a pipe that burns on) is kept in a save with WRECK.blows.
const breakBlow = k => breakD().blows[k];
// can you see this spot now (x, y, height over the lowest floor): in the picture, no more than `far` cells off, nothing before it
function breakSees(p, far = 40) {
  const q = flameProj(p);
  if (!q || q[2] > far || q[0] < W * 0.12 || q[0] > W * 0.88 || q[1] < H * 0.06 || q[1] > H * 0.94) return false;
  return ZBUF[(q[1] | 0) * W + (q[0] | 0)] < 1.12 / q[2];
}
// is it time for `k`, whose place is `at`: you see it, or it has waited long enough
function breakDue(k, at, wait, dt) {
  const w = (WRECK.wait[k] = (WRECK.wait[k] || 0) + dt);
  return w > wait || (w > 0.4 && at.some(p => breakSees(p)));
}
// sparks thrown out of a spot, a few pieces with them, and the dust; height over the lowest floor
function breakSparks(x, y, z, n, dir = [0, 0, -0.3]) {
  const h = z - fhAt(x, y);
  fxBurst("spark", x, y, h, n, 3.4, 1.1, { dir, spread: 1.1 });
  fxBurst("ember", x, y, h, n >> 1, 1.6, 2, { dir, spread: 1 });
  fxBurst("dustfall", x, y, h, n >> 3, 0.9, 2, { dir, spread: 0.9 });
}
// ---- the hall's lamps die, bay by bay, toward you ----
// is this bay out as the dark runs through the hall: from the far end up to you, and most of them come back
function blowDark(bay) {
  const t = WRECK.blows.lamps;
  if (t === undefined || t === true) return false;
  const D = breakBlow("lamps"),
    n = Math.abs(bay * 8 + 12 - D.to) / 8,
    off = D.lead - n * D.each; // (the furthest go first)
  return t > Math.max(0, off) && t < D.lead + D.hold + n * D.each;
}
// a number between 0 and 1 for a fire that burns: it jumps
const blowFlare = s => 0.72 + 0.28 * hsh(Math.floor(TIME * 9), s, 71);
// what each kind does: `at` the places to see, `time` how long, `start`, `move(D, t, dt, k)` every frame of it, `stay(D, dt, k)` ever after
const BLOWS = {
  lamps: {
    at: () => [P.x > 40 ? [68, 30, 5] : [52, 30, 5], [60, 24, 6]],
    time: D => D.lead + D.hold + 9 * D.each,
    start: D => ((D.to = P.x), (D.out = "")),
    move(D) {
      const out = [0, 1, 2, 3, 4, 5, 6, 7].filter(blowDark);
      if (out.join() === D.out) return;
      const was = D.out.split(",");
      D.out = out.join();
      breakBulbs();
      for (const b of out) {
        if (was.includes("" + b)) continue;
        const x = b * 8 + 12;
        sfx("clank", 1, { pos: [x, 24] });
        P.shake = Math.max(P.shake, 0.08);
        for (const l of LAMPS) if (l.fl === "nave" && lampSeed(l) === b) breakSparks(l.x, l.y, (l.z || 1) + fhAt(l.x, l.y), 9);
      }
    },
    stay() {},
  },
  // a pipe in the terrace's face bursts and burns: a jet across the floor, then a small flame that stays
  jet: {
    at: D => [[D.at[0], D.at[1] + 0.6, D.at[2]]],
    time: D => D.time,
    start(D) {
      crossThud(1);
      sfx("shipblast", 1, { pos: D.at });
      breakSparks(D.at[0], D.at[1] + 0.3, D.at[2], 40, D.to);
    },
    move: (D, t, dt) => blowJet(D, Math.min(1, t * 5) * clamp((D.time - t) / 0.8, 0.3, 1), dt),
    stay: (D, dt) => blowJet(D, 0.3 + 0.12 * Math.sin(TIME * 1.3), dt),
  },
  // a beam of the vault tears off at one end, swings down across the hall and slams into the far side; it hangs there after, and creaks
  swing: {
    at: D => [0.6, 0.85].map(k => [D.at[0], D.at[1], D.at[2] - D.len * k]), // (where it will come through)
    time: () => 14,
    start(D) {
      D.v = 0;
      sfx("groan", 1);
      breakSparks(D.at[0], D.at[1] + D.way * D.len * 0.9, D.at[2] + 0.6, 30);
    },
    move(D, t, dt, k) {
      let a = YARD.pose[k] * D.way;
      D.v -= ((6.7 / D.len) * Math.sin(a) + D.v * (D.hit ? 0.35 : 0)) * dt;
      a += D.v * dt;
      if (a < -D.stop && D.v < 0) {
        // against the vault's own foot
        const hard = Math.min(1, -D.v);
        a = -D.stop;
        D.v *= -0.35;
        if (hard > 0.25) {
          if (!D.hit) (crossThud(1.3), (WRECK.shook = TIME));
          const [x, y, z] = [D.at[0], D.at[1] - D.way * Math.sin(D.stop) * D.len, D.at[2] - Math.cos(D.stop) * D.len];
          sfx("shipblast", hard, { pos: [x, y] });
          for (let i = -1; i < 2; i++) breakSparks(x + i * 0.5, y + D.way * 0.3, z, 34 * hard, [0, D.way * 0.6, -0.5]);
          breakDust(x, y + D.way * 0.8, z + 1, 18 * hard);
        }
        D.hit = true;
      }
      YARD.pose[k] = a * D.way;
    },
    stay: (D, dt, k) => (YARD.pose[k] = 0.05 * Math.sin(TIME * 0.9 + D.at[0])),
  },
  // she heels over: the whole picture leans for a moment, and comes back
  tip: {
    at: () => [],
    time: D => D.time,
    start() {
      sfx("groan", 1);
      crossThud(1.2);
    },
    move(D, t, dt) {
      const u = t / D.time;
      P.tip =
        D.deg * Math.sin(Math.PI * Math.min(1, u * 1.15)) * (1 - 0.35 * u) + 0.35 * Math.sin(TIME * 21) * (1 - u) * (u < 0.5);
      if (Math.random() < dt * 5)
        breakDust(P.x + Math.cos(P.a) * (3 + Math.random() * 9) + Math.random() * 6 - 3, P.y + Math.sin(P.a) * 6, 11, 5);
    },
    stay: () => (P.tip = 0),
  },
};
// a flame out of a pipe, k as strong as it gets: tongues, sparks, a hiss, and its light (the level's lamp `burning`, seed "jet")
function blowJet(D, k, dt) {
  const [x, y, z] = D.at,
    l = D.len * (0.25 + 0.75 * k) * (0.94 + 0.12 * Math.random());
  D.k = k;
  fireAt(D.at, [x + D.to[0] * l, y + D.to[1] * l, z + D.to[2] * l + 0.5 * (1 - k)], D.wide * (0.45 + 0.55 * k), 5.5, 1);
  if (Math.random() < dt * 26 * k) breakSparks(x, y + 0.4, z, 3, D.to);
  if (k > 0.5 && TIME > (D.hiss || 0)) ((D.hiss = TIME + 0.5), sfx("vent", 0.9 * k, { pos: [x, y] }));
}
// dust comes down in a curtain from a height over the lowest floor
function breakDust(x, y, z, n) {
  if (solid(x, y)) return;
  const h = z - fhAt(x, y);
  for (let i = 0; i < n; i++) {
    const [a, b] = [Math.random() - 0.5, Math.random() - 0.5];
    fxEmit("dustfall", x + a * 1.8, y + b * 1.8, Math.max(0.1, h - Math.random() * 3.5), a * 0.5, b * 0.5, -1.2 - Math.random() * 2.2, 2.2 + Math.random() * 1.8, 0.8 + Math.random() * 0.7, 1); // prettier-ignore
    if (i % 2) fxEmit("rubble", x + a * 1.4, y + b * 1.4, h, a, b, -1, 3, 0.5 + Math.random() * 1.6, 1);
  }
}
// the blows of the steps so far: due, under way, or done and staying as they are
function breakBlows(dt) {
  for (const k of breakRow().blows) {
    const D = breakBlow(k),
      B = BLOWS[D.kind],
      t = WRECK.blows[k];
    if (t === true) B.stay(D, dt, k);
    else if (t === undefined) {
      if (!breakDue(k, B.at(D), D.wait, dt)) continue;
      WRECK.blows[k] = 0;
      B.start(D, k);
    } else {
      B.move(D, t, dt, k);
      WRECK.blows[k] = t + dt > B.time(D) ? true : t + dt;
      if (WRECK.blows[k] === true) breakBulbs();
    }
  }
}
// the ship made afresh or loaded: the beams back up in the vault, or hanging if they have come down
function breakBlowsPut() {
  P.tip = 0;
  WRECK.wait = {};
  for (const k in WRECK.blows) WRECK.blows[k] = true;
  for (const [k, D] of Object.entries(breakD().blows)) {
    D.hit = false;
    D.k = 0;
    if (D.kind === "swing") YARD.pose[k] = WRECK.blows[k] ? 0 : D.rest * D.way;
  }
}
// the light of her fires on everything round them: the lamps with `fl: "burning"`, by their seed (a fire's number, or 9: the jet)
FLICKER.burning = (t, n) => {
  if (n === 9) return (breakBlow("jet").k || 0) * blowFlare(9);
  return n < breakRow().fires ? blowFlare(n) : 0;
};

// ===== breakout: the last night in the Gather, and the way out through the dead fleet (Breakout) =====
// Two halves. The night: js/83b-breaknight.js. The flight, here: place "breakfly", your own ship, patched by Bett, on the course of content/grand/breakout.js (BREAKF).
// Facts: break.end "all" "alone" "word" "chair" · break.with [ids] · break.hadek · break.toll · break.flight (hits). Card: breakSum().
const breakIs = k => fact("break." + k);
const breakSay = (k, v = true) => factSet("break." + k, v);
// what somebody of the yard is to you: 0 stranger, 1 knows you, 2 on your side
const breakWith = id => (typeof folkWith === "function" ? folkWith(id) || 0 : fact("folk.with." + id) || 0);
const breakCame = id => (breakIs("with") || []).includes(id);

// ---------- the flight ----------
const BREAKF = { on: false, t: 0, hulls: [], wave: -170, gate: 0, dead: 0, over: 0, near: 9, said: null, live: 0, tug: null, seen: 0, hits: 0, quake: 0, view: 0 }; // prettier-ignore
const BREAK_GATES = [
  ["yard", 0],
  ["field", 540],
  ["ribs", 1330],
  ["turn", 2090],
  ["slit", 2960],
  ["clear", 4040],
  ["pull", 5070],
]; // where you begin again
const BREAK_PACE = 30.5; // metres a second: how fast it all comes after you
addPlaceSteps("breakfly", function* () {
  const M = yield* breakMeshSteps(), things = [], F = BREAKF; // prettier-ignore
  F.hulls = [];
  for (const h of BREAK_HULLS) {
    const w = breakWay(h.x), at = [h.x, w[0] + h.y, w[1] + h.z + (h.off || 0)], move = !!(h.spin || h.go), t = spaceThing(M[h.m], at, h.turn, { still: !move }); // prettier-ignore
    things.push(t);
    F.hulls.push({
      h,
      t,
      at,
      from: at.slice(),
      turn: h.turn.slice(),
      move,
      line: { a: [0, 0, 0], b: [0, 0, 0], r: h.hit[2] },
      reach: Math.max(-h.hit[0], h.hit[1]),
    });
  }
  // the ribs of the carrier follow the way
  for (let x = BREAKX.ribs + 10, i = 0; x < BREAKX.turn - 50; x += 44, i++) {
    const [y, z] = breakWay(x), [y2, z2] = Array.from(breakWay(x + 44)), y0 = breakWay(x)[0], z0 = breakWay(x)[1]; // prettier-ignore
    things.push(
      spaceThing(
        M[["ribA", "ribB", "ribC"][(i * 2 + (i >> 2)) % 3]],
        [x, y0, z0],
        [Math.atan2(z2 - z0, 44), Math.atan2(y2 - y0, 44), (i % 8) * 0.7854],
      ),
    );
  }
  yield;
  // the slit, the bell in its fold of plates, loose scrap all along
  F.walls = [-1, 1].map(q => { const t = spaceThing(M.wall, [(BREAKX.slit + BREAKX.clear - 40) / 2, 0, q * 130], [q > 0 ? 0 : Math.PI, 0, 0], { still: false, q }); things.push(t); return { t, q, line: { a: [0, 0, 0], b: [0, 0, 0], r: 92 } }; }); // prettier-ignore
  F.bell = spaceThing(M.bell, [BREAKX.bell, 0, 0], [0, 0, 0], { still: false });
  F.fold = spaceThing(M.fold, [BREAKX.bell - 6, 0, 0], [0, 0, 0], { still: false });
  F.whole = spaceThing(M.whole, [BREAKX.clear, -900, 0], [0, 0, 0], { still: false, hidden: true });
  F.tug = spaceThing(M.tug, [-60, 0, 0], [0, 0, 0], { still: false });
  F.last = spaceThing(M.long, [BREAKX.miss, 400, 0], [Math.PI / 2, 0, 0], { still: false, hidden: true }); // (what comes down over the hole as you leave it)
  things.push(F.bell, F.fold, F.whole, F.tug, F.last);
  for (let i = 0; i < 12; i++) { const x = 250 + i * 420, w = breakWay(x); if ((x > BREAKX.ribs - 200 && x < BREAKX.turn + 100) || (x > BREAKX.slit - 100 && x < BREAKX.clear + 100)) continue; things.push(spaceThing(M.scrap, [x, w[0], w[1]], [i * 0.4, 0, i], { noShade: true })); } // prettier-ignore
  things.push(...chaseThings());
  const space = spaceMake({ things, lights: [], hits: [], middle: [300, 0, 0], reach: 700, sun: [0.3, 0.42, -0.86] });
  if (typeof deadFleetSteps === "function" && typeof deadFleet === "function") {
    yield* deadFleetSteps();
    const sun = space.sun;
    F.field = deadFleet(space, { near: 0, far: 1100, seed: 5, at: [-600, 0, 0], long: 6000, clear: 300 });
    space.sun = sun;
  }
  if (typeof gatherSight === "function") {
    if (typeof gatherSightSteps === "function") yield* gatherSightSteps();
    const G = gatherSight(space, [-430, 24, 0]);
    if (G && G.whole) G.whole(0);
  }
  yield;
  const P = yield* shipSteps({ space, raid: "break", ready: () => breakFlyReady() }), was = P.tick; // prettier-ignore
  P.name = "Out";
  P.tick = dt => {
    breakFlyBefore(dt);
    was(dt);
    breakFlyAfter(dt);
  };
  return P;
});
BEDS.breakfly = { tones: [87.3, 130.8, 196], air: 0.2, dark: 220, people: 0, loud: 0.5 };
function breakFlyReady() {
  helmReady(PLACE.kit);
  const F = BREAKF, H = HELM, draw = PLACE.space.draw; // prettier-ignore
  PLACE.space.draw = time => (breakFlyDraw(time), draw(time));
  Object.assign(F, { on: true, t: 0, gate: 0, dead: 0, over: 0, said: new Set(), live: 0, hits: 0, seen: 0, quake: 0 });
  F.spare = fact("gather.price") === "ship"; // (what you asked of her on the first day: Bett at your ship, nights)
  F.thin = fact("lung.third") === "plant"; // (your air plant breathes for nineteen people now)
  F.miss = F.shut = 0;
  helmSit(true);
  hudTell("", 0.1);
  breakGate(fact("break.gate") || 0);
  SPACE.lamp = 1.5;
  F.mood = "";
  F.tat = null;
  H.won = 0;
  if (fact("grand.breakout")) breakAgain(); // (a save from after the card)
}
// begin (again) at one of the gates: she stands on the way, looks along it, and what follows is a breath behind
function breakGate(n) {
  const F = BREAKF, H = HELM, S = SPACE.ship, x = BREAK_GATES[n][1], w = breakWay(x), y = w[0], z = w[1], v = breakWay(x + 60); // prettier-ignore
  F.gate = n;
  F.x = x;
  S.at[0] = x;
  S.at[1] = y;
  S.at[2] = z;
  H.aim[0] = S.yaw = Math.atan2(v[1] - z, 60);
  H.aim[1] = S.pitch = Math.atan2(v[0] - y, 60);
  S.roll = 0;
  helmAxes();
  for (let i = 0; i < 3; i++) S.vel[i] = SPAX.f[i] * (n ? 30 : 6);
  Object.assign(H, { dead: 0, mercy: 1.5, en: 100, dashT: -1, brakeT: -1, boostOn: false });
  F.wave = x - (n ? 150 : 210);
  F.dead = 0;
  F.slit = 0;
  for (const q of F.hulls)
    if (q.h.x > x - 100 || q.h.from !== undefined) (vcopy(q.at, q.from), vcopy(q.turn, q.h.turn), (q.t0 = 0));
  breakHullsTick(0);
  breakMiddle(true);
}
// the still shadows and the lane's middle go along with her
function breakMiddle(now) {
  const F = BREAKF, m = PLACE.space.middle, x = SPACE.ship.at[0]; // prettier-ignore
  if (!now && x < F.midAt + 260) return;
  F.midAt = x;
  const w = breakWay(x + 330);
  vset(m, x + 330, w[0], w[1]);
  SPACE.epoch = null;
}
function breakLine(l, m, x0, x1) {
  for (let i = 0; i < 3; i++) ((l.a[i] = m[12 + i] + m[i] * x0), (l.b[i] = m[12 + i] + m[i] * x1));
}
// what turns, falls and shuts; and which of it is near enough to be hit
function breakHullsTick(dt) {
  const F = BREAKF, S = SPACE.ship.at, H = PLACE.space.hits, near = []; // prettier-ignore
  F.near = 99;
  for (const q of F.hulls) {
    const h = q.h, d = q.at[0] - S[0]; // prettier-ignore
    if (d > 800 || d < -500) continue;
    const l = q.line, g0 = dt && q.ok ? hullGap(l, S[0], S[1], S[2]) : 99; // prettier-ignore
    if (q.move && dt && (h.from === undefined || S[0] >= h.from)) {
      if (h.spin) for (let i = 0; i < 3; i++) q.turn[i] += h.spin[i] * dt;
      if (h.go) for (let i = 0; i < 3; i++) q.at[i] += h.go[i] * dt;
      spacePose(q.t.mat, q.at[0], q.at[1], q.at[2], q.turn[0], q.turn[1], q.turn[2]);
    } else if (!dt) spacePose(q.t.mat, q.at[0], q.at[1], q.at[2], q.turn[0], q.turn[1], q.turn[2]);
    breakLine(l, q.t.mat, h.hit[0], h.hit[1]);
    q.ok = true;
    if (Math.abs(d) > q.reach + 60) continue;
    near.push(l);
    const g = hullGap(l, S[0], S[1], S[2]);
    F.near = Math.min(F.near, g);
    if (g < 5 && g0 < 90 && (g0 - g) / dt > 9 && HELM.mercy <= 0 && !HELM.dead) helmHit(SPPUSH[0], SPPUSH[1], SPPUSH[2], true);
  }
  // the slit: it begins to shut as you go in, and it always leaves you a hand's breadth
  if (S[0] > BREAKX.slit - 60) F.slit += dt;
  const k = clamp(F.slit / 30, 0, 1), gap = S[0] > BREAKX.clear - 30 ? Math.max(1, (F.gap || 12) - dt * 9) : lerp(50, 10.5, k * k * (3 - 2 * k)); // prettier-ignore
  F.gap = gap;
  for (const w of F.walls) {
    spacePose(w.t.mat, (BREAKX.slit + BREAKX.clear - 40) / 2, 3 * w.q, w.q * (gap + 92), w.q > 0 ? Math.PI : 0, 0, 0);
    breakLine(w.line, w.t.mat, -430, 430);
    if (S[0] > BREAKX.slit - 120 && S[0] < BREAKX.clear + 80)
      (near.push(w.line), (F.near = Math.min(F.near, hullGap(w.line, S[0], S[1], S[2]))));
  }
  H.length = 0;
  H.push(...near);
}
function breakFlyBefore(dt) {
  const F = BREAKF, H = HELM, S = SPACE.ship; // prettier-ignore
  if (!F.on || H.kit !== PLACE.kit) return;
  F.t += dt;
  breakHullsTick(dt);
  breakMiddle();
  spacePose(F.bell.mat, BREAKX.bell, 0, 0, 0.03 * Math.sin(F.t * 0.5), 0.03 * Math.sin(F.t * 0.37), F.t * 0.12);
  spacePose(F.fold.mat, BREAKX.bell - 6, 0, 0, 0, 0, F.t * 0.05);
  // the wave: it never falls far behind, and it never quite runs you down while you fly
  const x = S.at[0], open = x > BREAKX.open; // prettier-ignore
  if (!open && !F.dead)
    F.wave = Math.max(F.wave + (F.t < 2 ? 0 : BREAK_PACE) * dt, x - (x > BREAKX.clear && x < BREAKX.pull ? 320 : 190));
  const gap = x - F.wave;
  if (!open && !H.dead && gap < 12 && H.mercy <= 0) (helmHit(1, 0, 0, true), (S.vel[0] += 26), (F.wave -= 40));
  F.quake = open ? 0 : clamp(1 - gap / 170, 0, 1) * 0.5 + clamp(1 - (F.near - 5) / 16, 0, 1) * 0.35;
  if (F.quake > 0.05 && !SET.steady) for (let i = 0; i < 3; i++) H.joltV[i] += (Math.random() - 0.5) * F.quake * dt * 9;
  if (F.quake > 0.3 && (F.rumble = (F.rumble || 0) - dt) < 0)
    ((F.rumble = 0.5 + Math.random() * 0.8),
      sfx(["hullhit", "stagger", "foeboom"][Math.floor(Math.random() * 3)], null, 0.12 + 0.3 * F.quake));
  // no air plant: what is in the cabin is all there is, and the fires get less of it
  if (F.thin) {
    if (F.enWas !== undefined && H.en > F.enWas) H.en = F.enWas + (H.en - F.enWas) * 0.6;
    F.enWas = H.en;
    if ((F.gasp = (F.gasp ?? 9) - dt) < 0) ((F.gasp = lerp(7, 3.6, clamp(x / BREAKX.open, 0, 1))), sfx("adbreath", null, 0.3));
  }
  breakMiss(x, dt);
  breakVoices(x, dt);
  breakWholeFly(dt);
  breakTugFly(dt);
}
// out of the bell, and the last of them comes down over the hole: you go under it with a hand's breadth to spare, and it shuts behind you
function breakMiss(x, dt) {
  const F = BREAKF, S = SPACE.ship, m = F.last, on = x > BREAKX.bell - 330 && x < BREAKX.open + 500; // prettier-ignore
  m.hidden = !on;
  if (!on) return void (F.miss = F.shut = 0);
  const u = clamp((x - BREAKX.bell + 200) / (BREAKX.miss - BREAKX.bell + 200), 0, 1), was = F.miss, over = Math.max(S.at[1], breakWay(BREAKX.miss)[0]); // prettier-ignore
  F.miss = Math.max(was, u);
  if (F.miss >= 1) F.shut += dt;
  else F.missY = over + 25 + 6.5 + 90 * (1 - F.miss) ** 2; // (25: how thick it is)
  const y = F.missY - (F.shut > 0.35 ? 9 * (F.shut - 0.35) + 26 * (F.shut - 0.35) ** 2 : 0);
  spacePose(
    m.mat,
    BREAKX.miss,
    F.shut > 3.2 ? F.missY - 260 : y,
    breakWay(BREAKX.miss)[1] + 40,
    Math.PI / 2,
    0.05 - 0.12 * F.miss,
    0.4 + F.miss * 0.5,
  );
  if (was < 0.12 && F.miss >= 0.12)
    (scoreStrike("turn"), breakMate() && stageSub(breakPick("miss"), breakVoice(), 2), sfx("tailCreak", null, 1));
  if (was < 1 && F.miss >= 1) {
    scoreStrike("blow");
    (sfx("foeboom", null, 0.9), sfx("hullhit", null, 0.8), sfx("clank", null, 0.9));
    if (!SET.steady) ((HELM.joltV[1] -= 2.2), (HELM.joltV[2] += 1.3));
    for (let i = 0; i < 3; i++) breakSpark(S.at[0] + 6 + i * 3, S.at[1] + 5, S.at[2] + (i - 1) * 4, 14);
  }
}
function breakFlyAfter(dt) {
  const F = BREAKF, H = HELM, S = SPACE.ship, v = S.vel; // prettier-ignore
  if (!F.on || H.kit !== PLACE.kit) return;
  // the way has walls: soft where it is wide, iron in the ribs and the bell
  const x = S.at[0], w = breakWay(x), wide = breakWide(x), hard = wide < 24, dy = S.at[1] - w[0], dz = S.at[2] - w[1], r = len2(dy, dz) || 1, in1 = (x > BREAKX.slit - 40 && x < BREAKX.clear - 30); // prettier-ignore
  if (in1 && Math.abs(S.at[1]) > 26)
    ((v[1] -= Math.sign(S.at[1]) * 60 * dt), (S.at[1] = Math.sign(S.at[1]) * Math.min(Math.abs(S.at[1]), 30)));
  if (r > wide && !F.over) {
    const ny = dy / r, nz = dz / r, out = v[1] * ny + v[2] * nz; // prettier-ignore
    if (hard) {
      S.at[1] = w[0] + ny * wide;
      S.at[2] = w[1] + nz * wide;
      if (out > 0) ((v[1] -= ny * out * 1.25), (v[2] -= nz * out * 1.25));
      if (out > 13 && H.mercy <= 0 && !H.dead) helmHit(0, -ny, -nz, true);
      else if (out > 3 && !(F.scrape > 0))
        ((F.scrape = 0.5),
          sfx("clank", null, 0.7),
          (H.joltV[1] += ny * 0.3),
          (H.joltV[2] += nz * 0.3),
          breakSpark(S.at[0] + 3, S.at[1] + ny * 4, S.at[2] + nz * 4, 8));
    } else {
      const pull = (r - wide) * 2.2 + Math.max(0, out) * 3;
      v[1] -= ny * pull * dt;
      v[2] -= nz * pull * dt;
    }
  }
  F.scrape = Math.max(0, (F.scrape || 0) - dt);
  // nobody turns round here
  if (x < F.x - 30 && !F.over) ((S.at[0] = F.x - 30), (v[0] = Math.max(0, v[0])));
  F.x = Math.max(F.x, x);
  if (F.spare && H.plates < FLY.plates && !H.dead) {
    F.spare = false;
    H.plates = FLY.plates;
    helmBreak(0);
    stageSub(
      breakCame("bett") && breakIs("end") !== "alone"
        ? "That was my plate, the one I put on for nothing. Now it's down to hers."
        : "There goes the plate Bett put on, nights. Under it she's whole.",
      breakCame("bett") && breakIs("end") !== "alone" ? breakSpeaker("bett") : null,
      3.2,
    );
  }
  if (H.hits !== F.hitsWas) ((F.hits += H.hits > (F.hitsWas || 0) ? 1 : 0), (F.hitsWas = H.hits));
  while (F.gate + 1 < BREAK_GATES.length && x > BREAK_GATES[F.gate + 1][1])
    (F.gate++, factSet("break.gate", F.gate), QUEST.on && saveNow());
  if (H.dead) return breakLost(dt);
  if (x > BREAKX.open && !F.over) breakOpen();
  if (F.over) breakOver(dt);
}
const breakSpark = (x, y, z, n) => { const v = SPACE.ship.vel; spBurst(x, y, z, v[0] * 0.7, v[1], v[2], n, 0.14); }; // prettier-ignore
// she is hit once too often: dark, and you come to at the last gate
function breakLost(dt) {
  const F = BREAKF, was = F.dead; // prettier-ignore
  F.dead += dt;
  if (!was) (stageFade(0, 1.8), sfx("shiplost", null, 1));
  if (was < 2.4 && F.dead >= 2.4) {
    HELM.plates = 3;
    HELM.shield = 1;
    helmBreak(2);
    F.said.clear();
    breakGate(F.gate);
    stageFade(1, 0.7);
    F.tries = (F.tries || 0) + 1;
    stageSub(breakPick("again"), breakVoice(), 2.5);
  }
}
// the Whole goes by, over the clearing, slowly, all her windows lit
function breakWholeFly(dt) {
  const F = BREAKF, x = SPACE.ship.at[0], m = F.whole, on = breakIs("toll") !== "gone" && x > BREAKX.slit + 500 && x < BREAKX.open + 300; // prettier-ignore
  m.hidden = !on;
  if (!on) return void (F.wt = 0);
  if (x > BREAKX.clear - 60) F.wt = (F.wt || 0) + dt;
  // she comes up from under you, far ahead, crosses, and goes over you the other way: back in among the dead
  const t = F.wt || 0, k = clamp(t / 36, 0, 1.4), near = lerp(470, 60, k * k), w = breakWay(x); // prettier-ignore
  F.wx = Math.max(F.wx && t > 0.1 ? F.wx : 0, x + near - (t > 30 ? (t - 30) * 60 : 0));
  F.wat = vset(F.wat || [0, 0, 0], t > 30 ? F.wat[0] - 16 * dt : F.wx, w[0] - 175 + 330 * k, w[1] + 190 - 300 * k);
  spacePose(m.mat, ...F.wat, 2.1 + t * 0.02, 0.34 - 0.2 * k, 0.3 + t * 0.012);
}
// the Marrow keeps behind you; where there is room she comes up beside you
function breakTugFly(dt) {
  const F = BREAKF, S = SPACE.ship, T = F.tug, x = S.at[0]; // prettier-ignore
  T.hidden = !breakCame("bett") || breakIs("ship") === "tug" || (breakIs("end") === "alone" && x < BREAKX.open + 60); // (alone: she comes after you, and you only see it out there)
  if (T.hidden) return;
  const up = x > BREAKX.open + 120 ? 1 : x > BREAKX.clear + 90 && x < BREAKX.pull - 160 ? 1 : 0;
  F.up = clamp((F.up || 0) + (up ? dt : -dt) * 0.22, 0, 1);
  const k = smooth(F.up), tx = x + lerp(-46, 34, k), w = breakWay(tx), y = lerp(w[0] * 0.4 + S.at[1] * 0.6, S.at[1] + 5, k), z = lerp(w[1] * 0.4 + S.at[2] * 0.6, S.at[2] - 27, k); // prettier-ignore
  const A = (F.tat ||= [tx, y, z]), e = 1 - Math.exp(-2.2 * dt); // prettier-ignore
  if (Math.abs(A[0] - tx) > 200) vset(A, tx, y, z);
  const vy = (y - A[1]) * e, vz = (z - A[2]) * e; // prettier-ignore
  ((A[0] += (tx - A[0]) * (1 - Math.exp(-9 * dt))), (A[1] += vy), (A[2] += vz));
  spacePose(
    T.mat,
    A[0],
    A[1],
    A[2],
    clamp(vz / Math.max(dt, 1e-3) / 60, -0.5, 0.5),
    clamp(vy / Math.max(dt, 1e-3) / 60, -0.4, 0.4),
    clamp(vz / Math.max(dt, 1e-3) / 50, -0.6, 0.6),
  );
}
// the light behind it all. Ahead: the shine of the living in the frost, more of it the nearer you come, so that every hull stands black before it; in the slit and in the bell it is the way out.
// Behind you: her yard, burning, on every plate that is turned to you. Out there it goes, and there is a breath of nothing
function breakGlow(time, x) {
  const F = BREAKF, e = SPACE.eye, w = breakWay(x + 700), near = clamp(x / BREAKX.open, 0, 1), out = F.over ? clamp(1 - F.over / 2.6, 0, 1) : 1; // prettier-ignore
  if (F.over > 90 || out <= 0) return;
  const slit = smooth(clamp((x - BREAKX.slit + 300) / 300, 0, 1)) * (1 - smooth(clamp((x - BREAKX.clear + 60) / 200, 0, 1))), pull = smooth(clamp((x - BREAKX.pull + 260) / 400, 0, 1)), k = out * (0.55 + 0.45 * near + 0.5 * slit + 0.6 * pull); // prettier-ignore
  const X = e[0] + 6800, Y = e[1] + (w[0] - e[1]) * 2 + 120, Z = e[2] + (w[1] - e[2]) * 2; // prettier-ignore
  spaceSprite(0, X, Y, Z, X, Y, Z, 9000, 0.1 * k, 0.085 * k, 0.1 * k);
  spaceSprite(0, X, Y, Z, X, Y, Z, 4200, 0.17 * k, 0.1 * k, 0.045 * k);
  spaceSprite(0, X, Y, Z, X, Y, Z, 1500, 0.2 * k, 0.115 * k, 0.045 * k);
  // the frost between the hulls holds it, in long banks
  for (let i = 0; i < 5; i++) {
    const s = Math.floor(x / 420) + i + 1, d = s * 420 - x, a = clamp((d - 260) / 500, 0, 1) * clamp((3200 - d) / 700, 0, 1) * k, y = e[1] + (hash(s) - 0.5) * 420, z = e[2] + (hash(s + 40) - 0.5) * 900; // prettier-ignore
    if (a > 0.01) spaceSprite(0, e[0] + d, y, z, e[0] + d, y, z, 520 + 420 * hash(s + 9), 0.055 * a, 0.036 * a, 0.024 * a);
  }
  const fire =
    out * (0.75 + 0.25 * Math.sin(time * 5.1) * Math.sin(time * 3.3)) * (x < BREAKX.clear || x > BREAKX.pull - 100 ? 1 : 0.45);
  spaceLight(e[0] - 90, e[1] + 40, e[2] - 60, 620, 1.5 * fire, 0.78 * fire, 0.32 * fire);
  spaceLight(e[0] + 420, e[1] + 170, e[2] + 60, 560, 0.55 * k, 0.5 * k, 0.55 * k);
}
// ---- what is drawn over it: sparks where the walls touch, the lamp of the Marrow, her windows, the living far ahead ----
function breakFlyDraw(time) {
  const F = BREAKF, S = SPACE, x = S.ship.at[0]; // prettier-ignore
  if (F.field && F.field.draw) F.field.draw(time);
  breakGlow(time, x);
  if (!F.tug.hidden && F.tat) {
    const [a, b, c] = F.tat, m = F.tug.mat; // prettier-ignore
    spaceLight(a + m[0] * 11, b + 2, c + m[2] * 11, 70, 1.6, 1.0, 0.45);
    spaceSprite(0, a + m[0] * 7, b + 4.2, c, a + m[0] * 7, b + 4.2, c, 6, 0.8, 0.5, 0.2);
    for (const q of [-3.6, 3.6])
      spaceSprite(0, a - 14, b, c + q, a - 14, b, c + q, 5 + Math.sin(time * 31 + q) * 0.6, 0.9, 0.42, 0.12);
  }
  if (!F.whole.hidden) {
    const w = F.wat, m = F.whole.mat, P = [0, 0, 0]; // prettier-ignore
    for (let i = -1; i < 2; i++)
      (vset(P, w[0] + m[0] * i * 55, w[1] + m[1] * i * 55, w[2] + m[2] * i * 55),
        spaceLight(P[0], P[1], P[2], 150, 0.5, 0.3, 0.13),
        spaceSprite(0, P[0], P[1], P[2], P[0], P[1], P[2], 130, 0.075, 0.042, 0.016));
    vset(P, w[0] + m[0] * 87, w[1] + m[1] * 87, w[2] + m[2] * 87);
    // her eye: whole, or with a dark line through it, or none (js/82-eye.js)
    const eye = fact("eye.end") === "burnt" ? "none" : fact("eye.lens");
    if (eye === "cracked")
      for (const q of [-7, 7])
        spaceSprite(0, P[0], P[1] + q, P[2] + q * 0.3, P[0], P[1] + q, P[2] + q * 0.3, 15, 0.8, 0.62, 0.36);
    else if (eye !== "none") spaceSprite(0, P[0], P[1], P[2], P[0], P[1], P[2], 34, 0.9, 0.72, 0.45);
  }
  // the walls: where what sticks out of them meets, it burns
  if (x > BREAKX.slit - 200 && x < BREAKX.clear + 150 && F.gap < 24)
    for (let i = 0; i < 14; i++) {
      const s = Math.floor(time * 9 + i * 0.37) + i * 71, px = x - 40 + 330 * hash(s), py = (hash(s + 2) - 0.5) * 54, k = hash(s + 5); // prettier-ignore
      if (px > BREAKX.clear - 40 || px < BREAKX.slit || k > clamp((24 - F.gap) / 11, 0, 1)) continue;
      const pz = (hash(s + 8) - 0.5) * 6;
      spaceSprite(0, px, py, pz, px, py, pz, 9, 1.4, 0.8, 0.3);
      spaceLight(px, py, pz, 46, 2.4, 1.2, 0.4);
      for (let j = 0; j < 4; j++)
        spaceSprite(
          4,
          px,
          py,
          pz,
          px + (hash(s + j) - 0.5) * 14,
          py + (hash(s + j * 3) - 0.5) * 16,
          pz + (hash(s + j * 5) - 0.5) * 8,
          0.3,
          1.6,
          0.8,
          0.25,
        );
    }
  // the living: strings of lamps, ship after ship, as far as there is anything
  if (F.live > 0.002) {
    const e = S.eye, L = breakLamps(); // prettier-ignore
    for (let i = 0; i < L.length; i += 7) {
      const on = clamp(F.live * 3.2 - L[i + 6], 0, 1);
      if (on <= 0) continue;
      const q = on * L[i + 4] * (0.85 + 0.15 * Math.sin(time * (0.5 + L[i + 4]) + i)), c = L[i + 5], x1 = e[0] + L[i], y1 = e[1] + L[i + 1], z1 = e[2] + L[i + 2]; // prettier-ignore
      spaceSprite(
        0,
        x1,
        y1,
        z1,
        x1,
        y1,
        z1,
        L[i + 3],
        (c ? 0.6 : 1) * 1.3 * q,
        (c ? 0.72 : 0.58) * 1.3 * q,
        (c ? 1 : 0.22) * 1.3 * q,
      );
    }
    // you told them, from the Long Look: one lamp holds a door open for you, three long, and again
    if (fact("eye.signal") === "fleet" && F.over > 6.5) {
      const u = (F.over - 6.5) % 6.4, on = u < 4.8 && u % 1.6 < 1.1 ? 1 : 0.06, x1 = e[0] + 7500, y1 = e[1] + 240, z1 = e[2] - 260; // prettier-ignore
      spaceSprite(0, x1, y1, z1, x1, y1, z1, 85, 3 * on, 2.3 * on, 1.3 * on);
      spaceSprite(0, x1, y1, z1, x1, y1, z1, 520, 0.3 * on, 0.21 * on, 0.1 * on);
    }
    spaceSprite(
      0,
      e[0] + 7600,
      e[1] + 150,
      e[2],
      e[0] + 7600,
      e[1] + 150,
      e[2],
      5200,
      0.03 * F.live,
      0.017 * F.live,
      0.008 * F.live,
    );
  }
}

// ---- out: the dark is open. One breath, and then there they are ----
function breakOpen() {
  const F = BREAKF;
  Object.assign(F, { over: 0.001, tell: breakLast().sort((a, b) => a[0] - b[0]) });
  sfx("foeboom", null, 0.5);
  score("none", 0.6);
  stageSub("");
  stageTitle("", "", 0.01);
}
function breakOver(dt) {
  const F = BREAKF, H = HELM, S = SPACE.ship, was = F.over; // prettier-ignore
  F.over += dt;
  const t = F.over, after = s => was < s && t >= s; // prettier-ignore
  // (the stick is yours to the last: fly where you like, look round, come about and see what you came out of)
  if (after(2.4)) sfx("adbreath", null, 0.6);
  if (after(5)) score("free", 6);
  F.live = smooth(clamp((t - 5) / 15, 0, 1));
  while (F.tell.length && t > F.tell[0][0]) {
    const [, who, words, secs, run] = F.tell.shift();
    if (who && who.name === "The open channel") F.call = who;
    if (words) stageSub(words, who, secs || 3);
    if (run) run();
  }
  // somebody calls every third watch, and never knew if you heard. Your hand is on the key, or it isn't
  if (after(23.5))
    stageAct({
      say: "Hold the key down: you're here",
      secs: 1.1,
      most: 19,
      done: k => (breakSay("answer", !!k), k && breakAnswer()),
    });
  if (!F.tell.length && !STAGE.act && !(F.end > 0)) F.end = t + Math.max(3.5, STAGE.subT + 1.5);
  if (F.end > 0 && t > F.end - 1.6 && STAGE.fadeTo) stageFade(0, 1.5);
  if (F.end > 0 && t > F.end) breakEnd();
}
// he has asked into the dark for so long that he doesn't know what to do with a voice
function breakAnswer() {
  const F = BREAKF, o = F.call; // prettier-ignore
  sfx("adsplutter" in SFX ? "adsplutter" : "whizz", null, 0.5);
  F.tell = [[F.over + 0.5, null, "(You hold the key down. You don't know what to say. You say your name.)", 3.4], [F.over + 5, o, "...", 1.4], [F.over + 7, o, "Say that again. No. Don't. I heard it. I heard it.", 4.5], [F.over + 12.6, null, "", 0.1]]; // prettier-ignore
}
function breakEnd() {
  const F = BREAKF;
  F.on = false;
  F.end = 0;
  HELM.on = false;
  stageActStop();
  stageSub("");
  breakSay("flight", F.hits);
  factSet("break.gate", 0);
  if (QUEST.on) return grandDone("breakout");
  HUD.end = true;
  playStop("end");
}
// a save from after the end: out there, all lamps on
function breakAgain() {
  const F = BREAKF, S = SPACE.ship; // prettier-ignore
  breakGate(BREAK_GATES.length - 1);
  Object.assign(F, { over: 99, live: 1, tell: [], x: BREAKX.open + 300 });
  S.at[0] = F.x;
  breakMiddle(true);
  worldAfter(0.6, () => ((F.on = false), (HELM.on = false), (HUD.end = true), playStop("end")));
}
addEventListener("DOMContentLoaded", () => {
  const end = MENUS.end;
  MENUS.end = () =>
    PLACE.id !== "breakfly" || !breakIs("end") ? end() : [
      breakCard(),
      [["Drift on", () => (stageFade(1, 0.1), tailBegin())], ...(QUEST.on ? [["Start over", () => (stageFade(1, 0.1), whoBegin())]] : [["Once more", () => (stageFade(1, 0.1), breakTry(breakIs("end")))], ["Back to the start", () => ((HUD.end = false), stageFade(1, 0.1), menuOpen("start"))]])],
      "",
    ]; // prettier-ignore
});
// a clean flight by itself, with an end already chosen (tests, the menu)
function breakTry(end = "all", facts = {}) {
  for (const k in LEDGER.facts) if (k === "break.gate" || k === "grand.breakout") delete LEDGER.facts[k];
  const F = { end, with: end === "alone" ? ["bett"] : ["bett", "oru", "lisk", "ammet"], hadek: end === "alone" ? "whole" : "stayed", toll: end === "alone" ? "let" : "aboard", free: true, ...facts }; // prettier-ignore
  for (const k in F) breakSay(k, F[k]);
  playPart("breakfly");
}

// the living as you see them from the end of the dead: ships as strings of lamps, thick in the middle, a few great ones, all going one way. [x, y, z, how wide, how bright, cold, when it comes on]
let BREAK_LAMPS = null;
function breakLamps() {
  if (BREAK_LAMPS) return BREAK_LAMPS;
  const L = [], D = 7600, put = (a, h, w, b, cold, when) => L.push(Math.cos(a) * Math.cos(h) * D, Math.sin(h) * D, Math.sin(a) * Math.cos(h) * D, w, b, cold, when); // prettier-ignore
  for (let s = 0; s < 92; s++) {
    const h = k => hash(s * 7.31 + k * 2.17), a = (h(1) + h(2) - 1) * 0.95, y = 0.05 + (h(3) + h(4) - 1) * (0.13 + 0.1 * Math.abs(a)) - a * 0.09, big = h(5) > 0.9, l = big ? 0.09 + 0.07 * h(6) : 0.012 + 0.03 * h(6), n = big ? 26 : 5 + Math.floor(5 * h(7)), when = 0.25 + Math.abs(a) * 1.5 + h(8) * 0.6; // prettier-ignore
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1) - 0.5, j = hash(s * 3.7 + i * 5.3); // prettier-ignore
      put(
        a + u * l,
        y - u * l * 0.1 + (big ? (j - 0.5) * 0.012 * (1 - 2 * Math.abs(u)) * 1.6 : (j - 0.5) * 0.002),
        big ? 30 + 26 * j : 24 + 14 * j,
        0.55 + 0.6 * j,
        j > 0.9 ? 1 : 0,
        when + Math.abs(u) * 0.5,
      );
    }
    put(a, y, big ? 700 : 190, big ? 0.075 : 0.05, 0, when);
  }
  for (let i = 0; i < 260; i++) { const h = k => hash(i * 3.3 + k * 9.1), a = (h(1) + h(2) + h(3) - 1.5) * 0.9; put(a, 0.05 - a * 0.09 + (h(4) + h(5) - 1) * 0.16, 17, 0.3 + 0.3 * h(6), h(7) > 0.8 ? 1 : 0, 0.5 + Math.abs(a) * 1.4 + h(8)); } // prettier-ignore
  return (BREAK_LAMPS = L);
}

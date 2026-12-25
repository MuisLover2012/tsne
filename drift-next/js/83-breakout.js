// ===== breakout: the last night in the Gather, and the way out through the dead fleet (Breakout) =====
// Two halves. The night: in place "gather" (BREAK_, below). The flight: place "breakfly", your own ship, patched by Bett, on the course of content/grand/breakout.js (BREAKF).
// Facts: break.end "all" "alone" "word" "chair" · break.with [ids] · break.hadek · break.toll · break.flight (hits). Card: breakSum().
const breakIs = k => fact("break." + k);
const breakSay = (k, v = true) => factSet("break." + k, v);
// what somebody of the yard is to you: 0 stranger, 1 knows you, 2 on your side
const breakWith = id => (typeof folkWith === "function" ? folkWith(id) || 0 : fact("folk.with." + id) || 0);
const breakCame = id => (breakIs("with") || []).includes(id);

// ---------- the flight ----------
const BREAKF = { on: false, t: 0, hulls: [], wave: -170, gate: 0, dead: 0, over: 0, near: 9, said: null, live: 0, tug: null, seen: 0, hits: 0, quake: 0, view: 0 }; // prettier-ignore
const BREAK_GATES = [["yard", 0], ["field", 540], ["ribs", 1330], ["turn", 2090], ["slit", 2960], ["clear", 4040], ["pull", 5070]]; // where you begin again
const BREAK_PACE = 30.5; // metres a second: how fast it all comes after you
addPlaceSteps("breakfly", function* () {
  const M = yield* breakMeshSteps(), things = [], F = BREAKF; // prettier-ignore
  F.hulls = [];
  for (const h of BREAK_HULLS) {
    const w = breakWay(h.x), at = [h.x, w[0] + h.y, w[1] + h.z + (h.off || 0)], move = !!(h.spin || h.go), t = spaceThing(M[h.m], at, h.turn, { still: !move }); // prettier-ignore
    things.push(t);
    F.hulls.push({ h, t, at, from: at.slice(), turn: h.turn.slice(), move, line: { a: [0, 0, 0], b: [0, 0, 0], r: h.hit[2] }, reach: Math.max(-h.hit[0], h.hit[1]) });
  }
  // the ribs of the carrier follow the way
  for (let x = BREAKX.ribs + 10, i = 0; x < BREAKX.turn - 50; x += 44, i++) {
    const [y, z] = breakWay(x), [y2, z2] = Array.from(breakWay(x + 44)), y0 = breakWay(x)[0], z0 = breakWay(x)[1]; // prettier-ignore
    things.push(spaceThing(M[["ribA", "ribB", "ribC"][(i * 2 + (i >> 2)) % 3]], [x, y0, z0], [Math.atan2(z2 - z0, 44), Math.atan2(y2 - y0, 44), (i % 8) * 0.7854]));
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
  for (const q of F.hulls) if (q.h.x > x - 100 || q.h.from !== undefined) (vcopy(q.at, q.from), vcopy(q.turn, q.h.turn), (q.t0 = 0));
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
const BREAKV = new Float64Array(3);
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
    if (S[0] > BREAKX.slit - 120 && S[0] < BREAKX.clear + 80) (near.push(w.line), (F.near = Math.min(F.near, hullGap(w.line, S[0], S[1], S[2]))));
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
  if (!open && !F.dead) F.wave = Math.max(F.wave + (F.t < 2 ? 0 : BREAK_PACE) * dt, x - (x > BREAKX.clear && x < BREAKX.pull ? 320 : 190));
  const gap = x - F.wave;
  if (!open && !H.dead && gap < 12 && H.mercy <= 0) (helmHit(1, 0, 0, true), (S.vel[0] += 26), (F.wave -= 40));
  F.quake = open ? 0 : clamp(1 - gap / 170, 0, 1) * 0.5 + clamp(1 - (F.near - 5) / 16, 0, 1) * 0.35;
  if (F.quake > 0.05 && !SET.steady) for (let i = 0; i < 3; i++) H.joltV[i] += (Math.random() - 0.5) * F.quake * dt * 9;
  if (F.quake > 0.3 && (F.rumble = (F.rumble || 0) - dt) < 0) ((F.rumble = 0.5 + Math.random() * 0.8), sfx(["hullhit", "stagger", "foeboom"][Math.floor(Math.random() * 3)], null, 0.12 + 0.3 * F.quake));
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
  spacePose(m.mat, BREAKX.miss, F.shut > 3.2 ? F.missY - 260 : y, breakWay(BREAKX.miss)[1] + 40, Math.PI / 2, 0.05 - 0.12 * F.miss, 0.4 + F.miss * 0.5);
  if (was < 0.12 && F.miss >= 0.12) (scoreStrike("turn"), breakMate() && stageSub(breakPick("miss"), breakVoice(), 2), sfx("tailCreak", null, 1));
  if (was < 1 && F.miss >= 1) {
    scoreStrike("blow");
    sfx("foeboom", null, 0.9), sfx("hullhit", null, 0.8), sfx("clank", null, 0.9);
    if (!SET.steady) ((HELM.joltV[1] -= 2.2), (HELM.joltV[2] += 1.3));
    for (let i = 0; i < 3; i++) breakSpark(S.at[0] + 6 + i * 3, S.at[1] + 5, S.at[2] + (i - 1) * 4, 14);
  }
}
function breakFlyAfter(dt) {
  const F = BREAKF, H = HELM, S = SPACE.ship, v = S.vel; // prettier-ignore
  if (!F.on || H.kit !== PLACE.kit) return;
  // the way has walls: soft where it is wide, iron in the ribs and the bell
  const x = S.at[0], w = breakWay(x), wide = breakWide(x), hard = wide < 24, dy = S.at[1] - w[0], dz = S.at[2] - w[1], r = len2(dy, dz) || 1, in1 = (x > BREAKX.slit - 40 && x < BREAKX.clear - 30); // prettier-ignore
  if (in1 && Math.abs(S.at[1]) > 26) ((v[1] -= Math.sign(S.at[1]) * 60 * dt), (S.at[1] = Math.sign(S.at[1]) * Math.min(Math.abs(S.at[1]), 30)));
  if (r > wide) {
    const ny = dy / r, nz = dz / r, out = v[1] * ny + v[2] * nz; // prettier-ignore
    if (hard) {
      S.at[1] = w[0] + ny * wide;
      S.at[2] = w[1] + nz * wide;
      if (out > 0) ((v[1] -= ny * out * 1.25), (v[2] -= nz * out * 1.25));
      if (out > 13 && H.mercy <= 0 && !H.dead) helmHit(0, -ny, -nz, true);
      else if (out > 3 && !(F.scrape > 0)) ((F.scrape = 0.5), sfx("clank", null, 0.7), (H.joltV[1] += ny * 0.3), (H.joltV[2] += nz * 0.3), breakSpark(S.at[0] + 3, S.at[1] + ny * 4, S.at[2] + nz * 4, 8));
    } else {
      const pull = (r - wide) * 2.2 + Math.max(0, out) * 3;
      v[1] -= ny * pull * dt;
      v[2] -= nz * pull * dt;
    }
  }
  F.scrape = Math.max(0, (F.scrape || 0) - dt);
  // nobody turns round here
  if (x < F.x - 30) ((S.at[0] = F.x - 30), (v[0] = Math.max(0, v[0])));
  F.x = Math.max(F.x, x);
  if (F.spare && H.plates < FLY.plates && !H.dead) {
    F.spare = false;
    H.plates = FLY.plates;
    helmBreak(0);
    stageSub(breakCame("bett") && breakIs("end") !== "alone" ? "That was my plate, the one I put on for nothing. Now it's down to hers." : "There goes the plate Bett put on, nights. Under it she's whole.", breakCame("bett") && breakIs("end") !== "alone" ? breakSpeaker("bett") : null, 3.2);
  }
  if (H.hits !== F.hitsWas) ((F.hits += H.hits > (F.hitsWas || 0) ? 1 : 0), (F.hitsWas = H.hits));
  while (F.gate + 1 < BREAK_GATES.length && x > BREAK_GATES[F.gate + 1][1]) (F.gate++, factSet("break.gate", F.gate), QUEST.on && saveNow());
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
  (A[0] += (tx - A[0]) * (1 - Math.exp(-9 * dt))), (A[1] += vy), (A[2] += vz);
  spacePose(T.mat, A[0], A[1], A[2], clamp(vz / Math.max(dt, 1e-3) / 60, -0.5, 0.5), clamp(vy / Math.max(dt, 1e-3) / 60, -0.4, 0.4), clamp(vz / Math.max(dt, 1e-3) / 50, -0.6, 0.6));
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
  const fire = out * (0.75 + 0.25 * Math.sin(time * 5.1) * Math.sin(time * 3.3)) * (x < BREAKX.clear || x > BREAKX.pull - 100 ? 1 : 0.45);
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
    for (const q of [-3.6, 3.6]) spaceSprite(0, a - 14, b, c + q, a - 14, b, c + q, 5 + Math.sin(time * 31 + q) * 0.6, 0.9, 0.42, 0.12);
  }
  if (!F.whole.hidden) {
    const w = F.wat, m = F.whole.mat, P = [0, 0, 0]; // prettier-ignore
    for (let i = -1; i < 2; i++) (vset(P, w[0] + m[0] * i * 55, w[1] + m[1] * i * 55, w[2] + m[2] * i * 55), spaceLight(P[0], P[1], P[2], 150, 0.5, 0.3, 0.13), spaceSprite(0, P[0], P[1], P[2], P[0], P[1], P[2], 130, 0.075, 0.042, 0.016));
    vset(P, w[0] + m[0] * 87, w[1] + m[1] * 87, w[2] + m[2] * 87);
    // her eye: whole, or with a dark line through it, or none (js/82-eye.js)
    const eye = fact("eye.end") === "burnt" ? "none" : fact("eye.lens");
    if (eye === "cracked") for (const q of [-7, 7]) spaceSprite(0, P[0], P[1] + q, P[2] + q * 0.3, P[0], P[1] + q, P[2] + q * 0.3, 15, 0.8, 0.62, 0.36);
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
      for (let j = 0; j < 4; j++) spaceSprite(4, px, py, pz, px + (hash(s + j) - 0.5) * 14, py + (hash(s + j * 3) - 0.5) * 16, pz + (hash(s + j * 5) - 0.5) * 8, 0.3, 1.6, 0.8, 0.25);
    }
  // the living: strings of lamps, ship after ship, as far as there is anything
  if (F.live > 0.002) {
    const e = S.eye, L = breakLamps(); // prettier-ignore
    for (let i = 0; i < L.length; i += 7) {
      const on = clamp(F.live * 3.2 - L[i + 6], 0, 1);
      if (on <= 0) continue;
      const q = on * L[i + 4] * (0.85 + 0.15 * Math.sin(time * (0.5 + L[i + 4]) + i)), c = L[i + 5], x1 = e[0] + L[i], y1 = e[1] + L[i + 1], z1 = e[2] + L[i + 2]; // prettier-ignore
      spaceSprite(0, x1, y1, z1, x1, y1, z1, L[i + 3], (c ? 0.6 : 1) * 1.3 * q, (c ? 0.72 : 0.58) * 1.3 * q, (c ? 1 : 0.22) * 1.3 * q);
    }
    // you told them, from the Long Look: one lamp holds a door open for you, three long, and again
    if (fact("eye.signal") === "fleet" && F.over > 6.5) {
      const u = (F.over - 6.5) % 6.4, on = u < 4.8 && u % 1.6 < 1.1 ? 1 : 0.06, x1 = e[0] + 7500, y1 = e[1] + 240, z1 = e[2] - 260; // prettier-ignore
      spaceSprite(0, x1, y1, z1, x1, y1, z1, 85, 3 * on, 2.3 * on, 1.3 * on);
      spaceSprite(0, x1, y1, z1, x1, y1, z1, 520, 0.3 * on, 0.21 * on, 0.1 * on);
    }
    spaceSprite(0, e[0] + 7600, e[1] + 150, e[2], e[0] + 7600, e[1] + 150, e[2], 5200, 0.03 * F.live, 0.017 * F.live, 0.008 * F.live);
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
  STAGE.barsTo = 1;
}
function breakOver(dt) {
  const F = BREAKF, H = HELM, S = SPACE.ship, was = F.over; // prettier-ignore
  F.over += dt;
  const t = F.over, after = s => was < s && t >= s; // prettier-ignore
  // she glides; nothing asks anything of you. Your eyes are drawn on
  H.wish.fill(0);
  H.fire = H.trig = H.heavy = false;
  for (let i = 0; i < 3; i++) S.vel[i] += ((i ? 0 : 15) - S.vel[i]) * (1 - Math.exp(-0.7 * dt));
  const e = 1 - Math.exp(-(t < 2 ? 0.4 : 0.9) * dt);
  H.aim[0] -= spTurn(H.aim[0]) * e;
  H.aim[1] += (0.035 - H.aim[1]) * e;
  if (after(2.4)) sfx("adbreath", null, 0.6);
  if (after(5)) score("free", 6);
  F.live = smooth(clamp((t - 5) / 15, 0, 1));
  while (F.tell.length && t > F.tell[0][0]) {
    const [, who, words, secs, run] = F.tell.shift();
    if (words) stageSub(words, who, secs || 3);
    if (run) run();
  }
  if (!F.tell.length && !(F.end > 0)) F.end = t + Math.max(3.5, STAGE.subT + 1.5);
  if (F.end > 0 && t > F.end - 1.6 && STAGE.fadeTo) stageFade(0, 1.5);
  if (F.end > 0 && t > F.end) breakEnd();
}
function breakEnd() {
  const F = BREAKF;
  F.on = false;
  F.end = 0;
  HELM.on = false;
  STAGE.barsTo = 0;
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
      put(a + u * l, y - u * l * 0.1 + (big ? (j - 0.5) * 0.012 * (1 - 2 * Math.abs(u)) * 1.6 : (j - 0.5) * 0.002), big ? 30 + 26 * j : 24 + 14 * j, 0.55 + 0.6 * j, j > 0.9 ? 1 : 0, when + Math.abs(u) * 0.5);
    }
    put(a, y, big ? 700 : 190, big ? 0.075 : 0.05, 0, when);
  }
  for (let i = 0; i < 260; i++) { const h = k => hash(i * 3.3 + k * 9.1), a = (h(1) + h(2) + h(3) - 1.5) * 0.9; put(a, 0.05 - a * 0.09 + (h(4) + h(5) - 1) * 0.16, 17, 0.3 + 0.3 * h(6), h(7) > 0.8 ? 1 : 0, 0.5 + Math.abs(a) * 1.4 + h(8)); } // prettier-ignore
  return (BREAK_LAMPS = L);
}

// =====================================================================================================================
// ===== the last night: place "breaknight", the Gather with her table in it. Words and what stands there: content/grand/breakout.js =====
// =====================================================================================================================
// break.part: "" (nothing yet) "eve" (you go about) "dark" (the rings are out, or yours) "fly" (at your helm)
const BREAKN = { place: null, part: "", way: "", t: 0, lit: 0, litTo: 0, dim: 1, dimTo: 1, amber: 0, still: false, wave: 99, run: 0, gate: 0, gateTo: 0, busy: null, w: {}, c: "", drop: 0, groan: 0, uses: [], hf: null }; // prettier-ignore
const breakOn = () => !!PLACE && PLACE.id === "breaknight";
const breakWho = id => PEOPLE.find(p => p.id === id && p.feet);
const breakN = () => PLACE.night;
const breakTold = key => !fact("break.said." + key) && (factSet("break.said." + key), true);
const breakYesses = () => Object.keys(BREAK_STAND).filter(id => breakHere(id) && (breakAsked(id) === "yes" || breakWith(id) >= 2 || (fact("eye.signal") === "rack" && id !== "hadek")));
const breakFree = id => !!breakIs("end") && breakIs("chair") !== "kept"; // (is somebody's ring off, after all this? Asked by others: 80)
const breakTo = (text, id, secs) => stageSub(text, id ? breakSpeaker(id) : null, secs);

if (PLACES.gather && PLACES.gather.steps) {
  addPlaceSteps("breaknight", function* () {
    const P = yield* PLACES.gather.steps();
    yield;
    yield* breakSet(P);
    Object.assign(P, { name: "The Gather", fight: true, foes: [], uses: [], spawn: [48.2, -5.6, 1.1], ready: breakNightReady, tick: breakNightTick });
    fightReady(P);
    return P;
  });
  addLife("breaknight", () => ({ people: Object.keys(BREAK_EVE).filter(breakHere).map(id => ({ ...breakRow(id), x: BREAK_EVE[id][0], z: BREAK_EVE[id][1], yaw: BREAK_EVE[id][2] })), items: [], furniture: [], scenes: {} })); // prettier-ignore
  if (typeof BEDS === "object") BEDS.breaknight = BEDS.gather || BEDS.breakfly;
}

// ---------- in and out ----------
function breakGo() {
  const part = breakIs("part");
  if (part === "fly") return PLACE && PLACE.id === "breakfly" ? 0 : (placeStart("breakfly"), stageFade(0, 0), stageFade(1, 1.5));
  const go = () => (bodyPlace(...(part === "dark" ? BREAK_STARTS[breakIs("end")] || BREAK_STARTS.all : [48.2, -5.6, 1.1])), breakBegin());
  if (breakOn()) return BREAKN.place === PLACE && BREAKN.part ? 0 : breakBegin(); // (out of a save: you stand where you stood)
  if (!PLACES.breaknight) return void (breakSay("end", "all"), breakSay("part", "fly"), breakGo());
  if (!PLACE || !PLAYING) return void (placeStart("breaknight"), go());
  stageFade(0, 0.9);
  worldNear("breaknight", true);
  worldAfter(1, () => (hudTell("", 0.1), worldJoin("breaknight", { then: go })));
}
// where you stand when the rings are out, for each way
const BREAK_STARTS = { all: [58.4, 0, Math.PI], word: [49.2, 1.7, 0], chair: [48.2, 25.4, -2.4], alone: [9, 1.2, Math.PI] };
function breakNightReady() {
  const N = breakN(), L = PLACE.L, B = BREAKN; // prettier-ignore
  Object.assign(B, { place: PLACE, part: "", t: 0, lit: 0, litTo: 0, dim: 1, dimTo: 1, amber: 0, still: false, wave: 99, run: 0, gate: 0, gateTo: 0, busy: null, w: { n: 0 }, c: "", drop: 0, groan: 0, hf: null, sup: false, out: false, seen: 0, held: false, ringed: false }); // prettier-ignore
  // her ship is done: every piece in its place, the bridge open
  L.pieces.forEach(m => (m.hidden = false));
  L.crane.put(L.valve, GAT_X, 12.4, 5.55, 0), L.crane.put(L.lens, GAT_X, 30.95, 0, 0);
  L.lens.hidden = fact("eye.lens") === "none" || fact("eye.end") === "burnt";
  L.sheet.hidden = L.lit.hidden = L.gate.hidden = true;
  if (L.sleep) L.sleep.forEach(m => (m.hidden = true));
  if (L.weld) L.weld.on = 0;
  if (L.bowls) L.bowls.forEach(m => (m.hidden = true));
  L.crane.set(-2.2, 26, 8.6);
  // her lamps, from the east to the west: they go in that order
  const own = new Set([...N.bulbs, ...N.faces, ...N.sides, N.arc, N.bells, N.warm, ...L.core]);
  N.lamps = PLACE.rooms.filter(r => ["hall", "quay", "gallery", "mast", "ammet"].includes(r.name)).flatMap(r => r.lamps.filter(l => !own.has(l)).map(l => ({ l, x: l.x ?? l.at[0], k: breakLampK(L, l), was: -1 })));
  N.n = -1;
  for (const id in BREAK_EVE) { const p = breakWho(id); if (p) breakPut(id); } // prettier-ignore
  PLACE.doors.mast.locked = PLACE.doors.toll.locked = true;
  breakLights(1);
  breakUses();
}
// how bright each kind of lamp is tonight
const breakLampK = (L, l) => (L.floods.includes(l) ? 0.1 : l === L.shaft ? 0.8 : l === L.star ? 1 : L.high.includes(l) ? 0.7 : (L.hung || []).includes(l) ? 0.34 : l === L.mast2 ? 1 : 0.85);
// to their evening place at once
function breakPut(id) {
  const [x, z, yaw, steps, seat] = BREAK_EVE[id];
  jobPut(id, x, z, yaw, seat, 0);
  actorRun(id, steps, true);
}
// everybody to the table. `eat`: their hands do something
const BREAK_EATS = (s, side, i) => [["wait", 0.4 + hash(i * 3.7 + side) * 2], ["touch", 1, [s.x + (side ? -0.4 : 0.4), 0.84, s.z + (side ? -0.1 : 0.1)], [0, -1, 0], 0.7, 0.5, "pinch"], ["wait", 0.5], ["hold", 1, [-0.03, 0.42, 0.24], [0.2, 0.9, 0.2], [0, 0, -1], 0.6, 0.6], ["wait", 0.7], ["touch", 1, [s.x + (side ? -0.4 : 0.4), 0.84, s.z + (side ? -0.1 : 0.1)], [0, -1, 0], 0.7, 0.5, "pinch"], ["look", hash(i + side * 7) > 0.5 ? [39, 12, 0] : [BREAKT.x, 1.1, s.z + 1.2]], ["wait", 1 + hash(i * 1.9) * 2]]; // prettier-ignore
function breakSeatAll(eat = true) {
  for (const id in BREAK_SEATS) { const p = breakWho(id); if (!p) continue; const [side, i] = BREAK_SEATS[id], s = breakSeat(side, i); jobPut(id, s.x, s.z, s.yaw, s, 0); if (eat) actorRun(id, BREAK_EATS(s, side, i), true); } // prettier-ignore
  jobPut("toll", ...BREAKT.toll, null, 0);
  jobPut("hadek", ...BREAKT.hadek, null, 0);
  breakN().full.hidden = false;
}

// ---------- what begins ----------
function breakBegin() {
  const B = BREAKN, part = breakIs("part"); // prettier-ignore
  if (PLACE !== SCENES.place) sceneOpen();
  B.place = PLACE;
  if (part !== "dark" && !breakIs("out") && !ringWorn()) ringPut({ quiet: true });
  if (part === "dark") {
    B.lit = B.litTo = 1;
    breakSeatAll(false);
    return breakDark(breakIs("end"), true);
  }
  B.part = "eve";
  breakN().full.hidden = true;
  if (part === "eve") {
    B.lit = B.litTo = 1;
    hudLine(breakIs("ways") ? "The mast, the steam, her word, her chair" : "Ask who is with you, before supper");
    score("dread", 5);
    if (breakIs("out") && !ringWorn()) {
      // (a save from after the steam: your neck is bare, and they are eating)
      B.out = true;
      breakSeatAll(true);
      if (breakWho("bett")) jobPut("bett", 3.2, 2.2, 0, null, 0);
      hudLine("Past the table, quietly. Your ship is on the quay");
      score("hunt", 3);
    }
    return;
  }
  breakFirst();
}
// the lamps of the Whole, for the first time
function breakFirst() {
  const B = BREAKN;
  stageFade(0, 0);
  B.lit = B.litTo = 0;
  B.dim = B.dimTo = 0.45;
  jobPut("toll", ...BREAKT.toll, null, 0);
  const fork = () => (sfx("folkfork", [51, 1, -3], 1.6), typeof ringTone === "function" && ringTone(0.7)), oneBy = id => { const p = breakWho(id); if (p) personLook(p, [39, 15, 0]); }; // prettier-ignore
  score("none", 0.2);
  stagePlay({
    id: "breakfirst",
    shots: [
      { t: 5, from: [51.1, 1.32, 7.2, 51.1, 1.2, -3, 0.7], to: [51.1, 1.24, 6.2, 51.1, 1.25, -3, 0.66], hand: 0.4, start: () => stageFade(1, 2.2) },
      { t: 8.2, from: [55.6, 1.0, 6.6, 42, 9, 0, 1.12], to: [55.2, 1.3, 5.4, 40, 17, 0, 1.12], ease: "soft" },
      { t: 6.4, from: [51.6, 22, -19.6, 43, 8, 2, 1.05], to: [51.4, 17, -17.6, 44.5, 5, 2, 0.98], ease: "even" },
    ],
    beats: [
      [0.6, () => breakTo("Ten chairs, I said to Nell. She said, they're benches.", "toll")],
      [4.2, () => { const p = breakWho("toll"); p && actorRun("toll", [["hold", 1, [-0.06, 0.12, 0.36], [0, 0.6, 0.8], [0.6, 0, -0.6], 0.5, 0.55], ["touch", 1, [51.2, 0.8, -2.1], [0, -1, 0], 0.4, 0.5, "pinch"]]); }],
      [5.1, fork],
      [6.0, () => ((B.litTo = 1), score("wonder", 2), Object.keys(BREAK_EVE).forEach(oneBy))],
      [14.4, () => breakTo("Forty windows. Look at her. Somebody look at her with me.", "toll")],
      [16.4, () => stageTitle("The last night", "The Gather, twenty past nine", 4)],
    ],
    back: 1.2,
    done() {
      B.lit = B.litTo = Math.max(B.lit, 0.999), (B.dim = B.dimTo = 1);
      for (const id in BREAK_EVE) if (breakWho(id)) breakPut(id);
      bodyPlace(48.2, -5.6, 1.1);
      breakSay("part", "eve");
      hudLine("Ask who is with you, before supper");
      score("dread", 6);
      worldAfter(1, () => QUEST.on && saveNow());
    },
  }); // prettier-ignore
}

// ---------- what your hands can do ----------
// secs: how long you are at it (stand still, or it is nothing)
function breakUse(at, say, go, more = {}) {
  const u = { near: 1.8, ...more, at, say: () => (BREAKN.busy || TALK.on || stageHolds() ? "" : val(say)), go: () => {
    const secs = val(more.secs) || 0;
    if (!secs) return go();
    BREAKN.busy = { t: 0, secs, x: BODY.x, z: BODY.z, say: String(val(say)).split(/[,.(]/)[0], go, each: more.each, at: [...val(at)] };
    sfx("rattle", BREAKN.busy.at, 0.6);
  } }; // prettier-ignore
  PLACE.uses.push(u);
  return u;
}
function breakUses() {
  const B = BREAKN, D = PLACE.doors, N = breakN(), eve = () => B.part === "eve" && !B.sup, at = [0, 0, 0], nowhere = [0, -50, 0]; // prettier-ignore
  for (const k of ["mess", "rack", "ammet", "lines", "toll", "mast"]) if (D[k]) doorUse(D[k]);
  D.mast.guard = () => (B.part === "eve" ? "It's locked. There's a crawlway out of Ammet's" : "");
  // people
  for (const id in BREAK_EVE) {
    if (!breakHere(id)) continue;
    breakUse(() => { const p = breakWho(id); return p && !p.hidden ? vset(at, p.pos[0], p.neck.p[1], p.pos[2]) && at.slice() : nowhere; }, () => (id === "toll" && B.part === "dark" && B.tollReady ? "Speak to her" : eve() && !B.out && !(B.hf && id === "hadek") ? "Talk" : ""), () => (B.part === "dark" ? breakTollNow() : breakAsk(id)), { near: 2.2, name: () => breakSpeaker(id).name }); // prettier-ignore
  }
  // supper
  breakUse([50.1, 0.6, 1.7], () => (eve() && !B.out ? "Sit down to supper" : ""), breakSupper, { near: 2 });
  // Ammet's: the cutter, the pin, the grate
  breakUse([64.2, 1.1, -20.8], () => (eve() && !breakIs("cutter") ? "Take the long cutter" : ""), () => (breakSay("cutter"), (N.cutter.hidden = true), sfx("ironBack", null, 0.7), hudTell("Two arms long, and somebody has kept it sharp", 3)));
  breakUse([60.4, 0.95, -20.1], () => (eve() && !breakIs("pin") && !isFrom("thief") ? (isFrom("tinker") ? "File a pin" : breakIs("duct") ? "Take the pin out of the cup" : "") : ""), () => (breakSay("pin"), sfx("needle", null, 0.6), hudTell("A pin, thin as a hair", 2.5)), { secs: () => (isFrom("tinker") ? 3 : 0) });
  const grate = PLACE.L.grate3, open = PLACE.L.grate2; // prettier-ignore
  if (open) open.hidden = true;
  if (breakIs("grate")) grate.hidden = true;
  if (breakIs("cutter")) N.cutter.hidden = true;
  const knows = () => breakIs("duct") || breakIs("ways") || fact("eye.saw") || fact("eye.signal") === "rack" || (typeof ringKnows === "function" && ringKnows("mast"));
  for (const z of [-8.2, -7.9]) breakUse([65, 0.7, z], () => (grate.hidden || B.part !== "eve" ? "" : knows() ? "Pull the grate off" : "It won't move"), () => (knows() ? ((grate.hidden = true), breakSay("grate"), sfx("ironBack", [65, 0.6, -8], 0.9), sfx("clank", [65, 0.2, -8.4], 0.6)) : sfx("rattle", [65, 0.6, -8], 0.7)), { near: 1.7 }); // prettier-ignore
  breakUse([56.2, 1.1, 0.7], () => (eve() && D.mast.locked && (breakAsked("hadek") === "yes") ? "Hadek's key" : ""), () => ((D.mast.locked = false), doorSet(D.mast, true), sfx("cellIn", null, 0.8)), { near: 1.8 });
  // the mast's foot
  breakUse([60.75, 1.15, 0], () => (eve() && breakCuts() < 3 && !B.held ? (!breakIs("cutter") ? "This wants a cutter" : ["Cut the first strand", "Cut the second strand", "Cut the last strand"][breakCuts()]) : ""), () => (breakIs("cutter") ? breakCut() : sfx("ironHit", [61, 1, 0], 0.6)), { near: 1.9, secs: () => (breakIs("cutter") ? (breakIs("hadek.now") === "beside" ? 2.2 : 3.6) : 0), each: breakArc }); // prettier-ignore
  // the steam
  breakUse([61.7, 0.5, -29.4], () => (eve() && !B.out && ringOn() ? (breakIs("pin") || isFrom("thief") ? "Work the ring open, in the steam" : "Steam. She can't hear you here. It wants a thin pin") : ""), () => (breakIs("pin") || isFrom("thief") ? breakPin() : 0), { near: 2.2, secs: () => (breakIs("pin") || isFrom("thief") ? (isFrom("thief") ? 4 : 6) : 0), each: breakPinning }); // prettier-ignore
  // her room, her chair
  const room = () => (breakIs("key") || fact("folk.give.quill") ? "Quill's key" : isFrom("thief") ? "Pick the lock" : isFrom("tinker") ? "Lift the hinge pin" : ""); // prettier-ignore
  breakUse([41.5, 1.1, 21.9], () => (eve() && !B.out && D.toll.locked && room() ? room() : ""), () => ((D.toll.locked = false), doorSet(D.toll, true), sfx("cellIn", null, 0.7)), { near: 1.9, secs: () => (room() === "Quill's key" ? 0 : 4) });
  breakUse([50.1, 0.9, 27.8], () => (eve() && !B.out && !D.toll.locked ? "Sit down in her chair" : ""), breakChair, { near: 2 });
  // the way out: who lies there, who holds the gate, the lock
  breakUse([28.6, 0.6, -2.2], () => (B.run && B.pinned ? "Lift it off" : ""), breakLift, { near: 2.6, secs: () => (isFrom("hauler") || fact("folk.give.jory") ? 1.4 : 2.6) });
  breakUse(() => { const p = B.holder && breakWho(B.holder); return p ? [p.pos[0] - 0.2, 1.2, p.pos[2]] : nowhere; }, () => (B.run && B.gateHeld && BODY.x < 20.3 ? `Pull ${B.holder === "jory" ? "Jory" : "Hadek"} through` : ""), breakPull, { near: 2.3, secs: 1.8 }); // prettier-ignore
  breakUse([-0.7, 1.2, 0], () => (B.run || B.out ? "Into your ship" : B.part === "eve" ? "Not yet. She'd ring for you" : ""), () => (B.run || B.out ? breakAway() : 0), { near: 2 });
  if (D.tail) doorUse(D.tail);
}
const breakCuts = () => breakIs("cuts") || 0;
function breakAsk(id) {
  const p = breakWho(id);
  if (!p || TALK.on) return;
  delete SCENES.actors[id];
  if (!p.sitting) p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x);
  personLook(p, "you");
  talkOpen(p, BREAK_ASKS[id](), () => {
    p.look_ = null;
    if (BREAKN.part === "eve" && !BREAKN.sup) actorRun(id, [["wait", 1.2], ...(p.sitting ? [] : [["walk", [[BREAK_EVE[id][0], BREAK_EVE[id][1]]], 0.8, BREAK_EVE[id][2]]])], false, () => actorRun(id, BREAK_EVE[id][3], true)); // prettier-ignore
    if (breakYesses().length === 3 && breakTold("three")) worldAfter(1, () => hudTell("Three who would come. That is a crew", 3.5));
    if (QUEST.on) worldAfter(1, () => !TALK.on && !stageHolds() && saveNow());
  });
}

// ---------- the mast ----------
function breakArc(dt, k) {
  const N = breakN();
  N.arc.on = 0.5 + 0.7 * Math.random();
  if (Math.random() < dt * 14) (fxSparks([61.0, 0.9 + 0.4 * Math.random(), (Math.random() - 0.5) * 0.5], [-1, 0.6, (Math.random() - 0.5) * 2], 3), Math.random() < 0.4 && sfx("spark", [61, 1, 0], 0.5));
}
function breakCut() {
  const B = BREAKN, n = breakCuts() + 1, N = breakN(); // prettier-ignore
  breakSay("cuts", n);
  N.arc.on = 0;
  sfx("takensnap", [61.5, 3, 0], 1), sfx("folkheavy", [61.5, 1, 0], 1), stageShake(0.3 + 0.2 * n, 1.4);
  PLACE.L.ringLamps.forEach((m, i) => (m.hidden = i < n * 3));
  if (n === 3) return breakMastDown();
  if (n === 1) {
    const deaf = !!fact("folk.give.oru") || !!fact("folk.give.lisk"); // prettier-ignore
    worldAfter(1.3, () => breakTo(deaf ? "(Very far up, somebody has begun to sing. It is in your ring, in all the rings, and nothing else gets past it.)" : "That's my mast. ...Who is at my mast?", deaf ? "" : "toll", 4));
    if (!deaf && ringOn()) worldAfter(4.5, () => ringOn() && breakCuts() < 3 && ringRule({ id: "mast", secs: 55, line: "She counts. Cut", say: "Runner. Take your hands off it. I'll count, and I hate counting.", free: () => TALK.on || B.held || !!(B.hf && !B.hf.dead), spare: () => (bodyPlace(59, -1.5, 0.3), ringCalm(), worldAfter(3, () => breakTo("I can't. Not twice in one night. I can't.", "toll"))) })); // prettier-ignore
    B.held = true;
    worldAfter(3.2, breakHadekComes);
  }
  if (QUEST.on) worldAfter(0.6, () => !stageHolds() && saveNow());
}
// Hadek has heard the line go slack
function breakHadekComes() {
  const B = BREAKN, D = PLACE.doors.mast; // prettier-ignore
  D.locked = false;
  doorSet(D, true);
  const p = jobPut("hadek", 55.4, 0.1, 0, null, 0), yours = fact("folk.hadek") === "yours" || breakAsked("hadek") === "yes"; // prettier-ignore
  if (!p) return void (B.held = false);
  if (yours) breakSay("hadek.now", "beside");
  bodyGaze(p.head, 1.6);
  actorRun("hadek", [["walk", [[57.8, 0.2], [59.4, 0.9]], 1.3, 0]], false, () => {
    if (yours) return (say(p, "Low. Brace on the shoe. I've got the weight, you've got the edge.", 3), breakBeside(p));
    talkOpen(p, breakHadekMast(), () => {
      const h = breakIs("hadek.now");
      if (h === "beside") breakBeside(p);
      else if (h === "aside") (actorRun("hadek", [["walk", [[58, 3.6]], 0.8, -1.2], ["look", [62, 2, 0]]]), (B.held = false));
      else breakFight(p);
    });
  }); // prettier-ignore
}
function breakBeside(p) {
  BREAKN.held = false;
  ringCalm();
  actorRun("hadek", [["walk", [[60.5, 1.1]], 1, -0.35], ["set", "crouchWant", 0.35], ["touch", 1, [61.2, 1.15, 0.35], [1, 0, 0], 0.5, 0.7, "palm"], ["touch", 0, [61.2, 0.9, 0.5], [1, 0, 0], 0.5, 0.7, "palm"]]);
}
// he stands in the way. He goes down on his knees, never further, unless you do that
function breakFight(p) {
  const B = BREAKN;
  score("fight", 0.6);
  B.hf = foeMake({ kind: "hauler", x: p.x, z: p.z, yaw: p.yaw, name: "Hadek" }, 0, p);
  B.hf.breakMine = true;
  foeWake(B.hf, false);
  hudLine("Hadek stands in the way");
}
{
  const fall = foeFall;
  foeFall = (f, ...a) => (f.breakMine && !f.dead ? breakKnees(f) : fall(f, ...a));
}
function breakKnees(f) {
  if (f.dead) return;
  f.hp = 1;
  foeYield(f);
  score("dread", 2);
  hudLine("");
  worldAfter(1.3, () => {
    if (!breakOn()) return;
    talkOpen(f.p, breakHadekDown(), () => {
      const h = breakIs("hadek.now");
      BREAKN.held = false;
      if (h === "dead") {
        stageFade(0, 0.15), sfx("ironHit", null, 1), worldAfter(0.5, () => sfx("bodyFall", null, 0.9));
        worldAfter(2.4, () => (breakUnfoe(f), jobHide("hadek"), stageFade(1, 2), score("grief", 2), hudTell("It takes three. After that nobody is counting", 4)));
      } else if (h !== "up") breakSay("hadek.now", "down");
      if (h === "up") breakUnfoe(f), actorRun("hadek", [["walk", [[58, 3.4]], 0.6, -1.2]]);
      hudLine("The mast");
    });
  }); // prettier-ignore
}
// a foe is one of the people again
function breakUnfoe(f) {
  const p = f.p, i = PEOPLE.indexOf(f.body); // prettier-ignore
  if (i >= 0) PEOPLE.splice(i, 1);
  FOES.list = FOES.list.filter(q => q !== f);
  f.gone = f.off = f.dead = true;
  for (const m of [f.tool, f.tool2, f.tip, f.plate]) if (m) m.hidden = true;
  if (!PEOPLE.includes(p)) PEOPLE.push(p);
  BREAKN.hf = null;
  jobPut("hadek", p.x, p.z, p.yaw, null, 0);
}
function breakMastDown() {
  ringCalm();
  breakSay("end", "all");
  worldAfter(0.8, () => breakPicture("all"));
}

// ---------- alone: the pin, the hall, the quay ----------
function breakPinning(dt, k) {
  if (Math.random() < dt * 3) sfx("needle", null, 0.35);
  if (BREAKN.busy.n !== (BREAKN.busy.n = Math.floor(k * 3))) (sfx("cellIn", null, 0.4), breakTo(["The first tooth.", "The second. It scratches you, and you don't mind.", "The third."][BREAKN.busy.n] || "", "", 2));
}
function breakPin() {
  const B = BREAKN;
  ringOff("open");
  B.out = true;
  breakSay("out");
  sfx("cellFall", null, 0.6);
  hudTell("It lies on the crate, open, and its lamp goes on blinking. As long as it is in the steam she'll think you are thinking", 6);
  hudLine("Past the table, quietly. Your ship is on the quay");
  score("hunt", 3);
  breakSeatAll(true);
  if (breakWho("bett")) jobPut("bett", 3.2, 2.2, 0, null, 0);
  if (fact("folk.give.lisk")) worldAfter(3, () => breakLisk());
  if (QUEST.on) worldAfter(1, saveNow);
}
// Lisk sings (a hum, over and over, from where she is)
function breakLisk() {
  if (!breakOn() || BREAKN.gone) return;
  const p = breakWho("lisk");
  if (p && !p.hidden) sfx("folkhum", p.head ? [...p.head()] : p.pos, 1.2);
  worldAfter(6.2, breakLisk);
}
function breakSneak(dt) {
  const B = BREAKN;
  if (!B.out || B.part !== "eve" || stageHolds() || TALK.on || B.toldAlone) return;
  const h = breakWho("hadek"), room = roomAt(BODY.x, BODY.y + 1, BODY.z); // prettier-ignore
  if (h && !h.hidden && room && room.name === "hall") {
    const d = len2(BODY.x - h.x, BODY.z - h.z), far = (BODY.low > 0.5 ? 7 : 15) * (fact("folk.give.lisk") ? 0.7 : 1) * (isFrom("thief") ? 0.75 : 1), sees = d < far && useSees([...h.head()], USE_CAM.eye); // prettier-ignore
    B.seen = clamp(B.seen + (sees ? dt * (d < 6 ? 1.6 : 0.8) : -dt * 0.4), 0, 1);
    personLook(h, B.seen > 0.35 ? "you" : [39, 8, 2]);
    if (B.seen >= 1 && !B.caught) {
      B.caught = true;
      const soft = breakIs("hadek.soft") || fact("folk.hadek") || breakWith("hadek") >= 1; // prettier-ignore
      hudLine(soft ? "Hadek has seen you. He looks at the scales" : "Hadek has seen you. Walk");
      if (soft) (personLook(h, [39, 20, 0]), (h.face = Math.atan2(-h.z, 39 - h.x)));
      else actorRun("hadek", [["walk", [[47, 9.2], [39, 11.6], [31, 8.6], [27.6, 1.6]], 1.25, 0]], false, () => (B.stopHe = true));
    }
  }
  if (B.stopHe && h && BODY.x < 30 && len2(BODY.x - h.x, BODY.z - h.z) < 3.4) {
    B.stopHe = false;
    talkOpen(h, { start: "a", nodes: { a: { say: ["Where's your ring?", "...In the boiler room. Clever. She'll know in a minute."], opts: [["Then I've got a minute", "b"], breakFor("guard", "Report it. Slowly", "c"), ["Come with me", "d"]] }, b: { say: ["I should stop you. I'm a man at supper. I've been told to be a man at supper."], next: null }, c: { say: ["I'd have to find the form."], next: null }, d: { say: ["I'd only stand in your ship and hold something up. Go."], next: null } } }, () => (breakSay("hadek.soft"), hudLine("Your ship"), actorRun("hadek", [["walk", [[29, 0.2]], 0.7, 0]]))); // prettier-ignore
  }
  if (BODY.x < 15.5 && Math.abs(BODY.z) < 5.4 && !B.toldAlone) breakAloneRing();
}
// at the scales she misses you
function breakAloneRing() {
  const B = BREAKN;
  B.toldAlone = true;
  score("dread", 1);
  breakTo("Runner. You've left your ring in the steam. I can hear it boil.", "toll", 4);
  ringSound("count", 0.3);
  hudLine("The lock");
  worldAfter(5, () => breakOn() && breakPicture("alone"));
}

// ---------- supper: her word ----------
function breakSupper() {
  const B = BREAKN, N = breakN(), Y = breakYesses(); // prettier-ignore
  B.sup = true;
  hudLine("");
  stageFade(0, 0.5);
  worldAfter(0.7, () => {
    breakSeatAll(true);
    B.w = { n: 0 };
    B.up = Y.slice();
    const p = breakWho("toll"), eye = [50.32, 1.2, 1.7]; // prettier-ignore
    bodyPlace(49.6, 1.7, -0.9);
    if (breakWho("breakb")) breakWho("breakb");
    B.w.look = p;
    stageFade(1, 1.2);
    score("dread", 3);
    stagePlay({
      id: "breaksupper",
      shots: [
        { t: 4.4, from: [55.4, 2.5, 7.6, 50.4, 1, 1.6, 0.95], to: [54.6, 2.1, 6.4, 50.4, 1, 1.2, 0.9] },
        { t: 3, at: (k, t, cam) => breakSupperCam(cam, eye) },
      ],
      until: () => B.w.done && !TALK.on,
      beats: [[0.4, () => breakTo("Nell. Nell, sit. It's soup, it can't get any thicker.", "toll", 3)], [4.5, () => talkOpen(p, breakWordTalk(), () => (B.w.done = true))]],
      done(skipped) {
        if (skipped && TALK.on) ((TALK.done = null), talkShut());
        if (skipped && !B.w.done) breakUpAll();
        breakSay("end", "word");
        breakPicture("word");
      },
    }); // prettier-ignore
  });
}
// your eyes at the table: on whoever it is about
function breakSupperCam(cam, eye) {
  const B = BREAKN, to = (B.w.look && B.w.look.head && B.w.look.head()) || [51.1, 1.5, -3.1]; // prettier-ignore
  B.w.at ||= [...to];
  for (let i = 0; i < 3; i++) B.w.at[i] += (to[i] - B.w.at[i]) * 0.045;
  const x = B.w.at[0] - eye[0], y = B.w.at[1] - 0.08 - eye[1], z = B.w.at[2] - eye[2]; // prettier-ignore
  vset(cam.eye, eye[0], eye[1], eye[2]);
  Object.assign(cam, { yaw: Math.atan2(z, x), pitch: Math.atan2(y, len2(x, z)), roll: 0, fov: 0.92 });
}
// one of them gets up, and says it
function breakStand(n) {
  const id = BREAKN.up[n], p = breakWho(id); // prettier-ignore
  if (!p) return;
  delete SCENES.actors[id];
  personStand(p);
  personLook(p, breakWho("toll").head);
  sfx("cloth", p.pos, 0.8), sfx("ironHit", p.pos, 0.25);
  BREAKN.w.look = p;
  const T = TALK; // (their words come before hers: she answers them)
  breakTo(BREAK_STAND[id][0], id, 4);
  worldAfter(4.6, () => (BREAKN.w.look = breakWho("toll")));
}
function breakUpAll() { for (const id of BREAKN.up || []) { const p = breakWho(id); if (p && p.sitting) (delete SCENES.actors[id], personStand(p)); } } // prettier-ignore
function breakHadekWord() {
  const p = breakWho("hadek");
  if (!p) return;
  delete SCENES.actors.hadek;
  personLook(p, breakWho("toll").head);
  BREAKN.w.look = p;
  breakUpAll();
  worldAfter(5.5, () => (BREAKN.w.look = breakWho("toll")));
}

// ---------- the chair ----------
function breakChair() {
  const B = BREAKN;
  B.sup = true;
  B.c = "";
  hudLine("");
  stageFade(0, 0.5);
  worldAfter(0.7, () => {
    breakSeatAll(true);
    jobPut("toll", 41, 24.2, 1.2, null, 0), jobPut("hadek", 41, 23.6, 1.2, null, 0);
    doorSet(PLACE.doors.toll, true);
    const eye = [50.1, 1.22, 27.98], ap = { start: 0 }; // prettier-ignore
    B.w = { n: 0, look: null, at: [50, 1.0, 29.4] };
    bodyPlace(49.2, 26.4, 1.2);
    stageFade(1, 1.4);
    score("dread", 2);
    const he = breakWho("hadek"), she = breakWho("toll"); // prettier-ignore
    stagePlay({
      id: "breakchair",
      shots: [
        { t: 7.5, at: (k, t, cam) => breakSupperCam(cam, eye), eyesAt: true },
        { t: 7, at: (k, t, cam) => ((B.w.look = t < 4.4 ? he : she), breakSupperCam(cam, eye)) },
        { t: 3, at: (k, t, cam) => ((B.w.look = she), breakSupperCam(cam, eye)) },
      ],
      until: () => !!B.c && !TALK.on,
      beats: [
        [0.8, () => breakTo("It's still warm.", "", 2)],
        [2.2, () => [0, 1, 2, 3, 4, 5].forEach(i => worldAfter(i * 0.42, () => (ringSound("tone", 0.25), sfx("folkhum", [44 + i, 1.4, 24 + (i % 3) * 3], 0.12))))],
        [3.6, () => breakTo("Then you hear them. All of them. It's like putting your ear to a wall, and it's a house.", "", 4)],
        [6.4, () => (actorRun("hadek", [["walk", [[46.4, 26.2], [47.4, 28.2]], 1.3, 0]]), actorRun("toll", [["wait", 1.5], ["walk", [[45.6, 25.8], [47.4, 30.6], [49.8, 31.2]], 1.25, -1.5]]))],
        [9.2, () => say(he, "Whoever sits there, I work for. That's the whole trouble with me.", 4)],
        [14.6, () => talkOpen(she, breakChairTalk(), () => (B.c ||= "dark"))],
      ],
      done(skipped) {
        if (skipped && TALK.on) ((TALK.done = null), talkShut());
        B.c ||= "dark";
        breakSay("end", "chair"), breakSay("chair", B.c);
        jobPut("toll", 49.8, 31.2, -1.55, null, 0), jobPut("hadek", 47.4, 28.2, 0, null, 0);
        breakTollRing();
        breakPicture("chair");
      },
    }); // prettier-ignore
  });
}
// she shuts the last one round her own neck
function breakTollRing() {
  const p = breakWho("toll");
  if (!p || p.ring) return;
  actorRun("toll", [["all", ["hold", 1, [-0.1, 0.3, 0.13], [0.6, 0.6, 0.1], [0, 0, -1], 0.7, 0.6], ["hold", 0, [0.1, 0.3, 0.13], [-0.6, 0.6, 0.1], [0, 0, -1], 0.7, 0.6]], ["wait", 0.3], ["all", ["rest", 0, 0.9], ["rest", 1, 0.9]]]);
  worldAfter(0.8, () => (ringOnPerson(p), ringSound("there", 0.6), sfx("cellIn", p.pos, 0.9)));
}

// ---------- the picture: every amber light at once ----------
function breakPicture(way) {
  const B = BREAKN, kept = way === "chair" && B.c === "kept", N = breakN(), glow = () => ((B.dimTo = 0.03), (B.amberTo = 1), (B.bulbTo = 0), kept || ((B.litTo = 0), (B.litV = 0.7))); // prettier-ignore
  B.part = "pic";
  B.outNow = false;
  hudLine("");
  hudTell("", 0.1);
  if (BODY.low) KEYS.KeyC = false;
  // they are at the table, all of them, as they were
  const inRoom = way === "chair";
  const t0 = breakWho("toll"), h0 = breakWho("hadek"); // prettier-ignore
  const place = () => {
    const at = { toll: [t0.x, t0.z, t0.yaw], hadek: h0 && [h0.x, h0.z, h0.yaw], standing: way === "word" ? (B.up || []).filter(id => breakWho(id) && !breakWho(id).sitting) : [] }; // prettier-ignore
    if (way !== "word") breakSeatAll(false);
    if (inRoom) (jobPut("toll", ...at.toll, null, 0), jobPut("hadek", ...at.hadek, null, 0));
    if (["dead", "down", "beside", "aside", "up"].includes(breakIs("hadek.now")) && way === "all") breakIs("hadek.now") === "dead" ? jobHide("hadek") : jobPut("hadek", 60.2, 1.4, Math.PI, null, 0);
    for (const id in BREAK_SEATS) { const p = breakWho(id); if (p && p.sitting) (delete SCENES.actors[id], armLap(p, 0, 0.3), armLap(p, 1, 0.3)); } // prettier-ignore
    const L = way === "all" ? [56.8, 1.6, 0.4] : way === "alone" ? [20, 1.4, 0] : null; // prettier-ignore
    for (const id in BREAK_SEATS) { const p = breakWho(id); if (p) personLook(p, L || (inRoom ? [41, 1.5, 21] : t0.head)); } // prettier-ignore
    if (breakWho("lisk")) armHold(breakWho("lisk"), 1, [-0.08, 0.16, 0.3], [0.2, 0.75, 0.6], [0.7, 0, -0.7], 0.4, 0.55);
    if (way === "alone" && breakWho("bett")) jobPut("bett", ...(s => [s.x, s.z, s.yaw, s, 0])(breakSeat(...BREAK_SEATS.bett)));
  };
  place();
  const LEAD = { all: [2.6, "It stops. There was a note in this place, all the time. Now there isn't.", ""], word: [3.0, "To the letter, then. I never kept anything any other way.", "toll"], chair: [2.6, kept ? "" : "It's a hard chair. Good luck with it. ...Oh. You're getting up.", kept ? "" : "toll"], alone: [4.6, "I've thirty seconds. I ring, and you come back. They've all come back.", "toll"] }[way]; // prettier-ignore
  const lead = LEAD[0], out = lead + 5.4; // prettier-ignore
  const first = {
    all: { t: lead, from: [58.6, 1.5, -2.4, 62, 4.6, 0, 1.0], to: [58.9, 1.5, -2.0, 62, 6.5, 0, 1.0], shake: 0.5 },
    word: { t: lead, from: [52.4, 1.45, -1.2, 51.1, 1.45, -3.1, 0.7], to: [52.2, 1.4, -1.5, 51.1, 1.4, -3.1, 0.62] },
    alone: { t: lead, from: [52.5, 1.45, -1.2, 51.1, 1.45, -3.1, 0.7], to: [52.2, 1.4, -1.5, 51.1, 1.4, -3.1, 0.6] },
    chair: { t: lead, from: [51.5, 1.3, 28.2, 49.8, 1.2, 31, 0.8], to: [51.3, 1.25, 28.6, 49.8, 1.25, 31, 0.72] },
  }[way]; // prettier-ignore
  let dead = false;
  const kill = () => {
    if (dead) return;
    dead = B.outNow = true;
    B.amber = B.amberTo = 0;
    B.dim = B.dimTo = 0;
    B.bulb = B.bulbTo = 0;
    B.lit = B.litTo = 0.0;
    ringAllOut();
    if (ringWorn() && !RING.dead) ringOff("dead");
    score("none", 0.05);
    stageFade(0.25, 0.04), worldAfter(0.6, () => stageHolds() && stageFade(1, 2.6));
    if (SOUND.g && RING.near < 0.3) sfx("cellOutSoft", null, 0.5);
  };
  const flare = () => { for (const p of PEOPLE) if (p.ring) ((p.ring.fast = 1e9), (p.ring.t = 0)); for (const id in BREAK_SEATS) { const p = breakWho(id); if (p) personLook(p, [52.6, 1.35, 0.6]); } ringSound("count", 1); }; // prettier-ignore
  const near = way === "word" && ["bett", "breakb"].some(id => (B.up || []).includes(id)) ? BREAK_PIC.up : BREAK_PIC.a; // (on their feet they would stand before the first of these)
  score("none", 1.5);
  stagePlay({
    id: "breakpicture",
    shots: [
      { ...first, start: () => LEAD[1] && breakTo(LEAD[1], LEAD[2], 3) },
      // the lamps dip: what is left is what they wear
      { t: 3.2, from: near[0], to: near[1], ease: "even", start: glow },
      { t: 13.4, from: BREAK_PIC.b[0], to: BREAK_PIC.b[1], ease: "even" },
    ],
    beats: [
      [lead + 0.2, () => way === "alone" && breakTo("(She lays the fork down on the table. Flat, with her whole hand on it.)", "", 3)],
      [lead + 1.5, () => (B.still = true)],
      ...(kept ? [[out, flare], [out + 2, () => breakTo("Everybody up. To the quay. Now.", "", 2.5)], [out + 5, () => breakTo("They all turn their heads at the same moment. You hadn't said to whom.", "", 4)]] : [
        [out, kill],
        [out + 2.0, () => ((B.litTo = 0.55), (B.litV = 0.1))],
        [out + 6.6, () => ((B.still = false), breakThaw(way))],
        [out + 7.6, () => breakTo(way === "alone" ? "Go on, then. Quickly, before I'm myself again." : way === "chair" ? "(Nobody dares to be the first.)" : "Can you hear me? ...Say something, somebody.", way === "chair" ? "" : "toll", 3.5)],
      ]),
    ],
    done() {
      if (!kept) kill();
      B.still = false;
      B.lit = B.litTo = kept ? 1 : 0.55;
      B.dim = B.dimTo = kept ? 0.5 : 0.1;
      if (kept) B.amber = B.amberTo = 0.35;
      breakSay("end", way);
      breakSay("part", "dark");
      if (way === "alone") return breakAloneEnd();
      bodyPlace(...BREAK_STARTS[way]);
      breakDark(way);
      worldAfter(1.2, () => QUEST.on && !stageHolds() && saveNow());
    },
  }); // prettier-ignore
}
const BREAK_PIC = { up: [[51.15, 1.42, 4.4, 52.1, 1.4, 1.0, 0.86], [51.15, 1.38, 4.0, 52.1, 1.4, 0.5, 0.82]], a: [[50.5, 1.2, 3.6, 52.1, 1.14, 1.0, 0.86], [50.5, 1.18, 3.2, 52.1, 1.14, 0.5, 0.82]], b: [[51.1, 1.5, 5.7, 51.1, 1.16, -1, 0.95], [51.1, 1.44, 4.9, 51.1, 1.2, -1, 0.9]] }; // prettier-ignore
// who moves first, and what they do
function breakThaw(way) {
  const go = (t, id, steps) => worldAfter(t, () => breakOn() && breakWho(id) && !breakWho(id).hidden && actorRun(id, steps)); // prettier-ignore
  go(0, "lisk", [FOLK_POSE.neck, ["wait", 1.6], FOLK_POSE.low]);
  go(0.9, "oru", [["look", [51, 0.8, -1]], FOLK_POSE.neck]);
  go(1.4, "jory", [FOLK_POSE.chin, ["wait", 1], FOLK_POSE.neck]);
  go(1.9, "quill", [["look", breakWho("ammet") ? breakWho("ammet").head : null], FOLK_POSE.neck]);
  go(2.6, "nell", [["look", [52, 1.2, 0]], FOLK_POSE.heart]);
}

// ---------- after it: she, and then the yard ----------
function breakDark(way, again) {
  const B = BREAKN, kept = breakIs("chair") === "kept"; // prettier-ignore
  B.part = "dark";
  B.way = way;
  if (again) {
    if (!kept) (ringAllOut(), (B.lit = B.litTo = 0.55), (B.dim = B.dimTo = 0.1), (B.bulb = B.bulbTo = 0));
    else ((B.amber = B.amberTo = 0.35), (B.dim = B.dimTo = 0.5));
    if (way === "chair") (jobPut("toll", 49.8, 31.2, -1.55, null, 0), jobPut("hadek", 47.4, 28.2, 0, null, 0));
    if (breakIs("hadek.now") === "dead") jobHide("hadek");
  }
  const D = PLACE.doors;
  for (const k of ["mast", "toll"]) ((D[k].locked = false), doorSet(D[k], true));
  if (way === "alone") return breakAloneEnd();
  score(kept ? "dread" : "grief", 5);
  B.tollReady = true;
  B.groan = 0.01;
  hudLine("Orsa Toll");
  let t = 1.5;
  if (!kept) for (const id of ["lisk", "nell", "oru", "ammet", "bett"]) if (breakWho(id)) ((t += 5), worldAfter(t, () => B.tollReady && !TALK.on && say(breakWho(id), BREAK_AFTER[id][0], 3)));
  worldAfter(3.5, () => B.tollReady && !kept && breakLisk());
  // (if you don't go to her she says it without you)
  worldAfter(50, () => B.tollReady && !TALK.on && breakTollNow(true));
}
function breakTollNow(far) {
  const B = BREAKN, p = breakWho("toll"); // prettier-ignore
  if (!B.tollReady) return;
  B.tollReady = false;
  const go = () => (breakSay("toll", "aboard"), breakLabelGive(), worldAfter(0.5, breakFalls));
  if (far) return breakTo("Runner. There's a label for you on the table. Go. I'll hold the door from in there.", "toll", 4), worldAfter(4, go);
  personLook(p, "you");
  talkOpen(p, breakTollTalk(B.way), go);
}
function breakLabelGive() {
  if (!THINGS.breaklabel) return;
  gearGive("breaklabel");
}
if (typeof addThing === "function") addThing("breaklabel", { name: "Your label", get say() { return typeof breakLabel === "function" && breakIs("end") ? breakLabel() : "Paper, on a string."; }, kind: "keep", worth: 0, grip: ["palm"], make: m => (m.box(-0.045, 0, -0.03, 0.045, 0.003, 0.03, [0.74, 0.68, 0.54], { kind: "cloth" }), m.box(-0.03, 0.003, -0.012, 0.03, 0.004, -0.008, [0.2, 0.16, 0.14]), m.box(-0.03, 0.003, 0.004, 0.015, 0.004, 0.008, [0.2, 0.16, 0.14]), m.box(0.045, 0, -0.002, 0.13, 0.002, 0.002, [0.56, 0.5, 0.4], { kind: "cloth" })) }); // prettier-ignore

// who comes along: those who said yes, those on your side; and those who hadn't made up their minds, when it was done for all of them
function breakCrew(way) {
  const all = Object.keys(BREAK_SEATS).filter(breakHere), out = ["bett"]; // prettier-ignore
  for (const id of all) {
    if (id === "bett") continue;
    const a = breakAsked(id), w = breakWith(id); // prettier-ignore
    if (a === "yes" || w >= 2 || (way === "chair" && breakIs("chair") === "kept") || (way === "all" && (a === "later" || w >= 1)) || (way === "word" && a === "later")) out.push(id);
  }
  return out;
}

// ---------- the Gather comes apart ----------
const BREAK_OUT = [[46.4, -7.4], [39.4, -10.4], [31.8, -7.6], [28.2, -4.8], [23.4, -0.4], [19, -0.3]];
function breakFalls() {
  const B = BREAKN, way = B.way, N = breakN(), kept = breakIs("chair") === "kept", crew = breakCrew(way), h = breakIs("hadek.now"); // prettier-ignore
  breakSay("with", crew);
  B.crew = crew;
  // who will stand under the gate
  B.holder = h === "dead" ? "jory" : "hadek";
  if (way === "word" && !fact("folk.hadek") && breakAsked("hadek") !== "yes" && breakWith("hadek") < 1) ((B.holder = "jory"), breakSay("hadek", "whole"));
  if (!breakWho(B.holder)) B.holder = "";
  hudLine("");
  score("run", 1.2);
  const she = breakWho("toll");
  const set = () => {
    B.dimTo = 1.6; // (every lamp she has left, on what is left of the current)
    B.wave = 60;
    // she goes home over the bridge, with whoever goes with her
    jobPut("toll", 26.5, 0, 0, null, 5);
    actorRun("toll", [["walk", [[34.4, 0]], 1.15, 0], ["face", Math.PI], ["touch", 0, [34.9, 6.4, 0.9], [0, 0, 1], 0.7, 0.3, "palm"]]);
    const left = Object.keys(BREAK_SEATS).filter(id => breakWho(id) && !crew.includes(id)).concat(breakIs("hadek") === "whole" ? ["hadek"] : []);
    left.forEach((id, i) => (jobPut(id, 24.6 - i * 0.9 > 23.2 ? 24.6 - i * 0.9 : 22, i % 2 ? 0.4 : -0.4, 0, null, 5), actorRun(id, [["wait", i * 0.4], ["walk", [[34.6, i % 2 ? 0.3 : -0.3]], 1.2, 0], ["set", "hidden", true]])));
    crew.filter(id => id !== B.holder && breakWho(id) && !breakWho(id).hidden).forEach((id, i) => { const p = breakWho(id); if (p.sitting) personStand(p); }); // prettier-ignore
  };
  stagePlay({
    id: "breakfalls",
    shots: [
      { t: 3.4, from: [47.2, 0.5, -11.4, 41, 20, 0, 1.12], to: [47.4, 0.6, -11.8, 41, 24, 0, 1.12], shake: 0.7, start: set },
      { t: 6.2, from: [28.4, 7.4, 6.4, 33.4, 6, 0, 0.85], to: [30.2, 7.0, 4.4, 34.6, 6.3, 0, 0.72], shake: 0.12 },
    ],
    beats: [
      [0.2, () => (sfx("takensnap", [40, 26, -4], 1), sfx("foeboom", [40, 30, 0], 0.7), breakDrop(43, -13, 24), breakDrop(45.6, -9.4, 30))],
      [1.5, () => (sfx("runtear", [56, 20, 10], 0.9), breakDrop(49.6, -9, 27), breakDrop(41, -15, 22))],
      [4.6, () => breakTo("There was a door once. I had it the wrong way round.", "toll", 3.4)],
      [7, () => ((B.litTo = 1), (B.litV = 0.35))],
    ],
    done() {
      set();
      const T = breakWho("toll");
      jobPut("toll", 34.4, 0, Math.PI, null, 5);
      if (T) armTouch(T, 0, [34.9, 6.4, 0.9], [0, 0, 1], 0.3, 0.3, "palm");
      B.litTo = 1;
      B.litV = 0.35;
      breakRunOn();
    },
  }); // prettier-ignore
}
function breakRunOn() {
  const B = BREAKN, N = breakN(), at = BREAK_STARTS[B.way]; // prettier-ignore
  B.run = 0.001;
  if (B.way === "all") bodyPlace(55.4, -1.4, Math.PI);
  else if (B.way === "chair") bodyPlace(41, 20.6, -Math.PI / 2);
  else bodyPlace(49, -4.4, -2.4);
  hudLine("The quay. Your ship");
  N.pin.hidden = false;
  const who = ["quill", "breaka", "breakb", "oru"].find(id => B.crew.includes(id) && breakWho(id)) || ["quill", "breaka", "breakb"].find(id => breakWho(id)); // prettier-ignore
  B.pinned = who || "";
  if (who) {
    jobPut(who, 28.5, -3.1, 1.5, null, 0);
    const p = breakWho(who);
    p.crouchWant = 1;
    p.leanWant = 0.5;
    actorRun(who, [["touch", 1, [28.7, 0.36, -2.6], [0, -1, 0], 0.4, 0.4, "palm"], ["touch", 0, [28.3, 0.36, -2.6], [0, -1, 0], 0.4, 0.4, "palm"]]);
  }
  // the others run
  B.crew.filter(id => id !== who && id !== B.holder && id !== "hadek" && breakWho(id)).forEach((id, i) => {
    const s = [47.4 - (i % 3) * 1.2, -5.4 - (i % 2) * 1.1 - Math.floor(i / 3) * 0.8], end = [4.5 + (i % 4) * 1.6, i % 2 ? 2.6 : -1.8]; // prettier-ignore
    if (B.way === "chair") vset(s, 43 - i * 1.1, 18.4 - (i % 2) * 1.2);
    const way = B.way === "chair" ? [[33, 11.4], [28.4, 5.6], ...BREAK_OUT.slice(4)] : BREAK_OUT; // prettier-ignore
    if (id === "bett") return void (jobPut(id, 27, 0.4, Math.PI, null, 0), actorRun(id, [["walk", [...BREAK_OUT.slice(4), [2.4, 0.6]], 2.6, Math.PI], ["set", "hidden", true]]));
    jobPut(id, s[0], s[1], Math.PI, null, 0);
    actorRun(id, [["wait", i * 0.25], ["walk", [...way.map(([x, z], k) => [x + (hash(i * 3 + k) - 0.5) * 0.7, z + (hash(i * 5 + k) - 0.5) * (k > 3 ? 0.4 : 1)]), end], id === "oru" || id === "jory" ? 2.1 : 2.6, Math.PI]]);
  });
  if (B.holder) {
    jobPut(B.holder, 20.95, 0.75, Math.PI, null, 0);
    const p = breakWho(B.holder);
    p.crouchWant = 0.22;
    p.leanWant = 0.24;
    actorRun(B.holder, [["all", ["touch", 1, [20.4, 1.62, 0.45], [0, 1, 0], 0.4, 0.3, "palm"], ["touch", 0, [20.4, 1.62, 1.1], [0, 1, 0], 0.4, 0.3, "palm"]], ["look", [28, 1.4, -3]]]);
    B.gateHeld = true;
  }
  B.gateTo = 1;
  B.said = 0;
}
// something comes down there
function breakDrop(x, z, y = 24) {
  const N = breakN(), f = N.falls.find(q => !q.on) || N.falls.reduce((a, b) => (len2(a.at[0] - BODY.x, a.at[2] - BODY.z) > len2(b.at[0] - BODY.x, b.at[2] - BODY.z) ? a : b)); // prettier-ignore
  Object.assign(f, { on: true, v: 0, lies: false });
  vset(f.at, x, y, z);
  vset(f.turn, hash(x) * 3, hash(z) * 6, 0.5), vset(f.spin, 1.6 * hash(z + 1), 0.6, 2 * hash(x + 1) - 1);
  f.m.hidden = false;
}
function breakFallTick(dt) {
  for (const f of breakN().falls) {
    if (!f.on || f.lies) continue;
    f.v += 11 * dt;
    f.at[1] -= f.v * dt;
    for (let i = 0; i < 3; i++) f.turn[i] += f.spin[i] * dt;
    if (f.at[1] < f.flat) {
      f.at[1] = f.flat;
      f.lies = true;
      f.turn[0] = f.turn[2] = 0;
      const d = len2(f.at[0] - BODY.x, f.at[2] - BODY.z); // prettier-ignore
      sfx("foeboom", f.at, 0.8), sfx("clank", f.at, 1), stageShake(clamp(1.1 - d / 16, 0.08, 0.9), 0.7);
      fxSparks([f.at[0], 0.2, f.at[2]], [0, 1, 0], 8);
      if (d < 1.3 && !stageHolds()) ((BODY.vx += ((BODY.x - f.at[0]) / (d || 1)) * 5), (BODY.vz += ((BODY.z - f.at[2]) / (d || 1)) * 5));
    }
    breakMat(f.m, f.at, f.turn);
  }
}
function breakMat(m, at, t) {
  const cy = Math.cos(t[1]), sy = Math.sin(t[1]), cx = Math.cos(t[0]), sx = Math.sin(t[0]), cz = Math.cos(t[2]), sz = Math.sin(t[2]), M = m.mat; // prettier-ignore
  M[0] = cy * cz + sy * sx * sz, M[1] = cx * sz, M[2] = -sy * cz + cy * sx * sz; // prettier-ignore
  M[4] = -cy * sz + sy * sx * cz, M[5] = cx * cz, M[6] = sy * sz + cy * sx * cz; // prettier-ignore
  M[8] = sy * cx, M[9] = -sx, M[10] = cy * cx; // prettier-ignore
  for (let i = 0; i < 3; i++) (M[12 + i] = at[i]), (m.at[i] = at[i]);
}
function breakRunTick(dt) {
  const B = BREAKN, N = breakN(), was = B.run; // prettier-ignore
  B.run += dt;
  const t = B.run;
  B.wave = Math.max(BODY.x < 20 ? BODY.x + 18 : BODY.x + 11, 60 - t * 1.3);
  if (BODY.x > 21 && (B.drop -= dt) < 0) {
    B.drop = 1.0 + Math.random() * 1.1;
    const a = Math.atan2(BODY.vz, BODY.vx || -1), d = 5 + Math.random() * 6, x = BODY.x + Math.cos(a) * d + (Math.random() - 0.5) * 5, z = BODY.z + Math.sin(a) * d + (Math.random() - 0.5) * 5; // prettier-ignore
    if (x > 22 && x < 55 && Math.abs(z) < 20 && len2(x - 28.6, z + 2.6) > 2.6 && len2(x - 21, z) > 3 && len2(x - 39, z) > 7) breakDrop(x, z, 20);
  }
  if ((B.rumble = (B.rumble || 0) - dt) < 0) ((B.rumble = 1.6 + Math.random() * 2), stageShake(0.12 + 0.18 * Math.random(), 1.2), sfx(["tailCreak", "takencreak", "runtear", "creak", "hullhit"][Math.floor(Math.random() * 5)], [BODY.x + (Math.random() - 0.5) * 20, 12, BODY.z + (Math.random() - 0.5) * 20], 0.8)); // prettier-ignore
  while (B.said < BREAK_RUN.length && t > BREAK_RUN[B.said][0]) { const [, id, words] = BREAK_RUN[B.said++]; if (B.crew.includes(id) || (id === "hadek" && B.holder === "hadek")) breakTo(words, id, 2.6); } // prettier-ignore
  if (B.pinned && !B.pinSaid && len2(BODY.x - 28.6, BODY.z + 2.6) < 9) ((B.pinSaid = true), say(breakWho(B.pinned), "My foot. It's only my foot. Go on, go on.", 3));
  // past them
  if (B.pinned && BODY.x < 20) ((B.pinned = B.pinned), B.leftPin || ((B.leftPin = B.pinned), worldAfter(1.5, () => B.pinned && breakTo(fact("folk.give.nell") ? "I've got him! It's Dace! I've got the bar under it, go on!" : "(Somebody goes back. You hear iron ring twice on iron, and two people swearing.)", fact("folk.give.nell") && FOLK.dace ? "dace" : "", 3)))); // prettier-ignore
  if (B.gateHeld && !B.gateSaid && BODY.x < 26) ((B.gateSaid = true), say(breakWho(B.holder), B.holder === "jory" ? "Under. All of you. Chain's holding." : "Hinge. Holds. ...Under me. Come on, under me.", 3));
  // you have gone on, and he is still there
  if (B.gateHeld && BODY.x < 12) {
    B.gateHeld = false;
    const p = breakWho(B.holder);
    say(p, B.holder === "jory" ? "Good. You." : "Go on. Somebody has to stand there.", 2.5);
    worldAfter(1.4, () => { B.gateTo = 2; sfx("gateShut", [20.2, 1, 0], 1), sfx("foeboom", [20.2, 1, 0], 0.9), stageShake(0.7, 1); if (p) p.hidden = true; breakHeld("stayed"); }); // prettier-ignore
  }
}
const breakHeld = how => BREAKN.holder === "hadek" ? breakSay("hadek", how) : how === "stayed" ? breakSay("with", breakIs("with").filter(id => id !== "jory")) : 0;
function breakLift() {
  const B = BREAKN, id = B.pinned, p = breakWho(id); // prettier-ignore
  B.pinned = "";
  sfx("lift", null, 0.8), sfx("clank", [28.6, 0.2, -2.2], 1);
  breakN().pin.hidden = true;
  factAdd("break.lifted", 1);
  if (!breakIs("with").includes(id)) breakSay("with", [...breakIs("with"), id]);
  p.crouchWant = p.leanWant = 0;
  say(p, "You said you'd come back. No. You didn't say it. You just did.", 3);
  actorRun(id, [["rest", 0, 0.2], ["rest", 1, 0.2], ["walk", [[23.4, -0.5], [19, -0.4], [6, 1.6]], 2, Math.PI]]);
}
function breakPull() {
  const B = BREAKN, p = breakWho(B.holder); // prettier-ignore
  B.gateHeld = false;
  p.crouchWant = p.leanWant = 0;
  for (const i of [0, 1]) armRest(p, i, 0.2);
  personPlace(p, 19.2, 0.6, Math.PI);
  B.gateTo = 2;
  sfx("gateShut", [20.2, 1, 0], 1), sfx("foeboom", [20.2, 1, 0], 1), stageShake(0.8, 1);
  breakHeld("with");
  if (B.holder === "hadek") breakSay("with", [...breakIs("with").filter(id => id !== "hadek"), "hadek"]);
  say(p, B.holder === "jory" ? "...Thanks." : fact("folk.told.dace") ? "It's down. Nobody's under it? ...Dace is on this side. I looked. This time I looked." : "Who's got it? Who's got the gate? ...Nobody? It's down. It's just down.", 3.5);
  actorRun(B.holder, [["wait", 1], ["walk", [[9, 0.8], [5, 1.8]], 1.8, Math.PI]]);
}

// ---------- alone, the end of it: she lets you go ----------
function breakAloneEnd() {
  const B = BREAKN;
  B.part = "dark";
  B.out = true;
  B.run = 0;
  breakSay("with", ["bett"]), breakSay("toll", "let"), breakSay("hadek", "whole");
  if (breakWho("bett")) jobPut("bett", 4.4, 2.4, Math.PI, null, 0);
  bodyPlace(9, 1.2, Math.PI);
  B.lit = B.litTo = 0.8;
  B.dim = B.dimTo = 0.4;
  hudLine("Your ship");
  score("grief", 4);
  B.quake = 1;
  worldAfter(4, () => (sfx("tailCreak", [22, 4, 0], 0.9), stageShake(0.25, 1.5)));
  worldAfter(1.2, () => QUEST.on && !stageHolds() && saveNow());
}

// ---------- into your ship ----------
function breakAway() {
  const B = BREAKN;
  if (B.gone) return;
  B.gone = true;
  if (B.gateHeld) ((B.gateHeld = false), breakHeld("stayed"));
  if (!breakIs("hadek")) breakSay("hadek", breakIs("hadek.now") === "dead" ? "dead" : "stayed");
  hudLine("");
  breakSay("part", "fly");
  factSet("break.gate", 0);
  stageFade(0, 0.9);
  sfx("gateShut", null, 0.9);
  breakTo(B.way === "alone" ? "" : "Is that everybody? ...Then that's everybody. Shut it.", B.way === "alone" ? "" : "bett", 3);
  worldNear("breakfly", true);
  worldAfter(1.4, () => worldJoin("breakfly", { then: () => ((BREAKF.on = true), breakFlyReady(), stageFade(1, 1.6), worldAfter(2.5, () => QUEST.on && saveNow())) }));
}

// ---------- every frame ----------
function breakLights(now) {
  const B = BREAKN, N = breakN(), L = PLACE.L; // prettier-ignore
  const key = B.dim * 1e3 + B.wave * 7.77 + B.lit * 31.1;
  if (key === N.key && !now) return;
  N.key = key;
  for (const q of N.lamps) { const v = q.x > B.wave ? 0 : q.k * B.dim; if (v !== q.was) q.l.on = q.was = v; } // prettier-ignore
  // her windows, from below
  const k = B.lit * 6.2;
  N.lit.forEach((m, i) => (m.hidden = k < i + 0.6));
  L.core.forEach((l, i) => (l.on = clamp(k - i * 2, 0, 1) * 1.15));
  N.warm.on = B.part === "eve" || (B.part === "pic" && !B.outNow) ? 0 : clamp(k / 3, 0, 1) * (B.run || B.part === "falls" ? 1 : 1 - 0.6 * Math.min(1, B.dim));
  L.bellow.on = 0.35 * B.dim + 0.7 * clamp(k, 0, 1);
}
function breakNightTick(dt) {
  const B = BREAKN, N = breakN(); // prettier-ignore
  if (!N || !N.lamps) return;
  B.t += dt;
  const to = (v, a, r) => v + clamp(a - v, -r * dt, r * dt);
  const lw = Math.floor(B.lit * 6.2);
  B.lit = to(B.lit, B.litTo, B.litV || 0.125);
  if (B.part === "eve" && Math.floor(B.lit * 6.2) > lw) sfx("lightsOn", [41, 4 + lw * 4, 0], 0.55);
  B.dim = to(B.dim, B.dimTo, 0.6);
  B.amber = to(B.amber, B.amberTo ?? 0, 0.8);
  B.bulb = to(B.bulb ?? 1, B.bulbTo ?? 1, 1.6);
  breakLights();
  for (const l of N.bulbs) l.on = B.bulb * (B.wave < 51 ? 0 : 1);
  for (const l of N.sides) l.on = B.bulb * (B.wave < 51 || B.part !== "eve" ? 0 : B.sup ? 1 : 0.75);
  N.on.hidden = B.bulb < 0.3 || B.wave < 51;
  N.faces.forEach((l, i) => (l.on = B.amber * (0.86 + 0.14 * Math.sin(B.t * 2.1 + i * 1.7))));
  if (B.amber > 0.05) for (const p of PEOPLE) if (p.ring && p.ring.lit) p.ring.t = 0; // (nobody's blinks now: they all burn)
  // each of them carries its own
  for (const q of N.ambers) {
    const p = B.amber > 0.05 ? breakWho(q.id) : null, r = p && !p.hidden && p.ring && p.ring.lit ? p.ring : null; // prettier-ignore
    q.m.hidden = !r;
    if (!r) continue;
    const M = r.movers[0].mat, z = r.R * 1.06 + 0.02; // prettier-ignore
    q.m.mat.set(M);
    for (let i = 0; i < 3; i++) q.m.at[i] = q.m.mat[12 + i] = M[12 + i] + M[8 + i] * z;
  }
  if (B.busy) {
    const b = B.busy;
    b.t += dt;
    if (b.each) b.each(dt, b.t / b.secs);
    hudTell(`${b.say} ${Math.min(99, Math.floor((100 * b.t) / b.secs))} %`, 0.2);
    if (len2(BODY.x - b.x, BODY.z - b.z) > 0.7) ((B.busy = null), (N.arc.on = 0));
    else if (b.t >= b.secs) ((B.busy = null), (N.arc.on = 0), b.go());
  }
  if (B.hf && !B.hf.dead && B.hf.hp < 4) breakKnees(B.hf);
  breakSneak(dt);
  breakFallTick(dt);
  // the lines nobody walks tonight
  if ((B.part === "eve" || B.part === "dark") && !B.run && !stageHolds() && (B.creak = (B.creak ?? 14) - dt) < 0) {
    B.creak = (B.part === "dark" ? 4 : 17) + Math.random() * 8;
    sfx(["tailCreak", "takencreak"][Math.floor(Math.random() * 2)], [45, 18, -14], B.part === "dark" ? 0.9 : 0.4);
    if (B.part === "dark") stageShake(0.12, 1.4);
    else if (breakTold("creak")) worldAfter(1.5, () => hudTell("Somewhere up north a line groans. Nobody gets up to see to it", 4));
  }
  if (B.part === "eve" && !B.sup && !B.out && !TALK.on && !stageHolds() && (B.chat = (B.chat ?? 20) - dt) < 0) { B.chat = 22 + Math.random() * 16; const c = BREAK_CHAT[(B.chatN = (B.chatN ?? -1) + 1)]; if (c && breakWho(c[0])) say(breakWho(c[0]), c[1], 3); } // prettier-ignore
  if (B.run) breakRunTick(dt);
  if ((B.run || B.part === "dark") && BODY.x < 13 && !B.sefa && !stageHolds() && breakWho("lungsefa")) {
    B.sefa = true;
    say(breakWho("lungsefa"), "Nineteen, all in. I've counted, and Teo's counted. Come on, and mind the step.", 3.5);
    actorRun("lungsefa", [["wait", 3], ["walk", [[2.4, -0.6]], 1.5, Math.PI], ["set", "hidden", true]]);
  }
  // the gate
  const g = [2.76, 1.66, 0.06][B.gateTo];
  if (N.gate.at[1] !== g) { N.gate.at[1] = to(N.gate.at[1], g, B.gateTo === 2 ? 7 : 2.4); N.gate.mat[13] = N.gate.at[1]; } // prettier-ignore
  // the bells of the Whole, once she means it
  N.bells.on = B.run ? clamp((B.run - 6) / 20, 0, 1) * (0.8 + 0.2 * Math.random()) : 0;
}
// nobody dares to move: not a finger, not a breath
{
  const pose = personPose;
  personPose = (p, dt) => pose(p, BREAKN.still && breakOn() ? 0 : dt);
}

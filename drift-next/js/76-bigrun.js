// ===== Ren, the way out through the long hall, and the flight away (Run) =====
// The long hall (content/bigship.js, BIG_HALL) lies along her windows from your lock (x 5.5) to a dead launch in the stern (x 99). The gate from the ring is at x 50.
//   Ren comes from the west, between you and your ship, and every part of the fight takes you further from it: 1 the gate (steam), 2 the window (the hall's air),
//   3 the dark (their lamps). Then the hall shuts itself door by door, and you run all of it back. In peace nobody fights: you walk it between two rows of people.
//   A child may jam the gate: Ren stays behind it, and pulls the plates down from there.
// Your ship: place `bigaway`: helm, cast off, along her side under her guns or in her silence, out into the dark. There chapter C ends (BIG.over).
// Words in BIG (all of it reset by bigReady): fight "" "on" "jam" "over", phase 0..2, move (seconds since a part ended), win (seconds since the pane went), run (the hall shuts itself)

// ---------- the fight: numbers ----------
// what Ren may do in each part. The hot scrap off the bar is slow; everything else is a blow you can see coming
const REN_PHASES = [
  { blows: ["sweep", "back", "bigSlam"], casts: ["bigCombs", "wheel"], rest: [0.6, 1] },
  { blows: ["bigSlam", "sweep", "bigSlam", "back"], casts: ["bigBells", "bigCombs"], rest: [0.5, 0.9], say: "You feel that under your boots? That's the dark. It's a hand's width from here." },
  { blows: ["sweep", "bigSlam", "back"], casts: ["bigTwin", "bigCombs"], rest: [0.45, 0.8], say: "My mother froze in this hall. I know it without a lamp." },
]; // prettier-ignore
// where each part begins for her and for you, and where he keeps out of it
const REN_AT = [
  { ren: [44.6, 49.9], you: [52.4, 49.9], man: [55.8, 47] },
  { ren: [61.4, 49.9], you: [68.6, 48.6], man: [74.2, 47.8] },
  { ren: [80.8, 49.9], you: [87.2, 49.9], man: [85.9, 47.2] },
];
const REN_WEST = n => 2 + n, REN_EAST = n => 3 + n; // the plates that shut a part in (BIG_HALL.cuts)
const RUN_AIR = 14; // seconds the window stands open
// irons in the floor before the window that will not hold: what you hang on to when the air goes, [x, z]
const RUN_HOLDS = [[65.9, 50.4], [67.5, 50.3], [69.2, 50.4], [70.9, 50.3], [72.5, 50.4], [67.6, 51.6], [69.3, 51.7], [71, 51.6], [68.2, 52.8], [70.4, 52.8]]; // prettier-ignore
// Ren with the bar let down behind, its head on the floor: how you first see her
const REN_DRAG = [[0, -0.34, 0.76, 0.06, 2.75, -0.7, 0.12, 0.05], [1, -0.34, 0.76, 0.06, 2.75, -0.7, 0.12, 0.05]]; // prettier-ignore

// ---------- sounds of it ----------
Object.assign(SFX, {
  runair: k => (k.nz(6.6, 500, 260, 0.95, "bandpass", 0.5, 0, 0.2), k.nz(6.6, 2400, 900, 0.3, "bandpass", 1.4, 0, 0.1), k.tone("sine", 74, 40, 6.4, 0.35, 0, 0.3)),
  runsteam: k => (k.nz(2.6, 2600, 1500, 0.6, "bandpass", 0.5, 0, 0.12), k.tone("sine", 60, 34, 1.1, 0.7)),
  rundrag: k => (k.nz(0.55, 2300, 2700, 0.24, "bandpass", 3.5, 0, 0.1), k.tone("sawtooth", 212, 204, 0.5, 0.03, 0, 0.1, 1400)),
  runbar: k => { for (const [t, v, f] of [[0, 1, 620], [0.34, 0.6, 655], [0.56, 0.35, 640], [0.7, 0.2, 660]]) (k.tone("triangle", f, f * 0.985, 0.9, 0.34 * v, t), k.tone("triangle", f * 2.76, f * 2.7, 0.5, 0.16 * v, t), k.nz(0.05, 3000, 900, 0.4 * v, "bandpass", 0.8, t)); }, // prettier-ignore
  runplate: k => (k.tone("sine", 66, 24, 1.1, 1), k.nz(0.3, 900, 90, 0.8), k.tone("triangle", 131, 122, 1.5, 0.2, 0.03)),
  rungrind: k => (k.nz(1.1, 420, 300, 0.4, "bandpass", 2, 0, 0.1), k.tone("sawtooth", 48, 41, 1.1, 0.12, 0, 0.1, 500)),
  runtear: k => (k.nz(1.5, 1600, 200, 0.8, "bandpass", 0.8, 0, 0.02), k.tone("sawtooth", 190, 46, 1.3, 0.22, 0, 0.02, 1200), k.tone("sine", 52, 26, 1.6, 0.9, 0.1)),
  rungun: k => (k.tone("sine", 88, 30, 0.7, 0.8), k.nz(0.35, 700, 120, 0.6, "lowpass", 0.7)),
  runlamps: k => { for (let i = 0; i < 5; i++) k.tone("sine", 392 * [1, 1.2, 1.5, 1.8, 2][i], 392 * [1, 1.2, 1.5, 1.8, 2][i], 1.6, 0.05, i * 0.13, 0.05); }, // prettier-ignore
}); // prettier-ignore

// ---------- what the hall needs besides its walls (content/bigship.js calls it while the place is made) ----------
function* runDress(r, movers, L) {
  for (const [x, z] of RUN_HOLDS) {
    for (const q of [-0.13, 0.13]) r.box(x + q - 0.022, 0, z - 0.022, x + q + 0.022, 0.62, z + 0.022, BIGC.old, { wear: 1, solid: false });
    r.box(x - 0.155, 0.6, z - 0.024, x + 0.155, 0.648, z + 0.024, BIGC.ochre, { wear: 1, solid: false }), r.box(x - 0.2, 0, z - 0.07, x + 0.2, 0.025, z + 0.07, 15, SOFT);
  }
  // the pin of the gate, in a small hand
  L.pin = new Mover("gatepin", r, [0, -9, 0]);
  L.pin.box(-0.016, -0.17, -0.016, 0.016, 0.13, 0.016, [0.62, 0.55, 0.45], { wear: 1, solid: false }), L.pin.box(-0.05, 0.12, -0.02, 0.05, 0.15, 0.02, BIGC.ochre, { wear: 1, solid: false });
  (L.pin.hidden = true), movers.push(L.pin);
  // loose things that go where the air goes
  L.loose = Array.from({ length: 26 }, (_, i) => {
    const h = k => hash(i * 5.7 + k * 2.1), m = new Mover("loose", r, [0, -9, 0]), s = 0.05 + 0.13 * h(1), c = [BIGC.rust, BIGC.bone, BIGC.ash, BIGC.ochre][i % 4]; // prettier-ignore
    if (i % 3 === 1) m.box(-s * 1.7, -0.008, -s * 1.3, s * 1.7, 0.008, s * 1.3, c, { kind: "cloth", solid: false });
    else (m.box(-s, -s * 0.5, -s * 0.7, s, s * 0.5, s * 0.7, c, SOFT), i % 3 && m.box(-s * 1.2, -0.012, -0.012, s * 1.2, 0.012, 0.012, 15, SOFT));
    m.mat = matMove(0, -9, 0);
    m.hidden = true;
    movers.push(m);
    return m;
  });
  yield;
  if (typeof crowdSteps !== "function") return;
  yield* crowdSteps(["lamp", "high", "stand"]);
  L.watch = []; // who stands on the gallery, by piece of it
  const G = BIG_HALL.gallery;
  for (const [w, n] of [4, 5, 9, 11, 13].entries()) {
    const [a, b] = BIG_HALL.walks[w], row = []; // prettier-ignore
    for (let i = 0; i < n; i++) {
      const u = i + w * 20, x = lerp(a + 1, b - 1, (i + 0.5) / n) + (hash(u * 3.1) - 0.5) * 0.7, rib = Math.round((x - 5.5) / 5.5) * 5.5 + 5.5; // prettier-ignore
      const c = crowdPut(r, movers, { x: Math.abs(x - rib) < 0.42 ? rib + 0.6 : x, z: 46.02 - 0.12 * hash(u), y: G, yaw: Math.PI / 2 + (hash(u * 7) - 0.5) * 0.5, look: (i * 3 + w) % 8 === 7 ? 2 : i * 3 + w, name: "watch" + w }); // prettier-ignore
      ((c.on = c.lit = false), crowdPlace(c), row.push(c));
      if (i % 4 === 3) yield;
    }
    L.watch.push(row);
  }
  yield;
  // two rows on the floor, for whoever goes home in peace: a way of three metres between them
  L.rows = [];
  for (let i = 0; i < 34; i++) {
    const q = i % 2 ? 1 : -1, x = 45.6 - (i >> 1) * 2.05 - 0.5 * hash(i * 3), z = 49.9 + q * (1.62 + 0.5 * hash(i * 7.7)); // prettier-ignore
    if (BIG_HALL.cuts.some(k => Math.abs(k - x) < 0.6) || x < 11) continue;
    const c = crowdPut(r, movers, { x, z, yaw: (q * -Math.PI) / 2 + (hash(i * 5) - 0.5) * 0.4, look: (i * 5 + (i >> 3)) % 8, name: "row" + (i >> 3) });
    ((c.on = false), (c.q = q), crowdPlace(c), L.rows.push(c));
    if (i % 5 === 4) yield;
  }
}
// everybody of mine in the hall: { watch: [five rows], rows: [] }
const runCrowd = () => ({ watch: PLACE.L.watch || [], rows: PLACE.L.rows || [] });
function runShow(list, on, lit) {
  for (const c of list || []) ((c.on = on), lit !== undefined && (c.lit = lit), crowdPlace(c));
}

// ---------- the hall, every frame ----------
function bigSpine(dt) {
  const R = BIG, f = bigFoe("ren"); // prettier-ignore
  runMoves(dt);
  if (!f) return;
  if (R.peace) return runWalk(dt);
  if (R.run) return runHall(dt);
  if (R.fight === "on") return renTick(f, dt);
  if (R.fight === "last") return runKnees(f, dt);
  if (R.pin) return runPin(dt);
  if (!bigIn(BIG_SPINE)) return;
  R.left = true;
  if (R.turn || R.mourn) return;
  if (R.fight === "over" || R.fight === "jam") return runGo(R.fight === "jam" ? "jam" : "quiet"); // (a save made in the hall)
  if (BODY.z < 46.3 || BODY.y > 1) return;
  if (R.kid === "friend" && !R.alarm && !fact("big.alarm")) {
    if (Math.abs(BODY.x - 50) > 1.6 || BODY.z > 47.6) runJam();
    return;
  }
  runEnter(f);
}
// plates, shutters, cloths of wind, lamps along the gallery: what goes on whoever is there
function runMoves(dt) {
  const R = BIG, L = PLACE.L; // prettier-ignore
  for (const m of L.shuts || []) if (m.k !== m.go) {
    ((m.hidden = false), (m.v = (m.v || 0) + 9 * dt), (m.k = Math.min(1, m.k + m.v * dt * (m.slow || 0.32))));
    m.at[1] = lerp(BIG_HALL.up, 0.82, m.k);
    if (m.k === 1) (sfx("runplate", [m.mid, 2, 54.5], 0.8), stageShake(clamp(0.5 - Math.abs(BODY.x - m.mid) * 0.03, 0, 0.4), 0.4));
  }
  for (const [i, l] of (L.folk || []).entries()) l.on += ((R.folkOn && R.folkOn[i] ? R.folkOn[i] * (0.93 + 0.07 * Math.sin(R.t * 3 + i)) : 0) - l.on) * Math.min(1, dt * 2.5);
  if (R.wheelV) (spacePose(L.wheel.mat ||= matMove(...L.wheel.at), 89.6, 1.25, 45.42, 0, 0, 0), runSpin(L.wheel.mat, (R.wheelA = (R.wheelA || 0) + R.wheelV * dt)));
}
const runSpin = (M, a) => { const c = Math.cos(a), s = Math.sin(a); (M[0] = c), (M[1] = s), (M[4] = -s), (M[5] = c); }; // prettier-ignore
const runFolk = (i, k) => ((BIG.folkOn ||= [0, 0, 0, 0, 0]), (BIG.folkOn[i] = k));
// words from somebody you can't see well
const RUN_WHO = {
  ren: { name: "Ren", voice: "low", id: "ren" },
  pipes: { name: "The pipes", voice: "old", id: "vada" },
  man: { name: "The man", voice: "mid", id: "man" },
  up: { name: "Somebody on the gallery", voice: "old", id: "bigq1" },
};
const runCall = (who, words, at) => say({ ...RUN_WHO[who], at: at || [BODY.x + 6, 3.4, 46] }, words, 3); // prettier-ignore

// ---------- how Ren comes in ----------
function runEnter(f) {
  const R = BIG, L = PLACE.L, first = !R.met2; // prettier-ignore
  R.fight = "on";
  R.met2 = true;
  R.phase = -1;
  R.jam = true; // (the gate has shut behind you and stays so)
  bigNear(true);
  doorSet(PLACE.doors.gate, false);
  if (BODY.x > 56 || BODY.x < 46 || BODY.z < 46.6) (bodyPlace(clamp(BODY.x, 50.4, 53), 48.4, Math.PI), vset(MOVE.ok, BODY.x, 0, BODY.z), vset(MOVE.ok2, BODY.x, 0, BODY.z)); // prettier-ignore
  foeBack(f, 35.4, 49.9, 0);
  Object.assign(f, { hp: FOE_KINDS.ren.hp, awake: true, state: "go", t: 0, led: { to: [...REN_AT[0].ren], v: 1.5 }, blow: { keys: REN_DRAG }, lock: 0, dropped: null, lx: BODY.x, lz: BODY.z });
  if (R.man === "with" && len2(bigWho("man").pos[0] - BODY.x, bigWho("man").pos[2] - BODY.z) > 5) (bigPut(bigWho("man"), BODY.x + 1.5, clamp(BODY.z + 1.1, 47, 52.6), Math.PI), mateStart(bigWho("man")));
  for (const q of R.foes) if (q !== f && !q.dead && !q.off && !bigIn(BIG_SPINE, q.p.x, q.p.z)) (foeBack(q, q.post.x, q.post.z, q.post.yaw), Object.assign(q, { awake: false, wary: false, state: "idle", wayN: 0, stay: 1.5 })); // prettier-ignore
  const out = i => () => L.p[i].on && ((L.p[i].on = 0), sfx("lightsOut", L.p[i].at, 0.8));
  hudLine("");
  score("dread", 1);
  if (typeof crowdPlace === "function") runShow((L.watch || [])[2], true, false);
  stagePlay({
    id: "ren",
    secs: 8.4,
    beats: [
      [0.1, () => (sfx("slam", [50, 1.4, 44.9], 1), stageShake(0.4, 0.4))],
      [0.5, out(4)], [0.85, out(3)], [1.2, out(2)], [1.5, out(8)], [1.7, out(7)], [2.6, out(0)],
      [2.2, () => (hudLine("Somebody is coming down the hall"), R.man === "with" && say(bigWho("man"), "That's Ren. ...Don't let the bar touch you.", 2.4))],
      [4.4, () => say(f.p, "Runner. He came to us. You came to take.", 3)],
      [7.6, () => say(f.p, "This gate is mine. Eleven years.", 2)],
    ],
    // (she comes to where you are, not to where a camera wants her: near you, or hit, she does not talk on)
    tick: (t, dt) => {
      if (R.fight !== "on" || R.phase >= 0 || FIGHT.down) return;
      const d = len2(f.p.x - BODY.x, f.p.z - BODY.z);
      if (f.led) runPair(f.led.to, clamp(BODY.x - 4.5, REN_AT[0].ren[0] - 4, REN_AT[0].ren[0] + 2), clamp(BODY.z, 47.6, 52.4));
      if (t > 1.6 && d < 3.8) return stageStop();
      if (f.p.v > 0.3) {
        const W = f.W, d = f.tool.reach; // prettier-ignore
        if ((R.dragT = (R.dragT || 0) - dt) < 0) ((R.dragT = 0.5), sfx("rundrag", f.p.pos, 0.9));
        for (let i = 0; i < 2; i++) fxSpark(W.p[0] + W.x[0] * d, 0.05, W.p[2] + W.x[2] * d, -1.4, 0.9, 0, 1.7, 0.4);
      }
    },
    done: () => {
      if (R.fight !== "on" || PLACE.L !== L) return;
      // the bar goes down on the plates, and what lamps there are come on again
      sfx("slam", f.p.pos, 1), stageShake(0.45, 0.4);
      for (const [i, on] of [0.75, 1, 0.8, 0.8, 1, 0.7, 0.7, 0.7, 0.7].entries()) L.p[i].on = on;
      renPhase(0);
      FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 1);
      if (first) hudTell(PLAYWITH.now === "touch" ? "Ren keeps the gate. Dodge out of the way of the bar, then answer." : "Ren keeps the gate. Get out of the bar's way, then answer: after a blow she stands open.", 5);
    },
  }); // prettier-ignore
}
// (a pair, written over)
const runPair = (o, a, b) => ((o[0] = a), (o[1] = b));

// ---------- the parts of the fight ----------
function renPhase(n) {
  const R = BIG, L = PLACE.L, f = bigFoe("ren"), P = REN_PHASES[n]; // prettier-ignore
  Object.assign(R, { phase: n, partT: R.t, move: 0, win: 0, half: false, crack: n ? R.crack : 0, slams: 0, pane: 0, paned: null, wrist: false, up: 0, save: 0, saved1: false, asked2: false, asked3: false, shotN: FIGHT.stats.shots });
  L.pane && n === 1 && ((L.pane.hidden = false), L.cracks.forEach((m, i) => (m.hidden = i !== Math.min(2, (R.crack || 0) - 1))));
  stageActStop(), handFree(-1, 0.2);
  R.iron = -1;
  R.held2 = false;
  renPhaseAgain();
  f.K = { ...FOE_KINDS.ren, blows: P.blows, casts: P.casts, rest: P.rest };
  f.led = null;
  Object.assign(f, { blowN: 0, castN: -1, castT: 2.2, awake: true, dropped: null, blow: null, state: "think", t: 0, wait: 0.7, stepT: 0, lx: BODY.x, lz: BODY.z });
  for (const i of [0, 1]) foeGrip(f, i);
  if (P.say) say(f.p, P.say, 3.4);
  hudLine(n === 2 ? "The wheel that lifts the plates is behind her" : "");
  score("boss", 2);
  // who watches: the piece of the gallery over you, first without a light
  (L.watch || []).forEach((row, i) => runShow(row, i === n + 2, false));
  for (let i = 0; i < 5; i++) runFolk(i, 0);
  if (n === 2) (L.p.forEach((l, i) => (l.on = i > 6 ? 0.16 : 0)), sfx("lightsOut", [88, 3, 50], 1), worldAfter(2.4, () => R.phase === 2 && hudTell("Dark. Watch for the hot edge of the bar.", 3.4)));
  else L.p.forEach(l => (l.on = n ? 1.15 : 0.85));
}
// the plates of a part, as they stand while it is fought
// (the west one waits until you and she are both on this side of it: nobody is put anywhere)
const renPhaseAgain = () => PLACE.L.cuts.forEach((m, i) => ((m.go = i === REN_EAST(BIG.phase) || i === REN_WEST(BIG.phase) - 1 || (i === REN_WEST(BIG.phase) && renBeyond(m)) ? 1 : 0), (m.rate = 0)));
const renBeyond = m => BODY.x > m.x + 0.9 && bigFoe("ren").p.x > m.x + 0.9;
const renFloor = () => (BIG.phase < 2 ? (FOE_KINDS.ren.hp * (2 - BIG.phase)) / 3 : 0.8);
{
  // while it is a fight no lucky blow ends her: what comes after each part is yours to choose. On her knees she is as easily killed as anybody
  const hurt = foeHurt, write = toolWrite; // prettier-ignore
  foeHurt = (f, n, dir, at, head, through) => {
    if (f.kind === "ren" && BIG.fight === "last" && BIG.t < BIG.lastT + 0.9) return; // (what was still flying)
    if (f.kind === "ren" && BIG.fight === "last") return BIG.rising ? undefined : hurt(f, 99, dir, at, head, true); // (one is enough, and everybody saw it)
    if (f.kind !== "ren" || BIG.fight !== "on") return hurt(f, n, dir, at, head, through);
    if (BIG.phase < 0) return (stageStop(), hurt(f, Math.min(n, 2), dir, at, head, through)); // (you shoot first: then there is nothing more to say)
    if (BIG.save || BIG.pane || (BIG.move && !BIG.win)) return;
    if (BIG.win) return BIG.win > 0.6 && BIG.win < RUN_AIR ? hurt(f, 99, dir, at, head, true) : undefined; // (she hangs at the window with one hand)
    const room = f.hp - renFloor() + 0.01, back = Math.cos(f.p.yaw) * dir[0] + Math.sin(f.p.yaw) * dir[2] > 0.2; // prettier-ignore
    if (room > 0) hurt(f, Math.min(n * (f.awake ? 1 : 0.5), room / (back ? 1.6 : 1)), dir, at, head, through);
    if (f.hp < renFloor() && !f.dead) f.hp = renFloor();
  };
  // led: Ren walks where a scene sends her, { to: [x, z], v }, and thinks of nothing else
  const think = haulerStep;
  haulerStep = (f, dt, d) => {
    if (!f.led) return think(f, dt, d);
    const l = len2(f.p.x - f.led.to[0], f.p.z - f.led.to[1]);
    if (l < 0.3) f.ways = 0;
    else if (!f.ways) navWay(f, ...f.led.to);
    Object.assign(f, { state: "go", t: 0, fast: f.led.v * clamp(0.35 + l * 1.4, 0, 1), castT: 99, stepT: 99, charge: 0 });
    if (f.led.blind) f.see = false;
  };
  // a bar that is out of her hands lies where it lies
  toolWrite = f => {
    if (f.dropped) for (const k of ["p", "x", "y", "z"]) vcopy(f.W[k], f.dropped[k]);
    write(f);
    if (f.dropped && f.tip) f.tip.hidden = true;
  };
}
function renTick(f, dt) {
  const R = BIG, L = PLACE.L, n = R.phase, max = FOE_KINDS.ren.hp; // prettier-ignore
  if (n < 0) return void (STAGE.on || (f.led ? renPhase(0) : 0));
  const west = L.cuts[REN_WEST(n)];
  if (!west.go && !R.win && renBeyond(west)) ((west.go = 1), sfx("lift", west.at, 1));
  if (f.dead) return renDown("dead");
  // she follows you in under the plate: whoever loses sight of you right in its opening would stand there for good
  if (n && !west.go && !R.win && !R.pane && !R.move && BODY.x > west.x + 2 && f.p.x < west.x + 1.3 && f.p.x > west.x - 1.2) {
    if ((R.held = (R.held || 0) + dt) > 2.5) ((f.p.x += 1.6 * dt), (f.lx = BODY.x), (f.lz = BODY.z));
  } else R.held = 0;
  f.wary = true;
  if (!FIGHT.down && !f.awake) ((f.awake = true), (f.state = "think"), (f.t = f.lost = 0), (f.lx = BODY.x), (f.lz = BODY.z));
  if (R.win) return runWindow(f, dt);
  if (R.pane) return runSwing(f, dt);
  // what you shoot goes somewhere: the pane is glass
  if (FIGHT.stats.shots !== R.shotN) ((R.shotN = FIGHT.stats.shots), n === 1 && !R.move && runAtPane() && (runCrack(), R.crack > 3 && ((f.hp = Math.max(renFloor(), f.hp - 1)), (R.move = 0.001), runBlow(f))));
  if (R.win) return runWindow(f, dt);
  if (R.move) return n ? runToDark(f, dt) : runSteam(f, dt);
  const left = (f.hp - renFloor()) / (max / 3); // (1 at the start of a part, 0 at its end)
  // her slam breaks what it falls on: the pipe, the pane
  if (f.blow === BLOWS.bigSlam && f.hitDone && !f.told2) {
    f.told2 = true;
    stageShake(0.55, 0.5);
    if (n === 1 && (R.slams = (R.slams || 0) + 1) && R.crack < 3) runCrack();
  } else if (!f.blow) f.told2 = false;
  if (!R.half && left < 0.55) {
    R.half = true;
    if (n === 0) {
      // the main under the gallery: a cloud for both of you
      sfx("runsteam", [50, 2.4, 46], 1);
      runCloud(clamp(BODY.x - 1.5, 43, 56), 47.4, 2.3, 9, 0);
      runCloud(clamp(f.p.x, 43, 56), 48.6, 1.9, 8, 0);
      say(f.p, "Leave the pipe. LEAVE it!", 2);
      hudTell("Steam. She can't see you in it either.", 3.4);
    }
    if (n === 1) (runCrack(), worldAfter(Math.max(0.3, 3.8 - (R.t - R.partT)), () => R.phase === 1 && !R.win && runCall("up", "Ren! The pane! Not in there, Ren!", [66, 5.2, 46])));
    if (n === 2) (runCall("up", "She can't see. ...Hold them up. Hold them up!", [88, 5.2, 46]), runLampsUp(4));
  }
  if (n === 2 && !R.quarter && left < 0.25) ((R.quarter = true), say(f.p, "Put those out! It's not enough until I say it is!", 2.6));
  if (left > 0.01) return;
  // the end of a part
  for (const s of FOES.shots) s.on = false;
  R.move = 0.001;
  if (n === 0) {
    Object.assign(f, { blow: BLOWS.bigSlam, state: "stagger", t: 0, wait: 1.6 });
    FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 1.5);
    L.cuts[REN_EAST(0)].go = 0;
    sfx("runsteam", f.p.pos, 1), sfx("lift", L.cuts[3].at, 1), stageShake(0.6, 0.8);
    say(f.p, "...Good. You're good. So was he, once. Further.", 2.8);
    hudTell("The main has burst. Get out of the steam: east, under the plate!", 4.5);
    hudLine("Out of the steam");
  } else if (n === 1) runPane(f);
  else runLast(f);
}
// ---- 1 to 2: the steam main goes, from the west, and drives you on ----
function runCloud(x, z, r, life, hot) {
  const s = { at: [x, 0.1, z], r, thick: 0, life, seed: x * 3 + z, lit: [], hot };
  if (STEAM.all.length < 14) STEAM.all.push(s);
  return s;
}
function runSteam(f, dt) {
  const R = BIG, L = PLACE.L, c = L.cuts[REN_EAST(0)], t = (R.move += dt), k = Math.floor((t - 0.4) / 0.42); // prettier-ignore
  f.blow = null;
  Object.assign(f, { state: "stagger", t: 0, wait: 1, charge: 0 });
  if (k >= 0 && k < 9 && k !== R.steamK) ((R.steamK = k), runCloud(41.4 + k * 1.95, 48.2 + (k % 2) * 3.2, 2.5, 14, 1), k % 3 === 0 && sfx("runsteam", [42 + k * 1.9, 1.5, 49], 0.8));
  // it scalds, if you stay in it
  const edge = 41.4 + clamp(t - 1.6, 0, 9) * 1.95;
  if (!FIGHT.down && BODY.x < Math.min(edge, 57.4) && t > 2 && (R.scald = (R.scald || 0) - dt) < 0) ((R.scald = 0.9), fightHurt(0.4, null, true), hudTell("It scalds. East!", 1.4));
  // she comes through it as if it weren't there
  if (t > 1.3) personPlace(f.p, Math.min(edge - 1, c.x - 1.4), 49.9, 0);
  if (BODY.x > c.x + 3 && !FIGHT.down) {
    R.steamK = -1;
    bigMateThrough(c.x);
    personPlace(f.p, c.x + 0.7, 49.9, 0);
    renPhase(1);
    Object.assign(f, { state: "go", fast: 1.2, castT: 3, wait: 1 }), navWay(f, ...REN_AT[1].ren);
    runCloud(c.x + 0.8, 49.9, 1.7, 5, 0);
    sfx("runplate", c.at, 0.6);
  }
}
// ---- 2: the window ----
function runCrack() {
  const R = BIG, m = PLACE.L.cracks[Math.min(2, R.crack || 0)]; // prettier-ignore
  R.crack = (R.crack || 0) + 1;
  m.hidden = false;
  sfx("fallglass", [68.7, 2.5, 54.4], 1);
  stageShake(0.3, 0.3);
  for (let i = 0; i < 12; i++) fxSpark(67 + Math.random() * 3.6, 1.5 + Math.random() * 3, 54.4, 0, 0.3, -1, 1.6, 0.5);
  if (R.crack === 1) hudTell("There is a crack in the big pane.", 3);
  if (R.crack === 3) hudTell("The big pane sings. It won't take another.", 3);
}
// does your barrel point at the pane?
function runAtPane() {
  const e = USE_CAM.eye, c = Math.cos(BODY.pitch), dz = Math.sin(BODY.yaw) * c, t = (54.6 - e[2]) / dz, x = e[0] + Math.cos(BODY.yaw) * c * t, y = e[1] + Math.sin(BODY.pitch) * t, P = BIG_HALL.pane; // prettier-ignore
  return dz > 0.05 && x > P[0] && x < P[1] && y > 0.83 && y < 5.84;
}
// she comes for you with all she has, past you if you get out of the way, and what stands behind you is glass
function runPane(f) {
  const R = BIG;
  bigFact("window");
  Object.assign(R, { pane: 0.001, move: 0.001, paneHit: 0 });
  f.led = { to: [68.6, 52.2], v: 5.2 };
  for (const i of [0, 1]) foeGrip(f, i);
  Object.assign(f, { blow: null, awake: true, charge: 0, dropped: null });
  sfx("heave", f.p.pos, 1);
  say(f.p, "Stand STILL!", 1.2);
  score("none", 1);
}
function runSwing(f, dt) {
  const R = BIG, t = (R.pane += dt); // prettier-ignore
  if (!R.paneHit) {
    if (len2(f.p.x - 68.6, f.p.z - 52.2) > 0.5 && t < 2.6) return void (f.blow = null);
    f.led = null;
    R.paneHit = t;
    sfx("swing", f.p.pos, 1);
  }
  const u = t - R.paneHit;
  personPlace(f.p, f.p.x, f.p.z, runTurn(f.p.yaw, Math.PI / 2, dt * 14));
  Object.assign(f, { state: "attack", t: Math.min(0.86, 0.5 + u * 0.75), blow: { ...BLOWS.sweep, hit: 9, wind: 0.86, end: 99 }, lock: Math.PI / 2, hitDone: true, charge: 1 });
  if (u < 0.5) return;
  if (len2(BODY.x - f.p.x, BODY.z - f.p.z - 1) < 1.5) (fightHurt(1, [f.p.x, 1.2, f.p.z], true), (BODY.vx += BODY.x < f.p.x ? -5 : 5));
  runBlow(f);
}
const runTurn = (a, b, most) => a + clamp(turnTo(a, b), -most, most);
function runBlow(f) {
  const R = BIG, L = PLACE.L; // prettier-ignore
  bigFact("window");
  R.win = 0.001;
  R.move = R.pane = 0;
  R.paned = [f.p.x, f.p.z];
  f.led = null;
  score("hunt", 0.4);
  hudLine("The air is going. Hold on to the irons in the floor");
  L.p[5].on = L.p[6].on = 1.7; // (what light there is swings to that side)
  L.pane.hidden = true;
  L.cracks.forEach(m => (m.hidden = true));
  sfx("fallglass", [68.7, 2, 54.5], 1), sfx("runtear", [68.7, 2, 54.5], 1), sfx("runair", null, 1);
  stageShake(0.9, 1.4);
  for (let i = 0; i < 40; i++) impactBit(1, 66.6 + Math.random() * 4.3, 0.9 + Math.random() * 4.6, 54.6, impactWild(3), impactWild(2), 6 + Math.random() * 9, 0.02 + Math.random() * 0.02, 1.4, [0.5, 0.75, 1]);
  L.loose.forEach((m, i) => Object.assign(m, { hidden: false, p: [60 + 17 * hash(i * 3.3), 0.1 + 1.2 * hash(i * 2.2), 46.4 + 6 * hash(i * 7.1)], v: [0, 0, 0], wait: 0.15 * i, a: hash(i) * 6 })); // prettier-ignore
  // her bar has gone across the uprights, and she holds on to it with one hand: that is all that keeps her
  f.dropped = { p: [69.95, 1.3, 54.34], x: [-1, 0.05, 0], y: [0.05, 1, 0], z: [0, 0, -1] };
  Object.assign(f, { blow: null, state: "stagger", t: 0, wait: 1e9, charge: 0, kickX: 0, kickZ: 0 });
  armTouch(f.p, 1, o => vset(o, 68.32, 1.36, 54.3), [0, 0, 1], 0.15, 0.95, "hold", [-0.2, -0.9, 0]);
  armTouch(f.p, 0, o => vcopy(o, runHand(f)), [0, -0.4, 0.4], 0.25, 0.25, "palm", [0.2, 0.2, -1]);
  runHoldOn();
}
// ---- your own hands in it ----
// the iron nearest to you, and how far
const RUN_IRON = { i: -1, d: 9, at: [0, 0.624, 0] };
function runIron() {
  const I = RUN_IRON;
  (I.i = -1), (I.d = 9);
  let least = 9;
  RUN_HOLDS.forEach(([x, z], i) => { const d = len2(x - BODY.x, z - BODY.z), k = d + (d < 1.35 ? 0.45 * Math.abs(turnTo(BODY.yaw - 0.35, Math.atan2(z - BODY.z, x - BODY.x))) : 2); if (k < least) ((least = k), (I.d = d), (I.i = i), (I.at[0] = x), (I.at[2] = z)); }); // prettier-ignore
  return I;
}
// hold on: while you hold the key you hang on the nearest iron, low, and go hand over hand from one to the next. Let go, and the air has you
function runHoldOn() {
  const R = BIG;
  R.wrist = false;
  stageAct({
    say: () => (runIron().d < 1.35 ? "Hold on" : "Hold on (crawl to an iron)"),
    secs: 1e6,
    tick: (k, on) => {
      const I = runIron(), hang = on && I.d < 1.35 && !FIGHT.down; // prettier-ignore
      if (hang && R.iron !== I.i) (handTouch(-1, { form: "grip", at: () => RUN_IRON.at, n: [0, -1, 0], along: () => [1, 0, 0] }, 0.18), sfx("rattle", I.at, 0.6));
      if (!hang && R.iron >= 0) handFree(-1, 0.2);
      R.iron = hang ? I.i : -1;
      // her hand is there, and yours is not on the iron: that is the other thing to take hold of
      if (!hang && R.win > 0.9 && !R.save && runNearHand() < 1.7) runWristOn();
    },
  });
}
const runNearHand = () => { const h = runHand(bigFoe("ren")); return len2(h[0] - BODY.x, h[2] - BODY.z); }; // prettier-ignore
function runWristOn() {
  const R = BIG, f = bigFoe("ren"), h = () => runHand(f); // prettier-ignore
  R.iron = -1;
  R.wrist = true;
  stageAct({
    say: () => (R.up > 0.02 ? "Hold her. Don't let go" : "Her wrist"),
    at: h, near: 2.1, secs: 3.4,
    tick: (k, on) => {
      if (on !== !!R.held2) {
        R.held2 = on;
        if (on) (handTouch(-1, { form: "grip", at: h, n: () => [Math.sin(BODY.yaw) * 0.8, 0.5, -Math.cos(BODY.yaw) * 0.8], along: () => [Math.cos(BODY.yaw), 0.25, Math.sin(BODY.yaw)] }, 0.22), sfx("cloth", null, 1), R.up > 0.1 || sfx("grunt", f.p.pos, 0.8));
        else (handFree(-1, 0.2), R.up > 0.15 && say(f.p, "No. No! Hold it. HOLD it!", 1.4), (R.slips = (R.slips || 0) + 1));
      }
      R.up = k;
      if (on) ((R.pullT = (R.pullT || 0) - dt30()) < 0 && ((R.pullT = 0.75), sfx("heave", null, 0.6), stageShake(0.16, 0.25)));
      else if (runNearHand() > 2.3 || (R.up <= 0 && runIron().d < 0.7 && BODY.z < 51.6)) runHoldOn();
    },
    done: ok => ok && runPulled(f),
  });
}
const dt30 = () => clamp(frameDt || 1 / 60, 0, 0.05);
// she is in. The plate comes down where she hung
function runPulled(f) {
  const R = BIG, m = PLACE.L.shuts.find(m => m.i === 11); // prettier-ignore
  ((R.save = 0.001), (R.wrist = R.held2 = false), (R.up = 1));
  handFree(-1, 0.4);
  sfx("heave", f.p.pos, 1);
  (m.go = 1), (m.slow = 1.2), (m.hidden = false);
  score("none", 0.4);
  hudLine("");
  PLACE.L.loose.forEach(m => (m.hidden = true));
  // she says it herself. You may answer, or not
  worldAfter(1.5, () => R.fight === "on" && say(f.p, "...I had you. Another two blows and I had you.", 3));
  worldAfter(5, () => R.fight === "on" && !TALK.on && !R.answered && say(f.p, "...Why?", 2.4));
  worldAfter(11, () => R.fight === "on" && !TALK.on && !R.answered && (say(f.p, "Keep it, then. ...The hall has lost air. She shuts herself now, door by door. I'll hang on the wheel. Run, runner. Run!", 5), renDown("saved")));
}
function runWindow(f, dt) {
  const R = BIG, L = PLACE.L, p = f.p, t = (R.win += dt), shut = L.shuts.find(m => m.i === 11); // prettier-ignore
  const pull = R.save ? 0.3 * (1 - smooth(clamp(R.save / 0.6, 0, 1))) : smooth(clamp(t / 0.4, 0, 1)) * (1 - 0.75 * shut.k) * (t < RUN_AIR + 0.4 ? 1 : 0);
  // she is held where the bar is, half over the sill
  const k = smooth(clamp(t / 0.5, 0, 1)), up = R.save ? lerp(0.62, 1, smooth(clamp(R.save / 0.8, 0, 1))) : 0.62 * smooth(R.up || 0), from = R.paned || [68.6, 52.3]; // prettier-ignore
  if (p.x !== undefined) (Object.assign(p, { x: lerp(from[0], 68.75, k) + 0.03 * Math.sin(t * 17) * pull, z: lerp(lerp(from[1], 53.72, k), 52.95, up), yaw: -Math.PI / 2, face: -Math.PI / 2, v: 0, path: null }), vset(p.pos, p.x, 0, p.z));
  p.crouch = lerp(0.9 * k, 0.75, up);
  p.crouchWant = p.crouch;
  p.leanWant = lerp(-0.42, 0.3, up);
  Object.assign(f, { state: "stagger", t: 0, wait: 1e9 });
  personLook(p, "you");
  // the air takes hold of you too: off your feet, along the floor, to the uprights
  const hang = R.iron >= 0, wrist = R.wrist && R.held2; // prettier-ignore
  if ((pull > 0.05 || hang || wrist) && !FIGHT.down) {
    if (hang || wrist || pull > 0.4) BODY.low = Math.min(1, BODY.low + dt * 9);
    if (hang || wrist) {
      if (wrist) {
        // (you lie back against her weight: on this side of her hand, an arm's length off)
        const h = runHand(f), x = h[0] + 0.06 - BODY.x, z = h[2] - 0.62 - BODY.z, d = len2(x, z), m = d > 0.01 ? Math.min(d, dt * 2.6) / d : 0; // prettier-ignore
        (BODY.x += x * m), (BODY.z += z * m), (BODY.vx *= 0.7), (BODY.vz *= 0.7);
      } else {
        // (you hang on your arm: no further from the iron than it is long)
        const a = RUN_IRON.at, x = a[0] - BODY.x, z = a[2] - BODY.z, d = len2(x, z) || 1, e = Math.min(1, dt * 9); // prettier-ignore
        if (d > 0.86) ((BODY.x += (x / d) * (d - 0.86) * e), (BODY.z += (z / d) * (d - 0.86) * e), (BODY.vx *= 0.8), (BODY.vz *= 0.8));
      }
    } else {
      const x = 68.7 - BODY.x, z = 54.3 - BODY.z, d = Math.max(1, len2(x, z)); // prettier-ignore
      vset(FA, BODY.x, 0.55, BODY.z), vset(FB, x / d, 0, z / d);
      const cover = d > 2.4 && stillRay(FA, FB, 2) < 1.9, a = pull * clamp(46 / (d * 0.5 + 1.2), 0, 24) * (cover ? 0.2 : 1) * (1 - 0.35 * BODY.low); // prettier-ignore
      BODY.vx += (x / d) * a * dt;
      BODY.vz += (z / d) * a * dt;
      if (BODY.z > 53.75 && !R.save && (R.scald = (R.scald || 0) - dt) < 0) ((R.scald = 1.7), fightHurt(0.4, null, true), hudTell("The uprights hold you. Hold on to something!", 1.8));
    }
    stageShake(0.06 + 0.08 * pull, 0.2);
  }
  for (const [i, m] of L.loose.entries()) {
    if (m.hidden || (m.wait -= dt) > 0) continue;
    const q = m.p, x = 68.7 + (hash(i) - 0.5) * 3 - q[0], y = 1.6 + 2 * hash(i * 4) - q[1], z = 55.5 - q[2], d = Math.max(0.5, len3(x, y, z)), g = (q[2] > 54.6 ? 5 : 26 * pull) * dt; // prettier-ignore
    (m.v[0] += (x / d) * g), (m.v[1] += (y / d) * g), (m.v[2] += (q[2] > 54.6 ? 1 : z / d) * g);
    for (let j = 0; j < 3; j++) q[j] += m.v[j] * dt;
    m.a += dt * (3 + 6 * hash(i * 2));
    spacePose(m.mat, q[0], Math.max(0.05, q[1]), q[2], m.a, m.a * 0.7, m.a * 0.4), vcopy(m.at, q);
    if (q[2] > 74) m.hidden = true;
  }
  {
    if (Math.random() < pull * 0.9) fxSpark(BODY.x - 3 + Math.random() * 6, 0.2 + Math.random() * 2, 47 + Math.random() * 4, (68.7 - BODY.x) * 1.2, 0.4, 7, 1, 0.8);
  }
  if (t > 2.4 && !R.asked2) ((R.asked2 = true), say(p, "Runner!", 1.6), hudLine("She hangs there by one hand. From iron to iron, to her"));
  if (t > 8.6 && !R.asked3 && !R.save && !R.wrist) ((R.asked3 = true), say(p, "...Don't look. Then don't look.", 2));
  if (t > 1.2 && !shut.go) ((shut.go = 1), (shut.slow = 0.0011), sfx("rungrind", [68.7, 5, 54.5], 1));
  if (!FIGHT.down && Math.floor(t) !== Math.floor(t - dt) && shut.k < 1) sfx("rungrind", [68.7, 4, 54.5], 0.6);
  if (R.save) return void ((R.save += dt), runSaved(f));
  if (R.wrist && R.held2) return void ((R.win = Math.min(R.win, RUN_AIR - 0.6)), (shut.k = Math.min(shut.k, 0.72)));
  if (t > RUN_AIR || (shut.k >= 1 && t > 2)) {
    // nobody came. She pulled herself in, a hand's width before the plate
    ((shut.go = shut.k = 1), (shut.at[1] = 0.82), (shut.hidden = false));
    L.loose.forEach(m => (m.hidden = true));
    sfx("runplate", [68.7, 2, 54.4], 1), stageShake(0.6, 0.6);
    Object.assign(R, { win: 0, move: 0.001, watched: true, wrist: false, held2: false, iron: -1, up: 0 });
    stageActStop(), handFree(-1, 0.3);
    factSet("big.hand", R.slips ? "slipped" : "kept");
    f.dropped = null;
    for (const i of [0, 1]) foeGrip(f, i);
    personPlace(p, 68.7, 52.6, 0);
    Object.assign(f, { crouch: 0, state: "stagger", t: 0, wait: 1.4 });
    say(p, R.slips ? "You had me. ...You had me, and you let go." : "You stood there. ...You stood there and you watched me.", 3.4);
    hudLine("Follow her: the wheel for the plates is at the far end");
    (L.cuts[4].go = 0), sfx("lift", L.cuts[4].at, 1);
    FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 1.5);
  }
}
// ---- 2 to 3: she goes on ahead into the dark part ----
function runToDark(f, dt) {
  const R = BIG, c = PLACE.L.cuts[REN_EAST(1)], t = (R.move += dt), A = REN_AT[2]; // prettier-ignore
  f.charge = 0;
  if (t < 1.4) return;
  f.led ||= { to: A.ren, v: 4.4, blind: true };
  Object.assign(f, { awake: true, blow: null });
  if (t > 7 && f.p.x < c.x + 1) personPlace(f.p, ...A.ren, Math.PI);
  if (BODY.x > c.x + 1.8 && f.p.x > c.x + 0.6 && !FIGHT.down) (bigMateThrough(c.x), renPhase(2), sfx("runplate", c.at, 1));
}
// the people on the gallery hold their lamps out, one after another, so that somebody can see something. It is your light too
function runLampsUp(w) {
  const row = (PLACE.L.watch || [])[w] || [], R = BIG; // prettier-ignore
  row.forEach((c, i) => worldAfter(0.25 + i * 0.22, () => R.fight !== "jam" && ((c.on = c.lit = true), (c.lift = 0.6), crowdPlace(c), i % 3 || sfx("runlamps", [c.x, 5, 46], 0.4), runFolk(w, ((i + 1) / row.length) * 2.4)))); // prettier-ignore
}

// ---------- her hand ----------
const RUN_HAND = [0, 0, 0];
const runHand = f => vset(RUN_HAND, f.p.x + 0.4, 1.2, f.p.z - 0.62) || RUN_HAND;
function runSaved(f) {
  // she is in, on her knees by the sill, and has no breath
  if (BIG.save > 1 && !BIG.saved1) (factSet("big.hand", "held"), (BIG.saved1 = true), armRest(f.p, 0, 0.5), armRest(f.p, 1, 0.5), (f.dropped = { p: [67.4, 0.05, 53.5], x: [0.99, 0, 0.12], y: [0, 1, 0], z: [-0.12, 0, 0.99] }), sfx("runbar", [68, 0.1, 53.5], 0.7));
}
const runTalkSaved = () => ({
  start: "a",
  nodes: {
    a: { say: ["...Why?"], opts: [["You had a hand free", "hand"], [BIG.man === "dead" ? "One is enough for a night" : "He told me not to hurt anybody here", "him"], ["I need the doors open", "doors"]] },
    hand: { say: ["That's a stupid reason.", "...My mother would have liked it."], next: "z" },
    him: { say: [BIG.man === "dead" ? "Is it? ...Say his name up there, then. When they ask. Say it yourself." : "He would. He sat there three days and asked me if I'd slept."], next: "z" },
    doors: { say: ["Ha. ...Honest, at least."], next: "z" },
    z: { say: ["Listen to it. The hall has lost air. Now she shuts herself, door by door, and she doesn't count who is in.", "I'll hang on the wheel. She'll be slower with me on it. Now run, runner. Run!"] },
  },
}); // prettier-ignore

// ---------- the last blow ----------
function runLast(f) {
  const R = BIG, L = PLACE.L, p = f.p, a = Math.atan2(p.z - BODY.z, p.x - BODY.x); // prettier-ignore
  R.fight = "last";
  R.lastT = 1e9;
  R.move = 0;
  f.hp = 1;
  Object.assign(f, { state: "stagger", t: 0, wait: 1e9, blow: null, charge: 0, kickX: 0, kickZ: 0 });
  score("none", 0.2);
  impactStop(0.22, true);
  scoreHit("blow");
  const W = f.W, from = [...W.p], to = [clamp(p.x + Math.cos(a) * 3.2, 80, 88.6), 0.06, 50.66]; // prettier-ignore
  for (const i of [0, 1]) armRest(p, i, 0.35);
  f.dropped = { p: [...W.p], x: [...W.x], y: [0, 1, 0], z: [0, 0, 1] };
  runLampsUp(4);
  runFolk(4, 2.4), runFolk(3, 0.6);
  L.p[7].on = 0.9; // (somebody up there has found the switch)
  R.kneel = f;
  stagePlay({
    id: "last",
    secs: 1.6,
    beats: [[1.02, () => (sfx("runbar", to, 1), stageShake(0.2, 0.3))]],
    tick: t => {
      const u = clamp(t / 1.02, 0, 1), D = f.dropped, q = u * 7.5; // prettier-ignore
      for (let j = 0; j < 3; j++) D.p[j] = lerp(from[j], to[j], u);
      D.p[1] += Math.sin(u * Math.PI) * 1.3 + (t > 1.02 && t < 1.36 ? Math.sin(((t - 1.02) / 0.34) * Math.PI) * 0.16 : 0);
      u < 1 ? (vset(D.x, Math.cos(q) , Math.sin(q), 0), vset(D.y, -Math.sin(q), Math.cos(q), 0)) : (vset(D.x, 1, 0, 0), vset(D.y, 0, 1, 0)); // prettier-ignore
      vset(D.z, 0, 0, 1);
      if (u >= 1 && !R.barHit) { R.barHit = true; for (let i = 0; i < 12; i++) fxSpark(to[0] + 1, 0.08, to[2], 0, 1, 0, 3, 0.5); } // prettier-ignore
    },
    done: () => {
      const D = f.dropped;
      R.lastT = R.t;
      KEYS.Mouse0 = GUN.firing = false;
      vset(D.p, ...to), vset(D.x, 1, 0, 0), vset(D.y, 0, 1, 0), vset(D.z, 0, 0, 1);
      if (PLACE.L !== L) return;
      hudLine("She is on her knees. It is yours how this ends");
    },
  }); // prettier-ignore
}
// on her knees, with everybody looking. Your hand, your words, the wheel, the gun, or nothing at all
function runKnees(f, dt) {
  const R = BIG, p = f.p; // prettier-ignore
  if (f.dead && !f.off) return renDown("dead");
  if (TALK.on || R.rising || FIGHT.down || R.lastT > 1e8) return; // (the bar is still in the air)
  personLook(p, "you");
  const t = (R.kneelT = (R.kneelT || 0) + dt);
  if (t > 6 && !R.asked4) ((R.asked4 = true), say(p, R.man === "dead" ? "He is dead and you won. Look how it looks." : R.watched ? "Go on. You're good at watching." : "Well? They're all looking. Do it, or don't.", 3));
  if (t > 26) ((R.asked4 = "up"), runRise("Not even that. ...All right. Hear it? She's lost air, she shuts herself. I'll hang on the wheel. Go. GO!"));
}
// she takes your hand, or her own knee, and gets up
function runRise(words) {
  const R = BIG, f = bigFoe("ren"); // prettier-ignore
  R.rising = true;
  R.last = "spared";
  say(f.p, words, 4.5);
  renDown("spared");
}
function runGiveHand() {
  const R = BIG, f = bigFoe("ren"), p = f.p, at = [0, 0, 0], hand = () => vset(at, lerp(p.x, BODY.x, 0.5), 1.02 + 0.2 * (1 - p.crouch), lerp(p.z, BODY.z, 0.5)) || at; // prettier-ignore
  if (R.rising) return;
  R.rising = true;
  handTouch(-1, { form: "grip", at: hand, n: () => [0, -0.4, 0], along: () => [-Math.sin(BODY.yaw), 0, Math.cos(BODY.yaw)] }, 0.35);
  say(p, "...", 1);
  worldAfter(0.7, () => (armTouch(p, 0, o => vcopy(o, hand()), [0, -1, 0], 0.4, 0.8, "palm"), sfx("cloth", p.pos, 0.8)));
  worldAfter(1.7, () => ((R.kneel = null), (p.crouchWant = p.leanWant = 0), sfx("heave", p.pos, 0.6)));
  worldAfter(2.6, () => (handFree(-1, 0.4), armRest(p, 0, 0.5), factSet("big.lift", true), R.fight === "last" && runRise("Nobody has me, and then lets go. Nobody. ...Hear that? She's lost air. She shuts herself now. I'll hang on the wheel. Run!")));
}
const runTalkLast = () => {
  const R = BIG, end = how => () => (R.last = how); // prettier-ignore
  return {
    start: "a",
    nodes: {
      a: {
        say: ["Say it, then. I can hear you from down here."],
        opts: [
          ["Get up. Nobody else falls today", "up", end("spared")],
          ["Stay down, and tell me how the doors open", "down", end("beaten")],
          ["I stood at a gate for six years. Nobody comes to thank you. Get up", "guard", end("spared"), { need: () => isFrom("guard"), tag: "Guard" }],
          ["Your main has been cracked for years. I heard it when I came in. You kept them from this pipe, not from me", "tinker", end("spared"), { need: () => isFrom("tinker"), tag: "Tinker" }],
        ],
      },
      up: { say: ["...", "Nobody has me, and then lets go. Nobody.", "Hear that? The hall lost its air when the pane went. She shuts herself now. I'll hang on the wheel. Run!"] },
      guard: { say: ["...Six. I have eleven.", "They bring you soup, the first year.", "She's lost air, then. She shuts herself, and she doesn't count who is in. I'll hang on the wheel. Run!"] },
      tinker: { say: ["...I tied it off with my own belt. Every night. You heard that?", "Then hear this. She's lost air, and she shuts herself, door by door. I'll hang on the wheel. Run!"] },
      down: { say: ["The wheel. On the wall, there. Turn it and she lets you out. ...And she lets the rest out too.", "She's lost air. She'll shut herself behind you, door by door. I hope you're slow."] },
    },
  };
}; // prettier-ignore
// how it ended for her: "saved" "spared" "beaten" "dead"
function renDown(how) {
  const R = BIG, L = PLACE.L, f = bigFoe("ren"); // prettier-ignore
  if (R.fight === "over") return;
  R.fight = "over";
  for (const s of FOES.shots) s.on = false;
  bigFact("ren", how);
  f.hp = Math.min(f.hp, 1);
  const w = [3, 4].find(i => BODY.x < BIG_HALL.walks[i][1]) ?? 4, row = (L.watch || [])[w] || []; // prettier-ignore
  if (how === "dead") {
    // (at the window: the plate falls on what is left)
    for (const m of L.shuts) if (m.go && m.k < 1) m.slow = 0.34;
    L.loose.forEach(m => (m.hidden = true));
    // their lamps go down, one after another
    R.kneel = null;
    R.mourn = true;
    R.win = 0;
    stageActStop(), handFree(-1, 0.3);
    score("grief", 1);
    runCall("up", "Ren? ...Ren. Oh, no. No, no.", [f.p.x, 5.2, 46]);
    row.forEach((c, i) => worldAfter(1.2 + i * 0.3, () => ((c.lit = false), (c.lift = 0), crowdPlace(c), runFolk(w, 1 - (i + 1) / row.length)))); // prettier-ignore
    worldAfter(3.6, () => (runCall("pipes", "Ren is dead. Shut the long hall. Shut all of it."), (R.mourn = false), runGo("dead")));
    return;
  }
  Object.assign(f, { state: "stagger", t: 0, wait: 1e9, blow: null, charge: 0 });
  if (how === "beaten") return void ((R.turn = true), hudLine("Turn the wheel on the wall"));
  // up, and to the wheel
  R.kneel = null;
  R.wheeler = 0.001;
  runGo(how);
}
function runWheel() {
  const R = BIG;
  if (R.fight === "last") (say(bigFoe("ren").p, "That's it. Turn it, and leave me here. ...She's lost air. She'll shut herself behind you, door by door.", 4), renDown("beaten"));
  R.turn = false;
  R.wheelV = 5;
  sfx("lift", PLACE.L.cuts[4].at, 1), sfx("rungrind", PLACE.L.wheel.at, 1);
  worldAfter(0.9, () => ((R.wheelV = 0), runGo("beaten")));
}

// ---------- the hall shuts itself, door by door ----------
const RUN_FAR = 10.5; // how near you are when a plate begins to come down
function runGo(why) {
  const R = BIG, L = PLACE.L, slow = why === "saved" || why === "spared" ? 1.45 : why === "jam" ? 1.15 : 1, from = L.cuts.findLastIndex(c => c.x < BODY.x); // prettier-ignore
  if (R.run) return;
  R.run = { t: why === "quiet" ? 0 : -2.2, why, next: from, slow, start: BODY.x, hot: false };
  R.jam = true;
  R.left = true;
  L.p.forEach(l => (l.on = l.at[0] < BODY.x + 3 ? 0.9 : 0)); // (what is left of the light is ahead of you)
  L.cuts.forEach((c, i) => ((c.go = i > from ? 1 : 0), (c.rate = 0)));
  if (R.man === "with") ((R.hid = false), (R.rise = false), bigFree(bigWho("man")), (bigWho("man").crouchWant = 0), mateStart(bigWho("man")));
  if (PLACES.bigaway) worldNear("bigaway"); // (your ship is made ready while you run)
  hudLine("Run. Back to your ship, before the hall is shut");
  if (why === "quiet" || why === "jam") return;
  stageActStop();
  const x = BODY.x, name = why === "dead" ? null : "The hall has lost its air. She counts the doors, not the people."; // prettier-ignore
  const seen = L.shuts.filter(m => m.i !== 11 && m.mid < x - 5 && m.mid > x - 34).sort((a, b) => b.mid - a.mid); // prettier-ignore
  score("run", 0.8);
  stagePlay({
    id: "hall",
    secs: 5,
    beats: [
      [0.05, () => (sfx("raidHorn", null, 0.7), (R.redOn = true))],
      [0.4, () => name && runCall("pipes", name, [x - 8, 4, 47])],
      ...seen.map((m, i) => [0.5 + i * 0.42, () => ((m.go = 1), (m.slow = 0.34), L.p.forEach(l => Math.abs(l.at[0] - m.mid) < 4 && ((l.on = 0.35), sfx("lightsOut", l.at, 0.6))))]),
    ],
    done: () => {
      R.redOn = true;
      hudTell(PLAYWITH.now === "touch" ? "Run! Slide under a plate that is half way down." : PLAYWITH.now === "pad" ? padSay("Run! {B} slides you under a plate that is half way down.") : "Run! Shift runs, C slides you under a plate that is half way down.", 5);
      if (R.man === "with") say(bigWho("man"), "Go. Go! I'm behind you!", 1.8);
    },
  }); // prettier-ignore
}
function runHall(dt) {
  const R = BIG, Q = R.run, L = PLACE.L, f = bigFoe("ren"), at = i => L.cuts[i]; // prettier-ignore
  if (R.wheeler) runWheeler(f, dt);
  if (R.tow) runTow(dt);
  Q.t += dt;
  const in_ = bigIn(BIG_SPINE), jam = Q.why === "jam"; // prettier-ignore
  if (Q.next < 0 && !in_) return;
  // behind you it all goes: lamps, windows
  L.p.forEach(l => l.at[0] > BODY.x + (R.held ? 14 : 4) && l.on && ((l.on = 0), sfx("lightsOut", l.at, 0.6)));
  const l = L.p[3], by = R.held ? 17.6 : 22; // the last one burns on, and near, so that you see who holds the plate
  if (R.held) l.on = 1.3;
  if (l.at[0] !== by) ((l.at = [by, R.held ? 3.6 : 4.55, R.held ? 51.2 : 49.9]), (l.dirty = true));
  if (!jam) for (const m of L.shuts) if (!m.go && m.mid > BODY.x - 7 && Q.t > 0.5) ((m.go = 1), (m.slow = 0.3));
  if (jam && Q.t > 2 && (Q.knock = (Q.knock || 0) - dt) < 0 && Q.t < 16) ((Q.knock = 1.7), sfx("slam", [50, 1.4, 44.9], clamp(1.2 - Q.t / 16, 0.3, 1)), stageShake(0.12, 0.25));
  // the next plate
  const c = at(Q.next);
  if (!c) return;
  runBeside(dt);
  // you stand, and the air goes thin
  if ((Q.still = (Q.still || 0) + dt) > 58 && !Q.thin) ((Q.thin = true), sfx("adbreath", null, 0.8), hudTell("The air is thin. You can't stay here.", 3));
  if (Q.still > 76 && !FIGHT.down) return runCarried();
  if (R.busy && c.k > 0.7 && BODY.x - c.x < 3) ((R.busy.x = BODY.x), (R.busy.z = BODY.z)); // (you lean into it: that is not walking off)
  if (!c.go && !c.wait && Q.t > 0 && BODY.x - c.x < RUN_FAR) {
    const T = 3.9 * Q.slow; // (seconds until nobody gets under it any more: at a run you are there in three)
    Object.assign(c, { go: 1, rate: 0.68 / T, fell: Q.t });
    sfx("rungrind", c.at, 1);
    if (Q.next === 0) runHeld(c);
  }
  if (c.go && c.k < 0.7 && Math.floor(Q.t * 1.2) !== Math.floor((Q.t - dt) * 1.2)) sfx("rungrind", c.at, 0.7);
  // it never shuts on you: it shoves you through
  if (c.k > 0.5 && Math.abs(BODY.x - c.x) < 0.62 && !R.held) ((BODY.x -= dt * 4.5), (c.k = Math.min(c.k, 0.62)), Q.shoved || ((Q.shoved = true), sfx("grunt", null, 0.7), stageShake(0.4, 0.3)));
  if (R.held) runHolding(c, dt);
  if (BODY.x < c.x - 0.7) {
    // through. It comes down behind you, whoever holds it
    if (R.held) runLetGo(c);
    if (!R.tow) c.rate = 2.4;
    Q.next--;
    Q.still = 0;
    if (!R.tow) bigMateThrough(c.x);
    stageShake(0.4, 0.4);
    if (Q.next >= 0) Q.next % 2 || Math.random() < 0.5 ? sfx("runtear", [BODY.x + 6, 3, 50], 0.6) : 0;
    else {
      bigFact("hall", "ran");
      score("dread", 2);
      hudLine("The bar is on this side. Your ship is behind the next door");
      if (jam) runCall("ren", "...Runner. Look after him, then. If you can.", [14, 1.8, 46]);
    }
  }
}
// what goes on beside you as you run: a pipe bursts, a lamp comes down in sparks, and over your head they run along the gallery and hold their lamps out for you, or turn them down
function runBeside(dt) {
  const R = BIG, Q = R.run, L = PLACE.L, w = BIG_HALL.walks.findIndex(([a, b]) => BODY.x - 7 > a && BODY.x - 7 < b), good = Q.why === "saved" || Q.why === "spared"; // prettier-ignore
  if (w >= 0 && !(Q.seen ||= {})[w]) {
    Q.seen[w] = true;
    const row = (L.watch || [])[w] || [];
    if (Q.why === "dead" || Q.why === "beaten") (runShow(row, true, true), row.forEach((c, i) => worldAfter(1 + i * 0.15, () => ((c.lit = false), crowdPlace(c)))), runFolk(w, 0.9), worldAfter(1.4, () => runFolk(w, 0))); // prettier-ignore
    else if (good || Q.why === "jam") (runShow(row, true, false), row.forEach((c, i) => worldAfter(0.1 + (row.length - i) * 0.12, () => ((c.lit = true), (c.lift = 0.6), crowdPlace(c)))), runFolk(w, 1.8)); // prettier-ignore
    if (good && w === 2) runCall("up", "She's on the wheel for you! Run! RUN!", [BODY.x - 6, 5.2, 46]);
    if (Q.why === "dead" && w === 2) runCall("up", "Let it shut. Let it shut on them.", [BODY.x - 6, 5.2, 46]);
    if (Q.why === "jam" && w === 1) runCall("up", "Pim's runner! Under it, go under it!", [BODY.x - 6, 5.2, 46]);
  }
  if (BODY.pace > 0.8 && Q.t > 0 && (Q.burst = (Q.burst ?? 0.6) - dt) < 0) {
    const n = (Q.bn = (Q.bn || 0) + 1), x = BODY.x - 5 - 2 * hash(n * 3.3), s = n % 2 ? 46.6 : 53.6; // prettier-ignore
    Q.burst = 1.3 + hash(n);
    if (n % 3 === 1) (runCloud(x, s, 0.9, 3.5, 0), sfx("runsteam", [x, 1.6, s], 0.7));
    else (sfx("runtear", [x, 3.4, s], 0.5), stageShake(0.25, 0.3));
    for (let i = 0; i < 16; i++) fxSpark(x, 3.2 + hash(i), s, 1.5 * (hash(i * 3) - 0.3), -0.6, s < 50 ? 1.2 : -1.2, 2.6, 0.9);
  }
}
// who stands still in it goes down in it. Somebody takes you by the collar: that is what you remember
function runCarried() {
  const R = BIG, him = R.man === "with"; // prettier-ignore
  R.run.next = -1;
  R.tow = R.held = "";
  sfx("adbreath", null, 1);
  stageFade(0, 1.6);
  worldAfter(2.6, () => {
    PLACE.L.cuts.forEach(c => ((c.go = 0), (c.rate = 0)));
    bodyPlace(8.2, 49.6, Math.PI), (BODY.low = 1), (FIGHT.hp = Math.max(1, FIGHT.hp - 2));
    if (him) (bigPut(bigWho("man"), 9.4, 50.3, Math.PI), mateStart(bigWho("man")));
    runLastLamp();
    bigFact("hall", "ran"), factSet("big.carried", true);
    stageFade(1, 2.2);
    score("dread", 2);
    hudLine("The bar is on this side. Your ship is behind the next door");
    worldAfter(1, () => (him ? say(bigWho("man"), "Up. Up! I can carry a case, or you. Not twice.", 3) : hudTell("Somebody dragged you here by the collar, and did not stay to be thanked.", 4)));
  });
}
const runLastLamp = () => PLACE.L.p.forEach(l => (l.on = l.at[0] < 16 ? 0.9 : 0));
// shut out: you can still haul a plate up, but the air is thin and it costs you
function runHaul() {
  const c = PLACE.L.cuts[BIG.run.next];
  if (!c) return;
  Object.assign(c, { go: 0, rate: 3 });
  c.wait = true;
  FIGHT.hp = Math.max(1, FIGHT.hp - 0.8);
  sfx("lift", c.at, 1);
  worldAfter(1.6, () => ((c.go = 1), (c.rate = 0.2)));
}
// the last of them. Somebody gets a shoulder under it
function runHeld(c) {
  const R = BIG, m = bigWho("man"); // prettier-ignore
  R.held = R.man === "with" ? "man" : ["saved", "spared"].includes(R.run.why) ? "ren" : "crate";
  R.heldT = 0;
  R.redOn = true;
  bigFact("held", R.held === "crate" ? "" : R.held);
  if (R.held === "man") {
    mateStop();
    bigPut(m, c.x + Math.min(3.4, Math.max(1, BODY.x - c.x - 1)), 48.6, Math.PI);
    personWalk(m, [[c.x + 0.28, 49.1]], 3.6, Math.PI);
  } else if (R.held === "ren") worldAfter(1.2, () => stageSub("I have it. I have it! Under, runner. Now!", { ...RUN_WHO.ren, at: [BODY.x + 6, 2, 46] }));
}
function runHolding(c, dt) {
  const R = BIG, m = bigWho("man"), low = 0.56; // (its foot stands at 1.54) // prettier-ignore
  R.heldT += dt;
  if (c.k > low) {
    ((c.k = low), (c.go = low), (c.at[1] = 3.5 * (1 - low)));
    if (!R.heldOn) {
      R.heldOn = true;
      sfx("slam", c.at, 0.8), stageShake(0.4, 0.4);
      if (R.held === "man") {
        bigPut(m, c.x + 0.3, 49.1, Math.PI);
        for (const i of [0, 1]) armTouch(m, i, o => vset(o, c.x + 0.02, c.at[1] - 0.01, 49.1 + (i ? -0.26 : 0.26)), [0, 1, 0], 0.12, 0.25, "palm", [-1, 0, 0]); // prettier-ignore
        say(m, "Under! I've got it. I have carried worse. Under!", 2.6);
      } else if (R.held === "crate") hudTell("It has caught on something. It won't hold for long.", 2.4);
      hudTell(PLAYWITH.now === "touch" ? "Crouch, and under it" : PLAYWITH.now === "pad" ? padSay("{B}: under it") : "C: under it", 3);
    }
  }
  if (R.held === "man" && R.heldOn) ((m.crouchWant = 0.5 + 0.05 * Math.sin(R.t * 20)), (m.leanWant = 0.12), personLook(m, "you"));
  if (R.heldOn && Math.random() < dt * 6) fxSpark(c.x, c.at[1], 47 + Math.random() * 5, 0, 0.4, 0, 1.4, 0.4);
}
function runLetGo(c) {
  const R = BIG, m = bigWho("man"); // prettier-ignore
  if (R.held !== "man") return void ((c.go = 1), (R.held = ""));
  // you are through and he is under it: he can't let go of it himself
  R.tow = c;
  R.towK = 0;
  say(m, "Good. Go on, then. ...I can't let go of it. Go!", 2.4);
  stageAct({
    say: "Pull him through", at: () => [m.pos[0], 1.1, m.pos[2]], near: 2.5, secs: 0.9, most: 8,
    tick: (k, on) => {
      if (on !== !!R.tug) ((R.tug = on), on ? (handTouch(-1, { form: "grip", at: () => [m.pos[0] - 0.24, 0.98, m.pos[2]], n: [1, 0, 0], along: () => [0, 1, 0] }, 0.2), sfx("cloth", m.pos, 1)) : handFree(-1, 0.2));
      R.towK = k;
    },
    done: ok => runTowed(!!ok),
  }); // prettier-ignore
}
function runTow(dt) {
  const R = BIG, c = R.tow, m = bigWho("man"); // prettier-ignore
  c.go = c.k = 0.56;
  personPlace(m, c.x + 0.3 - 0.35 * R.towK, 49.1, Math.PI);
  ((m.crouchWant = 0.5 + 0.05 * Math.sin(R.t * 20)), (m.leanWant = 0.12 + 0.3 * R.towK), personLook(m, "you"));
  if (Math.random() < dt * 6) fxSpark(c.x, c.at[1], 47 + Math.random() * 5, 0, 0.4, 0, 1.4, 0.4);
  if (BODY.x < c.x - 6) (stageActStop(), runTowed(false));
}
function runTowed(you) {
  const R = BIG, c = R.tow, m = bigWho("man"); // prettier-ignore
  if (!c) return;
  R.tow = null;
  R.held = "";
  handFree(-1, 0.3);
  for (const i of [0, 1]) armRest(m, i, 0.3);
  (m.crouchWant = m.leanWant = 0), bigPut(m, c.x - 0.95, BODY.x > c.x - 2.2 && Math.abs(BODY.z - 49.1) < 1 ? BODY.z + (BODY.z < 49.6 ? 1.1 : -1.1) : 49.1, Math.PI), mateStart(m);
  Object.assign(c, { go: 1, rate: 3 });
  stageShake(0.5, 0.4);
  factSet("big.tow", you ? "you" : "alone");
  worldAfter(1.2, () => say(m, you ? "...I'm all right. I'm all right. You came back for me. That's twice." : "My shoulder. ...It's only a shoulder. I have two. Go on.", 3));
}
// she hangs on the wheel for you
function runWheeler(f, dt) {
  const R = BIG, p = f.p, t = (R.wheeler += dt); // prettier-ignore
  p.leanWant = 0;
  if (t < 0.6) return void Object.assign(f, { state: "stagger", t: 0, wait: 1 });
  const d = len2(p.x - 89.6, p.z - 46.1);
  if (d > 0.9 && t < 12 && !R.onWheel) {
    f.led ||= { to: [89.6, 46.8], v: 3.4, blind: true };
    return void Object.assign(f, { awake: true, blow: null });
  }
  f.led = null;
  if (d > 0.9 && BODY.x < 70) personPlace(p, 89.6, 46.1, -Math.PI / 2);
  else if (d > 0.05) personPlace(p, p.x + ((89.6 - p.x) / d) * Math.min(d, dt * 1.6), p.z + ((46.1 - p.z) / d) * Math.min(d, dt * 1.6), -Math.PI / 2);
  Object.assign(f, { state: "stagger", t: 0, wait: 1e9 });
  if (!R.onWheel) {
    R.onWheel = true;
    for (const i of [0, 1]) armTouch(p, i, o => vset(o, 89.6 + (i ? 0.3 : -0.3), 1.25 + 0.05 * Math.sin(R.t * 12), 45.5), [0, 0, -1], 0.3, 0.9, "hold", [0, 1, 0]);
  }
  (p.yaw = p.face = -Math.PI / 2), (p.leanWant = 0.25);
}
// whoever walks with you is never shut out by a plate: at x, he comes to your side of it
function bigMateThrough(x) {
  const m = bigWho("man"), side = Math.sign(BODY.x - x) || 1; // prettier-ignore
  if (BIG.man !== "with" || !m || (m.pos[0] - x) * side > 0.6) return;
  bigPut(m, x + side * 1.3, clamp(BODY.z + 1.2, 46.8, 52.8), side < 0 ? Math.PI : 0);
  mateStart(m);
}

// ---------- the child's way: Ren behind a shut gate ----------
function runJam() {
  const R = BIG, D = PLACE.doors, at = [50, 1.4, 44.9], ren = { ...RUN_WHO.ren, where: "behind the gate", at }; // prettier-ignore
  R.fight = "jam";
  R.jam = true;
  doorSet(D.gate, false);
  score("dread", 1);
  bigFact("ren", "never");
  Object.assign(R, { pin: 0.001, pinHas: "" });
  hudLine("The gate has stuck. There is a hand in the gap");
}
// a hand's width of open gate, and a small arm in it with the pin that holds the gate shut
const RUN_GAP = [50.36, 1.0, 44.97], RUN_SLOT = [50.42, 1.0, 45.08]; // prettier-ignore
function runPin(dt) {
  const R = BIG, L = PLACE.L, D = PLACE.doors.gate, p = bigWho("pim"), t = (R.pin += dt), at = [50, 1.4, 44.9], ren = { ...RUN_WHO.ren, where: "behind the gate", at }; // prettier-ignore
  const once = (k, on, f) => on && !(R.pinS ||= {})[k] && ((R.pinS[k] = true), f()), pim = (w, n) => say({ name: "Pim", where: "behind the gate", at: [50.4, 1.1, 45], voice: "child", id: "pim" }, w, n); // prettier-ignore
  // (it shuts, and then somebody works it open again from the other side, a hand's width)
  once("shut", D.open < 0.02 || t > 3, () => ((D.wide = -Math.abs(D.wide)), (D.want = 0.28), p && bigPut(p, 50.47, 44.385, Math.PI / 2)));
  once("come", R.pinS && R.pinS.shut && D.open > 0.15 && D.wide < 0 && p, () => {
    armTouch(p, 1, o => vcopy(o, RUN_GAP), [0, -1, 0], 0.35, 0.8, "hold", [0, 1, 0]);
    L.pin.hidden = false;
    sfx("knock", at, 1);
    runLampTo(0, [50.15, 2.9, 47], 0.42); // (what light there is falls on that hand)
  });
  once("one", R.pinS && R.pinS.come, () => pim("It won't go in from my side. Here. Take it. TAKE it!", 3));
  once("ren", t > 4.4, () => (sfx("slam", [48, 1.4, 42], 0.8), say(ren, "Pim! Get away from there! Pim!", 2)));
  if (!L.pin.hidden && !R.pinHas) (L.pin.mat ||= matMove(0, 0, 0), spacePose(L.pin.mat, RUN_GAP[0], RUN_GAP[1] + 0.02 * Math.sin(t * 9), RUN_GAP[2] + 0.02, 0, 0, 0), vset(L.pin.at, RUN_GAP[0], RUN_GAP[1], RUN_GAP[2]));
  if (p && !PEOPLE.includes(p)) PEOPLE.push(p); // (who is far off rests: she is needed here)
  const far = len2(BODY.x - 50, BODY.z - 45.5) > 5.5;
  if (R.pinHas === "you" && !R.pinS.took) {
    R.pinS.took = true;
    L.pin.hidden = true;
    p && (armRest(p, 1, 0.3), personWalk(p, [[50.4, 43.4], [46, 42.4]], 2.6, Math.PI));
    worldAfter(0.5, () => (D.want = 0));
    pim("Top hole! Then run!", 2);
    stageAct({ say: "Drive the pin in", at: RUN_SLOT, near: 2, secs: 0.8, most: 7, tick: (k, on) => { if (on !== !!R.tug) ((R.tug = on), on ? handTouch(-1, { form: "grip", at: RUN_SLOT, n: [0, 0, -1] }, 0.25) : handFree(-1, 0.2)); }, done: ok => (handFree(-1, 0.3), (R.tug = false), runPinned(ok ? "you" : "pim")) }); // prettier-ignore
  } else if (!R.pinHas && (t > 13 || (t > 2.5 && far))) runPinned("pim");
  else if (R.pinHas === "you" && far) (stageActStop(), handFree(-1, 0.2), runPinned("pim"));
}
// a hanging lamp has swung: its light falls from somewhere else
function runLampTo(i, at, on) {
  const l = PLACE.L.p[i];
  Object.assign(l, { at, on, dirty: true });
}
function runPinned(who) {
  const R = BIG, L = PLACE.L, D = PLACE.doors.gate, p = bigWho("pim"), at = [50, 1.4, 44.9], ren = { ...RUN_WHO.ren, where: "behind the gate", at }; // prettier-ignore
  if (!R.pin) return;
  R.pin = 0;
  runLampTo(0, [52, 4.55, 49.9], 0.9);
  factSet("big.pin", who);
  D.want = 0;
  worldAfter(1.3, () => (D.wide = Math.abs(D.wide)));
  if (p) (armRest(p, 1, 0.3), personWalk(p, [[50.4, 43.4], [46, 42.4]], 2.6, Math.PI));
  if (who === "you") ((L.pin.mat ||= matMove(0, 0, 0)), spacePose(L.pin.mat, ...RUN_SLOT, 0, 0, 0), vcopy(L.pin.at, RUN_SLOT), (L.pin.hidden = false), sfx("locked", RUN_SLOT, 1));
  else ((L.pin.hidden = true), sfx("locked", at, 0.7), say({ name: "Pim", where: "behind the gate", at, voice: "child", id: "pim" }, "I've got it. I've GOT it! Go!", 2));
  worldAfter(1.6, () => (sfx("slam", at, 1), stageShake(0.35, 0.3), say(ren, "Who put... Pim! Open this gate!", 2.4)));
  worldAfter(4.4, () => (sfx("slam", at, 0.9), say(ren, "Then I drop the hall on it. Stand back from the door, small one. Back!", 3)));
  runGo("jam");
  R.run.t = who === "you" ? -5.6 : -3; // (she has to get to the wheel first)
  hudLine("Down the long hall to your ship. Don't stop");
}

// ---------- in peace: two rows of people, and nobody says a word ----------
function runPeace() {
  const R = BIG, L = PLACE.L, f = bigFoe("ren"); // prettier-ignore
  runShow(L.rows, true, true);
  (L.watch || []).forEach((row, i) => i < 3 && (runShow(row, true, true), runFolk(i, 0.75)));
  L.cuts.forEach(c => ((c.go = 0), (c.rate = 0)));
  L.p.forEach(l => (l.on = R.hearth ? 1 : 0.55));
  if (f && (f.off || !f.dead)) {
    // the one who keeps the gate stands at the last door, and keeps it for you
    if (f.off) foeBack(f, 7.4, 49, 0);
    else personPlace(f.p, 7.4, 49, 0);
    Object.assign(f, { awake: false, wary: false, seen: 0, state: "idle", blow: null, stay: 1e9, wayN: -1, way0: null, home: [7.4, 49, 0], hp: FOE_KINDS.ren.hp, dropped: null });
    if (!fact("big.ren")) bigFact("ren", "asleep");
  }
}
function runWalk(dt) {
  const R = BIG, L = PLACE.L, f = bigFoe("ren"), m = bigWho("man"); // prettier-ignore
  if (!bigIn(BIG_SPINE)) return;
  R.left = true;
  if (!R.walked) {
    R.walked = 0.001;
    score("warm", 4);
    bigFact("hall", "walked");
    if (PLACES.bigaway) worldNear("bigaway");
    hudLine("Walk. Nobody will stop you");
  }
  R.walked += dt;
  const him = R.man === "with" && m; // prettier-ignore
  for (const c of L.rows || []) {
    // as you pass a head turns after you, and a lamp comes up
    const d = c.x - BODY.x, near = Math.abs(d) < 5; // prettier-ignore
    if (!near && !c.turned) continue;
    const x = him && c.q > 0 ? m.pos[0] : BODY.x, z = him && c.q > 0 ? m.pos[2] : BODY.z; // prettier-ignore
    const to = near ? clamp(turnTo(c.yaw, Math.atan2(z - c.z, x - c.x)), -0.95, 0.95) : 0, up = Math.abs(d) < 2.4 ? 0.42 : 0; // prettier-ignore
    const e = Math.min(1, dt * 3);
    c.turned = near || Math.abs(c.head) > 0.01;
    ((c.head += (to - c.head) * e), (c.lift += (up - c.lift) * e));
    crowdPlace(c);
  }
  const once = (k, go, f) => go && !(R.walk ||= {})[k] && ((R.walk[k] = true), f()), T = bigWho("tove"), O = bigWho("oda"); // prettier-ignore
  // three small things on the way
  once("tove", T && BODY.x < 41.5, () => { personWalk(T, [[39.4, 48.9]], 0.9, 0.6), personLook(T, "you"), worldAfter(1.5, () => (say(T, R.coat ? "Keep the coat. It was never warm on me either." : "Here. You'll be cold out there. It's only bread.", 3), armHold(T, 0, [0.12, 0.3, 0.42], [0, 0.2, 1], [0, 1, 0], 0.6, 0.3), !R.coat && gearGive("flatbread", 1))), worldAfter(5.5, () => armRest(T, 0, 0.6)); }); // prettier-ignore
  once("him", him && BODY.x < 31, () => say(m, "I know eleven of them by name. It took me three days.", 3));
  once("stays", R.man === "stays" && BODY.x < 31, () => runCall("man", "Runner. ...It's warm in here. I wanted you to know that.", [BODY.x - 5, 4.6, 46]));
  once("oda", O && BODY.x < 20, () => (personLook(O, him ? m.head : "you"), say(O, him ? "He never once finished his bowl. Make him finish it." : "You eat something, runner. Whatever happened here, you eat something.", 3)));
  once("ren", f && !f.dead && BODY.x < 13.5, () => { const q = f.p; personLook(q, "you"), say(q, fact("big.vada") === "word" ? "You could have come by the front, you know. ...The bar is up. Go." : "I'd have stopped you. I want you to know that. ...The bar is up.", 3.4), worldAfter(1.6, () => doorSet(PLACE.doors.spine, true)); }); // prettier-ignore
  if (R.hearth && L.p[0].on < 1) L.p.forEach(l => (l.on = Math.min(1.4, l.on + dt * 0.25)));
}

// ---------- the things you can take hold of in the hall, and the lock ----------
function runUses() {
  const R = BIG, L = PLACE.L, at = [0, 0, 0], ren = () => (bigFoe("ren") || {}).p; // prettier-ignore
  bigUse(() => { const p = ren(); return p && (R.kneel || R.save > 1) ? vset(at, p.x, 1.1, p.z) || at : vset(at, 0, -9, 0) || at; }, () => (TALK.on || R.rising ? "" : R.fight === "last" && R.kneelT ? "Give her your hand" : R.fight === "on" && R.save > 1.6 && !R.answered ? "Answer her" : ""), () => (R.fight === "last" ? runGiveHand() : ((R.answered = true), talkOpen(ren(), runTalkSaved(), () => R.fight === "on" && renDown("saved")))), { near: 2.6, say2: () => (R.fight === "last" && R.kneelT && !R.rising && !TALK.on ? "Speak to her" : ""), go2: () => talkOpen(ren(), runTalkLast(), () => runEnds()) }); // prettier-ignore
  bigUse([RUN_GAP[0], RUN_GAP[1], 45.2], () => (R.pin && !R.pinHas && !PLACE.L.pin.hidden ? "Take the pin" : ""), () => (R.pinHas = "you"), { near: 2.2, touch: { at: RUN_GAP, n: [0, 0, -1], form: "grip" } });
  bigUse([89.6, 1.25, 45.5], () => (R.turn || (R.fight === "last" && R.kneelT && !R.rising && !TALK.on) ? "Turn the wheel" : ""), runWheel, { near: 2.2, secs: () => (isFrom("hauler") ? 0.6 : 1.2) });
  L.cuts.forEach((c, i) => bigUse([c.x, 1.1, 49.9], () => (R.run && R.run.next === i && c.k > 0.7 && BODY.x > c.x && !c.wait ? "Haul the plate up" : ""), runHaul, { near: 3.2, secs: () => (isFrom("hauler") ? 0.9 : isFrom("tinker") || R.man === "with" ? 1.6 : 2.8), loud: 1 })); // prettier-ignore
  // home: into your own lock, and turn the wheel behind you
  const inside = () => roomAt(BODY.x, BODY.y + 1, BODY.z) === PLACE.rooms.find(r => r.name === "mine");
  bigUse([-1.95, 1.2, 45.3], () => (!R.ending && (R.left || R.man || R.alone || R.pack) && PLACE.doors.mine.open > 0.5 ? (inside() ? "Shut the lock behind you" : "") : ""), bigEnd, { near: 2.3 }); // prettier-ignore
}
// the last thing you do with her in front of you
function runEnds() {
  const R = BIG;
  if (R.last) renDown(R.last); // (you broke it off: she is still on her knees)
}
// ---------- the end of it, aboard ----------
function bigEnd() {
  const R = BIG;
  if (R.over || R.ending === true) return;
  R.ending = true;
  const man = R.man || "left";
  bigFact("how", bigHow());
  if (!R.man) bigFact("man", "left");
  bigFact("package", R.pack === "you" ? "you" : R.pack === "man" ? "man" : R.pack === "them" || !R.pack ? "them" : R.pack);
  bigFact("hurt", BIG.foes.filter(f => f.dead && !f.off && !f.yield && f.kind !== "ren").length);
  if (!fact("big.end")) bigFact("end", { with: "out", stays: "stay", dead: "dead", left: "alone" }[man]);
  if (!fact("big.vada")) bigFact("vada", "alive");
  if (fact("big.ren") === undefined) bigFact("ren", "asleep");
  factSet("big.out", R.peace || (!R.run && !R.alarm && !fact("big.alarm")) ? "silent" : ["saved", "spared"].includes(fact("big.ren")) ? "held" : "fired");
  factSet("big.lit", !!R.hearth && !R.dark);
  hudLine("");
  const m = bigWho("man");
  if (R.man === "with") (mateStop(), len2(m.pos[0] + 2.3, m.pos[2] - 45) > 1.1 && bigPut(m, -2.3, 45.0, Math.PI / 2), personLook(m, "you"));
  doorSet(PLACE.doors.mine, false);
  sfx("lift", [-1.95, 1.2, 45.3], 0.6);
  worldWhen(t => t > 0.8 && (PLACE.doors.mine.open < 0.02 || t > 4), () => worldJoin("bigaway", { move: BIGLOCK.map(v => -v), then: () => awayFrom(R.man === "with") })); // prettier-ignore
}

// ---------- your ship, torn, beside three and a half kilometres of her ----------
// AWAY.st: "in" you are aboard and she still holds you, "go" cast off, "fly" along her side (x: from -1240 to past her bow), "clear" out of it, "still" the picture Taken goes on from
const AWAY = { st: "", t: 0, x: 0, y: 0, z: 0, vy: 0, vz: 0, v: 0, free: false, shots: [], eye: 0, beam: 0, lit: 0, told: {}, hits: 0, how: "silent" };
const AWAY_SET = { x0: -1240, y: -62, z: 318, side: 246, v: 62, end: 2020, wide: [-34, 74], high: [-52, 62] };
addPlaceSteps("bigaway", function* () {
  const P = yield* shipSteps({ name: "Your ship", ready: awayReady });
  const own = P.space.things.filter(t => t.own), hull = yield* bigHullSteps(), fleet = typeof fleetMake === "function" ? yield* fleetMake() : null; // prettier-ignore
  // what stands off her side where you go by: booms, a mast that broke, the arm that held you
  const B = new Boxes(), o = { wear: 1 }, C = [0.2, 0.19, 0.22]; // prettier-ignore
  for (const [x, y0, y1, z, c] of AWAY_BOOMS) {
    B.box(x - 5, y0, 200, x + 5, y1, z, C.map(v => v * c), o);
    for (let i = 0; i < 6; i++) B.box(x - 6, y0 - 1.5, 216 + ((z - 216) * i) / 6, x + 6, y1 + 1.5, 219 + ((z - 216) * i) / 6, [0.3, 0.19, 0.13], o);
    B.box(x - 7, y0 - 3, z - 9, x + 7, y1 + 3, z, [0.3, 0.27, 0.27], o);
    B.box(x - 7.2, (y0 + y1) / 2 - 1, z - 0.2, x - 3, (y0 + y1) / 2 + 1, z + 0.3, [1, 0.35, 0.12], { glow: 0.5, solid: false });
  }
  for (const q of [-1, 1]) B.box(AWAY_SET.x0 + 1.2 + q * 7, AWAY_SET.y - 3.2, 240, AWAY_SET.x0 - 1.2 + q * 7, AWAY_SET.y - 1.2, AWAY_SET.z - 6, C, o);
  B.pixel = 0.6, B.cell = 300;
  yield;
  const h = spaceThing(hull, [0, 0, 0], [0, 0, 0], { still: false, noShade: true }), b = spaceThing(B, [0, 0, 0], [0, 0, 0], { still: false, noShade: true }); // prettier-ignore
  P.space.things = [h, b, ...own, ...(fleet ? [spaceThing(fleet, [600, 0, 900], [0, 0, 0], { still: false })] : [])];
  P.space.lights = [];
  P.space.hits = [];
  P.space.sun = [0.86, 0.3, 0.42];
  P.away = { hull: h, booms: b };
  P.uses = P.uses.filter(u => !/berth/i.test(val(u.say) || ""));
  const tick = P.tick;
  P.tick = dt => (tick(dt), awayTick(dt));
  return P;
});
// what stands off her side: x, its foot, its top, how far out it reaches, how light it is
const AWAY_BOOMS = [[-820, -110, -98, 352, 1.1], [-560, -52, -42, 372, 0.9], [-60, -84, -72, 340, 1], [330, -46, -36, 366, 1.1], [640, -104, -94, 372, 0.9], [980, -70, -58, 350, 1], [1180, -30, -20, 380, 1.1]]; // prettier-ignore
addLife("bigaway", () => ({ people: [{ id: "man", ...FOLK.man, x: -2.2, z: 0.4, yaw: 0 }], items: [], furniture: [], scenes: {}, keeps: { away: { save: () => ({ st: AWAY.st }), load: s => s && awayLoad(s.st) } } })); // prettier-ignore
BEDS.bigaway = { ...(BEDS.adrift || BEDS.ship || { tones: [55, 82.4], air: 0.5, dark: 200, people: 0, loud: 0.8 }) };
PARTS.push(["The way off", "bigaway", "Take the helm · then A and D to the side, E and Q up and down: along her flank, under her guns"]);
function awayReady() {
  const A = AWAY, H = HELM, man = withMan() || PEOPLE.find(p => p.id === "man"); // prettier-ignore
  helmReady(PLACE.kit);
  Object.assign(A, { st: "in", t: 0, x: AWAY_SET.x0, y: 0, z: 0, vy: 0, vz: 0, v: 0, free: false, tear: 0, dark: 0, base: 0, blink: 0, eye: 0, beam: 0, lit: 0, told: {}, hits: 0, sit: 0, over: false, off: false, held: false, wink: 0, him: "", zz: 0, out: 0, gunT: 0.4, gunN: 0, flash: null, dir: null, how: fact("big.out") || "silent", rows: 0, dead: 0, look: 0 });
  A.shots = Array.from({ length: 90 }, () => ({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0 }));
  A.warm = fact("big.lit") === undefined ? A.how === "silent" : !!fact("big.lit");
  H.plates = 3;
  helmBreak(FLY.plates - H.plates);
  H.raid = null;
  H.away = { k: "bigaway", t: 9, said: 99, door: 1, jaw: 1 };
  PLACE.space.draw = t => (helmDraw(t), awayDraw(t));
  if (PLACE.kit.lock) PLACE.kit.lock.door.want = PLACE.kit.lock.door.open = 0;
  if (PLACE.doors.hatch) PLACE.doors.hatch.locked = true;
  WITH.on = false;
  A.man = man && (fact("big.man") === "with" || (!fact("big.man") && A.how !== "silent")) ? man : null;
  if (man && !A.man) man.hidden = true;
  awayPose();
  if (!QUEST.on || QUEST.step === "big") hudLine("Take the helm");
}
// you came through the lock: he with you
function awayFrom(him) {
  const A = AWAY, m = A.man; // prettier-ignore
  if (him && m) ((m.hidden = false), withPut(m, BODY.x - 0.35, BODY.z + 0.45, BODY.yaw), (A.him = "in"));
  worldAfter(0.7, () => ((PLACE.kit.lock.door.want = 1), sfx("lift", PLACE.kit.lock.door.at, 0.7)));
  score("dread", 2);
  const last = { with: fact("big.vada") === "word" ? "I keep looking back. Isn't that strange? I keep thinking I left something." : "You came in there. For me. I don't know what one says to that.", stays: "", dead: "", left: "" }[fact("big.man")]; // prettier-ignore
  worldAfter(1.6, () => last && m ? say(m, last, 4) : hudTell({ stays: "The seat beside yours is empty. You put your hand on it, and take it away again.", dead: "The seat beside yours is empty. Nobody has told the seat.", left: fact("big.package") === "you" ? "The case hums against your ribs. It is asking for somebody. It isn't you." : "The seat beside yours is still warm, or you think so." }[fact("big.man")] || "", 4.5)); // prettier-ignore
  if (QUEST.on) saveNow();
}
// a save made in here
function awayLoad(st) {
  bodyPlace(0.4, 0.95, 0);
  PLACE.kit.lock.door.want = PLACE.kit.lock.door.open = 1;
  if (AWAY.man) personSeated(AWAY.man, FALL_SEAT), (AWAY.him = "sits");
  if (st === "still") awayStill(true);
  else worldAfter(0.1, () => hudLine("Take the helm"));
}
// put her where AWAY says
function awayPose() {
  const A = AWAY, S = SPACE.ship, Q = AWAY_SET; // prettier-ignore
  if (A.free) return;
  vset(S.at, A.x, Q.y + A.y, Q.z + A.z);
  vset(S.vel, A.v, A.vy, A.vz);
  spacePose(S.mat, S.at[0], S.at[1], S.at[2], S.yaw, S.pitch, S.roll);
}
const awayOnce = (k, on, f) => on && !AWAY.told[k] && ((AWAY.told[k] = true), f());
function awayTick(dt) {
  const A = AWAY, H = HELM, S = SPACE.ship, Q = AWAY_SET, K = PLACE.kit, m = A.man; // prettier-ignore
  A.t += dt;
  if (K.lock && K.lock.door.tick) 0;
  // he: out of the lock, to the fold-down seat
  if (m) {
    if (A.him === "in" && K.lock.door.open > 0.9 && BODY.z < 0.7) ((A.him = "walks"), personWalk(m, [[-3.3, 0.2], [-1.2, 0.1], [0.35, -0.5]], 1.5, -0.4));
    if (A.him === "walks" && (!m.path || H.on)) ((A.him = "sits"), H.on ? personSeated(m, FALL_SEAT) : personSit(m, FALL_SEAT), personLook(m, [6, 1.4, -3]));
    if (!A.him) (personSeated(m, FALL_SEAT), (A.him = "sits"));
  }
  if (A.free) return;
  H.hold = 1; // (she is moved here, not by 31)
  // your eyes are free
  if (H.on) {
    const back = A.st === "still" ? 0 : 0.25;
    H.aim[0] = S.yaw + clamp(H.aim[0] - S.yaw + H.mx, -1.5, 1.5) * Math.exp(-back * dt);
    H.aim[1] = S.pitch + clamp(H.aim[1] - S.pitch + H.my, -0.7, 0.7) * Math.exp(-back * dt);
    H.mx = H.my = 0;
  } else ((H.aim[0] = S.yaw), (H.aim[1] = S.pitch));
  helmAxes();
  for (const b of SPBITS) if (b.t < b.life) ((b.t += dt), (b.x += b.vx * dt), (b.y += b.vy * dt), (b.z += b.vz * dt), (b.w += b.grow * dt));
  H.mercy = Math.max(0, H.mercy - dt);
  if (A.st === "in" && H.on && H.k >= 1) awayGo();
  if (A.st === "go") awayPull(dt);
  if (A.st === "fly") awayFly(dt);
  if (A.st === "clear") awayClear(dt);
  if (A.st === "still") {
    // the dark, and nothing in it
    S.yaw += dt * 0.006;
    S.roll += (0.09 - S.roll) * dt * 0.05;
    A.v += (14 - A.v) * dt * 0.4;
    for (let i = 0; i < 3; i++) S.at[i] += A.dir[i] * A.v * dt;
    for (let i = 0; i < 3; i++) S.vel[i] = A.dir[i] * A.v;
    if (A.dead < 1) A.dead = Math.min(1, A.dead + dt);
    if (!A.over && A.t > 3.2) ((A.over = true), bigDone());
  }
  if (A.st === "in") {
    // she pulls at the arm that holds her
    S.roll = 0.008 * Math.sin(A.t * 1.7) * (A.how === "silent" ? 0.4 : 1.6);
    // nobody takes the helm: in peace the arm waits, a while; her guns don't
    if (!H.on && A.t > (A.how === "silent" ? 75 : 45)) (awayGo(), (A.t = 10));
    if (!H.on && A.t > 20) awayOnce("sit", m, () => say(m, "Somebody should be sitting there. I can't fly. I can't even drive.", 3));
    if (A.how !== "silent" && Math.floor(A.t / 5) !== Math.floor((A.t - dt) / 5)) (sfx("adtear", null, 0.3), (H.joltV[1] += 0.25), stageShake(0.2, 0.5));
  }
  if (A.st !== "still") awayPose();
  awayLamps(dt);
}
// ---- cast off: she has you by the arm, and the stick is in your hands from the first second ----
function awayGo() {
  const A = AWAY, peace = A.how === "silent"; // prettier-ignore
  Object.assign(A, { st: "go", t: 0, tear: 0 });
  hudLine(peace ? "They have opened the arm. Take her out: away from the side" : "She still has you by the arm. Pull away from her");
  if (fact("big.how") !== undefined && A.him === "sits" && A.man) personLook(A.man, [6, 1.5, -6]);
  score(peace ? "wonder" : "run", 2);
  hudTell(PLAYWITH.now === "touch" ? "Left thumb to the right: pull away" : PLAYWITH.now === "pad" ? "Left stick to the right: pull away" : "D: pull away from her", 4);
  sfx("shipwind", null, 0.8);
}
// your ship on the end of the arm: it gives as you pull, a hand's width at a time, and then it does not hold any more
function awayPull(dt) {
  const A = AWAY, H = HELM, S = SPACE.ship, Q = AWAY_SET, w = H.on ? H.wish : [0, 0, 0], peace = A.how === "silent", need = peace ? 0.8 : 2.6; // prettier-ignore
  const was = Math.floor(A.tear / 0.65);
  A.tear = Math.max(0, A.tear + (w[1] > 0.3 ? dt * w[1] : -dt * 0.4));
  if (Math.floor(A.tear / 0.65) > was && !peace) {
    sfx("adtear", null, 0.6), stageShake(0.5, 0.5), (H.joltV[1] += 0.5 * (was % 2 ? 1 : -1)), (H.joltV[0] -= 0.4);
    for (let i = 0; i < 14; i++) spBitNew(0, Q.x0 + spWild(6), Q.y - 1, Q.z - 7, spWild(8), spWild(8), 5 + spWild(6), 1 + Math.random(), 0.2, 0.1, 1, 0.55, 0.2);
    A.zz += 0.8;
  }
  H.sway[1] = w[1];
  const give = Math.min(5, A.tear * 1.3); // prettier-ignore
  A.zz += (give + 0.25 * Math.sin(A.t * 7) * (w[1] > 0.3 ? 1 : 0.2) - A.zz) * Math.min(1, dt * 4);
  A.y += (clamp(w[2] + w[0], -1, 1) * 0.9 - A.y) * Math.min(1, dt * 2);
  A.z = A.zz;
  S.roll += (-w[1] * 0.22 - S.roll) * Math.min(1, dt * 3);
  S.yaw += (w[1] * 0.07 - S.yaw) * Math.min(1, dt * 2);
  S.pitch += (A.y * 0.03 - S.pitch) * Math.min(1, dt * 2);
  // (nobody pulls: in peace they let go themselves, and her guns tear the arm off soon enough)
  if (A.tear < need && A.t < (peace ? 7 : 11)) return;
  const n = peace ? 10 : 46;
  for (let i = 0; i < n; i++) spBitNew(i % 3 ? 4 : 0, Q.x0 + spWild(8), Q.y - 1 + spWild(2), Q.z - 7 + spWild(2), spWild(9), spWild(9), 6 + spWild(9), 1.4 + Math.random(), 0.25, 0.1, 1, 0.55, 0.2);
  sfx("locked", null, 1), sfx("fallclamp", null, 0.8), sfx("shipheavy", null, 0.8);
  peace || (sfx("runtear", null, 0.7), stageShake(0.8, 0.8), (H.joltV[1] += 0.9), A.tear < need && awayHit(0, 0, 1, "Their guns have torn the arm off"));
  Object.assign(A, { off: true, st: "fly", t: 0, v: 9, vz: peace ? 4 : 16 });
  hudLine("Along her side, and out over her bow");
  hudTell(PLAYWITH.now === "touch" ? "Left thumb: to the side, up and down" : PLAYWITH.now === "pad" ? "Left stick: to the side, up and down" : "A and D to the side, W and S up and down", 5);
}
{
  // no figures on the glass when nothing feeds them any more
  const glass = glassDraw;
  glassDraw = t => (PLACE.id === "bigaway" && AWAY.dead > 0.2 ? undefined : glass(t));
  // (this hour is flown from the seat, whatever you like otherwise)
  const tick = chaseTick;
  chaseTick = dt => (PLACE.id !== "bigaway" || AWAY.free ? tick(dt) : ((CHASE.k = 0), (CHASE.out = false)));
}
// ---- along her side ----
function awayFly(dt) {
  const A = AWAY, H = HELM, S = SPACE.ship, Q = AWAY_SET, w = H.wish, m = A.man, peace = A.how === "silent"; // prettier-ignore
  if (!A.off) return;
  const top = Q.v, held = H.on ? 1 : 0, u = clamp(w[2] + w[0], -1, 1); // prettier-ignore
  A.v += (top - A.v) * (1 - Math.exp(-0.7 * dt));
  H.acc[0] = (top - A.v) * 0.5;
  A.vz += (w[1] * 30 * held - A.vz) * (1 - Math.exp(-3.2 * dt));
  A.vy += (u * 27 * held - A.vy) * (1 - Math.exp(-3.2 * dt));
  A.x += A.v * dt;
  // (her head is a hammer: the way goes round it)
  A.out = 66 * smooth(clamp((A.x - 1080) / 260, 0, 1));
  A.zz = clamp((A.zz || 0) + A.vz * dt, ...Q.wide);
  A.z = A.zz + A.out;
  A.y = clamp(A.y + A.vy * dt, ...Q.high);
  S.roll += (-w[1] * 0.3 * held - S.roll) * (1 - Math.exp(-3 * dt));
  S.pitch += (A.vy * 0.004 - S.pitch) * (1 - Math.exp(-3 * dt));
  S.yaw += (A.vz * 0.005 + (A.x > 1080 && A.x < 1400 ? 0.12 : 0) - S.yaw) * (1 - Math.exp(-3 * dt));
  H.sway[1] = w[1];
  const x = A.x, say1 = (words, secs) => m && say(m, words, secs || 3); // prettier-ignore
  // the booms: under or over them
  for (const [bx, y0, y1, bz] of AWAY_BOOMS)
    if (Math.abs(x - bx) < 8 && S.at[2] < bz + 2.5 && S.at[1] > y0 - 4 && S.at[1] < y1 + 4 && !A.told["b" + bx]) ((A.told["b" + bx] = true), awayHit(0, S.at[1] > (y0 + y1) / 2 ? -1 : 1, 0, "Mind the booms"), (A.vy = S.at[1] > (y0 + y1) / 2 ? 30 : -30));
  if (peace) {
    awayOnce("quiet", x > -1080, () => (say1("Nobody at the guns. ...Look. Nobody at the guns.", 3), m || hudTell("Her guns are out along the whole flank. Not one of them turns.", 4)));
    awayOnce("lights", x > -760 && A.warm, awayLights);
    awayOnce("cold", x > -760 && !A.warm, () => (m ? say1("Eleven thousand people behind that. And you would think it was empty.", 3.4) : hudTell("Three kilometres of her, and hardly a window lit.", 4)));
    awayOnce("eye", x > -160, () => (m ? say1("There's the eye. It's looking at us. ...It's only looking.", 3) : hudTell("The eye that broke your ship comes round, and looks at you.", 4)));
    A.eye = 0.28 * smooth(clamp((x + 200) / 200, 0, 1)) * (1 - smooth(clamp((x - 420) / 120, 0, 1)));
    awayOnce("dark", x > 560, () => (awayDark(), m ? say1("They're putting the lamps out. ...That's for us. One does that, when somebody goes.", 4) : hudTell("Row by row her lamps go out. It is what they do here when somebody goes: so that he sees the way.", 5)));
    awayOnce("bow", x > 1300, () => say1("Eleven thousand people. I counted wrong. I only counted you and me.", 3.6));
  } else {
    if (A.warm) awayOnce("lights", x > 250, awayLights);
    awayOnce("guns", x > -1090, () => (stageSub("That's the runner. All guns on the south side.", { name: "Their radio", voice: "tired", id: "radio" }), say1("Down! No, up. I don't know. Fly!", 2.2)));
    awayGuns(dt, x);
    awayOnce("near", x > -140, () => (sfx("fallcharge", null, 1), say1("The eye. That's what broke us. Get above it, get ABOVE it!", 2.8), m || hudTell("The eye wakes. Get above its line, or well below it!", 3)));
    const c = clamp((x + 140) / 205, 0, 1);
    A.eye = A.held ? Math.max(0, A.eye - dt) : x < 300 ? c * c : Math.max(0, A.eye - dt * 1.4);
    awayOnce("beam", x > 66 && !A.held, () => { A.beam = 1; (sfx("adhook", null, 1), sfx("rungun", null, 1), stageShake(0.9, 1)); const y = S.at[1] - BULK.eye[1]; if (Math.abs(y) < 21) awayHit(0, y > 0 ? -1 : 1, -1, "", true); else (H.joltV[1] += y > 0 ? 0.6 : -0.6); }); // prettier-ignore
    A.beam = Math.max(0, A.beam - dt * 1.3);
    awayOnce("hold", x > 330 && A.how === "held", () => {
      A.held = true;
      stageSub("This is the gate. Guns, stand down. ...I said down. That one had me, and let go.", { ...RUN_WHO.ren }, 5);
      bigFact("guns", "held");
      score("wonder", 3);
      worldAfter(3.2, () => (awayDark(), m ? say1("Was that her? ...The lamps. She's putting out the lamps. They can't aim in the dark.", 4) : hudTell("Row by row her lamps go out. Nobody aims in the dark.", 4)));
    });
    awayOnce("dark2", x > 620 && A.how !== "held", () => (awayDark(), m ? say1("She's going dark. All of her. ...She doesn't want us to see the booms!", 3) : hudTell("Row by row her lamps go out. She doesn't want you to see the booms.", 4)));
    awayOnce("bow2", x > 1330 && !A.held, () => say1("That's her bow. That's the end of her. Go, go, go!", 2.6));
  }
  // one lamp in all that dark, and your own answers it
  awayOnce("wave", x > 760 && fact("big.kid") === "friend", () => ((A.wink = 1), hudTell(`One small lamp in a window, on and off, on and off. You told somebody there would be a next time. ${PLAYWITH.now === "touch" ? "" : PLAYWITH.now === "pad" ? padSay("{X}: blink back") : "F: blink back"}`, 6)));
  if (A.wink === 1 && H.on && (KEYS.KeyF || (PLAYWITH.pad.down && PLAYWITH.pad.down[2]))) ((A.wink = 2), (A.blink = 1.4), (A.winkT = A.t), factSet("big.blink", true), sfx("switch", null, 0.7));
  if (A.blink > 0) A.blink -= dt;
  if (x > Q.end) awayLeave();
}
// slow bright shots, in rows with a gap, from turrets ahead of you
function awayGuns(dt, x) {
  const A = AWAY, S = SPACE.ship; // prettier-ignore
  if (!A.held && x > -1060 && x < 1480 && (A.gunT = (A.gunT ?? 0.4) - dt) < 0 && !(x > -40 && x < 170)) {
    A.gunT = 1.3 - 0.35 * clamp((x + 1000) / 2400, 0, 1);
    const n = (A.gunN = (A.gunN || 0) + 1), gx = x + 290, gy = [-20, -120, 10, -86][n % 4], T = 290 / (A.v + 58), k = n % 3; // prettier-ignore
    const ty = S.at[1] + A.vy * T * 0.5, tz = S.at[2] + A.vz * T * 0.5, gap = ((n * 7) % 5) - 2; // prettier-ignore
    sfx("rungun", null, 0.5);
    for (let i = -4; i <= 4; i++) {
      if (k !== 2 && (i === gap || i === gap + 1)) continue;
      const a = k === 2 ? (i / 9) * 6.283 : 0, dy = k === 0 ? i * 9 : k === 1 ? i * 3 : Math.sin(a) * 15, dz = k === 0 ? i * 2 : k === 1 ? i * 10 : Math.cos(a) * 15, s = A.shots[(A.si = ((A.si || 0) + 1) % A.shots.length)], z0 = Q_FLANK; // prettier-ignore
      Object.assign(s, { on: true, t: 0, x: gx, y: gy, z: z0, vx: -58, vy: (ty + dy - gy) / T, vz: (tz + dz - z0) / T });
    }
    A.flash = { x: gx, y: gy, t: 0.3 };
  }
  if (A.flash) A.flash.t -= dt;
  for (const s of A.shots) {
    if (!s.on) continue;
    (s.t += dt), (s.x += s.vx * dt), (s.y += s.vy * dt), (s.z += s.vz * dt);
    if (s.t > 7 || s.x < x - 40 || A.held) { s.on = false; continue; } // prettier-ignore
    const X = s.x - S.at[0], Y = s.y - S.at[1], Z = s.z - S.at[2]; // prettier-ignore
    if (X * X + Y * Y + Z * Z < 20 && !(HELM.mercy > 0)) ((s.on = false), awayHit(-0.4, -Y * 0.2, -Z * 0.2));
  }
}
const Q_FLANK = AWAY_SET.side;
// she is hit. It never ends her: what it does is what she looks like after it
function awayHit(x, y, z, words, big) {
  const A = AWAY, H = HELM, S = SPACE.ship; // prettier-ignore
  if (H.mercy > 0 && !big) return;
  A.hits++;
  bigFact("hits", A.hits);
  H.mercy = 1.1;
  H.lit = big ? 1.6 : 1.1;
  for (const [i, v] of [x, y, z].entries()) H.joltV[i] += v * 2.4;
  H.joltV[1] -= 0.5;
  stageShake(big ? 1 : 0.6, big ? 1.2 : 0.6);
  sfx("hullhit", null, big ? 1 : 0.8);
  if (H.plates > 1 && (big || A.hits % 2 === 1)) ((H.plates -= 1), helmBreak(FLY.plates - H.plates));
  spBurst(S.at[0] + 3, S.at[1] + y * 3, S.at[2] + z * 3, A.v, 0, 0, 18, 0.22);
  if (words) hudTell(words, 2);
}
// the hearth is lit in there: her windows come on, from the wound to the bow, three kilometres of them
function awayLights() {
  const A = AWAY, m = A.man; // prettier-ignore
  A.lit = 0.001;
  A.litFrom = A.x - 420;
  sfx("lightsOn", null, 0.8), sfx("runlamps", null, 1);
  scoreHit("reveal");
  worldAfter(2.4, () => {
    if (m) say(m, fact("big.man") === "with" && fact("big.vada") === "word" ? "It took. ...Oh, it took. Look at it go." : "They lit it. With my word or without it, they lit it.", 3.4);
    else hudTell(fact("big.man") === "stays" ? "He did that. He is in there, and he did that." : "One after another, along the whole of her. Somebody in there is warm.", 4.5);
  });
}
// her lamps go out for you: from the top row down, each row from the stern to the bow
function awayDark() {
  if (AWAY.dark) return;
  AWAY.dark = 0.001;
  score(AWAY.how === "fired" ? "dread" : "wonder", 3);
  for (let i = 0; i < 7; i++) worldAfter(0.3 + i * 1.3, () => PLACE.id === "bigaway" && sfx("lightsOut", null, 0.5));
}
// how much of a lamp in row r (0 the top one ... 6 the lowest) at x still burns
const awayBurns = (r, x) => (AWAY.dark ? 1 - clamp((AWAY.dark - r * 1.3 - (x - BULK.x0) / 3600) / 0.12, 0, 1) : 1);
function awayLamps(dt) {
  const A = AWAY;
  if (A.lit) A.lit = Math.min(1, A.lit + dt / 13);
  if (A.dark) A.dark += dt;
}
// ---- out of it ----
function awayLeave() {
  const A = AWAY, m = A.man, Q = AWAY_SET; // prettier-ignore
  Object.assign(A, { st: "clear", t: 0 });
  for (const s of A.shots) s.on = false;
  if (fact("big.guns") === undefined) bigFact("guns", A.how === "silent" ? "silent" : "fired");
  hudLine("");
  score(A.how === "silent" ? "warm" : "grief", 4);
}
function awayClear(dt) {
  const A = AWAY, S = SPACE.ship, H = HELM, t = A.t, m = A.man; // prettier-ignore
  // out and away from her, then the drive coughs, twice, and is still
  // (she is yours, as long as there is a drive to steer with)
  const w = H.on ? H.wish : [0, 0, 0], live = 1 - clamp(A.dead * 3, 0, 1); // prettier-ignore
  A.turn = clamp((A.turn || 0) + w[1] * dt * 0.5 * live, -0.5, 0.7);
  A.nose = clamp((A.nose || 0) + clamp(w[2] + w[0], -1, 1) * dt * 0.35 * live, -0.35, 0.35);
  S.yaw += (0.62 + A.turn - S.yaw) * (1 - Math.exp(-0.8 * dt));
  S.pitch += (0.05 + A.nose - S.pitch) * dt * 1.5;
  S.roll += (-w[1] * 0.25 * live - S.roll) * dt * 2;
  const v = t < 7 ? 150 : 150 * Math.exp(-(t - 7) * 0.62) + 14; // prettier-ignore
  A.v += (v - A.v) * (1 - Math.exp(-1.2 * dt));
  A.x += Math.cos(S.yaw) * A.v * dt;
  A.z += Math.sin(S.yaw) * A.v * dt;
  A.y += Math.sin(S.pitch) * A.v * dt;
  awayOnce("one", t > 7, () => (sfx("adtear", null, 0.8), (H.joltV[0] += 0.8), stageShake(0.5, 0.6), H.plates > 2 && ((H.plates = 2), helmBreak(3))));
  awayOnce("two", t > 9, () => (sfx("shiplost", null, 0.5), (H.joltV[0] += 0.5), stageShake(0.3, 0.6), (H.plates = 1), helmBreak(4), (A.dead = 0.01), adMuffleSafe()));
  if (A.dead) A.dead = Math.min(1, A.dead + dt * 0.7);
  awayOnce("word", t > 10.6, () => (m ? say(m, A.hits > 2 ? "...Is that the drive? Tell me that isn't the drive." : "It's gone quiet. Is that good? ...No. That's the drive.", 3) : hudTell("The drive has stopped. You hear yourself breathe.", 3.4)));
  // you turn her over once more. She wants to
  awayOnce("again", t > 11.2 && H.on, () => stageAct({ say: "Turn the drive over", secs: 1.1, most: 5, tick: (k, on) => on && Math.random() < 0.12 && (sfx("adtear", null, 0.25), stageShake(0.1, 0.2)), done: ok => ((A.turned = true), ok ? (sfx("shipheavy", null, 0.7), (H.joltV[0] += 0.9), stageShake(0.4, 0.8), (A.v += 12), factSet("big.turned", true), worldAfter(0.9, () => (sfx("shiplost", null, 0.4), m ? say(m, "It wanted to.", 1.8) : 0)), (A.goAt = A.t + 3)) : (A.goAt = A.t)) })); // prettier-ignore
  if (H.on ? A.turned && t > A.goAt : t > 13.4) (stageActStop(), awayStill());
}
const adMuffleSafe = () => sfx("adhum", null, 0.4);
// the picture where Taken begins: see GRAND-NOTES.md, "Run"
function awayStill(now) {
  const A = AWAY, S = SPACE.ship, H = HELM; // prettier-ignore
  if (now) {
    Object.assign(A, { x: 3900, y: 60, z: 1300, v: 14, how: "silent" });
    S.yaw = 0.62;
    awayPose();
    H.plates = 1;
    helmBreak(4);
  }
  A.dir = [Math.cos(S.yaw), 0.02, Math.sin(S.yaw)];
  Object.assign(A, { st: "still", t: 0, dead: Math.max(A.dead, 0.6) });
  score("none", 3);
  hudLine("");
  if (QUEST.on) saveNow();
}
// open that picture from anywhere. fade in yourself, or let me: it comes out of the black in two seconds
function awayDrift() {
  const go = () => {
    helmSit(true);
    if (AWAY.man) (personSeated(AWAY.man, FALL_SEAT), (AWAY.him = "sits"));
    awayStill(true);
    AWAY.over = true;
    hudLine("");
  };
  if (PLACE.id === "bigaway" && AWAY.st === "still") return;
  if (PLACE.id !== "bigaway") placeStart("bigaway");
  go();
  stageFade(0, 0.01), worldAfter(0.1, () => stageFade(1, 2));
}
// ---- what of it is drawn in space ----
const AWAY_P = [0, 0, 0];
function awayDraw(time) {
  const A = AWAY, S = SPACE.ship.at, E = SPACE.eye, eye = BULK.eye, q = BULK.eye[2]; // prettier-ignore
  const dim = A.how === "silent" && !A.warm && !A.lit ? 0.6 : 1, near = 700; // prettier-ignore
  // the row of small lamps low on her flank
  const n = 64;
  for (let i = 0; i < n; i++) {
    const x = lerp(BULK.x1 + 120, BULK.x0 + 40, (i + 0.5) / n), on = dim * awayBurns(6, x) * (hash(i * 7.7) > 0.93 ? spNoise(time * 2, i) : 1); // prettier-ignore
    if (on < 0.01 || (x > -430 && x < -160)) continue;
    const z = x > 1430 ? 284 : 246, c = FALL_LAMP[+(i % 9 === 4)]; // prettier-ignore
    spaceSprite(0, x, -72, z, x, -72, z, 13, c[0] * on, c[1] * on, c[2] * on);
    spaceSprite(0, x, -72, z, x, -72, z, 3.2, 2 * on, 1.6 * on, 1.1 * on);
    if (Math.abs(x - E[0]) < near && i % 2 === 0) spaceLight(x, -72, z + 10, 170, c[0] * on * 2.4, c[1] * on * 2.4, c[2] * on * 2.4);
  }
  // her windows: five rows, lit from the wound to the bow, and back to the stern
  if (!A.dark || A.dark < 11) {
    // (before that every fifth of them has a poor light in it)
    const far = A.lit ? A.lit * 4700 : -1, m = 150; // prettier-ignore
    for (let r = 0; r < 6; r++)
      for (let i = 0; i < m; i++) {
        const h = hash(i * 3.7 + r * 11.3), x = lerp(BULK.x0 + 60, BULK.x1 - 20, (i + 0.8 * h) / m), d = Math.abs(x - A.litFrom) + 260 * hash(i * 1.9 + r); // prettier-ignore
        if (h > 0.8 || (x > -430 && x < -160) || (x > 1320 && x < 1440)) continue;
        const k = Math.max(A.lit ? clamp((far - d) / 60, 0, 1) : 0, hash(i * 5.1 + r * 3.7) > 0.72 ? 0.45 : 0) * awayBurns(5 - r, x);
        if (k <= 0.01) continue;
        const y = [-118, -34, 6, 44, 88, 132][r] + 9 * (hash(i + r * 5) - 0.5), z = x > 1430 ? 288 : 226 + 14 * hash(Math.floor(i / 3) + r) + (r > 3 ? -4 : 0), b = k * (0.7 + 0.5 * h) * (far - d < 200 ? 1.7 : 1); // prettier-ignore
        spaceSprite(0, x, y, z, x, y, z, 11 + 5 * h, 0.62 * b, 0.31 * b, 0.1 * b);
        spaceSprite(4, x - 3.4, y, z, x + 3.4, y, z, 2.6, 1.7 * b, 1 * b, 0.46 * b);
      }
    // the light goes along her like something running
    if (A.lit) for (const s of [-1, 1]) { const x = clamp(A.litFrom + s * far, BULK.x0, BULK.x1); if (A.lit < 0.8) spaceLight(x, 0, 330, 520, 3, 1.7, 0.7); } // prettier-ignore
    const b0 = A.lit ? awayBurns(4, E[0]) : 0;
    if (b0 > 0) for (let i = -1; i < 2; i++) spaceLight(clamp(E[0] + i * 260, BULK.x0, BULK.x1), 20, 300, 330, (2.6 * A.lit + 1) * b0, (1.45 * A.lit + 0.55) * b0, (0.6 * A.lit + 0.15) * b0);
  }
  if (A.wink) { const on = (A.wink === 2 && A.t - A.winkT < 3 ? Math.floor(time * 7) : Math.floor(time * 1.6)) % 2 ? 1 : 0, x = 1010, y = -34, z = 256; spaceSprite(0, x, y, z, x, y, z, 16, 1.2 * on, 0.8 * on, 0.3 * on), spaceSprite(1, x, y, z, x, y, z, 2.6 * on + 0.1, 1, 0.8, 0.45); } // prettier-ignore
  if (A.blink > 0 && Math.floor(A.blink * 5) % 2 === 0) (spaceLight(S[0] + 12, S[1], S[2] - 6, 160, 5, 4.4, 3.4), spaceSprite(0, S[0] + 9, S[1] - 1.4, S[2] - 2, S[0] + 9, S[1] - 1.4, S[2] - 2, 5, 1.2, 1, 0.75));
  // the eye
  if (A.eye > 0 || A.beam > 0) {
    const e = A.eye, x = eye[0], y = eye[1], z = q + 34; // prettier-ignore
    spaceSprite(0, x, y, z, x, y, z, 30 + 190 * e, 0.5 * e, 0.8 * e, 1.1 * e);
    spaceSprite(1, x, y, z, x, y, z, 6 + 22 * e, 0.8, 0.95, 1.2);
    spaceLight(x, y, z + 20, 420, 1.6 * e, 2.4 * e, 3.2 * e);
    if (A.how === "silent") spaceSprite(4, x, y, z, S[0], S[1] - 6, S[2], 1.2, 0.05 * e, 0.1 * e, 0.14 * e);
    // (before it burns, a thin line shows where)
    else if (e > 0.15 && !A.beam && !A.told.beam) spaceSprite(4, x, y, z, x, y, z + 620, 1.4 + 3 * e, 0.3 * e, 0.55 * e, 0.8 * e);
    if (e > 0.05 && A.how !== "silent" && !A.told.beam) for (let i = 0; i < 4; i++) { const u = (time * 1.4 + i / 4) % 1; spaceSprite(2, x, y, z, x, y, z, 10 + 130 * (1 - u), 0.4, 0.8, 1.2, u * e * 1.2); } // prettier-ignore
    if (A.beam > 0) (spaceSprite(4, x, y, z, x, y, z + 1400, 30 * A.beam, 0.5, 0.8, 1.3), spaceSprite(4, x, y, z, x, y, z + 1400, 11 * A.beam, 2.4, 2.8, 3.2));
  }
  let g = 0;
  for (const s of A.shots) {
    if (!s.on) continue;
    spaceSprite(1, s.x, s.y, s.z, s.x, s.y, s.z, 2.5, 1.3, 0.5, 0.2, 1);
    spaceSprite(0, s.x, s.y, s.z, s.x, s.y, s.z, 7, 0.6, 0.2, 0.07);
    if (g++ % 7 === 0) spaceLight(s.x, s.y, s.z, 40, 1.4, 0.6, 0.2);
  }
  if (A.flash && A.flash.t > 0) { const F = A.flash, k = F.t / 0.3; spaceSprite(0, F.x, F.y, Q_FLANK + 4, F.x, F.y, Q_FLANK + 4, 50 * k, 1.6 * k, 0.8 * k, 0.3 * k); } // prettier-ignore
  // small craft along her side: they say how large she is
  for (let i = 0; i < 5; i++) { const u = (time * (0.006 + 0.003 * i) + hash(i * 3)) % 1, x = lerp(-1500, 1300, i % 2 ? u : 1 - u), y = 150 + 60 * hash(i), z = 300 + 60 * hash(i * 5), b = Math.sin(time * 3 + i * 2) > 0.6 ? 1 : 0.25; spaceSprite(0, x, y, z, x, y, z, 5, 0.9 * b, 0.25 * b, 0.12 * b), spaceSprite(0, x + 6, y, z, x + 6, y, z, 3, 0.4, 0.6, 0.8); } // prettier-ignore
  // the cabin when the drive is dead: one lamp left
  const K = PLACE.kit;
  if (A.dead > 0) ((K.cabin.on = 0.42 * A.dead), (K.desk.on = 0.35 * (1 - A.dead) + 0.12), (K.red.on *= 1 - A.dead * 0.7));
}

// ---------- the picture is over ----------
function bigDone() {
  BIG.over = true;
  bigFact("over");
  if (!QUEST.on) ((HUD.end = true), playStop("end"));
}
// what your choices here did, in plain words: from the facts alone, so the last card of the whole story can use it
function bigSum() {
  const f = k => fact("big." + k), safe = [], not = [], know = [], out = [], man = f("man"), pack = f("package"); // prettier-ignore
  if (man === "with") safe.push(f("vada") === "word" ? "He came away with you, and nobody was sent after him" : "He came away with you. They will want him back");
  else if (man === "stays") safe.push("He stayed. The hearth is lit, and somebody who is afraid of it sits beside it");
  else if (man === "dead") not.push("He is dead. He stood up between you and her");
  else not.push("He is still in the red room. The bell has rung by now");
  if (pack === "you") not.push("The case is with you. It talks at night, to him");
  else if (pack === "man") safe.push("The case. He has it, and he told you what it is");
  else if (man === "with" || man === "stays") f("end") === "out" && f("hearth") !== "took" ? not.push("The case is theirs, without his word. They will try it anyway") : safe.push("The case is theirs. It is warm on that ship for the first time in years");
  else not.push("The case is theirs, without his word");
  const ren = f("ren");
  if (ren === "saved") safe.push("Ren. You had her hand, and you pulled");
  else if (ren === "spared") safe.push("Ren. She was on her knees, and you told her to get up");
  else if (ren === "beaten") not.push("Ren. Alive, on her knees, and she knows your face");
  else if (ren === "dead") not.push("Ren. There will be one more cloth on the hearth");
  else if (ren === "never") safe.push("Ren. Shut behind a gate by a child");
  if (f("hurt")) not.push(f("hurt") === 1 ? "One of the watch. They will tie a cloth for that too" : `${f("hurt")} of the watch. They will tie cloths for them`);
  if (f("guns") === "held") out.push("Somebody told the guns to stop, and will have to say why");
  if (f("kid") === "friend") out.push("You promised a child a seat in your ship");
  if (f("swore")) out.push("You gave your word to say your house's name out loud");
  know.push(f("alarm") ? "Eleven thousand people, by the pipes" : f("vada") === "word" ? "Vada. She will not say it" : f("how") === "talk" && man === "left" ? "Vada. She let you walk out, and she will remember that you did" : "Nobody. They found an open grate, and a coat gone"); // prettier-ignore
  return [["Safe", safe], ["Not safe", not], ["Who knows you were there", know], ["Still open", out]].filter(q => q[1].length);
} // prettier-ignore

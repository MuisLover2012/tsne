// ===== the way home: their launch, flown by you, to the Concord =====
// You have told Oru about the man and the box (18zb, AMBU.fate) and nothing goes black: Oru walks ahead of you to the hatch at the end of the
// hold, you carry the box in your own hand, or the man gets up and comes along (life scenes hold-go-both, -man, -box). Behind the hatch
// is the launch: a cabin of two by four cells with one bench and one stick, part of the same level. From the moment its hatch opens the
// space outside is real there (17p `bridge`). You strap the box down, sit down, let go of the clamps, and fly it yourself: over their
// deck, where the lamps go out row after row, through what is left of the battle; into a patrol's searchlight; then the long burn
// (17n), the Concord growing from one light among the stars to all there is; and by hand into the lit mouth of her dock. The talk on the
// way is the life scenes launch-ride-both, -man, -box (content/life/launch.js): what happens out there opens their gates. Then the
// card, and you are home, some days later. Places, words and numbers: AMBUSH_DATA.launch and content/space/launch-home.js.
const LAUNCH = {
  turn: 0.45, // how quick she turns (a share of what your runner does), and how hard she pulls to the left under thrust
  pull: -0.25,
  right: [1.5, 0.03], // she rights herself as she comes free, her nose hung down in the slot: after so many seconds, so quick (radians a second)
  bits: 34, // bits of plate adrift among the wrecks
  cough: [4, 9], // seconds between two coughs of her drive
  wait: 5, // seconds Oru waits for you to get out of the way
  clamps: [0.15, 0.75, 1.3], // letting go: the first clamp, the second, and she is loose
  drop: -0.9, // cells a second she sinks as she comes loose
  patrol: { at: [54, -9, 6], M: "warden", k: 1.5, away: 14, seek: 17 }, // where they stand when their light finds you (on, right, up in your view), their ship and its size, how fast they leave, how long their light seeks at most
  dark: [0.55, 3.6], // the box: seconds from their light going out to every light on them, and until it is all back
  near: 0.8, // this share of the burn done, and the Concord is no longer a light
  lamps: 0.7, // and from here the lane has its lamps again
  dock: { top: 26, draw: [46, 74], ease: 3.5, foot: 3.2, shut: 175 }, // the last stretch: her top speed; the dock draws her in by itself, faster while you thrust (cells a second), after so many seconds; how far its arm reaches (in the Concord's radii), and how far before the mouth the light has you
  blink: [0, 0.18, 0.42, 0.6], // the box: on, off, on, off
};
const LAU = {
  st: "", // go (Oru leads you to the hatch), board (it is open), seat (clamped), loose, fly, home (the last stretch), light (the dock has you)
  t: 0, // seconds in this state
  held: false, // the package is in your hand
  belt: null, // the package as it lies strapped to the bench
  pat: null, // the patrol's ship
  wrecks: [],
  rows: 0,
  coughT: 0,
  blinkT: -9,
  knock: "", // ask (it has blinked at you), done
};
const lauD = () => AMBUSH_DATA.launch;
const lauGo = () => lifeOf("hold-go-" + AMBU.fate); // the scene to the hatch, and the one of the ride
const lauRide = () => lifeOf("launch-ride-" + AMBU.fate);
const lauTo = st => ((LAU.st = st), (LAU.t = 0));
const lauHatch = () => DOORS[lauD().door[1] * MW + lauD().door[0]];
const inLaunch = () => {
  const [x0, y0, x1, y1] = lauD().inside;
  return P.x > x0 && P.x < x1 && P.y > y0 && P.y < y1;
};
// what is saved of it: "" (not begun), "go" (on the way through the hold) or "board" (in the launch)
const launchAt = () => (!LAU.st ? "" : LAU.st === "go" ? "go" : "board");
// are you out in her (from the clamps to the Concord's dock)
const launchLoose = () => ["loose", "fly", "home", "light"].includes(LAU.st);
// the compass mark: the package on its case, then Oru, who goes ahead of you; aboard the bench, then the stick
function launchWhere() {
  const D = lauD(),
    go = lauGo();
  if (LEVEL.id !== AMBUSH_DATA.deck.level || !LAU.st || !go || BRG.on) return null;
  if (LAU.st !== "go") return LAU.held ? D.strap : D.seat;
  const { x, y } = lifeWhere(go, AMBU.fate !== "man" && !LAU.held ? "box" : "oru", go.t);
  return { x, y };
}

// ---- through the hold ----
// you have told Oru: everyone gets going (hold-go-*)
function launchCall() {
  const was = lifeOf("their-hold");
  if (was) Object.assign(was, { hidden: true, state: "done" });
  lauTo("go");
  Object.assign(LAU, { held: false, pat: null, rows: 0, knock: "", blinkT: -9 });
  if (AMBU.fate === "man") LAU.blinkT = TIME + 2.7; // (it stays, and blinks as you go)
  lifeStart("hold-go-" + AMBU.fate);
}
on("lifegate", d => {
  if (!LAU.st || d.scene !== "hold-go-" + AMBU.fate) return;
  if (d.name === "take-box") lauCarry(true);
  if (d.name === "wheel") lauSpace();
});
// the package in your hand (13s HANDS.parcel), or out of it
function lauCarry(on) {
  LAU.held = on;
  HS.hold = on ? { name: "parcel" } : null;
}
// the hatch is about to open: the launch hangs in its slot at the foot of their bridge, and what its glass shows is real from now on
function lauSpace() {
  const D = lauD(),
    W0 = AMBUSH_DATA.launch.wrecks;
  SHIP_ST.spots = [];
  SF.try = D.fight;
  delete SF.done[D.fight];
  startFlight();
  SF.try = null;
  SF.startT = Infinity;
  laneStart();
  laneOf().ask = lauAsk;
  MODE = "walk";
  $("stealth").style.display = "";
  $("toast").style.display = "none";
  bigSet(AMBUSH_DATA.flight.big, "still", D.at, D.yaw);
  for (const k of ["eye", 0, 1, 2, 3, "ports"]) BIG.lit[k] = -99;
  [SH.x, SH.y, SH.z] = bigAt(D.slot);
  SH.B = basis3(D.yaw, D.dip);
  SH.A = null;
  SH.vx = SH.vy = SH.vz = SH.thr = 0;
  LAU.from = [SH.x, SH.y, SH.z];
  // what is left of the battle lies ahead of the slot
  const B = basis3(D.yaw, 0);
  LAU.wrecks = W0.map(([m, f, r, u, k, w, on], i) => ({
    M: lauModel(m, k),
    p: toWorld(LAU.from, B, [f, r, u]),
    a: [hsh(i, 1, 71) * 6.28, hsh(i, 2, 71) * 2 - 1, hsh(i, 3, 71) * 6.28],
    w,
    on,
  }));
  // and between them bits of plate, some so near that they knock past the glass
  LAU.bits = Array.from({ length: LAUNCH.bits }, (_, i) => {
    const q = k => hsh(i, k, 73),
      a = q(1) * 6.28,
      r = 2.5 + q(2) * 13,
      [l, w, t] = [0.25 + q(3) * 1.1, 0.15 + q(4) * 0.6, 0.03 + q(5) * 0.08];
    return {
      M: { boxes: [[-l, l, -w, w, -t, t, [14, 15, 13, 15][(q(6) * 4) | 0]]] },
      p: toWorld(LAU.from, B, [50 + q(7) * (D.found + 40), Math.cos(a) * r, Math.sin(a) * r * 0.7]),
      a: [q(8) * 6, q(9) * 6, q(10) * 6],
      w: 0.2 + q(11) * 0.9,
    };
  });
  LEVEL.bridge = LEVEL.launch;
  CUR.out = OUTB;
  CUR.view = null;
  BRG.seen = 1;
}
on("newgame", () => Object.assign(LAU, { st: "", held: false, pat: null, end: null }));
// a ship's model at another size (made once)
const LAU_M = {};
const lauModel = (m, k) =>
  (LAU_M[m + k] ||= { boxes: SHIPS[m].boxes.map(b => b.map((v, i) => (i < 6 ? v * k : v))), tile: (SHIPS[m].tile || 1) * k });
// their deck made afresh: no launch yet, its belted package out of sight
on("built", () => {
  Object.assign(LAU, { st: "", held: false, pat: null, belt: null });
  if (!LEVEL.launch) return;
  LEVEL.bridge = null;
  CUR.out = null;
  LAU.belt = PROPS.find(p => p.m === "packageBelt") || null;
  PROPS = PROPS.filter(p => p !== LAU.belt);
  const S0 = lauD().seat;
  CUR.things.push({
    get x() {
      return LAU.st === "board" || (LAU.st === "fly" && !BRG.on) ? S0.x : -99;
    },
    y: S0.y,
    n: S0.n,
    a: () => (LAU.held ? S0.wait : S0.a),
    f: () => !LAU.held && lauSit(),
  });
});
// the package on the bench: your hand puts it down and the belt goes round it
on("prompt", A => {
  const s = lauD().strap;
  if (LAU.st !== "board" || !LAU.held || handing() || Math.hypot(P.x - s.x, P.y - s.y) > 1.25) return;
  A.t = s.a;
  A.cb = () => {
    HS.hold = null;
    handGive(
      ["package"],
      () => [s.x, s.y, s.z, -PI / 2],
      () => {
        LAU.held = false;
        if (LAU.belt) PROPS.push(LAU.belt);
        sfx("clatter", 0.4);
        sfx("tink", 0.5);
        LAU.blinkT = TIME + 1.2;
      },
    );
  };
});

// ---- the stick ----
// you sit down: the clamps still have her
function lauSit() {
  if (LAU.st === "fly") return bridgeSit(LANE.st === "burn"); // (you had got up on the burn)
  const go = lauGo();
  if (go) Object.assign(go, { hidden: true, state: "done" });
  lauHatch().hold = 0;
  lauTo("seat");
  SF.limit = { top: 0, turn: 0 };
  bridgeSit(true);
  sayHush();
  lifeStart("launch-ride-" + AMBU.fate);
}
// the prompts of the way home (17n burnPrompt): [what, what it does], or true for none
function lauAsk() {
  const D = lauD();
  if (LAU.st === "seat") return BRG.t > BRIDGE.sit ? [D.clamps, () => lauTo("loose")] : true;
  if (LAU.knock === "ask" && !LAU.pat) return [D.knock, lauKnock];
  if (LAU.pat && LAU.pat.st === "gone" && LANE.st === "lane") return [D.burn, lauBurn];
  return true;
}
// you knock on the console twice, and it answers
function lauKnock() {
  LAU.knock = "done";
  sfx("knock", 0.5);
  setTimeout(() => sfx("knock", 0.5), 260);
  LAU.blinkT = TIME + 1.3;
}
// one frame of it while you fly (17c shiptick: also on the burn). Nothing of a fight answers: no guns, no roll, no view from outside
on("shiptick", d => {
  if (LAU.end) LAU.end();
  if (!["seat", "loose", "fly", "home", "light"].includes(LAU.st)) return;
  const dt = d.dt,
    was = LAU.t;
  LAU.t += dt;
  SHIP_ST.spots = [];
  SH.cd = SH.evCd = 1;
  SH.brk = SH.patches = 0;
  KEYS_ONCE.KeyV = true;
  if (SH.view !== "cockpit") ((SH.view = "cockpit"), (SF.camBlend = null));
  if (LAU.st === "loose") lauLoose(was);
  else if (LAU.st === "fly") lauFly(dt, was);
  else if (LAU.st === "home") lauHome(dt);
});
// the clamps let go one after the other; she drops a hand's width and is yours
function lauLoose(was) {
  LAUNCH.clamps.forEach((t, i) => {
    if (was >= t || LAU.t < t) return;
    if (i < 2) {
      sfx("clank", 1);
      sfx("liftThud", 0.9);
      SH.shake = 0.5;
      return void rumble(160, 0.7, 0.4);
    }
    lauTo("fly");
    BRG.held = false;
    SF.limit = { top: lauD().slow[0], turn: LAUNCH.turn };
    SH.pull = LAUNCH.pull;
    SH.vz = LAUNCH.drop;
    sfx("hiss", 0.8);
    sfx("thrust", 0.6);
    LAU.coughT = 1.2;
    lauAt("loose");
  });
}
// open a gate of the ride's scene (and those before it); hurry: what was still to be said before it is left out
function lauAt(gate, hurry) {
  const L = lauRide(),
    g = L && L.gates.find(q => q.name === gate);
  if (!g) return;
  if (hurry && L.t < g.t0) ((L.t = g.t0 - 0.001), sayHush());
  for (const q of L.gates) if (q.t0 <= g.t0) lifeGo(L.id, q.name);
}
// by hand, from their deck to where the patrol lets you go; on the burn only what the scene waits for
function lauFly(dt, was) {
  const D = lauD(),
    far = Math.hypot(SH.x - LAU.from[0], SH.y - LAU.from[1], SH.z - LAU.from[2]);
  if ((LAU.coughT -= dt) < 0) {
    LAU.coughT = LAUNCH.cough[0] + Math.random() * (LAUNCH.cough[1] - LAUNCH.cough[0]);
    if (SH.thr > 0 || LANE.st === "burn") ((SH.shake = 0.3), sfx("thrust", 0.5), sfx("liftThud", 0.35));
  }
  if (LANE.st === "burn") return void (LANE.s > LANE_K("near") && lauAt("near"));
  SF.limit.top = D.slow[0] + (D.top - D.slow[0]) * smooth01(LAU.t / D.slow[1]); // (she comes up slowly)
  if (LAU.t > LAUNCH.right[0] && LAU.t < 12 && SH.B.f[2] < 0)
    for (const a of ["f", "u"]) SH.B[a] = rot3(SH.B[a], SH.B.r, -LAUNCH.right[1] * dt);
  // their lamps go out ahead of you, one row after another
  while (LAU.rows < D.rows.length && LAU.t > D.rows[LAU.rows][0]) {
    const row = D.rows[LAU.rows++][1];
    delete BIG.lit[row];
    sfx("clank", 0.25);
    if (LAU.rows === 1) lauAt("lamps");
  }
  if (far > D.clear) lauAt("wreck");
  if (!LAU.pat && far > D.seek) lauSeek();
  if (LAU.pat && LAU.pat.st === "seek" && (far > D.found || LAU.pat.t > LAUNCH.patrol.seek)) lauFound(); // (hide among the wrecks, and it still comes to you)
  if (LAU.pat) lauPatrol(dt);
}
const LANE_K = k => LAUNCH[k] * laneOf().burn.dist;

// ---- the patrol ----
// first you only see their searchlight: they stand where you will come out of the wrecks, and it goes slowly over them
function lauSeek() {
  const D = lauD(),
    [on, r, u] = LAUNCH.patrol.at,
    p = toWorld(LAU.from, basis3(D.yaw, 0), [D.found + on, r, u]);
  LAU.pat = { st: "seek", t: 0, p, B: basis3(D.yaw + PI, 0), beam: 1, lit: true, still: 0, asked: 0 };
}
// then it finds you: they stand off your bow (wherever you have flown), and turn to you
function lauFound() {
  const S0 = LAUNCH.patrol,
    p = LAU.pat,
    v = [p.p[0] - SH.x, p.p[1] - SH.y, p.p[2] - SH.z],
    d = Math.hypot(...v);
  if (d > S0.at[0] * 1.5 || dot3(v, SH.B.f) < d * 0.8) p.p = toWorld([SH.x, SH.y, SH.z], SH.B, S0.at);
  const to = norm3([SH.x - p.p[0], SH.y - p.p[1], SH.z - p.p[2]]);
  Object.assign(p, { st: "ask", t: 0, B: basis3(Math.atan2(to[1], to[0]), Math.asin(to[2])) });
  sfx("lamprow", 0.8);
  sfx("alert", 0.25);
  lauAt("found", true);
}
// they wait until you hold still (or do it for you), then what is aboard answers; and they let you go
function lauPatrol(dt) {
  const p = LAU.pat,
    D = lauD().patrol,
    v = Math.hypot(SH.vx, SH.vy, SH.vz);
  p.t += dt;
  if (p.st === "ask") {
    if (p.t > 3) p.still = SH.thr <= 0 && v < 1.6 ? p.still + dt : 0;
    if (p.asked < 1 && p.t > 3 + D.patience[0] && !p.still) ((p.asked = 1), say(D.name, D.again, { voice: "radio", now: true }));
    if (p.asked < 2 && p.t > 3 + D.patience[1] && !p.still) {
      p.asked = 2;
      say(D.name, D.held, { voice: "radio", now: true });
      SF.limit = { top: 0, turn: LAUNCH.turn }; // (their hold on her: her drive dies)
      sfx("clank", 0.9);
    }
    if (p.still > D.still) ((p.st = "heard"), (p.t = 0), lauAt("quiet"));
  } else if (p.st === "dark") {
    const [a, b] = LAUNCH.dark;
    if (p.lit && p.t > a) ((p.lit = false), sfx("liftThud", 0.5));
    if (p.t > b) ((p.st = "back"), (p.lit = true), (p.t = 0), sfx("lamprow", 0.6), lauAt("lit"));
  } else if (p.st === "waved") {
    if (p.t > 0.9) ((p.st = "back"), lauAt("lit")); // (his four words were enough: only their searchlight went out)
  } else if (p.st === "gone") {
    const k = Math.min(1, p.t / 4) * LAUNCH.patrol.away;
    p.p = p.p.map((q, i) => q + p.B.f[i] * k * dt);
    p.B = basis3(Math.atan2(p.B.f[1], p.B.f[0]) + 0.16 * dt * (p.t < 7 ? 1 : 0), Math.asin(p.B.f[2]) * (1 - dt * 0.3));
  }
}
// the ride's scene has come to a gate: what is out there answers it
on("lifeat", d => {
  const p = LAU.pat;
  if (d.scene !== "launch-ride-" + AMBU.fate) return;
  if (d.name === "dark" && p) {
    p.beam = 0;
    sfx("clank", 0.5);
    if (AMBU.fate === "man") ((p.st = "waved"), (p.t = 0), lifeGo(d.scene, "dark"));
    else ((p.st = "dark"), (p.t = 0), (LAU.blinkT = TIME - 0.05), lifeGo(d.scene, "dark"));
  }
  if (d.name === "passed" && p) {
    ((p.st = "gone"), (p.t = 0), (p.beam = 0));
    SF.limit = { top: lauD().top, turn: LAUNCH.turn };
    lifeGo(d.scene, "passed");
  }
  if (d.name === "wreck" && AMBU.fate === "box") LAU.blinkT = TIME + 2;
  if (d.name === "found" && AMBU.fate === "box" && !LAU.knock) ((LAU.knock = "ask"), (LAU.blinkT = TIME));
});

// ---- the burn, and the dock ----
// you light the drive: hours pass, the Concord grows (17n)
function lauBurn() {
  const D = laneOf();
  BIG.on = null;
  LAU.pat = null;
  LAU.knock = "done";
  SF.limit = null;
  burnStart();
  D.buoys.from = SH.x + D.burn.dist * LAUNCH.lamps;
  lauAt("burn");
}
on("lane", d => {
  if (LAU.st !== "fly" || d.st !== "done") return;
  lauTo("home");
  SF.limit = { top: LAUNCH.dock.top, turn: LAUNCH.turn };
  SH.pull = 0;
  lauAt("dock");
});
// where the dock's arm ends: the lit mouth
function lauMouth() {
  const C = concordAt(Object.assign(spaceWorld(), laneSky())),
    d = norm3(spaceWorld().concord.dock);
  return [C.x, C.y, C.z].map((v, i) => v + d[i] * C.r * LAUNCH.dock.foot);
}
// the last stretch is yours; the dock draws her in a little by itself, and toward the middle of its light
function lauHome(dt) {
  const K = LAUNCH.dock,
    M = lauMouth(),
    k = Math.min(1, LAU.t / K.ease),
    v = clamp(Math.hypot(SH.vx, SH.vy, SH.vz) / K.top, 0, 1);
  SH.x += (K.draw[0] + (K.draw[1] - K.draw[0]) * v) * dt * k;
  for (const [a, i] of [
    ["y", 1],
    ["z", 2],
  ])
    SH[a] += (M[i] - SH[a]) * dt * 0.2 * k;
  if (M[0] - SH.x < K.shut) (lauTo("light"), lauEnd());
}
// the hall in her dock's mouth, in the Concord's radii out along its arm: walls with ribs and lamps toward you, and before the light the
// decks, the ships and the cranes that stand dark against it
function lauHall(R) {
  const b = [
    [2.3, 2.47, -0.2, -0.122, -0.115, 0.115, 14],
    [2.3, 2.47, 0.122, 0.2, -0.115, 0.115, 14],
    [2.3, 2.47, -0.2, 0.2, 0.07, 0.115, 14],
    [2.3, 2.47, -0.2, 0.2, -0.115, -0.07, 15],
    [2.303, 2.312, -0.12, 0.12, -0.024, -0.018, 15],
    [2.303, 2.312, -0.12, 0.12, 0.022, 0.027, 15],
    [2.303, 2.33, -0.118, -0.05, -0.07, -0.052, 15],
    [2.31, 2.33, -0.1, -0.09, -0.052, -0.034, 15],
    [2.303, 2.335, 0.038, 0.116, -0.07, -0.046, 15],
    [2.31, 2.33, 0.06, 0.082, -0.046, -0.036, 15],
    [2.303, 2.32, -0.034, 0.012, -0.018, -0.006, 15],
    [2.303, 2.315, 0.05, 0.095, 0.027, 0.041, 15],
    [2.303, 2.315, -0.1, -0.06, 0.027, 0.036, 15],
    [2.32, 2.326, -0.03, -0.026, 0.01, 0.07, 15],
    [2.32, 2.326, -0.045, -0.011, 0.01, 0.014, 15],
  ];
  for (let i = 0; i < 9; i++) b.push([2.303, 2.31, -0.112 + i * 0.028, -0.11 + i * 0.028, -0.07, 0.07, 15]);
  for (let i = 0; i < 4; i++) {
    const x = 2.335 + i * 0.038;
    b.push([x, x + 0.007, -0.122, -0.112, -0.07, 0.07, 15], [x, x + 0.007, 0.112, 0.122, -0.07, 0.07, 15]);
    b.push([x, x + 0.007, -0.122, 0.122, 0.062, 0.07, 15]);
    for (const y of [-0.1215, 0.1195])
      b.push([x + 0.012, x + 0.03, y, y + 0.002, -0.02, -0.016, 20], [x + 0.012, x + 0.03, y, y + 0.002, 0.024, 0.028, 20]);
  }
  return { boxes: b.map(q => q.map((v, i) => (i < 6 ? v * R : v))), R };
}
// that hall, and the lamps that lead into it, running toward the mouth
function lauDrawHall(halos) {
  const sc = spaceWorld(),
    C = concordAt(sc),
    D = norm3(sc.concord.dock),
    at = [C.x, C.y, C.z].map((v, i) => v + D[i] * C.r * 0.9);
  if (C.r < 500) return;
  if (!LAU.hall || LAU.hall.R !== C.r) LAU.hall = lauHall(C.r);
  const B = basis3(Math.atan2(D[1], D[0]), Math.asin(D[2]));
  drawModel(LAU.hall, at, B, { dark: 0.1 });
  for (let i = 0; i < 9; i++)
    for (const y of [-0.09, 0.09]) {
      const p = toWorld(at, B, [(2.5 + i * 0.055) * C.r, y * C.r, -0.085 * C.r]),
        q = evaProj(...p);
      if (!q || behind(q)) continue;
      const on = 0.35 + 0.65 * Math.max(0, Math.sin(TIME * 5 + i * 0.8)) ** 3;
      halos.push({
        x: q[0],
        y: q[1],
        z: 0,
        r: clamp(2600 / q[2], 1.2, 7) * RS,
        i: on,
        c: i % 2 ? [255, 190, 110] : [150, 255, 200],
      });
    }
}

// ---- the light takes you: the card, and home ----
// the picture goes to light, then to black with the card; then you are home, some days later. Your hands are free again when it clears
function lauEnd() {
  const T = lauD().times,
    s = $("cutFade").style,
    el = $("cutTitle"),
    t0 = TIME;
  sfx("hiss", 0.6);
  LAU.end = () => {
    const t = TIME - t0,
      home = T.light + T.black + T.card;
    if (t < T.light + T.black) {
      const k = clamp((t - T.light) / T.black, 0, 1);
      s.display = "block";
      s.background = `rgb(${[255, 226, 186].map(v => Math.round(v * (1 - k))).join(",")})`;
      return void (s.opacity = clamp(t / T.light, 0, 1).toFixed(3));
    }
    if (t < home) {
      const u = t - T.light - T.black;
      if (!el.innerHTML.includes("<h1>")) el.innerHTML = `<div><h1>${lauD().card}</h1></div>`;
      el.style.display = "flex";
      el.style.opacity = clamp(Math.min(u / 0.8, (T.card - u) / 0.7), 0, 1).toFixed(2);
      if (AMBU.ended || u < 1) return;
      return launchHome();
    }
    el.style.display = "none";
    introFade(clamp(1 - (t - home) / T.out, 0, 1));
    if (t > home + T.out) LAU.end = null;
  };
}
// home, some days later: your room in Berth 31, what you were paid, and the side jobs still there
function launchHome() {
  const H = lauD().home,
    it = H[AMBU.fate];
  AMBU.ended = true;
  lauTo("");
  lauCarry(false);
  bridgeLeave();
  MODE = "walk";
  sayHush();
  for (const id of ["hud", "ammo"]) $(id).style.opacity = "";
  BIG.on = SF.on = null;
  LANE.on = false;
  ambGo(H.level);
  P.a = -PI / 2; // (across your room, to the door)
  S.cr += it.pay;
  $("stealth").style.display = "";
  emit("story", { at: "ended" });
  toast(it.text, 11);
}
on("tick", d => {
  if (LAU.end) LAU.end();
  const hold = lifeOf("their-hold");
  if (hold && hold.state === "run" && hold.t > 1.1 && hold.t < 1.2 && TIME - LAU.blinkT > 5) LAU.blinkT = TIME; // (on its case, as you come in)
  if (!LAU.st || LAU.st === "light") return;
  S.armed = false;
  P.gun = P.ads = 0;
  const go = lauGo();
  if (LAU.st === "go" && go) {
    if (P.y > 26.5) lifeGo(go.id, "wheel");
    // stand in Oru's way and she waits for you to step aside, but not for ever
    const waits = go.gates.some(g => !g.open && go.t >= g.t0) || go.t !== LAU.was;
    LAU.stuck = waits ? 0 : (LAU.stuck || 0) + d.dt;
    if (LAU.stuck > LAUNCH.wait) go.held = true;
    LAU.was = go.t;
    if (lauHatch().open > 0.8) lauTo("board");
  }
  if (LAU.st === "board" && go && inLaunch()) lifeGo(go.id, "aboard");
});

// home from then on: your own door opens to you (the intro held it, 18u), shuts again behind you, and Hob no longer stands at it
on("built", () => {
  const at = LEVEL.intro && LEVEL.intro.door,
    D = () => DOORS[introDoorKey()];
  if (!at) return;
  CUR.things.push({
    get x() {
      return AMBU.ended && !INTRO.on && D() && D().open < 0.05 ? at.x : -99;
    },
    y: at.y,
    n: "Door",
    a: () => "open it",
    f: () => (Object.assign(D(), { hold: 1, user: true }), sfx("door", 0.5)),
  });
});
on("tick", () => {
  const hob = AMBU.ended && !INTRO.on && LEVEL.intro && personById("hob");
  if (hob) hob.hidden = true;
});

// ---- its light ----
// the package's small light: two blinks from blinkT
const lauBlink = () => {
  const t = TIME - LAU.blinkT,
    [a, b, c, d] = LAUNCH.blink;
  return (t > a && t < b) || (t > c && t < d) ? 1 : 0;
};
// what falls in through the glass: their deck's lamps, a burning wreck, the patrol's searchlight, the lane's lamps, the Concord
function lauGlass() {
  if (LAU.st === "board" || LAU.st === "seat" || LAU.st === "loose") return 0.3;
  if (LAU.st === "home") return Math.min(1, 0.55 + LAU.t * 0.03);
  if (LAU.st !== "fly") return LAU.st === "light" ? 1 : 0.1;
  if (LANE.st === "burn") {
    const k = LANE.s / laneOf().burn.dist;
    return 0.1 + 0.45 * k ** 3 + (k > LAUNCH.lamps ? 0.3 * Math.max(0, Math.sin(TIME * 9)) ** 6 : 0);
  }
  if (LAU.pat && LAU.pat.beam) return 1;
  return 0.08 + 0.22 * (1 - LAU.rows / lauD().rows.length);
}
Object.assign(FLICKER, {
  launch: () =>
    LAU.st === "loose" || (LAU.st === "fly" && LAU.t < 0.8) ? (hsh(Math.floor(TIME * 14), 4, 88) < 0.5 ? 0.25 : 1) : 1,
  launchglass: lauGlass,
  boxlight: lauBlink,
});

// ---- what is out there with you ----
on("lanedraw", ({ halos }) => {
  if (!LAU.st || LAU.st === "go") return;
  if (LANE.st === "lane") (lauDrawDeck(), lauDrawWrecks(halos), lauDrawPatrol(halos));
  else lauDrawHall(halos);
});
// your own ship, where they put her down, dark
function lauDrawDeck() {
  if (!BIG.on) return;
  const p = bigAt(BIG.on.rest);
  if (inView(p, 6)) drawModel(SHIPS.runner, p, restBasis(), { skip: tornOff(), light: bigGlint(), dark: 0.1, hurt: () => 0.2 });
}
// burnt ships turning slowly, one with a light still blinking, one still burning inside, and bits of plate between them
function lauDrawWrecks(halos) {
  for (const b of LAU.bits)
    if (inView(b.p, 2))
      drawModel(b.M, b.p, basis3(b.a[0] + TIME * b.w, b.a[1] + TIME * b.w * 0.7, b.a[2]), {
        dark: -0.35 + Math.hypot(b.p[0] - EC.x, b.p[1] - EC.y, b.p[2] - EC.z) / 160,
      });
  for (const [i, w] of LAU.wrecks.entries()) {
    if (!inView(w.p, 5)) continue;
    const d = Math.hypot(w.p[0] - EC.x, w.p[1] - EC.y, w.p[2] - EC.z),
      B = basis3(w.a[0] + TIME * w.w, w.a[1], w.a[2] + TIME * w.w * 0.6);
    drawModel(w.M, w.p, B, {
      hurt: pt => (pt.c >= 16 || hsh(pt.faces[0].q[0][0] * 9, i, 7) < 0.4 ? 0.35 : 0),
      dark: d / 420 - 0.75,
    });
    const q = evaProj(...w.p);
    if (!q || behind([q[0], q[1], q[2] - 3])) continue;
    if (w.on === "blink" && Math.sin(TIME * 2.2 + i) > 0.86)
      halos.push({ x: q[0], y: q[1], z: 0, r: clamp(70 / d, 1.4, 5) * RS, i: 1, c: [255, 70, 50] });
    if (w.on === "fire")
      halos.push({
        x: q[0],
        y: q[1],
        z: 0,
        r: clamp(170 / d, 2, 9) * RS,
        i: 0.35 + 0.25 * hsh(Math.floor(TIME * 11), i, 5),
        c: [255, 140, 60],
      });
  }
}
// the patrol: its lamps, its searchlight on you
function lauDrawPatrol(halos) {
  const p = LAU.pat,
    S0 = LAUNCH.patrol;
  if (!p) return;
  const M = lauModel(S0.M, S0.k),
    d = Math.hypot(p.p[0] - EC.x, p.p[1] - EC.y, p.p[2] - EC.z),
    nose = toWorld(p.p, p.B, [SHIPS[S0.M].len ? SHIPS[S0.M].len * S0.k * 0.45 : 4, 0, -0.6]);
  drawModel(M, p.p, p.B, { hurt: () => (p.lit ? 0 : 0.6), dark: p.lit ? 0.2 : 1.3 });
  if (p.lit)
    for (const [r, u, c] of [
      [-3.2, 0.4, [255, 80, 60]],
      [3.2, 0.4, [120, 255, 170]],
      [0, 1.6, [230, 238, 255]],
    ]) {
      const q = evaProj(...toWorld(p.p, p.B, [-0.5, r, u]));
      if (q && !behind(q)) halos.push({ x: q[0], y: q[1], z: 0, r: clamp(80 / d, 1.2, 4) * RS, i: 0.7, c });
    }
  if (!p.beam) return;
  const q = evaProj(...nose);
  if (p.st === "seek") {
    // (a shaft going over the wrecks, and past you)
    const a = Math.sin(p.t * 0.55 + 2.6) * 0.55,
      to = basis3(lauD().yaw + PI + a, -0.05 + Math.sin(p.t * 0.8) * 0.08).f;
    beamDraw(nose, to, 120, 0.09, 1.6);
    if (q)
      halos.push({ x: q[0], y: q[1], z: 0, r: (5 + 21 * Math.max(0, 1 - Math.abs(a) * 4)) * RS, i: 0.85, c: [225, 236, 255] });
    return;
  }
  beamShow(halos, nose, norm3([SH.x - nose[0], SH.y - nose[1], SH.z - nose[2]]));
  if (q) halos.push({ x: q[0], y: q[1], z: 0, r: 26 * RS, i: 0.9, c: [225, 236, 255] });
}

// ---- coming back to it ----
// a save from the way to the launch, or from inside it: from the start of that part
function launchBack(at) {
  if (LEVEL.id !== AMBUSH_DATA.deck.level) return;
  ENEMIES = ENEMIES.filter(e => e.dead);
  Object.assign(P, { x: 5.4, y: 20.5, ex: 5.4, ey: 20.5, a: PI });
  if (holdDoor()) holdDoor().hold = 1;
  if (at !== "board") return; // (the tick in the hold starts it, 18zb)
  launchCall();
  const go = lauGo();
  go.t = go.gates.find(g => g.name === "aboard").t0 - 0.05;
  for (const g of go.gates) if (g.t0 < go.t) g.open = true;
  lauSpace();
  lauTo("board");
  if (AMBU.fate !== "man") lauCarry(true);
  Object.assign(P, { x: 3.5, y: 33.4, ex: 3.5, ey: 33.4, a: 0 });
}
// index.html#ambush=hold (at the shut door, nobody after you) or =launch (in the launch, with the man and the box)
function launchTry(part) {
  ENEMIES = [];
  AMBU.stage = 5;
  Object.assign(P, { x: 8.6, y: 20.5, ex: 8.6, ey: 20.5, a: PI });
  $("toast").style.display = "none";
  if (part !== "launch") return;
  AMBU.fate = "both";
  launchBack("board");
}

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
  // where they stand when their light finds you (on, right, up in your view), the way they then come round you, close: [seconds, on, right, up];
  // their boat's size, how fast they leave and which way, how long their light seeks at most
  patrol: {
    at: [54, -9, 6],
    round: [
      [0, 54, -9, 6],
      [8, 17, -5.5, 3.4],
      [16, 13.5, 1, 2.6],
      [30, 14.5, 5.5, 2.9],
    ],
    k: 1.45,
    away: 15,
    off: [0.25, 0.94, 0.2],
    seek: 17,
  },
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
  sticks: [], // her stick and her lever as they stand there with nobody's hands on them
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
  lauDeck();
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
  LAU.sticks = PROPS.filter(p => p.m === "launchstick");
  lauDashSet();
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
// ---- your hands ----
// your right hand is round her one stick, your left round the lever of her drive (13s HS.hold). The stick leans the way you steer, a little late,
// and the lever goes forward with the thrust; the clamps, a cough of the drive and the burn shake them. lauD().stick and .lever: where each stands on
// the floor and how high your hand has it
const LAUH = {
  shade: -1.45, // your gloves in the light of the dials (less is brighter); what comes in through the glass lights them more
  f: null, // which way her nose stood a frame ago
  r: 0, // how far the stick leans to the right,
  u: 0, // and back to you (radians)
  push: 0, // how far the lever is forward (0 to 1)
  lean: 0.3, // the most it leans,
  rate: 0.42, // at this turn of the nose (radians a second)
  ease: 7, // how quick your hands follow
  throw: 0.34, // the lever's way, radians
  stick: [0, 0, 0], // their turns, as HANDS wants them
  lever: [0, 0, 0],
};
// where a hand has its grip: [x, y, z, facing, and its elbow]
function lauHandAt(side) {
  const { at, high } = side < 0 ? lauD().lever : lauD().stick,
    [, back, right] = side < 0 ? LAUH.lever : LAUH.stick,
    j = k => (hsh(Math.floor(TIME * 22), side + 2, k) - 0.5) * Math.min(1, SH.shake || 0) * 0.02,
    x = at[0] - Math.sin(back) * high + j(1),
    y = at[1] + Math.sin(right) * high + j(2),
    z = Math.cos(back) * Math.cos(right) * high + j(3);
  return [x, y, z, 0, at[0] - 0.27, at[1] + side * 0.17, high - 0.17];
}
// each frame at the stick: how the two of them stand. You take hold once you have settled in the seat
function lauHands(dt) {
  if (BRG.on && BRG.up < 0 && BRG.t > BRIDGE.sit * 0.7 && !HS.hold) lauStick(true);
  const f0 = LAUH.f || SH.B.f,
    d = SH.B.f.map((v, i) => (v - f0[i]) / Math.max(dt, 0.001)),
    k = 1 - Math.exp(-dt * LAUH.ease),
    to = v => clamp(v / LAUH.rate, -1, 1) * LAUH.lean;
  LAUH.f = SH.B.f.slice();
  LAUH.r += (to(dot3(d, SH.B.r)) - LAUH.r) * k;
  LAUH.u += (to(dot3(d, SH.B.u)) * 0.7 - LAUH.u) * k;
  LAUH.push += ((LANE.st === "burn" || SH.boost ? 1 : SH.thr > 0 ? 0.7 : 0) - LAUH.push) * k * 0.6;
  Object.assign(LAUH.stick, [0, LAUH.u, LAUH.r]);
  Object.assign(LAUH.lever, [0, 0.16 - LAUH.push * LAUH.throw, 0]);
}
// ---- what you hear of her ----
Object.assign(SFX, {
  // her one drive, through the seat and the hull: a low uneven drone, one breath of it (the next starts before it is gone)
  launchdrive: (nz, tone) => {
    tone("sawtooth", 43, 41, 1.3, 0.05);
    tone("triangle", 86, 83, 1.2, 0.07, 0.05);
    tone("square", 21.5, 21, 1.1, 0.02, 0.1);
    nz(1.1, 170, 120, 0.16, "lowpass", 1, 0.05);
  },
  // her plates under the long burn: a seam that gives, a rivet that ticks
  launchcreak: (nz, tone) => {
    const r = 0.85 + Math.random() * 0.4;
    tone("triangle", 212 * r, 168 * r, 0.55, 0.05);
    tone("sawtooth", 106 * r, 97 * r, 0.6, 0.025, 0.08);
    nz(0.3, 900 * r, 420, 0.07, "bandpass", 4, 0.05);
    nz(0.02, 2600, 1500, 0.1, "bandpass", 3, 0.62);
  },
});
const LAUS = { hum: 0, creak: 2 }; // seconds to the next of each
function lauHear(dt) {
  const burn = LANE.st === "burn";
  if ((LAUS.hum -= dt) < 0 && LAUH.push > 0.08 && LAU.st !== "light") {
    LAUS.hum = 0.85;
    sfx("launchdrive", burn ? 0.8 : 0.3 + 0.4 * LAUH.push);
  }
  if (!burn || (LAUS.creak -= dt) > 0) return;
  LAUS.creak = 2.5 + Math.random() * 4;
  sfx("launchcreak", 0.6 + Math.random() * 0.4);
}
// ---- what moves on her dash ----
// three needles (how fast she goes, how hard the drive works, how hot it has got) and the cord in her window, a pendulum that lags behind the ship
const LAUM = {
  dials: [27, 52, 77], // where each stands on the console's model (04p),
  needles: [],
  say: [0, 0, 0], // and what it says (0 to 1)
  ease: [3, 6, 0.35],
  cord: [6.8, 33.25, 1.45], // where the cord hangs from: the ceiling
  glass: [6.9, 33.78, 0.66], // where the box's light shows in her front pane, mirrored
  bits: [], // its pieces, each so far down it
  a: [0, 0], // how far it hangs back, and to the right (radians), and how fast that changes
  v: [0, 0],
  swing: 34,
  drag: 1.5,
};
// put them in, as the deck is made
function lauDashSet() {
  const D = PROPS.find(p => p.m === "launchdash"),
    put = (m, x, y, z) => {
      const p = { m, x, y, fa: 0, z };
      if (fitProp(p)) PROPS.push(p);
      return p;
    };
  LAUM.needles = LAUM.dials.map(cx => {
    const at = [D.x + 5.4 / 64, D.y + (cx - 51.5) / 64];
    put("launchdial", ...at, 28 / 64 - 16 / 128);
    return put("launchneedle0", ...at, 28 / 64 - 13.5 / 128);
  });
  LAUM.bits = [
    ["charmcord", 0],
    ["charmcord", 0.075],
    ["charmcord", 0.15],
    ["charmknot", 0.215],
    ["charmcord", 0.27],
    ["charmwasher", 0.38],
  ].map(([m, down]) => Object.assign(put(m, ...LAUM.cord), { down }));
  LAUM.glint = put("launchglint", ...LAUM.glass);
  lauDash(0);
}
// each frame: where they stand
function lauDash(dt) {
  const v = SF.on ? Math.hypot(SH.vx, SH.vy, SH.vz) : 0,
    burn = LANE.st === "burn" && LAU.st === "fly",
    jump = burn || SH.shake > 0.1 ? (hsh(Math.floor(TIME * 24), 5, 9) - 0.5) * 0.07 : 0;
  [burn ? 0.93 : clamp(v / 12, 0, 1) * 0.6, LAUH.push * (burn ? 0.96 : 0.62), burn ? 1 : 0.18 + 0.4 * LAUH.push].forEach(
    (to, i) => {
      LAUM.say[i] += (to - LAUM.say[i]) * (1 - Math.exp(-dt * LAUM.ease[i]));
      if (LAUM.needles[i])
        LAUM.needles[i].mm =
          PROP_M["launchneedle" + Math.round(clamp(LAUM.say[i] + (i ? jump : jump / 2), 0, 1) * (NEEDLES - 1))];
    },
  );
  [burn ? -0.5 : -0.3 * LAUH.push, -LAUH.r * 1.5].forEach((to, i) => {
    LAUM.v[i] += ((to - LAUM.a[i]) * LAUM.swing - LAUM.v[i] * LAUM.drag + jump * 60) * dt;
    LAUM.a[i] += LAUM.v[i] * dt;
  });
  // the box blinking at your back, with nobody else aboard: her glass gives it back to you
  if (LAUM.glint) LAUM.glint.x = AMBU.fate === "box" && lauBlink() ? LAUM.glass[0] : -99;
  const [x, y, z] = LAUM.cord;
  for (const b of LAUM.bits) {
    b.x = x + Math.sin(LAUM.a[0]) * b.down;
    b.y = y + Math.sin(LAUM.a[1]) * b.down;
    b.z = z - 0.08 - Math.cos(LAUM.a[0]) * Math.cos(LAUM.a[1]) * b.down;
  }
}
// your hands on them (they are drawn with your hands then), or off (they stand there by themselves)
function lauStick(on) {
  HS.hold = on ? { name: "helm", at: lauHandAt } : null;
  PROPS = PROPS.filter(p => p.m !== "launchstick").concat(on ? [] : LAU.sticks);
}
// her stick in your hand: a dark steel rod, its end wound with strips of leather in two browns, the last of them come loose; held at the top
HELD.stick = [
  [15, 15, 150],
  set => {
    set(6, 8, 6, 8, 0, 128, 15);
    set(6, 6, 6, 6, 0, 128, 14);
    set(5, 9, 5, 9, 124, 127, 15);
    for (let z = 128; z < 150; z++) {
      const c = (z >> 1) % 4 === 0 ? 32 : 37;
      set(5, 9, 4, 10, z, z, c);
      set(4, 10, 5, 9, z, z, c);
    }
    set(4, 5, 3, 3, 112, 129, 37);
  },
  [3, 3, 7, 8],
  0,
  0,
  [7.5, 7.5, 142],
];
// and the lever of her drive: a flat bar out of a slotted box, its grip in worn dark leather, one edge rubbed lighter
HELD.lever = [
  [17, 17, 150],
  set => {
    set(7, 9, 7, 8, 0, 130, 15);
    set(7, 7, 7, 7, 0, 130, 14);
    set(6, 10, 6, 10, 130, 149, 37);
    set(5, 11, 7, 9, 131, 148, 37);
    set(6, 6, 6, 6, 131, 149, 32);
    set(6, 10, 6, 10, 128, 129, 15);
  },
  [3, 3, 7, 8],
  0,
  0,
  [8.5, 8.5, 142],
];
Object.assign(HANDS, {
  helm: {
    loop: true,
    get shade() {
      return LAUH.shade - 0.7 * (LAU.st === "seat" ? 0 : lauGlass());
    },
    L: [[0, "deck", null, LAUH.lever, "pinch", "lever"]],
    R: [[0, "deck", null, LAUH.stick, "pinch", "stick"]],
  },
});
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
  lauHands(dt);
  lauDash(dt);
  lauHear(dt);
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
    if (SH.thr > 0 || LANE.st === "burn") ((SH.shake = 0.3), sfx("clankL", 0.3), sfx("liftThud", 0.6));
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
  // from where they are now they come in to you, and keep off your bow from then on, whatever you do
  const Y = basis3(Math.atan2(SH.B.f[1], SH.B.f[0]), 0),
    o = [p.p[0] - SH.x, p.p[1] - SH.y, p.p[2] - SH.z];
  Object.assign(p, { st: "ask", t: 0, met: 0, Y, first: [dot3(o, Y.f), dot3(o, Y.r), dot3(o, Y.u)] });
  sfx("lamprow", 0.8);
  sfx("alert", 0.25);
  lauAt("found", true);
}
// where they are on their way round you, their bow and their light always at you
function lauRound(p, dt) {
  const R = LAUNCH.patrol.round;
  p.met += dt;
  let i = 0;
  while (i < R.length - 2 && p.met >= R[i + 1][0]) i++;
  const [a, b] = [R[i], R[i + 1]],
    u = smooth01((p.met - a[0]) / (b[0] - a[0])),
    from = i ? a.slice(1) : p.first,
    to = norm3(
      [0, 1, 2].map(k => -(p.p = toWorld([SH.x, SH.y, SH.z], p.Y, vMix(from, b.slice(1), u)))[k] + [SH.x, SH.y, SH.z][k]),
    );
  p.B = basis3(Math.atan2(to[1], to[0]), Math.asin(to[2]));
}
// they wait until you hold still (or do it for you), then what is aboard answers; and they let you go
function lauPatrol(dt) {
  const p = LAU.pat,
    D = lauD().patrol,
    v = Math.hypot(SH.vx, SH.vy, SH.vz);
  p.t += dt;
  if (p.st !== "seek" && p.st !== "gone") lauRound(p, dt);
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
    // they turn their side to you and go
    const S0 = LAUNCH.patrol,
      k = smooth01(p.t / 5) * S0.away,
      w = [0, 1, 2].map(i => p.Y.f[i] * S0.off[0] + p.Y.r[i] * S0.off[1] + p.Y.u[i] * S0.off[2]),
      turn = Math.min(1, dt * 1.1),
      yaw = Math.atan2(p.B.f[1], p.B.f[0]);
    p.B = basis3(yaw + angDiff(yaw, Math.atan2(w[1], w[0])) * turn, Math.asin(p.B.f[2]) * (1 - turn) + Math.asin(w[2]) * turn);
    p.p = p.p.map((q, i) => q + p.B.f[i] * k * dt);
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
  el.style.display = "none";
  el.innerHTML = `<div><h1>${lauD().card}</h1></div>`;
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
// Oru's wheel beside the hatch goes round under her hands, a sixth of a turn at each pull (seconds after its gate; her hands: content/life/their-hold.js)
const LAU_PULLS = [
  [0.2, 0.9],
  [1.2, 1.8],
];
function lauWheel(go) {
  const g = go.gates.find(q => q.name === "wheel"),
    p = g && PROPS.find(q => q.m === "hatchWheel");
  if (!p) return;
  const turn = LAU_PULLS.reduce((s, [a, b]) => s + smooth01(clamp((go.t - g.t0 - a) / (b - a), 0, 1)), 0);
  p.mm = PROP_M["hatchWheel" + (Math.round((turn * WHEEL_STEPS * 5) / 6) % WHEEL_STEPS || "")];
}
on("tick", d => {
  if (LAU.end) LAU.end();
  const hold = lifeOf("their-hold");
  if (hold && hold.state === "run" && hold.t > 1.1 && hold.t < 1.2 && TIME - LAU.blinkT > 5) LAU.blinkT = TIME; // (on its case, as you come in)
  if (!LAU.st || LAU.st === "light") return;
  S.armed = false;
  P.gun = P.ads = 0;
  const go = lauGo();
  if (HS.hold && HS.hold.name === "helm") lauStick(false); // (you got up)
  if (LAU.st === "go" && go) {
    if (P.y > 26.5) lifeGo(go.id, "wheel");
    lauWheel(go);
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
// ---- and how it falls: through her panes, the posts between them throwing shadows ----
// beam: how much of the patrol's searchlight is on your glass; glow: how much of the Concord's light; dial: how much her gauges give (0 to 1)
const LAUL = {
  beam: 0,
  glow: 0,
  t: 0,
  far: 0, // how far off the dock was when the burn ended
  white: 3.6, // shades of the searchlight,
  amber: 4.2, // and of the Concord at her nearest
};
// which way something out there lies, as the cabin has it: x to her bow, y to the right, z up
const lauWay = p => {
  const v = [p[0] - SH.x, p[1] - SH.y, p[2] - SH.z];
  return norm3([dot3(v, SH.B.f), dot3(v, SH.B.r), dot3(v, SH.B.u)]);
};
// how much of the Concord's light is in the cabin: a little at the end of the burn, all of it in the mouth of the dock
function lauAmber() {
  if (LAU.st === "light") return 1;
  if (LAU.st === "home") {
    const d = lauMouth()[0] - SH.x - LAUNCH.dock.shut;
    if (LAU.t < 0.1 || !LAUL.far) LAUL.far = Math.max(1, d);
    return 0.22 + 0.78 * clamp(1 - d / LAUL.far, 0, 1) ** 1.6;
  }
  return LAU.st === "fly" && LANE.st === "burn" ? 0.22 * (LANE.s / laneOf().burn.dist) ** 3 : 0;
}
on("lit", ({ hands }) => {
  if (!LAU.st || LAU.st === "go" || LAU.st === "board") return;
  const p = LAU.pat,
    dt = hands ? 0 : clamp(TIME - LAUL.t, 0, 0.1),
    on = !p || !p.beam ? 0 : p.st === "seek" ? Math.max(0, 1 - Math.abs(lauSweep(p)) * 4) : 1,
    panes = lauD().panes,
    [ex, ey] = lauD().stick.at,
    lights = [];
  if (!hands) LAUL.t = TIME;
  LAUL.beam += (on - LAUL.beam) * (1 - Math.exp(-dt * 8));
  LAUL.glow = lauAmber();
  if (p && LAUL.beam > 0.03) {
    const from = lauWay(p.p);
    lights.push({ from, k: LAUL.white * LAUL.beam, cold: true, panes });
    lights.push({ at: [ex + 0.6, ey, 0.6], r: 1.5, k: 0.55 * LAUL.beam, cold: true }); // (what the glass itself takes of it)
  }
  if (LAUL.glow > 0.02) {
    lights.push({ from: lauWay(lauMouth()), k: LAUL.amber * LAUL.glow, panes });
    lights.push({ at: [ex + 0.8, ey, 0.62], r: 1 + 4 * LAUL.glow, k: 3.4 * LAUL.glow });
  }
  // the glow of her dials: on your hands, and on whoever stands by them; on the burn it is all the light there is
  if (hands || LANE.st === "burn" || LAU.st !== "fly" || LAU.t < 14)
    lights.push({ at: [ex + 0.14, ey - 0.06, 0.52], r: hands ? 0.8 : 1.25, k: hands ? 1.5 : 1, cold: true });
  if (AMBU.fate === "box" && lauBlink()) lights.push({ at: [ex + 0.36, ey + 0.2, 0.58], r: 0.6, k: 1.7 }); // (and a breath of it on the console)
  if (!hands && AMBU.fate !== "box") for (const l of lights) l.broad = true; // (the man by your shoulder reads as a man, not as gravel)
  hullLight(lights, hands ? FB_BOX : undefined);
});
Object.assign(FLICKER, {
  launch: () =>
    LAU.st === "loose" || (LAU.st === "fly" && LAU.t < 0.8) ? (hsh(Math.floor(TIME * 14), 4, 88) < 0.5 ? 0.25 : 1) : 1,
  launchglass: lauGlass,
  boxlight: lauBlink,
});

// ---- what is out there with you ----
on("lanedraw", ({ halos }) => {
  if (!LAU.st || LAU.st === "go") return;
  if (LANE.st === "lane") (lauDrawDeck(halos), lauDrawWrecks(halos), lauDrawPatrol(halos));
  else lauDrawHall(halos);
});
// a thing's faces as plates (13v), made once; and drawn at a place out there, turned as B, u of its cells to a cell of space
const LAU_P = {};
const lauPlates = (key, m) => (LAU_P[key] ||= yardFaces({ at: [0, 0, 0], ...m }, []));
function lauDrawPlates(faces, at, B, u, dark) {
  YARD.box.splice(0, 4, 0, 0, W - 1, H - 1); // (the whole picture: the cabin in front of it is nearer)
  yardCamSpace(at, B, u, dark, 0.004);
  for (const f of nearFirst(faces)) yardFace(f);
}
// a place of the level you crossed (their-deck), out in space: that deck is this ship's, U cells to one of its own
function lauOnDeck([x, y, z]) {
  const [ox, oy, oz] = LAU.deck.o,
    U = BRIDGE.unit;
  return bigAt([(ox - x) / U, (oy - y) / U, (z - oz) / U]);
}
// the deck you ran over, for the way off it: their ship without her three stacks, and the containers, lamps and wreck of the level instead
function lauDeck() {
  const L = LEVELS["their-deck"],
    ship = L.yard.models.find(m => m.ship),
    M = SHIPS[AMBUSH_DATA.flight.big.model],
    of = lauD().stacks;
  LEVEL.yard = { key: L.yard.key }; // (the light they stand in there)
  const cargo = lauPlates("cargo", { kit: "cargo", a: L.yard.models.find(m => m.kit === "cargo").a });
  delete LEVEL.yard;
  LAU.deck = {
    o: ship.at,
    cargo,
    lamps: L.lamps.filter(l => l.fl === "deck" && l.seed),
    M: (LAU_M.deck ||= {
      ...M,
      parts: null,
      rows: null,
      far: null,
      boxes: M.boxes.filter(b => !of.some(o => o.every((v, i) => b[i] === v))),
    }),
  };
  const [ox, oy, oz] = ship.at,
    U = BRIDGE.unit;
  // where each of their people stands: on the highest plate under them
  LAU.deck.folk = lauD().folk.map(([x, y, waves]) => {
    const a = (ox - x) / U,
      b = (oy - y) / U,
      tops = LAU.deck.M.boxes.filter(B => a >= B[0] && a <= B[1] && b >= B[2] && b <= B[3]).map(B => oz + B[5] * U);
    return [x, y, Math.max(DECK_BATTLE.deck, ...tops), waves];
  });
  BIG.M = LAU.deck.M;
  bigParts(BIG.M);
  BIG.seen = lauD().dim;
}
// one of their people as a few boxes, in the level's cells: legs, body, head, a face turned up to you, and an arm down or lifted
const lauFolk = up => [
  [-0.11, 0.11, -0.16, 0.16, 0, 0.46, 0],
  [-0.15, 0.15, -0.24, 0.24, 0.46, 0.9, 0],
  [-0.12, 0.12, -0.11, 0.11, 0.92, 1.14, 2],
  [-0.09, 0.09, -0.09, 0.09, 1.14, 1.2, 3],
  up ? [-0.07, 0.07, 0.27, 0.39, 0.78, 1.42, 0] : [-0.07, 0.07, 0.25, 0.36, 0.45, 0.86, 0],
];
// they stand where they are (lauD().folk) and watch you go; one lifts an arm after you, and lets it fall
function lauDrawFolk(B, glow) {
  for (const [x, y, z, waves] of LAU.deck.folk) {
    glow([x, y + 2.2, z + 0.3], 28, 0.9, [255, 190, 110]); // (a hand lamp at their feet: they stand dark against it)
    const up = waves && Math.sin(TIME * 0.9) > -0.3 ? 1 : 0;
    lauDrawPlates(
      lauPlates("folk" + up, { boxes: lauFolk(up).map(b => b.map((v, i) => (i < 6 ? v * 2.4 : v))) }),
      lauOnDeck([x, y, z]),
      B,
      BRIDGE.unit,
      1.1,
    );
  }
}
// all of that, with your own ship where they put her down, dark; the wreck still burns, and the lamps of the middle way go out with the rows
function lauDrawDeck(halos) {
  if (!BIG.on || !LAU.deck) return;
  const p = bigAt(BIG.on.rest),
    K = LAU.deck,
    U = BRIDGE.unit,
    B = { f: BIG.B.f.map(v => -v), r: BIG.B.r.map(v => -v), u: BIG.B.u },
    from = [SH.x - LAU.from[0], SH.y - LAU.from[1], SH.z - LAU.from[2]];
  if (Math.hypot(...from) > lauD().clear * 2.2) return;
  if (inView(p, 6)) drawModel(SHIPS.runner, p, restBasis(), { skip: tornOff(), light: bigGlint(), dark: 0.1, hurt: () => 0.2 });
  lauDrawPlates(K.cargo, lauOnDeck([0, 0, 0]), B, U, 1.35);
  const glow = (at, r, i, c) => {
    const q = evaProj(...lauOnDeck(at));
    if (q && !behind([q[0], q[1], q[2] - 1.6])) halos.push({ x: q[0], y: q[1], z: 0, r: clamp(r / q[2], 1, 34) * RS, i, c });
  };
  lauDrawFolk(B, glow);
  for (const l of K.lamps) {
    if (LAU.rows > clamp(Math.floor((108 - l.x) / 18), 0, 3)) continue;
    glow([l.x, l.y, l.z], 26, 1, [255, 190, 110]);
    glow([l.x, l.y, 1], 190, 0.16, [255, 150, 70]); // (on the plates round it)
  }
  // the ship that came down, its glass up and nobody in it any more, still burning
  const [x, y, turn] = lauD().wreck,
    c = { p: [x, y], B: basis3((turn * PI) / 180, 0), lid: 1, out: true },
    dir = v => [0, 1, 2].map(i => B.f[i] * v[0] + B.r[i] * v[1] + B.u[i] * v[2]);
  for (const [name, at, L] of crashParts(c, 1))
    lauDrawPlates(skyKit(name).faces, lauOnDeck(at), { f: dir(L.f), r: dir(L.r), u: dir(L.u) }, U, 1.1);
  for (const [i, l] of DECK_BATTLE.wreck.leaks.entries()) {
    const [at, d] = leakAt(c, l),
      k = 0.4 + 0.6 * hsh(Math.floor(TIME * 13), i, 5),
      root = lauOnDeck(at),
      tip = lauOnDeck(at.map((v, a) => v + d[a] * l.long * k * 1.4));
    skyStrip(root, tip, l.wide / U, 0.01, 19, 0);
    skyStrip(root, root.map((v, a) => v + (tip[a] - v) * 0.6), l.wide / U / 2, 0.01, 28, 0); // prettier-ignore
    glow(at, 90 * k, 0.8 * k, [255, 170, 80]);
  }
  glow([x, y, DECK_BATTLE.deck + 1], 420, 0.34 + 0.08 * hsh(Math.floor(TIME * 9), 3, 5), [255, 120, 50]);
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
// how far off you its searchlight is while it goes over the wrecks (radians)
const lauSweep = p => Math.sin(p.t * 0.55 + 2.6) * 0.55;
// the patrol: its lamps, its searchlight on you
function lauDrawPatrol(halos) {
  const p = LAU.pat,
    S0 = LAUNCH.patrol;
  if (!p) return;
  const k = S0.k,
    d = Math.hypot(p.p[0] - EC.x, p.p[1] - EC.y, p.p[2] - EC.z),
    nose = toWorld(p.p, p.B, [0.05 * k, 0, -0.62 * k]);
  // the Concord's own boat (content/space/deck-battle.js): in plates; its lamps are boxes of light, dark ones while it has none
  if (inView(p.p, 4 * k)) {
    const boxes = SHIPS.patrol.boxes.map(b => [...b.slice(0, 6).map(v => v * k), !p.lit && b[6] >= 16 ? 0 : b[6]]);
    lauDrawPlates(lauPlates("patrol" + p.lit, { boxes }), p.p, p.B, 1, p.lit ? 1.75 : 2.9);
  }
  if (p.lit)
    for (const [f, r, u, c] of [
      [0.83, -1.78, 0, [255, 80, 60]],
      [0.83, 1.78, 0, [120, 255, 170]],
      [2.33, -1.2, -0.04, [214, 232, 255]],
      [2.33, 0, -0.04, [214, 232, 255]],
      [2.33, 1.2, -0.04, [214, 232, 255]],
    ]) {
      const q = evaProj(...toWorld(p.p, p.B, [f * k, r * k, u * k]));
      if (q && !behind([q[0], q[1], q[2] - 0.5]))
        halos.push({ x: q[0], y: q[1], z: 0, r: clamp(80 / d, 1.2, 5) * RS, i: 0.6, c });
    }
  if (!p.beam) return;
  const q = evaProj(...nose);
  if (p.st === "seek") {
    // (a shaft going over the wrecks, and past you)
    const a = lauSweep(p),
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

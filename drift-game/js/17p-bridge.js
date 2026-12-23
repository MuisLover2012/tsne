// ===== the bridge: you fly from inside your own ship, the world outside seen through her glass =====
// A walking level with a `bridge` is the inside of the ship you fly (nose to the east). Its clear glass shows the real space
// outside, the same world the flight draws (the fleet, the lane, other ships, the berth she lies in: flightWorld, 17c), from
// where your eye is on the deck: walk up to the canopy and it slides past as it should. Sit down at the helm (bridgeSit) and
// you fly her from there: the deck stays round you, the people aboard go on with what they do (life scenes, 18v). While she is
// held (BRG.held) the mouse turns your head; once she is yours it turns the ship, and your head comes back to the bow.
// V (d-pad up) takes the view out through the canopy to behind her and back in (bridgeSlide).
//   bridge: { seat: [x, y] (where the pilot sits), cr: how low (P.cr) }
const BRIDGE = {
  unit: 3.75, // cells of a deck to a cell of space
  eye: [1.7, 0, 0.55], // the pilot's eye in the runner's own frame
  sit: 0.9, // seconds to settle into the seat, or to get up
  drift: 0.45, // nobody at the helm: her speed falls by this share a second
  zoom: [0.84, 0.76], // how wide you see at the helm: flying, and on boost or a long burn (1: as on foot)
  drop: 24, // how far the deck hangs lower in the picture at the stick (pixels at detail 1): her nose is in the middle of the glass
  head: [2.2, 62, -58], // how far your head turns while she is held: to a side (radians), up and down (pixels)
  back: 5, // how fast the head comes back to the bow, a second
  lean: 0.05, // your head goes into a turn by this share of its rate
  slide: 0.6, // V: seconds the view takes out through the canopy or back in
  melt: 0.24, // seconds one picture melts into the next when the view changes
  out: 2.4, // out through the canopy, her hull is drawn once the view is this far from the seat
  little: 300, // less glass than this in the picture (of every seventh pixel): the world in it is only drawn now and then
  glows: 18, // lights outside that glow through the glass, at most
  wake: {
    cold: [[0, 0]],
    warm: [
      [0, 0],
      [0.35, 0.8],
      [0.5, 0],
      [0.9, 0.9],
      [1.05, 0.1],
      [1.4, 1],
    ],
  }, // the helm's light in a berth: [seconds, how lit]
};
const BRG = {
  on: false, // you sit at the helm and see out through the glass
  held: true, // the ship holds still (a berth), or flies herself (a long burn): the mouse is your head's
  picked: false, // you chose the view yourself (V)
  t: 0, // seconds since you sat down
  up: -1, // getting up: seconds of it, or -1
  from: null, // where you stood when you sat down
  zoom: 1,
  drop: 0,
  seen: 1e4, // how much of the glass the last picture showed (every seventh pixel of it counted)
  halos: [],
  old: null, // the picture that melts away (bridgeMelt)
  meltT: 0,
  shown: null, // the mode of view the last frame was drawn in: "deck" or "space"
};
const OUTB = new Uint16Array(W * H); // what the glass shows this frame
// a level that is the inside of your ship: its glass is open to the world outside
on("built", c => {
  c.out = LEVEL.bridge ? OUTB : null;
  if (c.out) c.view = null; // (a painted view is for a ship at rest)
  BRG.seen = 1e4;
});
// do you see the deck round you now (at the helm, looking out through the glass)
const bridgeView = () => BRG.on && SH.view === "cockpit" && !!CUR.out && !DKS.on;

// ---- the picture ----
// the world outside from your eye on the deck, into OUTB, before the deck is drawn (13-walkview); called with the walking
// camera set. Leaves the space camera (EC) where your eye is, for the marks drawn over the glass
function outsideDraw() {
  if (BRG.seen < BRIDGE.little && (BRG.skip = ((BRG.skip || 0) + 1) % 6)) return void (BRG.seen || (BRG.halos.length = 0)); // (next to) no glass in sight: a look now and then
  const B = SH.B,
    C = LEVEL.bridge,
    U = BRIDGE.unit,
    E = BRIDGE.eye,
    a = Math.atan2(DY, DX),
    fv = W / 2 / Math.hypot(PX, PY), // (across, as the walking view has it)
    tip = Math.atan((HZ - H / 2 - RS * BRG.drop) / fv),
    f0 = B.f.map((v, i) => v * Math.cos(a) + B.r[i] * Math.sin(a)),
    f = f0.map((v, i) => v * Math.cos(tip) + B.u[i] * Math.sin(tip)),
    r = B.r.map((v, i) => v * Math.cos(a) - B.f[i] * Math.sin(a)),
    p = toWorld([SH.x, SH.y, SH.z], B, [
      E[0] + (CX - C.seat[0]) / U,
      (CY - C.seat[1]) / U,
      E[2] + (CHt + PF - (EYE - 0.2 * C.cr)) / U,
    ]);
  Object.assign(EC, { x: p[0], y: p[1], z: p[2], f, r, u: cross3(f, r), fv });
  BRG.halos = flightWorld(false);
  OUTB.set(FB);
}
// the glows of lights outside that you see through the glass, for the finish (walkPost)
function outsideGlows() {
  let n = 0;
  for (let i = 0; i < VIEWZ.length; i += 7) if (VIEWZ[i] && VIEWZ[i] === ZBUF[i]) n++; // (glass that nothing of her stands before)
  BRG.seen = n;
  if (!n) return [];
  return BRG.halos
    .filter(h => {
      const i = (h.y | 0) * W + (h.x | 0);
      return h.x >= 0 && h.y >= 0 && h.x < W && h.y < H && VIEWZ[i] && VIEWZ[i] === ZBUF[i];
    })
    .sort((a, b) => b.r * b.i - a.r * a.i)
    .slice(0, BRIDGE.glows);
}
// a frame at the helm: the deck with the world in its glass, then the ship's marks over it
function bridgeFrame() {
  renderWalk();
  if (!BRG.held && !SF.snare && !(SF.on && SF.on.calm)) {
    flightMarks();
    platesDraw(); // (17w)
  }
  hurtArcs();
  barkShow(); // what the people aboard say
}
// let the picture on the screen melt into the next one (the view changes from the deck to outside her, or back)
function bridgeMelt() {
  BRG.old = BRG.old || new Uint16Array(W * H);
  BRG.old.set(FB);
  BRG.meltT = BRIDGE.melt;
}
// the old picture going, dot by dot
function meltDraw() {
  if (BRG.meltT <= 0) return;
  BRG.meltT -= FDT;
  const k = BRG.meltT / BRIDGE.melt,
    old = BRG.old;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (BAY[((y & 3) << 2) | (x & 3)] < k) FB[i] = old[i];
}
// the view goes out through the canopy to behind her, or back in (V at the helm: toggleShipView)
function bridgeSlide(out) {
  bridgeMelt();
  SH.view = out ? "chase" : "cockpit";
  SF.cam = null;
  SF.camBlend = out ? { t: 0, dur: BRIDGE.slide, from: { ...EC, f: EC.f.slice(), r: EC.r.slice(), u: EC.u.slice() } } : null;
}
// is the view still so near the seat, on its way out, that her hull is left out of the picture
function bridgeNear() {
  if (!BRG.on || !SF.camBlend) return false;
  const p = toWorld([SH.x, SH.y, SH.z], SH.B, BRIDGE.eye);
  return Math.hypot(EC.x - p[0], EC.y - p[1], EC.z - p[2]) < BRIDGE.out;
}

// ---- the light on the bridge ----
// how alive the helm is (0 dark, 1 lit): dark in a berth until you wake her, coughing as she comes up, and again as she dies (17o)
function bridgePower() {
  if (LEVEL.bridge && LEVEL.bridge.caught) return 0; // (dead on their deck)
  if (SF.snare)
    return SN.struck ? 0 : SN.gentle ? 1 : hsh(Math.floor(SN.t * 13), 3, 88) < clamp(0.2 + SN.t * 0.09, 0, 0.75) ? 0.1 : 0.85;
  if (!BTH.on || !BRIDGE.wake[BTH.st]) return 1;
  let on = 0;
  for (const [t, v] of BRIDGE.wake[BTH.st]) if (BTH.t >= t) on = v;
  return on;
}
// what falls in through the glass: the berth's lamps, its beacons as they turn, the lane's lamps going by on a burn, a hit, their gun (17o)
function glassLight() {
  const hit = Math.max(SH.hitT > 0 ? Math.exp((SH.hitT - TIME) * 7) : 0, snareGlow() ** 2 * 1.3);
  if (BTH.on && BTH.st !== "out")
    return Math.max(hit, 0.16 + 0.3 * BTH.lit[1] + 0.9 * Math.max(BTH.lit[2], BTH.lit[3]) * (0.4 + 0.6 * BTH.door));
  if (LANE.on && LANE.st === "burn" && LANE.lamps) {
    const Y = laneOf().buoys,
      k = (SH.x + LANE.off - Y.from) / Y.step;
    return Math.max(hit, 0.08 + 0.75 * Math.min(1, LANE.v / 300) * Math.exp(-(k - Math.floor(k)) * 3.2));
  }
  if (LEVEL.bridge && LEVEL.bridge.caught) return 0.5 + 0.4 * Math.max(0, Math.sin(TIME * 0.7)) ** 3; // their searchlights on her, one sweeping past
  return Math.max(hit, 0.08);
}
// the slow pulse of her drive in its casing, dead with her on their deck
const driveGlow = () => (LEVEL.bridge && LEVEL.bridge.caught ? 0 : 0.8 + 0.2 * Math.sin(TIME * 2.1) + 0.06 * Math.sin(TIME * 13));
Object.assign(FLICKER, { helm: bridgePower, glass: glassLight, drive: driveGlow }); // (kinds of `fl` for a lamp on such a deck)
// the console's screens go with the helm
function bridgeScreens() {
  const on = bridgePower() > 0.4;
  for (const p of PROPS) if (p.m === "flightdash") p.mm = (on ? scaledModel : unlitModel)(p.m, p.sc);
}
on("tick", () => CUR.out && bridgeScreens());

// ---- sitting at the helm ----
// into the seat: you settle down and forward over BRIDGE.sit s, still looking where you looked; the controls are the ship's now
// (held: she holds still or flies herself, so the mouse is your head's)
function bridgeSit(held = true) {
  Object.assign(BRG, {
    on: true,
    held,
    picked: false,
    t: 0,
    up: -1,
    turnX: 0,
    turnY: 0,
    from: { x: P.x, y: P.y, a: angDiff(0, P.a), pitch: P.pitch, cr: P.cr || 0 },
  });
  MODE = "ship";
  SH.view = "cockpit";
  SF.camBlend = null;
  P.gun = P.ads = 0;
  P.vx = P.vy = P.spd = 0;
  setPrompt(null);
  $("stealth").style.display = "none";
  if ($("compass")) $("compass").style.display = "none";
}
// out of the seat: on your feet behind it, the ship holding her course
function bridgeStand() {
  bridgeLeave();
  MODE = "walk";
  P.cr = 0;
  P.fov = 1;
  for (const id of ["hud", "ammo"]) $(id).style.opacity = "";
  P.x = P.ex = LEVEL.bridge.seat[0] - 0.75;
  P.y = P.ey = LEVEL.bridge.seat[1];
  $("stealth").style.display = "";
}
// nobody at the helm while she is out there: a long burn runs on (17n), after it she slows to a drift and waits for you
on("tick", d => {
  if (!CUR.out || !SF.on || BRG.on || (BTH.on && BTH.st !== "out") || burnTick(d.dt)) return;
  for (const a of ["x", "y", "z"]) SH[a] += (SH["v" + a] *= Math.exp(-d.dt * BRIDGE.drift)) * d.dt;
  SH.thr = 0;
  engineTrail(d.dt);
});
// the helm no longer has you (a reset, another level, the ship lost)
function bridgeLeave() {
  document.body.classList.remove("calm");
  BRG.on = false;
  BRG.held = true;
  BRG.drop = 0;
  BRG.zoom = 1;
  SF.camBlend = null;
}
// one frame at the helm (each flight tick, before the ship's own): your seat, your head, and the deck's own life
function bridgeTick(dt) {
  if (!BRG.on) return;
  if (!CUR.out) return bridgeLeave();
  BRG.t += dt;
  const C = LEVEL.bridge,
    F = BRG.from,
    k = easeIO(BRG.t / BRIDGE.sit),
    free = !BRG.held;
  helmSway(dt); // how the deck hangs against her turns and her thrust (17l)
  P.x = F.x + (C.seat[0] - F.x) * k;
  P.y = F.y + (C.seat[1] - F.y) * k;
  P.ex = P.x - (free ? HV.sf * 0.5 : 0);
  P.ey = P.y - (free ? HV.sr : 0);
  P.cr = F.cr + (C.cr - F.cr) * k;
  P.vx = P.vy = P.spd = P.kick = P.dip = P.gun = P.ads = 0;
  // the head: yours to turn while she is held; once she is free it comes back to the bow and leans into her turns
  if (!free) {
    const [mx, my] = mouseTurn(BRG, dt, SHIP.mouseEase, MOVE.sens),
      pd = PAD.ship || { lx: 0, ly: 0 };
    P.a = clamp(angDiff(0, P.a) + mx + stickCurve(pd.lx) * 2 * dt, -BRIDGE.head[0], BRIDGE.head[0]);
    P.pitch = clamp(P.pitch - (my / MOVE.sens) * MOVE.pitchSens - stickCurve(pd.ly) * 90 * dt, BRIDGE.head[2], BRIDGE.head[1]);
  } else {
    const e = 1 - Math.exp(-dt * BRIDGE.back);
    P.a += (clamp((SH.yr || 0) * BRIDGE.lean, -0.12, 0.12) - angDiff(0, P.a)) * e;
    P.pitch += (BRG.drop - P.pitch) * e;
  }
  const e = 1 - Math.exp(-dt * 3);
  BRG.drop += ((free ? BRIDGE.drop : 0) - BRG.drop) * e;
  BRG.zoom += ((SH.boost ? BRIDGE.zoom[1] : BRIDGE.zoom[0]) - BRG.zoom) * (1 - Math.exp(-dt * 2.4));
  P.fov = BRG.zoom;
  P.shake = Math.max(0, (SH.shake || 0) * 0.35);
  // the deck goes on round you
  bridgeScreens();
  updLight();
  doorTick(dt);
  lifeTick(dt);
}
on("reset", bridgeLeave);
on("newgame", bridgeLeave);

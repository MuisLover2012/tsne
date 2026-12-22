// ===== boarded: one shot breaks your bridge open, and they come for the man =====
// Their lines have pulled her down onto their deck, and the gun on their bridge puts one shot into her nose (17o). What follows is one life
// scene, ambush-blast (content/life/ambush.js), played round you; every time and place the game itself needs is in AMBUSH_DATA.blast. You are awake all the
// way and your head is your own. AMBU.hold says what has you for the moment, its phase:
//   thrown  out of your seat, over, and down onto the deck: your eyes follow a path (`thrown.path`), your own look on top of it
//   down    on the deck, looking down the ship, the rack from the ceiling over your legs. Look about, stretch out toward him (forward), shove at the
//           rack (E): it gives a little each time. One of them comes to see whether you live: move while he looks, and he makes sure (flat)
//   flat    knocked out: black, and you come to where you lay when they have gone
//   up      they have gone and the last shove frees you: up on your feet, and nothing holds you any more
// When the scene is over the four who stayed are the level's guards.
const HOLD_TICK = { thrown: ambThrownTick, down: ambDownTick, flat: ambFlatTick, up: ambUpTick };
// how high your eyes are over the deck standing, and lying as low as a crouch goes (P.jz does the rest)
const EYE_LOW = EYE - 0.2;
// the shot has hit: you are in the air, and the boarding goes on round you
function ambBlast() {
  const B = AMBUSH_DATA.blast,
    look = BRG.on && SH.view === "cockpit" ? [angDiff(0, P.a), P.pitch] : [0, 0]; // you go on looking where you looked
  AMBU.stage = 1;
  SF.on = null;
  SF.foes = [];
  MODE = "walk";
  $("stealth").style.display = "";
  ambGo(AMBUSH_DATA.ship.level);
  ENEMIES = [];
  AMBU.hold = ambHold("thrown", { from: [...B.seat, EYE - 0.2 * B.seatCr, ...look] });
  S.armed = false; // no gun in your hands at the helm
  P.gun = P.ads = 0;
  [P.x, P.y] = B.seat;
  [P.a, P.pitch] = AMBU.hold.last = look;
  ambRack(0);
  BIG.crew = { list: B.deck, scene: "ambush-blast" }; // their people come over the deck (17s)
  lifeStart("ambush-blast");
  hurtYou(B.thrown.hurt, "blast");
  sfx("ring", 0.8);
}
// a hold: its phase, how often you have shoved at the rack, the jolts that have been, how black the picture is, how much you moved while he looked
const ambHold = (phase, more) => ({ phase, t0: TIME, shoves: 0, jolts: 0, black: 0, moved: 0, lean: 0, br: 0, ...more });
// each frame of it: what has you, what you see and hear, and what shakes the ship
function ambHoldTick(dt) {
  const B = AMBUSH_DATA.blast,
    H = AMBU.hold,
    L = lifeOf("ambush-blast"),
    t = L ? L.t : 0;
  if (!L) return ambHoldOff();
  P.unseen = 2; // the boarders of the scene act on their own: nothing sees you until you are on your feet
  P.held = true;
  P.vx = P.vy = 0;
  P.cr = 1;
  H.dark = 0;
  H.sound = ambBangDim(t);
  const own = [angDiff(H.last[0], P.a), P.pitch - H.last[1]]; // what your hand did to your look since the last frame
  HOLD_TICK[H.phase](H, L, t, dt, own);
  if (AMBU.hold !== H) return;
  H.last = [P.a, P.pitch];
  for (; H.jolts < B.jolts.length && t >= B.jolts[H.jolts][0]; H.jolts++) {
    const [at, k] = B.jolts[H.jolts];
    if (t < at + 0.5) ((P.shake = Math.max(P.shake, k)), rumble(180, k, k * 0.6));
  }
  SOUND_DIM = H.sound;
  if (H.dark !== H.black) introFade((H.black = H.dark));
  if (L.state === "done" && !H.over) ambHoldOver(H);
}
// how far sounds are down after the shot: gone at once, held, slowly back
function ambBangDim(t) {
  const D = AMBUSH_DATA.blast.dimBang;
  return 1 - (1 - D.to) * clamp((D.hold + D.out - t) / D.out, 0, 1);
}
// your eyes at [x, y, height], turned over by `spin` degrees
function ambEyes([x, y, z], spin) {
  P.x = x;
  P.y = y;
  P.jz = z - EYE_LOW;
  P.jv = P.dip = P.landT = 0; // (no fall and no landing of your own: nobody hears one)
  P.spin = spin;
}
// a smooth way through rows of numbers, each starting with its time (a Catmull-Rom curve): the rest of the row at time t
function alongRows(rows, t) {
  const i = clamp(rows.filter(r => r[0] <= t).length - 1, 0, rows.length - 2),
    [a, b, c, d] = [rows[i - 1] || rows[i], rows[i], rows[i + 1], rows[i + 2] || rows[i + 1]],
    w = c[0] - b[0],
    u = clamp((t - b[0]) / w, 0, 1);
  return b.slice(1).map((v, j) => {
    const m0 = ((c[j + 1] - a[j + 1]) / (c[0] - a[0] || 1)) * w,
      m1 = ((d[j + 1] - v) / (d[0] - b[0] || 1)) * w;
    return (
      (2 * u ** 3 - 3 * u * u + 1) * v +
      (u ** 3 - 2 * u * u + u) * m0 +
      (3 * u * u - 2 * u ** 3) * c[j + 1] +
      (u ** 3 - u * u) * m1
    );
  });
}
// your own look on top of one that is led: it goes where your hand goes, and drifts back to its path
const ambOwn = (H, own, dt) => (H.own = (H.own || [0, 0]).map((v, i) => (v + own[i]) * Math.exp(-dt * 2)));
// thrown out of the seat: over, against the ceiling, down onto the deck. path rows: [seconds, x, y, height, how far round to `way` (0..1), up or
// down, turned over (degrees)]
function ambThrownTick(H, L, t, dt, own) {
  const { path, way } = AMBUSH_DATA.blast.thrown,
    u = TIME - H.t0,
    [x, y, z, a, pitch] = H.from,
    q = alongRows([[0, x, y, z, 0, pitch, 0], ...path], u),
    look = ambOwn(H, own, dt);
  ambEyes(q, q[5]);
  P.a = a + angDiff(a, way) * q[3] + look[0];
  P.pitch = q[4] + look[1];
  if (u >= path[path.length - 1][0])
    (Object.assign(H, { phase: "down", t0: TIME, spin: q[5] }), (HS.hold = { name: "lie", at: ambHandAt }));
}
// on the deck: your breath, your look, how far you stretch out toward him, and the rack
function ambDownTick(H, L, t, dt, own) {
  const { down: D, rack: R } = AMBUSH_DATA.blast,
    u = H.shoveT ? (TIME - H.shoveT) / R.over : 1,
    strain = u < 1 ? Math.sin(Math.PI * u) : 0,
    f = moveInput()[0] > 0.3 ? 1 : 0;
  H.lean += (f - H.lean) * Math.min(1, dt * 3);
  H.br += (dt / D.breath) * (1 + 0.5 * H.lean + strain);
  H.spin += (D.spin - H.spin) * Math.min(1, dt * 2);
  const [x, y, z] = D.at,
    out = D.reach * H.lean + R.pull * strain,
    b = Math.sin(H.br * 6.283);
  ambEyes([x + Math.cos(D.way) * out, y + Math.sin(D.way) * out, z + 0.007 * b + 0.05 * strain], H.spin + 0.5 * b);
  P.a = D.way + clamp(angDiff(D.way, P.a), -D.yaw, D.yaw);
  P.pitch = clamp(P.pitch, D.pitch[0], D.pitch[1]);
  P.fovK = D.near;
  if (strain) P.shake = Math.max(P.shake, 0.05);
  ambRack((H.shoves - (u < 1 ? 1 - smooth01(u) : 0)) / R.tries, strain);
  if (u >= 1 && H.over && H.shoves >= R.tries)
    return void Object.assign(H, { phase: "up", t0: TIME, own: null, from: [P.x, P.y, z, P.a, H.spin] });
  ambWatched(H, L, t, dt, own);
}
// where your hands are while you lie there: flat on the deck ahead of you; the left one comes up and out toward him as far as you stretch
function ambHandAt(side) {
  const { at, way, hands } = AMBUSH_DATA.blast.down,
    H = AMBU.hold,
    k = side < 0 ? (H && H.lean) || 0 : 0,
    [f, r, z, turn] = hands[side < 0 ? 0 : 1].map((v, i) => v + (hands[2][i] - v) * k),
    c = Math.cos(way),
    s = Math.sin(way),
    spot = (a, b) => [at[0] + c * a - s * b, at[1] + s * a + c * b];
  return [...spot(f, r), z, way + turn, ...spot(f - 0.17, r + side * 0.06), z * 0.35]; // the elbow: back along the deck, and out
}
// he bends over you with his light in your eyes: lie still. Look about (more than slowly), stretch or shove now, and he sees it
function ambWatched(H, L, t, dt, own) {
  const C = AMBUSH_DATA.blast.check;
  if (t >= C.hint[0] && !H.hint) ((H.hint = true), toast(C.hint[1], C.at[1] - C.hint[0]));
  if (t < C.at[0] || t > C.at[1] || L.state === "done") return;
  H.moved += Math.max(0, Math.abs(own[0]) + Math.abs(own[1]) * 0.0056 - C.slow * dt) + Math.hypot(...moveInput()) * dt;
  if (H.moved < C.most) return;
  const sp = lifeSpeaker(L, C.who);
  bark(Object.assign(sp, lifeWhere(L, C.who, t)), C.say, 1);
  sfx("thud", 1, { pos: [sp.x, sp.y] });
  ambFlat(H);
}
// where the rack lies: over your legs (0) to off them (1), and lifted a little while you strain at it
function ambRack(k, strain = 0) {
  const R = AMBUSH_DATA.blast.rack,
    p = PROPS.find(q => q.m === R.prop);
  if (!p) return;
  [p.x, p.y, p.fa] = R.on.map((v, i) => v + (R.off[i] - v) * k);
  p.z = 0.045 * strain;
}
// can you shove at it now: not while they stand over you, and the last time only when they have gone
function ambCanShove(H, L) {
  const R = AMBUSH_DATA.blast.rack;
  if (H.phase !== "down" || (H.shoveT && TIME - H.shoveT < R.over + 0.3)) return false;
  return H.over ? H.shoves < R.tries : H.shoves < R.tries - 1 && L.t > R.when[0] && L.t < R.when[1];
}
// E: you get an arm under it and heave
function ambShove() {
  const H = AMBU.hold;
  H.shoves++;
  H.shoveT = TIME;
  sfx("strain", 0.8);
  if (!H.over) toast(AMBUSH_DATA.blast.rack.say[H.shoves - 1], 2.5);
}
on("prompt", d => {
  const H = AMBU.hold,
    L = H && lifeOf("ambush-blast"),
    can = L && ambCanShove(H, L);
  if (H) [d.t, d.cb] = can ? [AMBUSH_DATA.blast.rack.a, ambShove] : [null, null];
});
// knocked out: black, and the scene runs on without you
function ambFlat(H) {
  Object.assign(H, { phase: "flat", t0: TIME, jumped: false });
  P.shake = 0.9;
  hurtYou(AMBUSH_DATA.blast.hurt, "blast");
}
// the picture goes black, the sound with it; after `hold` s the scene is run on to its last moments, and you come to where you lay
function ambFlatTick(H, L) {
  const F = AMBUSH_DATA.blast.flat,
    D = AMBUSH_DATA.blast.down,
    u = TIME - H.t0,
    back = smooth01((u - F.hold) / F.back);
  if (u >= F.hold && !H.jumped) {
    H.jumped = true;
    L.t = Math.max(L.t, L.dur - F.tail); // what they did meanwhile you never saw
    H.shoves = AMBUSH_DATA.blast.rack.tries - 1;
    ambRack(H.shoves / AMBUSH_DATA.blast.rack.tries);
    toast(F.say, 4);
  }
  ambEyes([D.at[0], D.at[1], D.at[2] - 0.05 * (1 - back)], D.spin + 9 * (1 - back));
  H.spin = D.spin;
  H.dark = Math.min(1, u / F.in) * (1 - back);
  H.sound = 1 - H.dark * 0.9;
  if (back >= 1) H.phase = "down";
}
// free: onto your knees, and up as far as a crouch
function ambUpTick(H, L, t, dt, own) {
  const { over, to } = AMBUSH_DATA.blast.up,
    k = clamp((TIME - H.t0) / over, 0, 1),
    e = smooth01(k),
    [x, y, z, a, spin] = H.from;
  ambEyes(
    [
      x + (to[0] - x) * e,
      y + (to[1] - y) * e,
      z + (EYE_LOW - z) * smooth01(k * 1.25) - 0.03 * Math.abs(Math.sin(k * 9.4)) * (1 - k),
    ],
    spin * (1 - e),
  );
  P.a = a + angDiff(a, to[2]) * e + ambOwn(H, own, dt)[0];
  ambRack(1);
  if (k < 1) return;
  P.crT = true; // you stay down until you get up yourself
  ambHoldOff();
}
// the scene is over: the four who stayed are the level's guards, and you still lie there
function ambHoldOver(H) {
  H.over = true;
  ENEMIES = SETUPS[SETUP].foes.map(mkFoe);
  ambOnShip();
}
// nothing holds you any more
function ambHoldOff() {
  AMBU.hold = BIG.crew = HS.hold = null;
  P.held = false;
  P.unseen = P.jz = P.spin = 0;
  P.fovK = 1;
  SOUND_DIM = 1;
  introFade(0);
}
// the same, put at once: you lie there with the scene over (index.html#ambush=ship)
function ambLeftThere() {
  const B = AMBUSH_DATA.blast,
    L = lifeOf("ambush-blast"),
    n = B.rack.tries - 1;
  L.state = "done";
  L.t = L.dur;
  L.hidden = false;
  AMBU.hold = ambHold("down", {
    over: true,
    shoves: n,
    jolts: B.jolts.length,
    hint: true,
    spin: B.down.spin,
    last: [B.down.way, 0],
  });
  [P.a, P.pitch] = AMBU.hold.last;
  HS.hold = { name: "lie", at: ambHandAt };
  ambRack(n / B.rack.tries);
}

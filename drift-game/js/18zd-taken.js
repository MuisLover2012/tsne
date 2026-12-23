// ===== boarded: one shot breaks your bridge open, and they come for the man =====
// Their lines have pulled her down onto their deck, and the gun on their bridge puts one shot into her nose (17o). What follows is one life
// scene, ambush-blast (content/life/ambush.js), played round you, and four real guards who come in with it. Every time and place is in AMBUSH_DATA.blast.
// You never leave your bridge, and your head is your own all the time. AMBU.hold says what has you for the moment, its phase:
//   belted  the seat's back breaks and you go down with it, still belted in: your eyes follow a path (`fall.path`), your own look on top of it,
//           and then you hang there half on your side, looking down the whole ship. E pulls at the belt; each pull gives a bit
//   loose   the last pull: out of the seat and down behind it, and nothing holds you any more
// AMBU.raid is the boarding itself, which goes on whatever you do: the man was thrown down the length of the ship, two hold him, one takes the box,
// they carry him out. The four who stay are the level's guards from the moment they step in (`in` in their data), so you can be seen, and you can
// shoot. Once he is out (`out`) they search her from the back to the front, and you are last. Going down puts you back at that moment.
const HOLD_TICK = { belted: ambBeltedTick, loose: ambLooseTick };
// how high your eyes are over the deck standing, and as low as a crouch goes (P.jz does the rest)
const EYE_LOW = EYE - 0.2;
const blastD = () => AMBUSH_DATA.blast;
// the shot has hit: the seat goes over with you in it, and the boarding goes on round you
function ambBlast() {
  const B = blastD(),
    look = BRG.on && SH.view === "cockpit" ? [angDiff(0, P.a), P.pitch] : [0, 0]; // you go on looking where you looked
  AMBU.stage = 1;
  AMBU.raid = null;
  SF.on = null;
  SF.foes = [];
  MODE = "walk";
  $("stealth").style.display = "";
  ambGo(AMBUSH_DATA.ship.level);
  ENEMIES = [];
  AMBU.hold = { phase: "belted", t0: TIME, pulls: 0, br: 0, own: [0, 0], from: [...B.seat, EYE - 0.2 * B.seatCr, ...look] };
  AMBU.raid = { jolts: 0, in: 0, out: false, lie: false, peek: 1 };
  S.armed = false; // no gun in your hands at the helm
  P.gun = P.ads = 0;
  [P.x, P.y] = B.seat;
  [P.a, P.pitch] = AMBU.hold.last = look;
  BIG.crew = { list: B.deck, scene: "ambush-blast" }; // their people come over the deck (17s)
  lifeStart("ambush-blast");
  hurtYou(B.fall.hurt, "blast");
  sfx("ring", 0.8);
}
// ---- what has you ----
// each frame of it: your body stays where it is, your look is your own
function ambHoldTick(dt) {
  const H = AMBU.hold;
  P.unseen = 2; // (down in the wreck of the seat nobody makes you out)
  P.held = true;
  P.vx = P.vy = 0;
  P.cr = 1;
  const own = [angDiff(H.last[0], P.a), P.pitch - H.last[1]]; // what your hand did to your look since the last frame
  HOLD_TICK[H.phase](H, dt, own);
  if (AMBU.hold === H) H.last = [P.a, P.pitch];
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
const ambOwn = (H, own, dt) => (H.own = H.own.map((v, i) => (v + own[i]) * Math.exp(-dt * 2)));
// in the seat: over with it (path rows: [seconds, x, y, height, how far round to `way` (0..1), up or down, turned over (degrees)]), then hanging in the belt
function ambBeltedTick(H, dt, own) {
  const { path, way } = blastD().fall,
    B = blastD().belt,
    u = TIME - H.t0,
    [x, y, z, a, pitch] = H.from;
  if (u < path[path.length - 1][0]) {
    const q = alongRows([[0, x, y, z, 0, pitch, 0], ...path], u),
      look = ambOwn(H, own, dt);
    ambEyes(q, q[5]);
    P.a = a + angDiff(a, way) * q[3] + look[0];
    P.pitch = q[4] + look[1];
    return;
  }
  const k = H.pullT ? clamp((TIME - H.pullT) / B.over, 0, 1) : 1,
    strain = k < 1 ? Math.sin(Math.PI * k) : 0,
    given = (H.pulls - 1 + smooth01(k)) * (H.pulls > 0 ? 1 : 0); // how much of the belt has let go, in pulls
  H.br += (dt / B.breath) * (1 + strain);
  const b = Math.sin(H.br * 6.283),
    [ex, ey, ez] = B.at,
    [gx, gy, gz] = B.give;
  ambEyes(
    [ex + gx * given, ey + gy * given, ez + gz * given + 0.006 * b + 0.035 * strain],
    B.spin * (1 - given * B.right) + 0.5 * b,
  );
  P.a = way + clamp(angDiff(way, P.a), -B.yaw, B.yaw);
  P.pitch = clamp(P.pitch, B.pitch[0], B.pitch[1]);
  if (strain) P.shake = Math.max(P.shake, 0.04);
  HS.hold = { name: "grip", at: ambBeltHand };
  H.strain = strain;
  if (k < 1 || H.pulls < B.tries) return;
  HS.hold = null;
  sfx("clank", 0.5);
  Object.assign(H, { phase: "loose", t0: TIME, own: [0, 0], from: [P.x, P.y, P.jz + EYE_LOW, P.a, P.spin] });
}
// your hands on the buckle at your hip: they go up with it as you pull
function ambBeltHand(side) {
  const B = blastD().belt,
    [f, r, z] = B.hands[side < 0 ? 0 : 1],
    c = Math.cos(B.lies),
    s = Math.sin(B.lies),
    up = (AMBU.hold ? AMBU.hold.strain || 0 : 0) * B.lift,
    at = (a, b) => [P.x + c * a - s * b, P.y + s * a + c * b],
    eye = P.jz + EYE_LOW;
  return [...at(f - up * 0.5, r), eye + z + up, B.lies, ...at(f - 0.2, r + side * 0.16), eye + z - 0.08];
}
// E: you get both hands on the buckle and pull
function ambPull() {
  const H = AMBU.hold;
  H.pulls++;
  H.pullT = TIME;
  sfx("strain", 0.5);
  sfx("rustle", 0.8);
}
on("prompt", d => {
  const H = AMBU.hold,
    B = blastD().belt;
  if (!H) return;
  const can = H.phase === "belted" && TIME - H.t0 > B.from && H.pulls < B.tries && !(H.pullT && TIME - H.pullT < B.over);
  [d.t, d.cb] = can ? [B.a[H.pulls], ambPull] : [null, null];
});
// free: out of the seat, and down low behind it
function ambLooseTick(H, dt, own) {
  const { over, to } = blastD().loose,
    k = clamp((TIME - H.t0) / over, 0, 1),
    e = smooth01(k),
    [x, y, z, a, spin] = H.from,
    look = ambOwn(H, own, dt);
  ambEyes(
    [x + (to[0] - x) * e, y + (to[1] - y) * e, z + (EYE_LOW - z) * e - 0.03 * Math.sin(k * 9.4) ** 2 * (1 - k)],
    spin * (1 - e),
  );
  P.a = a + angDiff(a, to[2]) * e + look[0];
  P.pitch += (to[3] - P.pitch) * Math.min(1, dt * 4) * (look[1] ? 0 : 1); // your look goes down to him, unless you turn it
  if (k < 1) return;
  P.crT = true; // you stay down until you get up yourself
  ambHoldOff();
}
// nothing holds you any more
function ambHoldOff() {
  AMBU.hold = HS.hold = null;
  P.held = P.watching = false;
  P.unseen = P.jz = P.spin = 0;
}
// ---- the boarding ----
// each frame of it, whatever you do meanwhile: what you hear, what shakes the ship, who steps in, and the moment he is gone
function ambRaidTick() {
  const B = blastD(),
    R = AMBU.raid,
    L = lifeOf("ambush-blast"),
    foes = SETUPS[SETUP].foes;
  if (!L) return void (AMBU.raid = null);
  SOUND_DIM = ambBangDim(L.t);
  for (; R.jolts < B.jolts.length && L.t >= B.jolts[R.jolts][0]; R.jolts++) {
    const [at, k] = B.jolts[R.jolts];
    if (L.t < at + 0.5) ((P.shake = Math.max(P.shake, k)), rumble(180, k, k * 0.6));
  }
  // at the rail, looking down the ship at them: you see them a little nearer
  const peek = !AMBU.hold && P.x < B.peek.x && Math.abs(angDiff(P.a, Math.PI)) < B.peek.to ? B.peek.near : 1;
  P.fovK = R.peek += (peek - R.peek) * Math.min(1, FDT * 1.5);
  P.watching = peek > 1 && !R.out && !HOSTILE; // the stealth meter keeps out of the way (13b)

  if (!R.lie && L.t >= B.lie.at) ((R.lie = true), ambUnarmed() && bark(ambMan(L), B.lie.say, 1));
  for (; R.in < foes.length && L.t >= foes[R.in].in.t; R.in++) ENEMIES.push(ambBoards(foes[R.in]));
  if (ENEMIES.some(e => !e.dead && e.aggro)) L.pace = B.hurry; // they have seen you: he is carried out all the same, and quicker
  if (!R.out && L.t >= B.out) ambManGone(R);
  if (L.state !== "done") return;
  AMBU.raid = BIG.crew = null;
  SOUND_DIM = P.fovK = 1;
  P.watching = false;
}
// how far sounds are down after the shot: gone at once, held, slowly back
function ambBangDim(t) {
  const D = blastD().dimBang;
  return 1 - (1 - D.to) * clamp((D.hold + D.out - t) / D.out, 0, 1);
}
// the man of the scene, to speak for him
const ambMan = L => Object.assign(lifeSpeaker(L, "man"), lifeWhere(L, "man", L.t));
// did you tell him you carry a gun, and carry none
const ambUnarmed = () => kitData().gun[questOf("gun").out] === null;
// one of the four steps in through the hatch: a guard like any other, who does what `in` says until the man is gone
function ambBoards(f) {
  const [x, y] = blastD().hatch;
  sfx("bang", 0.4, { pos: [x, y] });
  return mkFoe({ ...f, x, y, fa: Math.PI / 2, duties: AMBU.raid.out ? f.duties : f.in.duties });
}
// he is out of her: the four who stay go through the ship, and what is left of it is yours to win
function ambManGone(R) {
  const foes = SETUPS[SETUP].foes;
  R.out = true;
  ENEMIES.forEach((e, i) =>
    Object.assign(e, { duties: foes[i].duties.map(parseDuty), di: 0, dT: 0, look: null, path: null, up: null }),
  );
  AMBU.stage = 2;
  ambStrap();
}
// the torn belt in your hands: a choke for whoever never learned one (15f), while your ship is not yours
function ambStrap() {
  dropMods("strap");
  if (LEVEL.id !== AMBUSH_DATA.ship.level || AMBU.stage !== 2 || AMBU.cleared || stat("takedowns", 1) > 0) return;
  addMod("strap", "takedowns", { add: 1 });
  toast(AMBUSH_DATA.ship.strap + holdKey(), 5);
}
// ---- what lies about on your bridge, and what it does ----
// something you take: what it gives is yours from here on, also when you go down later (18za)
function ambGrab(q) {
  AMBU.taken[q.id] = true;
  for (const [k, n] of Object.entries(q.give)) {
    S[k] += n;
    if (KIT.have) KIT.have[k] += n;
  }
  sfx("tink");
  toast(q.took, 3);
}
// the breaker board: the hold's red lamps go out, or come back; whoever hears it go comes to look at the board
function ambBreaker(q) {
  AMBU.dark = !AMBU.dark;
  lifeOf("ambush-blast").sc.dark = AMBU.dark ? q.dark : null;
  sfx("clank", 0.9, { pos: [q.x, q.y] });
  if (!AMBU.dark) return;
  toast(q.took, 3);
  const e = ambNearest(q.x, q.y, 99);
  if (!e) return;
  Object.assign(e, { inv: [...q.look], invT: 3, sweeps: 0, path: null, look: null, sus: Math.max(e.sus, 0.5) });
  bark(e, q.say, 1);
}
// the living guard nearest to a point who does not know about you yet, within r
const ambNearest = (x, y, r) =>
  ENEMIES.filter(e => !e.dead && !e.aggro && Math.hypot(e.x - x, e.y - y) < r).sort(
    (a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y),
  )[0];
// the valve on the steam pipe: a burst at its far end. It fills the air, and whoever stands in it sees nothing for a while
function ambSteam(q) {
  AMBU.steam = { q, t: q.over, jet: {} };
  sfx("hiss", 1, { pos: q.burst });
  toast(q.took, 2);
  heardThing(...q.burst, q.heard);
  for (const e of ENEMIES)
    if (!e.dead && Math.hypot(e.x - q.burst[0], e.y - q.burst[1]) < q.r) {
      Object.assign(e, { blind: q.blind, sus: Math.min(e.sus, 0.6) });
      bark(e, q.say, 1);
    }
}
// the burst while it lasts: white steam out of the pipe, thick in the air
function ambSteamTick(dt) {
  const J = AMBU.steam;
  if ((J.t -= dt) <= 0) return void (AMBU.steam = null);
  const [x, y, z] = J.q.burst;
  fxJet(J.jet, "steam", [x, y, z], norm3(J.q.dir), [0, 0, 0], dt, { rate: 60, speed: 2.4, spread: 0.6, life: 1.1, size: 2 });
  hazeAdd(x + J.q.dir[0] * 0.5, y + J.q.dir[1] * 0.5, 3 * dt);
}
const THING_DOES = { take: ambGrab, breaker: ambBreaker, steam: ambSteam };
on("built", () => {
  ambStrap();
  if (LEVEL.id !== AMBUSH_DATA.ship.level) return;
  AMBU.dark = false;
  for (const q of AMBUSH_DATA.ship.things)
    CUR.things.push({
      x: q.x,
      y: q.y,
      n: q.n,
      a: () => (AMBU.dark && q.back) || q.a,
      f: () => THING_DOES[q.does](q),
      off: () => !!AMBU.hold || !!AMBU.taken[q.id] || (q.does === "steam" && !!AMBU.steam),
    });
});
on("tick", d => {
  if (AMBU.raid) ambRaidTick();
  if (AMBU.steam) ambSteamTick(d.dt);
});

// ===== the lamp on your suit: only in the wrecks of the Scrap Tail. L, or down on the pad's cross, or the button on a touch screen =====
// It is a weak one, and whoever walks there sees it from far. It has no lamp of its own in the picture: it borrows the one that every room
// already keeps for the fire of your gun (GUN.light, 21), and gives it back for as long as a shot burns. So it costs no place among a room's
// lamps, throws true shadows, and nobody's "how light is it here" (lightAt, 23) counts it by mistake.
// Kept with the run: TAIL.run.lamp (1: it burns), TAIL.run.lampTold (1: the hint was given).
const TAILLAMP = {
  k: 0, // how bright it is now, 0..1
  dark: 0, // how long you have stood in the dark
  t: 0, // until the next look at how dark it is
  pad: false, // was the pad's button down
  at: new Float64Array([1e6, 0, 0]), // where the last shadow map was made, and which way
  dir: new Float64Array(3),
  mine: { reach: 10.5, power: 10, cone: 82, fill: 0.1, burn: [0.92, 0.95, 0.94] },
  gun: null, // what the lamp is like when it is the gun's
  lens: new Float32Array(16),
  view: new Float32Array(16),
  side: new Float64Array(3),
  up: new Float64Array(3),
  back: new Float64Array(3),
};
// is there a lamp to be used here and now
const tailLampHere = () => !!(PLACE && PLACE.tailW && TAIL.run && FIGHT.on && !FIGHT.down);
const tailLampOn = () => !!(TAIL.run && TAIL.run.lamp);
// on or off, with its small click
function tailLampSet(on) {
  if (!tailLampHere() || tailLampOn() === !!on) return;
  TAIL.run.lamp = on ? 1 : 0;
  TAIL.run.lampTold = 1; // (you have found it: no hint any more)
  sfx("switch", null, 0.4);
}
// may a press reach it: not while you read, talk, trade or lie down
const tailLampFree = () => PLAYING && !HUD.menu && !TALK.on && !WHO.on && !TRADE.on && tailLampHere();
addEventListener("keydown", e => {
  if (e.code === "KeyL" && !e.repeat && !e.metaKey && !e.ctrlKey && !e.altKey && tailLampFree()) tailLampSet(!tailLampOn());
});
// the button for a thumb, over the one to crouch
const TAIL_LAMP_BUTTON = document.createElement("button");
Object.assign(TAIL_LAMP_BUTTON, {
  id: "tlamp",
  hidden: true,
  textContent: "Lamp",
  onclick: () => tailLampFree() && tailLampSet(!tailLampOn()),
});
TAIL_LAMP_BUTTON.style.cssText = "right:calc(var(--r) + 96px);bottom:calc(var(--b) + 142px)";
document.getElementById("thumbs").append(TAIL_LAMP_BUTTON);

// every frame of a fight's place: the pad, the hint, and that you are easy to see
function tailLampTick(dt) {
  const T = TAILLAMP, here = tailLampHere(), down = !!(PLAYWITH.pad.down && PLAYWITH.pad.down[13] && !GEAR.hand); // prettier-ignore
  if (TAIL_LAMP_BUTTON.hidden === here) TAIL_LAMP_BUTTON.hidden = !here;
  if (down && !T.pad && tailLampFree()) tailLampSet(!tailLampOn());
  T.pad = down;
  const on = here && tailLampOn();
  T.k += ((on ? 1 : 0) - T.k) * Math.min(1, dt * 16);
  if (T.k < 0.01 && !on) T.k = 0;
  if (on) SNEAK.light = Math.max(SNEAK.light, 0.9 * T.k);
  if (!here || TAIL.run.lampTold || (T.t -= dt) > 0) return;
  T.t = 0.5;
  T.dark = lightAt(BODY.x, BODY.y + 1.2, BODY.z) < 0.15 && !(HUD.told > 0) ? T.dark + 0.5 : 0;
  if (T.dark < 1.5) return;
  TAIL.run.lampTold = 1;
  hudTell(
    `Your suit has a lamp (${PLAYWITH.now === "pad" ? "D-pad down" : PLAYWITH.now === "touch" ? "the Lamp button" : "L"}). Whoever walks here will see it too.`,
    6,
  );
}
// how much sooner a foe at d metres knows you, with the lamp on: from far it is a star in a black corridor, less so when you turn your back
function tailLampNotice(f, d) {
  if (!TAILLAMP.k) return 1;
  const far = Math.max(0.04, 1 - Math.min(d, 21) / 22), lit = 1 - Math.min(d, 24) / 32, x = f.p.x - BODY.x, z = f.p.z - BODY.z; // prettier-ignore
  const face = clamp(0.55 + (0.6 * (x * Math.cos(BODY.yaw) + z * Math.sin(BODY.yaw))) / (d || 1), 0.15, 1);
  return 1 + ((lit / far) ** 1.7 * 1.25 - 1) * face * TAILLAMP.k;
}
tailOn("deck", () => TAIL.W.notices.includes(tailLampNotice) || TAIL.W.notices.push(tailLampNotice));

// put the lamp at your chest, looking where you look. Called when your eye and hands have their place for this frame
function tailLampPlace() {
  const T = TAILLAMP, l = GUN.light; // prettier-ignore
  if (!l || !PLACE || !PLACE.tailW || !l.burn) return;
  T.gun ||= { reach: 9, power: 15, cone: 150, fill: l.fill, burn: l.burn };
  const mine = T.k > 0 && GUN.flash <= 0.35 && !(GUN.away > 0);
  if (!mine) {
    if (l.cone === T.mine.cone)
      (Object.assign(l, T.gun), (l.wide = Math.tan((75 * Math.PI) / 180)), (l.mat = lampMat(l)), (l.stale = true)); // (a shot: the gun has its lamp back)
    return;
  }
  const was = l.cone !== T.mine.cone;
  if (was) (Object.assign(l, T.mine), (l.wide = Math.tan((48 * Math.PI) / 180)), (l.mat = new Float32Array(l.mat)));
  l.on = T.k;
  const E = EYE;
  for (let i = 0; i < 3; i++) {
    l.at[i] = E.p[i] + E.x[i] * 0.15 - E.y[i] * 0.2 - E.z[i] * 0.16;
    l.dir[i] = -E.z[i] - E.x[i] * 0.03 + E.y[i] * 0.02;
  }
  const k = 1 / Math.hypot(l.dir[0], l.dir[1], l.dir[2]);
  for (let i = 0; i < 3; i++) l.dir[i] *= k;
  l.len = 1;
  // its shadows are made again only when you have moved or turned enough to see it
  const x = l.at[0] - T.at[0], y = l.at[1] - T.at[1], z = l.at[2] - T.at[2]; // prettier-ignore
  if (!was && x * x + y * y + z * z < 0.0009 && l.dir[0] * T.dir[0] + l.dir[1] * T.dir[1] + l.dir[2] * T.dir[2] > 0.9995) return;
  T.at.set(l.at);
  T.dir.set(l.dir);
  for (let i = 0; i < 3; i++) ((T.side[i] = E.x[i]), (T.back[i] = -l.dir[i]));
  tailCross(T.back, T.side, T.up);
  tailCross(T.up, T.back, T.side);
  matMul(matLens((96 * Math.PI) / 180, 1, 0.05, l.reach, T.lens), matView(l.at, T.side, T.up, T.back, T.view), l.mat);
  l.stale = true;
}
// o = a x b, made one long
function tailCross(a, b, o) {
  const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0], k = 1 / (Math.hypot(x, y, z) || 1); // prettier-ignore
  ((o[0] = x * k), (o[1] = y * k), (o[2] = z * k));
}
// the two places where it takes part: after the guns' own clock (23 has said how light you stand by then), and after the hands are placed
const TAIL_LAMP_WAS = { stealthTick, wristPlace };
stealthTick = function (dt, mine) {
  TAIL_LAMP_WAS.stealthTick(dt, mine);
  tailLampTick(dt);
};
wristPlace = function (cam) {
  TAIL_LAMP_WAS.wristPlace(cam);
  tailLampPlace();
};

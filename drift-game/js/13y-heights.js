// ===== raised floors you can leap onto: containers on a deck (level key `leap`) =====
// On a level with floor heights a ledge stops you both ways (13a-move pushOut): a gallery's edge, a terrace's wall. On a level with
// `leap` (the height of its ground) a raised floor is a thing standing on that ground instead. It stops a body, a look, a shot, a bolt
// and a torch as high as it is; you jump onto it, or catch its edge just short of it and come up over it, and you walk or jump off it
// again. Your height over the level stays what it was when the floor under you changes. Guards keep to the ground: one that stands up on
// something steps off it when it comes for you, and falls as slowly as you do (stat "grav").
const LEAP = {
  grip: 0.42, // this far short of the top you still catch the edge
  over: 0.28, // seconds it takes to come up over it
  eye: 0.55, // the height people look from and are seen at, over the floor they stand on
  far: 40, // how far a round flies out in the open
};
// the height of the floor under a point (the ground's outside the map)
function riseAt(x, y) {
  const i = (y | 0) * MW + (x | 0);
  return x >= 0 && y >= 0 && x < MW && y < MH ? CUR.fh[i] : CUR.leap;
}
// does a raised floor `up` higher than the one under this body stop it now
const leapBlocks = (o, up) => up > MOVE.stepH && (o === P ? P.jz + LEAP.grip : o.lift || 0) < up;
// the floor under a body is `own` high now: what that does to how high over it the body is
function leapCarry(o, own) {
  const d = own - (o.flo ?? own);
  o.flo = own;
  if (Math.abs(d) <= MOVE.stepH) return; // (a ramp carries you)
  if (o !== P) {
    if (d < 0) Object.assign(o, { lift: (o.lift || 0) - d, fallV: 0 });
    return;
  }
  P.jz -= d;
  if (P.jz >= 0) return;
  P.vz = Math.min(P.vz, P.jz); // caught by its edge: the view comes up over it
  P.jz = 0;
  P.jv = Math.min(P.jv, 0);
  P.pull = LEAP.over;
  emit("grip", {});
}
// a new place, or put down somewhere: the floor under you is where you are
const leapReset = () => P && Object.assign(P, { flo: null, pull: 0 });
on("built", leapReset);
on("reset", leapReset);
// each frame: you come up over an edge; whoever stepped off something falls to the floor
on("tick", d => {
  if (!CUR.leap) return;
  if (P.pull > 0) {
    P.pull -= d.dt;
    P.vz = P.pull > 0 ? P.vz * Math.exp(-d.dt * 11) : 0;
  }
  for (const e of ENEMIES) {
    if (e.fallV == null) continue;
    e.fallV += stat("grav", MOVE.grav) * d.dt;
    e.lift -= e.fallV * d.dt;
    if (e.lift > 0) continue;
    if (e.fallV > 1) sfx(footKey("L", e.x, e.y), 0.6, { pos: [e.x, e.y] });
    e.lift = 0;
    e.fallV = null;
  }
});
// how high someone's eyes at (x, y) are over the level: yours wherever your head is
const eyesAt = (x, y) => riseAt(x, y) + LEAP.eye + (Math.abs(x - P.ex) + Math.abs(y - P.ey) < 0.4 ? P.jz - 0.2 * P.cr : 0);
// no ledge between two places: what is a floor up or down is out of your hands' reach (strikes, takedowns), and no way to walk
const sameFloor = (ax, ay, bx, by) => !CUR.rise || Math.abs(riseAt(ax, ay) - riseAt(bx, by)) < 0.9;
// does nothing raised stand in the way of a look from a to b
function clearOver(ax, ay, bx, by) {
  const n = Math.ceil(Math.hypot(bx - ax, by - ay) / 0.2),
    za = eyesAt(ax, ay),
    zb = eyesAt(bx, by);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (riseAt(ax + (bx - ax) * t, ay + (by - ay) * t) > za + (zb - za) * t) return false;
  }
  for (const [x, y0, y1, top] of CUR.rails) {
    // a low rail along x between two y's: whoever keeps under its top behind it is not seen from below
    const t = (x - ax) / (bx - ax),
      y = ay + (by - ay) * t;
    if (t > 0 && t < 1 && y > y0 && y < y1 && za + (zb - za) * t < top) return false;
  }
  return true;
}
// where a round from your eye along (dx, dy) meets the ground, a raised floor or a wall (zAt: its height over your own floor at a
// distance): [what, how far], "none" when it flies off into the open
function leapShot(dx, dy, zAt) {
  const own = riseAt(P.x, P.y),
    step = 0.03;
  let was = own;
  for (let t = 0.05; t < LEAP.far; t += step) {
    const x = CX + dx * t,
      y = CY + dy * t,
      f = riseAt(x, y);
    if (solid(x, y)) return ["wall", t];
    if (zAt(t) + own < f) return [f > was + 0.01 ? "wall" : "floor", t];
    was = f;
  }
  return ["none", LEAP.far];
}
// a bolt or a thrown thing comes over another floor: how high it is over that one (z: over the floor it leaves at (x, y))
const zOver = (z, x, y, nx, ny) => (CUR.rise ? z + riseAt(x, y) - riseAt(nx, ny) : z);

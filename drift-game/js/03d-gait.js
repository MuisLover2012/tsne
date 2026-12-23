// The ground decides the step: a gait (GAITS, 03-voxels) says how far one footfall carries a body, and everyone's step cycle
// (ph, one footfall per 1.0) advances by the distance they really cover over that, so a planted boot stays where it was put.
// Guards, market people, scenes and your own body all come through here (ANIMATION.md)
const CADENCE = 6.2, // footfalls a second at most: faster than that the steps grow longer than the drawn ones
  SIDE_REACH = 6.4, // a side-step's ground per footfall, in plan voxels
  SPEED_AT = { brisk: 1.05, run: 1.8, give: 0.05 }, // cells a second where a walk turns brisk and then into a run
  SETTLE = 0.12, // seconds for each of the two small steps that draw the feet together at a stop
  WAIT = 0.35; // how much of a gait frame's ground the body waits for its feet (1: planted boots never creep, but the body stutters)
// the ground one footfall of a gait covers, in cells: the planted foot runs 2 * stride back under the body in its stance
const gaitReach = kind => (kind === "side" ? SIDE_REACH : GAITS[kind].stride / GAITS[kind].stance) * PSY * VS;
// the ground one footfall covers at speed v (never more than CADENCE of them a second)
const strideAt = (kind, v) => Math.max(gaitReach(kind), v / CADENCE);
// where in a footfall the feet are under the hips (the planted one dead under, the other passing): walks start and end there
const gaitRest = kind => (kind === "side" ? 0 : GAITS[kind].stance % 1);
// which gait a body moving at speed v goes with: fw and sd its pace ahead and across, aim (gun up), crouch (0..1), was: the
// gait it is in (so it doesn't flicker at a threshold)
function gaitKind(v, fw, sd, aim, crouch, was) {
  if (crouch > 0.25) return "crouch";
  if (aim && Math.abs(sd) > Math.abs(fw) * 1.2) return "side";
  if (fw < -0.15) return "back";
  const fast = was === "brisk" || was === "run";
  if (!aim && v > SPEED_AT.run + (was === "run" ? -1 : 1) * SPEED_AT.give) return "run";
  return v > SPEED_AT.brisk + (fast ? -1 : 1) * SPEED_AT.give ? "brisk" : "walk";
}
// one frame of someone moving (dx, dy): how far their step cycle at ph goes on. Sets e.mv, e.gait (it changes over only at a
// footfall), and where they stopped (e.stop) for gaitSettle. o: { fa (which way they face), aim, crouch, kind (the gait, if
// already known), r (their radius, to move them) }
function gaitAdvance(e, dx, dy, dt, ph, o) {
  const moved = Math.hypot(dx, dy);
  if (moved <= 0.002) {
    if (e.gmv) stopGait(e, ph, o);
    e.mv = false;
    return 0;
  }
  const v = moved / dt,
    c = Math.cos(o.fa),
    s = Math.sin(o.fa),
    fw = (dx * c + dy * s) / dt,
    want = o.kind || gaitKind(v, fw, (dy * c - dx * s) / dt, o.aim, o.crouch, e.gait),
    starts = !e.gmv;
  const level = k => k === "walk" || k === "brisk" || k === "run";
  let start = 0;
  // from standing the first step begins with the feet under the hips; a new way of going (backing, side-stepping) at once
  if (starts) start = Math.floor(ph) + gaitRest(want) - ph;
  if (starts || !level(want) || !level(e.gait)) e.gait = want;
  // (the steps only grow past the gait's own where no faster gait is about to take over)
  const len = k => (k === want ? strideAt(k, v) : gaitReach(k));
  let step = moved / len(e.gait);
  // walk, brisk and run take over from each other as a footfall's planted foot passes under the hips, where it is in the
  // same place for both
  const at = ph + start - gaitRest(e.gait);
  if (want !== e.gait && Math.floor(at + step) !== Math.floor(at)) {
    const over = ((at + step - Math.floor(at + step)) * len(e.gait)) / len(want); // (the ground gone past it)
    start = Math.floor(at + step) + gaitRest(want) + over - ph;
    step = 0;
    e.gait = want;
  }
  e.gmv = e.mv = true;
  e.stepLen = len(e.gait);
  e.gdx = dx / moved;
  e.gdy = dy / moved;
  e.aimed = !!o.aim;
  return start + step;
}
// coming to a stop: the frame the feet are in, to draw them together from; the body takes up where it was last drawn
function stopGait(e, ph, o) {
  const [x, y] = gaitOffset(e, ph);
  if (x || y) bodyMove(e, x, y, o.r);
  e.gmv = false;
  const kind = e.gait === "side" ? "walk" : e.gait,
    name = gaitPose(kind, ((ph % 2) + 2) % 2, false, kind === "back");
  e.stop = { t: TIME, kind, i: gaitFrame(name).i, aim: e.aimed };
}
// the legs' name while someone who just stopped draws their feet together ("gs:GAIT:FRAME:K"), or null
function gaitSettle(e) {
  const S = e.stop;
  if (e.gmv || !S) return null;
  const k = Math.floor((TIME - S.t) / SETTLE);
  return k === 0 || k === 1 ? `gs${S.aim ? "Aim" : ""}:${S.kind}:${S.i}:${k}` : null;
}
// the names of those frames for a gait, to make ahead (warmPoses)
const settleNames = kind => Array.from({ length: 2 * GAIT_FRAMES }, (_, n) => `gs:${kind}:${n >> 1}:${n & 1}`);
// stepping round on the spot: a foot picked up, both down, the other picked up (idle is "both down")
const treadNames = ["tr:0", "tr:1"],
  treadName = ph => ["tr:0", "idle", "tr:1", "idle"][Math.floor((((ph % 1) + 1) % 1) * 4)];
const NO_OFFSET = [0, 0],
  OFFSET = [0, 0];
// there are only so many frames to a footfall: while one shows, the body waits a little for the next (WAIT), so the planted boot
// creeps less under it. Where the body is drawn, from where it is, for someone at ph moving (e.gdx, e.gdy) by e.stepLen a footfall
function gaitOffset(e, ph) {
  if (!e.gmv || e.stair || e.aimed || e.slideT > 0 || !e.stepLen) return NO_OFFSET;
  const n = (e.gait === "side" ? SIDE_FRAMES : GAIT_FRAMES) / 2;
  return snapBy(ph - Math.round(ph * n) / n, e.stepLen, e.gdx, e.gdy);
}
// ...the same for a step cycle that is off by d footfalls, heading (dx, dy)
function snapBy(d, len, dx, dy) {
  const k = -d * len * WAIT;
  OFFSET[0] = dx * k;
  OFFSET[1] = dy * k;
  return OFFSET;
}
// the holds that weigh: how long a step under them is against a free one
const LOADED = { lift: 0.75, drag: 0.65, carry: 0.75 };
// the moment of a walk at ph (footfalls), as the "wk:" pose names count it: 0..1 of a cycle, to the nearest frame
const walkFrame = ph => (Math.round((((ph % 2) + 2) % 2) * (GAIT_FRAMES / 2)) % GAIT_FRAMES) / GAIT_FRAMES;
// a scene's walk (18m cue c) for someone of size sz: its gait, a whole number of footfalls (n) from feet together to feet
// together, the ground each covers (len) and how long the steps are against the gait's own (reach)
function cueGait(c, sz = 1, load = c.hold) {
  if (c.gait && c.gait.sz === sz) return c.gait;
  const v = c.len / (c.t1 - c.t0 || 1),
    short = LOADED[load] || 1, // (under a load the steps are short, and it's a walk)
    kind = c.mode === "sneak" ? "crouch" : c.mode === "run" ? "run" : short < 1 ? "walk" : gaitKind(v, v, 0, false, 0, "walk"),
    n = Math.max(1, Math.round(c.len / (strideAt(kind, v) * sz * short))),
    len = c.len / n || gaitReach(kind) * sz; // (a walk of no length: nowhere to go)
  const f = GAIT_FRAMES / 2; // (a scene's walk ends on a whole frame: the body doesn't move under it as it stops)
  return (c.gait = { sz, kind, n, len, rest: (Math.round(gaitRest(kind) * f) % f) / f, reach: len / (gaitReach(kind) * sz) });
}

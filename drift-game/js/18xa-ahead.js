// ===== ahead: the places you can go to from here are made ready while you play, so that no door and no lift has to load =====
// Going into a level lays its map, paints its floors, bakes its light, builds the ships and cranes of its yard, the people of its
// scenes and the shapes of its things. All at once that is a second or more. So while you are in one place, the places its exits and
// its lift lead to (the nearest first) are made a small step at a time, in what is left of each frame (`aheadTick`, from 19-main).
// What is made stays in the caches that the real thing looks in first: GROUND_KEPT (04j), LIGHT_KEPT (04a), YARD_KEPT (13v), INS_BOX
// (13r), GRIME_TEX (04g), VIEW_CACHE (13q), POSE_KEPT and PEOPLE_VOX. Going there is then a matter of picking it all up (introGo, 18u).
// The steps run on a level of their own: before each one the globals a level lives in are put aside (`worldTake`), the half-made
// level's are put in their place, and after it yours come back. No event is sent, so no system knows of it.
// Who asks: `aheadReady(id)`, by the lift (18x) and the doors (18xb), which wait behind shut doors until it is true.
const AHEAD = {
  on: true,
  frame: 15, // a frame this long (ms) has no time to spare
  most: 4, // the most to spend in one frame, when there is time to spare
  least: 0.6, // and the least, on a machine that has none
  near: [6, 2.5], // closer than this many cells to a way out: at least this many ms a frame
  wait: 12, // while a door or the lift waits for it, behind shut doors
  keep: 8, // so many levels' floors, light and yards are kept besides the ones next door
  jobs: new Map(), // the levels being made: id -> { run (the steps), world (its globals) }
  done: new Set(),
  used: [], // the levels made or been in, the last one last
};
// the globals a level lives in, as they are now
function worldTake() {
  return [
    [LEVEL, MW, MH, MAP, WEAR, CFL, CCL, PROPS, LAMPS, DLIGHTS, DOORS, CUR, AMB, LGAIN, GRADE, WCACHE, HUNG, seed],
    [LMW, LMH, LMS, LMF, LM, LMC, BAKE, GROUND_Q, BUILD_NEAR, TRANSIT_WALLED, LMK.of, { ...SPACE }],
  ];
}
// ...and put back
function worldPut([a, b]) {
  let space;
  [LEVEL, MW, MH, MAP, WEAR, CFL, CCL, PROPS, LAMPS, DLIGHTS, DOORS, CUR, AMB, LGAIN, GRADE, WCACHE, HUNG, seed] = a;
  [LMW, LMH, LMS, LMF, LM, LMC, BAKE, GROUND_Q, BUILD_NEAR, TRANSIT_WALLED, LMK.of, space] = b;
  Object.assign(SPACE, space);
}
// the ways out of this level, the nearest first: [{ to, d }]
function aheadWays() {
  const L = LEVEL.lift,
    ways = [...(LEVEL.exits || []), ...(L && L.to ? [{ to: L.to, x: L.at[0], y: L.at[1] }] : [])];
  return ways.filter(e => LEVELS[e.to]).map(e => ({ to: e.to, d: Math.hypot(P.x - e.x, P.y - e.y) })).sort((a, b) => a.d - b.d); // prettier-ignore
}
// is this level made ready
const aheadReady = id => AHEAD.done.has(id) || !AHEAD.on;
// one step of a level's making, with your own level put aside for it; true when it is done
function aheadStep(id) {
  let J = AHEAD.jobs.get(id);
  if (!J) AHEAD.jobs.set(id, (J = { run: aheadMake(id), world: null }));
  const mine = worldTake(),
    room = FRAME_ROOM;
  FRAME_ROOM = Infinity; // (a step is made whole, whatever the frame has left: 03-voxels)
  let over = true;
  if (J.world) worldPut(J.world);
  try {
    over = J.run.next().done;
  } catch (e) {
    console.warn("ahead: " + id, e); // (it is then made when you go there, as it always could be)
  }
  J.world = worldTake();
  worldPut(mine);
  FRAME_ROOM = room;
  if (over) (AHEAD.jobs.delete(id), AHEAD.done.add(id), aheadKeep(id));
  return over;
}
// make a level ready for about this many milliseconds (at least a step); true when it is
function aheadRun(id, ms) {
  const t0 = performance.now();
  while (!aheadReady(id)) if (aheadStep(id) || performance.now() - t0 >= ms) break;
  return aheadReady(id);
}
// after each frame that took `used` ms: make some more of the nearest place that isn't ready
function aheadTick(used) {
  if (!AHEAD.on || !P || !LEVEL || MODE !== "walk") return;
  const w = aheadWays().find(w => !AHEAD.done.has(w.to));
  if (!w) return;
  const least = w.d < AHEAD.near[0] ? AHEAD.near[1] : AHEAD.least;
  aheadRun(w.to, clamp(AHEAD.frame - used, least, AHEAD.most));
}
// keep what was made for this level, and forget the ones longest left alone (what is next door stays)
function aheadKeep(id) {
  AHEAD.used = [...AHEAD.used.filter(k => k !== id), id];
  const by = [LEVEL.id, id, ...aheadWays().map(w => w.to)],
    old = AHEAD.used.filter(k => !by.includes(k));
  for (const k of old.slice(0, Math.max(0, old.length - AHEAD.keep))) {
    for (const kept of [GROUND_KEPT, LIGHT_KEPT, YARD_KEPT, AHEAD.done]) kept.delete(k);
    AHEAD.used.splice(AHEAD.used.indexOf(k), 1);
  }
}
on("built", () => aheadKeep(LEVEL.id));
// ---- the steps of making a level ready ----
function* aheadMake(id) {
  const L = (LEVEL = LEVELS[id]);
  TRANSIT_WALLED = [];
  BUILD_NEAR = [...(L.arrive || L.spawn).slice(0, 2), 0];
  yield* layRoom(L); // its map and things; the floors wait in a queue
  while (!groundMore(0.3)) yield;
  yield;
  if (L.lift) transitWall();
  softProps(); // (the light minds what stands on the floor)
  bakeLight(BUILD_NEAR);
  while (!bakeMore(0.3)) yield;
  transitUnwall();
  yield;
  yield* aheadWalls();
  for (const d of L.insides || []) while (!insideStep(d.shop)) yield;
  yield;
  if (L.view) yield* viewBuildRun(L.view);
  yield;
  if (L.yard && (YARD_KEPT.get(id) || {}).sig !== yardSig()) yield* yardMake();
  yield;
  if (L.yard) yield* yardHuesRun(L.yard.lamps || []);
  yield;
  Object.assign(LIGHT_KEPT.get(id) || {}, { sum: LMC.sum.slice(), hue: lampHues().slice(), yard: !!L.yard });
  yield;
  for (const m of new Set(PROPS.map(p => p.mm))) yield* aheadModel(m);
  yield* aheadPeople(L);
}
// the worn wall faces, each with its own painted marks (04g-grime)
function* aheadWalls() {
  for (const k in WEAR) {
    const mx = k % MW,
      my = (k / MW) | 0,
      seen = new Set();
    for (const g of WEAR[k].grime || []) {
      const key = g.face + ":" + g.f;
      if (seen.has(key)) continue;
      seen.add(key);
      const side = g.face >> 1,
        dir = g.face & 1 ? 1 : -1,
        fz = CUR.fh ? CUR.fh[(my - (side ? dir : 0)) * MW + mx - (side ? 0 : dir)] || 0 : 0, // the floor it is seen from
        step = MAP[my][mx] === ".",
        t = !step ? MAP[my][mx] : (CUR.step && CUR.fh[k] - fz < 0.3 ? CUR.step : CUR.faces && CUR.faces[k]) || "#";
      wornTex(wallLook(t, mx, my, side, dir, g.f, fz + g.f), WEAR[k], g.face, g.f);
      yield;
    }
  }
}
// a model's faces, near and far, and the corners they use (03-voxels)
function* aheadModel(m) {
  for (let k = m, n = 0; k && k.X && n < 3; k = k.lo, n++) {
    if (k.used) continue;
    k.faces;
    yield;
    usedOf(k);
    yield;
  }
}
// the poses a person of a life scene shows in plain frames (standing and the walk: 03-voxels GAITS); any other (a run, a crouch) is
// built the first time it's needed (their sets are lazy: 03-voxels personSet)
const AHEAD_POSES = ["idle", ...gaitNames("walk")],
  POSE_KEPT = new Map();
// voxPerson answers again from a cache when asked for the same look and pose: made ahead here, then found by the real level (a
// plain call only; a posed head, arms or rig is built as always)
const voxPersonBuild = voxPerson;
voxPerson = function (o, name, arms, head, rig) {
  if (arms || head || rig) return voxPersonBuild(o, name, arms, head, rig);
  const k = JSON.stringify(o) + "|" + name;
  let m = POSE_KEPT.get(k);
  if (!m) POSE_KEPT.set(k, (m = voxPersonBuild(o, name)));
  return m;
};
// the life scenes compiled ahead, each good for one use (it changes as it plays): 18v lifeEntry
const SCENE_KEPT = new Map();
// a life scene compiled: the one made ahead, else now
function sceneOf(name) {
  const K = SCENE_KEPT.get(name);
  SCENE_KEPT.delete(name);
  return K && K.src === LIFE_SRC[name] ? K.sc : compileScene(name, LIFE_SRC[name]);
}
// everyone in the level: its people (13j), and those of its life scenes (18v) as sceneWarm (18m) has them, a pose a step
function* aheadPeople(L) {
  for (const d of L.people || []) {
    PEOPLE_VOX[d.id] ||= peopleSet(d.wear);
    yield;
    yield* aheadModel(PEOPLE_VOX[d.id].idle);
  }
  const done = new Set();
  for (const e of LIFE_SETS[L.life] || []) {
    const src = LIFE_SRC[e.scene],
      sc = compileScene(e.scene, src);
    SCENE_KEPT.set(e.scene, { sc, src });
    yield;
    for (const a of Object.values(sc.actors)) {
      if (a.ship || a.prop || a.item) continue;
      const k = JSON.stringify(a.look);
      if (!done.has(k)) {
        done.add(k);
        for (const name of AHEAD_POSES) {
          const m = voxPerson(a.look, name);
          yield;
          if (e.always) yield* aheadModel(m); // someone you see walk as you come in
        }
      }
      if (!a.set) a.set = personSet(a.look, true);
      for (const c of a.cues)
        if (c.pose && (ARM_POSES[c.pose] || !a.set[c.pose])) {
          actorModel(a, { pose: c.pose });
          yield;
        }
      yield* aheadModel(actorModel(a, a.init).m); // as the scene starts
    }
  }
}

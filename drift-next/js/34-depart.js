// ===== depart: from the berth out into the lane, in one go. The bay stands in space round your ship (dockBay, content/docks.js); the storm
// plates go up, the clamps let go, the big door opens, you fly her out, and the lane takes her to where they wait. No cut, no loading =====
// Place "lane": the ship with that. HELM.away is where it is up to: { k: "berth" | "free" | "out" | "burn", t }. When it is done it is null
// and the ship is the one of place "flight".
const BAY_AT = [-2500, 6, 0]; // where your seat is in space while she is berthed
const DEPART = { gone: 60, glide: -520, wide: 5, slow: 13, a: 95, top: 430, jaws: null, leaves: null, door: 0, meshes: null };
function* departMeshes() {
  if (DEPART.meshes) return DEPART.meshes;
  const { x0, x1, z0, z1, roof, deep } = DOCK, C = DOCKC, bay = new Boxes(), leaf = new Boxes(), jaw = new Boxes(), shell = new Boxes(), o = { wear: 1 }; // prettier-ignore
  yield* dockBay(bay, true);
  for (const [x, y, z, , , c] of DOCK_LAMPS) (bay.box(x - 0.07, 0, z - 1, x + 0.07, y + 0.4, z - 0.86, C.rib, o), bay.box(x - 0.36, y + 0.05, z - 0.12, x + 0.36, y + 0.1, z + 0.28, DOCK_C[c], { glow: 0.3 }));
  for (const [x, y, z, c] of DOCK_FLOODS) (bay.box(x - 1.1, y + 0.2, z - 0.5, x + 1.1, y + 0.7, z + 0.5, C.plate, o), bay.box(x - 1, y + 0.12, z - 0.4, x + 1, y + 0.2, z + 0.4, DOCK_C[c], { glow: 0.4 }));
  for (const b of bay.list) if (b.wear) b.wear *= 0.45; // (space's paint is blotchier than a room's)
  Object.assign(bay, { pixel: 0.09, cell: 22 });
  yield;
  dockLeaf((...a) => leaf.box(...a));
  leaf.pixel = 0.1;
  // a clamp's jaw: from beside her, over her shoulder
  jaw.box(-0.7, -6, 3.1, 0.7, 0.8, 4.2, C.rib, o);
  jaw.box(-0.5, 0.3, 2.72, 0.5, 1.3, 3.7, C.paint, { kind: "hazard", wear: 1 });
  jaw.pixel = 0.06;
  // the outside of it all: a great block of plates on the Holdfast's flank, open where the door is
  const at = (f, u0, u1, v0, v1, seed, hole) => dockWall((a, b, d, u, v, e, c, q) => f(a, b, d * 4, u, v, e * 4, c, q), u0, u1, v0, v1, seed, hole),
    E = x1 + 1.4, y0 = deep - 5, y1 = roof + 5, a0 = z0 - 6, a1 = z1 + 8; // prettier-ignore
  for (const [u0, u1, v0, v1] of [[a0, -9.6, y0, y1], [9.6, a1, y0, y1], [-9.6, 9.6, 10.6, y1], [-9.6, 9.6, y0, -8.2]]) (shell.box(E - 0.3, v0, u0, E, v1, u1, C.dark, o), at((a, b, d, u, v, e, c, q) => shell.box(E + d, b, a, E + e, v, u, c, q), u0, u1, v0, v1, u0 + v1 + 90)); // prettier-ignore
  yield;
  const X0 = x0 - 70;
  shell.box(X0, y1, a0, E, y1 + 1.2, a1, C.wall, o);
  shell.box(X0, y0 - 1.2, a0, E, y0, a1, C.wall, o);
  shell.box(X0, y0, a0 - 1.2, E, y1, a0, C.wall, o);
  shell.box(X0, y0, a1, E, y1, a1 + 1.2, C.wall, o);
  for (let x = X0; x < E - 9; x += 10) for (const [ya, yb, za, zb] of [[y1 + 1.2, y1 + 2.4, a0 - 2, a1 + 2], [y0 - 2.4, y0 - 1.2, a0 - 2, a1 + 2]]) shell.box(x, ya, za, x + 9 * (0.5 + 0.5 * hash(x)), yb + hash(x * 3), zb, hash(x * 7) > 0.8 ? C.rust : C.plate, o); // prettier-ignore
  for (const z of [a0 + 3, a1 - 3]) for (const y of [y0 + 4, y1 - 4]) shell.box(E, y - 1.2, z - 1.2, E + 3, y + 1.2, z + 1.2, C.rib, o);
  shell.pixel = 0.35;
  shell.cell = 90;
  return (DEPART.meshes = { bay, leaf, jaw, shell });
}
addPlaceSteps("lane", function* () {
  const M = yield* departMeshes(),
    P = yield* shipSteps({ shutters: true, away: true, ready: () => departReady(PLACE.kit) }),
    S = P.space,
    at = [0, 1, 2].map(i => BAY_AT[i] - HELM_EYE[i]),
    tick = P.tick;
  const bay = spaceThing(M.bay, at, [0, 0, 0], { indoor: true, still: false }),
    shell = spaceThing(M.shell, at, [0, 0, 0], { still: false }),
    leaves = [-1, 1].map(q => spaceThing(M.leaf, at, [0, 0, 0], { indoor: true, still: false, q })),
    jaws = [[-5.6, 1], [-5.6, -1], [0.9, 1], [0.9, -1]].map(([x, q]) => spaceThing(M.jaw, at, [0, 0, 0], { indoor: true, still: false, x, q })); // prettier-ignore
  S.things.push(bay, shell, ...leaves, ...jaws);
  for (const [x, y, z, , , c] of DOCK_LAMPS) S.lights.push({ at: [at[0] + x, at[1] + y - 0.3, at[2] + z], c: DOCK_C[c].map(v => v * 1.3), reach: 15, size: 1.6, bay: true });
  for (const [x, y, z, c] of DOCK_FLOODS) S.lights.push({ at: [at[0] + x, at[1] + y - 0.5, at[2] + z], c: DOCK_C[c].map(v => v * 1.5), reach: 34, size: 3.4, bay: true });
  for (const q of [-1, 1]) S.lights.push({ at: [at[0] + DOCK.x1 - 1.6, at[1] + 9.8, at[2] + q * 8.8], c: [1, 0.3, 0.08], reach: 16, size: 3, warn: true, on: 0 }, { at: [at[0] + DOCK.x1 + 6, at[1] + 22, at[2] + q * 32], c: [1, 0.5, 0.17], reach: 60, size: 9 }); // prettier-ignore
  // buoys all the way to where the lane is watched
  const buoy = LANE_MESHES.buoy;
  for (let i = 0; i < 9; i++) { const x = -2350 + i * 245, z = i % 2 ? 46 : -46; S.things.push(spaceThing(buoy, [x, -12, z], [i, 0.1, 0.05], { still: false })); S.lights.push({ at: [x, -7, z], c: [1, 0.5, 0.17], reach: 70, size: 9 }); } // prettier-ignore
  P.bay = { bay, shell, leaves, jaws };
  yield* crossSteps(P); // (what stands in her for the days in the lane, and the fleet outside: js/73-crossing.js)
  P.tick = dt => {
    departTick(dt);
    tick(dt);
  };
  return P;
});
// put the door's leaves (0 shut, 1 open) and the clamps' jaws (0 on her, 1 away)
function departSet(door, jaw) {
  const B = PLACE.bay,
    x = BAY_AT[0] - HELM_EYE[0], y = BAY_AT[1] - HELM_EYE[1], z = BAY_AT[2]; // prettier-ignore
  for (const t of B.leaves) spacePose(t.mat, x + DOCK.x1 + 0.5, y + 1, z + t.q * smooth(door) * 8.2, t.q > 0 ? 0 : Math.PI, 0, 0);
  for (const t of B.jaws) spacePose(t.mat, x + t.x, y, z + t.q * smooth(jaw) * 2.2, t.q > 0 ? 0 : Math.PI, 0, 0);
}
const helmLit = kit => (kit.berth.on = 1); // (while she lies still her helm is lit for people on their feet)
function departReady(kit) {
  // the inner door goes down behind you (your ears feel it), but never while you are still in the lock, or under it
  const down = () => {
    if (PLACE.kit !== kit || HELM.kit !== kit) return;
    if (BODY.z > 0.35 && BODY.x < LOCKROOM.x1 + 0.4) return worldAfter(0.3, down);
    kit.lock.door.want = 0;
    worldAfter(0.4, () => sfx("adhiss", kit.lock.door.at, 0.3));
  };
  worldAfter(0.4, down);
  helmReady(kit);
  const S = SPACE.ship;
  for (let i = 0; i < 3; i++) S.at[i] = BAY_AT[i];
  spacePose(S.mat, S.at[0], S.at[1], S.at[2], 0, 0, 0);
  HELM.away = { k: "berth", t: 0, door: 0, jaw: 0, said: 0 };
  helmLit(kit);
  kit.shutters(1);
  departSet(0, 0);
}
function departTick(dt) {
  const A = HELM.away, H = HELM, S = SPACE.ship; // prettier-ignore
  if (!A) return (crossFightTick(dt), void fallLaneTick());
  const man = PEOPLE.find(p => p.id === "man"),
    once = (n, f) => A.said < n && ((A.said = n), f());
  if (A.cross && A.k === "glide") return void (crossGlide(dt, A) && departFight());
  if (man && A.k === "berth" && !man.sitting && !SCENES.actors.man && !WORLD.next) manAboardNow(man); // (opened from a save: he is in his seat, content/story.js)
  if (man && !man.look_ && A.k !== "glide") personLook(man, [3, 1.4, 0]); // (he looks out ahead)
  if (H.on && H.k >= 1) A.t += dt;
  const t = A.t;
  const lamp = PLACE.kit.berth; // (it dims as you take her out)
  lamp.on = clamp(lamp.on + (A.k === "berth" && t < 0.9 ? dt : -dt * 0.4), A.k === "berth" || A.k === "free" ? 0.35 : 0, 1);
  if (A.k === "berth") {
    if (t > 0.5) once(1, () => (sfx("shipwind", null, 0.5), hudTell("", 0.1)));
    if (t > 0.9) once(2, () => sfx("doorOpen", null, 0.8));
    const k = clamp((t - 0.9) / 2.2, 0, 1);
    PLACE.kit.shutters(1 - smooth(k));
    if (t > 2.6) once(3, () => (sfx("shipalarm", null, 0.35), man && say(man, "Slow, until the door.", 2.4)));
    if (t > 3) A.door = Math.min(1, A.door + dt / 6);
    if (t > 5) once(4, () => (sfx("stagger", null, 0.4), sfx("locked", null, 1), (H.joltV[1] -= 0.55)));
    if (t > 5) A.jaw = Math.min(1, A.jaw + dt / 1.3);
    if (A.jaw >= 1) ((A.k = "free"), hudTell(PLAYWITH.now === "touch" ? "She is yours. Left thumb forward." : PLAYWITH.now === "pad" ? "She is yours. Left stick forward." : "She is yours. W takes her out.", 5));
  } else A.door = Math.min(1, A.door + dt / 6);
  for (const l of PLACE.space.lights) if (l.warn) l.on = A.door > 0 && A.door < 1 && Math.sin(time * 7) > 0 ? 1 : 0;
  departSet(A.door, A.jaw);
  if (S.at[0] < BAY_AT[0] + DOCK.x1 && H.k > 0) H.lit = Math.max(H.lit, 0.17 * H.k * smooth(clamp((t - 0.9) / 2.2, 0, 1))); // (the bay's lamps through the glass)
  const x = S.at[0] - BAY_AT[0];
  if (A.k === "free" && x > DEPART.gone) ((A.k = "out"), (A.t = 0), man && say(man, "Now let her run.", 2.2), hudTell(PLAYWITH.now === "touch" ? "Boost: down the lane" : PLAYWITH.now === "pad" ? "Click the left stick: down the lane" : "Shift: down the lane", 5));
  if (A.k === "out" && (H.boosting || H.keys.boostpad || A.t > 9)) ((A.k = "burn"), sfx("shipheavy", null, 0.7), sfx("shipdash", null, 1));
  // half way down the lane she only glides: he sits down beside you (js/39b-fall.js)
  if (A.k === "burn" && S.at[0] > DEPART.glide - 2) ((A.k = "glide"), (A.t = 0), (H.boostOn = false));
  // (in the story that is three watches long: step "cross", js/73-crossing.js. Without it he says his piece, and they come)
  if (A.k === "glide" && !(QUEST.on && (QUEST.step === "out" || QUEST.step === "cross")) && fallGlide(dt, A)) departFight();
}
// there: the ship is yours again, and they come
function departFight() {
  HELM.away = null;
  HELM.boostOn = false;
  for (const l of PLACE.space.lights) if (l.bay || l.warn) l.on = 0;
  PLACE.raid = "first";
  spFightStart("first");
}
// a step of flying while she leaves: along the bay, in a narrow lane of its own, then the long run
function departFly(dt) {
  const A = HELM.away, H = HELM, S = SPACE.ship, w = H.wish, v = S.vel, D = DEPART, x = S.at[0] - BAY_AT[0]; // prettier-ignore
  const take = 1 - Math.exp(-FLY.ease * dt), ty = H.mx * take, tp = H.my * take; // prettier-ignore
  H.mx -= ty;
  H.my -= tp;
  H.rate[0] += (H.keyX * 1.4 - H.rate[0]) * (1 - Math.exp(-12 * dt));
  // your eyes are free, she keeps to the lane; in the run they are drawn forward again
  const back = A.k === "burn" ? 1.6 : 0;
  H.aim[0] = clamp((H.aim[0] + ty + H.rate[0] * dt) * Math.exp(-back * dt), -1.5, 1.5);
  H.aim[1] = clamp((H.aim[1] + tp + H.keyY * dt) * Math.exp(-back * dt), -0.7, 0.7);
  helmAxes();
  const lean = A.k === "berth" || A.k === "free" ? 0.35 : 0.8, n = 1 - Math.exp(-3 * dt); // (the nose follows a part of the way) // prettier-ignore
  S.yaw += (clamp(H.aim[0], -0.7, 0.7) * lean * 0.5 - S.yaw) * n;
  S.pitch += (H.aim[1] * lean * 0.5 - S.pitch) * n;
  S.roll += (-w[1] * 0.06 - S.roll) * n;
  H.boosting = (H.boostKey || H.boostOn) && A.k !== "berth" && A.k !== "free";
  let f = 0, s = 0, u = 0, go = 1.6; // prettier-ignore
  if (A.k === "free" || A.k === "out") {
    ((f = (w[0] > 0 ? w[0] * (A.k === "free" ? D.slow : 26) : w[0] * 3) + (A.k === "out" ? 6 : 0)), (s = w[1] * 4.5), (u = w[2] * 4));
    if (A.door < 0.86) f = Math.min(f, Math.max(0, (24 - x) * 0.7)); // (she waits for the door)
  } else if (A.k === "burn") {
    const left = D.glide - S.at[0];
    f = Math.min(D.top, v[0] + D.a * dt * 1.02, Math.sqrt(2 * D.a * Math.max(left, 0)) + 8);
    s = -(S.at[2] - 0) * 0.8;
    u = -(S.at[1] - 0) * 0.8;
    go = 60;
  } else if (A.k === "glide") {
    f = 8;
    s = w[1] * 3 - S.at[2] * 0.1;
    u = w[2] * 3 - S.at[1] * 0.1;
  }
  const k = 1 - Math.exp(-go * dt),
    ks = 1 - Math.exp(-2.4 * dt);
  H.acc[0] = clamp((f - v[0]) * k, -1, D.a * dt) / dt; // (you feel it, but not all of it)
  H.acc[0] *= A.k === "burn" ? 0.35 : 1;
  H.acc[1] = H.acc[2] = 0;
  v[0] += (f - v[0]) * k;
  v[1] += (u - v[1]) * ks;
  v[2] += (s - v[2]) * ks;
  if (x < 0 && v[0] < 0) v[0] = 0;
  for (let i = 0; i < 3; i++) S.at[i] += v[i] * dt;
  if (x < DOCK.x1 + 8 && A.k !== "burn") {
    // inside: never into a wall, she is held off it softly
    const y = S.at[1] - BAY_AT[1], z = S.at[2] - BAY_AT[2]; // prettier-ignore
    if (Math.abs(z) > 2.4) ((S.at[2] = BAY_AT[2] + Math.sign(z) * 2.4), (v[2] = 0));
    if (y > 4.2 || y < -3) ((S.at[1] = BAY_AT[1] + clamp(y, -3, 4.2)), (v[1] = 0));
  }
  H.en = 100;
}
addLife("lane", () => ({ people: [{ id: "man", ...FOLK.man, x: -0.72, z: 0.3, yaw: 0 }], items: [], furniture: [], scenes: {} }));

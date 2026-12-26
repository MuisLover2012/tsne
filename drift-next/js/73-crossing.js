// ===== crossing: the days in the lane between the docks and the ambush, in three watches (Watch) =====
// You get up from the helm and walk about in her while she glides (place "lane", HELM.away.k "glide", story step "cross"). Six small jobs come by
// themselves, one at a time, with quiet between: addCrossJob (content/grand/watches.js, nights.js). How to write one: GRAND-NOTES.md, "Watch".
// Kept in facts: cross.watch 1..3 (4: marks on the glass), cross.talked, cross.job.ID, cross.friend, cross.lighter, cross.heat, cross.guns, cross.hole.
const CROSS = {
  on: false, job: null, watch: 1, t: 0, calm: 0, helmT: 0, man: null, doing: "", doT: 0, doI: 0, light: 1, lightTo: 1, lightV: 0.5, wk: 1, over: false, eye: null, yaw0: 0, turn: 1.9,
  lying: null, gone: 0, speed: 46, fleet: 1, near: 0, dim: 1, dimTo: 1, puff: 0, cold: 0, told: {}, marks: 0, sat: null, sleeping: false, kit: null, stood: 0, dark: 0, sway: 0,
}; // prettier-ignore
const CROSS_JOBS = [], CROSS_BUILDS = [], CROSS_TICKS = [], CROSS_WAIT = { gap: 26, helm: 9, watch: 48, watchHelm: 16, wait: 80 }; // prettier-ignore
// the little table under the slot, and who sits where
const CROSS_TABLE = { x0: -2.85, x1: -1.9, z0: -2.05, z1: -1.55, y: 0.74 },
  CROSS_SEATS = { you: { x: -2.72, z: -1.12, yaw: -1.35, h: 0.45 }, man: { x: -1.98, z: -1.12, yaw: -1.8, h: 0.45 } }; // prettier-ignore
const addCrossJob = (id, o) => (CROSS_JOBS.push({ id, order: 5, watch: 1, ...o }), CROSS_JOBS.sort((a, b) => a.watch - b.watch || a.order - b.order));
// something of yours in the ship: fn(P, hold, helm, part) while the place "lane" is made; part(name, room, at, box => {}, { hidden, fx }) makes a mover
const addCrossBuild = fn => CROSS_BUILDS.push(fn);
// things that happen one after another in a job: crossSeq(J, [[seconds from now, () => {}], ...]). A new list takes the place of the old one
const crossSeq = (J, list) => ((J.seq = [...list].sort((a, b) => a[0] - b[0])), (J.seq.t = 0));
const crossMan = () => PEOPLE.find(p => p.id === "man" && p.feet);
const crossJobOf = id => CROSS_JOBS.find(j => j.id === id);
const crossDid = id => fact("cross.job." + id);
const crossFriend = n => n && factAdd("cross.friend", n);
// is the crossing what goes on now?
const crossHere = () => CROSS.on && PLACE.id === "lane" && !!HELM.away;
Object.assign(SFX, {
  // the watch bell: a pipe end struck twice, soft
  crossbell: k => { for (const at of [0, 0.62]) (k.tone("sine", 392, 389, 1.6, 0.22, at), k.tone("triangle", 1047, 1040, 0.7, 0.05, at), k.nz(0.03, 1800, 700, 0.1, "bandpass", 2, at)); }, // prettier-ignore
  // wood on a hollow skin of steel, from the far side of it
  crossknock: k => { for (const at of [0, 0.46, 0.92]) (k.tone("sine", 118, 58, 0.2, 0.75, at), k.nz(0.07, 700, 180, 0.4, "lowpass", 0.8, at), k.tone("triangle", 233, 226, 0.5, 0.07, at)); }, // prettier-ignore
}); // prettier-ignore

// ---------- what stands in her for these days ----------
addCrossBuild((P, hold, helm, part) => {
  const T = CROSS_TABLE, r = hold, o = { wear: 1 }, S = { solid: false }, W = [0.36, 0.27, 0.19], INK = [0.15, 0.16, 0.2]; // prettier-ignore
  // the leaf folds out of the wall: a plank with a steel edge, two struts back to the skin under it
  r.box(T.x0, T.y - 0.035, T.z0, T.x1, T.y, T.z1, W, { kind: "rubber", wear: 0.8 });
  r.box(T.x0 - 0.012, T.y - 0.045, T.z1, T.x1 + 0.012, T.y + 0.006, T.z1 + 0.014, [0.6, 0.42, 0.22], { ...o, solid: false });
  for (const x of [T.x0 + 0.06, T.x1 - 0.1]) r.box(x, 0.42, -2.06, x + 0.04, 0.45, -1.66, INK, { ...o, solid: false, turn: [-0.72, 0, 0], pivot: [x, 0.44, -2.06] });
  for (const s of [CROSS_SEATS.you, CROSS_SEATS.man]) modelAt(r, "stool", s.x, 0, s.z - 0.17, "N");
  // what he does for you while you sleep: a blanket over your legs (and folded back once you are up), water by your head
  const BL = [0.42, 0.25, 0.18], cl = { kind: "cloth", solid: false }; // prettier-ignore
  P.crossSlept = {
    over: part("crossover", hold, [0, 0, 0], b => { for (const [z0, z1, y] of [[-1.88, -1.76, 0.7], [-1.78, -1.36, 0.735], [-1.38, -1.25, 0.7]]) { b(-5.32, 0.5, z0, -4.18, y, z1, BL, cl); b(-4.62, y, z0, -4.54, y + 0.002, z1, [0.62, 0.52, 0.34], cl); } b(-5.36, 0.6, -1.77, -5.26, 0.75, -1.37, BL.map(v => v * 1.12), cl); }, { hidden: true }), // prettier-ignore
    back: part("crossback", hold, [0, 0, 0], b => { for (let i = 0; i < 3; i++) b(-4.5 + 0.02 * i, 0.5 + i * 0.05, -1.82, -4.18, 0.55 + i * 0.05, -1.34 + 0.02 * i, BL.map(v => v * (1 - 0.07 * (i % 2))), cl); }, { hidden: true }), // prettier-ignore
    cup: part("crosscupbed", hold, [-4.98, 0.012, -0.98], b => { b(-0.034, 0, -0.034, 0.034, 0.085, 0.034, [0.34, 0.43, 0.42], { wear: 0.7, solid: false }); b(-0.026, 0.08, -0.026, 0.026, 0.0865, 0.026, [0.16, 0.24, 0.3], { wet: 1, solid: false }); }, { hidden: true }), // prettier-ignore
  };
  // a stub of a lamp on it, for the late watches
  r.box(-2.79, T.y, -1.99, -2.73, T.y + 0.012, -1.93, INK, { ...o, solid: false });
  r.box(-2.77, T.y + 0.012, -1.97, -2.75, T.y + 0.07, -1.95, [0.5, 0.36, 0.18], { ...o, solid: false });
  const stub = r.box(-2.785, T.y + 0.07, -1.985, -2.735, T.y + 0.13, -1.935, [1, 0.66, 0.32], { glow: 0.5, solid: false });
  const tl = hold.lamp(-2.66, T.y + 0.17, -1.82, { face: stub, mine: true, rank: 40, shadow: false, power: 2.8, reach: 3, dir: [0.45, 0.12, 0.88], c: [1, 0.7, 0.4], fill: 0.5, on: 0 });
  // the light of all those ships through the slot, faint and cold
  P.crossed = { table: tl, slot: hold.lamp(-2.35, 1.5, -2.02, { bare: true, pure: true, shadow: false, dir: [0, -0.35, 1], power: 0.9, reach: 3.6, cone: 120, c: [0.45, 0.62, 1], fill: 0.35, on: 0 }), face: hold.lamp(-2, 1.5, -1.6, { first: true, bare: true, pure: true, mine: true, shadow: false, power: 1.2, reach: 1.9, c: [1, 0.72, 0.44], fill: 0.45, on: 0 }), puffs: [], movers: {} }; // prettier-ignore
  // breath in the cold: yours and his
  for (const who of ["you", "man"]) for (let i = 0; i < 14; i++) { const s = (0.003 + 0.0045 * hash(i * 3 + (who === "you" ? 1 : 5))) * (who === "you" ? 0.42 : 0.8); P.crossed.puffs.push(Object.assign(part("crosspuff", hold, [0, -9, 0], b => b(-s, -s, -s, s, s, s, [0.62, 0.68, 0.76], { ...S, noShadow: true, glow: 0.02, turn: [i, i * 2, 0] }), { hidden: true, fx: true }), { who, i })); } // prettier-ignore
  // the drive's red behind its bars goes out with the heat
  P.crossed.cover = part("crosscover", hold, [0, 0, 0], b => b(-6.1205, 0.45, 0.52, -6.1185, 1.48, 1.58, [0.05, 0.045, 0.05], { ...S, rim: 0, noShadow: true }), { hidden: true });
  // frost on her glass and round the slot, when the heat is off. Each flake goes at its own time
  const frost = (P.crossed.frost = []);
  for (let g = 0; g < 8; g++) {
    const m = part("crossfrost", g < 5 ? helm : hold, [0, 0, 0], b => {
      for (let i = 0; i < 170; i++) {
        const h = k => hash(i * 4.7 + g * 11.3 + k), s = 0.0022 + 0.012 * h(1) ** 3, c = [0.55 + 0.2 * h(8), 0.65 + 0.15 * h(8), 0.8], q = { ...S, noShadow: true, rim: 0, glow: 0.012 }; // prettier-ignore
        if (g < 3) { const e = 0.3 * h(3) ** 3 * (0.4 + 0.6 * h(6)), top = h(4) < 0.42, side = h(4) > 0.8, u = side ? (h(5) < 0.5 ? -1 : 1) * (1.53 - e) : (h(2) - 0.5) * 3.04, v = side ? 0.03 + 1.28 * h(2) : top ? 1.32 - e : 0.02 + e, sn = Math.sin(GLASS_LEAN), cs = Math.cos(GLASS_LEAN); b(GLASS_FOOT[0] - sn * v - 0.022, GLASS_FOOT[1] + cs * v - s * 0.5, u - s, GLASS_FOOT[0] - sn * v - 0.018, GLASS_FOOT[1] + cs * v + s * 0.5, u + s, c, { ...q, turn: [0, 0, GLASS_LEAN] }); } // prettier-ignore
        else if (g < 5) { const z = g === 3 ? -1.6 : 1.596, y = h(3) < 0.6 ? 0.8 + h(4) ** 2 * 0.45 : 1.98 - h(4) ** 2 * 0.3; b(0.55 + 2.2 * h(2), y, z, 0.55 + 2.2 * h(2) + s * 1.6, y + s, z + 0.004, c, q); } // prettier-ignore
        else { const top = h(3) < 0.5, x = -2.76 + 0.82 * h(2); b(x, top ? 1.72 - h(4) ** 3 * 0.09 : 1.24, -2.096, x + s, top ? 1.735 : 1.25 + h(4) ** 3 * 0.1, -2.09, c, q); } // prettier-ignore
      }
    }, { hidden: true, fx: true }); // prettier-ignore
    frost.push(m);
  }
});
// (called by js/34 while the place is made)
function* crossSteps(P) {
  const [helm, hold] = P.rooms, S = P.space, X = {}; // prettier-ignore
  const part = (name, room, at, f, q = {}) => { const m = Object.assign(new Mover(name, room, at), { mat: matMove(...at), ...q }); f((...a) => m.box(...a), m); P.movers.push(m); return m; }; // prettier-ignore
  for (const f of CROSS_BUILDS) (f(P, hold, helm, part), yield);
  P.eyeRoom = () => (CROSS.eye && CROSS.on ? hold : null); // (in the wall you still belong to the hold)
  X.lane = S.things.map(t => ({ t, x: t.mat[12] }));
  X.lights = S.lights.map(l => ({ l, x: l.at[0] }));
  yield* crossFleetSteps();
  // the ones that pass near enough to be ships
  X.hulls = [];
  for (let i = 0; i < 9; i++) {
    const h = k => hash(i * 7.7 + k), north = i % 3 !== 2, far = 420 + 210 * i * (0.7 + 0.5 * h(1)); // prettier-ignore
    const t = spaceThing(CROSS_MESH[i % 2 ? "long" : "broad"], [0, 0, 0], [0, 0, 0], { still: false, noShade: true, hidden: true });
    X.hulls.push({ t, x: i * 640 + 300 * h(2), y: (h(3) - 0.42) * far * 0.34, z: (north ? -1 : 1) * far, yaw: (h(4) - 0.5) * 0.5 + (h(5) < 0.3 ? Math.PI : 0), roll: (h(6) - 0.5) * 0.9 });
    S.things.push(t);
  }
  P.crossX = X;
}
let CROSS_MESH = null;
const CROSS_LIGHTS = { n: 3000, d: null, long: 9000 };
SPRITES.max = Math.max(SPRITES.max, 4200); // (the whole fleet in one window: js/30-space.js makes the list as large as this)
function* crossFleetSteps() {
  if (CROSS_MESH) return;
  const a = new Boxes(), b = new Boxes(); // prettier-ignore
  oldHull(a, { x0: -210, x1: 200, R: 26, seed: 41, step: 34, lit: 0.85, tint: [0.36, 0.33, 0.35], at: x => (x > 150 ? 0.7 : x < -170 ? 0.6 : 1) }); // prettier-ignore
  oldTower(a, -120, 24, 0, 1, 43, 0.9);
  a.pixel = 0.8;
  a.cell = 200;
  yield;
  oldHull(b, { x0: -130, x1: 130, R: 48, seed: 57, step: 32, lit: 0.8, tint: [0.4, 0.32, 0.29], at: x => (Math.abs(x) > 90 ? 0.7 : 1) }); // prettier-ignore
  oldTower(b, 40, 46, 0, 1.3, 61, 0.9);
  b.pixel = 0.8;
  b.cell = 200;
  yield;
  CROSS_MESH = { long: a, broad: b };
  // the rest are lamps: every ship a short row of them, the ships in long loose threads, one thread behind another
  const L = CROSS_LIGHTS, d = (L.d = new Float32Array(L.n * 7)); // prettier-ignore
  let n = 0;
  for (let s = 0; n < L.n; s++) {
    const h = k => hash(s * 5.9 + k), thread = Math.floor(h(1) * 9), far = 1100 + thread * 560 + 400 * h(2), south = h(3) < 0.25, X = h(4) * L.long; // prettier-ignore
    const Y = Math.sin(X * 0.0011 + thread * 1.7) * far * 0.15 + (thread - 4) * far * 0.055 + (h(5) - 0.45) * far * 0.2, long = 90 + 420 * h(6) ** 2, m = 4 + Math.floor(h(7) * 13), tilt = (h(8) - 0.5) * 0.5, cold = h(9) > 0.8; // prettier-ignore
    for (let i = 0; i < m && n < L.n; i++, n++) {
      const q = k => hash(n * 3.3 + k), u = (i / m - 0.5) * long, k = (0.35 + 1.1 * q(1) ** 2) * (i ? 1 : 1.7), o = n * 7; // prettier-ignore
      d.set([X + u, Y + u * tilt + (q(2) - 0.5) * long * 0.12, (south ? 1 : -1) * (far + (q(3) - 0.5) * long * 0.5), k * (cold ? 0.6 : 1), k * (cold ? 0.8 : 0.58), k * (cold ? 1 : 0.24), q(4)], o);
    }
    if (s % 25 === 0) yield;
  }
}

// ---------- the story ----------
storyAfter("out", {
  id: "cross",
  line: () => crossLine(),
  mark: () => crossMark(),
  begin: () => crossOpen(),
  done: () => CROSS.over && !HELM.away,
}); // prettier-ignore
{
  const out = STORY.find(s => s.id === "out"), raid = STORY.find(s => s.id === "raid"); // prettier-ignore
  out.done = () => PLACE.id === "lane" && (!HELM.away || HELM.away.k === "glide");
  raid.back = "cross"; // (a save made in the fight: the marks are on the glass, and it begins again)
}
const crossLine = () => {
  const C = CROSS, J = C.job; // prettier-ignore
  if (!C.on) return "";
  if (C.watch > 3) return HELM.on ? "" : "Marks on the glass. Take the helm";
  const own = J && J.def.line && (typeof J.def.line === "function" ? J.def.line(J) : J.def.line);
  return own || crossQuiet();
};
// what there is to do while nothing asks for you: never an empty line, and never a helm that does nothing without a word
const crossQuiet = () => {
  if (NIGHT.fly || CROSS.sleeping) return "";
  if (HELM.on) return crossKeys("She flies herself now. F: get up", "She flies herself now. {VIEW}: get up", "She flies herself now. You can get up");
  if (CROSS.lying || CROSS.sat || BODY.pose) return "Take a step to get up";
  return "On the way. Look around, or talk to him";
};
// how fast she goes, for the dial: while she glides she lies still in the numbers and the fleet goes by (crossGlide)
const crossSpeed = () => (crossHere() && HELM.away.k === "glide" && !NIGHT.fly ? CROSS.speed : 0);
const crossMark = () => {
  const J = CROSS.job;
  if (CROSS.watch > 3) return HELM.on ? null : [0.9, 1.2, 0];
  return J && J.def.mark ? (typeof J.def.mark === "function" ? J.def.mark(J) : J.def.mark) : null;
};
// the step begins: you have flown here, or a save opens in the middle of it
function crossOpen() {
  const C = CROSS, flown = PLACE.id === "lane" && HELM.away && HELM.away.k === "glide"; // prettier-ignore
  if (PLACE.id !== "lane") placeStart("lane");
  Object.assign(C, { on: true, job: null, t: 0, calm: 0, helmT: 0, doing: "", doT: 0, doI: 0, light: 1, lightTo: 1, over: false, eye: null, dim: 1, dimTo: 1, marks: 0, sat: null, sleeping: false, told: {}, stood: 0, lying: null, cold: fact("cross.heat") === "off" ? 1 : 0 }); // prettier-ignore
  C.watch = fact("cross.watch") || (factSet("cross.watch", 1), 1);
  C.wk = crossWatchLight(C.watch);
  crossUses();
  const H = HELM, S = SPACE.ship; // prettier-ignore
  if (!flown) {
    // (from a save: she is out there already, plates up, bay gone)
    H.away = { k: "glide", t: 0, door: 1, jaw: 1, said: 9 };
    for (const l of PLACE.space.lights) if (l.bay || l.warn) l.on = 0;
    for (const t of [PLACE.bay.bay, PLACE.bay.shell, ...PLACE.bay.leaves, ...PLACE.bay.jaws]) t.hidden = true;
    PLACE.kit.shutters(0);
    S.at[0] = DEPART.glide;
    S.at[1] = S.at[2] = 0;
    S.vel.fill(0);
    WITH.on = false;
    C.near = C.watch < 3 ? 6000 : C.watch < 4 ? 4200 : 1100;
    C.back = 9000;
    if (C.watch === 1 && !fact("cross.talked")) (helmSit(true), (C.near = 0), (C.back = 0));
    else if (C.watch > 3) helmSit(true);
    C.fresh = 1; // (his place is set once his people stand)
  } else ((C.near = 0), (C.back = 0), (C.fresh = 0));
  H.away.cross = true;
  const draw = PLACE.space.draw;
  PLACE.space.draw = t => (draw(t), crossDraw(t));
  if (typeof score === "function") score(C.watch > 3 ? "dread" : "wonder", 6);
}
// js/34 calls this while she glides and the story is on; true when the quiet is over and the fight comes
function crossGlide(dt, A) {
  const C = CROSS, H = HELM, S = SPACE.ship, man = crossMan(); // prettier-ignore
  if (!C.on) return QUEST.step === "out" || QUEST.step === "cross" ? false : fallGlide(dt, A);
  // she lies still in space as far as the numbers go; the fleet goes by
  S.vel.fill(0);
  S.at[0] = DEPART.glide;
  S.at[1] *= 1 - Math.min(1, dt * 0.3);
  S.at[2] *= 1 - Math.min(1, dt * 0.3);
  C.sway += dt;
  if (!H.on || H.k < 1) ((S.yaw += (Math.sin(C.sway * 0.09) * 0.02 - S.yaw) * Math.min(1, dt * 0.5)), (S.pitch += (Math.sin(C.sway * 0.071 + 1) * 0.008 - S.pitch) * Math.min(1, dt * 0.5)));
  S.roll = Math.sin(C.sway * 0.11) * 0.012;
  H.en = 100;
  C.gone += dt * C.speed;
  crossScenery(dt);
  crossLamps(dt);
  if (!man) return false;
  if (C.fresh) {
    C.fresh = 0;
    personStand(man);
    if (C.watch > 3 || (C.watch === 1 && !fact("cross.talked"))) crossSeat(man);
    else ((man.sit = 0), BODY.x < -0.9 && !H.on ? personPlace(man, 0.42, -0.98, -1.25) : personPlace(man, -1.95, 1.06, Math.PI / 2), personPose(man, 1 / 60)); // (never where you stand)
  }
  // first he comes forward, sits down beside you and talks (js/39b-fall.js)
  if (!fact("cross.talked")) {
    if (!fallGlide(dt, A)) return false;
    factSet("cross.talked", true);
    C.doing = "sit";
    C.doT = 14;
    stageTitle("The crossing", "Three watches", 4.5);
    hudTell(crossKeys("F: get up. She keeps the lane by herself.", "{VIEW}: get up. She keeps the lane by herself.", "Get up when you like. She keeps the lane by herself."), 6);
    saveNow();
  }
  C.t += dt;
  crossBreath(dt);
  for (const f of CROSS_TICKS) callSafe("cross tick", f, dt);
  if (C.job && C.job.seq) {
    const J = C.job, q = J.seq; // prettier-ignore
    q.t += dt;
    while (C.job === J && J.seq === q && q.length && q[0][0] <= q.t) callSafe("cross " + J.id, q.shift()[1]);
  }
  if (C.watch > 3) return crossMarks(dt, man);
  const J = C.job;
  if (J) {
    J.t += dt;
    if (J.def.tick) callSafe("cross " + J.id, J.def.tick, dt, J);
    if (C.job === J && J.st === "sign" && !J.passing && J.t > (J.def.wait || CROSS_WAIT.wait) && !TALK.on && !C.sleeping) ((J.passing = true), J.def.pass ? callSafe("cross pass", J.def.pass, J) : J.end("passed"));
    C.calm = 0;
    return false;
  }
  if (TALK.on || stageHolds() || C.sleeping) return false;
  crossDoes(dt, man);
  C.calm += dt;
  C.helmT = H.on ? C.helmT + dt : 0;
  const next = crossNext();
  if (next) {
    const gap = next.gap ?? CROSS_WAIT.gap;
    if (C.calm > gap || (C.helmT > CROSS_WAIT.helm && C.calm > CROSS_WAIT.helm)) crossBegin(next);
  } else if (C.calm > CROSS_WAIT.watch || (C.helmT > CROSS_WAIT.watchHelm && C.calm > 8)) crossTurn();
  return false;
}
const crossKeys = (keys, pad, touch) => (PLAYWITH.now === "touch" ? touch : PLAYWITH.now === "pad" ? padSay(pad) : keys);
// the next job of this watch that may come
const crossNext = () => CROSS_JOBS.find(j => j.watch === CROSS.watch && !crossDid(j.id) && (!j.may || j.may()));
function crossBegin(def) {
  const C = CROSS;
  const J = { id: def.id, def, st: "sign", t: 0, d: {}, passing: false,
    take: () => { if (C.job !== J || J.st === "on") return; Object.assign(J, { st: "on", t: 0, passing: false }); if (def.start) callSafe("cross start", def.start, J); }, // prettier-ignore
    end: how => crossEnd(J, how) }; // prettier-ignore
  C.job = J;
  C.calm = 0;
  if (def.sign) callSafe("cross sign", def.sign, J);
}
function crossEnd(J, how) {
  const C = CROSS, E = (J.def.ends || {})[how] || {}, man = crossMan(); // prettier-ignore
  if (C.job !== J) return;
  factSet("cross.job." + J.id, how);
  crossFriend(E.friend);
  for (const k in E.facts || {}) factSet(k, E.facts[k]);
  C.job = null;
  C.calm = 0;
  C.helmT = 0;
  C.doing = "";
  C.doT = 0;
  if (E.do) callSafe("cross end", E.do, J);
  if (J.def.stop) callSafe("cross stop", J.def.stop, J);
  if (E.say && man) say(man, E.say[0], E.say[1]);
  saveNow();
}
// the watch turns: the bell, other light, he does other things
function crossTurn() {
  const C = CROSS, man = crossMan(); // prettier-ignore
  C.watch++;
  C.t = C.calm = C.helmT = 0;
  C.doing = "";
  C.doI = 0;
  C.doT = 0;
  factSet("cross.watch", C.watch);
  if (C.watch > 3) return crossMarksBegin(man);
  sfx("crossbell", [-0.4, 1.9, 0.9], 0.7);
  if (!C.sleeping) hudTell(C.watch === 2 ? "The bell. The second watch." : "The bell. The third watch.", 3);
  if (typeof score === "function") score(C.watch === 2 ? "none" : "dread", 8);
  saveNow();
}

// ---------- what he does when nothing happens ----------
const CROSS_DAYS = { 1: ["sit", "mend", "table", "look", "mend"], 2: ["look", "mend", "table", "sit"], 3: ["table", "look", "sleep"] };
const CROSS_LONG = { sit: 26, mend: 34, table: 30, look: 24, sleep: 400, bench: 34 };
function crossDoes(dt, man) {
  const C = CROSS, D = CROSS_DAYS[C.watch]; // prettier-ignore
  if ((C.doT -= dt) > 0 || SCENES.actors.man && SCENES.actors.man.steps.length && !SCENES.actors.man.loop && C.doing === "walk") return; // prettier-ignore
  if (!C.doing) C.doing = "...";
  const what = D[Math.min(C.doI++, C.watch === 3 ? 2 : 1e9) % D.length];
  crossManDo(what);
  C.doT = CROSS_LONG[what] || 30;
}
// the way from where he stands to (x, z): through the doorway to the helm, round what stands about
function crossWay(man, x, z) {
  const from = man.pos[0], way = []; // prettier-ignore
  if (from > -0.1 && x < -0.2) way.push([0.34, -0.6], [-0.05, 0.0], [-0.75, 0]);
  if (from < -0.2 && x > -0.1) (from < -1.2 && way.push([-1.1, -0.1]), way.push([-0.7, 0], [-0.05, 0.02], [0.34, -0.6]));
  if (from < -3.8 && x > -3) way.push([-3.4, -0.3]);
  if (from > -3 && x < -3.8) way.push([-3.2, -0.3]);
  way.push([x, z]);
  return way;
}
// you stand in his way and don't move: after a second he goes round you, by the side that is free, or by the other of the two with the more room
CROSS_TICKS.push(dt => {
  const m = CROSS.on && crossMan(), way = m && m.path; // (the hold is narrow, and the light does not wait)
  if (!way || m.sitting || m.sit > 0.02 || m.v > 0.12 || !inHisWay(m)) return void (CROSS.held = 0);
  if ((CROSS.held = (CROSS.held || 0) + dt) < 0.9) return;
  CROSS.held = 0;
  // (where he had stepped to let you by is where he is now)
  m.x += m.ox;
  m.z += m.oz;
  m.ox = m.oz = 0;
  m.letting = m.aside = false;
  if (!inHisWay(m)) return;
  const q = way[m.leg], ax = q[0] - m.x, az = q[1] - m.z, l = len2(ax, az) || 1; // prettier-ignore
  let best = null, most = -1e9; // prettier-ignore
  for (const side of [-1, 1])
    for (const r of [0.66, 0.78, 0.92]) {
      const x = BODY.x - (az / l) * r * side, z = BODY.z + (ax / l) * r * side, n = [0, 0.33, 0.66].filter(k => clearAt(m.x + (x - m.x) * (1 - k), m.z + (z - m.z) * (1 - k), 0.22)).length, v = n * 3 - r - len2(x - m.x, z - m.z) * 0.2; // prettier-ignore
      if (n === 3 && v > most) ((most = v), (best = [x, z]));
    }
  if (best) personWalk(m, [best, ...way.slice(m.leg)], m.pace, m.endYaw);
  else m.insist = time + 1.5;
});
const crossSeatSteps = (man, seat) => { const f = seatFront(man, seat); return [["call", p => p.sitting && personStand(p)], ["when", () => man.sit <= 0.02], ["walk", crossWay(man, f[0], f[2]), 0.85, seat.yaw], ["sit", seat], ["lap", 0, 0.8], ["lap", 1, 0.8]]; }; // prettier-ignore
// what the nearest lamp gives back to his face, so that you can read it in the dark: crossFace(how strong, [x, y, z] from his chin); crossFace(0) lets it go
const crossFace = (k, off) => { const F = (CROSS.face ||= { k: 0, off: [0, 0, 0] }); F.k = k; if (off) F.off = off; }; // prettier-ignore
CROSS_TICKS.push(dt => {
  const F = CROSS.face, l = PLACE.crossed && PLACE.crossed.face, m = crossMan(); // prettier-ignore
  if (!l) return;
  const want = F && m && !m.hidden && !HELM.raid ? F.k : 0; // prettier-ignore
  l.on += clamp(want - l.on, -dt * 1.5, dt * 1.5);
  if (l.on < 0.01 || !m) return;
  const p = m.neck.p; // prettier-ignore
  for (let i = 0; i < 3; i++) l.at[i] = p[i] + F.off[i];
}); // prettier-ignore
// put him in his seat beside you at once
function crossSeat(man) {
  delete SCENES.actors.man;
  personSeated(man, FALL_SEAT);
  personPose(man, 1 / 60);
  personLook(man, [6, 1.4, 1]);
}
function crossManDo(what) {
  const man = crossMan(), C = CROSS; // prettier-ignore
  if (!man) return;
  C.doing = what || "";
  man.dropWant = 0;
  man.shut = false;
  man.leanWant = man.crouchWant = 0;
  delete SCENES.actors.man;
  const up = [["call", p => (p.sitting && personStand(p), armRest(p, 0, 0.7), armRest(p, 1, 0.7))], ["when", () => man.sit <= 0.02]], go = (x, z, yaw) => ["walk", crossWay(man, x, z), 0.85, yaw]; // prettier-ignore
  if (!what) return void (man.path = null);
  personLook(man, null);
  if (what === "sit" || what === "sleep") {
    const here = man.sitting && man.seat === FALL_SEAT, tail = what === "sleep" ? [["look", null], ["wait", 3], ["set", "dropWant", 0.62], ["set", "shut", true]] : [["look", [6, 1.4, 1]]]; // prettier-ignore
    return actorRun("man", [...(here ? [] : crossSeatSteps(man, FALL_SEAT)), ...tail]);
  }
  if (what === "table") {
    const T = CROSS_TABLE, s = CROSS_SEATS.man; // prettier-ignore
    return actorRun("man", [...crossSeatSteps(man, s), ["look", [-2.35, 1.5, -6]], ["touch", 0, [-2.2, T.y + 0.012, -1.68], [0, -1, 0], 0.9], ["wait", 9], ["look", "you"], ["wait", 2.4], ["look", [-2.3, 1.45, -6]]]);
  }
  if (what === "look") return actorRun("man", [...up, go(0.42, -0.98, -1.25), ["look", [2, 1.5, -8]], ["touch", 1, [0.47, 1.42, -1.55], [0, 0, -1], 1], ["wait", 14], ["rest", 1], ["look", [7, 1.5, -2]]]); // prettier-ignore
  // mend: at the bench, by the small lamp: he has a coupler apart, turns it, tries it, lays it down
  const y = 0.765, a = [-2.06, y, 1.66], b = [-1.82, y, 1.68], dn = [0, -1, 0]; // prettier-ignore
  actorRun("man", [...up, go(-1.95, 1.06, Math.PI / 2), ["set", "leanWant", 0.24], ["look", [-1.95, 0.76, 1.75]], ["touch", 1, a, dn, 0.8], ["touch", 0, b, dn, 0.8], ["call", () => crossMends()]]);
}
function crossMends() {
  const y = 0.78, at = (x, h, z) => [x, y + h, z], man = crossMan(), dn = [0, -1, 0], side = [-1, 0, 0]; // prettier-ignore
  if (!man || !["mend", "bench"].includes(CROSS.doing)) return;
  actorRun("man", [
    ["hold", 0, [0.08, -0.02, 0.4], [0, 0.1, 1], [-0.9, 0.3, 0], 0.7, 0.6], ["hold", 1, [-0.06, 0.02, 0.38], [0.3, -0.2, 1], [0.8, -0.3, 0], 0.6, 0.55],
    ["sfx", "switch", 0.12], ["hold", 1, [-0.03, 0.06, 0.4], [0.3, -0.4, 1], [0.8, -0.3, 0], 0.4, 0.6], ["hold", 1, [-0.06, 0.01, 0.38], [0.3, -0.1, 1], [0.8, -0.3, 0], 0.5, 0.55], ["sfx", "rattle", 0.08], ["wait", 0.6],
    ["touch", 1, at(-2.12, 0, 1.72), dn, 0.7], ["wait", 0.7], ["touch", 0, at(-1.78, 0, 1.68), dn, 0.7], ["look", [-1.55, 0.8, 1.8]], ["wait", 1.6], ["look", [-1.95, 0.76, 1.72]], ["wait", 0.5],
  ], true); // prettier-ignore
}

// ---------- her light, the cold, the fleet ----------
const crossWatchLight = w => [1, 1, 0.62, 0.34, 0.5][w] ?? 1;
const crossLight = (k, secs = 1.5) => ((CROSS.lightTo = k), (CROSS.lightV = 1 / Math.max(0.02, secs)));
// Each patch of floor keeps only its eight strongest lamps, and by the table there are more than that: so the lamp on the table is one and
// the same as the one that hangs over it in the jobs of nights.js (PLACE.night.table: only how bright it is asked to be), and slides between the two
const CROSS_STUB = { at: [-2.66, 0, -1.82], reach: 2.3, power: 2.8, dir: [0.45, 0.12, 0.88], c: [1, 0.7, 0.4] };
function crossTable(l) {
  const n = PLACE.night && PLACE.night.table, own = CROSS_STUB; // prettier-ignore
  if (!n) return;
  if (!l.two) l.two = [{ ...own, at: [...l.at], burn: [...l.burn] }, { ...n, burn: lampBurn({ c: n.c, room: l.room }) }];
  const [a, b] = l.two, k = clamp(n.on * 1.6, 0, 1), up = l.on * a.power * (1 - k) + n.on * b.power; // prettier-ignore
  for (let i = 0; i < 3; i++) ((l.at[i] = lerp(a.at[i], b.at[i], k)), (l.dir[i] = lerp(a.dir[i], b.dir[i], k)), (l.burn[i] = lerp(a.burn[i], b.burn[i], k)));
  l.reach = lerp(a.reach, b.reach, k);
  l.power = 2.8;
  l.on = up / 2.8;
}
function crossLamps(dt) {
  const C = CROSS, K = PLACE.kit, X = PLACE.crossed, slow = SET.steady ? 0.5 : 1; // prettier-ignore
  C.light += clamp(C.lightTo - C.light, -dt * C.lightV, dt * C.lightV * slow);
  C.wk += clamp(crossWatchLight(C.watch) - C.wk, -dt / 7, dt / 7);
  C.cold += clamp((fact("cross.heat") === "off" ? 1 : 0) - C.cold, -dt / 12, dt / 12);
  C.lamps ||= null;
  if (!C.lamps || C.lampsOf !== PLACE) {
    C.lampsOf = PLACE;
    C.lamps = [];
    for (const r of [K.hold, K.helm]) for (const l of r.lamps) if (![K.sun, K.red, K.burst, K.desk, X.slot].includes(l) && !l.mine && l !== K.lock.warn && l !== K.lock.lamp) C.lamps.push({ l, p: l.power, x: l.at[0], over: l.at[1] > 2 && r === K.hold, wall: l.at[1] > 1.4 && l.at[1] < 2.1 && r === K.hold }); // prettier-ignore
  }
  const deep = clamp((1 - C.wk) / 0.66, 0, 1); // (0 in the first watch, 1 in the third)
  for (const q of C.lamps) {
    const k = C.light * (q.over ? lerp(1, 0.07, deep) : q.wall ? lerp(1, 0.75, deep) : lerp(1, 0.85, deep)) * (q.l.at[0] < -5.9 && q.x === -6 ? lerp(1, 0.2, C.cold) : 1);
    if (q.l.fail === "dip" || q.over || q.l.face) q.l.on = Math.min(1, k);
    else q.l.power = q.p * k;
  }
  K.lock.lamp.on = C.light * lerp(1, 0.35, deep);
  X.slot.on = lerp(0.35, 1, deep) * C.fleet * (1 - 0.97 * (WATCH.shut || 0));
  X.table.on = C.light * lerp(0.35, 1, deep);
  crossTable(X.table);
  X.cover.hidden = C.cold < 0.5 && !(typeof WATCH === "object" && WATCH.dead);
  for (let g = 0; g < X.frost.length; g++) X.frost[g].hidden = C.cold < 0.15 + (g % 3) * 0.28;
  if (C.dim !== C.dimTo) C.dim += clamp(C.dimTo - C.dim, -dt * 0.9, dt * 0.9);
}
// everything outside that is not a ship of the fleet: behind you it falls away, ahead the wrecks of the lane come nearer
function crossScenery(dt) {
  const C = CROSS, X = PLACE.crossX; // prettier-ignore
  if (!X) return;
  if (fact("cross.talked") && C.watch < 4) C.back = Math.min(20000, C.back + dt * 55);
  const want = C.watch > 3 ? 0 : C.watch === 3 ? 2600 : 6000;
  if (C.watch > 3) C.near = Math.max(0, C.near - dt * clamp(C.near * 0.55, 6, 330));
  else if (fact("cross.talked")) C.near += clamp(want - C.near, -dt * 24, dt * 420);
  C.fleet += clamp((C.watch > 3 ? 0.35 : 1) - C.fleet, -dt * 0.1, dt * 0.1);
  for (const { t, x } of X.lane) if (Math.abs(x) < 7000) ((t.mat[12] = x + (x > -500 ? C.near : -C.back)), x < -500 && C.back > 8500 && (t.hidden = true)); // prettier-ignore
  for (const { l, x } of X.lights) if (!l.bay && !l.warn) l.at[0] = x + (x > -500 ? C.near : -C.back);
  const L = 5800;
  for (const h of X.hulls) {
    const x = ((((h.x - C.gone * 0.8) % L) + L) % L) - L / 2;
    h.t.hidden = !fact("cross.talked") || C.watch > 3;
    spacePose(h.t.mat, SPACE.ship.at[0] + x, h.y, h.z, h.yaw, 0, h.roll);
  }
}
function crossDraw(time) {
  const C = CROSS, L = CROSS_LIGHTS, d = L.d; // prettier-ignore
  if (!d || PLACE.id !== "lane") return;
  if (C.fleet > 0.02 && C.on) {
    const x0 = SPACE.ship.at[0], w = L.long; // prettier-ignore
    for (let o = 0; o < d.length; o += 7) {
      const x = ((((d[o] - C.gone) % w) + w) % w) - w / 2, k = Math.min(1, (w / 2 - Math.abs(x)) / 900) * C.fleet * (d[o + 6] > 0.94 ? 0.6 + 0.4 * Math.sin(time * 2 + d[o + 6] * 900) : 1); // prettier-ignore
      spaceSprite(0, x0 + x, d[o + 1], d[o + 2], x0 + x, d[o + 1], d[o + 2], 6.5, d[o + 3] * 2.1, d[o + 4] * 2.1, d[o + 5] * 2.1, k);
    }
  }
  if (C.job && C.job.def.draw) callSafe("cross draw", C.job.def.draw, time, C.job);
  if (C.marks > 0 && HELM.away) {
    // three red corners far ahead, where the wrecks are
    const at = SPACE.ship.at;
    for (let i = 0; i < 3; i++) if (C.marks > 1.2 * i && Math.floor(time * 3 + i) % 3) { const x = at[0] + 520 + i * 60 - C.marks * 7, y = at[1] + 46 - i * 26, z = at[2] - 90 + i * 105; spaceSprite(5, x, y, z, x, y, z, 17, 1.6, 0.35, 0.2, 0.9); } // prettier-ignore
  }
}
// your breath and his, when it is cold
function crossBreath(dt) {
  const C = CROSS, X = PLACE.crossed, man = crossMan(); // prettier-ignore
  C.puff += dt / 3.4;
  if (C.puff > 1) ((C.puff = 0), (X.from = null));
  if (!X.from) { const e = USE_CAM.eye, c = Math.cos(BODY.yaw), s = Math.sin(BODY.yaw), h = man && man.head ? man.head() : null; X.from = { you: [e[0] + c * 0.32, e[1] - 0.13, e[2] + s * 0.32, c, s], man: h ? [h[0] + Math.cos(man.yaw) * 0.16, h[1] - 0.06, h[2] + Math.sin(man.yaw) * 0.16, Math.cos(man.yaw), Math.sin(man.yaw)] : null }; } // prettier-ignore
  for (const m of X.puffs) {
    const P = X.from[m.who], t = clamp((C.puff + (m.who === "man" ? 0.45 : 0)) % 1, 0, 1), k = hash(m.i * 3.1), q = hash(m.i * 7.7) - 0.5, w = hash(m.i * 1.9) - 0.5; // prettier-ignore
    m.hidden = C.cold < 0.4 || !P || C.eye || t < k * 0.2 || t > 0.4 + k * 0.4;
    if (m.hidden) continue;
    const f = (0.08 + 0.26 * k) * Math.sqrt(t), s = 0.05 + t * 0.2; // prettier-ignore
    m.at[0] = m.mat[12] = P[0] + P[3] * f - P[4] * q * s;
    m.at[1] = m.mat[13] = P[1] + w * s + t * 0.05;
    m.at[2] = m.mat[14] = P[2] + P[4] * f + P[3] * q * s;
    m.room = m.at[0] > -0.1 ? HELM.kit.helm : HELM.kit.hold;
  }
}

// ---------- going on: the bunk, the table ----------
// you lie down, on your side of the bunk, and look down the length of her: him at the little table, the slot over it, the fleet. E: you shut your eyes. Any step: you get up
const CROSS_BED = { at: [-5.66, 0.72, -1.56], out: [-4.42, -0.62], yaw: 0.12, down: 2.6 };
function crossSleep() {
  const C = CROSS, B = CROSS_BED, e = bodyCam(1).eye, y = BODY.yaw, lie = y + spTurn(B.yaw - y), legs = (t, ...v) => [t, ...v]; // prettier-ignore
  if (C.lying || BODY.pose) return;
  C.lying = { t: 0, woke: 0, k: 0, act: null };
  sfx("cloth", null, 0.8);
  bodyPose([[0, e[0], e[1], e[2], y, BODY.pitch, 0], [0.9, -4.62, 1.2, -1.02, lie, -0.35, 0], [1.7, -5.2, 0.95, -1.45, lie, -0.1, 0.05], [B.down, ...B.at, lie, 0.1, 0.04], [1e6, ...B.at, lie, 0.1, 0.04]], null); // prettier-ignore
  BODY.pose.legs = [legs(0, e[0], 0.93, e[2], e[0], SELF.ankle, e[2], 0), legs(0.9, -4.7, 0.62, -1.3, -4.45, SELF.ankle, -0.85, 0), legs(1.7, -4.95, 0.56, -1.5, -4.5, 0.4, -1.3, 0.5), legs(B.down, -5.0, 0.55, -1.56, -4.25, 0.55, -1.56, 1), legs(1e6, -5.0, 0.55, -1.56, -4.25, 0.55, -1.56, 1)]; // prettier-ignore
  BODY.pose.up = crossGetUp;
}
function crossGetUp() {
  const C = CROSS, L = C.lying, B = CROSS_BED, S = PLACE.crossSlept, y = BODY.yaw; // prettier-ignore
  if (!L || C.sleeping || L.t < B.down || !BODY.pose) return;
  crossLids(0);
  if (L.act && STAGE.act === L.act) stageActStop();
  C.lying = null;
  if (S && !S.over.hidden) ((S.over.hidden = true), (S.back.hidden = false));
  sfx("cloth", null, 0.7);
  bodyPose([[0, ...B.at, y, BODY.pitch, 0.04], [0.8, -5.2, 0.98, -1.42, y, -0.05, 0], [1.5, -4.72, 1.25, -1.0, y, -0.15, 0], [2.2, B.out[0], WALK.eye - WALK.bob * 2, B.out[1], y, -0.03, 0]], () => saveNow()); // prettier-ignore
  BODY.pose.legs = [[0, -5.0, 0.55, -1.56, -4.25, 0.55, -1.56, 1], [0.8, -4.8, 0.58, -1.4, -4.4, 0.3, -1.0, 0.3], [1.5, -4.6, 0.7, -1.05, -4.4, SELF.ankle, -0.8, 0], [2.2, -4.45, 0.93, -0.66, -4.45, SELF.ankle, -0.64, 0]]; // prettier-ignore
}
// your eyelids: 0 open, 1 shut
const crossLids = k => { CROSS.lying && (CROSS.lying.k = k); CROSS.dim = CROSS.dimTo = 1 - 0.94 * smooth(clamp(k, 0, 1)); }; // prettier-ignore
CROSS_TICKS.push(dt => {
  const C = CROSS, L = C.lying; // prettier-ignore
  if (!L) return;
  if (!BODY.pose) return void ((C.lying = null), (C.sleeping = false));
  L.t += dt;
  if (C.sleeping || L.t < CROSS_BED.down) return;
  const rest = !C.job && C.watch < 4 && !TALK.on && !!fact("cross.talked"); // (something is going on: nobody sleeps through it)
  if (!rest) {
    if (L.act) ((STAGE.act === L.act && stageActStop()), (L.act = null), crossLids(0));
    return;
  }
  L.act ||= stageAct({ say: "Shut your eyes", secs: 1.3, tick: (k, on) => ((L.own = on), (on || k > 0) && crossLids(k)), done: k => k && crossDream() });
  // (you only lie there: they fall shut by themselves, in a while)
  if (!L.own && L.t - L.woke > 15) { L.k += dt / 5; crossLids(L.k); if (L.k >= 1) crossDream(); } // prettier-ignore
});
// you sleep: a few dark seconds with her noises in them, and you wake to the next thing, and to something that wasn't there before
function crossDream() {
  const C = CROSS, L = C.lying, man = crossMan(); // prettier-ignore
  if (!L || C.sleeping) return;
  if (L.act && STAGE.act === L.act) stageActStop();
  L.act = null;
  C.sleeping = true;
  stageFade(0, 0.35);
  sfx("adbreath", null, 0.35);
  worldAfter(0.9, () => sfx("cloth", [-3.4, 1, -0.8], 0.5));
  worldAfter(1.5, () => {
    const n = (fact("cross.slept") || 0) + 1, S = PLACE.crossSlept; // prettier-ignore
    if (C.lying !== L) return void ((C.sleeping = false), stageFade(1, 0.6));
    factSet("cross.slept", n);
    if (man) { delete SCENES.actors.man; man.dropWant = man.leanWant = man.crouchWant = 0; man.shut = false; personSeated(man, CROSS_SEATS.man); personPose(man, 1 / 60); personLook(man, [-2.35, 1.45, -6]); C.doing = "table"; C.doT = 14; if (n > 2) ((man.dropWant = 0.5), (man.shut = true)); } // prettier-ignore
    S.over.hidden = false;
    S.back.hidden = true;
    if (n > 1) S.cup.hidden = false;
    C.gone += 5200;
    const next = crossNext();
    if (next) crossBegin(next);
    else crossTurn();
    if (C.watch === 3) C.near = Math.min(C.near, 4200);
    C.wk = crossWatchLight(C.watch);
  });
  worldAfter(2.9, () => {
    C.sleeping = false;
    if (C.lying === L) ((L.woke = L.t), (L.k = 0), crossLids(0));
    stageFade(1, 1.6);
  });
}
// sit down at the little table, and up again
function crossSit() {
  const s = CROSS_SEATS.you, e = bodyCam(1).eye, turn = BODY.yaw + spTurn(s.yaw - BODY.yaw), k = [Math.cos(s.yaw), Math.sin(s.yaw)], out = [s.x - 0.05, s.z + 0.62], leg = (t, a, h, b) => [t, a[0], h, a[1], b[0], SELF.ankle, b[1], 0], back = [s.x - k[0] * 0.1, s.z - k[1] * 0.1], foot = [s.x + k[0] * 0.32, s.z + k[1] * 0.32]; // prettier-ignore
  if (BODY.pose) return;
  bodyPose([[0, e[0], e[1], e[2], BODY.yaw, BODY.pitch, 0], [0.9, s.x, 1.55, s.z + 0.3, turn, -0.25, 0], [1.8, s.x, 1.25, s.z, turn, -0.2, 0], [2.3, s.x, 1.22, s.z - 0.03, turn, 0.02, 0], [1e6, s.x, 1.22, s.z - 0.03, turn, 0.02, 0]], null); // prettier-ignore
  BODY.pose.legs = [leg(0, [e[0], e[2]], 0.93, [e[0], e[2]]), leg(0.9, out, 0.9, foot), leg(1.8, back, 0.56, foot), leg(2.3, back, 0.53, foot), leg(1e6, back, 0.53, foot)];
  BODY.pose.up = crossSitUp;
  CROSS.sat = out;
  sfx("cloth", null, 0.6);
}
function crossSitUp(then) {
  const out = CROSS.sat, y = BODY.yaw; // prettier-ignore
  if (!out || !BODY.pose) return;
  CROSS.sat = null;
  const e = bodyCam(1).eye;
  sfx("cloth", null, 0.6);
  bodyPose([[0, e[0], e[1], e[2], y, BODY.pitch, 0], [0.7, e[0], 1.42, e[2] + 0.2, y, -0.2, 0], [1.4, out[0], WALK.eye - WALK.bob * 2, out[1], y, -0.05, 0]], () => (saveNow(), typeof then === "function" && then())); // prettier-ignore
  BODY.pose.legs = [[0, e[0], 0.53, e[2] + 0.1, e[0], SELF.ankle, e[2] - 0.3, 0], [0.7, e[0], 0.75, e[2] + 0.22, e[0], SELF.ankle, e[2] - 0.1, 0], [1.4, out[0], 0.93, out[1], out[0], SELF.ankle, out[1], 0]]; // prettier-ignore
}
// what he says when you speak to him, by the watch. Each once, then he shakes his head at you
const CROSS_WORDS = {
  1: ["My mother sewed for the hull crews. This patch is hers. I never learned to do it as small.", "You sleep in that? I've seen drawers with more room in them.", "I counted lamps once, as a boy. Somebody told me how many there were. I stopped the same day.", "She pulls to the left. Did you know she pulls to the left?"],
  2: ["Every lamp out there is a door somebody shut behind them.", "They told me there'd be nights when I'd miss my desk. I miss the chair.", "Eat something. You look like a man who's been told to.", "Do you ever wave? I waved just now. Nobody can see it. I waved all the same."],
  3: ["If I talk in my sleep, don't answer.", "It's the third watch when people tell the truth. That's why I sleep through it.", "Ask me tomorrow.", "Not long now. I can't tell you how I know. You get a feeling for the ends of things."],
}; // prettier-ignore
const CROSS_COLD = ["I can't feel the ends of my fingers. It makes it hard to be clever.", "My breath's got here before me."];
function crossTalk() {
  const C = CROSS, man = crossMan(), n = (C.said ||= {})[C.watch] || 0, W = [...(C.cold > 0.5 ? CROSS_COLD : []), ...CROSS_WORDS[Math.min(3, C.watch)]]; // prettier-ignore
  C.said[C.watch] = n + 1;
  man.look_ = "you";
  worldAfter(4, () => man.look_ === "you" && personLook(man, null));
  if (n >= W.length) return void ((man.nod = 1), say(man, "Mm.", 1));
  say(man, W[n].replace("a man who's", fact("you.they") === "she" ? "a woman who's" : fact("you.they") === "he" ? "a man who's" : "somebody who's"), 2.6);
}
function crossUses() {
  if (PLACE.crossUses) return;
  PLACE.crossUses = true;
  const C = CROSS, quiet = () => crossHere() && !C.job && !!fact("cross.talked") && C.watch < 4 && !BODY.pose && !TALK.on; // prettier-ignore
  PLACE.uses.push(
    { at: [-5.1, 0.6, -1.5], near: 2.0, off: () => !quiet(), say: () => "Lie down", go: () => crossSleep() },
    { at: [-4.98, 0.09, -0.98], near: 1.9, off: () => !crossHere() || !PLACE.crossSlept || PLACE.crossSlept.cup.hidden || !!BODY.pose, say: () => "Drink", touch: { at: [-4.98, 0.09, -0.98], n: [0, 1, 0], form: "take", hold: 0.4 }, go: () => ((PLACE.crossSlept.cup.hidden = true), sfx("nightsip", null, 0.9), hudTell("Water. He put it there while you slept.", 3)) }, // prettier-ignore
    { at: [-2.72, 0.5, -1.12], near: 1.8, off: () => !quiet() || (crossMan() && crossMan().seat === CROSS_SEATS.you), say: () => "Sit down at the table", go: () => crossSit() },
    { at: () => { const m = crossMan(); return m ? [m.pos[0], m.neck.p[1], m.pos[2]] : [0, -9, 0]; }, near: 1.8, off: () => !quiet() || C.doing === "sleep" || !crossMan() || CROSS_JOBS.some(j => j.talk), say: () => "Talk", go: crossTalk }, // prettier-ignore
  );
  for (const def of CROSS_JOBS) for (const u of (typeof def.uses === "function" ? def.uses() : def.uses) || []) PLACE.uses.push({ ...u, off: () => !crossHere() || !C.job || C.job.id !== def.id || HELM.on || (u.off && u.off(C.job)), say: () => (C.job && C.job.id === def.id ? u.say(C.job) || "" : ""), go: () => C.job && u.go(C.job), ...(u.say2 ? { say2: () => (C.job && C.job.id === def.id ? u.say2(C.job) || "" : ""), go2: () => C.job && u.go2(C.job) } : {}) }); // prettier-ignore
}

// ---------- the marks are on the glass ----------
function crossMarksBegin(man) {
  const C = CROSS;
  C.marks = 0.01;
  C.stood = 0;
  crossLight(1, 0.4);
  if (typeof score === "function") score("hunt", 3);
  sfx("shipalarm", null, 0.8);
  if (man) (crossManDo("sit"), (C.doT = 999), say(man, HELM.on ? "There. On the glass. Tell me those are buoys." : "Get up here. Now. There's something on the glass.", 3));
  saveNow();
}
function crossMarks(dt, man) {
  const C = CROSS, H = HELM; // prettier-ignore
  if (!C.marks) crossMarksBegin(man);
  const was = C.marks;
  C.marks += dt;
  if (Math.floor(C.marks / 2.6) !== Math.floor(was / 2.6)) sfx("shipalarm", null, 0.35);
  // you let her be: they don't wait for you
  if (!H.on) {
    C.stood += dt;
    if (C.stood > 26 && !C.told.hit) ((C.told.hit = true), stageShake(0.9, 1), sfx("hullhit", null, 1), factSet("cross.hole", true), man && say(man, "That was us! Take the helm!", 2.4));
    crossFetch(man);
    return false;
  }
  if (H.k < 1 || C.near > 0.5 || (man && !(man.sitting && man.sit > 0.95) && C.marks < 30)) return false;
  // there: what your three watches left you goes into the fight
  Object.assign(C, { on: false, over: true, eye: null, dim: 1, dimTo: 1, light: 1, lightTo: 1 });
  crossFight();
  return true;
}
// you still don't come: he fetches you by the sleeve, all the way to the seat
function crossFetch(man) {
  const C = CROSS, T = C.told; // prettier-ignore
  if (!man || C.stood < 38) return;
  if (!T.fetch) {
    T.fetch = C.stood;
    say(man, "I can't fly this! You can! Come on!", 2.4);
    crossManDo(null);
    man.sitting && personStand(man);
    if (BODY.x < 0) actorRun("man", [["when", () => man.sit <= 0.02], ["walk", crossWay(man, Math.max(-4.2, BODY.x + 0.7), clamp(BODY.z, -0.6, 0.6)), 1.6]]);
  }
  const near = len2(man.pos[0] - BODY.x, man.pos[2] - BODY.z) < 1.3; // prettier-ignore
  if (!T.pull && (near || C.stood > T.fetch + 8)) {
    if (C.lying) return void (C.lying.t = Math.max(C.lying.t, 9), C.sleeping || crossGetUp());
    if (BODY.pose) return void (C.sat && crossSitUp());
    T.pull = C.stood;
    crossManDo("sit");
    sfx("cloth", null, 1);
    stageGrip({ why: "he has you by the sleeve", slow: 0.6, most: 9, to: () => { const to = BODY.x < -0.35 ? [0, 0] : [0.6, 0.75], x = to[0] - BODY.x, z = to[1] - BODY.z, l = len2(x, z) || 1; return [(x / l) * 1.3, (z / l) * 1.3]; } }); // prettier-ignore
  }
  if (T.pull && (BODY.x > 0.25 || C.stood > T.pull + 8)) (stageGrip(null), (T.fetch = T.pull = 0), (C.stood = 0), helmSit());
}
// how the ambush is: one ship lighter or heavier; the forward guns dark; a hole in her already
const CROSS_WAVES = SPFIGHTS.first.map(w => ({ ...w, kinds: [...w.kinds] }));
function crossFight() {
  const C = CROSS, W = CROSS_WAVES.map(w => ({ ...w, kinds: [...w.kinds] })), l = fact("cross.lighter"); // prettier-ignore
  if (l === true) Object.assign(W[1], { kinds: ["hook"], say: "One more. There should be two. Somebody stayed at home." });
  if (l === false) Object.assign(W[1], { kinds: ["hook", "kite", "scout"], say: "Three! They knew we were coming." });
  SPFIGHTS.first = W;
  C.dark = fact("cross.guns") === "dark" ? 24 : 0;
  C.wave = null;
  if (typeof score === "function") score("fight", 2);
  // (once spFightStart has set her whole)
  worldAfter(0.05, () => { if (fact("cross.hole")) ((HELM.plates = Math.min(HELM.plates, FLY.plates - 1)), helmBreak(FLY.plates - HELM.plates)); }); // prettier-ignore
}
// in the fight: the guns that were dark come back, and the frost goes off the glass
function crossFightTick(dt) {
  const C = CROSS, H = HELM, X = PLACE.crossed, man = crossMan(); // prettier-ignore
  if (H.raid !== "first" || !X) return;
  X.slot.on = 0.35;
  if (C.cold > 0) {
    C.cold = Math.max(0, C.cold - dt / 45);
    for (let g = 0; g < X.frost.length; g++) X.frost[g].hidden = C.cold < 0.15 + (g % 3) * 0.28;
  }
  if (C.dark <= 0) return;
  const was = C.dark, at = t => was > t && was - dt <= t; // prettier-ignore
  C.dark -= dt;
  if (at(23)) hudTell("The forward guns are dark. Stay alive.", 4);
  if (at(17) && man) say(man, "I took them down, I'll get them back. Fly!", 2.4);
  if (at(8) && man) say(man, "Almost. Don't let it settle on us!", 2.2);
  if (C.dark <= 0) (sfx("hum", null, 0.9), sfx("shieldup", null, 0.7), (H.lit = 0.5), hudTell("Guns.", 2), man && say(man, "There! They're yours!", 2));
}
{
  // (js/10-main.js comes later than this file)
  addEventListener("DOMContentLoaded", () => {
    const press = pressUse;
    pressUse = second => {
      if (CROSS.on && CROSS.lying && BODY.pose && !HUD.menu && !TALK.on) return;
      press(second);
    };
  });
  const guns = helmGuns, rise = helmRise, ship = PLACES.lane, step = bodyStep, cam = bodyCam, self = selfPlace; // prettier-ignore
  helmGuns = dt => {
    if (CROSS.dark > 0 && PLACE.id === "lane") {
      if ((HELM.trig || HELM.heavy) && !(CROSS.dry > time)) (sfx("dry", null, 0.5), (CROSS.dry = time + 0.6));
      HELM.trig = HELM.heavy = false;
    }
    guns(dt);
  };
  // (while she glides you may get up at any time)
  helmRise = () => {
    if (!crossHere() || !HELM.on || HELM.k < 1) return rise();
    HELM.away.t = 0;
    SPACE.ship.yaw = HELM.aim[0] = clamp(HELM.aim[0], -0.3, 0.3);
    rise();
  };
  bodyStep = dt => {
    const C = CROSS, b = BODY; // prettier-ignore
    if (!C.on || !C.eye || b.pose || HELM.on) return step(dt);
    // in the wall: only your head moves
    b.yaw = C.yaw0 + clamp(spTurn(b.yaw - C.yaw0), -C.turn, C.turn);
    b.pitch = clamp(b.pitch, -0.6, 0.6);
    b.x = b.old[0] = C.eye[0];
    b.z = b.old[2] = C.eye[2];
    b.y = b.old[1] = 0;
    b.vx = b.vz = b.vy = b.pace = 0;
    b.fresh = true;
  };
  bodyCam = t => {
    const c = cam(t), C = CROSS; // prettier-ignore
    if (!C.on || PLACE.id !== "lane") return c;
    if (C.dim < 1) c.fade = Math.min(c.fade ?? 1, C.dim);
    if (!C.eye || BODY.pose || HELM.on) return c;
    const s = spTurn(c.yaw - C.yaw0);
    c.eye[0] = C.eye[0] + Math.sin(s) * -0.09;
    c.eye[1] = C.eye[1] + Math.sin(time * 1.3) * 0.003;
    c.eye[2] = C.eye[2] + (1 - Math.cos(s)) * -0.02;
    c.roll = s * 0.05;
    return c;
  };
  selfPlace = c => {
    if (!CROSS.on || !CROSS.eye || PLACE.id !== "lane") return self(c);
    if (SELF.all) for (const m of SELF.all) m.hidden = true;
  };
}

// ---------- tests ----------
// the crossing at job `id` just as it begins, or "marks", or a watch (1, 2, 3); the story runs
function crossTry(id) {
  const def = crossJobOf(id), w = def ? def.watch : id === "marks" ? 4 : +id || 1; // prettier-ignore
  if (TALK.on) ((TALK.done = null), talkShut());
  HUD.end = false;
  Object.assign(QUEST, { on: true, dressed: true, beats: [], seated: false, busy: false });
  HANDS.wear = "day";
  factSet("story.packed", true);
  factSet("cross.watch", w);
  factSet("cross.talked", true);
  delete LEDGER.facts["cross.job." + id];
  placeStart("lane");
  if (PLACE !== SCENES.place) sceneOpen();
  questGo("cross");
  if (w < 4) bodyPlace(-1.2, -0.2, Math.PI);
  playGo();
  if (def) crossBegin(def);
}

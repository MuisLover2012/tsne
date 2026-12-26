// ===== the crossing's quiet hours: the voice in the dark, the pot, the case (Nights) =====
// Three small jobs aboard the runner, hung into the crossing with addCrossJob (js/73-crossing.js): "voice", "pot", "hums".
// Each is a row of steps: J.d.step, J.d.t (seconds in it). A step is a function (d, t, dt, once, J); nightGo(J, name) goes to the next.
// Facts written here: cross.job.voice pot hums, cross.voiceWas ("real" "bait"), cross.lighter, cross.warned, cross.salt, cross.third, cross.ikka, cross.told
const NIGHT = { J: null, props: [], items: [], linger: null, press: null, act: null, looked: -99, fly: null, L: null, making: null, draw: null, laugh: 0, who: null, bits: [], seat: false };
const NIGHT_FREE = { solid: false };
const nightMan = () => (typeof crossMan === "function" && crossMan()) || PEOPLE.find(p => p.id === "man");
const nightKey = (k = "E", pad = "X", touch = "Tap") => (PLAYWITH.now === "touch" ? touch : PLAYWITH.now === "pad" ? padName(pad) : k);
const nightLight = (k, s) => typeof crossLight === "function" && crossLight(k, s);
const nightGo = (J, step) => (NIGHT.act && STAGE.act === NIGHT.act && stageActStop(), Object.assign(J.d, { step, t: 0, was: new Set() }), (NIGHT.press = NIGHT.act = null));
// something for your hands in this step (stageAct): done(1) you did it, done(0) you let it go by
const nightDo = (say, o) => (NIGHT.act = stageAct({ say, ...o }));
// your eyes are drawn there softly; your own hand on the mouse is stronger, and for a while after it nothing draws them
const nightLook = (at, secs) => time - (NIGHT.looked ?? -99) > 7 && seatLook(at, secs);
// one job's clock: runs the step it is in
function nightRun(J, steps, dt) {
  const d = J.d, f = steps[d.step]; // prettier-ignore
  NIGHT.J = J;
  if (NIGHT.making) { const r = NIGHT.making.next(); if (r.done) NIGHT.making = null; } // prettier-ignore
  if (!f) return;
  if (d.rose !== undefined) return nightAway(J, dt); // (you got up from the table in the middle of it)
  d.t += dt;
  f(d, d.t, dt, (n, g) => !d.was.has(n) && (d.was.add(n), g()), J);
}
// his place is his own again, everything of ours is gone
function nightClear(keep) {
  const N = NIGHT, drop = m => { const i = PLACE.movers.indexOf(m); if (i >= 0) PLACE.movers.splice(i, 1); }; // prettier-ignore
  if (N.act && STAGE.act === N.act) stageActStop();
  if (keep) {
    // (what stands on the table stays there until you have turned your back on it)
    N.linger = { place: PLACE, props: N.props.filter(m => !m.hidden && !/puff|drop/.test(m.name)), items: N.items.filter(it => it.show !== false && !it.by), drop };
    N.props = N.props.filter(m => !N.linger.props.includes(m));
    N.items = N.items.filter(it => !N.linger.items.includes(it));
  }
  N.props.forEach(drop);
  for (const it of N.items) (it.by && (it.by.arms[it.arm].holding = null), drop(it.m), delete SCENES.items[it.name]);
  if (N.L) for (const k in N.L) N.L[k].on = 0;
  if (N.draw && PLACE.space) PLACE.space.draw = N.draw;
  for (const p of N.guests || []) ((PLACE.movers = PLACE.movers.filter(m => m.who !== p)), PEOPLE.includes(p) && PEOPLE.splice(PEOPLE.indexOf(p), 1), delete SCENES.actors[p.id]);
  Object.assign(N, { props: [], items: [], guests: [], press: null, act: null, seat: false, fly: null, making: null, draw: null, laugh: 0, bits: [], J: null });
  for (const s of [-1, 1]) handFree(s, 0.4);
  nightLight(1, 4);
}
function nightLingerDrop() {
  const N = NIGHT, l = N.linger; // prettier-ignore
  N.linger = null;
  if (!l || l.place !== PLACE) return;
  l.props.forEach(l.drop);
  for (const it of l.items) (it.by && (it.by.arms[it.arm].holding = null), l.drop(it.m), SCENES.items[it.name] === it && delete SCENES.items[it.name]);
  if (PLACE.night) PLACE.night.table.on = 0;
}
// a thing of ours in the place; it is where its matrix says
function nightProp(name, at, fill, o = {}) {
  const m = new Mover("night " + name, PLACE.kit.hold, at);
  fill((x0, y0, z0, x1, y1, z1, c, q) => m.box(x0, y0, z0, x1, y1, z1, c, { solid: false, ...q }));
  Object.assign(m, { mat: matMove(...at), solo: true, fx: true, ...o });
  PLACE.movers.push(m);
  NIGHT.props.push(m);
  return m;
}
// lay prop m at p: its x, y, z along these three (they may be longer or shorter than one)
function nightLay(m, p, x, y, z) {
  const M = m.mat;
  for (let i = 0; i < 3; i++) ((M[i] = x[i]), (M[4 + i] = y[i]), (M[8 + i] = z[i]), (M[12 + i] = p[i]), (m.at[i] = p[i]));
}
const nightTurn = (m, p, yaw, k = 1) => nightLay(m, p, [Math.cos(yaw) * k, 0, Math.sin(yaw) * k], [0, k, 0], [-Math.sin(yaw) * k, 0, Math.cos(yaw) * k]);
function nightItem(name, kind, at, yaw = 0, o = {}) {
  const it = itemMake({ name, kind, at, yaw, ...o });
  it.m.solo = true;
  NIGHT.items.push(it);
  return it;
}
// somebody made a little at a time; then(p) when they are there
function nightGuest(d, then) {
  NIGHT.making = (function* () {
    // (their parts stay out of the place until every one is whole: half a head that is drawn once stays half a head)
    const work = personSteps({ ...d, hidden: true }), parts = [], mine = m => m.person && m.name.startsWith(d.id + ":"); // prettier-ignore
    let r;
    while (!(r = work.next()).done) {
      for (let i = PLACE.movers.length; i--; ) if (mine(PLACE.movers[i])) parts.unshift(...PLACE.movers.splice(i, 1));
      yield;
    }
    const p = r.value;
    PLACE.movers = [...PLACE.movers.filter(m => !mine(m)), ...p.movers];
    Object.assign(p, { voice: d.voice, lines: null, shut: false });
    (NIGHT.guests ||= []).push(p);
    then(p);
  })();
}
const nightSay = (p, text, secs = 2.6) => p && !p.hidden && say(p, text, secs);
// a step of a talk with its own body language: a node's `act` is a row for STEPS
const nightTalk = (who, tree, then) => talkOpen(who, { ...tree, part: id => { const n = tree.nodes[id]; if (n.act) actorRun(n.who || "man", n.act); } }, then); // prettier-ignore

// ---------- the little table under the slot. NTP(f, r, h): f from its middle toward the wall, r to the east (he sits there), h over its top ----------
const NT = { c: [-2.375, 0.74, -1.8], u: [0, -1], you: null, man: null };
const NIGHT_MINE = [0.19, -0.27]; // (what is before you is given from here: NTY)
// you both sit on this side of it, turned toward each other
function nightTable() {
  NT.you = { ...CROSS_SEATS.you, yaw: -0.95 };
  NT.man = { ...CROSS_SEATS.man, yaw: -2.68 };
}
const NTP = (f, r, h = 0) => [NT.c[0] + NT.u[0] * f - NT.u[1] * r, NT.c[1] + h, NT.c[2] + NT.u[1] * f + NT.u[0] * r];
const NTY = (f, r, h = 0) => NTP(f + NIGHT_MINE[0], r + NIGHT_MINE[1], h);
const nightU = () => [NT.u[0], 0, NT.u[1]], nightR = () => [-NT.u[1], 0, NT.u[0]]; // prettier-ignore
const nightYaw = () => Math.atan2(NT.u[1], NT.u[0]);

// ---------- sounds ----------
Object.assign(SFX, {
  nightstatic: k => (k.nz(1.5, 1500, 700, 0.14, "bandpass", 0.7, 0, 0.2), k.nz(0.5, 2300, 900, 0.1, "bandpass", 2, 0.5, 0.1), k.tone("sine", 610, 590, 0.9, 0.012, 0.2, 0.2)),
  nightcough: k => { for (const [t, v] of [[0, 1], [0.34, 0.7]]) (k.nz(0.13, 520, 260, 0.34 * v, "bandpass", 1.4, t, 0.01), k.tone("sawtooth", 150, 96, 0.1, 0.07 * v, t, 0.01, 700)); },
  nightchop: k => (k.tone("sine", 190, 95, 0.07, 0.4), k.nz(0.03, 1700, 600, 0.3, "bandpass", 1.6), k.nz(0.05, 700, 300, 0.14, "lowpass", 0.8, 0.02)),
  nightplop: k => (k.tone("sine", 300 + Math.random() * 220, 90, 0.11, 0.22), k.nz(0.09, 900, 400, 0.1, "bandpass", 1.2, 0.01)),
  nightstir: k => k.nz(0.42, 420, 640, 0.07, "bandpass", 1.3, 0, 0.16),
  nightboil: k => { for (let i = 0; i < 5; i++) k.tone("sine", 160 + Math.random() * 190, 70, 0.07, 0.07, i * 0.13 + Math.random() * 0.08); },
  nighthiss: k => k.nz(1.2, 2600, 1400, 0.16, "bandpass", 0.7, 0, 0.1),
  nightsalt: k => { for (let i = 0; i < 9; i++) k.nz(0.02, 3000, 2200, 0.05, "bandpass", 2, i * 0.05 + Math.random() * 0.04); },
  nightsip: k => (k.nz(0.28, 700, 1500, 0.1, "bandpass", 2.4, 0, 0.12), k.tone("sine", 150, 95, 0.09, 0.1, 0.36)),
  nightpry: k => (k.tone("sawtooth", 260, 420, 0.24, 0.06, 0, 0.05, 1200), k.tone("triangle", 780, 640, 0.09, 0.12, 0.2), k.nz(0.05, 1800, 900, 0.2, "bandpass", 2, 0.2)),
  nightlaugh: k => { let t = 0; for (let i = 0; i < 8; i++) { const v = Math.sin(((i + 1) / 9) * 3.14), f = 150 - i * 4; k.tone("sawtooth", f * 1.16, f * 0.9, 0.12, 0.13 * v, t, 0.02, 760); k.nz(0.1, 700, 520, 0.12 * v, "bandpass", 1.1, t, 0.02); t += 0.17 + i * 0.012; } k.nz(0.5, 500, 900, 0.07, "bandpass", 0.9, t + 0.1, 0.2); },
  nighttick: k => (k.nz(0.012, 2600, 1500, 0.2, "bandpass", 3), k.tone("triangle", 940, 900, 0.03, 0.06)),
  nighttone: k => (k.tone("sine", 73, 73.6, 5.5, 0.32, 0, 1.6), k.tone("sine", 110, 109.3, 5.2, 0.14, 0.3, 1.8), k.tone("triangle", 219.5, 220.4, 4.6, 0.035, 0.8, 1.8, 700)),
  nightopen: k => (k.tone("sine", 55, 110, 3.4, 0.5, 0, 0.8), k.tone("sine", 165, 330, 3, 0.12, 0.2, 1), k.nz(2.6, 500, 1500, 0.07, "bandpass", 0.8, 0.2, 1)),
  nightline: k => (k.nz(0.5, 1200, 500, 0.3, "bandpass", 1.2), k.tone("triangle", 330, 180, 0.5, 0.12, 0, 0.01), k.tone("sine", 95, 50, 0.2, 0.4)),
}); // prettier-ignore
VOICES.nightcase = { f: 71, tract: 0.84, breath: 0.55, rate: 0.72, sing: 0.3, lift: 0.02, lp: 1300, gravel: 0, amp: 2.2, own: true };

// ---------- lamps of ours: they are built with the ship, dark until needed (a lamp cannot come later) ----------
const WINCH = { at: [1.15, 0.72, 1.17], arm: 0.15, cut: [0.34, 1.22, 1.5], a: 0 };
// a round drum along z, r thick
const nightTube = (b, r, z0, z1, c) => { for (let i = 0; i < 8; i++) b(-r * 0.42, r * 0.9, z0, r * 0.42, r, z1, c, { wear: 1, solid: false, turn: [0, 0, (i / 8) * 6.2832], pivot: [0, 0, 0] }); }; // prettier-ignore
addCrossBuild((P, h, helm, part) => {
  const b = { bare: true, on: 0, shadow: false, mine: true };
  P.night = {
    // (these two have no lamp of their own, there are too many round the table: the first is the lamp on it, moved up on its hook, see crossTable in
    // 73-crossing.js; the second is the one behind the slit of the crawl, which nobody needs while the case is open)
    table: { on: 0, at: [NT.c[0] - 0.03, 1.1, NT.c[2] - 0.1], dir: [0, -1, 0], power: 2.3, reach: 3, c: [1, 0.6, 0.28] },
    case: { on: 0, at: [NT.c[0], 1.0, NT.c[2] + 0.02], dir: [0, -1, 0], cone: 150, power: 3, reach: 5.5, burn: [0.82, 0.92, 1], fill: 0.5 },
    pod: h.lamp(-3.3, 1.8, 2.9, { ...b, pure: true, dir: [0, -1, 0.05], cone: 175, power: 4.2, reach: 3.4, c: [1, 0.4, 0.15], fill: 0.6 }),
    bunk: h.lamp(-4.3, 1.62, -0.72, { ...b, rank: 24, power: 2.6, reach: 3.4, c: [1, 0.62, 0.32], fill: 0.5 }), // the small lamp again, hung over the bunk for her
    winch: helm.lamp(1.2, 1.5, 0.75, { ...b, rank: 24, power: 2.2, reach: 2.2, c: [1, 0.7, 0.42], fill: 0.5 }), // over the winch, while it is wanted
    beam: helm.lamp(3.6, 1.7, 0.4, { ...b, pure: true, dir: [-1, -0.12, -0.05], power: 11, reach: 9, c: [0.82, 0.93, 1], fill: 0.4 }),
  };
  // the hand winch under the south window: a drum in a cradle, its line out through the wall, a crank toward you. And a cutter in a clip, for lines
  const X = WINCH.at[0], INK = [0.13, 0.13, 0.16], AMB = [0.62, 0.42, 0.18], o = { wear: 1, solid: false }; // prettier-ignore
  helm.box(X - 0.2, 0.42, 1.34, X - 0.15, 0.88, 1.58, INK, o); helm.box(X + 0.15, 0.42, 1.34, X + 0.2, 0.88, 1.58, INK, o); helm.box(X - 0.2, 0.42, 1.34, X + 0.2, 0.5, 1.58, INK, o); // prettier-ignore
  helm.box(WINCH.cut[0] - 0.05, WINCH.cut[1] - 0.14, 1.5, WINCH.cut[0] + 0.05, WINCH.cut[1] + 0.12, 1.545, INK, o);
  P.night.drum = part("nightdrum", helm, [X, WINCH.at[1], 1.46], b => { nightTube(b, 0.115, -0.1, 0.1, [0.4, 0.3, 0.2]); nightTube(b, 0.15, -0.12, -0.1, AMB); nightTube(b, 0.15, 0.1, 0.115, AMB); b(-0.02, -0.02, -0.17, 0.02, 0.02, 0.0, [0.5, 0.5, 0.54], o); b(-0.018, -0.018, -0.185, 0.018, WINCH.arm + 0.018, -0.16, [0.5, 0.5, 0.54], o); b(-0.016, WINCH.arm - 0.016, -0.29, 0.016, WINCH.arm + 0.016, -0.18, [0.55, 0.16, 0.08], { kind: "rubber", solid: false }); }, {}); // prettier-ignore
  P.night.cutter = part("nightcutter", helm, [WINCH.cut[0], WINCH.cut[1], 1.48], b => { b(-0.012, -0.12, -0.012, 0.012, 0.02, 0.012, [0.6, 0.17, 0.08], { kind: "rubber", solid: false }); b(-0.02, 0.02, -0.006, 0.02, 0.1, 0.006, [0.66, 0.66, 0.7], o); b(-0.034, 0.075, -0.007, -0.01, 0.1, 0.007, [0.66, 0.66, 0.7], o); }, {}); // prettier-ignore
}); // prettier-ignore

// ---------- what your hands do goes through here: a press, or the turning of your head (which then stays still) ----------
addEventListener("DOMContentLoaded", () => {
  const press = pressUse, look = lookBy, world = worldTick; // prettier-ignore
  pressUse = second => {
    const N = NIGHT;
    if (N.J && !HUD.menu && !TALK.on) {
      if (N.press) return N.press(!!second);
      if (N.seat && BODY.pose) return; // (at the table your hands are at work: a step gets you up)
    }
    press(second);
  };
  lookBy = (x, y) => (Math.abs(x) + Math.abs(y) > 0.002 && (NIGHT.looked = time), look(x, y));
  // steering her to a small lamp off the lane
  const away = departFly, own = helmFly; // prettier-ignore
  departFly = q => (NIGHT.fly ? nightFly(q) : away(q));
  helmFly = q => (NIGHT.fly ? nightFly(q) : own(q));
  worldTick = dt => (world(dt), nightTick(dt));
});
// every frame: him laughing, drops and grains that fall
function nightTick(dt) {
  const N = NIGHT;
  // (a save opened in the middle of it, or you went elsewhere: nothing of it goes along)
  if (N.J && N.J.d.place && N.J.d.place !== PLACE) {
    if (N.J.d.speed0) CROSS.speed = N.J.d.speed0;
    if (TALK.on && TALK.person && (/^night/.test(TALK.person.id) || !PEOPLE.includes(TALK.person))) ((TALK.done = null), talkShut());
    for (const it of N.items) if (SCENES.items[it.name] === it) delete SCENES.items[it.name];
    for (const p of N.guests || []) delete SCENES.actors[p.id];
    return void Object.assign(N, { J: null, props: [], items: [], guests: [], press: null, act: null, linger: null, fly: null, making: null, draw: null, bits: [], seat: false });
  }
  if (N.linger) {
    const at = [NT.c[0], NT.c[1], NT.c[2]]; // prettier-ignore
    if (N.linger.place !== PLACE) N.linger = null;
    else if (!N.J && len2(BODY.x - at[0], BODY.z - at[2]) > 1.6 && !stageSeen(at, 1.1, 20)) nightLingerDrop();
    else if (PLACE.night && !N.J) PLACE.night.table.on = 0.5;
  }
  if (N.laugh > 0) {
    N.laugh -= dt;
    const p = nightMan(), k = Math.min(1, N.laugh, 1), t = time * 11; // prettier-ignore
    if (p) ((p.lean = 0.16 * k + Math.sin(t) * 0.022 * k), (p.leanWant = 0.16 * k), (p.dropWant = 0.3 * k + Math.sin(t) * 0.05 * k), N.laugh <= 0 && ((p.leanWant = 0.1), (p.dropWant = 0)));
  }
  for (let i = N.bits.length; i--; ) {
    const b = N.bits[i];
    b.v -= 5 * dt;
    b.at[1] += b.v * dt;
    if (b.at[1] < b.to) ((b.m.hidden = true), N.bits.splice(i, 1), b.end && b.end());
    else nightTurn(b.m, b.at, 0, b.k || 1);
  }
}

// ================= THE POT =================
// One root, water, a tin without a label. You cut, tip, stir, taste, salt and share it with your own hands, across a small table from him.
addThing("salttwist", { name: "Twist of salt", say: "A corner of ruled paper, folded small. He carried it eight years.", kind: "keep", worth: 0, bulk: 0, grip: ["palm"], make: m => nightTwist((...a) => m.box(...a)) }); // prettier-ignore
const nightTwist = b => (b(-0.022, 0, -0.016, 0.022, 0.014, 0.016, [0.74, 0.7, 0.6], { kind: "cloth" }), b(0.018, 0.004, -0.007, 0.044, 0.012, 0.007, [0.66, 0.62, 0.52], { kind: "cloth", turn: [0.4, 0, 0.12] }), b(-0.018, 0.0141, -0.002, 0.018, 0.0148, 0.0005, [0.46, 0.42, 0.38])); // prettier-ignore
const NIGHT_ROOT = [0.62, 0.36, 0.2], NIGHT_FLESH = [0.86, 0.68, 0.42], NIGHT_STEEL = [0.42, 0.42, 0.46], NIGHT_POT = [0.2, 0.21, 0.25]; // prettier-ignore
// a round wall of little plates: r wide, from y0 to y1, d thick
const nightRound = (b, r, y0, y1, d, c, o = {}, n = 12) => { for (let i = 0; i < n; i++) b(r - d, y0, -r * Math.tan(Math.PI / n) * 1.03, r, y1, r * Math.tan(Math.PI / n) * 1.03, c, { turn: [0, (i / n) * 6.2832, 0], pivot: [0, 0, 0], rim: 0, ...o }); }; // prettier-ignore
Object.assign(HOLDS, {
  nbowl: { at: [0, 0.062, 0.012], y: [0, 0, 1], z: [0, 1, 0], curl: 0.28, grip: "palm" },
  nspoon: { at: [0.0096, 0.1, 0.024], y: [0, 1, 0.25], z: [0, -0.25, 1], curl: 0.55, grip: "pinch" },
  ntin: { at: [0, 0.06, 0.05], y: [1, 0, 0], z: [0, 1, 0], curl: 0.6, grip: "hold" },
  ntwist: { at: [0.0032, 0.098, 0.026], y: [0, 0, -1], z: [0, 1, 0], curl: 0.55, grip: "pinch" },
});
const nightBowl = (b, full) => (disc(b, 0, 0, 0.036, 0, 0.012, [0.3, 0.38, 0.38]), nightRound(b, 0.058, 0.01, 0.03, 0.016, [0.34, 0.43, 0.42], { wear: 0.6 }), nightRound(b, 0.066, 0.028, 0.052, 0.008, [0.4, 0.5, 0.48], { wear: 0.7 }), disc(b, 0, 0, 0.056, 0.02, full ? 0.04 : 0.021, full ? [0.52, 0.3, 0.13] : [0.2, 0.25, 0.25], { wet: full ? 0.8 : 0 }), full && [[-0.02, 0.012], [0.018, -0.02], [0.01, 0.024], [-0.022, -0.018]].forEach(([x, z], i) => b(x - 0.011, 0.038, z - 0.009, x + 0.011, 0.044, z + 0.009, NIGHT_FLESH, { turn: [0, i, 0] }))); // prettier-ignore
Object.assign(ITEM_SHAPES, {
  nbowl: m => nightBowl((...a) => m.box(...a), false),
  nbowlfull: m => nightBowl((...a) => m.box(...a), true),
  nspoon: m => (m.box(-0.0035, -0.03, -0.002, 0.0035, 0.085, 0.002, NIGHT_STEEL, { wear: 0.8 }), m.box(-0.012, 0.082, -0.004, 0.012, 0.118, 0.001, NIGHT_STEEL, { wear: 0.8 })),
  ntin: m => (nightRound((...a) => m.box(...a), 0.042, -0.05, 0.05, 0.01, TINNY, { wear: 1 }), disc((...a) => m.box(...a), 0, 0, 0.038, -0.05, 0.044, [0.42, 0.42, 0.46], { wear: 1 }), nightRound((...a) => m.box(...a), 0.0435, 0.044, 0.052, 0.006, [0.6, 0.6, 0.64], { wear: 1 }), m.box(-0.0425, -0.02, -0.014, -0.0405, 0.026, 0.016, [0.6, 0.55, 0.45], { kind: "cloth" })), // (a corner of the label is left)
  ntwist: m => nightTwist((...a) => m.box(...a)),
}); // prettier-ignore
HOLDS.nbowlfull = HOLDS.nbowl;
// the small lamp on its hook
const nightLampShape = (b, arm = true) => { b(-0.004, 0.094, -0.004, 0.004, 0.2, 0.004, [0.3, 0.26, 0.22]); arm && b(-0.006, 0.196, -0.27, 0.006, 0.208, 0.006, [0.36, 0.3, 0.26], { wear: 1 }); disc(b, 0, 0, 0.04, 0, 0.018, [0.3, 0.24, 0.18], { wear: 1 }); nightRound(b, 0.028, 0.018, 0.03, 0.02, [0.62, 0.42, 0.2], { wear: 1 }, 8); disc(b, 0, 0, 0.019, 0.03, 0.082, [1, 0.66, 0.3], { glow: 0.42, lampless: true }); for (let i = 0; i < 4; i++) b(0.021, 0.03, -0.0025, 0.026, 0.086, 0.0025, [0.34, 0.28, 0.22], { turn: [0, i * 1.5708, 0], pivot: [0, 0, 0] }); disc(b, 0, 0, 0.03, 0.086, 0.094, [0.34, 0.28, 0.22], { wear: 1 }); }; // prettier-ignore
// everything on the table, made in small pieces
function* nightPotThings(d) {
  const P = (d.P = {}), Y = nightYaw(), at = NTP(0.09, 0.03, 0); // prettier-ignore
  P.ring = nightProp("ring", at, b => { nightRound(b, 0.1, 0, 0.03, 0.05, [0.17, 0.17, 0.2], { wear: 0.8 }); disc(b, 0, 0, 0.074, 0.02, 0.034, [1, 0.38, 0.1], { glow: 0.34, lampless: true }); b(-0.012, 0, 0.09, 0.012, 0.022, 0.17, [0.2, 0.2, 0.23]); b(-0.02, 0, 0.15, 0.02, 0.034, 0.21, [0.3, 0.34, 0.42]); b(-0.008, 0.034, 0.165, 0.008, 0.038, 0.18, [1, 0.62, 0.25], { glow: 0.2 }); }); // prettier-ignore
  yield;
  P.pot = nightProp("pot", [at[0], at[1] + 0.036, at[2]], b => { disc(b, 0, 0, 0.094, 0, 0.008, NIGHT_POT, { wear: 1 }); nightRound(b, 0.105, 0.004, 0.115, 0.009, NIGHT_POT, { wear: 0.8 }); nightRound(b, 0.109, 0.108, 0.116, 0.012, [0.34, 0.34, 0.38], { wear: 1 }); for (const q of [-1, 1]) (b(-0.022, 0.078, q * 0.128 - 0.008, 0.022, 0.09, q * 0.128 + 0.008, [0.14, 0.12, 0.12], { kind: "rubber" }), b(-0.024, 0.078, q * 0.112 - 0.012, -0.014, 0.09, q * 0.112 + 0.012, [0.3, 0.3, 0.33]), b(0.014, 0.078, q * 0.112 - 0.012, 0.024, 0.09, q * 0.112 + 0.012, [0.3, 0.3, 0.33])); }); // prettier-ignore
  P.soup = nightProp("soup", [...P.pot.at], b => { disc(b, 0, 0, 0.094, 0.05, 0.078, [0.4, 0.29, 0.17], { wet: 0.9 }); });
  P.stew = nightProp("stew", [...P.pot.at], b => { disc(b, 0, 0, 0.094, 0.05, 0.08, [0.55, 0.32, 0.13], { wet: 0.9 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.02 + 0.055 * hash(i * 3); b(Math.cos(a) * r - 0.012, 0.074, Math.sin(a) * r - 0.009, Math.cos(a) * r + 0.012, 0.0835, Math.sin(a) * r + 0.009, NIGHT_FLESH, { turn: [0, i, 0] }); } }, { hidden: true }); // prettier-ignore
  yield;
  // the board, a root on it, a short knife somebody ground down for years
  P.board = nightProp("board", NTY(-0.29, 0, 0), b => { b(-0.088, 0, -0.15, 0.088, 0.014, 0.15, [0.5, 0.36, 0.22], { kind: "rubber" }); for (let i = 0; i < 7; i++) b(-0.06 + 0.02 * hash(i), 0.0141, -0.09 + i * 0.026, 0.05 * hash(i * 3), 0.0146, -0.0888 + i * 0.026, [0.36, 0.25, 0.15]); }); // prettier-ignore
  nightTurn(P.board, NTY(-0.29, 0, 0), Y);
  P.root = nightProp("root", NTY(-0.29, 0, 0.014), b => { nightRootShape(b, 0, 1); b(-0.024, 0.006, 1, 0.024, 0.042, 1.004, NIGHT_FLESH); });
  P.knife = nightProp("knife", NTY(-0.4, 0.14, 0.02), b => { b(0.03, 0, -0.0012, 0.17, 0.026, 0.0012, [0.62, 0.64, 0.68], { wear: 0.6 }); b(0.03, 0, -0.0016, 0.166, 0.003, 0.0016, [0.86, 0.88, 0.9]); b(-0.075, 0.004, -0.009, 0.034, 0.027, 0.009, [0.26, 0.16, 0.1], { kind: "rubber" }); for (const x of [-0.05, 0]) b(x, 0.012, -0.0096, x + 0.006, 0.018, 0.0096, [0.7, 0.55, 0.3]); }); // prettier-ignore
  yield;
  P.slices = Array.from({ length: 10 }, (_, i) => nightProp("slice" + i, NTY(-0.29, 0, 0.014), b => { nightRootShape(b, 0, 1); b(-0.023, 0.005, 1, 0.023, 0.041, 1.02, NIGHT_FLESH); b(-0.023, 0.005, -0.02, 0.023, 0.041, 0, NIGHT_FLESH); }, { hidden: true })); // prettier-ignore
  yield;
  // your long spoon; the small lamp turned low; what lies about
  P.spoon = nightProp("spoon", NTP(-0.17, -0.06, 0), b => { b(-0.004, 0, -0.004, 0.004, 0.24, 0.004, [0.5, 0.35, 0.2], { kind: "rubber" }); b(-0.02, -0.035, -0.006, 0.02, 0.012, 0.006, [0.46, 0.32, 0.18], { kind: "rubber" }); }); // prettier-ignore
  P.lamp = nightProp("lamp", NTP(0.2, -0.03, 0.27), b => nightLampShape(b));
  P.jar = nightProp("jar", NTP(0.17, 0.41, 0), b => (nightRound(b, 0.034, 0, 0.09, 0.008, [0.24, 0.38, 0.4], { wear: 0.7 }), disc(b, 0, 0, 0.028, 0, 0.07, [0.3, 0.42, 0.46], { wet: 1 })));
  yield;
  P.white = nightProp("white", NTP(0, 0, 0), b => (disc(b, 0, 0, 0.036, 0.04, 0.051, [0.93, 0.92, 0.88], { glow: 0.03 }), b(-0.012, 0.05, -0.009, 0.013, 0.056, 0.012, [0.97, 0.96, 0.93], { glow: 0.03 })), { hidden: true });
  P.lid = nightProp("lid", NTP(0, 0, 0), b => (disc(b, 0, 0, 0.04, 0, 0.003, [0.62, 0.62, 0.66], { wear: 1 }), b(-0.03, 0.003, -0.002, 0.03, 0.0035, 0.002, [0.4, 0.4, 0.44])), { hidden: true });
  P.drops = Array.from({ length: 12 }, (_, i) => nightProp("drop" + i, NTP(0, 0, -5), b => (i < 4 ? b(-0.007, -0.007, -0.007, 0.007, 0.007, 0.007, [0.6, 0.4, 0.2]) : b(-0.0022, -0.0022, -0.0022, 0.0022, 0.0022, 0.0022, [0.96, 0.95, 0.9], { glow: 0.05 })), { hidden: true })); // prettier-ignore
  yield;
  P.puffs = Array.from({ length: 12 }, (_, i) => nightProp("puff" + i, NTP(0, 0, -5), b => b(-0.5, -0.5, -0.5, 0.5, 0.5, 0.5, [0.34, 0.33, 0.35], { kind: "cloth", noShadow: true, rim: 0 }), { hidden: true })); // prettier-ignore
}
// a length of root along z, from 0 to 1 (it is drawn as long as it is)
const nightRootShape = (b, z0, z1) => { for (const [x, y0, y1, k] of [[0.026, 0.007, 0.041, 1], [0.019, 0.002, 0.046, 0.92], [0.01, 0, 0.048, 0.85]]) b(-x, y0, z0, x, y1, z1, NIGHT_ROOT.map(v => v * k), { rim: 0, wear: 0.6 }); }; // prettier-ignore
// a small thing falls from p to height y; end() when it is there
function nightDrop(m, p, y, v = 0, end = null, k = 1) {
  m.hidden = false;
  nightTurn(m, p, 0, k);
  NIGHT.bits.push({ m, at: [...p], v, to: y, end, k });
}
// warm steam over the pot: k 0..1
function nightSteam(d, dt, k) {
  const at = d.P.pot.at;
  d.P.puffs.forEach((m, i) => {
    m.s = ((m.s ?? i / 12) + dt * 0.28) % 1;
    const s = m.s, w = (0.007 + 0.015 * s) * Math.sin(Math.PI * Math.min(1, s * 1.05)); // prettier-ignore
    m.hidden = i / 12 >= k || w < 0.003;
    if (!m.hidden) nightTurn(m, [at[0] + Math.sin(i * 2.4 + s * 3) * (0.05 + 0.04 * s), at[1] + 0.09 + s * 0.42, at[2] + Math.cos(i * 1.7 + s * 2.2) * (0.05 + 0.03 * s)], i + s * 1.4, w * 1.6);
  });
}
const nightDown = [0, -1, 0];
// the pot's own clock: it simmers, and it catches when nobody stirs
function nightSimmer(d, dt) {
  if (!d.P || !d.P.puffs) return;
  d.boil = clamp((d.boil || 0) + dt * (d.hot ? 0.12 : 0), 0, 1);
  nightSteam(d, dt, d.boil);
  if (NIGHT.L) NIGHT.L.table.on = 0.86 + 0.06 * Math.sin(time * 7.3) + 0.05 * Math.sin(time * 11.9);
  if (d.boil > 0.4 && (d.bub = (d.bub || 0) - dt) < 0) ((d.bub = 0.7 + Math.random() * 0.5), sfx("nightboil", d.P.pot.at, 0.5 * d.boil));
}
// your right hand on the knife, your left on the root: k where the blade is along the root, up how high
function nightKnife(d) {
  const P = d.P, U = nightU(), R = nightR(), Y = nightYaw(), k = d.k, h = d.up, tip = 0.34 * h; // prettier-ignore
  const x = [U[0] * Math.cos(tip), Math.sin(tip), U[2] * Math.cos(tip)], y = [-U[0] * Math.sin(tip), Math.cos(tip), -U[2] * Math.sin(tip)]; // prettier-ignore
  const p = NTY(-0.4, k, 0.0145 + 0.052 * h);
  nightLay(P.knife, p, x, y, R);
  d.grip = [p[0] - x[0] * 0.025, p[1] + 0.014 - x[1] * 0.025, p[2] - x[2] * 0.025];
  const l = Math.max(0.004, k - d.end);
  nightLay(P.root, NTY(-0.29, d.end, 0.014), U, [0, 1, 0], R.map(v => v * l));
  P.root.hidden = d.done;
  return Y;
}
// for the one picture: the fleet stands higher and thicker in the slot. Long threads of lit ships, near ones quick, far ones hardly moving
function nightRiver(time, k) {
  const at = SPACE.ship.at, A = NIGHT.river ||= Array.from({ length: 105 * 9 }, (_, i) => { const s = Math.floor(i / 9), h = q => hash(s * 7.7 + q), q = hash(i * 3.1), far = 900 + 5200 * (s / 105) ** 1.3, row = Math.floor(h(2) * 9); return { far, x: h(1) + (i % 9) * (0.008 + 0.01 * h(3)), y: 0.035 + row * 0.034 + (h(4) - 0.5) * 0.035 + (q - 0.5) * 0.005, row, k: (0.35 + 1.5 * q * q) * (i % 9 ? 1 : 1.9), cold: h(5) > 0.78, w: q }; }); // prettier-ignore
  for (const a of A) {
    const w = a.far * 0.85, x = ((((a.x * w - time * 26) % w) + w) % w) - w / 2, y = a.far * (a.y + 0.03 * Math.sin((x / a.far) * 4 + a.row * 1.9)), b = a.k * k * (a.w > 0.95 ? 0.5 + 0.5 * Math.sin(time * 2 + a.w * 900) : 1), s = a.far * 0.0027; // prettier-ignore
    spaceSprite(0, at[0] + x, at[1] + y, at[2] - a.far, at[0] + x, at[1] + y, at[2] - a.far, s, a.cold ? 1.1 : 2.9, a.cold ? 1.6 : 1.5, a.cold ? 2 : 0.5, b);
  }
}
const NIGHT_CUT = { even: "You've done that before. ...I haven't.", crude: "That isn't cutting. That's something you do to a person.", mid: "Nobody will ask which piece was which. Good." };
const NIGHT_EATS = {
  hauler: ["You eat like the next shift is standing behind you.", "It always was"],
  fallen: ["You put the spoon down between bites. They never got that out of you.", "My mother counted"],
  guard: ["You're done already. Somebody once gave you four minutes.", "Three. And you stood"],
  thief: ["Your arm is round the bowl. Nobody here will take it.", "I know. It doesn't"],
  choir: ["You waited, before the first bite. Whom for?", "Forty of us. The last one served"],
  tinker: ["You looked at the ring under the pot before you looked at the food.", "It hums a little flat"],
};
const NIGHT_WHY = { debt: ["I owed money. It never felt like choosing", "No. It wouldn't. I've set those rates. I never thought about the other end of them."], blame: ["Something broke. They wrote my name under it", "...And did you break it? No. Don't tell me. I know how that paper gets written."], chosen: ["I wanted a door that opens both ways", "And you sit in a tin with me. ...I'm sorry. It's a good thing to have wanted."] }; // prettier-ignore

const NIGHT_POT_ROW = {
  // he has set out what there is, and looks at it
  call(d, t, dt, once, J) {
    const m = nightMan();
    once("man", () => {
      nightLingerDrop();
      nightTable();
      NIGHT.L = PLACE.night;
      NIGHT.making = nightPotThings(d);
      d.k = 0.115;
      d.end = -0.115;
      d.up = 1;
      crossManDo("bench");
    });
    if (d.P && d.P.puffs && NIGHT.L) once("lit", () => {
      nightKnife(d);
      nightTurn(d.P.lamp, d.P.lamp.at, 0);
      nightLay(d.P.spoon, NTP(-0.17, -0.06, 0.008), [0, 1, 0], [NT.u[0] * 0.3 + -NT.u[1], 0, NT.u[1] * 0.3 + NT.u[0]].map(v => v * 0.96), [NT.u[0], 0, NT.u[1]]);
      NIGHT.L.table.on = 1;
      const it = nightItem("ntin", "ntin", NTP(-0.12, 0.24, 0.05));
      for (let i = 0; i < 3; i++) nightItem("nbowl" + i, "nbowl", [-5.2 - i * 0.02, 0.44 + i * 0.03, 1.94]);
      sfx("rattle", d.P.pot.at, 0.7);
      (crossManDo(null), actorRun("man", [...crossSeatSteps(m, NT.man), ["set", "leanWant", 0.12], ["grab", 1, "ntin", 0.7], ["hold", 1, [-0.06, 0.2, 0.3], [0.7, 0.2, 0.6], [0.6, 0, -0.7], 0.6, 0.6], ["look", () => it.F.p]]));
    });
    if (t > 3) once("say", () => (nightLight(0.55, 5), score("warm", 5), nightSay(m, "Runner? There's one root, some water, and a tin that won't tell me what it is.", 3.6)));
    if (t > 26) once("again", () => nightSay(m, "It isn't getting any softer from being looked at.", 3));
    if (t > 50) once("last", () => nightSay(m, "I'll cut it myself, then. I'm told people do.", 3));
  },
  sit(d, t, dt, once, J) {
    const m = nightMan(), ready = m.sitting && m.sit > 0.95 && SCENES.items.ntin && SCENES.items.ntin.by === m; // prettier-ignore
    once("sit", () => ((NIGHT.seat = true), nightSit()));
    // (he may still be on his way: he sits down first, then puts the tin away)
    if (ready || t > 20) once("tin", () => { if (!m.sitting) personSeated(m, NT.man); actorRun("man", [["put", 1, "ntin", NTP(0.17, 0.24, 0.051), 0, 0.8], ["lap", 1, 0.6], ["look", "you"]]); }); // prettier-ignore
    if (!d.was.has("tin") && t > 2.8) ((d.late = (d.late || 0) + dt), (d.t = d.late > 15 ? 20.1 : 2.8));
    d.hot = true;
    if (!d.was.has("tin")) return;
    if (t > 3) once("say", () => nightSay(nightMan(), "You take the knife. I've been looking at it for ten minutes.", 3));
    if (t > 4.6) (nightLook(NTY(-0.29, 0, 0.02), 1.6), once("hands", () => nightKnifeHands(d)));
    if (t > 6) nightGo(J, "cut");
  },
  // the knife goes along the root by itself, slowly; it falls when you say so. So how thick a slice is, is how long you waited
  cut(d, t, dt, once, J) {
    if (t > 0.1) once("hands", () => HANDS.arms[1].goal || nightKnifeHands(d));
    d.cuts ||= [];
    d.at0 ??= d.k;
    if (!d.chop) d.k = Math.max(d.end + 0.012, d.k - dt * 0.017);
    hudTell(`<b>${nightKey()}</b> Cut`, 0.25);
    NIGHT.press = () => !d.chop && d.at0 - d.k > 0.003 && ((d.chop = 0.001), (d.did = false));
    if (d.chop) {
      d.chop += dt;
      d.up = d.chop < 0.07 ? 1 - d.chop / 0.07 : d.chop < 0.14 ? 0 : smooth(clamp((d.chop - 0.14) / 0.2, 0, 1));
      if (d.chop >= 0.07 && !d.did) {
        d.did = true;
        sfx("nightchop", d.P.board.at, 0.9);
        const w = d.at0 - d.k, i = d.cuts.length, m = d.P.slices[Math.min(9, i)], R = nightR(); // prettier-ignore
        d.cuts.push(w);
        const lay = 0.5 + 0.5 * hash(i), p = NTY(-0.29 + (hash(i * 3) - 0.5) * 0.03, 0.105 + (i % 3) * 0.013, 0.0145 + Math.floor(i / 3) * 0.009); // (it falls over, flat side up) // prettier-ignore
        m.hidden = false;
        m.lay = [p, w, lay];
        nightLay(m, p, nightU(), R.map(v => v), [0, Math.max(0.004, w), 0]);
        d.at0 = d.k;
      }
      if (d.chop > 0.34) d.chop = 0;
    }
    nightKnife(d);
    if (!d.chop && (d.cuts.length >= 9 || d.k <= d.end + 0.0125)) {
      const w = d.cuts, a = w.reduce((n, v) => n + v, 0) / w.length, s = Math.sqrt(w.reduce((n, v) => n + (v - a) ** 2, 0) / w.length) / a; // prettier-ignore
      d.cutWas = w.length < 5 || s > 0.55 ? "crude" : s < 0.26 ? "even" : "mid";
      nightGo(J, "board");
    }
  },
  // your two hands take the board by its edges
  board(d, t, dt, once, J) {
    once("free", () => ((d.done = true), nightKnife(d), nightSay(nightMan(), NIGHT_CUT[d.cutWas], 3), handFree(1, 0.4), handFree(-1, 0.4)));
    nightKnifeDown(d, dt);
    if (t > 0.5) once("act", () => nightDo("Tip it into the pot", { secs: 0.4, most: 14, done: k => ((d.byHim = !k), k || nightSay(nightMan(), "In with it, then.", 1.8), nightGo(J, "tip")) }));
  },
  // board up, and all of it into the pot
  tip(d, t, dt, once, J) {
    nightKnifeDown(d, dt);
    const go = smooth(clamp((t - 0.7) / 0.9, 0, 1)) * (1 - smooth(clamp((t - 3) / 0.8, 0, 1))), a = 0.95 * smooth(clamp((t - 1.5) / 0.5, 0, 1)) * (1 - smooth(clamp((t - 2.9) / 0.5, 0, 1))); // prettier-ignore
    const p = NTY(-0.29 + 0.17 * go, 0.12 * go, 0.225 * go), U = nightU(), R = nightR(), x = [U[0] * Math.cos(a), -Math.sin(a), U[2] * Math.cos(a)], y = [U[0] * Math.sin(a), Math.cos(a), U[2] * Math.sin(a)]; // prettier-ignore
    nightLay(d.P.board, p, x, y, R);
    const edge = q => () => { const M = d.P.board.mat; return [0, 1, 2].map(i => M[12 + i] - M[i] * 0.05 + M[4 + i] * 0.004 + M[8 + i] * 0.156 * q); }; // prettier-ignore
    if (d.byHim) once("his", () => actorRun("man", [["set", "leanWant", 0.3], ["touch", 1, NTY(-0.2, 0.12, 0.03), nightDown, 0.4], ["wait", 2.6], ["lap", 1, 0.6], ["set", "leanWant", 0.1]]));
    if (t > 0.35 && !d.byHim) once("grip", () => { for (const s of [-1, 1]) handTouch(s, { at: edge(s), n: () => R.map((v, i) => v * s + (i === 1 ? 0.25 : 0)), form: "take", along: () => [...U] }, 0.35); }); // prettier-ignore
    const cuts = d.cuts.length;
    d.P.slices.forEach((m, i) => {
      if (m.hidden || i >= cuts) return;
      const [q, w] = m.lay, off = [0, 1, 2].map(j => q[j] - NTY(-0.29, 0, 0)[j]), f = off[0] * U[0] + off[2] * U[2], r = off[0] * R[0] + off[2] * R[2], gone = 2 + i * 0.1; // prettier-ignore
      const slide = Math.max(0, t - gone) * 0.5, at = [0, 1, 2].map(j => p[j] + x[j] * (f + slide) + y[j] * off[1] + R[j] * r * (1 - Math.min(1, slide * 5) * 0.7)); // prettier-ignore
      if (slide > 0.11) return void ((m.hidden = true), nightDrop(d.P.drops[i % 4], [d.P.pot.at[0] + 0.02 * (i % 3 - 1), at[1], d.P.pot.at[2]], d.P.pot.at[1] + 0.08, 0, () => sfx("nightplop", d.P.pot.at, 0.7), 1.3)); // prettier-ignore
      nightLay(m, at, x, R, y.map(v => v * Math.max(0.004, w)));
    });
    if (t > 0.6 && t < 3) nightLook(d.P.pot.at, 0.5);
    if (t > 2.6) once("stew", () => ((d.P.soup.hidden = true), (d.P.stew.hidden = false)));
    if (t > 3.9) once("off", () => (handFree(1, 0.4), handFree(-1, 0.4)));
    if (t > 4.5) nightGo(J, "stir");
  },
  // as long as you hold it, your hand goes round. Let go, and it sticks
  stir(d, t, dt, once, J) {
    once("take", () => { d.a ??= 0; d.w = d.still = 0; d.turned ??= 0; d.burnt ||= 0; handTouch(1, { at: () => d.top, n: () => [NT.u[0] * -0.2 - NT.u[1] * 0.75, 0.35, NT.u[1] * -0.2 + NT.u[0] * 0.75], form: "grip", along: () => [NT.u[0] * 0.8, 0.1, NT.u[1] * 0.8] }, 0.7); }); // prettier-ignore
    if (t > 0.6) once("act", () => nightDo("Stir", { secs: 1e6, tick: (k, on) => (d.stirs = on) }));
    const keys = d.stirs ? 5.2 : 0;
    d.w += (Math.min(6.2, keys) - d.w) * Math.min(1, dt * 5);
    d.a += d.w * dt;
    d.turned += d.w * dt;
    d.still = d.w < 0.6 ? d.still + dt : 0;
    nightSpoon(d, smooth(clamp(t / 0.7, 0, 1)));
    nightLook([d.P.pot.at[0], d.P.pot.at[1] + 0.06, d.P.pot.at[2]], 0.4);
    if (Math.floor(d.turned / 3.1) !== Math.floor((d.turned - d.w * dt) / 3.1)) sfx("nightstir", d.P.pot.at, 0.9);
    if (d.still > 5) {
      ((d.still = 1.5), d.burnt++, sfx("nighthiss", d.P.pot.at, 0.7));
      nightSay(nightMan(), d.burnt === 1 ? "It's sticking. I can smell it. I know that much." : "Runner. It's on fire, or it's about to be.", 2.6);
    }
    if (t > 5) once("w1", () => nightSay(nightMan(), "Where I lived it came through a hatch in the wall. Hot. With a lid on.", 3.4));
    if (t > 11) once("w2", () => nightSay(nightMan(), "I was a grown man before I asked what was behind the hatch.", 3.2));
    if (d.turned > 48 || (t > 16 && d.turned > 26) || d.burnt > 3) nightGo(J, "try");
  },
  // the spoon comes up when you want to know
  try(d, t, dt, once, J) {
    nightSpoon(d, 1);
    once("act", () => nightDo("Taste it", { secs: 0.4, most: 12, done: k => (k ? nightGo(J, "taste") : (handFree(1, 0.5), nightSay(nightMan(), "Leave it. I can see from here what it tastes of.", 3), (d.lied = false), nightGo(J, "twist"))) }));
  },
  taste(d, t, dt, once, J) {
    const e = USE_CAM.eye, u = nightU(), up = smooth(clamp((t - 0.3) / 0.9, 0, 1)) * (1 - smooth(clamp((t - 2.5) / 0.7, 0, 1))); // prettier-ignore
    nightSpoon(d, 1, up, [e[0] + u[0] * 0.2, e[1] - 0.13, e[2] + u[2] * 0.2]);
    if (t < 2.2) nightLook([d.P.pot.at[0], d.P.pot.at[1] + 0.2, d.P.pot.at[2]], 0.3);
    else nightLook(() => vec.add(nightMan().head(), [0, -0.1, 0]), 0.5);
    if (t > 1.5) once("sip", () => sfx("nightsip", null, 0.8));
    if (t > 1.8) once("look", () => (personLook(nightMan(), "you"), (nightMan().leanWant = 0.24)));
    if (t > 3.2) once("free", () => handFree(1, 0.5));
    if (t < 3.3) return;
    once("talk", () => {
      const m = nightMan(), burnt = d.burnt > 1; // prettier-ignore
      nightTalk(m, {
        start: "well",
        nodes: {
          well: { say: ["Well?"], opts: [
            [burnt ? "It tastes of the pot" : "It tastes of warm water", "true"],
            ["It's good", "lie", () => (d.lied = true)],
            [burnt ? "It tastes like the scrubber smells" : "It tastes like somebody described a root to it", "joke"],
          ] },
          true: { say: ["Honest. That's what I was afraid of."] },
          lie: { say: ["You held that spoon very still. I've sat in rooms where people lie for a living. You'd starve."] },
          joke: { say: ["...Write that down. That's better than the soup."] },
        },
      }, () => nightGo(J, "twist")); // prettier-ignore
    });
  },
  // he does not say what it is to him: he shows how small it is, and lays it before you. How much of it is your own hand
  twist(d, t, dt, once, J) {
    const m = nightMan(), W = SCENES.items.ntwist, at = d.P.pot.at, lies = NTP(-0.14, 0.05, 0.002); // prettier-ignore
    nightSpoonAway(d, dt);
    once("take", () => {
      nightItem("ntwist", "ntwist", NTP(0.2, 0.3, -0.3), 0, { hidden: true });
      actorRun("man", [["hold", 0, [0.02, 0.22, 0.17], [-0.7, 0.3, 0.3], [0, 0, -1], 0.7, 0.4], ["sfx", "cloth", 0.4], ["take", 0, "ntwist"], ["hold", 0, [0.07, 0.24, 0.32], [-0.5, 0.25, 0.8], [0.2, -0.7, -0.6], 0.8, 0.5], ["look", () => SCENES.items.ntwist.F.p], ["wait", 5.2], ["set", "leanWant", 0.24], ["put", 0, "ntwist", lies, 0, 0.8], ["lap", 0, 0.7], ["set", "leanWant", 0.1], ["look", "you"], ["signal", "ntw"]]); // prettier-ignore
    });
    if (t > 1) once("a", () => nightSay(m, "Wait. I have something.", 1.8));
    if (t > 3.2) once("b", () => nightSay(m, "Salt. From my own table, the last evening there was one. It's been eight years in this coat.", 4.6));
    if (t > 8.6) once("c", () => nightSay(m, "It's one pinch. You do it. From high up, my mother said. It has to fall a while, or it doesn't know it's salt.", 5));
    if (!SCENES.flags.ntw && t < 16) return;
    if (!W || W.by) return;
    once("act", () => { SCENES.flags.ntw = 0; d.gone = d.hang = 0; nightDo("Let the salt fall", { secs: 1e6, most: 16, tick: (k, on) => (d.pour = on), done: () => { d.pour = false; if (!d.gone) { d.salt = "half"; nightGo(J, "salt"); } } }); }); // prettier-ignore
    if (d.gone === undefined) return;
    if (d.pour && !d.hold) ((d.hold = true), handTouch(1, { at: () => [W.F.p[0], W.F.p[1] + 0.012, W.F.p[2]], n: [0, 1, 0], form: "take" }, 0.35));
    d.hang = clamp(d.hang + (d.pour || (d.gone > 0 && !d.fin) ? dt * 1.4 : -dt), 0, 1);
    if (d.hold && (d.hang > 0 || d.fin)) { itemSet(W, vec.mix(lies, [at[0] + 0.05, at[1] + 0.4, at[2] + 0.06], smooth(d.hang)), 0); W.settle = 1; } // prettier-ignore
    if (d.pour && d.hang > 0.95 && !d.fin) {
      d.gone += dt / 3;
      d.off = 0;
      if ((d.gr = (d.gr || 0) - dt) < 0) { d.gr = 0.06; const m2 = d.P.drops[4 + ((d.gn = (d.gn || 0) + 1) % 8)]; if (m2.hidden) nightDrop(m2, [W.F.p[0] + (Math.random() - 0.5) * 0.03, W.F.p[1] - 0.01, W.F.p[2] + (Math.random() - 0.5) * 0.03], at[1] + 0.08, 0, () => d.gn % 3 === 0 && sfx("nightsalt", at, 0.5)); } // prettier-ignore
      if (d.gone > 0.75) once("much", () => nightSay(m, "That's... yes. That's a lot of eight years.", 2.4));
    } else if (d.gone > 0) d.off = (d.off || 0) + dt;
    if (!d.fin && (d.gone >= 1 || d.off > 0.8)) { d.fin = t; d.pour = false; if (STAGE.act === NIGHT.act) stageActStop(); } // prettier-ignore
    if (!d.fin || d.hang > 0) return;
    once("fold", () => {
      const all = d.gone > 0.8; // prettier-ignore
      d.salt = all ? "all" : d.gone < 0.12 ? "few" : "half";
      handFree(1, 0.5);
      actorRun("man", [["set", "leanWant", 0.24], ["grab", 1, "ntwist", 0.7], ["set", "leanWant", 0.1], ["hold", 1, [0.0, 0.2, 0.2], [-0.5, 0.3, 0.4], [0, 0, -1], 0.7, 0.4], ["stow", 1, "ntwist"], ["sfx", "cloth", 0.3], ["lap", 1, 0.7], ["look", "you"], ["signal", "ntw"]]);
      nightSay(m, all ? "...All of it. And the paper's empty. That's lighter than I thought." : d.salt === "half" ? "Half. Then there's another evening in it. Good." : "Nine grains. You're as bad as I am.", 3.4); // prettier-ignore
    });
    if (SCENES.flags.ntw || t > d.fin + 9) ((SCENES.flags.ntw = 0), nightGo(J, "bowls"));
  },
  // you left it to him: from as high as his arm goes, that is how his mother did it
  salt(d, t, dt, once, J) {
    const m = nightMan(), at = d.P.pot.at; // prettier-ignore
    once("up", () => actorRun("man", [["set", "leanWant", 0.3], ["grab", 1, "ntwist", 0.6], ["hold", 1, [-0.05, 0.27, 0.4], [0.2, 0.2, 0.9], [0.3, -0.7, -0.3], 0.5, 0.55], ["wait", 0.5], ["look", at], ["hold", 1, [-0.06, 0.62, 0.42], [0.1, 0.35, 0.9], [0, -0.9, 0.35], 1.1, 0.55]]));
    if (t < 6.4) nightLook(() => (t < 2.6 ? vec.add(m.arms[1].frame.p, [0, -0.06, 0]) : [at[0], at[1] + 0.26, at[2]]), 0.3);
    if (t > 2.3) once("high", () => (hudTell("", 0.1), nightSay(m, "My mother did it from up here. She said it has to fall a while, or it doesn't know it's salt.", 4)));
    if (t > 2.9 && t < 5.6) {
      d.gr = (d.gr || 0) + dt;
      if (d.gr > (d.salt === "all" ? 0.07 : 0.13)) {
        d.gr = 0;
        const i = 4 + ((d.gn = (d.gn || 0) + 1) % 8), g = m.arms[1].frame, m2 = d.P.drops[i]; // prettier-ignore
        if (m2.hidden) nightDrop(m2, [lerp(g.p[0], at[0], 0.75) + (Math.random() - 0.5) * 0.04, g.p[1] - 0.05, lerp(g.p[2], at[2], 0.75) + (Math.random() - 0.5) * 0.04], at[1] + 0.08, 0, () => d.gn % 3 === 0 && sfx("nightsalt", at, 0.5));
      }
    }
    if (t > 5.8) once("fold", () => { const all = d.salt === "all"; actorRun("man", [["set", "leanWant", 0.12], ["hold", 1, [-0.1, 0.22, 0.3], [0.7, 0.1, 0.5], [0, -0.6, -0.7], 0.8, 0.5], ["wait", 0.4], ["stow", 1, "ntwist"], ["sfx", "cloth", 0.3], ["lap", 0, 0.7], ["lap", 1, 0.7], ["look", "you"]]); all && nightSay(m, "And the paper's empty. That's lighter than I thought.", 2.8); }); // prettier-ignore
    if (t > 9) nightGo(J, "bowls");
  },
  // he fetches the bowls and lays out three, without a thought. Then he sees it
  bowls(d, t, dt, once, J) {
    const m = nightMan(), lay = [NTY(-0.29, 0.02, 0.0), NTP(-0.13, 0.3, 0), NTP(-0.15, 0.03, 0)]; // prettier-ignore
    once("go", () => {
      for (let i = 0; i < 3; i++) itemSet(SCENES.items["nbowl" + i], NTP(0.06, 0.38, 0.031 * i + 0.001), 0);
      actorRun("man", [["look", () => NTP(0.06, 0.38, 0.05)], ["set", "leanWant", 0.24], ["grab", 1, "nbowl2", 0.7], ["put", 1, "nbowl2", lay[0], 0, 0.8], ["sfx", "rattle", 0.3], ["grab", 1, "nbowl1", 0.7], ["put", 1, "nbowl1", lay[2], 0, 0.7], ["sfx", "rattle", 0.3], ["grab", 1, "nbowl0", 0.6], ["put", 1, "nbowl0", lay[1], 0, 0.6], ["sfx", "rattle", 0.3], ["rest", 1, 0.5], ["set", "leanWant", 0.05], ["look", lay[2]], ["wait", 2.6], ["signal", "third"]]);
    });
    nightBoard(d, t);
    if (t > 4.4 && t < 7) nightLook(lay[2], 0.3);
    if (SCENES.flags.third) once("talk", () => {
      SCENES.flags.third = 0;
      const back = [["set", "leanWant", 0.24], ["grab", 1, "nbowl1", 0.8], ["set", "leanWant", 0.05], ["hold", 1, [-0.16, 0.1, 0.26], [0.6, 0, 0.7], [0, 1, 0], 0.7, 0.3], ["wait", 1.4], ["put", 1, "nbowl1", NTP(0.06, 0.38, 0), 0, 1], ["lap", 1, 0.8]]; // prettier-ignore
      nightTalk(m, {
        start: "a",
        nodes: {
          a: { say: ["..."], opts: [
            ["Say nothing", "quiet", () => (d.quiet = true)],
            ["Whose is that?", "whose", () => factSet("cross.third")],
            ["There's two of us", "two"],
          ] },
          quiet: { act: back, say: ["...Thank you."] },
          whose: { act: back, say: ["Somebody who drove. He ate standing up, by the door. For six years I thought he liked it.", "I never told him to sit down. That's all it would have taken."] },
          two: { act: back, say: ["Yes. ...Yes. I can count. It's my hands that can't."] },
        },
      }, () => nightGo(J, "fill")); // prettier-ignore
    });
  },
  // five spoons of it. Yours or his: you say
  fill(d, t, dt, once, J) {
    once("zero", () => { d.mine ??= 0; d.his ??= 0; d.a = 1.2; });
    if (!d.lazy) once("take", () => ((d.ladle = 0), handTouch(1, { at: () => d.top, n: () => [NT.u[0] * -0.2 - NT.u[1] * 0.75, 0.35, NT.u[1] * -0.2 + NT.u[0] * 0.75], form: "grip", along: () => [NT.u[0] * 0.8, 0.1, NT.u[1] * 0.8] }, 0.6)));
    // (nobody ladles: he does it, one for you, one for him)
    if (t > 16 && !d.mine && !d.his && !d.ladle && !d.lazy) ((d.lazy = true), handFree(1, 0.5), nightSay(nightMan(), "Let me.", 1.4), actorRun("man", [["set", "leanWant", 0.24], ["touch", 1, NTP(-0.02, 0.1, 0.24), [0, -0.4, -1], 0.6]]));
    if (d.lazy && !d.ladle && d.mine + d.his < 5) Object.assign(d, { to: (d.mine + d.his) % 2 ? "his" : "mine", ladle: 0.001, poured: false });
    const left = 5 - d.mine - d.his, busy = d.ladle > 0, to = d.to === "his" ? NTP(-0.13, 0.3, 0.1) : NTY(-0.27, 0.02, 0.1); // prettier-ignore
    if (t > 0.8 && left && !d.ladle && !d.lazy) hudTell(PLAYWITH.now === "touch" ? "Tap: a spoon for one of you, then the other" : `<b>${nightKey()}</b> Your bowl  <b>${nightKey("F", "Y")}</b> His bowl`, 0.25);
    NIGHT.press = second => t > 0.8 && left && !d.ladle && !d.lazy && ((d.to = PLAYWITH.now === "touch" ? ((d.mine + d.his) % 2 ? "mine" : "his") : second ? "his" : "mine"), left === 1 && d.mine * d.his === 0 && (d.to = d.mine ? "his" : "mine"), (d.ladle = 0.001), (d.poured = false));
    if (d.ladle) {
      d.ladle += dt * 0.9;
      if (d.ladle > 0.55 && !d.poured) ((d.poured = true), (d[d.to] += 1), sfx("nightplop", to, 0.8), nightBowlFull(d.to === "his" ? "nbowl0" : "nbowl2"));
      if (d.ladle >= 1.1) d.ladle = 0;
    }
    const k = d.ladle ? Math.sin(Math.PI * clamp(d.ladle, 0, 1)) : 0;
    nightSpoon(d, smooth(clamp(t / 0.6, 0, 1)), k, [to[0], to[1] + 0.03, to[2]], 0.12);
    nightLook(vec.mix(d.P.pot.at, NTP(-0.12, -0.1, 0.05), 0.5), 0.3);
    if (left || busy) return void (d.end1 = t);
    once("full", () => (handFree(1, 0.4), nightSay(nightMan(), d.his > d.mine + 1 ? "That's mine? ...That's yours. No. I see what you did. All right." : d.mine > d.his + 1 ? "You were hungry. You could have said." : "Fair. You'd be amazed how rarely I've seen that done.", 3.2), factAdd("cross.friend", d.his > d.mine ? 1 : 0)));
    nightSpoonAway(d, dt);
    if (t > d.end1 + 1.4) nightGo(J, "hand");
  },
  // you hand him his bowl
  hand(d, t, dt, once, J) {
    const m = nightMan(), it = SCENES.items.nbowl0full, from = NTP(-0.13, 0.3, 0.001), to = NTP(-0.33, 0.3, 0.13), rim = () => [it.F.p[0] - 0.05, it.F.p[1] + 0.035, it.F.p[2]]; // prettier-ignore
    nightSpoonAway(d, dt);
    once("his", () => actorRun("man", [["lap", 1, 0.5], ["set", "leanWant", 0.06], ["look", "you"]]));
    once("act", () => nightDo("Hand him his bowl", { secs: 0.9, most: 9, tick: (k, on) => { if (on && !d.gives) ((d.gives = true), handTouch(1, { at: rim, n: [-1, 0.2, 0], form: "round" }, 0.3)); if (!on && d.gives && k <= 0) ((d.gives = false), handFree(1, 0.4)); if (d.gives) (itemSet(it, vec.mix(from, to, smooth(k)), 0), (it.settle = 1)); }, done: k => { d.gave = k; nightGo(J, "eat"); } })); // prettier-ignore
  },
  // the two of you at the little table, and the whole fleet going by in the slot. You eat it yourself, spoon by spoon
  eat(d, t, dt, once, J) {
    const m = nightMan(), bowl = NTY(-0.29, 0.02, 0); // prettier-ignore
    nightSpoonAway(d, dt);
    once("set", () => {
      nightItem("nhisspoon", "nspoon", NTP(-0.3, 0, 0.01), 0, { hidden: true });
      if (d.gave) worldAfter(0.7, () => nightFree(1));
      nightEats(m, "nbowl0", "nhisspoon");
      d.P.mine = nightProp("myspoon", NTY(-0.27, 0.12, 0.01), b => ITEM_SHAPES.nspoon({ box: b }));
      d.bite ??= 0;
      d.bites ??= 0;
      score("warm", 2);
      // (one of the ships near enough to be a ship comes by while you eat)
      const h = PLACE.crossX && PLACE.crossX.hulls[4];
      if (h) Object.assign(h, { x: (CROSS.gone + CROSS.speed * 10) * 0.8, z: -1150, y: 128, yaw: 0.12, roll: 0.05 });
    });
    if (t > 0.9) once("act", () => {
      handTouch(-1, { at: [bowl[0] - 0.02, bowl[1] + 0.035, bowl[2] + 0.06], n: [-0.4, 0.2, 0.9], form: "round" }, 0.5);
      handTouch(1, { at: () => d.P.mine.grip || bowl, n: () => [NT.u[0] * -0.2 - NT.u[1] * 0.75, 0.35, NT.u[1] * -0.2 + NT.u[0] * 0.75], form: "take" }, 0.5);
      nightDo("Eat", { secs: 1e6, tick: (k, on) => (d.eats = on) });
    });
    if (d.bites < 5) {
      d.bite = d.eats ? d.bite + dt / 1.7 : Math.max(0, d.bite - dt * 1.4);
      if (d.eats && d.bite > 0.55 && !d.sip) ((d.sip = true), sfx("nightsip", null, 0.8));
      if (d.bite >= 1) { d.bite = 0; d.sip = false; if (++d.bites === 5) { const f = SCENES.items.nbowl2full, e = SCENES.items.nbowl2; f && (f.show = false); e && (itemSet(e, NTY(-0.29, 0.02, 0), 0), (e.show = true), (e.settle = 1)); if (STAGE.act === NIGHT.act) stageActStop(); d.eats = false; } } // prettier-ignore
    }
    nightMouthful(d, bowl);
    if (t > 5 || d.bites > 0) once("bad", () => nightSay(m, d.salt === "all" ? "It's terrible. It's eight years, with a root in it." : d.burnt > 1 ? "It's terrible. It tastes of the pot." : "It's terrible.", 2.4));
    if (t > 11 || d.bites > 2) once("more", () => nightSay(m, "Is there any more?", 2.2));
    if ((t > 13 && d.bites > 2) || t > 24) nightGo(J, "talk");
  },
  talk(d, t, dt, once, J) {
    once("eyes", () => { actorRun("man", [["stow", 1, "nhisspoon"], ["put", 0, "nbowl0full", NTP(-0.13, 0.3, 0.001), 0, 0.8], ["lap", 0, 0.6], ["lap", 1, 0.6], ["look", "you"]]); handFree(1, 0.5); handFree(-1, 0.5); nightTurn(d.P.mine, NTY(-0.24, 0.13, 0.004), 0); nightLay(d.P.mine, NTY(-0.24, 0.13, 0.004), nightR(), nightU().map(v => -v), [0, 1, 0]); }); // prettier-ignore
    if (t > 1) once("talk", () => {
      const m = nightMan(), E = NIGHT_EATS[fact("you.from")] || ["You eat like somebody who has been told to hurry.", "Haven't you?"], W = NIGHT_WHY[fact("you.why")]; // prettier-ignore
      const lean = [["look", "you"], ["set", "leanWant", 0.2], ["wait", 2], ["set", "leanWant", 0.1]], away = [["look", nightSlot()], ["wait", 2.4], ["look", "you"]]; // prettier-ignore
      PUT_ONCE.clear();
      const asks = [
        askOnce("npyou", "And you? You hold that spoon like a pen", "pen"),
        askOnce("npwhy", W ? W[0] : "I don't talk about how I got here", W ? "why" : "nowhy", () => factAdd("cross.friend", 1)),
        askOnce("npafter", "What will you eat, when this is over?", "after"),
        ["So. The tin", "tin"],
      ];
      nightTalk(m, {
        start: "a",
        nodes: {
          a: { act: lean, say: [E[0]], opts: [[E[1], "yes"], ["Eat your soup", "soup"]] },
          yes: { say: ["...I only noticed. I've started noticing. It's not a comfortable habit."], opts: asks },
          soup: { say: ["Yes. Sorry. I used to be paid to look at people."], opts: asks },
          pen: { act: away, say: ["I signed with it more than I ate with it. Forty sheets in a morning. This ring gets heat, that ring waits.", "Nobody brought me soup from the ones that waited."], opts: asks },
          why: { act: lean, say: [W ? W[1] : ""], opts: asks },
          nowhy: { act: lean, say: ["Then don't. I'd rather have that than a story."], opts: asks },
          after: { act: away, say: ["Bread. Bad bread, in a loud place, with somebody who's annoyed at me.", "Not much, is it? I've been putting that evening together for years."], opts: asks },
          tin: { act: [["grab", 1, "ntin", 0.7], ["hold", 1, [-0.05, 0.2, 0.34], [0.7, 0.2, 0.6], [0.6, 0, -0.7], 0.6, 0.6], ["look", () => SCENES.items.ntin.F.p], ["wait", 1.6], ["put", 1, "ntin", NTP(-0.03, -0.13, 0.051), 0, 0.9], ["lap", 1, 0.6], ["look", "you"]], say: ["Somebody hid it behind the pump. You don't hide a bad tin.", "I think it's fruit. I've decided it's fruit. Go on. You have the knife."] },
        },
      }, () => nightGo(J, "tin")); // prettier-ignore
    });
  },
  tin(d, t, dt, once, J) {
    const it = SCENES.items.ntin, at = it.F.p; // prettier-ignore
    if (it.by || t < 1.2) return void (d.t = Math.min(d.t, 1.19));
    once("take", () => ((d.pry = 0), (d.pryT = 0), nightLay(d.P.lid, [at[0], at[1] + 0.0515, at[2]], [1, 0, 0], [0, 1, 0], [0, 0, 1]), (d.P.lid.hidden = false), handTouch(-1, { at: () => [at[0] - NT.u[0] * 0.02 + NT.u[1] * 0.047, at[1] + 0.01, at[2] - NT.u[1] * 0.02 - NT.u[0] * 0.047], n: () => [NT.u[1], 0, -NT.u[0]], form: "round", along: () => [NT.u[0], 0.1, NT.u[1]] }, 0.5), handTouch(1, { at: () => d.grip, n: () => [-NT.u[1] * 0.6, 0.8, NT.u[0] * 0.6], form: "grip", along: () => [NT.u[1] * 0.8, 0.3, -NT.u[0] * 0.8] }, 0.6)));
    nightLook([at[0], at[1] + 0.03, at[2]], 0.3);
    d.pryT = Math.max(0, d.pryT - dt * 3);
    // (the blade under the rim: it comes in from the right)
    const go = smooth(clamp((t - 1.2) / 0.7, 0, 1)), a = -0.5 + d.pry * 0.1 + d.pryT * 0.28, U = nightU(), R = nightR(), w = R.map((v, i) => -v * 0.8 + U[i] * 0.6), x = w.map(v => v * Math.cos(a)); // prettier-ignore
    x[1] = Math.sin(a) * 0.5;
    const l = len3(...x), X = x.map(v => v / l), Y = vec.unit(vec.sub([0, 1, 0], X.map(v => v * X[1]))), Z = vec.cross(X, Y), tip = [at[0] + R[0] * 0.042, at[1] + 0.05, at[2] + R[2] * 0.042], p = tip.map((v, i) => v - X[i] * 0.165 + (i === 1 ? 0.06 * (1 - go) : 0)); // prettier-ignore
    nightLay(d.P.knife, p, X, Y, [...Z]);
    d.grip = p.map((v, i) => v - X[i] * 0.02 + Y[i] * 0.015);
    if (t > 15 && d.pry < 3 && t > (d.popped || 0) + 1.1) NIGHT.press && ((d.pry += 1), (d.pryT = 1), (d.popped = t), sfx("nightpry", at, 0.8)); // (it gives in the end)
    if (t > 1.9 && d.pry < 3) hudTell(`<b>${nightKey()}</b> Pry it open`, 0.25);
    NIGHT.press = () => t > 1.9 && d.pry < 3 && d.pryT < 0.2 && (d.pry++, (d.pryT = 1), (d.popped = t), sfx("nightpry", at, 0.8));
    const M = d.P.lid.mat;
    M[13] = at[1] + 0.0515 + d.pry * 0.0022 + d.pryT * 0.002;
    if (d.pry >= 3 && t > d.popped + 0.35) nightGo(J, "white");
  },
  // it is full of salt, to the brim
  white(d, t, dt, once, J) {
    const m = nightMan(), at = SCENES.items.ntin.F.p; // prettier-ignore
    once("open", () => {
      sfx("cellIn", at, 0.5);
      nightTurn(d.P.white, at, 0.4);
      d.P.white.hidden = false;
      NIGHT.laugh = 0;
      personLook(m, at);
      m.leanWant = 0.3;
      score("none", 0.4);
    });
    const o = smooth(clamp(t / 0.5, 0, 1)), p = NTP(-0.13, -0.02, 0.004 + 0.05 * (1 - o)); // prettier-ignore
    nightTurn(d.P.lid, vec.mix([at[0], at[1] + 0.06, at[2]], p, o), 0.5);
    nightKnifeDown(d, dt);
    if (t > 0.4) once("off", () => (handFree(1, 0.5), handFree(-1, 0.8)));
    if (t < 2.7) nightLook(at, 0.3);
    if (t > 2) once("dip", () => actorRun("man", [["touch", 1, [at[0], at[1] + 0.07, at[2]], nightDown, 0.7, 0.4], ["wait", 0.35], ["hold", 1, [-0.02, 0.46, 0.17], [0.2, 0.75, -0.3], [0, 0.2, -1], 0.7, 0.4], ["wait", 0.5], ["call", () => sfx("nightsip", m.pos, 0.3)]]));
    if (t > 2.8 && t < 9.5) nightLook(() => vec.add(m.head(), [0, -0.1, 0]), 0.3);
    if (t > 4.6) once("word", () => (personLook(m, "you"), nightSay(m, "...It's salt.", 1.6)));
    if (t > 7) once("laugh", () => {
      // he laughs, once, for the first time anybody here has seen: his hand goes over his eyes
      NIGHT.laugh = 5.4;
      factAdd("cross.friend", 1);
      actorRun("man", [["look", null], ["hold", 1, [-0.05, 0.49, 0.16], [0.75, 0.55, -0.1], [0, 0, -1], 0.6, 0.2], ["wait", 4.6], ["hold", 1, [-0.1, 0.3, 0.26], [0.6, 0.4, 0.5], [0, -0.3, -0.9], 0.8, 0.4], ["lap", 1, 0.8], ["look", "you"]]);
      sfx("nightlaugh", m.head(), 1);
    });
    if (t > 9.4) once("laugh2", () => sfx("nightlaugh", m.head(), 0.8));
    if (t > 13.4) once("talk", () => {
      const pinch = [["touch", 1, [at[0], at[1] + 0.07, at[2]], nightDown, 0.8, 0.4], ["wait", 0.3], ["hold", 1, [-0.06, 0.24, 0.3], [0.6, 0.2, 0.6], [0, -0.6, -0.7], 0.8, 0.5], ["call", () => ((SCENES.items.ntwist.show = true), itemTake(SCENES.items.ntwist, m, 1), (SCENES.items.ntwist.settle = 1))], ["wait", 0.9], ["hold", 1, [-0.12, 0.2, 0.5], [0.1, 0.1, 1], [0, 1, 0], 0.8, 0.35]]; // prettier-ignore
      nightTalk(m, {
        start: "a",
        nodes: {
          a: { say: ["Eight years. One pinch. In my coat. And it was behind the pump."], opts: [
            ["From how high does a whole tin have to fall?", "high"],
            ["I liked yours better", "better"],
            ["Say nothing. Hold out your bowl", "bowl"],
          ] },
          high: { say: ["Don't. ...Don't, I'll start again."] },
          better: { say: ["So did I. That's what's so stupid about it."] },
          bowl: { say: ["Careful. We're rich now."] },
        },
      }, () => nightGo(J, "gift")); // prettier-ignore
    });
  },
  // he holds it out to you across the table
  gift(d, t, dt, once, J) {
    const m = nightMan(), at = SCENES.items.ntin.F.p, W = SCENES.items.ntwist; // prettier-ignore
    once("pinch", () => actorRun("man", [["touch", 1, [at[0], at[1] + 0.07, at[2]], nightDown, 0.8, 0.4], ["wait", 0.3], ["hold", 1, [-0.06, 0.24, 0.3], [0.6, 0.2, 0.6], [0, -0.6, -0.7], 0.8, 0.5], ["call", () => ((W.show = true), itemTake(W, m, 1), (W.settle = 1))], ["wait", 0.9], ["hold", 1, [-0.12, 0.2, 0.5], [0.1, 0.1, 1], [0, 1, 0], 0.8, 0.35], ["signal", "ngift"]])); // prettier-ignore
    if (t > 0.8) once("a", () => nightSay(m, "Here. A new one. You carry it, this time. Then one of us has some. Whatever happens to the coat.", 5));
    if (SCENES.flags.ngift) once("act", () => { SCENES.flags.ngift = 0; nightDo("Take it", { at: () => W.F.p, near: 1.6, secs: 0.3, most: 11, done: k => { d.took = k; d.tookT = d.t; if (k) return factSet("cross.salt"), nightGive(d), worldAfter(1.2, () => nightSay(m, "I haven't laughed since... No. I'll leave it at that. I haven't laughed.", 4)); actorRun("man", [["put", 1, "ntwist", NTP(-0.15, 0.06, 0.002), 0, 0.9], ["lap", 1, 0.7]]); nightSay(m, "Then I put it here, and it's nobody's. And it'll be gone by morning, and you'll look at the ceiling.", 4.4); } }); }); // prettier-ignore
    if (d.tookT && t > d.tookT + 5.6) nightGo(J, "lights");
    else if (t > 30) nightGo(J, "lights");
  },
  // the slot, and what goes by in it
  lights(d, t, dt, once, J) {
    const m = nightMan();
    once("look", () => (personLook(m, nightSlot()), score("warm", 3)));
    if (t < 5) nightLook(nightSlot(), 0.3);
    if (t > 1.6) once("say", () => nightSay(m, "Look at them all. Every one of those is somebody's supper.", 3.6));
    if (t > 6) once("say2", () => nightSay(m, fact("cross.third") ? "Next time you see me let somebody stand by the door, say something." : "Go on. I'll wash them. I've read how it's done.", 3.4));
    if (t > 9.5) once("end", () => J.end(d.quiet && !d.lied ? "quiet" : "shared"));
  },
}; // prettier-ignore
const nightSlot = () => [-2.35, 1.5, -2.6];
// the spoon in the pot (in: 0 lying, 1 in it); up: on its way to p, tipped by `tip`
function nightSpoon(d, k, up = 0, p = null, tip = 0) {
  const at = d.P.pot.at, r = 0.052, U = nightU(), R = nightR(), c = Math.cos(d.a), s = Math.sin(d.a); // prettier-ignore
  let foot = [at[0] + (U[0] * c + R[0] * s) * r, at[1] + 0.05, at[2] + (U[2] * c + R[2] * s) * r],
    way = vec.unit([-U[0] * 0.34 + R[0] * 0.42 + (foot[0] - at[0]) * 2.4, 1, -U[2] * 0.34 + R[2] * 0.42 + (foot[2] - at[2]) * 2.4]);
  if (up > 0 && p) ((foot = vec.mix(foot, p, up)), (foot[1] += Math.sin(Math.PI * Math.min(1, up)) * 0.06 + tip * up), (way = vec.unit(vec.mix(way, [R[0] * 0.8 - U[0] * 0.2, 0.5, R[2] * 0.8 - U[2] * 0.2], up)))); // prettier-ignore
  if (k < 1) ((foot = vec.mix(NTP(-0.17, -0.06, 0.01), foot, k)), (foot[1] += Math.sin(Math.PI * k) * 0.14), (way = vec.unit(vec.mix(R, way, k)))); // prettier-ignore
  const z = vec.unit(vec.cross(U, way)), x = vec.cross(way, z); // prettier-ignore
  nightLay(d.P.spoon, foot, x, way, z);
  d.top = [0, 1, 2].map(i => foot[i] + way[i] * 0.17);
  d.foot = foot;
}
const nightSpoonAway = (d, dt) => ((d.awayK = Math.min(1, (d.awayK || 0) + dt * 1.6)), nightSpoon(d, 1 - smooth(d.awayK)));
// the knife laid down beside the board
function nightKnifeDown(d, dt) {
  const M = d.P.knife.mat, to = NTP(-0.19, 0.1, 0.002), U = nightU(), k = 1 - Math.exp(-dt * 7), x = vec.unit(vec.mix([M[0], M[1], M[2]], U, k)), R = nightR(), y = vec.unit(vec.mix([M[4], M[5], M[6]], R.map(v => -v), k)); // prettier-ignore
  nightLay(d.P.knife, vec.mix([M[12], M[13], M[14]], to, k), x, y, vec.unit(vec.cross(x, y)));
}
// the board goes from before you to stand against the wall
function nightBoard(d, t) {
  const k = smooth(clamp(t / 1, 0, 1)), U = nightU(), R = nightR(), a = -1.35 * k; // prettier-ignore
  nightLay(d.P.board, vec.mix(NTY(-0.29, 0, 0), NTP(0.225, -0.32, 0.09), k), [U[0] * Math.cos(a), 0, U[2] * Math.cos(a)].map((v, i) => (k < 0.02 ? U[i] : U[i] * (1 - k) + (i === 1 ? k : 0))), [-R[0] * k, 1 - k, -R[2] * k].map((v, i) => v || (i === 1 ? 0.0001 : 0)), k < 0.02 ? R : vec.unit(R.map((v, i) => v * (1 - k) + U[i] * k))); // prettier-ignore
}
function nightBowlFull(name) {
  const it = SCENES.items[name];
  if (SCENES.items[name + "full"] || !it) return;
  const f = nightItem(name + "full", "nbowlfull", [...it.F.p], 0);
  itemSet(f, it.F.p, 0);
  it.show = false;
}
// your spoon: d.bite 0 in the bowl, half way at your mouth, 1 back in the bowl
function nightMouthful(d, bowl) {
  const e = USE_CAM.eye, u = nightU(), r = nightR(), k = smooth(clamp(Math.sin(Math.PI * clamp(d.bite * 1.1 - 0.05, 0, 1)) * 1.25, 0, 1)); // prettier-ignore
  const low = [bowl[0] + 0.012, bowl[1] + 0.045, bowl[2]], up = [e[0] + u[0] * 0.12, e[1] - 0.17, e[2] + u[2] * 0.12]; // prettier-ignore
  const a0 = [-r[0] * 0.45 + u[0] * 0.1, -0.8, -r[2] * 0.45 + u[2] * 0.1], a1 = [-u[0] * 0.6 - r[0] * 0.62, 0.5, -u[2] * 0.6 - r[2] * 0.62]; // prettier-ignore
  const y = vec.unit(vec.mix(a0, a1, k)), tip = vec.mix(low, up, k), p = tip.map((v, i) => v - y[i] * 0.1), z = vec.unit(vec.cross(r, y)), x = vec.cross(y, z); // prettier-ignore
  nightLay(d.P.mine, p, x, y, z);
  d.P.mine.grip = p.map((v, i) => v - y[i] * 0.01);
}
const nightFree = s => handFree(s, 0.4);
function nightKnifeHands(d) {
  handTouch(1, { at: () => d.grip, n: () => [-NT.u[1] * 0.45, 0.9, NT.u[0] * 0.45], form: "grip", along: () => [NT.u[1], 0.15, -NT.u[0]] }, 0.7);
  handTouch(-1, { at: () => NTY(-0.29, d.end - 0.012, 0.06), n: [0, 1, 0], form: "take" }, 0.7);
}
// you may get up from it at any time. It waits for you, not for ever
function nightRise() {
  const J = NIGHT.J;
  if (TALK.on || !J || !BODY.pose || BODY.pose.t < 2.3) return;
  if (NIGHT.act && STAGE.act === NIGHT.act) stageActStop();
  NIGHT.act = NIGHT.press = null;
  NIGHT.seat = false;
  for (const s of [-1, 1]) handFree(s, 0.35);
  if (J.id === "pot") ((J.d.rose = 0), hudTell("", 0.1));
  crossSitUp();
}
function nightBack(J) {
  const d = J.d;
  if (d.rose === undefined) return;
  delete d.rose;
  NIGHT.seat = true;
  // (your hands go back to where they were)
  for (const n of ["hands", "grip", "take", "act"]) d.was.delete(n);
  nightSit();
}
// how it goes on without you
function nightAway(J, dt) {
  const d = J.d, m = nightMan(), late = ["talk", "tin", "white", "gift", "lights"].includes(d.step), was = d.rose, at = s => was <= s && d.rose > s; // prettier-ignore
  d.rose += dt;
  if (at(3)) nightSay(m, late ? "Go on. I'll sit a while." : "It'll keep. Not long.", 2.4);
  if (at(late ? 12 : 45)) {
    if (!late) nightSay(m, "I finished it. I'm sorry. It was getting cold.", 3);
    if (late) nightSay(m, "I'll wash them. I've read how it's done.", 2.8);
    J.end(late ? (d.quiet && !d.lied ? "quiet" : "shared") : "left");
  }
}
// the two of them eat: the bowl in the left hand, the spoon goes from it to the mouth and back. Then the one sees the other, and both look out
function nightEats(p, bowl, spoon) {
  const full = SCENES.items[bowl + "full"] || SCENES.items[bowl], b = full.name, man = p.id === "man", down = ["look", () => full.F.p], up = ["look", "you"]; // prettier-ignore
  p.leanWant = 0.14;
  const dip = ["hold", 1, [-0.02, 0.215, 0.33], [0.55, -0.35, 0.6], [0.35, -0.6, -0.5], 0.6, 0.55], lift = ["hold", 1, [-0.06, 0.4, 0.27], [0.5, 0.25, -0.1], [0.2, -0.75, -0.6], 0.7, 0.55]; // prettier-ignore
  const start = [["take", 0, b], ["take", 1, spoon], down, ["all", ["hold", 0, [0.03, 0.17, 0.31], [-0.45, 0.1, 0.85], [0, 1, 0], 0.05, 0.25], dip]]; // prettier-ignore
  actorRun(p.id, [...start, ...(man
    ? [["wait", 0.9], lift, ["wait", 0.5], dip, ["wait", 0.6], up, ["wait", 2.6], down, ["wait", 0.3], lift, ["wait", 0.3], dip, up, ["wait", 1.6]]
    : [["wait", 0.3], lift, ["wait", 0.35], dip, ["wait", 1.9], up, ["wait", 4.4], down, lift, ["wait", 0.2], dip, ["wait", 0.5]]), ["set", "leanWant", 0.03], ["look", nightSlot()], ["wait", 4]]); // prettier-ignore
}
function nightGive(d, own) {
  const it = SCENES.items.ntwist, f = it.F.p; // prettier-ignore
  handTouch(1, { at: () => f, n: [0, 1, 0], form: "take" }, 0.5);
  worldAfter(0.6, () => {
    if (it.by) it.by.arms[it.arm].holding = null;
    it.by = null;
    it.show = false;
    sfx("cloth", null, 0.5);
    gearGive("salttwist", 1);
    handFree(1, 0.5);
    if (!own) actorRun("man", [["lap", 1, 0.8]]);
  });
}
// you sit down as at any other hour (js/73), but turned to him
function nightSit() {
  const s = CROSS_SEATS.you, was = s.yaw; // prettier-ignore
  s.yaw = NT.you.yaw;
  crossSit();
  s.yaw = was;
  if (BODY.pose) BODY.pose.up = nightRise;
}
const nightPotJob = {
  watch: 1,
  order: 5,
  line: () => (NIGHT.seat ? "Eat with him. Take a step to get up" : "He has set the table"),
  wait: 75,
  sign: J => ((J.d = { place: PLACE }), nightGo(J, "call")),
  mark: () => [NT.c[0], 1, NT.c[2]],
  tick: (dt, J) => { const d = J.d; nightRun(J, NIGHT_POT_ROW, dt); nightSimmer(d, dt); d.riverK = clamp((d.riverK || 0) + (["bowls", "fill", "eat", "talk", "lights"].includes(d.step) ? dt : -dt) * 0.25, 0, 1); }, // prettier-ignore
  draw: (time, J) => J.d.riverK > 0.01 && nightRiver(time, J.d.riverK),
  uses: [{ at: () => [NT.c[0] - NT.u[0] * 0.3, 0.86, NT.c[2] + 0.05], near: 2, name: "The little table", say: J => (NIGHT.J && NIGHT.J.d.step === "call" && NIGHT.J.d.P && NIGHT.J.d.P.puffs ? "Sit down with him" : NIGHT.J && NIGHT.J.d.rose !== undefined && !BODY.pose ? "Sit down again" : ""), go: J => { J = J || NIGHT.J; if (J.d.rose !== undefined) return nightBack(J); J.take(); nightGo(J, "sit"); } }],
  start: () => {},
  pass: J => (nightSay(nightMan(), "...I ate it raw. Don't tell anyone.", 2.8), J.end("left")),
  ends: { shared: { friend: 2 }, quiet: { friend: 3 }, left: { friend: 0 } },
  stop: J => { const m = nightMan(); if (NIGHT.seat && BODY.pose) BODY.pose.up = crossSitUp; if (J.d.took === 0 && !fact("cross.salt")) (factSet("cross.salt"), gearGive("salttwist", 1)); nightClear(J.st === "on"); if (m) ((m.leanWant = 0), (m.dropWant = 0), personLook(m, null)); }, // prettier-ignore
}; // prettier-ignore
addCrossJob("pot", nightPotJob);

// ================= THE VOICE IN THE DARK =================
// A voice on the radio, off the lane, on the cold side. Real: Ikka, who minds the buoys, blown out of her tender. Or a machine that says the same three things.
// Which: a trap is laid for somebody who is expected. If someone at home knows you are going (and told), it is bait. And you can hear it: a person answers, a tape doesn't.
addThing("buoykey", { name: "Buoy key", say: "A flat steel key with a drop of yellow paint. The ninth buoy, the yellow door.", kind: "keep", worth: 0, bulk: 0, grip: ["palm"], make: m => { m.box(-0.012, 0, -0.045, 0.012, 0.005, 0.02, [0.55, 0.55, 0.6], { wear: 1 }); m.box(-0.02, 0, 0.014, 0.02, 0.006, 0.05, [0.86, 0.66, 0.16], { wear: 0.8 }); for (const z of [-0.04, -0.026]) m.box(0.012, 0, z, 0.02, 0.005, z + 0.007, [0.55, 0.55, 0.6]); } }); // prettier-ignore
const NIGHT_RADIO = [2.42, 0.8, 1.0];
const nightVoice = { id: "nightvoice", name: "A voice", at: NIGHT_RADIO, voice: { f: 168, tract: 1.02, breath: 0.4, rate: 0.9, lift: 0.05, lp: 1700, gravel: 0.35, amp: 1.5, own: true } };
const nightTrap = { id: "nighttrap", name: "", at: NIGHT_RADIO, voice: { f: 98, tract: 0.9, breath: 0.2, rate: 0.95, lift: 0.02, lp: 1500, gravel: 0.5, amp: 1.7, own: true } };
const nightBaited = () => { const w = fact("walk.named"); return w === "man" || w === "hob" || !!fact("walk.wanted") || !!fact("row.hobTold") || !!fact("story.noorTold"); }; // prettier-ignore
const NIGHT_CALLS = {
  real: ["Is this thing... Hello. Somebody. Anybody with a hook.", "I'm in a line pod. Off the lane, the cold side. I've counted to nine hundred twice.", "I can see a lamp. Might be you. Might be my eyes.", "My own lamp's going. I'll keep talking, it keeps me warm."],
  bait: ["Is somebody there? I'm in a small pod. My lamp's going.", "Courier out of Berth four, is that you? Please.", "Is somebody there? I'm in a small pod. My lamp's going.", "Courier out of Berth four, is that you? Please."],
}; // prettier-ignore
let NIGHT_POD = null; // the meshes: { pod, bait, wreck, boats }
function* nightPodSteps() {
  NIGHT_POD || (yield* nightPodShapes());
  for (const m of Object.values(NIGHT_POD)) if (!m.gpu || !DRAW.packs.includes(m.gpu)) ((m.gpu = yield* packSteps(m, 200)), yield);
}
function* nightPodShapes() {
  const pod = frost => {
    const b = new Boxes(), C = [0.52, 0.36, 0.2], D = [0.2, 0.2, 0.24]; // prettier-ignore
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.2832, o = { turn: [a, 0, 0], pivot: [0, 0, 0] }; b.box(-1.4, 0.8, -0.36, 1.2, 0.98, 0.36, i % 3 ? C : [0.6, 0.55, 0.48], { ...o, wear: 1 }); b.box(-1.5, 0.92, -0.42, -1.3, 1.06, 0.42, D, o); b.box(0.2, 0.92, -0.41, 0.34, 1.04, 0.41, D, o); b.box(1.2, 0.5, -0.24, 1.5, 0.72, 0.24, D, o); } // prettier-ignore
    b.box(-1.45, -0.8, -0.8, 1.1, 0.8, 0.8, D);
    b.box(1.12, -0.5, -0.5, 1.4, 0.5, 0.5, [0.95, 0.5, 0.2], { kind: "screen", wear: 0.8 }); // (the one window, and the small lamp behind it)
    for (const z of [-0.06, 0.4]) b.box(1.4, -0.52, z - 0.04, 1.44, 0.52, z + 0.04, D);
    b.box(-1.9, -0.12, -0.12, -1.5, 0.12, 0.12, [0.5, 0.5, 0.54]);
    b.box(-0.4, 1, -0.06, 0.1, 1.5, 0.06, [0.7, 0.66, 0.6]); // the ring a hook takes
    for (let i = 0; i < 6; i++) b.box(-1.0 + i * 0.36, 0.985, -0.2, -0.82 + i * 0.36, 1.0, 0.24, [0.75, 0.52, 0.18], { kind: "hazard" });
    if (frost) for (let i = 0; i < 60; i++) { const h = k => hash(i * 3.7 + k), s = 0.05 + 0.16 * h(1); b.box(-1.2 + 2.4 * h(2), 0.98, -0.34 + 0.6 * h(3), -1.2 + 2.4 * h(2) + s, 1.01, -0.34 + 0.6 * h(3) + s, [0.8, 0.86, 0.95], { turn: [h(4) * 6.28, 0, 0], pivot: [0, 0, 0] }); } // prettier-ignore
    b.pixel = 0.06;
    return b;
  }; // prettier-ignore
  const P = { pod: pod(true), bait: pod(false) };
  yield;
  const w = (P.wreck = new Boxes());
  oldHull(w, { x0: -46, x1: 40, R: 11, seed: 77, step: 12, lit: 0, tint: [0.3, 0.29, 0.31], at: x => (x > 24 ? 0.6 : 1), broken: x => (x > 8 ? 0.7 : x < -34 ? 0.8 : 0.25) });
  w.pixel = 0.3;
  yield;
  const s = (P.boats = new Boxes());
  // three small ships that lie flat on the wreck's far side with everything off
  for (const [x, y, z, a] of [[-30, 9, -13, 0.2], [12, 14, -10, -0.3], [-6, -10, -14, 0.1]]) { const o = { turn: [0, a, 0], pivot: [x, y, z] }; s.box(x - 5, y - 1, z - 1.4, x + 5, y + 1, z + 1.4, [0.2, 0.2, 0.23], o); s.box(x - 3, y - 0.3, z - 4, x + 1.5, y + 0.3, z + 4, [0.26, 0.2, 0.19], o); s.box(x + 5, y - 0.6, z - 0.6, x + 7, y + 0.5, z + 0.6, [0.3, 0.3, 0.34], o); for (const q of [-1, 1]) s.box(x + 1, y - 0.5, z + q * 4 - 0.4, x + 5.4, y + 0.4, z + q * 4 + 0.4, [0.34, 0.24, 0.2], o); } // prettier-ignore
  s.pixel = 0.2;
  NIGHT_POD = P;
}
// you steer her: as in a fight, but slow near things. She keeps her place in the lane, what you fly to comes nearer
function nightFly(q) {
  const H = HELM, S = SPACE.ship, d = NIGHT.fly, w = H.wish, take = 1 - Math.exp(-FLY.ease * q), ty = H.mx * take, tp = H.my * take; // prettier-ignore
  H.mx -= ty;
  H.my -= tp;
  H.rate[0] += (H.keyX * 1.4 - H.rate[0]) * (1 - Math.exp(-12 * q));
  H.aim[0] += ty + H.rate[0] * q;
  H.aim[1] = clamp(H.aim[1] + tp + H.keyY * q, -1, 1);
  if (d.home) for (const i of [0, 1]) H.aim[i] = (i ? H.aim[i] : spTurn(H.aim[i])) * Math.exp(-1.5 * q);
  helmAxes();
  const n = 1 - Math.exp(-FLY.nose * q), at = d.at, far = len3(...at), slow = clamp((far - 9) * 0.55, 0, 60) + 5, V = (d.V ||= [0, 0, 0]), hold = d.hold || d.home; // prettier-ignore
  S.yaw += (H.aim[0] - S.yaw) * n;
  S.pitch += (H.aim[1] - S.pitch) * n;
  H.turned += (ty / Math.max(q, 1e-4) - H.turned) * (1 - Math.exp(-9 * q));
  S.roll += (-w[1] * 0.07 - clamp(H.turned, -2.5, 2.5) * 0.03 - S.roll) * (1 - Math.exp(-4 * q));
  for (let i = 0; i < 3; i++) {
    const want = hold ? 0 : (SPAX.f[i] * w[0] + SPAX.r[i] * w[1] * 0.5 + SPAX.u[i] * w[2] * 0.5) * Math.min(w[0] < 0 ? 24 : 52, slow);
    V[i] += (want - V[i]) * (1 - Math.exp(-(hold ? 3 : 1.7) * q));
  }
  // (never into it)
  const near = (V[0] * at[0] + V[1] * at[1] + V[2] * at[2]) / (far || 1);
  if (far < 13 && near > 0) for (let i = 0; i < 3; i++) V[i] -= (at[i] / far) * near;
  for (let i = 0; i < 3; i++) at[i] -= V[i] * q;
  H.en = 100;
}
// where the pod and what lies behind it are, and what light there is
function nightVoiceDraw(time, J) {
  const d = J.d, S = SPACE.ship, at = d.at; // prettier-ignore
  if (!d.pod || !at || d.podGone) return;
  const x = S.at[0] + at[0], y = S.at[1] + at[1], z = S.at[2] + at[2], slow = d.held ? 0.05 : 1; // prettier-ignore
  d.spin = (d.spin || 0) + clamp(time - (d.spinT || time), 0, 0.1) * 0.55 * slow; // prettier-ignore
  d.spinT = time;
  if (d.reel) spacePose(d.pod.mat, x, y, z, d.reel.yaw + d.ta, 0.5 * Math.sin(d.ta) * (1 - d.r), 0.2);
  else spacePose(d.pod.mat, x, y, z, d.spin, 0.5 * Math.sin(d.spin * 0.6), d.spin * 0.7);
  const w = d.from || at, wx = S.at[0] + w[0] + 34, wy = S.at[1] + w[1] - 6, wz = S.at[2] + w[2] + 52; // (it stays where it was when the pod comes in) // prettier-ignore
  for (const q of [d.wreck, d.boats]) spacePose(q.mat, wx, wy, wz, 0.5, 0.12, 0.3);
  const beat = d.bait ? 1 : 0.55 + 0.45 * Math.sin(time * 1.3) * Math.sin(time * 0.37), far = len3(...at), m = d.pod.mat, e = [x + m[0] * 1.7, y + m[1] * 1.7, z + m[2] * 1.7]; // prettier-ignore
  spaceSprite(0, ...e, ...e, clamp(far * 0.022, 0.8, 12), 2.2 * beat, 0.95 * beat, 0.3 * beat, 1);
  spaceLight(...e, 9, 1.2 * beat, 0.5 * beat, 0.16 * beat);
  if (far < 120) { const o = S.mat; spaceLight(x - at[0] * 0.25 - o[8] * 0, y + 4, z - at[2] * 0.25, 34, 0.9, 1.05, 1.2); } // (your own lamp on it)
  if (d.bait && far < 90) { const l = d.taut || 0.35; spaceSprite(6, x, y, z, x + 30, y - 2, z + 46, 0.06, 0.7 * l, 0.72 * l, 0.85 * l, 1); } // the line at its back, tight as a string // prettier-ignore
  if (d.line) { const u = Math.min(1, d.line), M = S.mat, l = d.reel ? [WINCH.at[0] - HELM_EYE[0], 0.8 - HELM_EYE[1], 1.7] : [2, -1.2, 0], a = [0, 1, 2].map(i => S.at[i] + M[i] * l[0] + M[4 + i] * l[1] + M[8 + i] * l[2]), g = 0.7 + 1.6 * (d.pull || 0), b = [0, 1, 2].map((i, j) => a[j] + (S.at[j] + at[j] - a[j]) * u); spaceSprite(6, ...a, ...b, d.reel ? 0.014 : 0.05, 0.5 * g, 0.37 * g, 0.2 * g, 1); } // yours: it lights up as it tightens // prettier-ignore
  if (d.white) {
    const W = d.boats.mat, k = Math.min(1, d.white); // prettier-ignore
    for (const [a, b, c] of [[-30, 9, -13], [12, 14, -10], [-6, -10, -14]]) {
      const p = [0, 1, 2].map(i => W[12 + i] + W[i] * (a + 7) + W[4 + i] * b + W[8 + i] * c);
      spaceSprite(0, ...p, ...p, 8 * k, 3 * k, 3.3 * k, 3.7 * k, 1);
      spaceSprite(4, ...p, p[0] + (S.at[0] - p[0]) * 0.5, p[1] + (S.at[1] - p[1]) * 0.5, p[2] + (S.at[2] - p[2]) * 0.5, 1.4, 0.16 * k, 0.19 * k, 0.24 * k, 0.5);
      spaceLight(...p, 60, 2.4 * k, 2.6 * k, 3 * k);
    }
  }
}
const nightAskVoice = (J, d) => {
  const b = d.bait, from = fact("you.from"), loop = "Is somebody there? I'm in a small pod. My lamp's going."; // prettier-ignore
  const cough = () => b && sfx("nightcough", NIGHT_RADIO, 0.7);
  const list = [
    askOnce("nvwho", "Who are you?", "who", () => (d.asked++, cough())),
    askOnce("nvsee", "What can you see?", "see", () => (d.asked++, cough())),
    askOnce("nvtwice", "You've said that before", "twice", () => (d.asked++, cough())),
    from === "tinker" && askOnce("nvtone", "Listen to the noise under it", "tone", () => d.asked++),
    from === "guard" && askOnce("nvguard", "Lane guard. Give me your number and your last buoy", "guard", () => (d.asked++, cough())),
    from === "choir" && askOnce("nvchoir", "Breathe out. Slowly. Let me hear it", "breath", () => (d.asked++, cough())),
    ["Stay as you are. I'm coming", "go"],
    ["I can't stop. I'll tell the open band where you are", "band"],
    ["Say nothing", "still"],
  ].filter(Boolean);
  const say = (real, bait, who) => ({ say: b ? bait : real, opts: list, who });
  return {
    start: "a",
    nodes: {
      a: say(["...nine hundred and four. Nine hundred and five. ...Is that somebody breathing? Don't stop. Say something."], [loop]),
      who: say(["Ikka. I mind the buoys, four to eleven. I had a tender this morning. Three ships with their lamps off have it now."], ["Courier out of Berth four, is that you? Please."]),
      see: say(["One lamp, a bit crooked, like somebody hung it in a hurry. If that's you, you're pointing wrong. I'm on your right."], [loop]),
      twice: say(["Have I? I've been saying it to nobody since breakfast. You try and keep it fresh."], [loop]),
      tone: say(["That's a pump you hear. It does the air. It's got a limp. If it stops, I'll tell you, and then I won't."], ["(There is no pump under it. There is a small click, and then the same breath again.)"]),
      guard: say(["Number? I'm the one who paints your numbers. Last buoy was seven. It's got a dent the shape of your lot parking."], ["Courier out of Berth four, is that you? Please."]),
      breath: say(["...There. It shakes a bit. That's cold, not nerves. Well. It's both."], [loop]),
      go: { say: [b ? "Courier out of Berth four, is that you? Please." : "You're... Right. Good. I'll go on counting, then you can hear where I am."] },
      band: { say: [b ? loop : "Do that. Say it slowly. Say cold side, by the broken hull. ...And thank you. People mostly just click off."] },
      still: { say: [b ? loop : "...I can hear you breathing. That's all right. Breathe, then. Nine hundred and six."] },
    },
  };
};
const NIGHT_VOICE = {
  call(d, t, dt, once, J) {
    const lines = NIGHT_CALLS[d.bait ? "bait" : "real"], n = Math.floor((t - 1.5) / 12.5), u = t - 1.5 - n * 12.5; // prettier-ignore
    once("make", () => (NIGHT.making = nightPodSteps()));
    if (t > 0.8) once("first", () => sfx("nightstatic", NIGHT_RADIO, 1));
    if (t > 1.5 && u > 0.6 && !TALK.on) once("line" + n, () => { sfx("nightstatic", NIGHT_RADIO, 0.7); stageSub(lines[n % 4], nightVoice, 3.6); if (d.bait && n % 2 === 0) worldAfter(3.1, () => sfx("nightcough", NIGHT_RADIO, 0.7)); }); // prettier-ignore
    // he has heard it too: he comes and stands in the doorway
    if (t > 5) once("man", () => { const m = nightMan(); crossManDo(null); actorRun("man", m.pos[0] > 0 && m.sitting ? [["look", NIGHT_RADIO]] : [["call", p => p.sitting && personStand(p)], ["when", () => m.sit <= 0.02], ["walk", crossWay(m, 0.34, -0.6), 0.95, 0.6], ["look", NIGHT_RADIO]]); }); // prettier-ignore
    if (t > 10) once("warn", () => nightSay(nightMan(), "Don't answer yet. Listen first.", 2.6));
    nightDial(J);
  },
  // you have heard it out, and said nothing yet: the switch is under your hand
  wait(d, t, dt, once, J) {
    nightDial(J);
    if (t > 7) once("more", () => (sfx("nightstatic", NIGHT_RADIO, 0.6), stageSub(NIGHT_CALLS[d.bait ? "bait" : "real"][2], nightVoice, 3)));
    if (t > 30) nightGo(J, "off");
  },
  ask(d, t, dt, once, J) {
    once("hand", () => { !HELM.on && handTouch(1, { at: [NIGHT_RADIO[0] - 0.1, NIGHT_RADIO[1] + 0.02, NIGHT_RADIO[2]], n: [-0.5, 0.85, 0], form: "round" }, 0.4); PUT_ONCE.clear(); d.asked = 0; personLook(nightMan(), NIGHT_RADIO); }); // prettier-ignore
    if (t > 0.7) once("talk", () => {
      sfx("switch", NIGHT_RADIO, 0.5);
      const tree = nightAskVoice(J, d), how = n => () => (d.how = n); // prettier-ignore
      for (const k of ["go", "band", "still"]) tree.nodes[k].run = how(k);
      talkOpen(nightVoice, tree, () => {
        handFree(1, 0.4);
        nightGo(J, d.how === "go" ? "go" : d.how === "band" ? "band" : "wait");
      });
    });
  },
  // the open band: everybody hears where she is, and where you are
  band(d, t, dt, once, J) {
    if (t > 0.6) once("a", () => (sfx("nightstatic", NIGHT_RADIO, 0.8), stageSub("Pod adrift, cold side, by the broken hull. Anybody with a hook.", { id: "nightyouv", name: "You", voice: null }, 3.6)));
    if (t > 5) once("b", () => nightSay(nightMan(), "That was decent. Now everyone on this lane knows where she is. And where we are.", 3.8));
    if (t > 9.5) J.end("called");
  },
  off(d, t, dt, once, J) {
    if (t > 0.2) once("click", () => sfx("switch", NIGHT_RADIO, 0.8));
    if (t > 0.4 && d.how === "still") once("oh", () => stageSub(d.bait ? "" : "Oh. No, that's...", nightVoice, 1.2));
    if (t > 2.4) once("b", () => nightSay(nightMan(), d.bait ? "It said the same thing twice. The same way. I didn't want to be the one to say it." : "I heard one of those once. I told the driver to drive on. He did. He was a good driver.", 4));
    if (t > 7.4) J.end("left");
  },
  // to the helm, and off the lane
  go(d, t, dt, once, J) {
    once("sit", () => {
      const m = nightMan();
      if (!m.sitting || m.seat !== FALL_SEAT) crossManDo("sit");
      d.speed0 = CROSS.speed;
    });
    if (NIGHT.making) return;
    // (it is out there now: a small lamp, down on the right, through any window on that side)
    once("out", () => {
      const P = NIGHT_POD, S = PLACE.space; // prettier-ignore
      d.at = [300, -52, 610];
      d.pod = spaceThing(d.bait ? P.bait : P.pod, [0, 0, 0], [0, 0, 0], { still: false });
      d.wreck = spaceThing(P.wreck, [0, 0, 0], [0, 0, 0], { still: false, noShade: true });
      d.boats = spaceThing(P.boats, [0, 0, 0], [0, 0, 0], { still: false, noShade: true, hidden: !d.bait });
      S.things.push(d.pod, d.wreck, d.boats);
    });
    // you said you would come. You sit down and turn her yourself
    if (HELM.on && HELM.k >= 1) { NIGHT.fly = d; return nightGo(J, "fly"); } // prettier-ignore
    if (t > 12) once("a", () => stageSub(d.bait ? NIGHT_CALLS.bait[0] : "Nine hundred and seven. ...You did say you were coming.", nightVoice, 3));
    if (t > 22) once("b", () => nightSay(nightMan(), "You told it you'd come. The helm's there.", 2.8));
    if (t > 48) ((d.podGone = true), (d.pod.hidden = d.wreck.hidden = d.boats.hidden = true), nightGo(J, "off"));
  },
  fly(d, t, dt, once, J) {
    CROSS.speed += (6 - CROSS.speed) * Math.min(1, dt * 0.5);
    const far = len3(...d.at), S = SPACE.ship, f = [Math.cos(HELM.aim[0]) * Math.cos(HELM.aim[1]), Math.sin(HELM.aim[1]), Math.sin(HELM.aim[0]) * Math.cos(HELM.aim[1])], on = (f[0] * d.at[0] + f[1] * d.at[1] + f[2] * d.at[2]) / far; // prettier-ignore
    if (t > 0.6) once("how", () => (hudTell(crossKeys("A small lamp, down on your right. Steer to it.", "A small lamp, down on your right. Steer to it.", "A small lamp, down on your right. Steer to it."), 5), score(d.bait ? "dread" : "wonder", 6)));
    // the nearer to it you point, the clearer it is
    d.hiss = (d.hiss || 0) - dt;
    if (d.hiss < 0) ((d.hiss = 1.4), sfx("nightstatic", NIGHT_RADIO, clamp(0.9 - on * 0.8, 0.06, 0.8)));
    d.count = (d.count || 0) + dt;
    if (on > 0.93 && d.count > 5.5 && far > 60) {
      d.count = 0;
      d.n = (d.n || 911) + 1;
      stageSub(d.bait ? NIGHT_CALLS.bait[d.n % 2] : ["Nine hundred and " + ["twelve", "thirteen", "fourteen", "fifteen", "sixteen"][(d.n - 912) % 5] + ".", "I can see you turning.", "Is it warm in there? Don't tell me."][d.n % 3], nightVoice, 2.6);
    }
    if (t > 7) once("man", () => nightSay(nightMan(), "I heard one of those once. I told the driver to drive on. He did. He was a good driver.", 4.2));
    if (t > 40 && far > 200) once("lost", () => nightSay(nightMan(), "Right and down. There. The only thing out there that's warm.", 3));
    if (t > 120) return ((d.how = "back"), nightGo(J, "back"));
    if (far < 26) nightGo(J, "near");
  },
  // it hangs before you, turning. Your lamp is where your nose is, the line and the guns are in your hands, and so is going away
  near(d, t, dt, once, J) {
    const H = HELM, b = d.bait, m = nightMan(), W = [d.at[0] + 34, d.at[1] - 6, d.at[2] + 52], away = H.on && H.wish[0] < -0.3; // prettier-ignore
    d.hold = !away;
    CROSS.speed += (6 - CROSS.speed) * Math.min(1, dt);
    if (t < 1.6) nightAimAt(d.at, dt);
    d.taut = 0.35 + 0.3 * Math.min(1, t);
    const on = nightOnIt(d.at) > 0.985, back = !on && nightOnIt(W) > 0.87; // (the wreck lies right behind it, and is much wider: beside the pod, your lamp is on the wreck)
    if (t > 0.4) once("see", () => nightSay(m, "There.", 1.4));
    if (t > 2.4) once("a", () => nightSay(m, "That's a line pod. Room for one, if they don't stretch.", 3));
    if (t > 5.8) once("b", () => (nightSay(m, b ? "It's stopped talking. Now that we're here." : "Listen. Still counting.", 2.6), hudTell("Your lamp is where her nose is. Look at it well, throw the line, or back away.", 6)));
    if (t > 3) d.lookK = (d.lookK || 0) + (H.on && on ? dt : 0);
    if (d.lookK > 6.5) once("look", () => { d.looked = true; nightSay(m, b ? "No frost on it. Eight hours out here, and no frost." : "It's white all over. There's a hand on the glass. It's waving. No. It's wiping.", 3.4); }); // prettier-ignore
    if (d.lookK > 10.5 && b) once("look2", () => nightSay(m, "And that's a line on its back. Lines go to something. Put the lamp behind it.", 3.4));
    d.backK = (d.backK || 0) + (H.on && back && t > 6 ? dt : 0);
    if (d.backK > 1.8) { if (b) return (nightSay(m, "...Runner. That wreck has three ships lying on it.", 2.6), nightGo(J, "found")); once("plain", () => nightSay(m, "Nothing there. Plates and dark. You're right to look. So it's only her.", 3.2)); } // prettier-ignore
    if (nightTrig() && t > 1) return ((d.shotAt = on), nightGo(J, "round"));
    if (H.on && on && t > 2.2 && !NIGHT.act) nightDo("Throw the line", { secs: 0.6, most: 1e9, done: k => k && nightGo(J, b ? "trap" : "line") });
    if (NIGHT.act && (!H.on || !on)) (STAGE.act === NIGHT.act && stageActStop(), (NIGHT.act = null));
    if (len3(...d.at) > 62) return nightGo(J, "back");
    // (you do nothing: he does, or they do)
    if (t > 34) once("hm", () => nightSay(m, "You're the pilot. ...If you won't, I will.", 2.6));
    if (t > 44) { if (b) d.theirs = true; nightGo(J, b ? "trap" : "line"); } // prettier-ignore
  },
  // you leave it there
  back(d, t, dt, once, J) {
    d.hold = false;
    d.home = true;
    for (let i = 0; i < 3; i++) d.at[i] += (d.at[i] / len3(...d.at)) * dt * Math.min(60, t * 14);
    if (t > 1) once("say", () => (d.bait ? stageSub("Courier. You'll be cold too, one day.", nightTrap, 3) : stageSub("Oh. You're turning. ...Right. I'd have thought about it too.", nightVoice, 3.4)));
    if (t > 5.4) once("man", () => nightSay(nightMan(), d.bait ? "That wasn't her voice. ...That was never her voice. Fly." : "I keep meeting that pod. Somebody else is always driving.", 3.6));
    if (t > 9.6) J.end(d.bait ? "slipped" : "left");
  },
  round(d, t, dt, once, J) {
    d.hold = true;
    if (t > 0.05) once("shot", () => nightShot(d, d.shotAt ? 3 : 0, d.shotAt ? null : nightAhead(260))); // (at the pod itself: his hand is on the stick, and it goes wide)
    if (t < 1.6) return;
    if (d.bait) return nightGo(J, "found");
    once("mad", () => (stageSub("Are you mad? There's a person in here!", nightVoice, 2.6), factAdd("cross.friend", -1)));
    if (t > 4.2) once("man", () => nightSay(nightMan(), "That's a person. That's how a person sounds. Throw the line.", 3));
    if (t > 5) { nightGo(J, "near"); for (const k of ["see", "a", "b"]) d.was.add(k); d.t = 3; } // prettier-ignore
  },
  // ---- the lamps go on ----
  trap(d, t, dt, once, J) {
    d.hold = true;
    if (!d.theirs) d.line = d.run ? 0 : clamp(t / 0.9, 0, 1);
    if (!d.theirs) once("throw", () => sfx("nightline", null, 0.9));
    if (t > 1.1 && !d.theirs) once("tight", () => sfx("locked", null, 0.7));
    if (t > 2.3) once("white", () => ((d.white = 0.01), sfx("shieldup", null, 0.8), scoreHit("reveal"), score("hunt", 2), nightLightIn(1)));
    if (d.white) d.white = Math.min(1, d.white + dt * 5);
    if (t > 3.3) once("say", () => stageSub("Evening, courier. Keep your hands where your lamp is.", nightTrap, 3.2));
    if (t > 5.6) once("hook", () => (sfx("hullhit", null, 1), stageShake(0.8, 0.8), (d.hooked = true), HELM.on || nightSay(nightMan(), "The helm! Get on the helm!", 2)));
    if (t > 6) {
      once("pull", () => nightSay(nightMan(), "That's a hook. That's their hook in us! Pull!", 2.4));
      hudTell(crossKeys("Hold <b>W</b>: tear loose", "Hold the left stick up: tear loose", "Hold your left thumb up: tear loose"), 0.3);
      d.tear = (d.tear || 0) + dt * (HELM.wish[0] > 0.4 ? 1 : 0.12); // (she pulls by herself a little: nobody is held for ever)
      STAGE.shake = Math.max(STAGE.shake, HELM.wish[0] > 0.4 ? 0.25 : 0.08);
      if (HELM.wish[0] > 0.4 && (d.creak = (d.creak || 0) - dt) < 0) ((d.creak = 0.6), sfx("lift", null, 0.7));
    }
    if (d.tear > 2.6) once("loose", () => { sfx("hullhit", null, 1); stageShake(1, 1); PLACE.kit.cracks[0].hidden = false; d.line = 0; d.run = t; NIGHT.fly && (d.hold = false); stageSub("Let it go. It has to come up the lane.", nightTrap, 3); }); // prettier-ignore
    if (d.run) nightRunOff(d, t - d.run, dt);
    if (d.run && t > d.run + 4.2) once("man", () => nightSay(nightMan(), "They said Berth four. Nobody out here knows Berth four. Somebody told them.", 4));
    if (d.run && t > d.run + 9) J.end("caught");
  },
  // you saw them first. They need a while to wake: shoot, or go
  found(d, t, dt, once, J) {
    const H = HELM, m = nightMan(), W = [d.at[0] + 34, d.at[1] - 6, d.at[2] + 52], M = d.boats.mat, p = [0, 1, 2].map(i => M[12 + i] + M[i] * -30 + M[4 + i] * 9 + M[8 + i] * -13); // prettier-ignore
    d.hold = !(H.on && H.wish[0] < -0.3);
    if (t < 2) nightAimAt(W, dt);
    if (t > 0.9) once("lit", () => ((d.white = 0.01), scoreHit("reveal"), score("hunt", 2), sfx("shieldup", null, 0.7), nightLightIn(0.7)));
    if (d.white) d.white = Math.min(0.5, d.white + dt * 3);
    if (t > 2) once("say", () => stageSub("Put that out. ...Put that lamp out, courier.", nightTrap, 2.8));
    if (t > 4.4) once("cold", () => nightSay(m, "They're lying with their engines cold. They need a minute to wake them.", 3));
    if (t > 7.6) once("tank", () => (nightSay(m, "The left one. Its tank's outside. Or we leave, now, while they're cold.", 3.4), hudTell("Shoot, or back away.", 4)));
    if (nightTrig() && t > (d.shotT || 0.8)) {
      d.shotT = t + 0.7;
      if (nightOnIt([0, 1, 2].map(i => p[i] - SPACE.ship.at[i])) > 0.982) return nightGo(J, "fire");
      nightShot(d, 0, nightAhead(260));
      if ((d.miss = (d.miss || 0) + 1) > 2) d.wake = true;
      else nightSay(m, "Left. More left!", 1.4);
    }
    if (len3(...d.at) > 52) return nightGo(J, "back");
    if (t > 24 || d.wake) ((d.theirs = true), nightGo(J, "trap"));
  },
  fire(d, t, dt, once, J) {
    d.hold = t < 3;
    const W = d.boats.mat, p = [0, 1, 2].map(i => W[12 + i] + W[i] * -30 + W[4 + i] * 9 + W[8 + i] * -13); // prettier-ignore
    once("shot", () => nightShot(d, 0, p));
    if (t > 0.4) once("boom", () => { spBoom(...p, 0, 0, 0); sfx("hullhit", null, 1); stageShake(0.7, 1.2); scoreHit("blow"); d.boats.hidden = true; d.white = 0; }); // prettier-ignore
    if (t > 3) nightRunOff(d, t - 3, dt);
    if (t > 3.4) once("man", () => nightSay(nightMan(), "One less on the lane. ...I'm shaking. Are you shaking?", 3.2));
    if (t > 8.6) J.end("sprung");
  },
  // ---- she is real ----
  line(d, t, dt, once, J) {
    d.hold = true;
    d.line = clamp(t / 0.8, 0, 1);
    once("throw", () => sfx("nightline", null, 0.9));
    if (t > 0.9) once("on", () => (sfx("locked", null, 0.6), score("warm", 5)));
    if (t > 1.8) once("say", () => stageSub("That's a hook. That's a real hook. Oh, that's a lovely sound.", nightVoice, 3));
    // (she goes back to her course by herself, and the pod swings round to the south window)
    if (t > 1.4) d.home = true;
    if (t > 4.2) nightGo(J, "winch");
  },
  // the winch under the south window: you turn it, it turns against you. When the pod rolls away the line sings: ease off. When it comes round: pull
  winch(d, t, dt, once, J) {
    const m = nightMan(), L = PLACE.night, near = len2(BODY.x - WINCH.at[0], BODY.z - 0.95); // prettier-ignore
    once("set", () => {
      const M = SPACE.ship.mat;
      d.from = [...d.at];
      d.u0 = [0, 1, 2].map(j => d.at[0] * M[j * 4] + d.at[1] * M[j * 4 + 1] + d.at[2] * M[j * 4 + 2]);
      Object.assign(d, { r: 0, ta: 0, pull: 0, slips: 0, idle: 0, home: true });
      nightMouth(d);
      L.winch.on = 1;
      nightSay(m, HELM.on ? "She's on the line. The winch, under the window. I'll watch her nose." : "The winch. Under the window.", 3);
      nightDo("Turn the winch", { at: [WINCH.at[0], WINCH.at[1] + 0.12, WINCH.at[2] + 0.1], near: 1.7, secs: 1e6, tick: (k, on) => (d.crank = on && !d.slipT) });
    });
    if (HELM.on) d.crank = false;
    d.slipT = Math.max(0, (d.slipT || 0) - dt);
    // the pod rolls, slower the nearer it is
    d.ta += lerp(1.5, 0.35, d.r) * dt;
    if (d.r > 0.78) d.ta += (Math.round(d.ta / 6.2832) * 6.2832 - d.ta) * Math.min(1, dt * 2.4);
    const off = Math.max(0, Math.sin(d.ta)) * (1 - 0.6 * d.r), turning = d.crank || d.his; // prettier-ignore
    d.pull = clamp(d.pull + dt * (turning ? 0.16 + 0.95 * off - (off < 0.1 ? 0.5 : 0) : -1.1), 0, d.his || d.helps ? 0.9 : 1.2);
    if (turning) d.r = Math.min(1, d.r + (dt / (d.crank ? 13 : 21)) * (1 - 0.45 * d.pull));
    WINCH.a += (turning ? 4.2 * (1 - 0.5 * d.pull) : 0) * dt;
    if (turning && (d.clk = (d.clk || 0) - dt) < 0) ((d.clk = 0.34 + 0.3 * d.pull), sfx("nighttick", [WINCH.at[0], 0.8, 1.4], 0.9));
    if (d.pull > 0.55 && (d.sing = (d.sing || 0) - dt) < 0) ((d.sing = 0.5), sfx("lift", [WINCH.at[0], 0.8, 1.5], 0.25 + 0.4 * d.pull), stageShake(0.08 * d.pull, 0.4));
    if (d.pull > 1.1) {
      // it tears the crank out of your hand and runs back
      d.pull = 0.1;
      d.r = Math.max(0, d.r - 0.16);
      d.slipT = 1;
      d.slips++;
      handFree(1, 0.15);
      d.grips = false;
      stageShake(0.4, 0.5);
      sfx("nightline", null, 0.8);
      nightSay(m, ["Let her turn! Pull when she comes round to you.", "Not against her. With her.", "Wait. I've got the other side of it."][Math.min(2, d.slips - 1)], 2.6);
      if (d.slips > 2) d.helps = true;
    }
    if (d.slipT > 0) WINCH.a -= dt * 14 * d.slipT;
    if (d.crank && !d.grips) ((d.grips = true), handTouch(1, { at: nightKnob, n: [0.35, 0.94, 0], form: "grip", along: [0, 0, 1] }, 0.25));
    if (!d.crank && d.grips) ((d.grips = false), handFree(1, 0.35));
    // nobody at it: he does it, slower
    d.idle = d.crank ? 0 : d.idle + dt;
    if (d.idle > 16 && !d.comes) ((d.comes = t), nightSay(m, "Then I'll turn. Hold on, out there!", 2.4), actorRun("man", [["call", p => p.sitting && personStand(p)], ["when", () => m.sit <= 0.02], ["walk", crossWay(m, 0.92, 0.72), 1.1, 1.3], ["look", [1.15, 0.9, 1.5]], ["signal", "nwinch"]])); // prettier-ignore
    if (d.comes && !d.his && !d.crank && (SCENES.flags.nwinch || t > d.comes + 12)) ((d.his = true), actorRun("man", [["set", "leanWant", 0.3], ["touch", 1, nightKnob(), [0, 0.5, -0.86], 0.4]]));
    if (d.his && d.crank) ((d.his = false), (d.comes = 0), (d.idle = 0), (SCENES.flags.nwinch = 0), (m.leanWant = 0), crossManDo("sit"));
    if (t > 9 && d.r > 0.2) once("near", () => stageSub("I can see your window. There's somebody in it. Hello, somebody.", nightVoice, 3.4));
    if (d.r > 0.62) once("nearer", () => stageSub("You're turning me. Don't stop turning me.", nightVoice, 2.6));
    nightReel(d);
    if (d.r < 1) return;
    SCENES.flags.nwinch = 0;
    sfx("hullhit", null, 0.45);
    sfx("locked", [-3.3, 1, 2.3], 1);
    stageShake(0.35, 0.6);
    L.winch.on = d.line = 0;
    handFree(1, 0.4);
    m.leanWant = 0;
    NIGHT.fly = null;
    HELM.aim[0] = HELM.aim[1] = 0;
    nightGo(J, "hatch");
  },
  // you cut it
  cutoff(d, t, dt, once, J) {
    once("snap", () => { d.line = 0; NIGHT.L.winch.on = 0; PLACE.night.cutter.hidden = false; sfx("nightline", null, 1); sfx("clank", null, 0.6); handFree(1, 0.4); d.push = [d.at[0], d.at[1], d.at[2]]; score("dread", 3); }); // prettier-ignore
    d.home = true;
    d.ta += dt * 1.2;
    const l = len3(...d.at); // prettier-ignore
    for (let i = 0; i < 3; i++) d.at[i] += (d.at[i] / l) * dt * Math.min(40, 2 + t * 6);
    if (t > 1.6) once("say", () => stageSub("The line's gone slack. ...Hello? The line's gone slack.", nightVoice, 3.2));
    if (t > 6) once("man", () => nightSay(nightMan(), "I've signed for things like that. I never had to hold the knife.", 3.4));
    if (t > 11) J.end("left");
  },
  // at the lock: the inner door, the wheel, and a hand
  hatch(d, t, dt, once, J) {
    const m = nightMan(), D = PLACE.kit.lock.door, h = PLACE.doors.hatch; // prettier-ignore
    once("in", () => { D.want = 1; crossLight(1.5, 2); actorRun("man", [["call", p => p.sitting && personStand(p)], ["when", () => m.sit <= 0.02], ["walk", crossWay(m, -2.0, 0.35), 0.95, 2.4], ["look", [-3.3, 1.2, 2.2]]]); }); // prettier-ignore
    if (t > 1.4) once("knock", () => (sfx("knock", h.at, 1), worldAfter(1.6, () => stageSub("It's stuck from my side. Everything's stuck from my side.", nightVoice, 3))));
    if (t > 26 && !d.wheel) once("he", () => {
      // (you let him do it)
      actorRun("man", [["walk", crossWay(m, -3.3, 1.35), 0.95, Math.PI / 2], ["touch", 1, [-3.2, 1.2, 2.18], [0, 0, -1], 0.6], ["wait", 1.6], ["rest", 1, 0.5], ["signal", "nopen"], ["walk", [[-3.3, 0.6], [-2.2, 0.35]], 0.9, 2.4], ["look", [-3.3, 1.2, 2.2]]]);
    });
    if (!d.wheel && !d.open && (SCENES.flags.nopen || t > 40)) ((SCENES.flags.nopen = 0), (d.wheel = d.open = true), doorSet(h, true), sfx("nighthiss", h.at, 0.8));
    if (d.reach && (d.reachT = (d.reachT || 0) + dt) > 14) return ((d.alone = true), nightGo(J, "help"));
    if (d.wheel && !d.open) FALL.turning && FALL.turning(dt);
    if (d.open && h.open > 0.8) once("see", () => { const p = d.guest; p.hidden = false; NIGHT.L.pod.on = 1; personLook(p, "you"); nightSay(p, "Nine hundred and forty one.", 2.2); worldAfter(1.2, () => actorRun("ikka", [["set", "leanWant", 0.16], ["hold", 1, [-0.04, 0.12, 0.5], [0.05, 0.12, 1], [-1, 0, 0], 0.8, 0.25]])); worldAfter(1.6, () => (d.reach = true)); }); // prettier-ignore
  },
  help(d, t, dt, once, J) {
    const p = d.guest;
    if (!d.alone) once("hand", () => handTouch(1, { at: () => p.arms[1].frame.p, n: () => [0, 0.2, -1], form: "take" }, 0.45));
    if (t > 0.9) once("up", () => {
      if (!d.alone) handFree(1, 0.8);
      const seat = { x: -4.9, z: -1.25, yaw: Math.PI / 2, h: 0.47 }, m = nightMan(); // prettier-ignore
      actorRun("ikka", [["rest", 1, 0.5], ["set", "leanWant", 0.1], ["call", q => q.sitting && personStand(q)], ["when", () => p.sit <= 0.02], ["walk", [[-3.3, 2.5], [-3.3, 1.7], [-3.3, 0.5], [-4.2, 0.1], [-4.9, -0.35]], 0.62, -Math.PI / 2], ["sit", seat], ["lap", 0, 0.8], ["lap", 1, 0.8], ["signal", "nsat"]]); // prettier-ignore
      personLook(m, () => p.head());
    });
    if (t > 3.6) once("floor", () => nightSay(p, "Floor. Look at that. It stays where it is.", 2.6));
    // the hatch is shut behind her
    if (p.pos[2] < 0.7 && t > 3) once("shut", () => { NIGHT.L.pod.on = 0; doorSet(PLACE.doors.hatch, false); worldAfter(1.4, () => ((PLACE.kit.lock.door.want = 0), (d.podGone = true), d.pod && (d.pod.hidden = true))); }); // prettier-ignore
    // he fetches the blanket off the hooks
    if (p.pos[2] < 0.6) once("lamp", () => (nightProp("hung", [-4.3, 1.68, -0.72], b => (nightLampShape(b, false), b(-0.003, 0.19, -0.003, 0.003, 0.72, 0.003, [0.3, 0.26, 0.22]))), (NIGHT.L.bunk.on = 1), sfx("switch", [-4.3, 1.6, -0.7], 0.4)));
    if (t > 5) once("cloth", () => { const m = nightMan(), W = [[-1.6, -0.6], [-1.1, -1.35]]; nightItem("nblanket", "nblanket", [-1.0, 1.25, -1.92], 0); actorRun("man", [["walk", W, 0.95, -Math.PI / 2], ["take", 1, "nblanket"], ["hold", 1, [-0.05, 0.08, 0.3], [0.2, 0, 1], [0, 1, 0], 0.4, 0.4], ["sfx", "cloth", 0.6], ["until", "nsat"], ["walk", [[-3, -0.25], [-4.15, -0.4]], 0.85, -2.35], ["set", "leanWant", 0.3], ["hold", 1, [-0.05, -0.1, 0.52], [0.1, -0.3, 1], [0, 1, 0], 0.8, 0.4], ["call", () => nightLap(d)], ["rest", 1, 0.6], ["set", "leanWant", 0.05], ["walk", [[-3.35, -0.75]], 0.6, 3.1], ["look", () => p.head()], ["signal", "nwarm"]]); }); // prettier-ignore
    if (SCENES.flags.nwarm || t > 34) ((SCENES.flags.nwarm = SCENES.flags.nsat = 0), nightGo(J, "ikka"));
  },
  ikka(d, t, dt, once, J) {
    const p = d.guest, m = nightMan(); // prettier-ignore
    if (t > 0.5) once("warm", () => (sfx("cloth", p.pos, 0.5), nightSay(p, "It's warm. ...I hate that. I'd got used to the idea.", 3)));
    if (t > 3.4) once("knows", () => personLook(p, () => m.head()));
    // (you go to her)
    if (t > 5 && (Math.hypot(BODY.x - p.pos[0], BODY.z - p.pos[2]) < 2.3 || t > 40)) once("talk", () => {
      const rub = [["touch", 0, [-5.02, 0.6, -0.86], [0, -1, 0], 0.7], ["touch", 1, [-4.8, 0.6, -0.86], [0, -1, 0], 0.7]], hang = ["set", "dropWant", 0.35], lie = () => { factSet("cross.ikka", "lied"); factAdd("cross.friend", 2); }; // prettier-ignore
      const key = [["take", 1, "nkey"], ["hold", 1, [-0.05, 0.14, 0.4], [0.1, 0.2, 1], [0, 1, 0], 0.8, 0.45], ["look", () => SCENES.items.nkey.F.p]]; // prettier-ignore
      nightItem("nkey", "nkey", [-4.9, 0.5, -1.2], 0, { hidden: true });
      const after = [["What do I owe you?", "owe"], ["You just switched off your own boat", "boat"], ["Say nothing", "still"]]; // prettier-ignore
      nightTalk(p, {
        start: "a",
        nodes: {
          a: { who: "ikka", act: rub, say: ["I know you. Not you, runner. Him.", "You signed for the ninth ring. No heat, twelve days. I took your paper past my own door to get it up there."], opts: [
            ["Let him answer", "truth"],
            ["He's the cook", "cook"],
            ["You were blown out of a boat. You're not seeing straight", "straight"],
          ] },
          truth: { act: [["look", null], hang, ["wait", 1.2], ["look", () => p.head()], ["set", "dropWant", 0.1]], who: "man", say: ["(He puts the blanket straight on her knees, and takes his hands away.)"], next: "t2", run: () => factSet("cross.ikka", "truth") },
          t2: { say: ["No answer. Well. That's one.", "My sister had the stove. We took turns, sitting near it. On the ninth day I had two turns."], next: "t3", run: () => worldAfter(0.1, () => 0) },
          t3: { opts: [["Say nothing", "t4"], ["He's going back to them. To the ones still there", "t5"]], say: ["He's thinner than his signature."] },
          t4: { say: ["...You do blankets well. For a man who never carried one."], next: "key" },
          t5: { say: ["Is he. On purpose? ...Then I've seen something. I'll tell the stove."], next: "key" },
          cook: { say: ["A cook. With those hands. He's never burnt himself in his life.", "All right. He's the cook. Tell the cook his ring was very cold."], run: lie, next: "key" },
          straight: { say: ["I'm seeing two of you, and I know both his faces. ...No. Leave it. It's your boat. He's whoever you say."], run: lie, next: "key" },
          key: { act: key, who: "ikka", say: ["Now. The three that took my tender are waiting up your road. In my tender, one of them.", "She's old. She goes to sleep when I tell her. Look out of your little window."], next: "lamp" },
          lamp: { run: () => nightTender(d), say: ["There. That's one that won't be coming."], opts: after },
          owe: { say: ["I've been owed things. It's no way to live. Take this instead."], next: "bye" },
          boat: { say: ["Eleven years I've had her. She'll think it's night. It is night. Here."], next: "bye" },
          still: { say: ["You're restful. Most people start telling me about their mother. Here."], next: "bye" },
          bye: { run: () => { gearGive("buoykey", 1); SCENES.items.nkey && ((SCENES.items.nkey.show = false)); actorRun("ikka", [["lap", 1, 0.8], ["look", "you"]]); }, say: ["Put me off at the ninth buoy. Yellow door. There's a stove in it.", () => (fact("cross.ikka") === "truth" ? "You'd be let in. Him too. He can stand." : "You'd be let in. Bring the cook. Tell him to bring his own pot.")].map(v => (typeof v === "function" ? v() : v)) }, // prettier-ignore
        },
      }, () => nightGo(J, "off9")); // prettier-ignore
    });
  },
  // the ninth buoy: a thump, and she gets up. You open for her, or she does it herself. She goes home through a yellow door
  off9(d, t, dt, once, J) {
    const p = d.guest, m = nightMan(), h = PLACE.doors.hatch; // prettier-ignore
    CROSS.speed += ((t < 5 ? 190 : t < 7 ? 6 : d.shutT ? d.speed0 || 46 : 6) - CROSS.speed) * Math.min(1, dt * 1.2);
    if (t > 1.5) once("near", () => nightSay(p, "That's my light. The one that's crooked. Slow, now. She doesn't like to be bumped.", 3.4));
    if (t > 7) once("thump", () => { sfx("hullhit", null, 0.4); sfx("locked", [-3.3, 1, 2.3], 0.9); stageShake(0.25, 0.5); if (d.mouth) d.mouth.hidden = true; nightBuoy(d); PLACE.kit.lock.door.want = 1; crossLight(1.3, 2); }); // prettier-ignore
    if (t > 7.6) once("up", () => {
      d.lap && (d.lap.hidden = true);
      nightItem("nblanket2", "nblanket", [-4.72, 0.56, -1.5], 0);
      actorRun("ikka", [["call", q => q.sitting && personStand(q)], ["when", () => p.sit <= 0.02], ["set", "leanWant", 0.1], ["walk", [[-4.9, -0.4], [-4.1, 0.25]], 0.62, 1.1], ["look", h.at], ["signal", "nup"]]);
    });
    if (SCENES.flags.nup) once("wait", () => ((SCENES.flags.nup = 0), (d.ask = t)));
    if (d.ask && t > d.ask + 13 && !d.wheel9) ((d.wheel9 = d.open9 = true), nightSay(p, "I know doors. Sit, sit.", 2), doorSet(h, true), sfx("nighthiss", h.at, 0.8));
    if (d.wheel9 && !d.open9) FALL.turning && FALL.turning(dt);
    if (d.open9 && h.open > 0.8) once("go", () => { NIGHT.L.pod.on = 1; actorRun("ikka", [["walk", [[-3.3, 0.8], [-3.3, 2.0], [-3.3, 3.15]], 0.7, -Math.PI / 2], ["look", "you"], ["wait", 0.4], ["signal", "nhome"]]); }); // prettier-ignore
    if (SCENES.flags.nhome) once("home", () => ((SCENES.flags.nhome = 0), (d.homeT = t), nightSay(p, "Nine hundred and forty two. That's me home. Go on, then.", 3)));
    if (d.homeT && !d.shutT && (d.shutBy || t > d.homeT + 9)) ((d.shutT = t), doorSet(h, false), sfx("doorShut", [-3.3, 1, 2.3], 0.8));
    if (d.shutT && t > d.shutT + 1.4) once("gone", () => { nightGuestsAway(); d.buoy.hidden = true; NIGHT.L.pod.on = NIGHT.L.bunk.on = 0; PLACE.kit.lock.door.want = 0; crossLight(1, 3); sfx("knock", [-3.3, 1, 2.3], 0.6); actorRun("man", [["call", q => q.sitting && personStand(q)], ["when", () => m.sit <= 0.02], ["walk", crossWay(m, -4.25, -0.75), 0.85, -2.2], ["set", "leanWant", 0.3], ["grab", 1, "nblanket2", 0.8], ["set", "leanWant", 0], ["walk", [[-3, -0.3], [-1.1, -0.6], [-1.1, -1.35]], 0.9, -Math.PI / 2], ["stow", 1, "nblanket2"], ["sfx", "cloth", 0.5], ["signal", "nput"]]); }); // prettier-ignore
    if (d.shutT && t > d.shutT + 3.4) once("man", () => nightSay(m, fact("cross.ikka") === "truth" ? "She had two turns, on the ninth day. You heard that. ...I'd like you to remember it too. In case." : "Thank you. Don't do that again. ...Thank you.", 4.2));
    if (d.shutT && ((SCENES.flags.nput && t > d.shutT + 8) || t > d.shutT + 26)) ((SCENES.flags.nput = 0), J.end("in"));
    if (t > 90) J.end("in");
  },
}; // prettier-ignore
// the radio's switch, from the seat: it is under your hand there
function nightDial(J) {
  const d = J.d, ready = HELM.on && HELM.k >= 1 && d.t > (d.step === "call" ? 5 : 1.5) && !TALK.on; // prettier-ignore
  if (ready && !NIGHT.act) nightDo("Answer the radio", { secs: 0.5, done: k => k && nightAnswer(J) });
  if (!ready && NIGHT.act) (STAGE.act === NIGHT.act && stageActStop(), (NIGHT.act = null));
}
// how straight her nose points at a spot off the ship: 1 is right at it
function nightOnIt(p) {
  const H = HELM, l = len3(...p) || 1, c = Math.cos(H.aim[1]); // prettier-ignore
  return (Math.cos(H.aim[0]) * c * p[0] + Math.sin(H.aim[1]) * p[1] + Math.sin(H.aim[0]) * c * p[2]) / l;
}
const nightAhead = far => { const H = HELM, c = Math.cos(H.aim[1]), S = SPACE.ship.at; return [S[0] + Math.cos(H.aim[0]) * c * far, S[1] + Math.sin(H.aim[1]) * far, S[2] + Math.sin(H.aim[0]) * c * far]; }; // prettier-ignore
// the trigger, once a pull
function nightTrig() {
  const down = HELM.on && (HELM.trig || HELM.heavy || KEYS.KeyJ), was = NIGHT.trig; // prettier-ignore
  NIGHT.trig = !!down;
  return down && !was;
}
const nightKnob = () => [WINCH.at[0] - Math.sin(WINCH.a) * WINCH.arm, WINCH.at[1] + Math.cos(WINCH.a) * WINCH.arm, 1.46 - 0.235];
const NIGHT_SLIT = { at: [CRAWL.x, 0.47, -1.99], dir: [0, 0.02, -1], cone: 95, power: 1.1, reach: 0.9, burn: [1, 0.66, 0.38], fill: 0.2 };
CROSS_TICKS.push(() => {
  const l = WATCH.crawl && WATCH.crawl.slit, c = PLACE.night && PLACE.night.case; // prettier-ignore
  if (!l || !c) return;
  const lit = c.on > 0.004, q = lit ? c : NIGHT_SLIT; // prettier-ignore
  for (const n of ["at", "dir", "burn"]) for (let i = 0; i < 3; i++) l[n][i] = q[n][i];
  l.cone = q.cone;
  l.power = q.power;
  l.reach = q.reach;
  l.fill = q.fill;
  if (lit || l.lent) l.on = c.on;
  l.lent = lit;
});
CROSS_TICKS.push(() => { const m = PLACE.night && PLACE.night.drum; m && (spacePose(m.mat, WINCH.at[0], WINCH.at[1], 1.46, 0, 0, 0), adSpinZ(m.mat, WINCH.a)); }); // prettier-ignore
function nightAnswer(J) {
  if (J.d.step !== "call" && J.d.step !== "wait") return;
  J.take();
  nightGo(J, "ask");
}
// (your aim is drawn to a point off the ship, softly; your own hand is stronger)
function nightAimAt(p, dt) {
  const H = HELM, l = len3(...p) || 1, k = 1 - Math.exp(-(Math.abs(H.mx) > 0.002 ? 0.2 : 2) * dt); // prettier-ignore
  H.aim[0] += spTurn(Math.atan2(p[2], p[0]) - H.aim[0]) * k;
  H.aim[1] += (Math.asin(clamp(p[1] / l, -0.95, 0.95)) - H.aim[1]) * k;
}
// white light from outside falls in through the glass
const nightLightIn = k => NIGHT.L && (NIGHT.L.beam.on = k);
// one round: past it, or into p
function nightShot(d, wide, p = null) {
  const S = SPACE.ship, to = p ? [0, 1, 2].map(i => p[i] - S.at[i]) : [d.at[0] - wide * 1.4, d.at[1] + wide, d.at[2]], v = vec.unit(to), f = S.mat; // prettier-ignore
  for (const q of [-1, 1]) spShotNew(S.at[0] + f[0] * 3 + f[8] * q, S.at[1] - 0.6, S.at[2] + f[2] * 3 + f[10] * q, v[0], v[1], v[2], 220, 0.3, [1, 0.6, 0.25], true);
  sfx("shipgun", null, 0.9);
  sfx("hullhit", null, 0.3);
}
// off and away: everything out there falls behind
function nightRunOff(d, t, dt) {
  d.home = true;
  d.hold = false;
  const f = Math.min(150, 20 + t * 45);
  d.at[0] -= f * dt;
  d.at[2] += f * 0.5 * dt;
  if (d.white && t > 0.6) d.white = Math.max(0.0001, d.white - dt * 0.35);
  nightLightIn(d.white || 0);
  CROSS.speed += ((d.speed0 || 46) * 1.4 - CROSS.speed) * Math.min(1, dt * 0.8);
}
// the pod comes in on the line to her side (d.r 0..1): out in space, along the ship
function nightReel(d) {
  const S = SPACE.ship, k = smooth(d.r), M = S.mat, L = [-3.3 - HELM_EYE[0], -0.2, 4.6], by = [WINCH.at[0] + 0.3 - HELM_EYE[0], 0.1, 11], u = (d.local = d.u0.map((v, i) => { const a = lerp(v, by[i], Math.min(1, k * 1.5)), b = lerp(by[i], L[i], clamp((k - 0.62) / 0.38, 0, 1)); return k < 0.62 ? a : k > 0.67 ? b : lerp(a, b, (k - 0.62) / 0.05); })); // prettier-ignore
  for (let i = 0; i < 3; i++) d.at[i] = M[i] * u[0] + M[4 + i] * u[1] + M[8 + i] * u[2];
  d.reel = { yaw: S.yaw - Math.PI / 2 + (1 - k) * 0.9 };
}
Object.assign(ITEM_SHAPES, {
  nblanket: m => { m.box(-0.13, -0.2, -0.03, 0.13, 0.04, 0.03, [0.4, 0.24, 0.17], { kind: "cloth" }); m.box(-0.12, -0.17, -0.042, 0.12, 0.05, 0.042, [0.44, 0.27, 0.19], { kind: "cloth" }); m.box(-0.13, -0.1, -0.044, 0.13, -0.07, 0.044, [0.62, 0.52, 0.34], { kind: "cloth" }); }, // prettier-ignore
  nkey: m => { m.box(-0.035, -0.012, -0.02, 0.035, 0.012, 0.02, [0.2, 0.2, 0.22], { wear: 1 }); m.box(-0.026, 0.012, -0.012, -0.006, 0.015, 0.012, [1, 0.5, 0.16], { glow: 0.4, lampless: true }); m.box(0.006, 0.012, -0.012, 0.026, 0.016, 0.012, [0.66, 0.2, 0.1]); m.box(0.035, -0.003, -0.012, 0.075, 0.003, 0.012, [0.86, 0.66, 0.16], { wear: 0.8 }); }, // prettier-ignore
});
Object.assign(HOLDS, { nblanket: { at: [0, 0.07, 0.04], y: [0, 0, -1], z: [0, 1, 0], curl: 0.5, grip: "palm" }, nkey: { at: [0, 0.08, 0.03], y: [0, 0, 1], z: [0, 1, 0], curl: 0.35, grip: "palm" } }); // prettier-ignore
// the inside of the pod, behind the hatch: one seat, one lamp, a wall scratched full of strokes
function nightMouth(d) {
  const P = PLACE, INK = [0.13, 0.12, 0.14], PAD = [0.3, 0.2, 0.15]; // prettier-ignore
  d.mouth = nightProp("mouth", [-3.3, 0, 2.39], b => {
    b(-0.66, -0.06, 0, 0.66, 0.0, 1.6, INK); b(-0.66, 2.0, 0, 0.66, 2.08, 1.6, INK); b(-0.7, 0, 1.52, 0.7, 2.05, 1.6, [0.2, 0.17, 0.16], { wear: 1 });
    for (const q of [-1, 1]) { b(q * 0.66 - 0.04, 0, 0, q * 0.66 + 0.04, 2.05, 1.6, INK); for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) b(q * 0.6 - 0.035, 0.12 + j * 0.46, 0.12 + i * 0.7, q * 0.6 + 0.035, 0.54 + j * 0.46, 0.76 + i * 0.7, PAD.map(v => v * (0.8 + 0.3 * hash(i + j * 3 + q))), { kind: "cloth" }); }
    b(-0.32, 0, 0.9, 0.32, 0.4, 1.5, [0.22, 0.2, 0.21], { wear: 1 }); b(-0.3, 0.4, 0.88, 0.3, 0.45, 1.5, PAD, { kind: "cloth" }); b(-0.28, 0.5, 1.42, 0.28, 1.3, 1.5, PAD, { kind: "cloth" });
    b(-0.12, 1.86, 0.5, 0.12, 1.92, 0.66, [1, 0.36, 0.12], { glow: 0.4, lampless: true });
    for (let i = 0; i < 46; i++) b(-0.46 + (i % 23) * 0.04, 1.42 + Math.floor(i / 23) * 0.14, 1.512, -0.454 + (i % 23) * 0.04, 1.51 + Math.floor(i / 23) * 0.14, 1.519, [0.62, 0.56, 0.5]);
  }); // prettier-ignore
  NIGHT.L = P.night;
  nightGuest({ id: "ikka", name: "Ikka", voice: nightVoice.voice, look: { ...FOLK_IKKA }, x: -3.3, z: 1.6, yaw: -Math.PI / 2, stance: { stoop: 0.2 } }, p => {
    personSeated(p, { x: -3.3, z: 3.42, yaw: -Math.PI / 2, h: 0.45 });
    d.guest = p;
  });
}
const FOLK_IKKA = { h: 1.6, fat: -0.3, broad: 0.95, fem: true, skin: 8, hair: [0.72, 0.71, 0.7], style: "bun", chin: "pointed", nose: "straight", gaunt: 0.6, top: "jacket", suit: [0.5, 0.36, 0.16], under: [0.3, 0.32, 0.34], patch: [0.26, 0.26, 0.3], dark: [0.24, 0.2, 0.18] };
FOLK.ikka = { name: "Ikka", voice: nightVoice.voice, look: FOLK_IKKA }; // (so her body is carved while the menu stands there)
// the ninth buoy, behind the hatch: a short worn way, a yellow door that stands open a hand wide, and the stove behind it
function nightBuoy(d) {
  const INK = [0.13, 0.12, 0.14], YEL = [0.78, 0.56, 0.12], o = { wear: 1 }; // prettier-ignore
  d.buoy = nightProp("buoy", [-3.3, 0, 2.39], b => {
    b(-0.7, -0.06, 0, 0.7, 0, 2.6, [0.24, 0.23, 0.24], o); b(-0.7, 2.0, 0, 0.7, 2.08, 2.6, INK);
    for (const q of [-1, 1]) { b(q * 0.7 - 0.05, 0, 0, q * 0.7 + 0.05, 2.05, 2.6, INK, o); for (let i = 0; i < 3; i++) b(q * 0.63 - 0.02, 0, 0.3 + i * 0.8, q * 0.63 + 0.02, 2.0, 0.42 + i * 0.8, [0.34, 0.26, 0.16], o); b(q * 0.62 - 0.02, 1.0, 0.1, q * 0.62 + 0.02, 1.04, 2.4, [0.5, 0.36, 0.2], o); }
    b(-0.7, 0, 2.58, 0.7, 2.05, 2.62, [1, 0.62, 0.26], { glow: 0.5, lampless: true });
    b(-0.62, 0.02, 1.86, 0.36, 1.96, 1.92, YEL, { ...o, turn: [0, 0.32, 0], pivot: [-0.62, 0, 1.9] });
    b(-0.3, 1.36, 1.846, -0.12, 1.4, 1.852, INK, { turn: [0, 0.32, 0], pivot: [-0.62, 0, 1.9] }); b(-0.3, 1.5, 1.846, -0.12, 1.54, 1.852, INK, { turn: [0, 0.32, 0], pivot: [-0.62, 0, 1.9] }); b(-0.3, 1.38, 1.846, -0.26, 1.52, 1.852, INK, { turn: [0, 0.32, 0], pivot: [-0.62, 0, 1.9] }); b(-0.16, 1.2, 1.846, -0.12, 1.54, 1.852, INK, { turn: [0, 0.32, 0], pivot: [-0.62, 0, 1.9] }); // (a nine)
    b(-0.12, 1.9, 0.5, 0.12, 1.95, 0.66, [1, 0.6, 0.26], { glow: 0.5, lampless: true });
  }); // prettier-ignore
}
// the blanket over her knees
function nightLap(d) {
  const it = SCENES.items.nblanket;
  if (it) { if (it.by) it.by.arms[it.arm].holding = null; it.by = null; it.show = false; } // prettier-ignore
  sfx("cloth", [-4.9, 0.6, -1], 0.6);
  d.lap = nightProp("lap", [-4.9, 0, -1.25], b => { const c = [0.42, 0.25, 0.18], o = { kind: "cloth" }; b(-0.27, 0.6, 0.02, 0.27, 0.625, 0.5, c, o); b(-0.28, 0.24, 0.49, 0.28, 0.62, 0.52, c.map(v => v * 0.92), o); for (const q of [-1, 1]) b(q * 0.275 - 0.012, 0.4, 0.04, q * 0.275 + 0.012, 0.615, 0.51, c.map(v => v * 0.85), o); b(-0.285, 0.3, 0.522, 0.285, 0.34, 0.526, [0.62, 0.52, 0.34], o); }); // prettier-ignore
}
// three lamps far ahead in the slot; one of them goes out
function nightTender(d) {
  d.tender = 0.001;
  sfx("switch", [-4.9, 0.7, -0.9], 0.8);
  worldAfter(1.4, () => sfx("nighttone", null, 0.3));
}
function nightTenderDraw(time, d) {
  if (!d.tender) return;
  d.tender += 0.016;
  const S = SPACE.ship.at, k = Math.min(1, d.tender * 2) * clamp((9 - d.tender) / 2, 0, 1); // prettier-ignore
  for (let i = 0; i < 3; i++) { const on = i === 1 ? (d.tender < 2 ? 1 : d.tender < 2.6 ? (Math.sin(d.tender * 60) > 0 ? 0.7 : 0.1) : 0) : 1, p = [S[0] - 40 + i * 42, S[1] + 74 + i * 9, S[2] - 700]; spaceSprite(0, ...p, ...p, 17, 2.6 * k * on, 0.5 * k * on, 0.24 * k * on, 1); } // prettier-ignore
}
function nightGuestsAway() {
  for (const p of NIGHT.guests || []) ((PLACE.movers = PLACE.movers.filter(m => m.who !== p)), PEOPLE.includes(p) && PEOPLE.splice(PEOPLE.indexOf(p), 1), delete SCENES.actors[p.id]);
  NIGHT.guests = [];
}
const nightRings = () => { const d = NIGHT.J && NIGHT.J.d; return !!d && !HELM.on && ((d.step === "call" && d.t > 2) || (d.step === "wait" && d.t > 1)); }; // prettier-ignore
addCrossJob("voice", {
  watch: 2,
  order: 6,
  line: J => ({ call: "Somebody is on the radio", ask: "", go: HELM.on ? "" : "Take the helm", fly: "The small lamp, on the cold side", winch: "Bring her in: the winch, under the window", hatch: "Turn the wheel", ikka: "She's by the stove", off9: NIGHT.J && NIGHT.J.d.ask && !NIGHT.J.d.wheel9 ? "Let her out" : "" })[NIGHT.J && NIGHT.J.d.step] || "",
  wait: 70,
  mark: J => (J.d.step === "call" ? NIGHT_RADIO : J.d.step === "hatch" ? [-3.3, 1.1, 2.2] : J.d.step === "winch" ? [WINCH.at[0], 0.95, 1.3] : J.d.step === "go" && !HELM.on ? [0.9, 1.2, 0] : null),
  sign: J => {
    J.d = { place: PLACE, bait: nightBaited(), asked: 0 };
    factSet("cross.voiceWas", J.d.bait ? "bait" : "real");
    NIGHT.L = PLACE.night;
    nightGo(J, "call");
  },
  tick: (dt, J) => nightRun(J, NIGHT_VOICE, dt),
  draw: (time, J) => (nightVoiceDraw(time, J), nightTenderDraw(time, J.d)),
  uses: [
    { at: () => NIGHT_RADIO, near: 1.5, name: "The radio", say: () => (nightRings() ? "Answer it" : ""), go: () => nightAnswer(NIGHT.J), say2: () => (nightRings() ? "Switch it off" : ""), go2: () => (NIGHT.J.take(), (NIGHT.J.d.how = NIGHT.J.d.how || ""), nightGo(NIGHT.J, "off")) },
    { at: () => WINCH.cut, near: 1.7, name: "The line cutter", say: () => (NIGHT.J && NIGHT.J.d.step === "winch" && NIGHT.J.d.r < 0.9 ? "Cut the line" : ""), touch: { at: WINCH.cut, n: [0, 0, -1], form: "grip", hold: 0.3 }, go: () => ((PLACE.night.cutter.hidden = true), nightGo(NIGHT.J, "cutoff")) },
    { at: () => [-3.32, 1.12, 2.24], near: 2, name: "The hatch", say: () => { const d = NIGHT.J && NIGHT.J.d; return !d || d.step !== "off9" || PLACE.kit.lock.door.open < 0.95 ? "" : d.ask && !d.wheel9 ? "Turn the wheel" : d.homeT && !d.shutT && d.t > d.homeT + 2 ? "Shut it behind her" : ""; }, go: () => { const d = NIGHT.J.d, h = PLACE.doors.hatch; if (d.homeT) return void (d.shutBy = true); d.wheel9 = true; hatchTurn(h, -1, () => { d.open9 = true; doorSet(h, true); sfx("nighthiss", h.at, 0.8); }, 1.6); } },
    { at: () => [-3.32, 1.12, 2.24], near: 2, name: "The hatch", say: () => { const J = NIGHT.J; return J && J.d.step === "hatch" && J.d.t > 1 && !J.d.wheel && J.d.guest && PLACE.kit.lock.door.open > 0.95 ? "Turn the wheel" : ""; }, go: () => { const d = NIGHT.J.d, h = PLACE.doors.hatch; d.wheel = true; hatchTurn(h, -1, () => { d.open = true; doorSet(h, true); sfx("nighthiss", h.at, 0.8); }, 2.2); } },
    { at: () => (NIGHT.J && NIGHT.J.d.guest ? NIGHT.J.d.guest.arms[1].frame.p : [0, -9, 0]), near: 2.4, name: "Her hand", say: () => (NIGHT.J && NIGHT.J.d.step === "hatch" && NIGHT.J.d.reach ? "Take her hand" : ""), go: () => nightGo(NIGHT.J, "help") },
  ],
  pass: J => (nightGo(J, "off"), nightSay(nightMan(), "It's stopped.", 2)),
  ends: {
    in: { friend: 2, facts: { "cross.lighter": true } },
    called: { friend: 1, facts: { "cross.lighter": false } },
    left: { friend: -1 },
    caught: { friend: 0, facts: { "cross.lighter": false } },
    sprung: { friend: 1, facts: { "cross.lighter": true } },
    slipped: { friend: 1 },
  },
  stop: J => {
    const d = J.d, S = PLACE.space, h = PLACE.doors.hatch; // prettier-ignore
    if (PLACE.night) (PLACE.night.winch.on = 0), (PLACE.night.cutter.hidden = false);
    if (d.pod) S.things = S.things.filter(t => t !== d.pod && t !== d.wreck && t !== d.boats);
    if (d.speed0) CROSS.speed = d.speed0;
    if (d.wheel && h.want) doorSet(h, false);
    HELM.aim[0] = clamp(spTurn(HELM.aim[0]), -0.3, 0.3);
    nightClear();
  },
}); // prettier-ignore
// ================= IT HUMS =================
// Third watch. He sleeps at the helm, the case stands on the little table, and it says your name. It is old, it wants to know things, it is not evil and not kind.
const nightCase = { id: "nightcase", name: "The case", at: [-2.375, 0.95, -1.85], voice: VOICES.nightcase };
const NIGHT_HEARD = {
  bought: "You paid what was asked for the loud thing at your side. I heard the coins. You did not like it, and you did it.",
  haggled: "You talked a man down, for the loud thing at your side. Then you were sorry for him. That was in the gap, after.",
  stolen: "Nobody saw you take the loud thing at your side. You have walked lighter on that foot since.",
  force: "The man you had the loud thing from was afraid. His heart was louder than I am.",
  blackmail: "You said one quiet sentence to a man, and he gave you the loud thing. Which sentence was it?",
  own: "The loud thing at your side was always yours. You carry it like an arm.",
};
const NIGHT_FROM = {
  hauler: "You lift your feet as if there were always one more step.",
  fallen: "You fold your jacket with the label inside.",
  guard: "You sleep with your face to the door.",
  thief: "You count who is in a room before you go in. You count me.",
  choir: "You breathe on four. Somebody taught you four.",
  tinker: "You looked at my hinges before you looked at me.",
};
const NIGHT_SLEEP = {
  debt: "And you say a number in your sleep. It never gets smaller.",
  blame: "And you say one thing in your sleep. It was already broken.",
  chosen: "And you say nothing in your sleep. People who were chased talk. You walked.",
};
// what lies on the table, spilled: it moves when the case hums. 0 as it fell, 1 rings, 2 the fleet, 3 what waits up the lane
function* nightGrains(d) {
  const c = fact("cross.salt") || fact("cross.job.pot") === "shared" ? [0.95, 0.94, 0.9] : [0.62, 0.56, 0.48], o = { kind: "cloth", rim: 0, noShadow: true }; // prettier-ignore
  const lay = [
    i => { const a = hash(i) * 6.283, r = 0.16 * hash(i * 3.1) ** 0.7; return [Math.cos(a) * r * 0.8, Math.sin(a) * r * 1.3]; },
    i => { const n = i % 4, a = i * 2.399, r = 0.03 + n * 0.034; return [Math.cos(a) * r, Math.sin(a) * r]; },
    i => { const n = Math.floor(i / 9), h = hash(n * 7.7), a = -0.5 + hash(n * 3.3) * 0.2; return [(h - 0.5) * 0.26 + (i % 9) * 0.0045 * Math.sin(a) * 0.4, (hash(n * 1.9) - 0.5) * 0.44 + (i % 9) * 0.0065]; },
    i => { const w = fact("cross.lighter") === true ? 2 : 3; if (i < 78) { const a = i * 2.399, r = 0.017 * hash(i) ** 0.5; const p = [[0.06, 0.13], [-0.045, 0.16], [0.01, 0.2]][i % w]; return [p[0] + Math.cos(a) * r, p[1] + Math.sin(a) * r]; } if (i < 130) { const u = (i - 78) / 52; return [0.012 * Math.sin(u * 40) + 0.015, 0.02 + u * 0.07 + 0.012 * hash(i)]; } const u = (i - 130) / 80; return [-0.01 + 0.006 * (hash(i) - 0.5), -0.2 + u * 0.19]; }, // (a line that is you, a broken hull, and what lies behind it)
  ]; // prettier-ignore
  d.grains = [];
  for (const f of lay) {
    d.grains.push(nightProp("grains" + d.grains.length, NTP(-0.13, -0.03, 0), b => { for (let i = 0; i < 210; i++) { const [u, r] = f(i), s = 0.0016 + 0.0016 * hash(i * 5.3); b(r - s, 0.0002, -u - s, r + s, 0.001 + s, -u + s, c, o); } }, { hidden: d.grains.length > 0 })); // prettier-ignore
    yield;
  }
}
function nightPattern(d, n) {
  if (!d.grains || d.shape === n) return;
  d.shape = n;
  d.jump = 0.5;
  sfx("nightsalt", d.grains[0].at, 1);
}
function* nightCaseThings(d) {
  const at = NTP(0.1, -0.03, 0.002), c = [0.4, 0.3, 0.19], b0 = [0.16, 0.12, 0.11], cl = { kind: "cloth" }, st = { kind: "rubber" }; // prettier-ignore
  d.box = nightProp("case", at, b => {
    for (const q of [-1, 1]) { b(q * 0.15 - 0.012, 0, -0.105, q * 0.15 + 0.012, 0.15, 0.105, c, cl); b(-0.16, 0, q * 0.1 - 0.01, 0.16, 0.15, q * 0.1 + 0.01, c, cl); }
    b(-0.15, 0, -0.1, 0.15, 0.012, 0.1, b0);
    b(-0.135, 0.012, -0.088, 0.135, 0.09, 0.088, [0.95, 0.97, 1], { glow: 0.95, lampless: true }); // (seen only when it is open)
    for (const x of [-0.1, 0.07]) b(x, 0, 0.11, x + 0.024, 0.15, 0.1135, b0, st);
    b(-0.03, 0.09, 0.11, 0.02, 0.135, 0.122, [0.5, 0.17, 0.12], st);
    b(-0.164, 0.142, -0.113, 0.164, 0.152, 0.113, [0.24, 0.2, 0.17], { wear: 1 });
  }); // prettier-ignore
  d.lid = nightProp("caselid", at, b => { b(-0.16, 0, 0, 0.16, 0.03, 0.22, c, cl); for (const x of [-0.1, 0.07]) b(x, -0.002, 0.0, x + 0.024, 0.0335, 0.223, b0, st); b(-0.152, -0.004, 0.006, 0.152, 0, 0.214, [0.2, 0.2, 0.22], { wear: 1 }); }); // prettier-ignore
  yield;
  yield* nightGrains(d);
  d.cloth = nightProp("casecloth", at, b => { const k = [0.42, 0.25, 0.18], o = { kind: "cloth" }; b(-0.2, 0.19, -0.14, 0.2, 0.2, 0.15, k, o); b(-0.21, 0.01, 0.14, 0.21, 0.195, 0.155, k.map(v => v * 0.92), { ...o }); for (const q of [-1, 1]) b(q * 0.2 - 0.008, 0.02, -0.14, q * 0.2 + 0.008, 0.195, 0.15, k.map(v => v * 0.85), o); b(-0.212, 0.06, 0.1555, 0.212, 0.09, 0.158, [0.62, 0.52, 0.34], o); }, { hidden: true }); // prettier-ignore
}
const nightLid = d => { const o = d.lift || 0, p = NTP(0.21, -0.03, 0.155), c = Math.cos(o * 1.9), s = Math.sin(o * 1.9); nightLay(d.lid, p, [1, 0, 0], [0, c, -s], [0, s, c]); }; // prettier-ignore
// its own clock: the ticking, the hum, the lamps that go with it
function nightHums(dt, J) {
  const d = J.d, L = NIGHT.L; // prettier-ignore
  if (!d.lid || !L) return;
  nightLid(d);
  d.hum = (d.hum || 0) + clamp((d.humTo || 0) - (d.hum || 0), -dt * 0.5, dt * 0.25);
  if ((d.tk = (d.tk || 0) - dt) < 0 && !d.still) ((d.tk = lerp(1.6, 0.42, d.hum)), sfx("nighttick", d.box.at, 0.35 + 0.3 * d.hum));
  if (d.hum > 0.2 && (d.tn = (d.tn || 0) - dt) < 0) ((d.tn = 4.6), sfx("nighttone", d.box.at, d.hum * 0.8));
  const wave = 0.5 + 0.5 * Math.sin(time * 2.1); // prettier-ignore
  L.case.on = d.lift ? 0.3 + d.lift * 1.5 : 0;
  d.warmK = (d.warmK || 0) + clamp((d.warm || 0) - (d.warmK || 0), -dt, dt * 0.6);
  L.table.on = Math.max(clamp(d.hum * (0.32 + 0.14 * wave), 0, 1), d.warmK);
  if (d.jump > 0) {
    // they hop, and lie differently
    const was = d.jump; // prettier-ignore
    d.jump -= dt;
    d.grains.forEach((g, i) => ((g.hidden = i !== (d.jump > 0.22 ? (d.last ?? 0) : d.shape)), (g.mat[13] = NT.c[1] + 0.0005 + Math.max(0, d.jump) * 0.012 * Math.abs(Math.sin(time * 70)))));
    if (was > 0.22 && d.jump <= 0.22) d.last = d.shape;
  }
}
// ---- what you can do with it, whenever you are near: lift the lid (it is as heavy as it is), or bring him the blanket off the hooks and lay it over it
const NIGHT_HOOKS = [-1.0, 1.3, -1.95];
function nightCaseHands(d, J, awake) {
  if (!d.cloth || !awake || TALK.on) return;
  const by = len2(BODY.x - d.box.at[0], BODY.z - d.box.at[2]) < 1.35, want = d.carry ? "cover" : "lid"; // prettier-ignore
  if (d.act !== want || (NIGHT.act && STAGE.act !== NIGHT.act) || !NIGHT.act) {
    d.act = want;
    if (want === "lid") {
      const lip = s => () => { const M = d.lid.mat, p = [0, 1, 2].map(i => M[12 + i] + M[8 + i] * 0.215 + M[4 + i] * 0.012); p[0] += s * 0.09; return p; }; // prettier-ignore
      nightDo("Lift the lid", { at: () => { const p = d.box.at; if (d.step === "call" && !BODY.pose && !d.lids && USE_CAM.pitch > -0.5) return [0, -9, 0]; return [p[0], p[1] + 0.14, p[2] + 0.1]; }, near: 1.35, secs: 2.6, tick: (k, on) => { if (on && !d.lids) { J.take(); d.lids = true; for (const s of [-1, 1]) handTouch(s, { at: lip(s), n: () => [0, 0.9, 0.4], form: "take" }, 0.4); score("none", 0.6); crossLight(0.12, 1.4); sfx("nightopen", d.box.at, 0.7); } if (!on && d.lids && k < 0.02) { d.lids = false; for (const s of [-1, 1]) handFree(s, 0.4); crossLight(0.55, 2); } d.lift = 0.72 * smooth(k); }, done: k => { if (!k) return; d.how = "open"; scoreHit("reveal"); nightGo(J, "open"); } }); // prettier-ignore
    } else nightDo("Lay it over the case", { at: () => d.box.at, near: 1.5, secs: 1.2, tick: k => (d.over = k), done: k => { if (!k) return; d.how = "cover"; nightGo(J, "cover"); } }); // prettier-ignore
  }
  if (!d.carry) return;
  // in your arms, then over it
  const e = USE_CAM.eye, c = Math.cos(BODY.yaw), s = Math.sin(BODY.yaw), k = smooth(d.over || 0), b = d.box.at, p = [e[0] + c * 0.42, e[1] - 0.52, e[2] + s * 0.42]; // prettier-ignore
  const x = [-s, 0, c], z = [-c, 0, -s], y = [0, 1, 0], q = vec.mix(p, b, k); // prettier-ignore
  q[1] += Math.sin(Math.PI * k) * 0.22;
  nightLay(d.cloth, q, vec.unit(vec.mix(x, [1, 0, 0], k)), y.map(v => v * lerp(0.4, 1, k)), vec.unit(vec.mix(z, [0, 0, 1], k)));
  for (const h of [-1, 1]) if (!HANDS.arms[h].goal) handTouch(h, { at: () => { const M = d.cloth.mat; return [0, 1, 2].map(i => M[12 + i] + M[i] * h * 0.19 + M[4 + i] * 0.2 + M[8 + i] * 0.1); }, n: [0, 1, 0.2], form: "take" }, 0.4); // prettier-ignore
}
const nightLoose = () => { const J = NIGHT.J, d = J && J.id === "hums" && J.d; return d && d.cloth && (d.step === "free" || (d.step === "call" && d.t > 9)) ? d : null; }; // prettier-ignore
const NIGHT_HUMS = {
  call(d, t, dt, once, J) {
    const m = nightMan();
    once("set", () => {
      nightLingerDrop();
      nightTable();
      NIGHT.L = PLACE.night;
      crossManDo("sleep");
      const it = SCENES.items.hispack;
      d.pack = it && it.show !== false;
      if (it) it.show = false;
      NIGHT.making = nightCaseThings(d);
    });
    if (!d.cloth) return;
    if (t > 3) d.humTo = Math.min(0.55, (t - 3) * 0.05);
    if (t > 6) once("dim", () => (nightLight(0.55, 5), score("dread", 5)));
    if (t > 9) once("name", () => stageSub(youName() + ".", nightCase, 2.2));
    if (t > 15) once("hop", () => nightPattern(d, 1));
    if (t > 24) once("name2", () => stageSub(youName() + ". He is asleep. You are not.", nightCase, 3));
    if (t > 45) once("name3", () => stageSub("I can wait. I am good at it.", nightCase, 3));
    nightCaseHands(d, J, t > 9);
  },
  sit(d, t, dt, once, J) {
    once("sit", () => ((NIGHT.seat = true), nightSit()));
    d.humTo = 0.7;
    if (t > 1.4) nightLook(d.box.at, 0.3);
    if (t > 3) nightGo(J, "talk");
  },
  talk(d, t, dt, once, J) {
    d.humTo = 0.75;
    once("talk", () => {
      const heard = NIGHT_HEARD[fact("story.gunHow")], from = NIGHT_FROM[fact("you.from")] || "You stop at every door before you go through it.", sleep = NIGHT_SLEEP[fact("you.why")], owes = { hob: "And there is a man who let your rent go. You think of him when you count money.", crew: "And there is somebody old who went ahead of you and did not come back. You still walk on their side of the stairs.", nobody: "And nobody helped you, once. You have kept the list." }[fact("you.owes")]; // prettier-ignore
      const P = n => () => nightPattern(d, n), how = n => () => (d.how = n), told = k => () => (factSet("cross.told", k), (d.how = "answer")); // prettier-ignore
      PUT_ONCE.clear();
      const asks = [askOnce("nhwhat", "What are you?", "what"), askOnce("nhwant", "What do you want?", "want"), askOnce("nhhim", "Does he know you talk?", "him"), ["Ask me, then", "ask"], ["Say nothing more", "still"]]; // prettier-ignore
      talkOpen(nightCase, {
        start: "a",
        nodes: {
          a: { say: ["That is what they call you. I have been saying it to myself, to get it right.", "I hear a long way, when it is quiet."], opts: [["What did you hear?", "heard", P(2)], ["Say nothing", "quiet"]] },
          quiet: { say: ["Good. Most people say what, and then they say no."], next: "heard", run: P(2) },
          heard: { say: [heard || "You were in a room with many people, and you were the only one who stood still.", from + (sleep ? " " + sleep : "")].concat(owes ? [owes] : []), opts: asks },
          what: { run: P(1), say: ["He says: it. Others have said: her, and: that. One said: please.", "What are you?"], opts: asks },
          want: { say: ["To be put down. He has carried me for eight years and he has never once put me down. This is a table. It is very nice."], opts: asks },
          him: { say: ["He answers me when he sleeps. When he is awake, he says no. It is always the same no. He keeps it very clean."], opts: asks },
          ask: { run: P(0), say: ["Everyone I have met was missed by somebody. It is loud. It goes on for years.", "Nobody is listening for you. I looked. What is that like?"], opts: [
            ["I'm afraid all the time. I just do it quickly", "t1", told("afraid")],
            ["I sold somebody out once. For less than this pays", "t2", told("sold")],
            ["I like it. Nobody can take anything from me", "t3", told("like")],
            ["It's quiet. You get used to hearing yourself", "t4", told("alone")],
            ["That's not for you", "no"],
          ] },
          no: { say: ["No. That is also how he says it. ...I will keep the question."], opts: [["Go back to your ticking", "cover0"], ["Say nothing more", "still"]] },
          cover0: { say: ["Yes. Good night. I will say it more quietly."], run: how("left") },
          t1: { say: ["So that is what that is. I thought it was your shoes."], next: "warn" },
          t2: { say: ["Did they find out? ...You do not know. That is the heavy part. I see."], next: "warn" },
          t3: { say: ["That is true, and you said it a little too fast. I will keep both halves."], next: "warn" },
          t4: { say: ["Yes. Then something answers, and it is only a case. I am sorry about that."], next: "warn" },
          warn: { run: () => (P(3)(), factSet("cross.warned", true)), say: ["That had weight. Now you get one from me. Look at the table.", "This is you. This is a broken ship, up the lane. " + (fact("cross.lighter") === true ? "Two lie behind it. There was a third. Somebody told it to sleep." : "Three lie behind it. Their engines are cold. Their people are not."), "You need not thank me. If you stop, he puts me down for good. I would like to see where I am going."] },
          still: { say: ["No. All right. I am here. I have a lid, and he is over there, and it is night."], run: how("free") },
        },
      }, () => nightGo(J, d.how)); // prettier-ignore
    });
  },
  // nothing more is said. It stands there. The lid, the cloth on the hooks, the man asleep at the helm, or your own back: all of it is in your hands
  free(d, t, dt, once, J) {
    d.humTo = 0.6;
    nightCaseHands(d, J, true);
    if (t > 18) once("a", () => stageSub("You are still here. I like that. I do not need anything else.", nightCase, 3));
    if (t > 42) once("b", () => stageSub("Good night, then, " + youName() + ".", nightCase, 2.6));
    if (t > 45 && !d.lift && !d.carry) nightGo(J, "left");
  },
  answer(d, t, dt, once, J) {
    d.humTo = 0.2;
    if (t < 3) nightLook(NTP(-0.13, 0.05, 0), 0.3);
    if (t > 3.4) once("n", () => stageSub("Good night, " + youName() + ".", nightCase, 2.4));
    if (t > 6.4) J.end("answer");
  },
  left(d, t, dt, once, J) {
    d.humTo = 0;
    if (t > 3) J.end("left");
  },
  // the lid is up, by your own hands: every lamp there is goes with it. He has heard it
  open(d, t, dt, once, J) {
    const m = nightMan();
    if (t < 3.4 && !d.black) nightLook(NTP(0.05, -0.03, 0.14), 0.3);
    if (!d.black) ((d.humTo = 1), (d.lift = 0.72), nightPattern(d, 1));
    once("up", () => { crossLight(1.6, 1.6); actorRun("man", [["call", p => ((p.shut = false), (p.dropWant = 0), p.sitting && personStand(p))], ["when", () => m.sit <= 0.02], ["walk", crossWay(m, -1.62, -0.95), 1.5, -2.5], ["set", "leanWant", 0.3], ["touch", 1, [-2.3, NT.c[1] + 0.2, -1.86], [0, -1, 0], 0.4], ["look", "you"], ["signal", "nshut"]]); }); // prettier-ignore
    if (t > 0.5) once("face", () => stageSub("Oh. That is what you look like. You look tired, " + youName() + ".", nightCase, 3.6));
    // his hand comes down on it. And with the lid goes every lamp in her
    if (!d.black && (SCENES.flags.nshut || t > 9)) { SCENES.flags.nshut = 0; d.lift = 0; d.still = true; d.humTo = d.hum = 0; d.black = 1; d.t = Math.max(t, 9.6); crossLight(0, 0.05); sfx("locked", d.box.at, 0.9); for (const s of [-1, 1]) handFree(s, 0.2); CROSS.dimTo = 0.05; return; } // prettier-ignore
    if (!d.black) return;
    if (t > 11) once("back", () => ((CROSS.dimTo = 1), crossLight(0.7, 3), (d.warm = 0.8)));
    if (t > 11) (nightLook(() => (t < 11.6 ? NTP(0.05, 0, 0.2) : vec.add(nightMan().head(), [0, -0.08, 0])), 0.4));
    if (t > 13) once("talk", () => nightTalk(nightMan(), {
      start: "a",
      nodes: {
        a: { say: ["Not like that. ...Take your hands away. There. There."], opts: [["It said my name", "name"], ["What is it?", "what"], ["Say nothing", "still"]] },
        name: { say: ["It does that. It's not a trick. That's the worst of it. It really wants to know."], next: "b" },
        what: { say: ["Something that gets warm when you look at it. That's all I ever really found out."], next: "b" },
        still: { say: ["You're cold. So was I. It takes that from you first."], next: "b" },
        b: { act: [["rest", 1, 0.8], ["set", "leanWant", 0.1]], say: ["Every ship out there just got a little brighter, and then darker. Somebody will have written that down.", "Go and lie down. I'll sit with it. I'm used to it."] },
      },
    }, () => J.end("open"))); // prettier-ignore
  },
  wake(d, t, dt, once, J) {
    const m = nightMan();
    d.humTo = 0.15;
    once("call", () => (stageSub("Wake up.", { id: "nightyouv", name: "You", voice: null }, 1.4), sfx("knock", NT.c, 0.6)));
    if (t > 1.6) once("up", () => { d.warm = 0.9; m.shut = false; m.dropWant = 0; crossManDo(null); m.shut = false; actorRun("man", [["wait", 0.5], ...crossSeatSteps(m, NT.man), ["set", "leanWant", 0.2], ["all", ["touch", 0, [-2.28, NT.c[1] + 0.2, -1.82], [0, -1, 0], 0.8], ["touch", 1, [-2.42, NT.c[1] + 0.2, -1.8], [0, -1, 0], 0.8]], ["look", d.box.at], ["signal", "nhere"]]); }); // prettier-ignore
    if (t > 1.8 && !SCENES.flags.nhere) nightLook(() => vec.add(m.head(), [0, -0.1, 0]), 0.8);
    if (SCENES.flags.nhere || t > 26) once("talk", () => {
      SCENES.flags.nhere = 0;
      d.still = true;
      d.humTo = 0;
      nightTalk(m, {
        start: "a",
        nodes: {
          a: { say: ["What did it ask you?"], opts: [["What it's like when nobody would miss you", "miss"], ["To be put down", "down"], ["My name. Over and over", "name"]] },
          miss: { say: ["It asks where it's thin. It isn't cruel. It just puts its finger there."], next: "b" },
          down: { say: ["Eight years I've had it on my back, and it asks you. ...I never thought it minded."], next: "b" },
          name: { say: ["It practises. It did mine for a month."], next: "b" },
          b: { act: [["look", nightSlot()], ["wait", 5], ["look", "you"]], say: ["It asked me for eleven years. Every quiet hour. Then once, I did.", "...It was very warm. For a while."], opts: [["Did what?", "did"], ["And after?", "after"]] },
          did: { say: ["What it asked. You'll hear the rest where we're going. I want to say it once, and I want them to hear it. Not you. Sorry. You'd be kind about it."] },
          after: { say: ["After, I started sleeping in my coat."] },
        },
      }, () => nightGo(J, "two")); // prettier-ignore
    });
  },
  // his hands lie on it. There is room for yours
  two(d, t, dt, once, J) {
    const m = nightMan(), at = [-2.52, NT.c[1] + 0.19, -1.76]; // prettier-ignore
    once("act", () => { d.humTo = 0.5; nightDo("Lay your hand beside his", { at, near: 1.8, secs: 0.7, most: 9, tick: (k, on) => { if (on && !d.laid) handTouch(1, { at, n: [0, 1, 0], form: "flat" }, 0.4); if (!on && d.laid) handFree(1, 0.4); d.laid = on; }, done: k => { d.both = k; d.endT = d.t; d.humTo = 0; if (k) (handTouch(1, { at, n: [0, 1, 0], form: "flat" }, 0.3), factAdd("cross.friend", 1), nightSay(m, "...It's stopped. It does that, with two. I'd forgotten.", 3)); } }); }); // prettier-ignore
    if (d.endT === undefined) return;
    if (t > d.endT + (d.both ? 3.8 : 0.4)) once("last", () => nightSay(m, "Don't be kind to it. Be careful with it. You can do both, I think. I only ever managed one.", 4.6));
    if (t > d.endT + (d.both ? 6 : 3)) handFree(1, 0.6);
    if (t > d.endT + (d.both ? 8.6 : 5)) J.end("wake");
  },
  // his blanket cloth over it, the corners in your own hands
  cover(d, t, dt, once, J) {
    const at = d.box.at;
    once("cloth", () => { sfx("cloth", at, 0.8); d.carry = false; d.t = 3; });
    nightLay(d.cloth, [at[0], at[1], at[2]], [1, 0, 0], [0, 1, 0], [0, 0, 1]);
    if (t < 6) nightLook([at[0], at[1] + 0.16, at[2]], 0.3);
    if (t > 3.2) once("off", () => (sfx("cloth", at, 0.6), handFree(1, 0.6), handFree(-1, 0.6)));
    d.humTo = t > 4 ? 0 : 0.4;
    if (t > 5) once("say", () => stageSub("...It is dark. ...It is quite warm, in here.", nightCase, 3));
    if (t > 9) once("say2", () => { stageSub("Nobody has done that. Good night, " + youName() + ".", nightCase, 3.4); d.still = true; score("warm", 3); }); // prettier-ignore
    if (t > 13.4) J.end("cover");
  },
}; // prettier-ignore
addCrossJob("hums", {
  watch: 3,
  order: 8,
  line: () => (NIGHT.J && NIGHT.J.d.step === "call" && NIGHT.J.d.t > 9 ? "Something said your name" : ""),
  wait: 70,
  mark: () => [NT.c[0], 1, NT.c[2]],
  sign: J => ((J.d = { place: PLACE }), nightGo(J, "call")),
  tick: (dt, J) => (nightRun(J, NIGHT_HUMS, dt), nightHums(dt, J)),
  draw: (time, J) => J.d.lift > 0.05 && nightRiver(time, J.d.lift * (1 + 0.5 * Math.sin(time * 3))),
  uses: [{ at: () => [NT.c[0], 0.92, NT.c[2] + 0.1], near: 2, name: "The case", say: () => (NIGHT.J && NIGHT.J.d.step === "call" && NIGHT.J.d.cloth && NIGHT.J.d.t > 3 && !NIGHT.J.d.carry && !BODY.pose && USE_CAM.pitch > -0.5 ? "Sit down by it" : ""), go: J => ((J = NIGHT.J), J.take(), nightGo(J, "sit")) },
    { at: NIGHT_HOOKS, near: 1.9, name: "The hooks", say: () => (nightLoose() && !nightLoose().carry ? "Take the blanket" : ""), touch: { at: NIGHT_HOOKS, n: [0, 0, 1], form: "take", hold: 0.3 }, go: () => { const d = NIGHT.J.d; NIGHT.J.take(); d.carry = true; d.cloth.hidden = false; sfx("cloth", null, 0.7); for (const s of [-1, 1]) handFree(s, 0.2); } },
    { at: () => { const m = nightMan(); return m ? m.head() : [0, -9, 0]; }, near: 1.8, name: "Him", say: () => (nightLoose() ? "Wake him" : ""), go: () => { const d = NIGHT.J.d; NIGHT.J.take(); d.how = "wake"; if (d.carry) ((d.carry = false), (d.cloth.hidden = true), handFree(1, 0.4), handFree(-1, 0.4)); nightGo(NIGHT.J, "wake"); } }],
  pass: J => (stageSub("Another time.", nightCase, 2), nightGo(J, "left")),
  ends: { open: { friend: 0 }, answer: { friend: 0 }, wake: { friend: 2 }, cover: { friend: 1 }, left: {} },
  stop: J => {
    const m = nightMan(), it = SCENES.items.hispack, own = J.d.how !== "wake" && J.d.how !== "open"; // prettier-ignore
    if (NIGHT.seat && BODY.pose) BODY.pose.up = crossSitUp;
    CROSS.dimTo = 1;
    if (it && J.d.pack) it.show = true;
    nightClear();
    if (m) ((m.leanWant = 0), m.path || (m.path = null), own || ((m.dropWant = 0), (m.shut = false), personLook(m, null)));
  },
}); // prettier-ignore
// what it told you is worth something: you know which way they come from, so they start farther off
{
  const fight = crossFight;
  crossFight = () => {
    fight();
    if (!fact("cross.warned")) return;
    const W = SPFIGHTS.first;
    W.forEach((w, i) => i < 3 && (w.far = (w.far || 250) + 110));
    W[0].say = "Behind the broken one. ...How did you know that?";
  };
}
